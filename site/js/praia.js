/* Férias de verão: uma onda cobre a tela, recua e deixa uma praia ensolarada; a carta chega surfando.
   Céu, mar e areia num shader; coqueiros, gaivotas, bola e prancha em 2D; a onda que cobre a tela fica por cima da carta, em outra camada. */
App.praia = App.efeito3d('praia', ['praia', 'praia-2d', 'praia-onda'], () => {
  const { sorte } = App, TAU = Math.PI * 2, M = (a, b, k) => a + (b - a) * k, nova = (id, antes) => { const v = document.getElementById(id); if (v) return v; const c = document.createElement('canvas'); c.id = id; c.setAttribute('aria-hidden', 'true'); antes.before(c); return c; };
  const atras = App.$('#fundo'), F = App.fundo.est, cena = nova('praia', atras), t2 = nova('praia-2d', atras), onda = nova('praia-onda', App.$('#particulas')), g = t2.getContext('2d');
  const est = { dia: 0, sol: 0, onda: -.3, volta: 0, palmas: 0, prancha: 0, px: 0, py: 0, pa: 0, crista: 0, bola: -1, br: 1 };
  let A = null, B = null, ativo = false, t0 = 0, u = 1, dc = 1, folha = null, gaivotas = [], fica = false, espera = 0, eu = 0;
  const RUIDO = `precision highp float;uniform vec2 uR;uniform float uT,uU;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float renda(vec2 p){float a=abs(n(p)-.5)*2.,b=abs(n(p*2.1+5.)-.5)*2.;return pow(1.-min(a,1.),5.)*.75+pow(1.-min(b,1.),6.)*.55;}`;
  const CENA = RUIDO + `uniform float uDia,uSol,uBr;
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;float m=min(uR.x,uR.y),hz=uR.y*.47,x=p.x/m,y=p.y/m;vec2 sc=vec2(uR.x*.76,M_SOL);vec3 c;
  float dS=length(p-sc)/m;
  if(p.y<hz){float k=p.y/hz;c=mix(vec3(.05,.40,.86),vec3(.50,.84,.98),pow(k,1.15));c=mix(c,vec3(1.,.90,.70),pow(k,7.)*.62);
    float nu=fbm(vec2(x*1.7+uT*.018,y*4.6+3.)),nb=fbm(vec2(x*3.4+uT*.03,y*8.+9.));float q=smoothstep(.50,.74,nu*.72+nb*.34+.10*sin(k*3.1))*smoothstep(.05,.45,k);c=mix(c,mix(vec3(.84,.91,.98),vec3(1.,.98,.94),nb),q*.92);
    /* ilha ao longe */float il=hz-m*(.085*smoothstep(.30,.0,abs(x-uR.x/m*.20))+.03*n(vec2(x*9.,1.))+.02*n(vec2(x*30.,4.)))*smoothstep(.36,.22,abs(x-uR.x/m*.20));if(p.y>il){c=mix(vec3(.16,.50,.42),vec3(.46,.76,.78),.45+.3*n(vec2(x*40.,y*40.)));}
  }else{float sh=uR.y*.745+m*(.030*sin(uT*.95)+.030*n(vec2(x*2.2+uT*.05,uT*.12)));float d=(p.y-hz)/(sh-hz);
    if(d<1.){float z=1./(d*1.05+.045);vec2 w=vec2((p.x-uR.x*.5)/m*z*1.7,z*2.6+uT*.55);float a=n(w*vec2(1.3,2.6)),b=n(w*vec2(3.4,6.)+vec2(uT*.4,0.));
      c=mix(vec3(.02,.33,.62),vec3(.03,.62,.76),smoothstep(0.,.45,d));c=mix(c,vec3(.36,.92,.86),smoothstep(.45,1.,d));c+=(a-.5)*.16+(b-.5)*.10;
      float rs=fract(d*1.55-uT*.115+n(vec2(x*2.6,floor(d*1.55-uT*.115)))*.28);float lin=smoothstep(.88,.97,rs)*smoothstep(1.,.985,rs)*smoothstep(.12,.45,d);c=mix(c,vec3(1.),lin*(.55+.45*n(vec2(x*26.,d*30.))));c-=.10*smoothstep(.70,.90,rs)*smoothstep(.97,.90,rs)*smoothstep(.2,.5,d);
      c=mix(c,vec3(1.),renda(vec2(x*8.,d*10.-uT*.5))*smoothstep(.70,1.,d)*.62);
      float br=pow(n(vec2(w.x*7.,w.y*10.)),9.)*3.2*exp(-pow((p.x-sc.x)/(m*(.10+.34*d)),2.));c+=vec3(1.,.93,.70)*br*uSol*1.6+vec3(1.,.96,.86)*pow(b,14.)*1.2;c=mix(c,vec3(.62,.90,.98),exp(-d*16.)*.55);}
    else{float e=(p.y-sh)/m;c=vec3(.97,.85,.61);c*=.93+.10*fbm(vec2(x*4.,y*13.))+.05*sin(y*70.+fbm(vec2(x*3.,y*3.))*9.);c+=(h(floor(p*.8))-.5)*.05;float mo=smoothstep(.085,.0,e+.018*n(vec2(x*7.,2.)));c=mix(c,vec3(.70,.60,.46),mo*.85);c=mix(c,vec3(.62,.86,.90),mo*mo*.45);
      float es=smoothstep(.020,.004,e+.010*n(vec2(x*18.,uT*.6)));c=mix(c,vec3(1.),es);c=mix(c,vec3(1.),renda(vec2(x*12.,e*30.+uT*.3))*smoothstep(.06,.0,e)*.7);c+=vec3(1.,.95,.8)*pow(h(floor(p*.5)),260.)*.8;}
  }
  float an=atan(p.y-sc.y,p.x-sc.x);float ra=pow(n(vec2(an*5.+uT*.05,1.))*n(vec2(an*11.-uT*.07,4.))*2.2,2.);
  c+=uSol*(vec3(1.,.93,.70)*exp(-dS*dS*160.)*2.4+vec3(1.,.82,.48)*exp(-dS*5.2)*.62+vec3(1.,.88,.60)*ra*exp(-dS*1.35)*.42);c=1.-exp(-c*1.55);c=pow(c,vec3(1.18))*1.10;gl_FragColor=vec4(c*uBr,1.)*uDia;}`.replace('M_SOL', 'mix(hz*1.05,hz*.30,uSol)');
  const ONDA = RUIDO + `uniform float uO,uV;
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;float m=min(uR.x,uR.y),x=p.x/m,y=p.y/m,H=uR.y/m;
  float f=H*(1.-uO)+.050*sin(x*3.1+uT*1.5)+.030*sin(x*7.3-uT*2.3)+(fbm(vec2(x*3.,uT*.7))-.5)*.17,d=y-f;
  /* corpo da onda: turquesa com renda de espuma escorrendo */
  float corre=mix(-uT*.9,uT*.7,uV);vec2 q=vec2(x*5.+.5*sin(y*4.+uT),y*4.2+corre);float r=renda(q),r2=renda(q*1.9+3.),b=fbm(vec2(x*2.3,y*2.+corre*.7));
  vec3 c=mix(vec3(.10,.80,.80),vec3(.01,.36,.62),smoothstep(.0,.95,d));c+=(b-.5)*.30;c=mix(c,vec3(1.),clamp(r*.85+r2*.45,0.,1.)*(.85-.35*smoothstep(.1,.9,d)));
  /* crista: rolo de espuma grosso, com luz em cima */
  float bo=fbm(vec2(x*9.,y*9.-uT*1.6)),es=smoothstep(.17+.10*bo,.03,d);vec3 br=mix(vec3(.72,.90,.94),vec3(1.),smoothstep(.25,.62,bo+.35*smoothstep(.12,.0,d)));c=mix(c,br,es);
  float al=smoothstep(-.012,.012,d+(bo-.5)*.05);
  /* respingos à frente e a renda molhada que fica para trás quando ela recua */
  float gt=step(.80,n(vec2(x*46.,(y+uT*.5)*46.)))*smoothstep(-.13,.0,d)*step(d,.0)*(1.-uV*.6);float rst=uV*smoothstep(-.42,.0,d)*step(d,.012)*clamp(r*1.15+r2*.5,0.,1.);
  float fo=max(gt,rst*.9)*(1.-al);c=mix(c,vec3(1.),fo);gl_FragColor=vec4(c,1.)*max(al,fo)*step(-.25,uO);}`;
  const placa = (tela, fs, nomes) => {
    const gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, pg = gl.createProgram(), U = {};
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pg); gl.useProgram(pg); for (const k of ['uR', 'uT', 'uU', ...nomes]) U[k] = gl.getUniformLocation(pg, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    return { gl, U, tela, limpa() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }, pinta(v) { gl.viewport(0, 0, tela.width, tela.height); gl.uniform2f(U.uR, innerWidth, innerHeight); gl.uniform1f(U.uU, tela.height / innerHeight); for (const k in v) gl.uniform1f(U[k], v[k]); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  };
  /* uma folha de coqueiro, desenhada uma vez e girada para montar a copa */
  const fazFolha = () => {
    const c = document.createElement('canvas'); c.width = 620; c.height = 330; const x = c.getContext('2d'), em = k => { const q = 1 - k; return [q * q * 12 + 2 * q * k * 300 + k * k * 600, q * q * 96 + 2 * q * k * 10 + k * k * 250]; };
    for (const lado of [-1, 1]) for (let i = 0; i < 46; i++) { const k = .05 + i / 46 * .94, [a, b] = em(k), [a2, b2] = em(Math.min(1, k + .02)), an = Math.atan2(b2 - b, a2 - a), l = 118 * Math.sin(Math.min(1, k * 1.25 + .16) * 2.75) + 16, at = an + lado * (1.02 - k * .45) + (i % 3 - 1) * .06, ex = a + Math.cos(at) * l, ey = b + Math.sin(at) * l + l * .20, nx = -Math.sin(at) * 6.5, ny = Math.cos(at) * 6.5; const cl = lado < 0 ? 40 : 27; x.fillStyle = `hsl(${128 - i % 4 * 9} 62% ${cl + (i % 3) * 4 - k * 6}%)`; x.beginPath(); x.moveTo(a - nx * .5, b - ny * .5); x.quadraticCurveTo(a + Math.cos(at) * l * .5 - nx, b + Math.sin(at) * l * .5 - ny, ex, ey); x.quadraticCurveTo(a + Math.cos(at) * l * .5 + nx, b + Math.sin(at) * l * .5 + ny, a + nx * .5, b + ny * .5); x.fill(); }
    x.strokeStyle = '#b9c65a'; x.lineCap = 'round'; for (let i = 0; i < 30; i++) { const [a, b] = em(i / 30), [d, e] = em((i + 1) / 30); x.lineWidth = 7 - i * .19; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); } return c;
  };
  const coqueiro = (x0, y0, x1, y1, e, lado, t) => {
    const b = Math.sin(t * .8 + lado) * 9 * e, cx = (x0 + x1) / 2 + lado * 70 * e, cy = (y0 + y1) / 2, p = k => [(1 - k) ** 2 * x0 + 2 * (1 - k) * k * cx + k * k * (x1 + b), (1 - k) ** 2 * y0 + 2 * (1 - k) * k * cy + k * k * y1]; g.lineCap = 'butt';
    for (let i = 0; i < 26; i++) { const [a, c] = p(i / 26), [d, f] = p((i + 1.12) / 26), w = (40 - i * .72) * e; g.lineWidth = w; g.strokeStyle = i % 2 ? '#8a5a34' : '#9c6a3f'; g.beginPath(); g.moveTo(a, c); g.lineTo(d, f); g.stroke(); g.lineWidth = w * .34; g.strokeStyle = '#c4935a88'; g.beginPath(); g.moveTo(a + lado * w * .24, c); g.lineTo(d + lado * w * .24, f); g.stroke(); g.lineWidth = w; g.strokeStyle = '#4e2e1a66'; g.beginPath(); g.moveTo(M(a, d, .86), M(c, f, .86)); g.lineTo(d, f); g.stroke(); }
    const X = x1 + b, Y = y1; for (const [i, a] of [-2.9, -.2, -2.35, -.75, -1.9, -1.25, -1.57, 2.95, .25].entries()) { const v = a + Math.sin(t * 1.15 + i * 1.3 + lado) * .045, esq = Math.cos(a) < 0; g.save(); g.translate(X, Y); g.rotate(esq ? v + Math.PI : v); g.scale((esq ? -1 : 1) * e * .86, e * .86); g.drawImage(folha, -12, -96); g.restore(); }
    for (const [dx, dy] of [[-15, 13], [13, 15], [-1, 25]]) { const r = 15 * e, q = g.createRadialGradient(X + dx * e - r * .3, Y + dy * e - r * .4, r * .1, X + dx * e, Y + dy * e, r); q.addColorStop(0, '#c08a55'); q.addColorStop(1, '#4d2c17'); g.fillStyle = q; g.beginPath(); g.arc(X + dx * e, Y + dy * e, r, 0, TAU); g.fill(); }
  };
  const gomos = (r, cores, n, gira) => { for (let i = 0; i < n; i++) { g.fillStyle = cores[i % cores.length]; g.beginPath(); g.moveTo(0, -r * .35); g.arc(0, 0, r, gira + i / n * TAU, gira + (i + 1) / n * TAU); g.fill(); } };
  const guardaSol = (x, y, e) => { g.save(); g.translate(x, y); g.rotate(.22); g.strokeStyle = '#f7ead2'; g.lineWidth = 9 * e; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -250 * e); g.stroke(); const L = 170 * e, H = 105 * e, Y = -240 * e; for (let i = 0; i < 8; i++) { const a = -1 + i / 4, b = -1 + (i + 1) / 4, X = k => Math.sin(k * Math.PI / 2) * L; g.fillStyle = i % 2 ? '#fff3e0' : '#ee1515'; g.beginPath(); g.moveTo(0, Y - H); g.quadraticCurveTo(X(a) * .92, Y - H * .82, X(a), Y); g.quadraticCurveTo((X(a) + X(b)) / 2, Y + 20 * e, X(b), Y); g.quadraticCurveTo(X(b) * .92, Y - H * .82, 0, Y - H); g.fill(); } g.fillStyle = '#ffb81f'; g.beginPath(); g.arc(0, Y - H, 8 * e, 0, TAU); g.fill(); g.restore(); };
  const estrela = (x, y, r, a) => { g.save(); g.translate(x, y); g.scale(1, .62); g.rotate(a); g.fillStyle = '#ff7a3c'; g.strokeStyle = '#c8481d'; g.lineWidth = r * .09; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .42 : r, b = i / 10 * TAU; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd0a0'; for (let i = 0; i < 5; i++) for (const k of [.3, .55, .76]) { const b = i / 5 * TAU; g.beginPath(); g.arc(Math.cos(b) * r * k, Math.sin(b) * r * k, r * .05, 0, TAU); g.fill(); } g.restore(); };
  /* a onda que traz a carta e a prancha embaixo dela */
  const crista = (x, y, e, k, t) => { if (k < .01) return; g.save(); g.globalAlpha = Math.min(1, k * 1.6); g.translate(x, y); g.scale(e * k, e * k); const q = g.createLinearGradient(0, -190, 0, 190); q.addColorStop(0, '#aef6ee'); q.addColorStop(.35, '#1fc3cf'); q.addColorStop(1, '#0a6fa8'); g.fillStyle = q; g.beginPath(); g.moveTo(-760, 190); g.bezierCurveTo(-420, 170, -260, 40, -120, 10); g.bezierCurveTo(60, -20, 190, -70, 300, -190); g.bezierCurveTo(420, -150, 400, -10, 330, 40); g.bezierCurveTo(420, 120, 560, 180, 800, 190); g.closePath(); g.fill(); g.strokeStyle = '#ffffffb0'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-560 + i * 90, 176 - i * 9); g.bezierCurveTo(-180 + i * 50, 140 - i * 14, 90 + i * 24, 60 - i * 22, 268 + i * 9, -120 + i * 22); g.stroke(); } g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { const a = i / 30, X = 190 + a * 220 + Math.sin(i * 7 + t * 9) * 16, Y = -196 + a * a * 236 + Math.cos(i * 5 + t * 11) * 14; g.beginPath(); g.arc(X, Y, 20 + (i * 13 % 17), 0, TAU); g.fill(); } for (let i = 0; i < 34; i++) { g.beginPath(); g.arc(-740 + i * 46, 186 + Math.sin(i * 3 + t * 6) * 9, 20 + i * 7 % 15, 0, TAU); g.fill(); } g.restore(); };
  const prancha = (x, y, e, a, k) => { if (k < .01) return; g.save(); g.globalAlpha = Math.min(1, k); g.translate(x, y); g.rotate(a); g.scale(e, e); const f = () => { g.beginPath(); g.moveTo(-300, 4); g.quadraticCurveTo(-170, -36, 60, -34); g.quadraticCurveTo(240, -32, 330, -26); g.quadraticCurveTo(230, 36, 40, 36); g.quadraticCurveTo(-190, 36, -300, 4); g.closePath(); }; f(); g.fillStyle = '#fff3e0'; g.fill(); g.save(); f(); g.clip(); g.fillStyle = '#ee1515'; g.fillRect(-320, 8, 700, 40); g.fillRect(150, -40, 34, 90); g.fillStyle = '#ffb81f'; g.fillRect(192, -40, 14, 90); g.fillStyle = '#ffffff66'; g.fillRect(-300, -34, 640, 9); g.restore(); f(); g.lineWidth = 5; g.strokeStyle = '#5a1016'; g.stroke(); g.restore(); };
  const pinta = t => {
    const W = innerWidth, H = innerHeight, m = Math.min(W, H), e = m / 900 * (W < 700 ? 1.25 : 1); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t2.width, t2.height); if (est.palmas < .01 && est.crista < .01 && est.prancha < .01) return; g.setTransform(dc, 0, 0, dc, 0, 0); const k = est.palmas;
    if (k > .01) {
      g.globalAlpha = Math.min(1, k * 2);
      for (const v of gaivotas) { const q = (t - t0) * v.v + v.x, X = (q % 1.4 - .2) * W, Y = H * (v.y + .02 * Math.sin(t * 1.3 + v.f)), a = Math.sin(t * 7 * v.b + v.f) * .5 + .18, s = v.e * e; g.save(); g.translate(X, Y); g.scale(s, s); g.fillStyle = '#fff'; g.strokeStyle = '#5b6b78'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-46, -30 * a); g.quadraticCurveTo(-24, -34 * a - 8, -5, -3); g.lineTo(5, -3); g.quadraticCurveTo(24, -34 * a - 8, 46, -30 * a); g.quadraticCurveTo(22, -14 * a, 6, 6); g.lineTo(-6, 6); g.quadraticCurveTo(-22, -14 * a, -46, -30 * a); g.fill(); g.stroke(); g.restore(); }
      guardaSol(W * (W < 700 ? .86 : .885), H * .93, e * M(.6, 1, k)); estrela(W * .30, H * .93, 34 * e, .3); estrela(W * .70, H * .965, 22 * e, 1.1);
      if (est.bola >= 0) { const q = est.bola, r = 46 * e, X = M(-.08, .22, q) * W, Y = H * .90 - Math.abs(Math.sin(q * Math.PI * 2.5)) * H * .22 * (1 - q); g.fillStyle = '#7a54264d'; g.beginPath(); g.ellipse(X, H * .90 + r * .95, r * .9, r * .2, 0, 0, TAU); g.fill(); g.save(); g.translate(X, Y); g.rotate(q * 9); gomos(r, ['#ee1515', '#fff', '#ffb81f', '#fff', '#1f8fe0', '#fff'], 6, 0); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -r * .35, r * .16, 0, TAU); g.fill(); g.restore(); const z = g.createRadialGradient(X - r * .3, Y - r * .4, r * .1, X, Y, r); z.addColorStop(0, '#ffffff70'); z.addColorStop(.5, '#fff0'); z.addColorStop(1, '#0005'); g.fillStyle = z; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); }
      const f = (1 - k) * 380 * e; coqueiro(-60 * e - f, H * 1.02, W * (W < 700 ? .10 : .115) - f, H * .20, e * 1.02, -1, t); coqueiro(W + 90 * e + f, H * .86, W * (W < 700 ? .97 : .93) + f, H * .13, e * .84, 1, t + 2); g.globalAlpha = 1;
    }
    crista(est.px, est.py + 90 * e, e * .82, est.crista, t); prancha(est.px, est.py, e * .92, est.pa, est.prancha);
    if (est.br < .99) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1 - est.br; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  };
  /* de fundo, sem carta de verão em cena, 30 quadros por segundo bastam (15 no modo leve): sobra placa de vídeo para as cartas */
  const desenha = (dt, t) => { if (!ativo) return; F.praia = est.dia; espera += dt; if (fica && est.onda < -.22 && est.prancha < .01 && est.crista < .01 && espera < (App.prefs.leve ? 1 / 16 : 1 / 32)) return; espera = 0; if (A && est.dia > .003) { A.pinta({ uT: t - t0, uDia: est.dia, uSol: est.sol, uBr: est.br }); A.suja = 1; } else if (A?.suja) { A.limpa(); A.suja = 0; } if (B && est.onda > -.22) { B.pinta({ uT: t - t0, uO: est.onda, uV: est.volta }); B.suja = 1; } else if (B?.suja) { B.limpa(); B.suja = 0; } pinta(t); };
  return {
    est, prepara() { A ||= placa(cena, CENA, ['uDia', 'uSol', 'uBr']); B ||= placa(onda, ONDA, ['uO', 'uV']); folha ||= fazFolha(); },
    get fica() { return fica; },
    /* cenário atrás das cartas enquanto o pacote de verão está sendo aberto */
    async fundo(liga) {
      const vez = ++eu; if (liga) { if (!fica) { fica = true; this.abre(); } const d0 = est.dia; App.animar(1.8, e => { if (vez === eu) { est.palmas = Math.max(est.palmas, e); est.sol = Math.max(est.sol, e); est.br = App.mistura(est.br, 1, e); } }, App.E.sai); if (est.bola < 0) App.animar(3.4, e => { est.bola = e; }, App.E.sai); await App.animar(1.1, e => { if (vez === eu) est.dia = App.mistura(d0, 1, e); }); return; }
      if (!fica) return; const d0 = est.dia; await App.animar(.7, e => { if (vez === eu) { est.dia = d0 * (1 - e); est.palmas = Math.min(est.palmas, 1 - e); } }); if (vez === eu) { est.dia = est.palmas = 0; }
    },
    luz(v, dur = .6) { const b0 = est.br; if (fica) App.animar(dur, e => { est.br = App.mistura(b0, v, e); }); },
    async sai() { if (!fica) return; await this.fundo(false); fica = false; this.fecha(); },
    abre() {
      if (fica && ativo) return; this.prepara(); Object.assign(est, { dia: 0, sol: 0, onda: -.3, volta: 0, palmas: 0, prancha: 0, crista: 0, bola: -1, br: 1 }); document.body.classList.add('na-praia'); u = App.prefs.leve ? .45 : innerWidth < 700 ? .8 : App.movel ? .6 : .75; dc = App.dpr(App.prefs.leve ? 1 : 1.5);
      for (const c of [cena, onda]) { c.width = Math.round(innerWidth * u); c.height = Math.round(innerHeight * u); } t2.width = innerWidth * dc; t2.height = innerHeight * dc; t0 = App.agora; ativo = true; App.quadros.add(desenha);
      gaivotas = Array.from({ length: 5 }, (_, i) => ({ x: i * .21, y: .10 + i * 37 % 5 * .055, v: .055 + i * .012, f: i * 1.9, b: 1 + i % 3 * .16, e: .55 + i % 3 * .28 }));
    },
    fecha() { if (fica) return; ativo = false; F.praia = 0; document.body.classList.remove('na-praia'); App.quadros.delete(desenha); A?.limpa(); B?.limpa(); for (const c of [cena, onda, t2]) c.width = c.height = 1; }
  };
});
