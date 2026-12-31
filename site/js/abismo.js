/* Fumaça preta densa e buraco negro com distorção da luz, desenhados por cima da tela */
App.abismo = App.efeito3d('abismo', ['abismo'], () => {
  const tela = App.$('#abismo'), gl = tela.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  const est = { x: 0, y: 0, fumaca: 0, buraco: 0, disco: 0, gira: 0, abre: 0, clarao: 0, voz: 0 }; let ativo = false, t0 = 0, U = {}, tex, u = 1;
  if (!gl) return { est, abre() { }, fecha() { } };
  const FS = `precision highp float;uniform vec2 uR,uC;uniform float uT,uF,uB,uD,uG,uA,uL,uU,uV;uniform sampler2D uS;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y*uU-gl_FragCoord.y)/uU;float m=min(uR.x*1.25,uR.y);vec2 p=(px-uC)/m;float r=length(p)+1e-4;
  /* a gravidade entorta e enrola tudo em volta */
  float puxa=uB*uB*1.5/r;vec2 q=rot(-uB*uB*3.2/(r*r+.03)-uG*exp(-r*2.2))*p*(1.-min(puxa/r,1.6)*.75);
  vec3 c=texture2D(uS,clamp((uC+q*m)/uR,.002,.998)).rgb;c*=1.-uF*.45;
  /* fumaça: duas camadas que se torcem, com volume pela diferença de densidade */
  vec2 e=rot(uG*.9/(r+.35)+uT*.05)*p;vec2 w=vec2(fbm(e*2.3+uT*.16),fbm(e*2.3-uT*.13+9.));
  float d=fbm(e*3.1+w*2.3-vec2(0.,uT*.20)),d2=fbm(e*3.1+w*2.3-vec2(-.05,uT*.20-.07));
  float cob=smoothstep(.0,.34,d*.95+r*.62-1.32+uF*1.75);
  float vol=clamp((d-d2)*4.+.40,0.,1.),borda=cob*(1.-cob)*4.;
  vec3 fum=mix(vec3(.006,.004,.009),vec3(.30,.245,.29),vol*vol*(.35+.65*smoothstep(.25,.7,d)))+vec3(.42,.02,.06)*exp(-abs(r-uB*2.)*5.)*uD*(.25+vol)*.55;
  /* quando ele fala, a fumaça acende por dentro */
  fum+=(vec3(.80,.03,.07)*vol*vol*smoothstep(.22,.62,d)+vec3(.20,.0,.015)*vol)*uV*smoothstep(.0,.42,r)*exp(-r*.7)*1.5;
  c=mix(c,fum,cob*.985)+vec3(.30,.02,.05)*borda*.14;
  /* disco de luz sendo engolido */
  if(uB>.002){float R=uB;vec2 g=rot(-.30)*p;vec2 k=vec2(g.x,g.y*4.1);float rk=length(k),a=atan(k.y,k.x);
    float fa=n(vec2(rk/R*9.-uT*.4,1.))*.5+n(vec2(rk/R*22.,4.+sin(a+uT*3.)*2.))*.5;float gi=.45+.55*sin(a-uT*4.2+rk/R*2.);
    float disco=smoothstep(R*1.15,R*1.5,rk)*exp(-(rk-R*1.4)/(R*.95))*(.35+fa*1.1)*(.65+gi*.6)*(1.+.55*g.x/R*.5);
    float arco=exp(-pow((r-R*1.17)/(R*.085),2.))+.55*exp(-pow((r-R*1.42)/(R*.20),2.))*(.55+.45*g.y/-r)*(.6+.6*n(vec2(atan(g.y,g.x)*5.+uT*2.,r/R*8.)));
    float som=smoothstep(R*1.04,R*.95,r);c*=1.-smoothstep(R*1.7,R*.95,r)*.9;
    vec3 brasa=vec3(1.,.09,.10);c+=(brasa*arco*1.15+vec3(1.,.72,.66)*pow(arco,3.)*.8)*uD*(1.-som);c=mix(c,vec3(0.),som);
    float fr=smoothstep(-.02,.03,g.y+R*.02);float vis=mix(1.-smoothstep(R*1.12,R*.98,r),1.,fr);
    c+=(brasa*disco*1.5+vec3(1.,.78,.70)*pow(clamp(disco,0.,1.4),2.6)*1.0)*uD*vis;}
  c+=vec3(1.,.25,.28)*uL;
  float ab=uA<=0.?0.:smoothstep(-.10,.16,uA*1.9-r-(d-.5)*.75);float al=1.-ab;c+=vec3(1.,.10,.14)*al*ab*2.2*step(.001,uA);
  gl_FragColor=vec4(c*al,al);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
  for (const k of ['uR', 'uC', 'uT', 'uF', 'uB', 'uD', 'uG', 'uA', 'uL', 'uU', 'uV', 'uS']) U[k] = gl.getUniformLocation(pg, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(pg, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const desenha = (dt, t) => {
    if (!ativo) return; gl.viewport(0, 0, tela.width, tela.height); gl.uniform2f(U.uR, innerWidth, innerHeight); gl.uniform2f(U.uC, est.x, est.y); gl.uniform1f(U.uT, t - t0); gl.uniform1f(U.uU, u);
    for (const [k, v] of [['uF', est.fumaca], ['uB', est.buraco], ['uD', est.disco], ['uG', est.gira], ['uA', est.abre], ['uL', est.clarao], ['uV', est.voz]]) gl.uniform1f(U[k], v); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    est,
    abre(x, y) {
      Object.assign(est, { x, y, fumaca: 0, buraco: 0, disco: 0, gira: 0, abre: 0, clarao: 0, voz: 0 }); u = innerWidth < 700 ? .8 : .7; tela.width = Math.round(innerWidth * u); tela.height = Math.round(innerHeight * u); u = tela.height / innerHeight;
      App.fundo.agora?.(); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, App.$('#fundo')); } catch { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 5, 9, 255])); }
      t0 = App.agora; ativo = true; App.quadros.add(desenha); desenha(0, App.agora);
    },
    fecha() { ativo = false; App.quadros.delete(desenha); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  };
});
