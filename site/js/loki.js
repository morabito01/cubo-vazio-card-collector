/* Loki: a noite fecha, um cosmos verde nasce, dois olhos e um sorriso aparecem no escuro e as correntes tomam a tela.
   Cosmos num shader; rosto e correntes em 2D, com os elos desenhados uma vez só. Tudo é criado só quando a carta vai sair. */
App.loki = App.efeito3d('loki', ['loki', 'correntes'], () => {
  const { $, sorte } = App, TAU = Math.PI * 2, tela = $('#loki'), tc = $('#correntes'), g = tc.getContext('2d');
  const est = { x: 0, y: 0, noite: 0, cosmo: 0, olho: 0, brilho: 0, riso: 0, fala: 0, pisca: 0, tomba: 0, treme: 0, chifre: 0, luz: 0, abre: 0 }; let gl = null, U = {}, ativo = false, t0 = 0, u = 1, dc = 1, elos = null, fios = [], cacos = [], aperto = 0;
  const FS = `precision highp float;uniform vec2 uR,uC;uniform float uT,uU,uN,uK,uO,uB,uS,uH,uL,uA;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float estrela(vec2 p,float e,float q){vec2 i=floor(p*e),f=fract(p*e)-.5;float k=h(i+3.1);if(k<q)return 0.;vec2 o=(vec2(h(i+7.),h(i+19.))-.5)*.6;float d=length(f-o),b=(k-q)/(1.-q);return (exp(-d*d*260.)*1.3+exp(-d*14.)*.22)*(.35+.65*b)*(.6+.4*sin(uT*(1.5+3.*b)+k*40.));}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;float m=min(uR.x*1.07,uR.y*.92),ap=1.6/(m*uU);vec2 p=(px-uC)/m;float r=length(p)+1e-4;vec3 c=vec3(0.);
  /* cosmos: nuvens em espiral, com poeira escura no meio delas, e estrelas em duas distâncias */
  if(uK>.001){vec2 q=rot(.75*log(r+.18)+uT*.035)*p*(1.25-.18*uK);vec2 w=vec2(fbm(q*1.7+uT*.05),fbm(q*1.7+8.-uT*.04));float a=fbm(q*2.2+w*2.1),b=fbm(q*3.6-w*1.6+uT*.03+4.),f=pow(clamp(1.-abs(2.*fbm(q*1.5+w*1.3+2.)-1.),0.,1.),5.);
    float v=smoothstep(.34,.86,a+.10*sin(uT*.4));vec3 neb=vec3(.004,.05,.022)*smoothstep(.2,.7,b)+vec3(.02,.36,.12)*v*(.3+b)+vec3(.20,.95,.34)*pow(v,2.6)*b*1.25+vec3(.62,1.,.52)*f*v*.62+vec3(.0,.24,.22)*pow(b,3.)*1.3+vec3(.75,.58,.16)*pow(f,2.)*smoothstep(.45,.75,b)*.35;
    neb*=(.35+.65*smoothstep(.05,.62,r))*.82;neb*=1.-.55*smoothstep(.55,.8,fbm(q*4.4+w*2.+11.));
    float s=estrela(rot(uT*.006)*p+3.,26.,.80)+estrela(rot(uT*.012)*p*.9+9.,11.,.88)*1.5+estrela(p+uT*.002,52.,.86)*.6;c=(neb*1.15+vec3(.78,1.,.80)*s*(.5+b))*uK*smoothstep(1.25-uK*1.6,1.6-uK*1.1,.9-r*.35+a*.4);}
  c*=1.-uH*.90*smoothstep(1.,.25,length((p-vec2(0.,.05))/vec2(.66,.56)));
  /* só o clarão dos olhos e do sorriso; o traço é desenhado em 2D por cima */
  if(uO>.001)for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec2 e=vec2(p.x*s-.205,p.y+.075)/.16;vec2 A=vec2(-.95,.18),B=vec2(1.02,-.30);float hh=clamp(dot(e-A,B-A)/dot(B-A,B-A),0.,1.);float d=max(length(e-A-(B-A)*hh)-.26*uO*sin(3.14*hh),0.)*.16;float fg=n(e*2.6+vec2(-uT*1.7,uT*1.1));
    c+=vec3(.07,.95,.24)*(exp(-d*15.)*.30+exp(-d*55.)*.38)*(.35+.65*uO)*(.7+uB*.9)*(.65+.7*fg);
    vec2 t=(e-vec2(1.15,-.46))*.16;t=mat2(.92,-.39,.39,.92)*t;float ra=max(t.x,0.),on=(n(vec2(ra*15.-uT*2.8,3.+s))-.5)*.11*smoothstep(0.,.14,ra);c+=vec3(.20,1.,.34)*step(0.,t.x)*exp(-ra*9.)*exp(-abs(t.y+on)*(120.-min(ra,.3)*230.))*(.35+uB*.9)*smoothstep(.2,.9,uO);}
  if(uS>.001){vec2 b=(p-vec2(0.,.215))/.25;float X=clamp(b.x/max(uS,.05),-1.,1.);float d=max(length(vec2(b.x-X*uS,b.y-(.20-.48*X*X-.05*X)*uS))-.13*uS*(1.-X*X),0.)*.25;c+=vec3(.07,.95,.24)*(exp(-d*17.)*.24+exp(-d*60.)*.36)*(.7+uB*.8);}
  c+=(vec3(.30,1.,.42)*exp(-r*3.4)+vec3(.85,1.,.85)*exp(-r*9.))*uL;
  float al=clamp(uN*1.75-(1.-min(r*1.05,1.))*.75,0.,1.);float d=n(p*7.+uT)*.5+n(p*17.)*.25,ab=uA<=0.?0.:smoothstep(-.08,.14,uA*2.-r-(d-.4)*.6);c+=vec3(.22,1.,.36)*(1.-ab)*ab*3.*step(.001,uA);al*=1.-ab;
  gl_FragColor=vec4(min(c,1.6)*al,al);}`;
  const liga = () => {
    if (gl) return true; gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
    for (const k of ['uR', 'uC', 'uT', 'uU', 'uN', 'uK', 'uO', 'uB', 'uS', 'uH', 'uL', 'uA']) U[k] = gl.getUniformLocation(pg, k);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0); return true;
  };
  /* dois elos: de frente (argola) e de lado (barra), em metal verde com luz própria */
  const fazElos = () => [0, 1].map(lado => {
    const c = document.createElement('canvas'); c.width = 176; c.height = 128; const x = c.getContext('2d'); x.translate(88, 64); x.lineCap = 'round'; const a = lado ? 7 : 27, L = 62;
    const forma = () => { x.beginPath(); if (lado) { x.moveTo(-L + 8, 0); x.lineTo(L - 8, 0); } else x.roundRect(-L + 9, -a, L * 2 - 18, a * 2, a); };
    x.shadowColor = '#2dff63'; x.shadowBlur = 20; x.strokeStyle = '#0b5a26'; x.lineWidth = lado ? 21 : 18; forma(); x.stroke(); x.shadowBlur = 0; x.strokeStyle = '#03180a'; x.lineWidth = lado ? 21 : 18; forma(); x.stroke();
    const m = x.createLinearGradient(0, -36, 0, 36); m.addColorStop(0, '#c9ffd0'); m.addColorStop(.28, '#3fe06a'); m.addColorStop(.55, '#0f6f31'); m.addColorStop(.8, '#1fb04c'); m.addColorStop(1, '#063d1a'); x.strokeStyle = m; x.lineWidth = lado ? 15 : 12; forma(); x.stroke();
    x.strokeStyle = '#eafff0cc'; x.lineWidth = 2.4; x.beginPath(); if (lado) { x.moveTo(-L + 12, -4); x.lineTo(L - 14, -4); } else { x.moveTo(-L + 34, -a - 2.5); x.lineTo(L - 40, -a - 2.5); } x.stroke(); return c;
  });
  const poe = (lado, x, y, a, e, al) => { const c = Math.cos(a) * e * dc, s = Math.sin(a) * e * dc; g.setTransform(c, s, -s, c, x * dc, y * dc); g.globalAlpha = al; g.drawImage(elos[lado], -88, -64); };
  /* olho direito (o esquerdo é espelhado): 1 unidade = meia largura do olho; o = quanto está aberto */
  const olho = (o, br) => {
    const reta = x => .22 - (x + 1) * .277, P = (x, y) => [x, reta(x) + (y - reta(x)) * o], cima = () => g.bezierCurveTo(...P(-.62, -.16), ...P(.22, -.54), ...P(1.02, -.34)), forma = () => { g.beginPath(); g.moveTo(...P(-1, .22)); cima(); g.bezierCurveTo(...P(.92, .02), ...P(.52, .31), ...P(.02, .33)); g.bezierCurveTo(...P(-.38, .35), ...P(-.72, .30), ...P(-1, .22)); };
    g.save(); forma(); g.clip(); let q = g.createLinearGradient(0, -.5, 0, .35); q.addColorStop(0, '#020c05'); q.addColorStop(.45, '#0d3f1c'); q.addColorStop(1, '#2c8f48'); g.fillStyle = q; g.fillRect(-1.2, -1, 2.6, 2);
    /* íris */
    g.save(); g.translate(.06, -.085); g.scale(.86, 1); q = g.createRadialGradient(0, .10, .03, 0, 0, .45); q.addColorStop(0, '#e2ffcf'); q.addColorStop(.28, '#86ff7c'); q.addColorStop(.62, '#22d353'); q.addColorStop(.86, '#0a7a30'); q.addColorStop(1, '#022a10'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, .45, 0, TAU); g.fill();
    g.lineWidth = .012; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r0 = .15 + .05 * (i % 3), r1 = .34 + .035 * ((i * 7) % 4); g.strokeStyle = i % 2 ? '#eaffd855' : '#04551f66'; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
    g.strokeStyle = '#011a0a'; g.lineWidth = .045; g.beginPath(); g.arc(0, 0, .44, 0, TAU); g.stroke();
    g.fillStyle = '#010a04'; g.beginPath(); g.moveTo(0, -.36); g.quadraticCurveTo(.115, 0, 0, .34); g.quadraticCurveTo(-.115, 0, 0, -.36); g.fill(); g.restore();
    /* sombra da pálpebra e luzes */
    g.lineWidth = .30; g.strokeStyle = '#000a04a6'; g.beginPath(); g.moveTo(...P(-1, .22)); cima(); g.stroke(); g.lineWidth = .16; g.stroke();
    if (br > 0) { g.globalCompositeOperation = 'lighter'; q = g.createRadialGradient(.06, -.02, 0, .06, -.02, .75); q.addColorStop(0, `rgba(150,255,140,${Math.min(.85, br * .5)})`); q.addColorStop(1, 'rgba(20,255,80,0)'); g.fillStyle = q; g.fillRect(-1.2, -1, 2.6, 2); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = '#f7fff2'; g.beginPath(); g.ellipse(-.09, -.15, .072, .095, .3, 0, TAU); g.fill(); g.globalAlpha *= .75; g.beginPath(); g.ellipse(.21, .10, .036, .05, .3, 0, TAU); g.fill(); g.restore();
    /* cílio: traço que engrossa e termina em pontas */
    const cilio = () => { g.beginPath(); g.moveTo(...P(-1.12, .29)); g.bezierCurveTo(...P(-.70, -.30), ...P(.16, -.76), ...P(1.0, -.60)); g.quadraticCurveTo(...P(1.16, -.58), ...P(1.36, -.62)); g.quadraticCurveTo(...P(1.24, -.40), ...P(1.08, -.24)); g.quadraticCurveTo(...P(1.02, -.12), ...P(.93, -.08)); g.lineTo(...P(1.0, -.33)); g.bezierCurveTo(...P(.22, -.53), ...P(-.60, -.14), ...P(-.96, .22)); g.closePath(); };
    cilio(); g.fillStyle = '#000502'; g.fill(); g.lineWidth = .018; g.strokeStyle = '#3dff6e'; g.globalAlpha *= .6; g.stroke(); g.globalAlpha /= .6;
    /* traço de baixo, dobra da pálpebra e sobrancelha */
    g.strokeStyle = '#b8ffbe'; g.lineWidth = .026; g.beginPath(); g.moveTo(...P(.90, -.02)); g.bezierCurveTo(...P(.72, .24), ...P(.40, .35), ...P(-.05, .355)); g.stroke();
    const al = g.globalAlpha, s = Math.max(0, o - .3) / .7; g.globalAlpha = al * s * .55; g.strokeStyle = '#2ee35d'; g.lineWidth = .02; g.beginPath(); g.moveTo(-.62, -.27); g.bezierCurveTo(-.2, -.66, .4, -.86, 1.02, -.80); g.stroke();
    g.globalAlpha = al * s; g.beginPath(); g.moveTo(-1.14, -.36); g.bezierCurveTo(-.55, -.80, .25, -1.10, 1.45, -1.12); g.bezierCurveTo(.55, -.94, -.10, -.66, -.94, -.14); g.quadraticCurveTo(-1.08, -.16, -1.16, -.30); g.fillStyle = '#000b04'; g.fill(); g.strokeStyle = '#2bd957'; g.lineWidth = .016; g.globalAlpha *= .5; g.stroke();
    /* clarão por cima de tudo: é o que faz o olho parecer aceso */
    g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; const f = .30 + Math.min(1.3, br) * .42, w = g.createRadialGradient(0, 0, 0, 0, 0, 1); w.addColorStop(0, `rgba(120,255,130,${f})`); w.addColorStop(.25, `rgba(40,255,95,${f * .42})`); w.addColorStop(1, 'rgba(0,255,70,0)'); g.fillStyle = w; g.save(); g.translate(.06, -.03); g.save(); g.scale(1.15, 1); g.fillRect(-1, -1, 2, 2); g.restore(); g.rotate(-.27); g.scale(2.3, .13 + .05 * br); g.fillRect(-1, -1, 2, 2); g.restore(); g.globalCompositeOperation = 'source-over';
  };
  /* sorriso de canto: 1 unidade = meia largura; s = quanto já abriu */
  const sorriso = (s, br) => {
    const y = Math.pow(s, .8), P = (a, b) => [a * s, b * y], C = (a, b, c, d, e, f) => g.bezierCurveTo(...P(a, b), ...P(c, d), ...P(e, f)), boca = () => { g.beginPath(); g.moveTo(...P(-1, -.24)); C(-.55, .10, .42, .12, 1.06, -.40); C(.80, .34, .34, .50, -.04, .49); C(-.46, .48, -.80, .22, -1, -.24); g.closePath(); };
    const topo = x => { const k = (x + 1) / 2.06, j = 1 - k; return j ** 3 * -.24 + 3 * j * j * k * .10 + 3 * j * k * k * .12 + k ** 3 * -.40; }, base = x => { const k = Math.abs(x + .02) / 1.05; return .49 - (x > 0 ? .89 : .73) * Math.pow(k, 2.3); }, meio = x => topo(x) + (base(x) - topo(x)) * .56;
    g.save(); boca(); g.clip(); const q = g.createLinearGradient(-s, 0, s * 1.06, 0); q.addColorStop(0, '#0b4a20'); q.addColorStop(.2, '#7fdc93'); q.addColorStop(.42, '#f3fff0'); q.addColorStop(.66, '#f3fff0'); q.addColorStop(.86, '#7fdc93'); q.addColorStop(1, '#0b4a20'); g.fillStyle = q; g.fillRect(-1.2, -.7, 2.5, 1.4);
    /* dentes: divisões finas, mordida e caninos pontudos */
    const cols = [-.86, -.72, -.565, -.40, -.215, -.02, .18, .37, .545, .70, .835, .95]; g.lineCap = 'round'; g.strokeStyle = '#0d5b28'; for (const x of cols) { g.lineWidth = .013 + .010 * Math.abs(x); g.beginPath(); g.moveTo(...P(x * .985, topo(x) - .02)); g.lineTo(...P(x, meio(x))); g.stroke(); const x2 = x * .97 + .07; g.beginPath(); g.moveTo(...P(x2, meio(x2))); g.lineTo(...P(x2 * .95, base(x2) + .02)); g.stroke(); }
    g.strokeStyle = est.fala > .05 ? '#021a08' : '#04300f'; g.lineWidth = .026 + .30 * est.fala; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const x = -1 + i / 60 * 2.05, d = c => Math.max(0, 1 - Math.abs(x - c) / .085), z = meio(x) + .15 * (d(-.485) + d(.46)) * .9; i ? g.lineTo(...P(x, z)) : g.moveTo(...P(x, z)); } g.stroke();
    g.lineWidth = .13; g.strokeStyle = '#03240d59'; g.beginPath(); g.moveTo(...P(-1, -.24)); C(-.55, .10, .42, .12, 1.06, -.40); g.stroke();
    if (br > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(60,255,110,${Math.min(.3, br * .16)})`; g.fillRect(-1.2, -.7, 2.5, 1.4); g.globalCompositeOperation = 'source-over'; } g.restore();
    boca(); g.lineJoin = 'round'; g.lineWidth = .040; g.strokeStyle = '#000802'; g.stroke(); g.lineWidth = .018; g.strokeStyle = '#6dff8d'; g.stroke();
    const al = g.globalAlpha; g.globalAlpha = al * Math.max(0, s - .7) / .3; g.strokeStyle = '#56f57d'; g.lineWidth = .024; g.beginPath(); g.moveTo(-1.02, -.37); g.quadraticCurveTo(-1.11, -.25, -1.01, -.13); g.moveTo(1.05, -.56); g.quadraticCurveTo(1.18, -.43, 1.09, -.27); g.stroke(); g.globalAlpha *= .5; g.beginPath(); g.moveTo(-.20, .66); g.quadraticCurveTo(.03, .71, .27, .64); g.stroke(); g.globalAlpha = al;
  };
  const rosto = () => {
    const m = Math.min(innerWidth * 1.07, innerHeight * .92) * dc, x = est.jx * dc, y = est.jy * dc; g.lineJoin = 'round';
    if (est.olho > .001) for (const l of [1, -1]) { const e = m * .16; g.globalAlpha = Math.min(1, est.olho * 5); { const c = Math.cos(est.tomba), s = Math.sin(est.tomba), ox = l * .205 * m, oy = -.075 * m; g.setTransform(e * l * c, e * l * s, -e * s, e * c, x + ox * c - oy * s, y + ox * s + oy * c); } olho(Math.max(.02, est.olho * (l > 0 ? 1 - est.pisca : 1 - .25 * est.fala)), est.brilho); }
    if (est.riso > .01) { const e = m * .25; g.globalAlpha = Math.min(1, est.riso * 6); { const c = Math.cos(est.tomba), s = Math.sin(est.tomba), h = 1 + .42 * est.fala; g.setTransform(e * c, e * s, -e * s * h, e * c * h, x - .215 * m * s, y + .215 * m * c); } sorriso(est.riso, est.brilho); }
    g.globalAlpha = 1;
  };
  const pinta = (dt, t) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, tc.width, tc.height); rosto();
    for (const f of fios) {
      f.t += dt; if (f.t < 0) continue; const k = Math.min(1, f.t / f.dur), cab = f.comp * (1 - Math.pow(1 - k, 2.2)), ps = f.passo, vib = f.vib * Math.exp(-Math.max(0, f.t - f.dur) * 3.2) + aperto * 2.2, puxa = 1 - .72 * aperto, nx = -Math.sin(f.a), ny = Math.cos(f.a);
      const ox = est.x + nx * f.longe * puxa, oy = est.y + ny * f.longe * puxa; f.elos.length = 0;
      for (let s = 0, i = 0; s < cab; s += ps, i++) { const q = s - f.comp / 2, on = Math.sin(q * .012 + t * 34 + f.fase) * vib + f.curva * (1 - Math.pow(q / f.comp * 2, 2)) * (1 - aperto); f.elos.push([i & 1, ox + Math.cos(f.a) * q + nx * on, oy + Math.sin(f.a) * q + ny * on]); }
      for (const l of [0, 1]) for (const e of f.elos) if (e[0] === l) poe(l, e[1], e[2], f.a, f.esc, f.alfa);
    }
    for (let i = cacos.length - 1; i >= 0; i--) { const p = cacos[i]; p.t += dt; const k = p.t / p.vida; if (k >= 1) { cacos[i] = cacos[cacos.length - 1]; cacos.pop(); continue; } const ar = Math.exp(-1.1 * dt); p.vx *= ar; p.vy = p.vy * ar + 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.g * dt; poe(p.l, p.x, p.y, p.a, p.e * (1 + k * .5), (1 - k) ** .7); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  };
  const desenha = (dt, t) => {
    if (!ativo) return;
    est.jx = est.x + sorte(-est.treme, est.treme); est.jy = est.y + sorte(-est.treme, est.treme);
    if (gl && est.abre < 1) { gl.viewport(0, 0, tela.width, tela.height); gl.uniform2f(U.uR, innerWidth, innerHeight); gl.uniform2f(U.uC, est.jx, est.jy); gl.uniform1f(U.uT, t - t0); gl.uniform1f(U.uU, u); for (const [k, v] of [['uN', est.noite], ['uK', est.cosmo], ['uO', est.olho], ['uB', est.brilho], ['uS', est.riso], ['uH', est.chifre], ['uL', est.luz], ['uA', est.abre]]) gl.uniform1f(U[k], v); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    const cheia = fios.length || cacos.length || est.olho > .001 || est.riso > .01; if (cheia || tc.suja) { pinta(dt, t); tc.suja = cheia; }
  };
  return {
    est, prepara() { liga(); elos ||= fazElos(); },
    abre(x, y) {
      this.prepara(); Object.assign(est, { x, y, noite: 0, cosmo: 0, olho: 0, brilho: 0, riso: 0, fala: 0, pisca: 0, tomba: 0, treme: 0, chifre: 0, luz: 0, abre: 0 }); u = App.prefs.leve ? .5 : innerWidth < 700 ? 1 : .8; tela.width = Math.round(innerWidth * u); tela.height = Math.round(innerHeight * u); u = tela.height / innerHeight;
      dc = App.dpr(1.5); tc.width = innerWidth * dc; tc.height = innerHeight * dc; fios = []; cacos = []; aperto = 0; t0 = App.agora; ativo = true; App.quadros.add(desenha);
    },
    /* correntes cruzando a tela de ponta a ponta; as últimas passam mais perto e maiores */
    correntes(n, dur) {
      const D = Math.hypot(innerWidth, innerHeight), b = Math.min(innerWidth, innerHeight) / 900; if (App.prefs.leve) n = Math.ceil(n * .6);
      for (let i = 0; i < n; i++) { const k = i / (n - 1), e = (.34 + .42 * k * Math.random() + (i % 5 === 4 ? .34 : 0)) * Math.max(.72, b), a = i * 2.399 + sorte(-.2, .2), longe = (i % 2 ? 1 : -1) * sorte(.05, .46) * Math.min(innerWidth, innerHeight) * (1 - k * .3); fios.push({ t: -k * dur * .82, dur: .34, a, longe, comp: D * 1.25, passo: 86 * e, esc: e, vib: 15 * e, curva: sorte(-60, 60) * b, fase: sorte(0, TAU), alfa: 1, elos: [] }); }
    },
    aperta(k) { aperto = k; },
    explode() {
      for (const f of fios) for (const e of f.elos) { if (e[1] < -90 || e[2] < -90 || e[1] > innerWidth + 90 || e[2] > innerHeight + 90) continue; const dx = e[1] - est.x, dy = e[2] - est.y, d = Math.hypot(dx, dy) || 1, v = sorte(500, 1500) * (1.25 - Math.min(.8, d / 1100)), w = sorte(-.5, .5), c = Math.cos(w), s = Math.sin(w); cacos.push({ l: e[0], x: e[1], y: e[2], vx: (dx * c - dy * s) / d * v, vy: (dx * s + dy * c) / d * v - 160, a: f.a, g: sorte(-13, 13), e: f.esc * sorte(.75, 1.15), t: 0, vida: sorte(.8, 1.7) }); }
      fios = []; aperto = 0; tc.suja = true;
    },
    fecha() { ativo = false; App.quadros.delete(desenha); fios = []; cacos = []; if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tc.width, tc.height); tc.width = tc.height = 1; }
  };
});
