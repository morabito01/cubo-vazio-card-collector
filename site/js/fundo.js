/* Cenário (crepúsculo, eclipse, montanhas) e aura das cartas, desenhados na placa de vídeo */
App.fundo = (() => {
  const tela = App.$('#fundo'), gl = tela.getContext('webgl', { antialias: false, alpha: false });
  const est = { foco: [0, 0], eclipse: .3, escuro: 0, flash: [0, 0, 0], tom: [1, 1, 1], tinge: 0, ret: null, aura: 0, forca: 0, carga: 0, praia: 0 };
  if (!gl) return { est, mede() { }, liga() { } };
  const auras = []; let prog, U = {}, escala = App.movel ? .5 : .6, lento = 0, vez = 0, caiu = false;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = () => `precision highp float;
uniform vec2 uR,uFoco;uniform float uT,uEcl,uEsc,uF,uK,uU;uniform vec4 uC;uniform vec3 uFl;uniform vec4 uTom;uniform int uA;uniform sampler2D uN;
float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uN,(i+f+.5)/256.).r;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*N(p);p=p*2.03+17.3;a*=.5;}return s/.94;}
float serra(float x,float s){float h=0.,a=.5;for(int i=0;i<5;i++){h+=a*(1.-abs(2.*N(vec2(x,s))-1.));x=x*2.1+7.7;a*=.48;}return h;}
vec3 cena(vec2 px){
  float m=min(uR.y,uR.x*1.45);vec2 q=(px-uFoco)/m;float d=length(q),e=max(d-uEcl,0.),y=px.y/uR.y;vec2 dir=q/max(d,1e-4);
  vec3 c=mix(vec3(.020,.011,.020),vec3(.17,.020,.026),smoothstep(.1,1.05,y));
  float r1=N(dir*11.+uT*.22)*N(dir*27.-uT*.15+40.);r1=pow(r1*2.1,1.7);
  float cor=exp(-e*13.)*(.55+r1*1.1)+exp(-e*3.1)*.34*(.55+r1*.8);
  vec3 brasa=mix(vec3(.72,.025,.035),vec3(1.,.50,.30),exp(-e*34.));
  float disco=smoothstep(uEcl-.004,uEcl+.004,d);
  c=c*mix(.12,1.,disco)+brasa*cor*disco*1.15;
  float n=fbm(vec2(px.x/m*7.+uT*.10,px.y/m*17.+uT*.02)+fbm(px/m*5.-uT*.05)*3.);
  float nuv=smoothstep(.40,.72,n)*smoothstep(.0,.75,y);
  c=mix(c,vec3(.045,.010,.018)+brasa*.42*exp(-d*2.4),nuv*.72);
  for(int i=0;i<3;i++){float f=float(i);float h=serra(px.x/m*(2.2+f*1.1)+f*31.+3.,f*9.+2.)*(.30-f*.045)-.045-f*.028;
    float k=smoothstep(0.,.004,(h-(1.-y)*uR.y/m));vec3 mc=mix(vec3(.15,.018,.028),vec3(.012,.006,.010),(f+.4)/2.4)+brasa*.10*exp(-d*3.)*(1.-f*.4);
    c=mix(c,mc+vec3(.10,.012,.016)*smoothstep(.0,.16,h-(1.-y)*uR.y/m)*(1.-f*.33),k);}
  float nev=fbm(vec2(px.x/m*5.-uT*.18,px.y/m*8.));c+=vec3(.30,.03,.04)*nev*exp(-(1.-y)*7.)*.55;
  return c;}
${auras.map((a, i) => `vec3 aura${i}(float d,vec2 q,vec2 dir,float r,float t,float k){${a}}`).join('\n')}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;vec3 c=cena(px);c=mix(c,(c.r*.8+c.g*.6+c.b*.2)*uTom.rgb*1.15,uTom.a)*(1.-uEsc);
  if(uF>.002){vec2 v=px-uC.xy,b=abs(v)-uC.zw+4.;float s=min(uR.x,uR.y)/8.;float d=(length(max(b,0.))+min(max(b.x,b.y),0.)-4.)/s;
    vec2 q=v/s;float r=length(q);vec2 dir=q/max(r,1e-3);d=max(d,0.);vec3 a=vec3(0.);
    ${auras.map((_, i) => `if(uA==${i})a=aura${i}(d,q,dir,r,uT,uK);`).join('')}
    a=max(a,0.)*uF;c=c+a*(1.-c*.5);}
  c+=uFl;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/170.;
  gl_FragColor=vec4(c,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  /* nunca fica branco: se o aparelho desligar esta tela, ela se esconde (fica o escuro de trás) e volta quando ele devolver */
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); caiu = true; tela.style.visibility = 'hidden'; App.solta3d?.(['praia']); }); tela.addEventListener('webglcontextrestored', () => { caiu = false; liga(); tela.style.visibility = ''; });
  const liga = () => {
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS())); gl.linkProgram(prog); gl.useProgram(prog);
    for (const n of ['uR', 'uFoco', 'uT', 'uEcl', 'uEsc', 'uF', 'uK', 'uU', 'uC', 'uFl', 'uTom', 'uA', 'uN']) U[n] = gl.getUniformLocation(prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const n = new Uint8Array(65536 * 4); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 256;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, n); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    mede(); App.quadros.add(desenha);
  };
  const mede = () => { const u = App.dpr(1.5) * Math.min(escala, App.prefs.leve ? .4 : 1); tela.width = Math.round(innerWidth * u); tela.height = Math.round(innerHeight * u); tela.u = tela.height / innerHeight; };
  const desenha = (dt, t) => {
    if (caiu || document.body.classList.contains('em-luta')) return;
    /* no celular o cenário parado é refeito um quadro sim, um não: sobra placa de vídeo para as cartas */
    if (App.movel && dt && dt < .024 && !est.ret && !est.flash[0] && (vez ^= 1)) return;
    if (dt > (App.movel ? .026 : .034)) { if (++lento > 40 && escala > .3) { escala -= .12; lento = 0; mede(); } } else if (lento) lento -= .5;
    gl.viewport(0, 0, tela.width, tela.height); const r = est.ret || { x: 0, y: 0, l: 1, a: 1 };
    gl.uniform2f(U.uR, innerWidth, innerHeight); gl.uniform2f(U.uFoco, ...est.foco); gl.uniform1f(U.uT, t); gl.uniform1f(U.uEcl, est.eclipse); gl.uniform1f(U.uEsc, 1 - (1 - est.escuro) * (1 - est.praia));
    gl.uniform1f(U.uF, est.ret ? est.forca : 0); gl.uniform1f(U.uK, est.carga); gl.uniform1f(U.uU, tela.u); gl.uniform4f(U.uC, r.x, r.y, r.l, r.a); gl.uniform3f(U.uFl, ...est.flash); gl.uniform4f(U.uTom, ...est.tom, est.tinge); gl.uniform1i(U.uA, est.aura);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { est, mede, liga, agora: () => desenha(0, App.agora), novaAura: glsl => auras.push(glsl) - 1 };
})();
