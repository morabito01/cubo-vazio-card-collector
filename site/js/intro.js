/* Abertura: a serpente entra, dá a volta, morde o próprio rabo; as runas acendem, o cubo vazio se forma, o nome aparece e tudo vira a logo do menu.
   A serpente é a própria logo (img/logo.webp) dobrada ao longo de um caminho: no fim cada ponto cai exatamente no lugar. */
App.intro = App.efeito3d('intro', ['intro'], () => {
  const { $, animar, mistura: M, E, sorte } = App, tela = $('#intro'), botao = $('#comecar'), P = App.particulas, TAU = Math.PI * 2, CX = 623, CY = 457, RM = 295, G = Math.PI / 180;
  const A0 = -77 * G, JUNTA = 235 * G, AF = 304 * G, U0 = 2700;   // rabo, começo da cabeça, fim da cabeça; comprimento do caminho de entrada
  const est = { resta: 0, viva: 1, runas: -1, fundo: 1, cobra: 0, cubo: 0, liso: 0, giro: 0, nome: 0, sub: 0, bote: 0, anel: 0, olho: 1, calor: 0 }, lugar = { x: 0, y: 0, s: 1 };
  let gl = null, pc, pr, pf, U = {}, va = {}, tex, bl, caminho, ativo = false, solta = null, pulou = false, vez = 0;
  const NC = 260, MC = 10, NK = 60, MK = 26;
  /* caminho para trás do rabo: sobe numa curva em S e some por cima da tela */
  const traca = () => { caminho = new Float32Array((U0 + 1) * 3); let x = CX + RM * Math.cos(A0), y = CY + RM * Math.sin(A0), th = A0 + Math.PI / 2; for (let i = 0; i <= U0; i++) { caminho.set([x, y, th], i * 3); const d = i, k = d < 330 ? -1 / 235 * Math.min(1, d / 60) : Math.sin((d - 330) / 235) * .0032 * Math.min(1, (d - 330) / 120); th -= k; x -= Math.cos(th); y -= Math.sin(th); } };
  const ponto = u => { if (u >= 0) { const a = A0 + u / RM; return [CX + RM * Math.cos(a), CY + RM * Math.sin(a), a + Math.PI / 2]; } const i = Math.min(U0, Math.round(-u)) * 3; return [caminho[i], caminho[i + 1], caminho[i + 2]]; };
  const VC = `attribute vec4 a;attribute vec4 b;varying vec2 vL;varying vec3 vN;varying float vA;uniform vec2 uR;uniform vec3 uP;void main(){vL=a.zw;vN=vec3(b.xy,b.z);vA=b.w;vec2 q=(uP.xy+(a.xy-vec2(627.,610.))*uP.z)/uR*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
  const FC = `precision highp float;varying vec2 vL;varying vec3 vN;varying float vA;uniform sampler2D uS;uniform float uT,uViva,uRunas,uOlho,uK,uCalor,uAlfa;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec4 c=texture2D(uS,vL/1254.);bool rabo=vL.x>704.&&vL.y>187.;float ang=vA;
  if(uK<.5){if(ang<-60.*.0174533&&!rabo&&vL.y<240.)discard;}else if(rabo)discard;
  float t=vN.z;vec3 cor=c.rgb/max(c.a,.01);float verm=smoothstep(.25,.5,cor.r-cor.g)*c.a;
  /* viva: corpo roliço, escamas e luz; no fim fica lisa como na logo */
  float q=clamp(t,-1.,1.),z=sqrt(max(0.,1.-q*q));vec3 n=normalize(vec3(vN.xy*q,z+.12));vec2 e=vec2(ang*RAIO/21.,t*2.6+.5*mod(floor(ang*RAIO/21.),2.));vec2 fe=fract(e)-.5;float esc=smoothstep(.62,.28,length(fe*vec2(1.,.85)));
  float dif=clamp(dot(n,normalize(vec3(-.45,-.75,.62))),0.,1.),esp=pow(clamp(dot(n,normalize(vec3(-.25,-.5,1.))),0.,1.),18.);float corpo=(uK<.5?1.:smoothstep(.0,.35,1.-abs(t)*.2)*.35);
  vec3 viva=cor*(.16+1.05*dif)*mix(1.,.62+.45*esc,corpo)+vec3(1.,.90,.72)*esp*.35*corpo+vec3(1.,.10,.05)*pow(1.-z,2.)*.55*(uK<.5?1.:.3);
  vec3 o=mix(cor,viva,uViva);o=mix(o,cor*(1.1+uOlho*1.6*(.8+.2*sin(uT*5.))),verm*step(.5,uK));
  float a=c.a;vec3 col=o*a;
  /* runas: furos no corpo que acendem em brasa quando a onda passa */
  if(uK<.5&&abs(t)<.80&&ang>-52.*.0174533){float d=(ang+1.33)/5.45,on=smoothstep(0.,.06,uRunas-d),fr=exp(-pow((uRunas-d-.04)*9.,2.)),ap=1.-smoothstep(1.25,1.9,uRunas);float bra=(1.-a)*on*ap*(.75+.25*sin(uT*7.+ang*9.));col+=vec3(1.,.13,.05)*bra*1.25+vec3(1.,.75,.45)*(1.-a)*fr;col+=vec3(1.,.22,.10)*fr*a*.55;a=max(a,(1.-a)*clamp(on*ap+fr,0.,1.)*.9);}
  col+=vec3(1.,.35,.15)*uCalor*a;gl_FragColor=vec4(col,a)*uAlfa;}`.replace(/RAIO/g, '295.');
  /* pedaços lisos da logo (nome e subtítulo), revelados do centro para fora com a borda em brasa */
  const FR = `precision highp float;varying vec2 vL;varying vec3 vN;varying float vA;uniform sampler2D uS;uniform float uT,uV,uAlfa;float h(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
void main(){vec4 c=texture2D(uS,vL/1254.);if(uV>=1.){gl_FragColor=c*uAlfa;return;}float d=abs(vL.x-627.)/560.+(h(vL*.045)-.5)*.22,k=uV*1.35-.12-d;if(k<0.)discard;float b=exp(-k*13.);gl_FragColor=vec4(c.rgb+vec3(1.,.42,.14)*b*c.a*1.6,c.a)*smoothstep(0.,.02,k)*uAlfa;}`;
  /* fundo escuro com névoa vermelha e halo do anel */
  const VF = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  const FF = `precision highp float;varying vec2 v;uniform vec2 uR;uniform vec3 uP;uniform float uT,uF,uAnel;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+9.;a*=.5;}return s;}
void main(){vec2 px=vec2(v.x*.5+.5,.5-v.y*.5)*uR,q=(px-uP.xy)/uP.z+vec2(4.,153.);float r=length(q);vec2 w=q/520.;float f=fb(w*1.3+vec2(uT*.05,-uT*.09)+fb(w*2.+uT*.04));vec3 c=vec3(.016,.007,.010)+vec3(.30,.022,.025)*pow(f,2.2)*(1.15-.55*min(1.6,length(w)*.6));
  float d=abs(r-295.);c+=vec3(1.,.10,.05)*uAnel*(exp(-max(d-46.,0.)/70.)*.42+exp(-max(d-46.,0.)/16.)*.35);c+=(H(px)-.5)/160.;gl_FragColor=vec4(c,1.)*uF;}`;
  /* cubo: linhas com brilho */
  const FL = `precision highp float;varying vec2 vL;varying vec3 vN;varying float vA;uniform float uAlfa,uT;void main(){float d=abs(vL.x),l=vL.y;float s=smoothstep(9.8,8.4,d),g=exp(-max(d-9.,0.)/7.)*.55;vec3 c=vec3(.925,.065,.062);gl_FragColor=vec4(c*s+vec3(1.,.14,.06)*g*vN.x*(1.-s)+vec3(1.,.55,.35)*s*vN.x*.35,max(s,g*vN.x*.5))*vA*uAlfa;}`;
  const liga = async () => {
    if (gl) return true; gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return false;
    const url = 'img/logo.webp', i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = window.TEXTURAS_LOCAIS?.[url] || url; });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pg = (v, f, l) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); const u = {}; for (const n of l) u[n] = gl.getUniformLocation(p, n); return { p, u }; };
    pc = pg(VC, FC, ['uR', 'uP', 'uS', 'uT', 'uViva', 'uRunas', 'uOlho', 'uK', 'uCalor', 'uAlfa']); pr = pg(VC, FR, ['uR', 'uP', 'uS', 'uT', 'uV', 'uAlfa']); bl = pg(VC, FL, ['uR', 'uP', 'uT', 'uAlfa']); pf = pg(VF, FF, ['uR', 'uP', 'uT', 'uF', 'uAnel']);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 2048, 2048); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const ix = (n, m) => { const I = []; for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const q = a * (m + 1) + b; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } return I; };
    va.corpo = { d: new Float32Array((NC + 1) * (MC + 1) * 8), b: gl.createBuffer(), i: gl.createBuffer(), n: NC * MC * 6 }; va.cabeca = { d: new Float32Array((NK + 1) * (MK + 1) * 8), b: gl.createBuffer(), i: gl.createBuffer(), n: NK * MK * 6 }; va.solto = { b: gl.createBuffer() }; va.tela = { b: gl.createBuffer() };
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, va.corpo.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix(NC, MC)), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, va.cabeca.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix(NK, MK)), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, va.tela.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); traca(); return true;
  };
  const mede = () => { const d = App.dpr(2); tela.width = innerWidth * d; tela.height = innerHeight * d; if (!lugar.fim) Object.assign(lugar, { x: innerWidth / 2, y: innerHeight / 2, s: Math.min(innerWidth * .92, innerHeight * .92) / 1254 }); };
  const naTela = (x, y) => ({ x: lugar.x + (x - 627) * lugar.s, y: lugar.y + (y - 610) * lugar.s });
  /* dobra o corpo e a cabeça no caminho; "resta" é quanto falta para fechar o círculo */
  const dobra = (v, n, m, a0, a1, r0, r1, cab, t) => {
    let o = 0; const R = est.resta, ref = ponto((258 * G - A0) * RM - R), a2 = 258 * G, x2 = CX + RM * Math.cos(a2), y2 = CY + RM * Math.sin(a2), gi = ref[2] - (a2 + Math.PI / 2), cg = Math.cos(gi), sg = Math.sin(gi), bote = est.bote;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = (a - A0) * RM - R, p = ponto(u), nx = Math.sin(p[2]), ny = -Math.cos(p[2]), on = Math.sin(u * .0125 - t * 7) * 15 * Math.min(1, R / 700) * Math.min(1, Math.max(0, (AF - a) * 1.2)), ca = Math.cos(a), sa = Math.sin(a), w = cab ? Math.min(1, Math.max(0, (a - a0) / (20 * G))) ** .8 : 0;
      for (let j = 0; j <= m; j++) {
        const r = r0 + (r1 - r0) * j / m, X = CX + r * ca, Y = CY + r * sa; let x = p[0] + nx * (r - RM + on), y = p[1] + ny * (r - RM + on), NX = nx, NY = ny;
        if (cab) { const dx = X - x2, dy = Y - y2, e = 1 + bote * .10, hx = ref[0] + (dx * cg - dy * sg) * e + nx * on, hy = ref[1] + (dx * sg + dy * cg) * e + ny * on; x += (hx - x) * w; y += (hy - y) * w; }
        v.set([x, y, X, Y, NX, NY, (r - RM) / 47, a], o); o += 8;
      }
    }
  };
  const usa = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); };
  const comum = q => { gl.useProgram(q.p); gl.uniform2f(q.u.uR, innerWidth, innerHeight); gl.uniform3f(q.u.uP, lugar.x, lugar.y, lugar.s); };
  const ret = (x0, y0, x1, y1, esc = 1, dy = 0) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, q = []; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y0], [x1, y1], [x0, y1]]) q.push(mx + (x - mx) * esc, my + (y - my) * esc + dy, x, y, 0, 0, 0, 0); return q; };
  const V8 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), AR = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) AR.push([i, i | b]);
  const desenha = (dt, t) => {
    if (!ativo) return; gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, tex);
    comum(pf); gl.uniform1f(pf.u.uT, t); gl.uniform1f(pf.u.uF, est.fundo); gl.uniform1f(pf.u.uAnel, est.anel); gl.bindBuffer(gl.ARRAY_BUFFER, va.tela.b); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (est.cobra > .003) {
      dobra(va.corpo.d, NC, MC, A0, JUNTA, 236, 356, false, t); dobra(va.cabeca.d, NK, MK, JUNTA, AF, 205, 432, true, t); comum(pc); gl.uniform1f(pc.u.uT, t); gl.uniform1f(pc.u.uViva, est.viva); gl.uniform1f(pc.u.uRunas, est.runas); gl.uniform1f(pc.u.uOlho, est.olho); gl.uniform1f(pc.u.uCalor, est.calor); gl.uniform1f(pc.u.uAlfa, est.cobra);
      for (const [q, k] of [[va.corpo, 0], [va.cabeca, 1]]) { usa(q.b); gl.bufferData(gl.ARRAY_BUFFER, q.d, gl.DYNAMIC_DRAW); gl.uniform1f(pc.u.uK, k); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); }
    }
    if (est.cubo > .003 && est.liso < 1) { /* cubo de arame em 3D que para na posição da logo */
      const g = est.giro, ay = Math.PI / 4 + g * 5.2, ax = 35.264 * G + Math.sin(g * 4) * .9 * Math.min(1, g * 2), az = g * 1.1, h = 83 * (.25 + .75 * est.cubo), cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
      const pt = V8.map(([x, y, z]) => { let a = x * cy + z * sy, c = -x * sy + z * cy; let b = y * cx - c * sx; c = y * sx + c * cx; const d = 1 + c * .10 * Math.min(1, g * 3); return [627 + (a * cz - b * sz) * h * d, 461 - (a * sz + b * cz) * h * d, c]; }), fundo = pt.reduce((m, q, i) => q[2] < pt[m][2] ? i : m, 0), v = [];
      for (const [a, b] of AR) {
        const A = pt[a], B = pt[b], tras = a === fundo || b === fundo ? Math.min(1, g * 2.2) : 1, al = tras * Math.min(1, est.cubo * 2.5) * (.55 + .45 * Math.min(1, Math.max(0, (A[2] + B[2]) / 4 + .9))) ** (g > .01 ? 1 : 0); if (al < .01) continue;
        const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, w = 34, e = 5, x0 = A[0] - ux * e, y0 = A[1] - uy * e, x1 = B[0] + ux * e, y1 = B[1] + uy * e, br = Math.min(1, g * 1.4 + est.calor + .12);
        for (const [x, y, s, l] of [[x0, y0, 1, 0], [x1, y1, 1, 1], [x0, y0, -1, 0], [x1, y1, 1, 1], [x1, y1, -1, 1], [x0, y0, -1, 0]]) v.push(x - uy * w * s, y + ux * w * s, w * s, l, br, 0, 0, al);
      }
      comum(bl); gl.uniform1f(bl.u.uAlfa, 1 - est.liso); usa(va.solto.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, v.length / 8);
    }
    const pedaco = (q, k, al = 1) => { comum(pr); gl.uniform1f(pr.u.uT, t); gl.uniform1f(pr.u.uV, k); gl.uniform1f(pr.u.uAlfa, al); usa(va.solto.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    if (est.liso > .003) pedaco(ret(480, 296, 774, 628), 1, est.liso);
    if (est.nome > .003) pedaco(ret(70, 828, 1190, 1036, 1 + .10 * (1 - est.nome) ** 2), est.nome); if (est.sub > .003) pedaco(ret(70, 1037, 1190, 1172), est.sub);
  };
  const soltos = new Set(), tremula = () => new Promise(ok => { soltos.add(ok); solta = () => { soltos.forEach(f => f()); soltos.clear(); }; });
  const anima = async (d, f, e) => { if (pulou) { f(1, 1); return; } const eu = vez; await Promise.race([animar(d, (a, k) => { if (eu === vez) f(a, k); }, e), tremula()]); if (eu !== vez) f(1, 1); };
  /* resposta em qualquer hora: pular leva direto para a logo pronta */
  const pula = () => { pulou = true; vez++; solta?.(); };
  const espera = () => { document.body.classList.add('em-intro'); };
  async function roda(gesto) {
    const corpo = document.body; pulou = false; lugar.fim = false; corpo.classList.add('em-intro'); let ok = false; try { ok = await liga(); } catch { } if (!ok) { corpo.classList.remove('em-intro'); return; }
    Object.assign(est, { resta: U0 - 260, viva: 1, runas: -1, fundo: 1, cobra: 0, cubo: 0, liso: 0, giro: 1, nome: 0, sub: 0, bote: 0, anel: 0, olho: 1, calor: 0 }); mede(); ativo = true; App.quadros.add(desenha); addEventListener('resize', mede); const fala = $('span', botao);
    /* o navegador só libera som depois de um toque */
    botao.hidden = false; botao.classList.remove('pula'); if (gesto) { fala.textContent = 'Toque para começar'; corpo.classList.add('pronto'); botao.focus({ preventScroll: true }); await new Promise(ok => { botao.onclick = ok; }); }
    App.fx.prepara(['abismo-fumaca', 'nero-some', 'dragao-engole', 'pacote-explode', 'epica-carga', 'corte-2', 'abismo-volta', 'aviso-1', 'aviso-2']);
    botao.classList.add('pula'); fala.textContent = 'Pular'; botao.onclick = pula; const u = () => lugar.s * 1.3, VERM = '#ff2a2a', OSSO = '#fff3e0';
    const poeira = n => P.solta(n, () => { const q = naTela(...ponto((AF - .35 - A0) * RM - est.resta)); return { x: q.x + sorte(-30, 30) * u(), y: q.y + sorte(-40, 40) * u(), vx: sorte(-70, 70), vy: sorte(-80, 40), ar: 1.2, onda: 20, vida: sorte(.6, 1.7), tam: sorte(1.6, 5) * u(), cor: Math.random() < .7 ? VERM : '#ff9a5a' }; });
    /* a serpente entra por cima e dá a volta, freando perto do rabo */
    App.fx('abismo-fumaca', .9); est.cobra = 1; const R0 = est.resta; let s1 = false, s2 = false;
    await anima(3.7, (e, k) => { est.resta = M(R0, 74, 1 - (1 - k) ** 1.75); est.anel = .25 * k; if (k > .16 && !s1) { s1 = true; App.fx('nero-some', .45, .55); } if (k > .48 && !s2) { s2 = true; App.fx('nero-some', .40, .5); } if (k < .96) poeira(2); }, E.linear);
    await anima(.34, e => { est.resta = M(74, 104, e); est.olho = 1 + 1.6 * e; }, E.sai);
    /* o bote: morde o próprio rabo */
    await anima(.13, e => { est.resta = M(104, 0, e); est.bote = e; }, E.entra); est.resta = 0;
    const boca = naTela(706, 192), meio = naTela(CX, CY);
    if (!pulou) { App.fx('dragao-engole', 1); App.fx('pacote-explode', .55, .8); App.clarao([1.1, .32, .20], .55); App.tremer(17, .6); P.anel({ ...boca, ate: 260 * u(), vida: .7, cor: OSSO, larg: 20 * u() }); P.solta(90, i => { const a = sorte(TAU), v = sorte(120, 900) * u(); return { ...boca, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 2, g: 420, vida: sorte(.5, 1.4), tam: sorte(1.2, 3), tipo: 'faisca', cor: i % 3 ? '#ff7a4a' : OSSO }; }); }
    anima(.4, e => { est.bote = 1 - e; est.calor = .5 * (1 - e); }, E.sai);
    /* as runas acendem em volta e o corpo endurece como na logo */
    if (!pulou) App.fx('epica-carga', .7);
    await anima(1.35, (e, k) => { est.runas = k * 1.12; est.anel = .25 + .75 * k; est.viva = 1 - Math.max(0, k - .35) / .65; const a = A0 + k * 5.45, q = naTela(CX + RM * Math.cos(a), CY + RM * Math.sin(a)); P.solta(2, () => ({ x: q.x + sorte(-18, 18) * u(), y: q.y + sorte(-18, 18) * u(), vx: sorte(-50, 50), vy: -sorte(20, 140), ar: 1, vida: sorte(.5, 1.3), tam: sorte(2, 6) * u(), cor: VERM })); }, E.linear); est.viva = 0; est.runas = Math.max(est.runas, 1.12);
    if (!pulou) { P.anel({ ...meio, de: 250 * lugar.s, ate: 720 * lugar.s, vida: .9, cor: VERM, larg: 34 * u() }); App.fx('corte-2', .5, .7); }
    /* o cubo vazio nasce girando no centro e para no lugar */
    est.giro = 1; let f = false; await anima(1.75, (e, k) => { est.cubo = Math.min(1, k * 1.9); est.cubo = 1 - (1 - est.cubo) ** 3; est.giro = (1 - k) ** 2.3; est.runas = 1.12 + k * .8; est.anel = 1 - .55 * k; if (Math.random() < .7 * (1 - k)) P.solta(2, () => { const a = sorte(TAU), d = sorte(150, 235) * lugar.s; return { x: meio.x + Math.cos(a) * d, y: meio.y + Math.sin(a) * d, puxa: meio, forca: 520 * u(), vida: .9, tam: sorte(2, 5) * u(), cor: VERM }; }); if (k > .84 && !f) { f = true; App.fx('abismo-volta', .7); App.tremer(10, .5); App.clarao([.75, .10, .08], .45); P.anel({ ...meio, ate: 330 * lugar.s, vida: .8, cor: VERM, larg: 26 * u() }); } }, E.linear); est.cubo = 1; est.giro = 0; est.runas = 9;
    anima(.3, e => { est.liso = e; est.calor = .35 * (1 - e); }, E.linear);
    /* o nome */
    if (!pulou) { App.fx('aviso-1', .7); App.tremer(8, .35); } await anima(.62, e => { est.nome = e; }, E.sai); est.nome = 1; if (!pulou) App.fx('aviso-2', .55); await anima(.55, e => { est.sub = e; }, E.sai); est.sub = 1; est.liso = 1; est.calor = 0; await anima(.75, () => { }, E.linear);
    /* vira a logo do menu */
    botao.hidden = true; botao.onclick = null; pulou = false; const L = $('#logo-grande').getBoundingClientRect(), de = { ...lugar }, para = { x: L.left + L.width / 2, y: L.top + L.height * 610 / 1254, s: L.width / 1254 }; lugar.fim = true; if (L.width) para.x = L.left + L.width / 2;
    const F = App.fundo.est, a0 = est.anel; F.escuro = 1; corpo.classList.add('sai-intro'); await animar(.95, (e, k) => { for (const c of 'xys') lugar[c] = M(de[c], para[c], e); est.fundo = 1 - k; F.escuro = 1 - k; est.anel = a0 * (1 - k); }, E.vai);
    corpo.classList.remove('em-intro', 'sai-intro'); if (App.conta.est.modo === 'espera') corpo.classList.add('em-login'); await App.esperar(.12); ativo = false; App.quadros.delete(desenha); removeEventListener('resize', mede); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  return { roda, espera, est, lugar };
});
