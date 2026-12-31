/* O pacotinho em 3D: embalagem com relevo metálico, rasgo, luz saindo e desintegração em brasas */
App.pacote3d = (() => {
  const tela = App.$('#pacote'), gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  const p = { x: 0, y: 0, alt: 0, rx: 0, ry: 0, rz: 0, luzX: 0, luzY: 0, rasgo: 0, voa: 0, luz: 0, some: 0, brilho: 0, visivel: false, variante: 0 }, p2 = { ...p }, p3 = { ...p }, p4 = { ...p };
  /* no site os pacotes ficam dentro de um quadro (App.area3d); no jogo, na tela toda */
  const PROP = 1024 / 1600, RASGO = .098, area = () => App.area3d ? App.area3d() : [innerWidth, innerHeight];
  if (!gl) return { p, p2, p3, p4, PROP, RASGO, carregar: async pac => { document.querySelectorAll('.vitrine').forEach(v => { v.style.background = `url(${v.closest('.v4') || v.closest('.com-evento') ? 'img/pacote-verao.webp' : pac.arte}) center/100% 100%`; }); }, mede() { } };
  const VS = `attribute vec2 a;varying vec2 v;varying float vD;uniform vec2 uR;uniform vec3 uP,uG;uniform float uRasgo,uVoa;uniform int uTopo;
float bojo(vec2 u){vec2 b=abs(u*2.-1.);return pow(max(1.-pow(b.x,2.6),0.),.7)*pow(max(1.-pow(min(b.y/.87,1.),3.2),0.),.62)*.115;}
void main(){v=a;float L=uP.z*${PROP};vec3 q=vec3((a.x-.5)*L,(a.y-.5)*uP.z,bojo(a)*L);
  if(uTopo==1){float k=clamp((uRasgo*1.25-a.x)*1.6,0.,1.)*(1.-uVoa*.4);float an=k*1.15,y0=(${RASGO}-.5)*uP.z,y=q.y-y0;q.y=y0+y*cos(an)-k*.02*L;q.z+=-y*sin(an)+k*.10*L;
    vec2 c=vec2(L*.12,y0);float g=uVoa*2.6;vec2 z=q.xy-c;q.xy=c+mat2(cos(g),sin(g),-sin(g),cos(g))*z+vec2(uVoa*L*1.5,-uVoa*uP.z*.55+uVoa*uVoa*uP.z*1.3);q.z+=sin(uVoa*3.)*L*.4;}
  float c=cos(uG.y),s=sin(uG.y);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);c=cos(uG.x);s=sin(uG.x);q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);c=cos(uG.z);s=sin(uG.z);q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
  float D=uP.z*2.6,w=(D-q.z)/D;vec2 n=(uP.xy*w+q.xy)/uR*2.-w;gl_Position=vec4(n.x,-n.y,-q.z/D*.5*w,w);vD=q.z/L;}`;
  const FS = `precision highp float;precision highp int;varying vec2 v;varying float vD;uniform sampler2D uA,uB;uniform vec3 uG;uniform vec2 uL;uniform float uT,uRasgo,uLuz,uSome,uBri,uVoa,uVar;uniform int uTopo;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float alt(vec2 u){vec2 b=abs(u*2.-1.);float c=pow(max(1.-pow(b.x,2.6),0.),.7)*pow(max(1.-pow(min(b.y/.87,1.),3.2),0.),.62)*.115;
  float t=exp(-max(u.y-.07,0.)*11.),e=exp(-max(.93-u.y,0.)*11.);c+=(sin(u.x*41.+sin(u.x*17.)*1.6)*.0042+sin(u.x*83.+2.)*.0014)*(t+e);
  c+=(vn(u*vec2(5.,8.))-.5)*.016+(vn(u*vec2(13.,9.)+3.)-.5)*.0035*smoothstep(.55,1.,b.x);return c;}
vec3 amb(vec3 r){float x=r.x-uL.x*.35,y=r.y-uL.y*.35;vec3 c=vec3(.018,.014,.022);
  c+=vec3(1.,.95,.88)*1.75*exp(-pow((y+.44)/.15,2.))*smoothstep(-1.,-.1,x)*smoothstep(1.,.2,x);
  c+=vec3(1.,.13,.10)*1.0*exp(-pow((y-.62)/.26,2.));c+=vec3(.80,.86,1.)*.75*exp(-pow((x+.60)/.10,2.));c+=vec3(1.,.20,.14)*.95*exp(-pow((x-.66)/.15,2.));
  c+=vec3(.9,.85,.8)*.25*exp(-pow((y-.12+x*.5)/.05,2.));return c;}
void main(){
  float dente=${RASGO}+(abs(fract(v.x*23.)-.5)-.25)*.010+(vn(vec2(v.x*40.,3.))-.5)*.008;float rasg=step(v.x,uRasgo*1.02);
  if(uTopo==1){if(v.y>dente)discard;}else if(v.y<dente)discard;
  vec4 A=texture2D(uA,v,-.4);if(A.a<.4)discard;vec3 B=texture2D(uB,v,.55).rgb;
  float n0=vn(v*vec2(9.,14.))*.6+vn(v*vec2(27.,42.))*.3+vn(v*90.)*.1;n0=mix(n0,1.-v.y,-.35)+.12;if(uSome>0.&&n0<uSome*1.5-.15)discard;
  float e=.004;vec2 g=vec2(alt(v+vec2(e,0.))-alt(v-vec2(e,0.)),(alt(v+vec2(0.,e*${PROP}))-alt(v-vec2(0.,e*${PROP}))))/(2.*e);
  vec2 rl=(vec2(B.r,B.g)*2.-1.);vec3 N=normalize(vec3(-g.x*1.1+rl.x*1.05,-g.y*1.1+rl.y*1.05,1.));
  float c=cos(uG.y),s=sin(uG.y);N=vec3(N.x*c+N.z*s,N.y,-N.x*s+N.z*c);c=cos(uG.x);s=sin(uG.x);N=vec3(N.x,N.y*c-N.z*s,N.y*s+N.z*c);
  if(!gl_FrontFacing){vec3 cz=vec3(.55,.52,.50)*(.25+1.2*amb(reflect(vec3(0.,0.,-1.),N)).r);gl_FragColor=vec4(cz,1.);return;}
  vec3 R=reflect(vec3(0.,0.,-1.),N),L=amb(R);float met=smoothstep(.66,.92,B.b),gem=1.-smoothstep(.10,.30,B.b);
  float imp=smoothstep(.45,.75,max(A.r,max(A.g,A.b)))*(1.-met)*(1.-gem);float dif=.42+.62*clamp(dot(N,normalize(vec3(-.25,-.55,.8))),0.,1.);
  float fr=pow(1.-clamp(N.z,0.,1.),2.);vec3 al=A.rgb*A.rgb;
  vec3 foil=al*dif*1.5+L*(vec3(.13,.115,.12)+al*2.6)*(1.-imp*.80)+vec3(.5,.04,.05)*fr*.35*(1.-imp);foil=mix(foil,al*(.80+.25*dif)+L*.05,imp);
  vec2 cel=floor(v*vec2(300.,470.));float hh=h2(cel);float gl=step(.965,hh)*pow(max(sin(hh*900.+R.x*26.+R.y*19.+uT*.6),0.),18.);gl*=smoothstep(.62,1.05,length((v-.5)*vec2(2.17,2.6)));foil+=vec3(1.,.55,.45)*gl*.5*(1.-imp)*(1.-met);
  vec3 Lm=mix(vec3(dot(L,vec3(.55,.3,.15))),L,.38);vec3 mc=vec3(1.,.89,.72)*(Lm*1.55+.05+fr*.22);vec3 gc=vec3(.75,.012,.03)*(.55+.55*dif+.25*sin(uT*2.))+L*vec3(.9,.45,.45)*.55+vec3(1.,.05,.06)*uBri*.9;
  vec3 col=mix(mix(foil,mc,met),gc,gem);
  float fx=fract(uT*.105)*3.4-1.2,fa=exp(-pow((v.x+v.y*.55-fx)*8.,2.));col+=fa*(met*vec3(1.,.92,.78)*.75+(1.-met)*(1.-imp)*vec3(.20,.10,.11));
  float dR=abs(v.y-dente),vivo=rasg*(1.-uVoa*.6);col+=vec3(1.,.82,.55)*vivo*(exp(-dR*150.)*2.4+exp(-dR*34.)*.55)*step(.001,uRasgo);
  if(uTopo==0)col+=(vec3(1.,.72,.42)*exp(-(v.y-dente)*(16.-uLuz*6.))*1.6+vec3(1.,.30,.16)*.35)*uLuz*uLuz;
  col+=uBri*(vec3(1.,.16,.12)*.10+met*vec3(1.,.35,.25)*.35);
  if(uVar>3.5){vec3 pr=.5+.5*cos(6.2832*(v.x*.6+v.y*.5+R.x*.5-R.y*.35+uT*.06+vec3(0.,.33,.67)));vec3 fo=pow(A.rgb,vec3(2.3))*(.55+.62*dif)*1.3+L*(.03+.24*A.rgb*A.rgb)+pr*(.012+.10*fr+.10*pow(max(L.r,0.),1.5))+vec3(1.,.95,.8)*gl*.8+fa*vec3(.30,.28,.20)+vec3(1.,.8,.4)*uBri*.12;fo+=vec3(1.,.82,.55)*vivo*(exp(-dR*150.)*2.4+exp(-dR*34.)*.55)*step(.001,uRasgo);if(uTopo==0)fo+=(vec3(1.,.86,.45)*exp(-(v.y-dente)*(16.-uLuz*6.))*1.6+vec3(1.,.70,.25)*.35)*uLuz*uLuz;col=mix(fo,col*vec3(1.12,1.,.72)*1.15,met);imp=0.;}
  else if(uVar>2.5)col=mix(vec3(col.r*.60+col.b*.25,col.g*.55+col.b*.12,col.r*1.02+col.b*.35),col,imp);
  else if(uVar>1.5){float lu=dot(col,vec3(.42,.38,.20));vec3 pr=.5+.5*cos(6.2832*(v.x*.75+v.y*.55+R.x*.55-R.y*.35+uT*.07+vec3(0.,.33,.67)));vec3 ho=lu*(.35+1.5*pr)+pr*pr*(.05+.16*fr+.22*pow(max(L.r,0.),1.5))*(.35+dif);col=mix(ho+met*(pr*.30+vec3(1.,.95,.9)*.16)*lu*1.6+gem*pr*.35,col,imp);}
  else if(uVar>.5)col=mix(col.bgr*vec3(.62,.92,1.12),col,imp);
  if(uSome>0.){float b=n0-(uSome*1.5-.15);col+=(uVar>3.5?vec3(1.,.72,.20):uVar>2.5?vec3(.66,.22,1.):uVar>1.5?vec3(1.,.35,.75):mix(vec3(1.,.34,.10),vec3(.10,.45,1.),uVar))*exp(-b*24.)*2.2+vec3(1.,.85,.6)*exp(-b*80.)*2.;}
  vec3 puro=A.rgb*(.90+.10*dif)+L*.05;float quente=clamp(uLuz*.5+uSome*3.,0.,1.);col=mix(pow(1.-exp(-col*1.25),vec3(1./1.75)),puro+col*quente*.6,imp);gl_FragColor=vec4(col,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  let pg; const U = {};
  const malha = (y0, y1, nx, ny) => { const o = []; for (let j = 0; j < ny; j++)for (let i = 0; i < nx; i++) { const X = [i / nx, (i + 1) / nx], Y = [y0 + (y1 - y0) * j / ny, y0 + (y1 - y0) * (j + 1) / ny]; o.push(X[0], Y[0], X[0], Y[1], X[1], Y[0], X[1], Y[0], X[0], Y[1], X[1], Y[1]); } return o; };
  const m0 = malha(.085, 1, 28, 44), m1 = malha(0, .115, 44, 8), nb = m0.length / 2, nt = m1.length / 2;
  const monta = () => {
    pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(pg)); gl.useProgram(pg);
    for (const n of ['uR', 'uP', 'uG', 'uRasgo', 'uVoa', 'uTopo', 'uA', 'uB', 'uL', 'uT', 'uLuz', 'uSome', 'uBri', 'uVar']) U[n] = gl.getUniformLocation(pg, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...m0, ...m1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pg, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pg, 'a'), 2, gl.FLOAT, false, 0, 0); gl.enable(gl.DEPTH_TEST);
  }; monta();
  let caiu = false, pedidos = [];
  let texs = {};
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); caiu = true; tela.style.visibility = 'hidden'; App.solta3d?.(['praia']); }); tela.addEventListener('webglcontextrestored', async () => { monta(); texs = {}; for (const k in proprias) delete proprias[k]; posta = null; for (const [i, pac] of pedidos.entries()) { try { const q = await Promise.all([textura(pac.arte), textura(pac.relevo)]); if (i) proprias[pac.variante] = q; else { geral = q; gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); } } catch { } } posta = null; caiu = false; tela.style.visibility = ''; });
  const textura = url => texs[url] ||= new Promise(async (ok, erro) => {
    if (location.protocol === 'file:' && !window.TEXTURAS_LOCAIS) await new Promise(r => { const s = document.createElement('script'); s.src = 'img/texturas-locais.js'; s.onload = s.onerror = r; document.head.append(s); });
    const i = new Image(); i.onerror = erro;
    i.onload = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const c = document.createElement('canvas'); c.width = 1024; c.height = 2048; c.getContext('2d').drawImage(i, 0, 0, 1024, 2048); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); posta = null; ok(t); };
    i.src = window.TEXTURAS_LOCAIS?.[url] || url;
  });
  let limpo = false, geral = null, posta = null; const proprias = {};
  const mede = () => { const d = App.dpr(2); const [l, a] = area(); tela.width = l * d; tela.height = a * d; };
  const desenha = (dt, t) => {
    if (caiu) return;
    const vis = [p4, p3, p2, p].filter(q => q.visivel && q.alt >= 2 && (q.variante < 4 || proprias[q.variante])); if (!vis.length) { if (!limpo) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); limpo = true; } return; }
    limpo = false; gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const p of vis) {
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.uVar, p.variante); const q = proprias[p.variante] || geral; if (q !== posta) { posta = q; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q[1]); }
      gl.uniform2f(U.uR, ...area()); gl.uniform3f(U.uP, p.x, p.y, p.alt); gl.uniform3f(U.uG, p.rx, p.ry, p.rz); gl.uniform2f(U.uL, p.luzX, p.luzY); gl.uniform1f(U.uT, t);
      gl.uniform1f(U.uRasgo, p.rasgo); gl.uniform1f(U.uVoa, p.voa); gl.uniform1f(U.uLuz, p.luz); gl.uniform1f(U.uSome, p.some); gl.uniform1f(U.uBri, p.brilho);
      gl.uniform1i(U.uTopo, 0); gl.drawArrays(gl.TRIANGLES, 0, nb); if (p.voa < 1) { gl.uniform1i(U.uTopo, 1); gl.drawArrays(gl.TRIANGLES, nb, nt); }
    }
  };
  return {
    p, p2, p3, p4, PROP, RASGO, mede,
    /* embalagem com arte própria: até ela chegar, o pacote dessa variante fica escondido */
    async propria(pac) { pedidos.push(pac); const q = await Promise.all([textura(pac.arte), textura(pac.relevo)]); proprias[pac.variante] = q; posta = null; }, tem: v => v < 4 || !!proprias[v],
    async carregar(pac) {
      pedidos.unshift(pac);
      const [a, b] = await Promise.all([textura(pac.arte), textura(pac.relevo)]);
      geral = [a, b]; gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
      mede(); p.visivel = true; App.quadros.add(desenha);
    }
  };
})();
