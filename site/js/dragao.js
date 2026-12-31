/* Dragão chinês em 3D: cabeça, mandíbula e patas esculpidas; o corpo é gerado a cada quadro ao longo de um caminho */
App.dragao = App.efeito3d('dragao', ['dragao'], () => {
  const tela = App.$('#dragao'), est = { mergulho: 0, h: -3, boca: 0, encara: 0, portal: 0, brasa: 0, luz: 1, alfa: 1 };
  let gl = null, ativo = false, pg, pp, U, UP, malhas, bC, iC, nI, tab = [], comp = 1, t0 = 0, fov = .9, origem = [0, 0, -14.5], ASP = 1;
  const LUZ = `vec3 tom(vec3 c){c=1.-exp(-c*1.18);return pow(c,vec3(1./1.38));}`;
  const VS = `#version 300 es
in vec3 aP,aN;in float aA,aM,aS;in vec2 aU;uniform mat4 uM,uVP;uniform float uE,uT,uVento;out vec3 vP,vN,vO,vNo;out float vA,vM,vS;out vec2 vU;
void main(){vec3 p=aP*uE;float s=aS*2.,sm=s*step(3.5,aM)*step(aM,4.5);p+=sm*sm*vec3(sin(uT*3.1+p.y*2.+p.z*1.3),cos(uT*2.6+p.x*1.7+p.z),sin(uT*2.2+p.x*2.)*.5)*.16*uVento;vO=p;vNo=aN;vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*aN;vA=aA;vM=aM;vS=s;vU=aU;gl_Position=uVP*w;}`;
  const FS = `#version 300 es
precision highp float;in vec3 vP,vN,vO,vNo;in float vA,vM,vS;in vec2 vU;out vec4 o;uniform float uT,uCorpo,uBoca,uBrasa,uZ,uLuz,uAlfa;uniform vec3 uB;
${LUZ}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* escama: arco sobreposto; devolve altura e tom da célula */
vec2 esc(vec2 u){float best=0.,id=0.;for(int j=0;j<2;j++){float r=floor(u.y)+float(j);vec2 c=vec2(floor(u.x-.5*mod(r,2.)+.5)+.5*mod(r,2.),r);vec2 d=(u-c)*vec2(1.,.80);float k=length(d);if(k<.74&&u.y<c.y+.02||k<.74&&best==0.){float e=smoothstep(.74,.60,k)*(.55+.45*(c.y-u.y+.6));if(e>best){best=e;id=h1(c);}}}return vec2(best,id);}
vec3 bump(vec3 p,vec3 n,float h){vec3 a=dFdx(p),b=dFdy(p);float x=dFdx(h),y=dFdy(h);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(x*r1+y*r2));}
void main(){
  if(vP.z<uZ)discard;vec3 N=normalize(vN),V=normalize(-vP);if(!gl_FrontFacing&&uCorpo<.5&&vM>3.5&&vM<4.5)N=-N;if(dot(N,V)<-.25)N=-N;
  float m=floor(vM+.5);vec3 base,emi=vec3(0.);float luzE=.35,po=26.,rim=1.;
  vec3 dist=vP;
  if(m<.5){vec2 e;if(uCorpo>.5)e=esc(vU);else{vec3 w=pow(abs(normalize(vNo)),vec3(3.));w/=w.x+w.y+w.z;e=esc(vO.xz*8.5)*w.y+esc(vec2(vO.z,-vO.y)*8.5)*w.x+esc(vO.xy*8.5)*w.z;}
    float am=uCorpo>.5?.050:.022;N=bump(dist,N,e.x*am*(uCorpo>.5?1.:1.-clamp(vS,0.,1.)));base=mix(vec3(.018,.003,.050),mix(vec3(.060,.008,.18),vec3(.15,.028,.32),e.y),e.x);luzE=1.35;po=34.;emi+=vec3(.50,.10,1.)*(1.-smoothstep(.0,.30,e.x))*(.10+uBrasa*.9);float cw=uCorpo>.5?0.:clamp(vS,0.,1.);if(cw>.0){float r=sin(vO.z*26.+sin(vO.x*9.))*.5+.5;base=mix(base,mix(vec3(.10,.006,.06),vec3(.42,.05,.19),r*.5+.25),cw);luzE=mix(luzE,1.5,cw);po=mix(po,60.,cw);emi=mix(emi,vec3(.9,.20,1.)*uBoca*smoothstep(1.4,-.9,vO.z)*1.4,cw);}}
  else if(m<1.5){float k=uCorpo>.5?abs(fract(vU.x*0.+vU.y*.5)-.5)*2.:abs(fract(vO.z*4.)-.5)*2.;N=bump(dist,N,smoothstep(0.,.35,k)*.05);base=mix(vec3(.06,.02,.09),vec3(.34,.21,.40),smoothstep(0.,.4,k));luzE=.5;}
  else if(m<2.5){float r=.5+.5*sin(length(vO)*34.);N=bump(dist,N,r*.010);base=mix(vec3(.16,.07,.05),vec3(.62,.36,.16),.35+.65*r);luzE=1.5;po=48.;}
  else if(m<3.5){base=mix(vec3(.45,.26,.22),vec3(1.,.94,.84),smoothstep(.0,.16,abs(vO.y+.10)));luzE=1.1;po=70.;}
  else if(m<4.5){float f=clamp(vS/1.2,0.,1.);float est=.6+.4*sin(atan(vNo.y,vNo.x)*5.+vS*4.);base=mix(vec3(.10,.012,.26),vec3(.40,.08,.70),f)*est;emi=mix(vec3(.10,.0,.26),vec3(.85,.34,1.),f*f)*(.24+.50*f)*(1.+uBrasa*1.1);luzE=.4;rim=1.5;}
  else if(m<5.5){vec3 c=vec3(sign(vO.x)*.555,.585,.33),d=normalize(vO-c);vec3 g=normalize(vec3(sign(vO.x)*.50,.04,1.));float a=dot(d,g);vec3 rx=normalize(cross(vec3(0,1,0),g));float x=dot(d,rx),y=dot(d,cross(g,rx));float iris=smoothstep(.70,.76,a),pup=smoothstep(.10,.05,abs(x)*(1.+y*y*5.))*step(.0,a);base=vec3(.05,.0,.10);emi=mix(vec3(.55,.18,.95)*.8,mix(vec3(1.0,.16,1.9),vec3(2.2,.9,2.8),smoothstep(.45,.0,abs(x))),iris)*(1.-pup);luzE=2.5;po=130.;}
  else if(m<6.5){float r=sin(vO.z*26.)*.5+.5;N=bump(dist,N,r*.008);base=mix(vec3(.16,.012,.09),vec3(.52,.08,.24),r*.4+.3);luzE=1.7;po=60.;emi=vec3(.9,.20,1.)*uBoca*smoothstep(1.6,-.9,vO.z)*1.6;}
  else{base=vec3(.10,.07,.12)+.25*smoothstep(-1.2,-1.6,vO.y);luzE=1.8;po=80.;}
  float ao=vA*vA*.55+vA*.45;vec3 col=vec3(0.);
  vec3 L1=normalize(vec3(-.55,.75,.62)),L2=normalize(vec3(.85,.15,.30)),L3=normalize(vec3(.1,.35,-1.));
  float f=pow(1.-clamp(dot(N,V),0.,1.),3.);
  #define LZ(L,C,I) {float d=clamp(dot(N,L)*.85+.15,0.,1.);float s=pow(clamp(dot(N,normalize(L+V)),0.,1.),po)*luzE;col+=(base*d+s*.55)*C*I*ao;}
  LZ(L1,vec3(1.,.90,1.05),1.75) LZ(L2,vec3(.62,.26,1.),1.6) LZ(L3,vec3(.80,.36,1.),2.6)
  col+=base*vec3(.34,.20,.60)*(.35+.30*N.y)*ao;col+=vec3(.62,.24,1.)*f*rim*(.55+.45*N.y)*1.15*mix(.4,1.,ao);
  vec3 lb=uB-vP;float db=length(lb);col+=(base*1.3+.05)*vec3(1.,.36,1.15)*uBoca*clamp(dot(N,lb/db)+.25,0.,1.)*3.2/(1.+db*db*1.4);
  col=col*uLuz+emi;float nev=smoothstep(-7.,-16.,vP.z);col=mix(col,vec3(.11,.02,.22),nev*.72);
  float bo=smoothstep(uZ+.9,uZ,vP.z);col+=vec3(.85,.40,1.4)*bo*1.8;
  o=vec4(tom(col)*uAlfa,uAlfa);}`;
  const VP = `#version 300 es
in vec2 aP;uniform mat4 uVP;uniform vec3 uO;uniform float uR;out vec2 v;void main(){v=aP;gl_Position=uVP*vec4(uO+vec3(aP*uR,0.),1.);}`;
  const FP = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uT,uI;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5)
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
float an(float r,float a,float w){return exp(-pow((r-a)/w,2.));}
void main(){float r=length(v),a=atan(v.y,v.x);float A=a+uT*.35,B=a-uT*.55;float g=an(r,.62,.008)+an(r,.70,.006)*.8+an(r,.46,.007)*.8+an(r,.86,.010)*.7;g+=(an(r,.62,.05)+an(r,.86,.05))*.22;
  g+=an(r,.78,.032)*step(.35,fract(A*36./6.2832))*step(.4,n(vec2(floor(A*36./6.2832),7.)))*.75;
  float k=abs(fract(B*12./6.2832)-.5)*2.;float lado=k*r*.262;float L=mod(floor(B*12./6.2832),3.)<.5?1.0:.76;g+=smoothstep(.020*(1.-(r-.46)/(L-.46)),0.,abs(lado))*step(.46,r)*step(r,L)*1.2;
  vec2 q=mat2(cos(uT+3./(r+.15)),-sin(uT+3./(r+.15)),sin(uT+3./(r+.15)),cos(uT+3./(r+.15)))*v;float vt=n(q*5.)*n(q*11.+3.);float mi=smoothstep(.48,.1,r)*(.35+vt*2.4);
  vec3 c=vec3(.62,.20,1.)*g+vec3(1.,.82,1.)*pow(min(g,1.),4.)*.7+vec3(.55,.14,1.)*mi+vec3(.45,.10,.95)*exp(-r*3.)*.7;c*=uI*smoothstep(1.,.93,r);o=vec4(c,smoothstep(.5,.35,r)*.55*uI);}`;
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], soma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mat = (x, y, z, o, k = 1) => [x[0] * k, x[1] * k, x[2] * k, 0, y[0] * k, y[1] * k, y[2] * k, 0, z[0] * k, z[1] * k, z[2] * k, 0, o[0], o[1], o[2], 1];
  const vez = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++)for (let k = 0; k < 4; k++)r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const liga = () => {
    if (pg) return true; gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl || !window.MALHA_DRAGAO) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const prog = (a, b) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p; }, uni = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)]));
    pg = prog(VS, FS); pp = prog(VP, FP); U = uni(pg, ['uM', 'uVP', 'uE', 'uT', 'uVento', 'uCorpo', 'uBoca', 'uBrasa', 'uZ', 'uLuz', 'uAlfa', 'uB']); UP = uni(pp, ['uVP', 'uO', 'uR', 'uT', 'uI']);
    const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), L = n => gl.getAttribLocation(pg, n), at = (n, k, t, nz, st, of) => { const l = L(n); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, t, nz, st, of); };
    malhas = {}; for (const [k, m] of Object.entries(MALHA_DRAGAO)) { const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, bin(m.v), gl.STATIC_DRAW); at('aP', 3, gl.SHORT, false, 12, 0); at('aA', 1, gl.UNSIGNED_BYTE, true, 12, 6); at('aM', 1, gl.UNSIGNED_BYTE, false, 12, 7); at('aN', 3, gl.BYTE, true, 12, 8); at('aS', 1, gl.UNSIGNED_BYTE, true, 12, 11); const ix = bin(m.i); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); malhas[k] = { va, n: ix.length / 2 }; }
    const va = gl.createVertexArray(); gl.bindVertexArray(va); bC = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bC); at('aP', 3, gl.FLOAT, false, 44, 0); at('aN', 3, gl.FLOAT, false, 44, 12); at('aU', 2, gl.FLOAT, false, 44, 24); at('aA', 1, gl.FLOAT, false, 44, 32); at('aM', 1, gl.FLOAT, false, 44, 36); at('aS', 1, gl.FLOAT, false, 44, 40);
    const I = []; for (let i = 0; i < AN - 1; i++)for (let j = 0; j < SG; j++) { const a = i * (SG + 1) + j, b = a + SG + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const b0 = AN * (SG + 1); for (let i = 0; i < FN; i++)for (const q of [0, 3]) { const a = b0 + i * 6 + q; I.push(a, a + 1, a + 2); }
    iC = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iC); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); nI = I.length; malhas.corpo = { va, n: nI };
    const vp = gl.createVertexArray(); gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pp, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); malhas.portal = { va: vp }; gl.bindVertexArray(null); return true;
  };
  const AN = 170, SG = 22, FN = 84, LC = 21, dados = new Float32Array((AN * (SG + 1) + FN * 6) * 11);
  /* caminho: sai do portal, serpenteia e vem de frente para a câmera */
  const caminho = () => {
    const r = ASP < 1, x = r ? .46 : 1, y = r ? 1.75 : 1, o = origem, P = [[o[0], o[1], o[2] - 3], o, [o[0] + .5 * x, o[1] + .3, o[2] + 2.1], [3.3 * x, 1.5 * y, -11.2], [4.3 * x, -.7 * y, -10.4], [1.0 * x, -2.3 * y, -9.6], [-3.3 * x, -1.5 * y, -9.7], [-4.2 * x, 1.1 * y, -10], [-1.4 * x, 2.35 * y, -9.2], [1.1 * x, 1.35 * y, -7.7], [.35 * x, .35, -6.1], [0, .12, -4.8], [0, .10, -3], [0, .10, -.6], [0, .10, 2]];
    tab = []; for (let i = 1; i < P.length - 2; i++)for (let k = 0; k < 40; k++) { const t = k / 40, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]]; tab.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); }
    let s = 0; tab[0].push(0); for (let i = 1; i < tab.length; i++) { s += Math.hypot(...[0, 1, 2].map(q => tab[i][q] - tab[i - 1][q])); tab[i].push(s); } comp = s;
  };
  const em = s => { if (s <= 0) return [origem[0], origem[1], origem[2] + s]; if (s >= comp) return tab[tab.length - 1].slice(0, 3); let a = 0, b = tab.length - 1; while (b - a > 1) { const m = (a + b) >> 1; tab[m][3] <= s ? a = m : b = m; } const k = (s - tab[a][3]) / (tab[b][3] - tab[a][3]); return [0, 1, 2].map(q => tab[a][q] + (tab[b][q] - tab[a][q]) * k); };
  /* arco percorrido quando a cabeça chega numa profundidade */
  const arcoEm = z => { for (let i = tab.length - 1; i > 0; i--) if (tab[i][2] <= z) return tab[i][3]; return 0; };
  const desenha = (dt, tt) => {
    if (!ativo) return; const t = tt - t0, W = tela.width, H = tela.height, f = 1 / Math.tan(fov / 2), n = .04, F = 60, VPm = [f / ASP, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0];
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (est.portal > .01) { gl.disable(gl.DEPTH_TEST); gl.useProgram(pp); gl.uniformMatrix4fv(UP.uVP, false, VPm); gl.uniform3f(UP.uO, origem[0], origem[1], origem[2] + .05); gl.uniform1f(UP.uR, 5.6 * Math.min(1, ASP * 1.25) * est.portal); gl.uniform1f(UP.uT, t); gl.uniform1f(UP.uI, est.alfa * Math.min(1.2, est.portal * 1.2)); gl.bindVertexArray(malhas.portal.va); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (est.h < -2.5) return; gl.enable(gl.DEPTH_TEST);
    /* quadro da cabeça */
    const h = est.h, ond = (s, u) => Math.sin(s * 1.15 - t * 4.2) * .20 * Math.min(1, u * 5) * (1 - est.encara * .5), P0 = em(h); let T = norm(soma(em(h + .3), em(h - .3), -1)); const cam = norm([-P0[0], -P0[1] * .6, -P0[2]]); T = norm(soma(T.map(v => v * (1 - est.encara)), cam, est.encara)); if (est.encara > .98) T = norm([Math.sin(t * 2.1) * .07, Math.sin(t * 1.7) * .03 - .34 + est.mergulho * .74, 1]);
    const base = d => { let x = norm(cruz([0, 1, 0], d)); return [x, cruz(d, x)]; }; let [X, Y] = base(T); const tr = est.boca * .03; const PC = soma(soma(P0, X, Math.sin(t * 47) * tr), Y, Math.sin(t * 39) * tr), Mc = mat(X, Y, T, PC);
    /* corpo */
    let A = X, B = Y, o = 0; const an = [], put = (p, nn, u, v, a, m, s) => { dados.set([p[0], p[1], p[2], nn[0], nn[1], nn[2], u, v, a, m, s], o); o += 11; };
    for (let i = 0; i < AN; i++) {
      const u = i / (AN - 1), s = h - .75 - u * LC; let C = em(s); const d = norm(soma(em(s + .12), em(s - .12), -1)); const k = Math.min(1, u * 14), D = norm(soma(T.map(v => v * (1 - k)), d, k)); A = norm(soma(A, D, -esc(A, D))); const giro = .10 * (cruz([0, 1, 0], D)[0] * A[0] + 0); void giro; const Ad = norm(cruz([0, 1, 0], D)), q = esc(Ad, A) < -.2 ? 0 : .10; A = norm(soma(A.map(v => v * (1 - q)), Ad, q)); A = norm(soma(A, D, -esc(A, D))); B = cruz(D, A);
      C = soma(C, A, ond(s, u)); C = soma(C, B, ond(s + 1.3, u) * .6); if (i === 0) C = soma(PC, T, -.75); else if (k < 1) C = soma(soma(PC, T, -.75 - u * LC).map(v => v * (1 - k)), C, k);
      const r = (.50 + .30 * Math.sin(Math.min(1, u * 2.4) * Math.PI * .5)) * Math.pow(Math.max(0, 1 - u), .62) + .02; an.push({ C, A, B, D, r });
      for (let j = 0; j <= SG; j++) { const a = j / SG * Math.PI * 2 + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), nn = [0, 1, 2].map(q => A[q] * ca + B[q] * sa), bar = sa < -.62; put([0, 1, 2].map(q => C[q] + A[q] * ca * r + B[q] * sa * r * (bar ? .90 : 1.05)), nn, j / SG * 24, u * LC * 5.2, .55 + .45 * Math.max(0, sa * .6 + .5), bar ? 1 : 0, 0); }
    }
    for (let i = 0; i < FN; i++) { /* crista de chamas nas costas */
      const k = 3 + i * (AN - 10) / FN, a = an[k | 0], b = an[Math.min(AN - 1, (k | 0) + 2)], al = (.62 + .35 * Math.sin(i * 2.4)) * (a.r + .12), topo = a.r * 1.0, p0 = soma(a.C, a.B, topo * .96), p1 = soma(b.C, b.B, b.r * .96), pt = soma(soma(soma(b.C, b.B, b.r + al), b.D, -al * .9), a.A, Math.sin(t * 5 + i * .8) * .10);
      for (const s of [1, -1]) { const nn = a.A.map(v => v * s); put(soma(p0, a.A, .05 * s), nn, 0, 0, .7, 4, .05); put(soma(p1, a.A, .05 * s), nn, 0, 0, .7, 4, .05); put(pt, nn, 0, 0, 1, 4, .50); }
    }
    gl.useProgram(pg); gl.bindBuffer(gl.ARRAY_BUFFER, bC); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(U.uVP, false, VPm); gl.uniform1f(U.uT, t); gl.uniform1f(U.uBoca, est.boca); gl.uniform1f(U.uBrasa, est.brasa); gl.uniform1f(U.uZ, origem[2]); gl.uniform1f(U.uLuz, est.luz); gl.uniform1f(U.uAlfa, est.alfa); gl.uniform3f(U.uB, ...soma(soma(PC, T, .5), Y, -.15));
    const peca = (n, M, corpo = 0, e = 1 / 6000) => { gl.uniformMatrix4fv(U.uM, false, M); gl.uniform1f(U.uCorpo, corpo); gl.uniform1f(U.uE, e); gl.uniform1f(U.uVento, corpo ? 0 : 1); gl.bindVertexArray(malhas[n].va); gl.drawElements(gl.TRIANGLES, malhas[n].n, gl.UNSIGNED_SHORT, 0); };
    peca('corpo', [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], 1, 1); peca('cabeca', Mc);
    const q = est.boca * .74 + .05, c = Math.cos(q), s = Math.sin(q), pv = [0, -.10, -.55], R = [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, pv[1] - c * pv[1] + s * pv[2], pv[2] - s * pv[1] - c * pv[2], 1]; R[5] = c; R[6] = s; R[9] = -s; R[10] = c; peca('queixo', vez(Mc, R));
    for (const [u, k] of [[.135, 1], [.52, .86]]) for (const l of [1, -1]) { const a = an[u * AN | 0], g = Math.sin(t * 2.6 + l + u * 9) * .30 + (u < .3 ? est.encara * -.55 : 0), cg = Math.cos(g), sg = Math.sin(g), y = soma(a.B.map(v => v * cg), a.D, sg), z = soma(a.D.map(v => v * cg), a.B, -sg), ab = .34 * l, x2 = soma(a.A.map(v => v * Math.cos(ab)), y, Math.sin(ab)), y2 = soma(y.map(v => v * Math.cos(ab)), a.A, -Math.sin(ab)); peca('pata', mat(x2.map(v => v * l), y2, z, soma(soma(a.C, a.A, a.r * .72 * l), a.B, -a.r * .25), k)); }
    gl.bindVertexArray(null);
  };
  let carga;
  return {
    /* a malha (1,6 MB) só é baixada quando vai ser usada, ou com o jogo já aberto e parado */
    prepara: () => window.MALHA_DRAGAO ? Promise.resolve() : carga ||= App.script('js/dragao-malha.js').catch(() => { carga = null; }),
    est, get comp() { return comp; }, arcoEm,
    abre(px, py) {
      if (!liga()) return false; const d = App.dpr(innerWidth < 700 ? 1.6 : 1.4); tela.width = innerWidth * d; tela.height = innerHeight * d; ASP = innerWidth / innerHeight; fov = ASP < 1 ? 1.12 : .86;
      const th = Math.tan(fov / 2) * 14.5; origem = [(px / innerWidth * 2 - 1) * th * ASP, (1 - py / innerHeight * 2) * th, -14.5]; Object.assign(est, { mergulho: 0, h: -3, boca: 0, encara: 0, portal: 0, brasa: 0, luz: 1, alfa: 1 }); caminho(); t0 = App.agora; ativo = true; App.quadros.add(desenha); return true;
    },
    fecha() { ativo = false; App.quadros.delete(desenha); if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  };
});
