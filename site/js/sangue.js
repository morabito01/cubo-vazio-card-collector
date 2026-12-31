/* Frases de terror na tela e sangue escorrendo, que derrete o que estava embaixo e depois escoa */
App.sangue = App.efeito3d('sangue', ['sangue'], () => {
  const tela = App.$('#sangue'), gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), pal = App.$('#frases'), { sorte } = App;
  const est = { cobre: 0, derrete: 0, escoa: 0 }; let ativo = false, t0 = 0, u = 1, U = {};
  /* modo: 'preto' (fundo preto, letra vermelha), 'vermelho' (o inverso) ou 'solto' (sem fundo) */
  const frase = (txt, modo, classe = '') => { pal.className = 'liga ' + modo; pal.replaceChildren(); const p = App.cria('p', classe, pal); p.textContent = txt; p.style.transform = `translate(${sorte(-8, 8)}px,${sorte(-8, 8)}px) rotate(${sorte(-2.5, 2.5)}deg)`; };
  const risada = (n, modo, junta) => { if (!junta) { pal.className = 'liga ' + modo; pal.replaceChildren(); } for (let i = 0; i < n; i++) { const s = App.cria('span', 'ha', pal); s.textContent = 'HA'; Object.assign(s.style, { left: sorte(4, 88) + '%', top: sorte(6, 88) + '%', fontSize: sorte(5, 15) + 'vmin', transform: `translate(-50%,-50%) rotate(${sorte(-28, 28)}deg)`, opacity: sorte(.55, 1) }); } };
  const rosto = () => { pal.className = 'liga solto'; pal.innerHTML = '<svg viewBox="-100 -70 200 140" class="rosto"><path class="olho" d="M-74 -46L-14 -18L-34 -16Q-58 -22 -74 -46Z"/><path class="olho" d="M74 -46L14 -18L34 -16Q58 -22 74 -46Z"/><path d="M-62 12Q0 54 62 12Q34 66 0 66Q-34 66 -62 12Z" class="boca"/><path class="dente boca" d="M-48 22L-41 40L-35 28L-27 51L-20 34L-12 58L-5 36L2 60L8 36L15 57L22 33L29 50L36 27L42 39L48 22"/></svg>'; };
  /* v de 0 a 1: o quanto a boca do rosto abre */
  const fala = v => pal.style.setProperty('--boca', v.toFixed(3));
  const cala = () => { pal.className = ''; pal.replaceChildren(); };
  if (!gl) return { est, frase, risada, rosto, fala, cala, comeca() { }, soltaFoto() { }, fecha() { } };
  const FS = `precision highp float;uniform vec2 uR;uniform float uT,uS,uM,uE,uU,uFoto;uniform sampler2D uI;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
/* comprimento dos pingos em cada coluna: três grossuras, ponta redonda */
float pingo(float x,float s,float ex){float L=0.;for(int i=0;i<3;i++){float k=float(i),fr=5.+k*7.,c=x*fr+s*17.+k*31.,id=floor(c),r=h(id+k*57.),r2=h(id*1.7+9.+k*13.),w=.20+.24*r2,f=(fract(c)-.5-(r-.5)*.2)/w;
  L=max(L,(.10+.42*r*r)*(1.-k*.22)*pow(max(1.-f*f,0.),ex));}return L;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;float x=px.x/uR.y,y=px.y/uR.y;
  float L=pingo(x,1.,.22),L2=pingo(x+.37,5.,.22);
  float cr=min(uS*3.,1.);float f1=uS*1.18-.10+L*cr*(.55+uS*.5)+n1(x*6.)*.05*cr,f2=uS*1.02-.16+L2*cr*(.8+uS*.4);
  float d1=f1-y,d2=f2-y,dd=max(d1,d2-.02);
  /* a imagem de baixo derrete e estica junto */
  float mel=uM*(.05+.42*pow(n1(x*13.+2.),1.6)+.16*n1(x*41.))*smoothstep(-.1,.7,uM+.25-abs(y-.45)*.2);vec2 uv=vec2(px.x/uR.x+sin(y*21.+uT*2.)*.003*uM,y-mel);
  vec3 c=texture2D(uI,clamp(uv,.002,.998)).rgb;c=mix(c,vec3(c.r*.95+.05,c.gb*.45),min(uM*1.3,.8));float al=uFoto;
  /* sangue: brilho molhado pelas ondulações da superfície */
  float s=smoothstep(0.,.004,dd);
  vec2 q=vec2(x*8.+(n(vec2(x*4.,y*3.-uT*.3))-.5)*2.4,y*3.4-uT*.55);float e=.05,a0=n(q)+.5*n(q*2.3+4.),ax=n(q+vec2(e,0.))+.5*n((q+vec2(e,0.))*2.3+4.),ay=n(q+vec2(0.,e))+.5*n((q+vec2(0.,e))*2.3+4.);
  float beira=exp(-dd*42.);vec3 N=normalize(vec3((a0-ax)*10.,(a0-ay)*8.+beira*1.2,1.));
  float luz=clamp(dot(N,normalize(vec3(-.45,-.6,.75))),0.,1.),esp=pow(luz,26.);
  vec3 sg=mix(vec3(.13,.0,.008),vec3(.50,.008,.02),luz*luz)*(1.-.35*smoothstep(.2,1.1,y));sg+=vec3(1.,.50,.47)*esp*(.75+.5*n(vec2(x*3.,y*2.)))+vec3(.62,.02,.03)*beira*.35;
  sg*=mix(1.,.72,smoothstep(-.01,.01,d2-.02-d1)*(1.-smoothstep(.15,.45,dd)));
  c=mix(c,vec3(0.),(1.-s)*smoothstep(-.035,0.,dd)*.55);c=mix(c,sg,s);al=max(al,s);
  /* escoa: a borda de cima desce e deixa filetes para trás */
  if(uE>0.){float g=uE*1.75-.12-(pingo(x*1.9+.11,9.,1.9)*.85+pingo(x*3.7,4.,2.6)*.35)-n1(x*7.+3.)*.10,k=smoothstep(-.003,.003,y-g);float b2=exp(-max(y-g,0.)*34.);c+=vec3(.75,.05,.05)*b2*.45;al*=k;}
  gl_FragColor=vec4(c*al,al);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
  for (const k of ['uR', 'uT', 'uS', 'uM', 'uE', 'uU', 'uFoto', 'uI']) U[k] = gl.getUniformLocation(pg, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  let foto = 1; const desenha = (dt, t) => { if (!ativo) return; gl.viewport(0, 0, tela.width, tela.height); gl.uniform2f(U.uR, innerWidth, innerHeight); for (const [k, v] of [['uT', t - t0], ['uS', est.cobre], ['uM', est.derrete], ['uE', est.escoa], ['uU', u], ['uFoto', foto]]) gl.uniform1f(U[k], v); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return {
    est, frase, risada, rosto, fala, cala,
    comeca(carta) {
      Object.assign(est, { cobre: 0, derrete: 0, escoa: 0 }); foto = 1; u = Math.min(devicePixelRatio || 1, 1.25) * .9; tela.width = Math.round(innerWidth * u); tela.height = Math.round(innerHeight * u); u = tela.height / innerHeight;
      const f = document.createElement('canvas'), g = f.getContext('2d'), d = Math.min(devicePixelRatio || 1, 1.5); f.width = innerWidth * d; f.height = innerHeight * d; g.scale(d, d); App.fundo.agora?.(); g.drawImage(App.$('#fundo'), 0, 0, innerWidth, innerHeight); const r = carta.s, w = carta.larg * r.esc, h = carta.alt * r.esc; g.drawImage(carta.imgVerso, r.x - w / 2, r.y - h / 2, w, h);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f); } catch { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 3, 6, 255])); }
      document.body.classList.add('cinema'); t0 = App.agora; ativo = true; App.quadros.add(desenha); desenha(0, App.agora);
    },
    soltaFoto() { foto = 0; },
    fecha() { document.body.classList.remove('cinema'); ativo = false; App.quadros.delete(desenha); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); cala(); }
  };
});
