/* Nero em 3D: a arte da carta recortada em camadas com relevo (fundo, corpo, joias, cabeça e mão). Ele respira, pisca, olha para quem está jogando e fala. */
App.nero3d = App.efeito3d('nero3d', ['nero'], () => {
  const tela = App.$('#nero'), est = {}, ZERO = { luz: 0, olho: 0, fundo: 0, alfa: 1, some: 0, giro: 0, sobe: 0, perto: 0, cab: 0, cabY: 0, cabZ: 0, raio: 0, vento: 0, inclina: 0, brilho: 0, onda: 0, segue: 1, boca: 0, mao: 0 }; Object.assign(est, ZERO);
  let gl = null, pg, pf, U, UF, pecas = [], quadro, fundo, ativo = false, t0 = 0, carga = null, ASP = 1, pisca = 0, prox = 2.4, boca = 0; const olhar = { x: 0, y: 0 };
  /* coordenadas: pixels da arte (1122 x 1130), y para baixo; z em pixels, para a frente */
  const VS = `#version 300 es
in vec3 aP;in vec2 aU;uniform mat4 uVP;uniform float uT,uK,uSome,uVento,uInclina,uOnda,uMao;uniform vec3 uCab;out vec2 vU,vA;out float vF;flat out int vI;
float h(float n){return fract(sin(n*91.7)*4375.5);}float S(float a,float b,float x){return smoothstep(a,b,x);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float raj(vec2 p){return uVento*(.72+.28*sin(uT*2.7-p.x*.004+p.y*.002)+.16*sin(uT*5.3+p.y*.007));}
/* tronco: respiração, balanço lento e roupa em ondas (a barra e as mangas mexem mais) */
vec3 corpo(vec3 p){float resp=sin(uT*1.35)+.18*sin(uT*2.7+.6),pe=exp(-pow(length((p.xy-vec2(690.,640.))/vec2(330.,250.)),2.)),c=S(1130.,330.,p.y),v=raj(p.xy);
  p.z+=resp*9.*pe;p.x+=(p.x-690.)*resp*.006*pe;p.y-=resp*3.4*S(900.,380.,p.y);p.x+=c*5.*sin(uT*.55);p.z+=c*60.*uInclina*4.;
  float l=S(430.,60.,p.x)*S(420.,640.,p.y),r=S(860.,1040.,p.x)*S(560.,740.,p.y),b=max(l,r),f=uT*2.2-p.y*.013+p.x*.010;p.x+=(sin(f)*(3.+13.*v)+(r-l)*34.*v)*b;p.z+=sin(f*1.3+1.)*(6.+26.*v)*b;p.y-=v*10.*b;
  float g=S(420.,350.,p.y)*S(560.,440.,p.x)+S(560.,490.,p.y)*S(720.,850.,p.x);p.x+=g*(2.2*sin(uT*1.6+p.y*.02)+9.*v);return p;}
void main(){vec3 p=aP;vA=aP.xy;vU=aU;
  if(uK>.5&&uK<1.5){ /* joias: pingentes balançam a partir de onde estão presos; as correntes acompanham */
    float v=raj(p.xy);vec2 pv=p.x<640.&&p.y>590.?vec2(476.,600.):p.x>860.&&p.y>720.?vec2(872.,728.):vec2(0.);if(pv.x>0.){vec2 q=p.xy-pv;float so=S(0.,60.,q.y),an=(.050*sin(uT*1.9+pv.x*.02-q.y*.004)+.022*sin(uT*3.3+pv.x)+.16*v)*so;p.xy=pv+vec2(q.x*cos(an)+q.y*sin(an),q.y*cos(an)-q.x*sin(an));p.z+=q.y*.05*sin(uT*1.6+pv.x);}
    float k=(p.x-505.)/320.;if(k>0.&&k<1.&&p.y>535.)p.y+=sin(k*3.1416)*(2.6*sin(uT*2.1)+5.*v);p=corpo(p);p.z+=6.;
  }else if(uK>1.5&&uK<2.5){ /* cabeça: gira no pescoço; o cabelo tem raiz firme e pontas soltas */
    vec2 q=(p.xy-vec2(615.,215.))*vec2(1.,.86);float d=length(q),w=S(105.,215.,d)*(1.-S(120.,40.,abs(p.x-630.))*S(290.,350.,p.y));w*=w;float an=atan(q.y,q.x),v=raj(p.xy),me=sin(an*9.),f=uT*2.1+an*3.+me*1.3;
    p.x+=(sin(f)*7.5+sin(uT*3.9+me*3.)*2.6+44.*v*(.8+.2*sin(uT*9.+me*4.)))*w;p.y+=(cos(uT*1.8+me*2.)*4.6-18.*v*(.6+.4*me))*w;p.z+=sin(uT*1.6+an*4.)*12.*w;
    vec3 o=vec3(622.,400.,20.);p=o+rz(uCab.z+.010*sin(uT*.73))*ry(uCab.y+.030*sin(uT*.52))*rx(uCab.x+.014*sin(uT*1.35-.5))*(p-o);p+=corpo(vec3(622.,392.,40.))-vec3(622.,392.,40.);
  }else if(uK>2.5){ /* mão estendida: flutua, abre os dedos e vem para a frente */
    float de=S(1010.,880.,p.y);p.x+=sin(uT*1.1)*4.;p.y+=sin(uT*.9+.6)*6.-uMao*16.;p.z+=uMao*70.+sin(uT*1.0)*8.;vec2 c=p.xy-vec2(290.,1060.);float a=(.022*sin(uT*1.3+p.x*.012)+.05*uMao*sign(p.x-250.))*de;p.xy=vec2(290.,1060.)+vec2(c.x*cos(a)-c.y*sin(a),c.y*cos(a)+c.x*sin(a));
  }else p=corpo(p);
  float f=(p.y+p.x*.42)/70.;float id=floor(f);vF=fract(f);vI=int(id);float s=h(id)>.5?1.:-1.,ds=clamp(uSome*1.5-h(id+7.)*.5,0.,1.);ds*=ds;p.x+=s*ds*(500.+1300.*h(id+3.));p.y-=s*ds*(500.+1300.*h(id+3.))*.42;p.x+=uOnda;
  gl_Position=uVP*vec4((p.x-600.)/500.,(565.-p.y)/500.,p.z/500.,1.);}`;
  const FS = `#version 300 es
precision highp float;in vec2 vU,vA;in float vF;flat in int vI;out vec4 o;uniform sampler2D uC,uN;uniform float uT,uK,uSome,uLuz,uOlho,uAlfa,uRaio,uPisca,uBrilho,uBoca;uniform vec2 uTam,uOlhar;uniform vec4 uCx;
float S(float a,float b,float x){return smoothstep(a,b,x);}
/* pálpebra de cima e de baixo dos dois olhos, medidas na arte */
float cima(float x,float d){return d<.5?216.6+.0068*(x-566.)*(x-566.)+.03*(x-566.):246.2+.0125*(x-682.)*(x-682.)+.06*(x-682.);}
float baixo(float x,float d){return d<.5?mix(222.,236.,S(546.,606.,x))+1.8*sin((x-548.)/56.*3.14):mix(251.,265.,S(667.,707.,x))+2.*sin((x-667.)/40.*3.14);}
vec4 pega(vec2 a){return texture(uC,(a-uCx.xy)/uCx.zw);}
void main(){vec2 a=vA;float cab=step(1.5,uK)*step(uK,2.5),iris=0.,dentroB=0.,dente=0.;if(uSome>.0&&(vF<.03+uSome*.40||vF>.97))discard;
  if(cab>.5){
    for(int i=0;i<2;i++){float d=float(i);vec2 c=i==0?vec2(577.4,224.4):vec2(683.6,253.);float hw=i==0?29.:20.,k=S(hw+7.,hw-7.,abs(a.x-c.x));if(k>0.&&abs(a.y-c.y)<40.){float yu=cima(a.x,d),yl=baixo(a.x,d),topo=yu-19.,E=mix(yu,yl+1.5,uPisca*k);
      if(a.y>topo&&a.y<E)a.y=topo+(a.y-topo)*(yu-topo)/(E-topo);else if(a.y>=E&&a.y<yl+2.){float w=1.-pow(min(1.,abs(a.x-c.x)/hw),2.);a-=uOlhar*vec2(4.6,2.)*w*S(-1.,2.,a.y-yu);iris=max(iris,S(1.05,.75,length((a-c)/(i==0?vec2(16.,9.):vec2(13.,9.))))*S(yl+2.,yl-1.,a.y));}}}
    /* fala: o lábio e o queixo descem, e aparece o escuro da boca */
    float bx=(a.x-632.)/25.,bo=uBoca*max(0.,1.-bx*bx);if(abs(bx)<2.2&&a.y>300.&&a.y<392.){float x=a.x,yb=a.x<634.?313.8-1.9*S(607.,632.,a.x):311.9+S(634.,658.,a.x)*11.5,g=bo*11.;float dy=a.y-yb;float cx=uBoca*11.*exp(-bx*bx*.55);
      if(dy>0.&&dy<g){dentroB=S(0.,1.2,dy)*S(g,g-1.2,dy);dente=S(g*.42,g*.30,dy)*S(.75,.55,abs(bx));a.y=yb;}else if(dy>=g)a.y=yb+max(0.,dy-cx*S(78.,14.,dy)*(cx>0.?1.:0.));}
  }
  vec4 c=pega(a);if(c.a<.02)discard;vec3 b=c.rgb,n=texture(uN,vU).xyz*2.-1.;
  if(dentroB>0.){vec3 bc=mix(vec3(.20,.055,.10),vec3(.86,.80,.86),dente);b=mix(b,bc,dentroB);}
  float mx=max(b.r,max(b.g,b.b)),mn=min(b.r,min(b.g,b.b)),pele=S(.40,.52,mn)*S(.30,.16,mx-mn)*(1.-step(.5,uK)*step(uK,1.5)),ouro=S(.05,.16,b.r-b.b)*S(.22,.36,b.r);
  /* a luz da lua vem de trás e de cima; uma luz de frente passeia devagar e dá volume */
  vec3 L=normalize(vec3(.55*sin(uT*.45)+.25,.55,.75));float t=dot(normalize(n),L);vec3 col=b*mix(.80,1.16,S(.30,.95,t));
  vec3 az=vec3(.26,.55,1.30);float fres=pow(1.-clamp(n.z,0.,1.),1.6);col+=az*fres*(1.-pele)*(1.-.8*cab)*(.10+.10*mx)*(.8+.2*sin(uT*1.3+vA.y*.01));
  /* fio de luz azul nas bordas viradas para a lua */
  vec2 px=1./uTam*vec2(5.);float r1=1.-texture(uC,(a-uCx.xy)/uCx.zw+vec2(.9,-1.)*px).a,r2=1.-texture(uC,(a-uCx.xy)/uCx.zw+vec2(-1.,-.8)*px).a,bord=S(.35,.7,max(r1,r2))*S(.85,1.,c.a)*(1.-step(.5,uK)*step(uK,1.5));col+=az*bord*(.34+.22*uLuz)*(1.-.72*cab)*S(1100.,800.,vA.y);
  /* chamas azuis pintadas na roupa pulsam; ouro com brilho que corre */
  float en=S(.16,.42,b.b-b.r)*step(uK,.5);col+=b*en*(.30+.40*sin(uT*3.4+vA.y*.022-vA.x*.01));
  float fx=abs((vA.x+vA.y*.45)/1300.-fract(uT*.13)*2.2+.5);col+=ouro*S(.030,.012,fx)*vec3(.44,.36,.18);
  col*=uLuz;
  /* luz própria: olhos, broche de fogo e cristal roxo */
  if(cab>.5){float am=S(.10,.34,b.r-b.b)*iris;col=mix(col,b*(1.05+.30*uOlho),am*min(1.,uOlho));vec2 q1=(vA-vec2(577.4,225.)-uOlhar*vec2(4.6,2.))/vec2(17.,10.),q2=(vA-vec2(683.6,253.)-uOlhar*vec2(4.6,2.))/vec2(14.,9.);float h=(exp(-dot(q1,q1)*.55)+exp(-dot(q2,q2)*.55))*(1.-uPisca);col+=vec3(1.,.50,.10)*h*(.16*min(1.,uOlho)+max(0.,uOlho-1.)*.20)*(.85+.15*sin(uT*4.));}
  float tr=.5+.5*sin(uT*7.3)*sin(uT*11.7+1.),gf=exp(-pow(length((vA-vec2(450.,535.))/vec2(66.,88.)),2.)),gr=exp(-pow(length((vA-vec2(850.,680.))/vec2(50.,52.)),2.)),lp=max(uLuz,.55*min(1.,uOlho));
  if(uK>.5&&uK<1.5)col=mix(col,b*(1.12+.25*tr),clamp(gf*1.8+gr*1.6,0.,1.)*lp);else if(uK<.5)col+=(b*1.4+.03)*(vec3(1.,.42,.10)*exp(-pow(length(vA-vec2(450.,535.))/150.,2.))*(.40+.22*tr)+vec3(.55,.20,1.)*exp(-pow(length(vA-vec2(850.,680.))/105.,2.))*.42)*lp;
  col+=az*uRaio*(.18+bord+mx*.5);if(uBrilho>0.){float z=abs((vA.y+vA.x*.42)/1600.-uBrilho*1.3+.12);col+=vec3(.55,.8,1.2)*(S(.030,.022,z)*.45+S(.060,.050,z)*.18);}
  if(uSome>.0)col+=vec3(.4,.65,1.1)*(S(.10,.06,vF-.03-uSome*.40)+uSome*.16);
  /* some nas beiradas da arte, para não aparecer corte reto */
  float bd=uK<.5?S(2.,90.,vA.x)*S(1118.,1030.,vA.x)*S(1126.,1040.,vA.y):uK>2.5?S(1128.,1070.,vA.y):1.;float al=c.a*bd*uAlfa*(1.-S(.55,1.,uSome));o=vec4(min(col,vec3(1.))*al,al);}`;
  const VF = `#version 300 es
in vec2 aP;out vec2 v;void main(){v=aP;gl_Position=vec4(aP,0.,1.);}`;
  const FF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uC;uniform float uT,uI,uAsp,uFrente;uniform vec4 uF;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
float cha(vec2 q){return pow(1.-abs(2.*fb(q+vec2(.35*fb(q*1.7+uT*.2),0.))-1.),5.);}
void main(){vec2 q=v*vec2(uAsp,1.);
  if(uFrente>.5){ /* chamas azuis e névoa na frente, embaixo e dos lados */
    float y=(v.y+1.)*.5,l=max(0.,abs(v.x)-.55)/.45*smoothstep(1.2,.6,uAsp<1.?2.:0.);float base=smoothstep(uF.x,.0,y)+.35*l*smoothstep(.7,.0,y);float f=max(cha(vec2(q.x*2.9+.2*sin(uT*.4),q.y*1.5-uT*.55)),.6*cha(vec2(q.x*5.1-3.,q.y*2.3-uT*.8))),m=fb(vec2(q.x*1.6-uT*.08,q.y*2.2));
    float nv=smoothstep(.0,1.,base*1.25+(m-.5)*.6)*.93;vec3 c=mix(vec3(.004,.010,.032),vec3(.03,.11,.34),m*m*1.4)*nv;float fo=f*smoothstep(.05,.7,base)*(1.-.35*smoothstep(.6,1.2,base));c+=vec3(.10,.38,1.15)*fo*.62+vec3(.5,.8,1.)*pow(fo,3.)*.35;o=vec4(c,nv)*uI;return;}
  /* fundo da própria arte (lua, colunas e chamas), com 620 px a mais de cada lado e 330 em cima; as chamas ondulam */
  vec2 p=uF.xy+vec2(v.x*uF.z,-v.y*uF.w);float lua=smoothstep(.325,.275,length((p-vec2(.52,.257))*vec2(1.,1.007)));
  vec2 w=vec2(fb(p*vec2(9.,5.)+vec2(0.,uT*.55))-.47,fb(p*vec2(7.,6.)+vec2(5.,uT*.45))-.47)*.030*(1.-lua);vec2 s=(p+w)*vec2(1122.,1130.)/vec2(2362.,1460.)+vec2(620./2362.,330./1460.);s=clamp(s,.002,.998);vec3 c=texture(uC,s).rgb;
  float az=smoothstep(.2,.6,c.b-c.r)*(1.-lua);c*=1.+az*(.35*sin(uT*2.1+p.y*14.+p.x*6.));c+=vec3(.05,.16,.46)*exp(-max(0.,length(p-vec2(.52,.257))-.28)*7.)*(1.-lua)*(.5+.12*sin(uT*.8));c*=1.-.42*dot(v*.75,v*.75);o=vec4(c,1.)*uI;}`;
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const mult = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  let baixando; const baixa = () => window.MODELO_NERO ? Promise.resolve() : baixando ||= App.script('js/nero-malha.js').catch(e => { baixando = null; throw e; });
  const monta = async () => {
    await baixa();
    gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) throw Error('sem webgl2');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const prog = (a, b) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aU'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p; }, uni = (p, l) => Object.fromEntries(l.map(n => [n, gl.getUniformLocation(p, n)]));
    pg = prog(VS, FS); pf = prog(VF, FF); U = uni(pg, ['uVP', 'uT', 'uK', 'uSome', 'uCab', 'uC', 'uN', 'uLuz', 'uOlho', 'uAlfa', 'uRaio', 'uVento', 'uInclina', 'uOnda', 'uPisca', 'uBrilho', 'uTam', 'uBoca', 'uOlhar', 'uCx', 'uMao']); UF = uni(pf, ['uT', 'uI', 'uAsp', 'uFrente', 'uF', 'uC']);
    const textura = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); { const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    pecas = []; const M = window.MODELO_NERO, P = 4; fundo = textura(await img(M.fundo));
    for (const [k, m] of M.pecas.entries()) {
      const [cor, rel] = await Promise.all([img(m.cor), img(m.rel)]), w = rel.width, h = rel.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(rel, 0, 0); const d = g.getImageData(0, 0, w, h).data, z = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 140 - 150;
      const N = new Uint8Array(w * h * 4), V = new Float32Array(w * h * 5), I = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, e = z[i - (x > 0)], r = z[i + (x < w - 1)], c = z[y ? i - w : i], b = z[y < h - 1 ? i + w : i]; const nx = -(r - e) / 11, ny = (b - c) / 11, l = Math.hypot(nx, ny, 1); N.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4);
        V.set([m.x + (x + .5) * P, m.y + (y + .5) * P, z[i], (x + .5) / w, (y + .5) / h], i * 5); if (x < w - 1 && y < h - 1 && (d[i * 4 + 2] | d[i * 4 + 6] | d[(i + w) * 4 + 2] | d[(i + w) * 4 + 6]) > 3) I.push(i, i + w, i + 1, i + 1, i + w, i + w + 1);
      }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null); pecas.push({ va, tam: [w * P, h * P], cx: [m.x, m.y, w * P, h * P], n: I.length, cor: textura(cor), nor: textura(N, w, h), k });
    }
    quadro = gl.createVertexArray(); gl.bindVertexArray(quadro); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); window.MODELO_NERO = null; baixando = null;
  };
  const desenha = (dt, tt) => {
    if (!ativo) return; const t = tt - t0, pt = App.abertura?.pt || olhar, q = Math.min(1, dt * 3.2), M = App.mistura;
    /* os olhos piscam em intervalos irregulares; olhos e cabeça acompanham o ponteiro devagar */
    olhar.x += (pt.x - olhar.x) * q; olhar.y += (pt.y - olhar.y) * q; prox -= dt; pisca = prox < 0 ? Math.sin(Math.min(1, -prox / .19) * Math.PI) : 0; if (prox < -.19) prox = App.sorte() < .2 ? .16 : App.sorte(2.2, 4.4); boca += (est.boca - boca) * Math.min(1, dt * 22);
    const W = tela.width, H = tela.height, fov = .50, f = 1 / Math.tan(fov / 2), n = .1, F = 40;
    /* câmera: de longe mostra ele com a mão estendida; de perto, o rosto e o peito */
    const alt = Math.max(M(1090, 640, est.perto), M(760, 500, est.perto) / ASP), meio = M(560, 372, est.perto) + (ASP < 1 ? M(110, 60, est.perto) : 0), d = alt / 1000 * f, alvo = (565 - meio) / 500, lado = (M(ASP < 1 ? 560 : 585, 612, est.perto) - 600) / 500, g = est.giro, s = est.sobe;
    const zc = .16, cx = lado + Math.sin(g) * Math.cos(s) * d, cy = alvo + Math.sin(s) * d, cz = zc + Math.cos(g) * Math.cos(s) * d;
    const Z = [cx - lado, cy - alvo, cz - zc].map(v => v / d), X = [Z[2], 0, -Z[0]], l = Math.hypot(X[0], X[2]); X[0] /= l; X[2] /= l; const Y = [Z[1] * X[2], Z[2] * X[0] - Z[0] * X[2], -Z[1] * X[0]], C = [cx, cy, cz], D = a => -(a[0] * C[0] + a[1] * C[1] + a[2] * C[2]);
    const VP = mult([f / ASP, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0], [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, D(X), D(Y), D(Z), 1]);
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /* o fundo fica longe: aproxima menos e desliza ao contrário */
    const af = M(alt, 1090, .45), fx = (M(612, 600 + lado * 500, .5) - g * 420) / 1122, fy = (M(meio, 520, .45) + s * 260) / 1130;
    const plano = (frente, i) => { gl.disable(gl.DEPTH_TEST); gl.useProgram(pf); gl.uniform1f(UF.uT, t); gl.uniform1f(UF.uI, i); gl.uniform1f(UF.uAsp, ASP); gl.uniform1f(UF.uFrente, frente); gl.uniform4f(UF.uF, frente ? (ASP < 1 ? .40 : M(.17, .28, est.perto)) : fx, fy, af * ASP / 2 / 1122, af / 2 / 1130); gl.uniform1i(UF.uC, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fundo); gl.bindVertexArray(quadro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    plano(0, est.fundo);
    if (est.alfa > .003 && est.some < 1) {
      gl.useProgram(pg); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1f(U.uT, t); gl.uniform1f(U.uSome, est.some); gl.uniform3f(U.uCab, est.cab + olhar.y * .06 * est.segue + boca * .012, est.cabY + olhar.x * .13 * est.segue, est.cabZ - olhar.x * .02 * est.segue); gl.uniform2f(U.uOlhar, olhar.x * est.segue, olhar.y * est.segue); gl.uniform1f(U.uVento, est.vento); gl.uniform1f(U.uInclina, est.inclina); gl.uniform1f(U.uOnda, est.onda); gl.uniform1f(U.uPisca, pisca); gl.uniform1f(U.uBrilho, est.brilho); gl.uniform1f(U.uLuz, est.luz); gl.uniform1f(U.uOlho, est.olho); gl.uniform1f(U.uAlfa, est.alfa); gl.uniform1f(U.uRaio, est.raio); gl.uniform1f(U.uBoca, boca); gl.uniform1f(U.uMao, est.mao); gl.uniform1i(U.uC, 0); gl.uniform1i(U.uN, 1);
      /* de trás para a frente; cada camada tem sua própria profundidade */
      for (const p of pecas) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.uniform1f(U.uK, p.k); gl.uniform2f(U.uTam, ...p.tam); gl.uniform4f(U.uCx, ...p.cx); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.nor); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.cor); gl.bindVertexArray(p.va); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
    }
    plano(1, est.fundo); gl.bindVertexArray(null);
  };
  return {
    est, baixa: () => baixa().catch(() => { }), prepara() { return carga ||= monta().then(() => true, e => { carga = null; console.warn('Nero 3D indisponível', e); return false; }); },
    async abre() {
      if (!await this.prepara()) return false; const d = App.dpr(2); tela.width = innerWidth * d; tela.height = innerHeight * d; ASP = innerWidth / innerHeight;
      Object.assign(est, ZERO); pisca = boca = 0; prox = 2.4; olhar.x = olhar.y = 0; t0 = App.agora; ativo = true; App.quadros.add(desenha); return true;
    },
    fecha() { ativo = false; App.quadros.delete(desenha); if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  };
});
