/* A tela como vidro: fotografa o que está na tela, corta em pedaços, trinca e estilhaça em 3D */
App.vidro = App.efeito3d('vidro', ['vidro'], () => {
  const tela = App.$('#vidro'), gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }), { sorte } = App;
  let suga = null, cacos = [], ativo = false, W = 1, H = 1, apaga = 0, solto = false, brilho = .5, camera = 0, prog, U = {}, buf, tex, tinta = [1, .82, .86], halo = [.9, .10, .16];
  if (gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 q;attribute float a;varying vec4 v;varying float f;uniform vec2 uR;void main(){v=q;f=a;vec2 n=p.xy/uR*2.-p.z;gl_Position=vec4(n.x,-n.y,0.,p.z);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec4 v;varying float f;uniform vec2 uR;uniform sampler2D uS;uniform float uA,uB;uniform vec3 uC,uH;
void main(){vec3 c=texture2D(uS,v.xy/uR).rgb;float g=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(g)*uC*1.05,min(1.,uA*(uC.b>1.?1.35:.8)))*(1.-uA*.5);
  float e=1.-smoothstep(.3,2.4,v.z),e2=exp(-v.z*.16);c=c*(.35+.65*min(v.w,1.))+mix(vec3(1.),uC,.7)*max(v.w-1.,0.);c+=mix(vec3(1.),uC,.75)*e*uB+uH*e2*uB*.35;gl_FragColor=vec4(c,1.)*f;}`));
    gl.linkProgram(prog); gl.useProgram(prog); for (const n of ['uR', 'uS', 'uA', 'uB', 'uC', 'uH']) U[n] = gl.getUniformLocation(prog, n);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); [['p', 3, 0], ['q', 4, 12], ['a', 1, 28]].forEach(([n, t, o]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, t, gl.FLOAT, false, 32, o); });
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s) / 2; };
  const novo = (p, m = {}) => { const c = { p, ox: 0, oy: 0, dx: 0, dy: 0, rz: 0, rzA: 0, x: 0, y: 0, z: 0, ax: 0, ay: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, espera: 0, ...m }; c.area = area(p); /* centro de massa: com vários cortes passando pelo mesmo ponto, a média dos cantos cairia na beirada */ let X = 0, Y = 0, T = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = (a.x - p[0].x) * (b.y - p[0].y) - (b.x - p[0].x) * (a.y - p[0].y); T += k; X += k * (a.x + b.x + p[0].x) / 3; Y += k * (a.y + b.y + p[0].y) / 3; } c.cx = T ? X / T : p[0].x; c.cy = T ? Y / T : p[0].y; let d = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 1.5) continue; d = Math.min(d, Math.abs((c.cx - a.x) * (b.y - a.y) - (c.cy - a.y) * (b.x - a.x)) / l); } c.raio = d; return c; };
  const divide = (c, x, y, nx, ny) => { const L = [[], []], p = c.p, d = p.map(q => (q.x - x) * nx + (q.y - y) * ny); for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; L[d[i] >= 0 ? 0 : 1].push(p[i]); if (d[i] >= 0 !== d[j] >= 0) { const k = d[i] / (d[i] - d[j]), q = { x: p[i].x + (p[j].x - p[i].x) * k, y: p[i].y + (p[j].y - p[i].y) * k }; L[0].push(q); L[1].push(q); } } return L.map(q => q.length > 2 && area(q) > 12 ? q : null); };
  const desenha = dt => {
    if (!ativo || !gl) return;
    if (suga) { suga.t += dt; for (const c of cacos) { const k = Math.min(1, Math.max(0, (suga.t - c.espera) / c.dur)), e = k * k * k, a = c.a0 + k * k * 5.5, R = c.r0 * (1 - e) * (1 + .18 * Math.sin(k * Math.PI)); c.x = suga.x + Math.cos(a) * R - c.cx - c.dx; c.y = suga.y + Math.sin(a) * R - c.cy - c.dy; c.esc = 1 - .93 * e; c.ax = c.wx * k * k; c.ay = c.wy * k * k; c.rz = c.rzA + c.wz * k * k; c.fim = k >= 1; } cacos = cacos.filter(c => !c.fim); if (!cacos.length) { fim(); return; } }
    if (solto) { camera += dt; dt *= .26 + .74 * Math.min(1, camera / .85) ** 2; } const D = Math.max(W, H) * 1.1, v = [];
    for (const c of cacos) {
      if (!solto && !suga) { const k = 1 - Math.exp(-dt * 26); c.dx += (c.ox - c.dx) * k; c.dy += (c.oy - c.dy) * k; c.rz += (c.rzA - c.rz) * k; }
      else if (solto && (c.espera -= dt) <= 0) { c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vy += 1250 * dt; c.vx *= 1 - dt * .5; c.ax += c.wx * dt; c.ay += c.wy * dt; c.rz += c.wz * dt; c.t = (c.t || 0) + dt; }
    }
    if (solto) { cacos = cacos.filter(c => c.y + c.cy < H * 1.7 && c.z < D * .85 && (c.t || 0) < 2.6); cacos.sort((a, b) => a.z - b.z); if (!cacos.length) { fim(); return; } }
    for (const c of cacos) {
      const sx = Math.sin(c.ax), kx = Math.cos(c.ax), sy = Math.sin(c.ay), ky = Math.cos(c.ay), sz = Math.sin(c.rz), kz = Math.cos(c.rz), nz = kx * ky, nx = sy * kx, ny = -sx, lum = (solto ? .35 + .65 * Math.abs(nz) : 1) + (solto ? Math.max(0, Math.abs(nx * .5 + ny * .55 + nz * .67) - .93) * 16 * Math.min(1, (c.t || 0) * 6) : 0), alfa = solto ? Math.min(1, (2.6 - (c.t || 0)) * 2.2) : 1;
      const pr = q => { let x = (q.x - c.cx) * (c.esc ?? 1), y = (q.y - c.cy) * (c.esc ?? 1), z = 0, t = x * kz - y * sz; y = x * sz + y * kz; x = t; t = y * kx; z = y * sx; y = t; t = x * ky + z * sy; z = -x * sy + z * ky; x = t; z += c.z; const w = Math.max(.12, (D - z) / D), X = c.cx + c.dx + c.x + x, Y = c.cy + c.dy + c.y + y; return [(X - W / 2) + W / 2 * w, (Y - H / 2) + H / 2 * w, w]; };
      const m = pr({ x: c.cx, y: c.cy }), P = c.p.map(pr); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; v.push(...m, c.cx, c.cy, c.raio, lum, alfa, ...P[i], c.p[i].x, c.p[i].y, 0, lum, alfa, ...P[j], c.p[j].x, c.p[j].y, 0, lum, alfa); }
    }
    gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.uR, W, H); gl.uniform1f(U.uA, apaga); gl.uniform1f(U.uB, brilho); gl.uniform3f(U.uC, ...tinta); gl.uniform3f(U.uH, ...halo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, v.length / 8);
  };
  const fim = () => { ativo = false; suga = null; cacos = []; if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } App.quadros.delete(desenha); };
  return {
    get ativo() { return ativo; }, fim,
    fotografa(carta, soCarta = false, cena = null) {
      if (!gl) return; suga = null; tinta = [1, .82, .86]; halo = [.9, .10, .16]; W = innerWidth; H = innerHeight; const d = App.dpr(1.5), f = document.createElement('canvas'), g = f.getContext('2d'); tela.width = f.width = Math.round(W * d); tela.height = f.height = Math.round(H * d); g.scale(d, d);
      App.fundo.agora?.(); g.drawImage(App.$('#fundo'), 0, 0, W, H); if (cena) g.drawImage(cena, 0, 0, W, H); const r = carta.s, w = carta.larg * r.esc, h = carta.alt * r.esc; if (!cena) g.drawImage(carta.imgVerso, r.x - w / 2, r.y - h / 2, w, h);
      gl.bindTexture(gl.TEXTURE_2D, tex); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); } catch { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([30, 6, 10, 255])); }
      const m = 40; cacos = [novo([{ x: -m, y: -m }, { x: W + m, y: -m }, { x: W + m, y: H + m }, { x: -m, y: H + m }])]; if (soCarta) cacos = [novo([{ x: r.x - w / 2, y: r.y - h / 2 }, { x: r.x + w / 2, y: r.y - h / 2 }, { x: r.x + w / 2, y: r.y + h / 2 }, { x: r.x - w / 2, y: r.y + h / 2 }])]; solto = false; apaga = 0; brilho = 0; ativo = true; App.quadros.add(desenha); desenha(0);
    },
    apagar: v => { apaga = v; }, tingir(a, b) { tinta = a; halo = b; }, get pedacos() { return cacos.length; }, brilhar: v => { brilho = v; },
    /* corte reto pela tela inteira: os dois lados se separam e deslizam */
    corta(x, y, ang, abre, desliza = 0) {
      const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, r = [];
      for (const c of cacos) divide(c, x, y, nx, ny).forEach((p, i) => { if (!p) return; const s = i ? -1 : 1; r.push(novo(p, { ox: c.ox + s * (nx * abre + dx * desliza), oy: c.oy + s * (ny * abre + dy * desliza), dx: c.dx, dy: c.dy, rz: c.rz, rzA: c.rzA + s * sorte(0, .006) })); }); if (r.length) cacos = r; brilho = 1;
    },
    /* trincas miúdas até sobrar só caco */
    trinca(max = 190) {
      const alvo = cacos.reduce((s, c) => s + c.area, 0) / max * 1.6; for (let v = 0; v < 9 && cacos.length < max; v++) { const r = []; for (const c of cacos) { if (c.area < alvo * sorte(.6, 1.5)) { r.push(c); continue; } const a = sorte(Math.PI), q = c.p[Math.random() * c.p.length | 0], k = sorte(.0, .35); for (const [i, p] of divide(c, c.cx + (q.x - c.cx) * k, c.cy + (q.y - c.cy) * k, Math.cos(a), Math.sin(a)).entries()) if (p) r.push(novo(p, { ox: c.ox + (i ? -1 : 1) * Math.cos(a) * sorte(.3, 1.6), oy: c.oy + (i ? -1 : 1) * Math.sin(a) * sorte(.3, 1.6), dx: c.dx, dy: c.dy, rz: c.rz, rzA: c.rzA + sorte(-.012, .012) })); } cacos = r; }
    },
    /* os cacos espiralam e somem dentro do ponto */
    engole(x, y, dur) { const R = Math.max(...cacos.map(c => Math.hypot(c.cx - x, c.cy - y)), 1); suga = { x, y, t: 0 }; for (const c of cacos) { const dx = c.cx + c.dx - x, dy = c.cy + c.dy - y; c.r0 = Math.hypot(dx, dy); c.a0 = Math.atan2(dy, dx); c.espera = c.r0 / R * dur * .42 + sorte(0, dur * .1); c.dur = dur * .48; c.wx = sorte(-9, 9); c.wy = sorte(-9, 9); c.wz = sorte(-6, 6); } },
    empurra(x, y, q) { for (const c of cacos) { const dx = c.cx - x, dy = c.cy - y, d = Math.hypot(dx, dy) || 1; c.ox += dx / d * q * sorte(.4, 1.4); c.oy += dy / d * q * sorte(.4, 1.4); c.rzA += sorte(-.03, .03); } },
    explode(x, y, forca = 1) {
      const R = Math.hypot(W, H) / 2; solto = true; camera = 0; for (const c of cacos) { const dx = c.cx - x, dy = c.cy - y, d = Math.hypot(dx, dy) || 1, k = 1 - Math.min(1, d / R), q = R * forca; c.vx = dx / d * q * sorte(.5, 1.5) * (.6 + k); c.vy = dy / d * q * sorte(.5, 1.4) * (.6 + k) - q * .35; c.vz = q * sorte(-.3, 2.1) * (.4 + k); c.wx = sorte(-8, 8); c.wy = sorte(-8, 8); c.wz = sorte(-4, 4); c.espera = d / R * .10; }
    }
  };
});
