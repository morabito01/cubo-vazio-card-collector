/* Nero em 3D: relevo esculpido sobre a arte da carta, com luz, câmera, respiração e cabeça que se move */
App.nero3d = App.efeito3d('nero3d', ['nero'], () => {
  const tela = App.$('#nero'), est = { luz: 0, olho: 0, fundo: 0, alfa: 1, some: 0, giro: 0, sobe: 0, perto: 0, cab: 0, cabY: 0, cabZ: 0, raio: 0, vento: 0, inclina: 0, brilho: 0, onda: 0, segue: 1 };
  let gl = null, pg, pf, U, UF, pecas = [], quadro, ativo = false, t0 = 0, carga = null, ASP = 1, pisca = 0, prox = 2.4; const olhar = { x: 0, y: 0 };
  const VS = `#version 300 es
in vec3 aP;in vec2 aU;uniform mat4 uVP;uniform float uT,uK,uVerso,uSome,uVento,uInclina,uOnda;uniform vec3 uCab;out vec2 vU,vA;out vec3 vP;out vec2 vDobra;out float vF;flat out int vI;
float h(float n){return fract(sin(n*91.7)*4375.5);}float S(float a,float b,float x){return smoothstep(a,b,x);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
/* rajada: o vento vem em ondas que atravessam a roupa, da esquerda para a direita */
float raj(vec2 p){return uVento*(.72+.28*sin(uT*2.7-p.x*.006+p.y*.003)+.16*sin(uT*5.3+p.y*.011));}
/* o corpo inteiro: respiração, peso trocando de perna, tronco girando, braços soltos e tecido em ondas */
vec3 corpo(vec3 p,out vec2 dobra){dobra=vec2(0.);
  float resp=sin(uT*1.55)+.18*sin(uT*3.1+.6),pe=exp(-pow((p.y-315.)/150.,2.));p.z+=resp*5.2*pe;p.x+=(p.x-370.)*resp*.007*pe;p.y-=resp*2.9*S(600.,190.,p.y);
  float cima=S(980.,300.,p.y),peso=sin(uT*.62)+.35*sin(uT*1.07+1.);p.x+=(900.-p.y)*cima*(.011*peso);p.y+=(p.x-330.)*.010*peso*S(700.,220.,p.y);p.z+=(900.-p.y)*cima*(uInclina+.008*sin(uT*.8));
  float g=.055*sin(uT*.47+.4)*S(860.,330.,p.y);p=vec3(330.,p.y,10.)+ry(g)*(p-vec3(330.,p.y,10.));
  /* braço esquerdo da tela e direito: pêndulo a partir do ombro, com a manga atrasada */
  float me=S(268.,205.,p.x)*S(215.,350.,p.y)*S(800.,690.,p.y),md=S(474.,520.,p.x)*S(270.,420.,p.y)*S(830.,740.,p.y),v=raj(p.xy);
  float ae=.026*sin(uT*1.24-p.y*.0052)+.010*sin(uT*2.9-p.y*.012)-.075*v,ad=.024*sin(uT*1.24+1.9-p.y*.0052)+.010*sin(uT*2.7-p.y*.012)+.085*v;
  p.x+=(p.y-215.)*ae*me+(p.y-270.)*ad*md;p.z+=(p.y-215.)*.05*(sin(uT*1.1-p.y*.006)+v)*me+(p.y-270.)*.06*(sin(uT*1.0+2.-p.y*.006)+v)*md;
  float bm=S(330.,600.,p.y)*max(me,md),f1=uT*3.1-p.y*.030+p.x*.020;p.z+=sin(f1)*(3.+9.*v)*bm;dobra+=vec2(.020,-.030)*cos(f1)*(3.+9.*v)*bm;
  /* saia e capa: ondas que descem e crescem até a barra */
  float b=S(500.,1040.,p.y);b*=b;float lado=(p.x-330.)/250.,f2=uT*2.15-p.y*.0165+p.x*.0125,f3=uT*3.4-p.y*.029-p.x*.021,am=(15.+52.*v)*b,a2=(6.+20.*v)*b;
  p.x+=(sin(uT*1.15+p.y*.006)*13.+lado*(16.*sin(uT*.95-p.y*.004)+74.*v)+26.*v)*b+sin(f2)*am*.42;p.z+=sin(f2)*am+sin(f3)*a2;p.y-=abs(lado)*v*46.*b;
  dobra+=vec2(.0125,-.0165)*cos(f2)*am+vec2(-.021,-.029)*cos(f3)*a2;return p;}
void main(){vec3 p=aP;vA=aP.xy;vU=aU;vec2 dob=vec2(0.);if(uVerso>.5)p.z-=15.;
  if(uK>1.5){ /* pingentes e correntes balançam a partir de onde estão presos */
    float v=raj(p.xy);vec2 pv=p.x<330.?vec2(296.,318.):vec2(452.,340.);float solto=p.x<330.||p.x>436.?S(pv.y,pv.y+40.,p.y)*step(p.y,495.):0.;float an=(.13*sin(uT*2.05+pv.x*.02)+.05*sin(uT*3.7+pv.x)-.30*v)*solto;vec2 q=p.xy-pv;p.xy=pv+vec2(q.x*cos(an)+q.y*sin(an),q.y*cos(an)-q.x*sin(an));
    float c1=S(318.,372.,p.x)*S(430.,378.,p.x)*step(p.y,345.);p.y+=c1*(2.6*sin(uT*2.3)+7.*v);p.z+=c1*3.*sin(uT*1.9);float c2=S(340.,400.,p.x)*S(450.,410.,p.x)*step(480.,p.y);p.x+=c2*(5.*sin(uT*1.8)+16.*v);}
  if(uK>.5&&uK<1.5){ /* cabelo: raiz firme, pontas soltas em mechas; a cabeça gira no pescoço */
    vec2 q=(p.xy-vec2(350,135))*vec2(1.,.9);float d=length(q),w=S(58.,132.,d);w*=w;float an=atan(q.y,q.x),v=raj(p.xy),me=sin(an*9.);float f=uT*2.4+an*3.+me*1.3;
    p.x+=(sin(f)*6.5+sin(uT*4.1+me*3.)*2.2+30.*v*(.8+.2*sin(uT*9.+me*4.)))*w;p.y+=(cos(uT*2.+me*2.)*4.-13.*v*(.6+.4*me))*w;p.z+=sin(uT*1.7+an*4.)*9.*w;
    vec3 o=vec3(347,196,18);p=o+rz(uCab.z+.018*sin(uT*.73))*ry(uCab.y+.045*sin(uT*.61))*rx(uCab.x+.020*sin(uT*1.55-.5))*(p-o);vec2 x;vec3 oo=corpo(vec3(347.,200.,40.),x);p+=oo-vec3(347.,200.,40.);
  }else p=corpo(p,dob);
  vDobra=dob;
  float f=(p.y+p.x*.42)/46.;float id=floor(f);vF=fract(f);vI=int(id);float s=h(id)>.5?1.:-1.,ds=clamp(uSome*1.5-h(id+7.)*.5,0.,1.);ds*=ds;p.x+=s*ds*(240.+640.*h(id+3.));p.y-=s*ds*(240.+640.*h(id+3.))*.42;p.x+=uOnda;
  p=vec3(p.x-318.,-(p.y-520.),p.z)/300.;vP=p;gl_Position=uVP*vec4(p,1.);}`;
  const FS = `#version 300 es
precision highp float;in vec2 vU,vA,vDobra;in vec3 vP;in float vF;flat in int vI;out vec4 o;uniform sampler2D uC,uN;uniform float uT,uK,uVerso,uSome,uLuz,uOlho,uAlfa,uRaio,uPisca,uBrilho;uniform vec3 uCam;uniform vec2 uTam;
float L3(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){vec4 c=texture(uC,vU);if(c.a<.02)discard;if(uSome>.0&&(vF<.03+uSome*.40||vF>.97))discard;
  float cab=step(.5,uK)*step(uK,1.5);
  /* piscar: a pálpebra desce sobre os olhos */
  if(cab>.5&&uPisca>.01){for(int i=0;i<2;i++){vec2 e=i==0?vec2(340.,117.5):vec2(386.,136.),r=i==0?vec2(17.,8.5):vec2(13.,9.);vec2 q=vA-e;q=mat2(.978,-.208,.208,.978)*q;q/=r;float dentro=1.-smoothstep(.80,1.05,length(q)),lim=mix(-1.,.55-.25*q.x*q.x,uPisca);float fecha=smoothstep(.10,-.10,q.y-lim);
    vec3 pal=vec3(.80,.69,.72)*(.92+.06*q.y);float cilio=smoothstep(.24,.06,abs(q.y-lim))*step(abs(q.x),.98);c.rgb=mix(c.rgb,mix(pal,vec3(.06,.04,.06),cilio),dentro*max(fecha,cilio)*smoothstep(.0,.12,uPisca));}}
  if(uVerso>.5){o=vec4(vec3(.012,.016,.040)*uLuz,1.)*c.a*uAlfa;return;}
  /* luz de anime: tons em blocos com borda firme, sem textura por cima do desenho */
  vec3 b=c.rgb/max(c.a,.02),n=texture(uN,vU).xyz*2.-1.;n=normalize(vec3(n.xy*mix(1.,.55,cab)+vec2(-vDobra.x,vDobra.y)*.70,n.z));
  float mx=max(b.r,max(b.g,b.b)),mn=min(b.r,min(b.g,b.b)),pele=smoothstep(.52,.62,mn)*smoothstep(.42,.25,mx-mn),ouro=smoothstep(.10,.22,b.r-b.b)*smoothstep(.28,.42,b.r)*(1.-cab),pano=(1.-pele)*(1.-ouro);
  vec3 L=normalize(vec3(-.55+.22*sin(uT*.6),.60,.70));float t=dot(n,L)+.05*sin(vA.y*.05+uT)*pano*step(uK,.5),w=fwidth(t)*1.2+.012;
  t=mix(t,.62,cab*pele);float s1=smoothstep(.40-w,.40+w,t),s2=smoothstep(.80-w,.80+w,t);
  vec3 sombra=mix(vec3(.62,.66,.92),vec3(.86,.74,.86),pele);vec3 col=b*mix(sombra,vec3(1.04),s1);col+=b*s2*mix(.10,.05,pele);
  /* pano preto ganha azul-noite e uma segunda faixa de luz nas dobras */
  col+=pano*(vec3(.022,.034,.075)+vec3(.030,.052,.115)*s1+vec3(.030,.055,.125)*s2)*(1.-smoothstep(.20,.45,mx));
  /* ouro com brilho duro, que corre de tempos em tempos */
  float nh=dot(n,normalize(L+vec3(0.,0.,1.)));col+=ouro*smoothstep(.955,.97,nh)*vec3(.34,.26,.12);float fx=abs((vA.x+vA.y*.45)/900.-fract(uT*.17)*2.2+.5);col+=ouro*(smoothstep(.030,.024,fx)+.6*smoothstep(.052,.048,abs(fx-.0)))*vec3(.42,.34,.18);
  /* cabelo: mechas claras do desenho acendem numa faixa, o "anel" de luz de anime */
  float an=smoothstep(.0,.35,sin((vA.y-58.)*.060+n.x*1.6+.25*sin(uT*.6)))*smoothstep(150.,85.,vA.y);col+=cab*(1.-pele)*b*an*vec3(1.1,1.5,2.6)*(1.-smoothstep(.35,.6,mx));
  /* luz de recorte nítida nas bordas viradas para a lua */
  vec2 px=1./uTam*mix(9.,13.,cab);float r1=1.-texture(uC,vU+vec2(1.,-.35)*px).a,r2=1.-texture(uC,vU+vec2(-1.,-.25)*px*.7).a;float bord=smoothstep(.45,.55,r1)*.95+smoothstep(.45,.55,r2)*.55;
  vec3 az=vec3(.30,.62,1.25);col+=az*bord*step(uK,1.5)*smoothstep(.9,1.,c.a)*(.50+.35*mx)*smoothstep(960.,700.,vA.y);
  col*=mix(1.,.40,smoothstep(700.,1000.,vA.y));col*=uLuz;
  /* luz própria: olhos, joias e energia azul */
  if(cab>.5){vec2 q1=(vA-vec2(342,120.5))/vec2(10.,5.),q2=(vA-vec2(387.5,137.8))/vec2(7.,5.);float q=max(smoothstep(1.,.7,length(q1)),smoothstep(1.,.7,length(q2)))*(1.-uPisca),am=smoothstep(.18,.45,b.r-b.b);col=mix(col,b*(1.+.25*uOlho)*vec3(1.05,1.,.95),q*am*min(1.,uOlho));float h=max(exp(-dot(q1,q1)*.35),exp(-dot(q2,q2)*.35))*(1.-uPisca);col+=vec3(1.,.52,.10)*h*max(0.,uOlho-1.)*.14*(.85+.15*sin(uT*4.));}
  if(uK>1.5){float g=length(vA-vec2(292,278))<62.?1.:length(vA-vec2(450,312))<46.?1.:0.;col=mix(col,b*(1.10+.14*sin(uT*2.6+vA.x*.02)),g*max(uLuz,.55*min(1.,uOlho)));}
  float d1=length((vA-vec2(292,278))/vec2(1.,1.15))+4.*sin(uT*6.3),d2=length(vA-vec2(450,312))+2.*sin(uT*3.);if(uK<.5)col+=(b*.9+.03)*(vec3(1.,.42,.10)*(smoothstep(78.,72.,d1)*.42+smoothstep(112.,104.,d1)*.20)+vec3(.55,.20,1.)*(smoothstep(58.,53.,d2)*.42+smoothstep(84.,77.,d2)*.20))*uLuz;
  float en=smoothstep(.12,.40,b.b-b.r)*step(uK,.5);col+=b*en*(.35+.35*sin(uT*4.+vA.y*.03))*uLuz;
  col+=az*uRaio*(.18+bord+mx*.5);if(uBrilho>0.){float z=abs((vA.y+vA.x*.42)/1200.-uBrilho*1.3+.12);col+=vec3(.55,.8,1.2)*(smoothstep(.030,.026,z)*.55+smoothstep(.060,.055,z)*.22);}
  if(uSome>.0)col+=vec3(.4,.65,1.1)*(smoothstep(.10,.06,vF-.03-uSome*.40)+uSome*.16);
  float a=c.a*uAlfa*(1.-smoothstep(.55,1.,uSome));o=vec4(min(col,vec3(1.))*a,a);}`;
  const VF = `#version 300 es
in vec2 aP;out vec2 v;void main(){v=aP;gl_Position=vec4(aP,0.,1.);}`;
  const FF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uT,uI,uAsp,uFrente;uniform vec3 uLua;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 q=v*vec2(uAsp,1.);
  if(uFrente>.5){float y=v.y+1.;float m=fb(vec2(q.x*1.6-uT*.10,q.y*2.4+uT*.05));float a=smoothstep(.95,.0,y+m*.75-.22)*.96*uI;vec3 c=mix(vec3(.004,.010,.030),vec3(.05,.16,.40),m*m*1.3);o=vec4(c*a,a);return;}
  vec2 l=(q-uLua.xy)/uLua.z;float r=length(l);float cr=fb(l*2.3+3.),c2=fb(l*6.+9.);float d=smoothstep(1.,.985,r);
  vec3 lua=mix(vec3(.10,.25,.62),vec3(.55,.80,1.15),smoothstep(.30,.68,cr*.75+c2*.3))*(1.-.45*r*r);
  float nv=fb(q*1.3+vec2(uT*.035,0.));vec3 c=lua*d*.72+vec3(.08,.28,.85)*(exp(-max(r-1.,0.)*3.6)*(1.-d)*.62+.05)+vec3(.03,.10,.30)*nv*.55;
  float nu=smoothstep(.48,.78,fb(q*vec2(.9,2.1)+vec2(-uT*.04,4.)));c=mix(c,vec3(.010,.028,.085),nu*.72);c*=1.-.45*dot(v*.8,v*.8);o=vec4(c,1.)*uI;}`;
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const mult = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  let baixando; const baixa = () => window.MODELO_NERO ? Promise.resolve() : baixando ||= App.script('js/nero-malha.js').catch(e => { baixando = null; throw e; });
  const monta = async () => {
    await baixa();
    gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) throw Error('sem webgl2');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const prog = (a, b) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aU'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p; }, uni = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)]));
    pg = prog(VS, FS); pf = prog(VF, FF); U = uni(pg, ['uVP', 'uT', 'uK', 'uVerso', 'uSome', 'uCab', 'uC', 'uN', 'uLuz', 'uOlho', 'uAlfa', 'uRaio', 'uCam', 'uVento', 'uInclina', 'uOnda', 'uPisca', 'uBrilho', 'uTam']); UF = uni(pf, ['uT', 'uI', 'uAsp', 'uFrente', 'uLua']);
    const textura = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); { const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    pecas = []; let k = 0;
    for (const m of window.MODELO_NERO) {
      const [cor, rel] = await Promise.all([img(m.cor), img(m.rel)]), w = rel.width, h = rel.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(rel, 0, 0); const d = g.getImageData(0, 0, w, h).data, z = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 200 - 100;
      const N = new Uint8Array(w * h * 4), V = new Float32Array(w * h * 5), I = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, e = z[i - (x > 0)], r = z[i + (x < w - 1)], c = z[y ? i - w : i], b = z[y < h - 1 ? i + w : i]; let nx = -(r - e) / 4, ny = (b - c) / 4; const l = Math.hypot(nx, ny, 1); N.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4);
        V.set([m.x + (x + .5) * 2, m.y + (y + .5) * 2, z[i], (x + .5) / w, (y + .5) / h], i * 5); if (x < w - 1 && y < h - 1 && (d[i * 4 + 2] | d[i * 4 + 6] | d[(i + w) * 4 + 2] | d[(i + w) * 4 + 6]) > 6) I.push(i, i + w, i + 1, i + 1, i + w, i + w + 1);
      }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null); pecas.push({ va, tam: [cor.width, cor.height], n: I.length, cor: textura(cor), nor: textura(N, w, h), k: k++ });
    }
    quadro = gl.createVertexArray(); gl.bindVertexArray(quadro); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); window.MODELO_NERO = null;
  };
  const desenha = (dt, tt) => {
    if (!ativo) return; const t = tt - t0, pt = App.abertura?.pt || olhar, q = Math.min(1, dt * 3.2);
    /* os olhos piscam em intervalos irregulares; a cabeça acompanha o ponteiro devagar */
    olhar.x += (pt.x - olhar.x) * q; olhar.y += (pt.y - olhar.y) * q; prox -= dt; pisca = prox < 0 ? Math.sin(Math.min(1, -prox / .17) * Math.PI) : 0; if (prox < -.17) prox = App.sorte() < .25 ? .16 : App.sorte(1.8, 3.6);
    const W = tela.width, H = tela.height, fov = .62, f = 1 / Math.tan(fov / 2), n = .1, F = 40;
    /* câmera em órbita: enquadra corpo inteiro e aproxima até o busto */
    const larg = 2.15 / ASP * f * .5, d = App.mistura(Math.max(5.1, larg * 2.05), Math.max(3.05, larg * .92), est.perto), alvo = App.mistura(ASP < 1 ? .05 : .30, ASP < 1 ? .52 : .88, est.perto), g = est.giro, s = est.sobe, cx = Math.sin(g) * Math.cos(s) * d, cy = alvo + Math.sin(s) * d, cz = Math.cos(g) * Math.cos(s) * d;
    const Z = [cx, cy - alvo, cz].map(v => v / d), X = [Z[2], 0, -Z[0]], l = Math.hypot(X[0], X[2]); X[0] /= l; X[2] /= l; const Y = [Z[1] * X[2], Z[2] * X[0] - Z[0] * X[2], -Z[1] * X[0]], C = [cx, cy, cz], D = a => -(a[0] * C[0] + a[1] * C[1] + a[2] * C[2]);
    const VP = mult([f / ASP, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0], [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, D(X), D(Y), D(Z), 1]);
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const plano = (frente, i) => { gl.disable(gl.DEPTH_TEST); gl.useProgram(pf); gl.uniform1f(UF.uT, t); gl.uniform1f(UF.uI, i); gl.uniform1f(UF.uAsp, ASP); gl.uniform1f(UF.uFrente, frente); gl.uniform3f(UF.uLua, -g * 1.2, .34 - est.perto * .12 - s * .8, .74 * Math.min(1, ASP * 1.25) * (1 + est.perto * .22)); gl.bindVertexArray(quadro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    plano(0, est.fundo);
    if (est.alfa > .003 && est.some < 1) {
      gl.enable(gl.DEPTH_TEST); gl.useProgram(pg); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1f(U.uT, t); gl.uniform1f(U.uSome, est.some); gl.uniform3f(U.uCab, est.cab + olhar.y * .10 * est.segue, est.cabY + olhar.x * .17 * est.segue, est.cabZ - olhar.x * .03 * est.segue); gl.uniform1f(U.uVento, est.vento); gl.uniform1f(U.uInclina, est.inclina); gl.uniform1f(U.uOnda, est.onda); gl.uniform1f(U.uPisca, pisca); gl.uniform1f(U.uBrilho, est.brilho); gl.uniform1f(U.uLuz, est.luz); gl.uniform1f(U.uOlho, est.olho); gl.uniform1f(U.uAlfa, est.alfa); gl.uniform1f(U.uRaio, est.raio); gl.uniform3f(U.uCam, cx, cy, cz); gl.uniform1i(U.uC, 0); gl.uniform1i(U.uN, 1);
      for (const p of pecas) for (const v of p.k < 2 ? [1, 0] : [0]) { gl.uniform1f(U.uK, p.k); gl.uniform2f(U.uTam, ...p.tam); gl.uniform1f(U.uVerso, v); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.nor); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.cor); gl.bindVertexArray(p.va); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
    }
    plano(1, est.fundo); gl.bindVertexArray(null);
  };
  return {
    est, baixa: () => baixa().catch(() => { }), prepara() { return carga ||= monta().then(() => true, e => { carga = null; console.warn('Nero 3D indisponível', e); return false; }); },
    async abre() {
      if (!await this.prepara()) return false; const d = App.dpr(2); tela.width = innerWidth * d; tela.height = innerHeight * d; ASP = innerWidth / innerHeight;
      Object.assign(est, { luz: 0, olho: 0, fundo: 0, alfa: 1, some: 0, giro: 0, sobe: 0, perto: 0, cab: 0, cabY: 0, cabZ: 0, raio: 0, vento: 0, inclina: 0, brilho: 0, onda: 0, segue: 1 }); pisca = 0; prox = 2.4; olhar.x = olhar.y = 0; t0 = App.agora; ativo = true; App.quadros.add(desenha); return true;
    },
    fecha() { ativo = false; App.quadros.delete(desenha); if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  };
});
