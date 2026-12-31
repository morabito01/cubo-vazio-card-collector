/* Vaelthar: chuva à noite, um berço vazio, o choro do filho sendo levado e o lamento do pai em 3D, olhando para cima; raios roxos com profundidade até tudo explodir.
   Três passagens: a cena (cenário + modelo 3D), os raios (fitas em 3D) e a lente molhada, que entorta tudo como gota de verdade. */
App.vaelthar = App.efeito3d('vaelthar', ['vaelthar'], () => {
  const { $, sorte } = App, tela = $('#vaelthar'), est = {}, ZERO = { noite: 0, sai: 0, plano: 0, chuva: 0, gotas: 0, cam: 0, luz: .5, boca: 0, cab: 0, cabX: 0, perto: 0, vento: .3, balanco: 1, expl: 0, clarao: 0, treme: 0 }; Object.assign(est, ZERO);
  let gl = null, P = {}, U = {}, pecas = [], fundo, tri, fita, fc, fr, ativo = false, t0 = 0, cargando = null, u = 1, raios = [], flash = 0, fx = 0; const olhar = { x: 0, y: 0 };
  const LIB = `#version 300 es
precision highp float;precision highp int;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float S(float a,float b,float x){return smoothstep(a,b,x);}
`;
  const VQ = `#version 300 es
in vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
  /* chuva caindo: folhas em profundidades diferentes; as de perto grossas e fora de foco, as de longe finas. A luz do raio acende os fios */
  const CHUVA = `
float chuva(vec2 p,float T,float q){float s=0.;for(int i=0;i<6;i++){float k=float(i),z=mix(3.2,17.,pow(k/5.,.8)),v=mix(3.3,1.9,k/5.);vec2 w=p;w.x+=w.y*(.10+.02*sin(k*2.))+k*3.1;vec2 g=vec2(w.x*z*1.7,w.y*z*.12+T*v);float c=floor(g.x);g.y+=h1(c+k*37.)*17.;float y=floor(g.y);vec2 f=vec2(fract(g.x)-.5,fract(g.y));float r=h2(vec2(c,y+k*13.));if(r>q*.75)continue;f.x+=(h1(r*91.)-.5)*.6;
  float larg=mix(.045,.075,k/5.),comp=.30+.35*h1(r*17.);float cauda=S(0.,comp,f.y)*S(comp+.05,comp,f.y);float d=S(larg,larg*.15,abs(f.x)*(1.+.6*(1.-cauda)));s+=d*cauda*mix(.40,.62,k/5.)*(.45+.55*h1(r*7.));}return s;}`;
  /* ---- cenário 1: campo encharcado à noite, com o berço vazio ---- */
  const CENA = LIB + `uniform vec2 uR,uOff;uniform float uT,uFl,uFx,uChuva,uCam,uBal,uPlano,uLuz;uniform sampler2D uFundo;uniform vec4 uVis;out vec4 o;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
const float HOR=-.10;
/* berço de balanço: x = madeira, y = manta caída para fora, z = capota de pano */
vec3 berco(vec2 p){p-=vec2(.0,HOR-.115);float an=.085*uBal*sin(uT*2.1);vec2 c=vec2(0.,.30);p=c+mat2(cos(an),-sin(an),sin(an),cos(an))*(p-c);float t=S(.03,.19,p.y);float larg=mix(.120,.172,t);
  float corpo=max(abs(p.x)-larg,max(.035-p.y,p.y-.165));float ripa=abs(fract(p.x*30.+.5)-.5)/30.;float vaz=max(max(abs(p.x)-larg+.013,max(.058-p.y,p.y-.146)),.0042-ripa);float d=max(corpo,-vaz);
  d=min(d,seg(p,vec2(-larg-.010,.168),vec2(larg+.010,.168))-.0065);d=min(d,min(length(p-vec2(-larg-.010,.171)),length(p-vec2(larg+.010,.171)))-.0095);
  vec2 q=p-vec2(-.085,.168);float cap=max(length(q*vec2(1.,.90))-.108,-q.y);cap=max(cap,q.x-.055+.25*q.y);
  float ar=max(max(abs(length(p-vec2(0.,.34))-.345)-.0065,abs(p.x)-.165),p.y-.06);d=min(d,ar);d=min(d,min(seg(p,vec2(-.108,.045),vec2(-.118,.012)),seg(p,vec2(.108,.045),vec2(.118,.012)))-.0065);
  float on=.010*sin(p.y*46.+uT*1.7)*S(.17,.0,p.y);vec2 m=vec2(p.x-.108-on,p.y);float ma=max(abs(m.x)-(.026+.026*S(.13,-.02,p.y)),max(-.010-m.y,m.y-.177));return vec3(d,ma,cap);}
vec3 pintaBerco(vec2 p,vec3 c){if(abs(p.x)>.30||abs(p.y-HOR-.03)>.22)return c;vec3 b=berco(p);float px=.0016;if(min(b.x,min(b.y,b.z))>.01)return c;vec2 e=vec2(.004,0.);vec2 L=normalize(vec2(uFx-p.x*.4,.75));
  vec3 bx=berco(p+e.xy)-b,by=berco(p+e.yx)-b;vec3 lu=clamp((bx*L.x+by*L.y)/.004,-1.,1.);vec2 g=vec2(p.x,p.y-HOR);
  vec3 pano=mix(vec3(.050,.045,.085),vec3(.115,.105,.18),fb(vec2(g.x*22.+g.y*8.,g.y*20.))*.8+.35*sin(atan(g.y-.05,g.x+.085)*11.)*.5+.2);vec3 cp=pano*(.62+uFl*1.9)+vec3(.55,.45,1.)*S(-.016,0.,b.z)*max(lu.z,0.)*(.12+uFl*.8);c=mix(c,cp,S(px,-px,b.z));
  float ve=n2(vec2(g.x*22.,g.y*190.))*.5+n2(vec2(g.x*9.,g.y*60.))*.5;vec3 mad=mix(vec3(.030,.021,.030),vec3(.085,.060,.075),ve)*(.70+uFl*1.8)*(.75+.5*S(-.12,.06,g.y))+vec3(.50,.40,.95)*S(-.0055,0.,b.x)*max(lu.x,0.)*(.16+uFl*.95);c=mix(c,mad,S(px,-px,b.x));
  float dob=.5+.5*sin(g.x*260.+6.*n2(g*26.));vec3 mt=mix(vec3(.13,.125,.20),vec3(.30,.29,.42),dob*.55+.45*n2(g*vec2(34.,70.)))*(.50+uFl*1.8)*(.7+.5*S(-.13,.05,g.y))+vec3(.55,.5,1.)*S(-.006,0.,b.y)*max(lu.y,0.)*(.10+uFl*.6);return mix(c,mt,S(px,-px,b.y));}
vec3 ceu(vec2 p){vec2 q=vec2(p.x*1.1,(p.y-HOR)*2.1);float a=fb(q*1.5+vec2(uT*.035,0.)),b=fb(q*3.1-vec2(uT*.05,uT*.02)+a*1.4);float nu=S(.25,.85,a*.6+b*.55);vec3 c=mix(vec3(.012,.012,.034),vec3(.075,.065,.16),nu)*(.55+.6*S(.6,-.1,p.y));
  float lz=exp(-abs(p.x-uFx)*1.6)*(.35+.65*S(-.15,.5,p.y));c+=vec3(.44,.26,1.05)*uFl*(lz*(.25+1.15*nu*nu)+.07);return c;}
/* o que está acima do chão: céu, morros, árvores secas e o berço */
vec3 acima(vec2 p){vec3 c=ceu(p);for(int i=0;i<3;i++){float k=float(i),y=HOR+.105-.040*k+.13*(fb(vec2(p.x*(1.3+k*.6)+k*5.,k))-.5);float m=S(.004,-.004,p.y-y);vec3 s=mix(vec3(.040,.036,.085),vec3(.008,.008,.020),k/2.)*(1.+uFl*3.*exp(-abs(p.x-uFx)*1.8)*(1.-k*.3));c=mix(c,s,m);c+=vec3(.10,.08,.20)*(.35+uFl)*S(.10,0.,abs(p.y-y))*.22;}
  return c;}
${CHUVA}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;p+=uOff;vec3 c;
  if(uPlano<.5){float amp=max(1.,(.62*uR.y/uR.x));p*=amp;p.y+=.03;vec2 a=vec2(0.,HOR+.02);p=a+(p-a)/(1.+uCam);
    if(p.y>HOR)c=acima(p);else{ /* chão alagado: reflexo, ondinhas e as coroas dos pingos */
      float dp=HOR-p.y,z=.115/(dp+.016);vec2 g=vec2(p.x*z,z)*7.;vec2 w=vec2(0.);float cor=0.,ds=S(0.,.40,dp);
      for(int i=0;i<5;i++){float k=float(i);vec2 q=g*(.8+k*.34)+k*7.7,id=floor(q),f=fract(q)-.5;float r=h2(id+k*3.),ti=uT*(1.+.6*r)+r*9.;float cy=floor(ti),tt=fract(ti);vec2 ce=(vec2(h2(id+cy*1.7),h2(id+cy*2.3+5.))-.5)*.5;vec2 v=f-ce;float L=length(v),R=tt*.44;float al=(1.-tt)*(1.-tt);if(h2(id+cy)<.25+.7*uChuva){float an=sin((L-R)*62.)*S(.085,0.,abs(L-R))*al;w+=v/max(L,.001)*an;cor+=S(.12,0.,tt)*S(.06,.0,length(v*vec2(1.,.35)))*1.8+S(.030,0.,abs(L-R))*al*.50+S(.022,0.,abs(L-R*.55))*al*.25;}}
      w+=(vec2(n2(g*1.3+uT*.6),n2(g*1.7-uT*.5))-.5)*.30;vec2 e=vec2(w.x*.030,w.y*.075)*(.25+ds*1.6);float yc=HOR-.115;
      vec3 re=acima(vec2(p.x+e.x,HOR+dp*1.05+abs(e.y)));if(p.y<yc+.01)re=pintaBerco(vec2(p.x+e.x*.8,2.*yc-p.y+e.y*.6),re);
      vec3 lama=mix(vec3(.010,.009,.020),vec3(.032,.028,.052),fb(g*.9+3.))*(1.+uFl*3.);float poca=S(.60,.42,fb(vec2(g.x*.22+2.,g.y*.30)));c=mix(lama+re*.22,re*mix(.80,.46,ds)*vec3(.84,.88,1.05),.35+.65*poca);c+=vec3(.42,.36,.85)*cor*(.13+uFl*.9)*exp(-ds*.5)*(.45+.55*poca);
      c*=1.-.62*S(.20,0.,length((p-vec2(0.,yc+.004))*vec2(1.,5.2)));}
    c=pintaBerco(p,c);
    c=mix(c,vec3(.05,.045,.11)*(1.+uFl*4.),.30*uChuva*S(.25,.0,abs(p.y-HOR)));
    c=c*2.1+vec3(.012,.011,.026);float ch=chuva(p*1.05,uT,uChuva);c+=vec3(.62,.60,1.)*ch*(.17+uFl*.50);
  }else{ /* fundo atrás dele: a própria chuva da arte, com nuvens e o raio iluminando */
    vec2 a=vec2(uVis.x+p.x*uVis.z,uVis.y-p.y*uVis.z),s=a/vec2(1211.,1299.);vec2 m=abs(mod(s+vec2(1.,0.),2.)-1.);m.x=s.x<0.||s.x>1.?1.-m.x*0.-abs(fract(s.x*.5)*2.-1.):s.x;float fo=S(-.05,.05,s.x)*S(1.05,.95,s.x)*S(-.02,.10,s.y);vec3 f=texture(uFundo,clamp(vec2(s.x,s.y),.004,.996)).rgb;vec3 nv=ceu(vec2(p.x,p.y*.7+.35))*1.25+vec3(.018,.016,.050);c=mix(nv,f*(.42+.5*uLuz)+nv*.5,fo*.85);c+=vec3(.40,.24,1.)*uFl*exp(-abs(p.x-uFx)*1.5)*.22;c+=vec3(.55,.55,1.)*chuva(p*1.25+4.,uT*.9,uChuva)*(.05+uFl*.34);}
  o=vec4(c,1.);}`;
  /* chuva que passa na frente dele */
  const FRENTE = LIB + `uniform vec2 uR,uOff;uniform float uT,uFl,uChuva,uLuz;out vec4 o;${CHUVA}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y+uOff;float c=chuva(p*.8,uT*1.05,uChuva*.8);float bo=dot(p*vec2(uR.y/uR.x,1.),p*vec2(uR.y/uR.x,1.));float ne=fb(vec2(p.x*1.4-uT*.10,p.y*2.+uT*.03))*S(-.12,-.55,p.y);vec3 k=vec3(.66,.64,1.)*c*(.075+uFl*.42)+vec3(.07,.055,.16)*ne*(.55+uFl*2.);o=vec4(k,clamp(S(.10,.42,bo)*.72+ne*.35,0.,1.));}`;
  /* ---- ele ---- coordenadas em pixels da arte (1211 x 1299), y para baixo, z para a frente */
  const VM = `#version 300 es
in vec3 aP;in vec2 aU;uniform mat4 uVP;uniform float uT,uK,uVento;uniform vec3 uCab;out vec2 vA,vU;
float S(float a,float b,float x){return smoothstep(a,b,x);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
vec3 corpo(vec3 p){float r=sin(uT*1.15)+.25*sin(uT*2.3+.5);p.y-=r*5.*S(1299.,820.,p.y);p.z+=r*9.*S(760.,1000.,p.y);p.x+=2.5*sin(uT*.5)*S(1299.,800.,p.y);return p;}
void main(){vec3 p=aP;vA=aP.xy;vU=aU;
  if(uK<.5){vec2 q=(p.xy-vec2(590.,380.))*vec2(1.,.92);float d=length(q),w=S(300.,560.,d)*(1.-S(470.,520.,p.x)*S(1000.,870.,p.x)*S(480.,560.,p.y));float an=atan(q.y,q.x),me=sin(an*11.),f=uT*1.9+an*3.+me*1.4,v=uVento*(.75+.25*sin(uT*2.3+an));w*=w;p.x+=(sin(f)*7.+sin(uT*3.7+me*3.)*2.4+26.*v*(.7+.3*me))*w;p.y+=(cos(uT*1.6+me*2.)*5.+4.*v*sin(uT*6.+me*5.))*w;p.z+=sin(uT*1.5+an*4.)*12.*w;
    vec3 o=vec3(680.,880.,90.);float so=S(960.,700.,p.y);p=o+rz((uCab.z+.007*sin(uT*.7))*so)*ry((uCab.y+.022*sin(uT*.47))*so)*rx((uCab.x+.010*sin(uT*1.15-.4))*so)*(p-o);p=mix(p,corpo(p),1.);}
  else p=corpo(p);
  gl_Position=uVP*vec4((p.x-640.)/500.,(600.-p.y)/500.,p.z/500.,1.);}`;
  const FM = LIB + `in vec2 vA,vU;out vec4 o;uniform sampler2D uC,uN;uniform float uT,uK,uFl,uFx,uLuz,uBoca,uChuva;uniform vec4 uCx;
/* lábio de baixo, medido na arte */
float labio(float x){return x<760.?mix(391.,370.,S(714.,764.,x)*.5+(x-714.)/46.*.5):x<815.?370.-15.*sin((x-760.)/55.*1.5708):355.+37.*pow((x-815.)/69.,2.2);}
/* gotas que escorrem na pele: descem aos trancos e deixam um fio */
vec3 escorre(vec2 a){vec3 r=vec3(0.);for(int i=0;i<7;i++){float k=float(i),x0=525.+k*56.+20.*sin(k*5.),t=uT*(.13+.05*h1(k))+h1(k+3.)*5.,j=floor(t),f=fract(t);f=S(0.,1.,f)*.6+.4*f+.03*sin(f*24.);float x=x0+26.*(h1(j+k*7.)-.5),y=mix(265.+30.*h1(k+9.),900.,f);float cx=x+3.*sin(a.y*.045+k)+2.*sin(a.y*.013+k*2.);vec2 v=vec2(a.x-cx,(a.y-y)*.62);float d=length(v),g=S(5.2,3.2,d),fio=S(1.9,.5,abs(a.x-cx))*step(a.y,y)*S(y-190.,y-10.,a.y)*(.35+.65*n2(vec2(k,a.y*.12)));r.xy+=-v/5.*g;r.z+=g*.55+g*S(2.2,.4,length(v-vec2(-1.4,-1.5)))*2.+fio*.33;}return r;}
void main(){vec2 a=vA;float dentro=0.,dente=0.;
  if(uK<.5){ /* fala: a mandíbula desce a partir da articulação perto da orelha; aparece o escuro da boca */
    float x=a.x,m=S(712.,770.,x)*S(890.,858.,x),g=uBoca*17.*m,yb=labio(x),dy=a.y-yb;if(x>690.&&x<960.&&dy>-1.&&a.y<620.){if(dy<g&&g>.4){dentro=S(-1.,1.5,dy)*S(g,g-1.5,dy);dente=S(g*.40,g*.22,dy)*S(785.,800.,x)*S(862.,848.,x);a.y=yb-.5;}else{float s=uBoca*17.*S(690.,790.,x)*S(985.,900.,x);a.y=max(yb,a.y-s*S(620.,470.,a.y));}}}
  vec3 es=vec3(0.);float pele=uK<.5?S(500.,530.,vA.x)*S(260.,300.,vA.y)*S(960.,900.,vA.x):0.;if(pele>0.&&dentro<.1){es=escorre(vA)*pele*uChuva;a+=es.xy*9.;}
  vec4 c=texture(uC,(a-uCx.xy)/uCx.zw);if(c.a<.03)discard;vec3 b=c.rgb,n=normalize(texture(uN,vU).xyz*2.-1.);b=mix(b,mix(vec3(.030,.010,.030),vec3(.50,.47,.60),dente),dentro);float mn=min(b.r,min(b.g,b.b));pele*=S(.12,.24,mn);es.z*=S(.05,.18,mn);
  vec3 L=normalize(vec3(uFx*1.6,.55,.45));float df=max(0.,dot(n,L)),lum=dot(b,vec3(.3,.5,.2));
  vec3 k=b*(uLuz*(.70+.42*dot(n,normalize(vec3(.35,.7,.6)))));vec3 rx=vec3(.62,.42,1.30);
  k+=b*rx*uFl*(.35+1.7*df)+rx*pow(df,3.)*uFl*.16*(.3+lum);
  float az=S(.12,.40,b.b-b.g);k+=b*az*(.35+.35*sin(uT*2.2+vA.y*.018-vA.x*.008))*(.5+uLuz);
  float fio=pow(1.-clamp(n.z,0.,1.),2.);k+=rx*fio*(.05+.35*uFl)*(.4+lum);
  k+=vec3(.75,.76,1.)*es.z*(.16+.35*uLuz+uFl*.9);
  float bd=S(2.,130.,vA.x)*S(1209.,1080.,vA.x)*S(0.,90.,vA.y);if(uK>.5)bd=S(2.,150.,vA.x)*S(1209.,1060.,vA.x);float al=c.a*bd;o=vec4(k*al,al);}`;
  /* ---- raios: fitas viradas para a câmera; MAX em vez de soma, para as emendas não fazerem bolinhas ---- */
  const VR = `#version 300 es
in vec3 aP;in vec2 aU;out vec2 v;uniform vec2 uE;void main(){v=aU;gl_Position=vec4(aP.xy*uE,0.,1.);}`, FR = `#version 300 es
precision highp float;in vec2 v;out vec4 o;void main(){float d=abs(v.x),c=smoothstep(.16,.05,d),g=exp(-d*d*9.)*.55+exp(-d*3.2)*.30*(1.-d);o=vec4(c,g*(1.-d),0.,1.)*v.y;}`;
  /* ---- lente molhada, brilho e explosão ---- */
  const LENTE = LIB + `uniform sampler2D uC,uB;uniform vec2 uR,uCt,uOff;uniform float uT,uGotas,uNoite,uExpl,uSai,uClarao,uPlano,uFl;out vec4 o;
vec3 paradas(vec2 u,float e,float k){vec2 g=u*e,i=floor(g),f=fract(g)-.5;float r=h2(i+k),q=h2(i+k+9.);vec2 c=(vec2(q,h1(r*77.))-.5)*.55;float vi=fract(uT*(.05+.05*q)+r*7.);float s=(.09+.19*r*r)*S(0.,.06,vi)*S(1.,.75,vi)*step(r,uGotas*.8);if(s<.01)return vec3(0.);vec2 v=(f-c)*vec2(1.,.84);v+=.030*vec2(sin(v.y*23.+r*40.),sin(v.x*19.+q*40.));float d=length(v)/s;float m=S(1.,.86,d);return vec3(v/s*m,m);}
vec3 correm(vec2 u,float e,float k){vec2 g=vec2(u.x*e,u.y*e*.22);float c=floor(g.x),r=h1(c+k*13.);g.y+=uT*(.07+.07*r)+r*9.;float l=floor(g.y);vec2 f=vec2(fract(g.x)-.5,fract(g.y));float q=h2(vec2(c,l+k));if(q>uGotas*.62)return vec3(0.);float tt=fract(uT*(.10+.08*r)+q*5.),y=.92-.80*(S(.0,1.,tt)*.75+.25*tt+.030*sin(tt*31.));float bx=(q-.5)*.45+.05*sin(f.y*21.+q*40.)+.03*sin(f.y*47.);vec2 v=vec2(f.x-bx,(f.y-y)/.22);v.y*=v.y>0.?.62:1.;float s=.085+.05*r,d=length(v)/s,m=S(1.,.86,d);vec3 a=vec3(v/s*m,m);
  float ra=step(y,f.y)*S(y+.62,y+.02,f.y);float dx=(f.x-bx)/(s*.62);float tr=S(1.,.5,abs(dx))*ra;vec2 b=vec2(f.x-bx,(fract(f.y*15.+q*3.)-.5)/15./.22);float sb=s*.42*h2(vec2(floor(f.y*15.+q*3.),c)),mb=S(1.,.8,length(b)/max(sb,.001))*ra;a+=vec3(b/max(sb,.001)*mb,mb)*(1.-m);a.xy+=vec2(dx,0.)*tr*.16*(1.-m);return a;}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y,uv=gl_FragCoord.xy/uR;vec3 g=vec3(0.);if(uGotas>.01){g=correm(p+3.,5.,1.)+correm(p*1.0+7.7,8.5,2.)*.9;vec3 q=paradas(p+2.,13.,1.),q2=paradas(p+5.,25.,4.);g+=q*(1.-min(1.,g.z))+q2*(1.-min(1.,g.z+q.z))*.8;}
  float m=clamp(g.z,0.,1.);vec2 of=-g.xy*(.055+.05*m)*vec2(uR.y/uR.x,1.);
  float R=0.;vec2 dv=(gl_FragCoord.xy-uCt)/uR.y;float r=length(dv);if(uExpl>0.){R=uExpl*1.5;float a=S(.16,0.,abs(r-R))*(1.-S(.55,1.,uExpl));of+=dv/max(r,.001)*a*.05;}
  vec2 s=clamp(uv+of,.002,.998);vec3 c;c.r=texture(uC,s+vec2(.0009,0.)).r;c.g=texture(uC,s).g;c.b=texture(uC,s-vec2(.0009,0.)).b;
  vec4 b=texture(uB,s);float g1=textureLod(uB,s,2.).y,g2=textureLod(uB,s,4.).y,g3=textureLod(uB,s,5.5).y;vec3 rx=vec3(.50,.20,1.);
  if(uPlano<.5){vec2 h=vec2(0.,-.10);float ho=.5+(-.215-0.03);if(s.y<ho){float w=n2(vec2(s.x*60.,s.y*220.-uT*3.))-.5;vec2 e=vec2(s.x+w*.02,2.*ho-s.y+w*.03);vec4 q=texture(uB,e);c+=(rx*(q.y*.9+textureLod(uB,e,3.).y*.6)+vec3(.8,.7,1.)*q.x*.5)*.5*S(0.,.10,s.y+.10);}}
  c+=rx*(b.y*1.25+g1*.75+g2*.8+g3*.9)+vec3(1.,.93,1.)*b.x*1.25;
  /* cada gota: miolo com a cena de cabeça para baixo, borda escura e o ponto de luz no alto */
  if(m>0.){float bo=S(.55,1.,length(g.xy));c*=1.-.45*bo*m;c+=vec3(.70,.70,1.)*S(.34,.10,length(g.xy-vec2(-.34,.42)))*m*(.20+uFl*.8)+vec3(.35,.28,.8)*S(.5,.9,-g.y)*m*(.05+uFl*.25);}
  c*=1.-.34*dot(p*vec2(min(1.,uR.y/uR.x*1.6),1.),p*vec2(min(1.,uR.y/uR.x*1.6),1.))*1.6;
  if(uExpl>0.){float a=(1.-uExpl);c+=vec3(.75,.55,1.4)*(S(.10,0.,abs(r-R))*a*1.3+exp(-r*(3.+uExpl*8.))*a*2.2);}
  c+=vec3(.92,.80,1.25)*uClarao;c=c/(1.+c*.18)*1.10;c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012;
  float al=uNoite;if(uSai>0.){float x=r-uSai*2.1+.35*(fb(p*4.+3.)-.5);float ab=S(.02,-.16,x);al*=1.-ab;c+=vec3(.55,.30,1.2)*ab*(1.-ab)*3.;}
  o=vec4(clamp(c,0.,1.)*al,al);}`;
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }), mult = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const alvo = (w, h, prof, mip) => { const f = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let d = null; if (prof) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { f, t, d, w, h }; }, solta = a => { if (!a) return; gl.deleteFramebuffer(a.f); gl.deleteTexture(a.t); if (a.d) gl.deleteRenderbuffer(a.d); };
  let baixando; const baixa = () => window.MODELO_VAELTHAR ? Promise.resolve() : baixando ||= App.script('js/vaelthar-malha.js').catch(e => { baixando = null; throw e; });
  const monta = async () => {
    await baixa(); gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw Error('sem webgl2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('vaelthar', gl.getShaderInfoLog(x)); return x; };
    for (const [n, a, b] of [['cena', VQ, CENA], ['frente', VQ, FRENTE], ['ele', VM, FM], ['raio', VR, FR], ['lente', VQ, LENTE]]) { const p = P[n] = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aU'); gl.linkProgram(p); U[n] = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const q = gl.getActiveUniform(p, i).name; U[n][q] = gl.getUniformLocation(p, q); } }
    tri = gl.createVertexArray(); gl.bindVertexArray(tri); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    fita = { v: gl.createVertexArray(), b: gl.createBuffer(), a: new Float32Array(5 * 6 * 5200) }; gl.bindVertexArray(fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, fita.b); gl.bufferData(gl.ARRAY_BUFFER, fita.a.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    const textura = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    const M = window.MODELO_VAELTHAR, D = 4; fundo = textura(await img(M.fundo)); pecas = [];
    for (const [k, m] of M.pecas.entries()) {
      const [cor, rel] = await Promise.all([img(m.cor), img(m.rel)]), w = rel.width, h = rel.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(rel, 0, 0); const d = g.getImageData(0, 0, w, h).data, z = new Float32Array(w * h), N = new Uint8Array(w * h * 4), V = new Float32Array(w * h * 5), I = [];
      for (let i = 0; i < w * h; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 100 - 150;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = z[i - (x > 0)], r = z[i + (x < w - 1)], c = z[y ? i - w : i], b = z[y < h - 1 ? i + w : i], nx = -(r - e) / 11, ny = (b - c) / 11, l = Math.hypot(nx, ny, 1); N.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4); V.set([m.x + (x + .5) * D, m.y + (y + .5) * D, z[i], (x + .5) / w, (y + .5) / h], i * 5); if (x < w - 1 && y < h - 1 && (d[i * 4 + 2] | d[i * 4 + 6] | d[(i + w) * 4 + 2] | d[(i + w) * 4 + 6]) > 3) I.push(i, i + w, i + 1, i + 1, i + w, i + w + 1); }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
      pecas.push({ va, n: I.length, cor: textura(cor), nor: textura(N, w, h), cx: [m.x, m.y, w * D, h * D], k });
    }
  };
  const prepara = () => cargando ||= monta().then(() => true, e => { console.error('Vaelthar 3D indisponível', e); cargando = null; return false; });
  /* ---- raio em 3D: quebra a linha ao meio várias vezes, sempre empurrando para um lado qualquer do espaço, e solta galhos ---- */
  const galho = (a, b, larg, forca, nivel, sai, ini = 0, fim = 1) => {
    let p = [a, b]; const comp = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let des = comp * .17; const N = nivel > 1 ? 5 : 6; for (let i = 0; i < N; i++) { const q = [p[0]]; for (let j = 1; j < p.length; j++) { const c = p[j - 1], d = p[j]; q.push([(c[0] + d[0]) / 2 + sorte(-des, des), (c[1] + d[1]) / 2 + sorte(-des, des) * .5, (c[2] + d[2]) / 2 + sorte(-des, des)], d); } p = q; des *= .53; }
    const n = p.length - 1; for (let j = 0; j < n; j++) { const t = ini + (fim - ini) * j / n; sai.push({ a: p[j], b: p[j + 1], l: larg * (1 - .55 * j / n * (nivel ? 1.5 : .5)), f: forca * (1 - .75 * j / n * (nivel ? 1 : 0)), t }); if (nivel < 3 && Math.random() < (nivel ? .035 : .085) && j > n * .06 && j < n * .92) { const d = p[j], r = comp * sorte(.16, .42) * (nivel ? .7 : 1), dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map(v => v / comp); galho(d, [d[0] + (dir[0] * .6 + sorte(-1, 1) * .85) * r, d[1] + (dir[1] * .7 + sorte(-.35, .35)) * r, d[2] + (dir[2] * .6 + sorte(-1, 1) * .85) * r], larg * .55, forca * .62, nivel + 1, sai, t, Math.min(1, t + .4)); } }
  };
  const raio = (a, b, op = {}) => { const s = []; galho(a, b, op.larg || .05, 1, op.nivel || 0, s); raios.push({ s, t: 0, vida: op.vida || .75, forca: op.forca ?? 1, x: (a[0] * .35 + b[0] * .65) / Math.max(3, b[2] || 3) * 1.1, cl: op.cl ?? 1, corre: op.corre ?? .07 }); };
  const cai = (x, z, op) => raio([x + sorte(-1.4, 1.4), 7.6, z + sorte(-1.2, 1.2)], [x, op?.chao ?? -1.25, z], op);
  const fitas = (E, cam) => {
    let n = 0; const A = fita.a, max = A.length / 30, F = 1.25; const poe = (x, y, s, f) => { A[n++] = x; A[n++] = y; A[n++] = 0; A[n++] = s; A[n++] = f; }; const pr = p => { const c = Math.cos(cam.a), s = Math.sin(cam.a), x = p[0] * c - p[2] * s * .15 - cam.x, z = Math.max(.35, p[2] * c + p[0] * s * .15 + cam.z); return [x / z * F, (p[1] - cam.y) / z * F + cam.h, z]; };
    for (const r of raios) { const k = r.t / r.vida, br = r.forca * (k < .12 ? 1 : k < .30 ? .55 : k < .42 ? .95 : Math.max(0, 1 - (k - .42) / .58) ** 1.6), ate = r.t / r.corre; if (br < .01) continue; for (const q of r.s) { if (q.t > ate || n / 30 >= max - 1) continue; const a = pr(q.a), b = pr(q.b), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-5, wa = q.l * 5.2 / a[2], wb = q.l * 5.2 / b[2], nx = -dy / l, ny = dx / l, ex = dx / l * wa * .10, ey = dy / l * wa * .10, f = q.f * br * Math.min(1, 7 / a[2] + .25); const v = [[a[0] - ex + nx * wa, a[1] - ey + ny * wa, 1], [a[0] - ex - nx * wa, a[1] - ey - ny * wa, -1], [b[0] + ex + nx * wb, b[1] + ey + ny * wb, 1], [b[0] + ex - nx * wb, b[1] + ey - ny * wb, -1]]; for (const i of [0, 1, 2, 2, 1, 3]) poe(v[i][0], v[i][1], v[i][2], f); } }
    return n / 5;
  };
  const uso = (n, o) => { gl.useProgram(P[n]); for (const k in o) { const l = U[n][k]; if (!l) continue; const v = o[k]; Array.isArray(v) ? v.length === 16 ? gl.uniformMatrix4fv(l, false, v) : gl['uniform' + v.length + 'fv'](l, v) : gl.uniform1f(l, v); } };
  const desenha = (dt, agora) => {
    if (!ativo) return; const T = agora - t0, W = fc.w, H = fc.h, A = W / H;
    for (const r of raios) r.t += dt; raios = raios.filter(r => r.t < r.vida); let al = 0, ax = fx; for (const r of raios) { const k = r.t / r.vida, b = r.cl * r.forca * (k < .12 ? 1 : k < .30 ? .6 : k < .42 ? .85 : Math.max(0, 1 - (k - .42) / .58) ** 1.6); if (b > al) { al = b; ax = r.x; } } /* o clarão sobe rápido mas desce macio: nunca pisca */ flash += (Math.min(1, al) - flash) * Math.min(1, dt * (al > flash ? 30 : 5)); fx = ax;
    const pt = App.abertura?.pt || { x: 0, y: 0 }; olhar.x += (pt.x - olhar.x) * Math.min(1, dt * 3); olhar.y += (pt.y - olhar.y) * Math.min(1, dt * 3);
    const tr = est.treme * .0032, off = [sorte(-tr, tr), sorte(-tr, tr)], cam = est.plano < .5 ? { x: olhar.x * .10, y: 0, z: 0 - est.cam * 1.2, a: olhar.x * .10 + Math.sin(T * .23) * .05, h: .05 } : { x: olhar.x * .2, y: .6, z: 0, a: olhar.x * .25 + Math.sin(T * .3) * .09, h: .10 };
    const alt = A > 1 ? 1010 - 210 * est.perto : Math.min(1500, 830 / A) * (1 - .18 * est.perto), cy = A > 1 ? 500 - 60 * est.perto : 575 - 60 * est.perto, cx = A > 1 ? 610 + 60 * est.perto : 650 + 40 * est.perto, vis = [cx + olhar.x * 14, cy, alt, 0];
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fc.f); gl.viewport(0, 0, W, H); gl.bindVertexArray(tri); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fundo);
    uso('cena', { uR: [W, H], uOff: off, uT: T, uFl: flash, uFx: fx, uChuva: est.chuva, uCam: est.cam, uBal: est.balanco, uPlano: est.plano, uLuz: est.luz, uVis: vis }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (est.plano > .5) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const D = 6.2, f = 2 * D / (alt / 500), n = .5, z = 30, ry = olhar.x * .10 + Math.sin(T * .31) * .035 + est.cab * .4, rx = -olhar.y * .06, cyA = Math.cos(ry), sy = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx), R = [cyA, sX * sy, -cX * sy, 0, 0, cX, sX, 0, sy, -sX * cyA, cX * cyA, 0, 0, 0, 0, 1], Tm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, (640 - cx) / 500 + off[0] * 2, (cy - 600) / 500 + off[1] * 2, -D, 1], Pj = [f / A, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], VP = mult(Pj, mult(Tm, R));
      uso('ele', { uVP: VP, uT: T, uVento: est.vento, uCab: [est.cabX, est.cab + olhar.x * .05, 0], uFl: flash, uFx: fx, uLuz: est.luz, uBoca: est.boca, uChuva: est.chuva });
      gl.uniform1i(U.ele.uC, 0); gl.uniform1i(U.ele.uN, 1); for (const p of pecas) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(p.va); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.cor); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.nor); gl.uniform4fv(U.ele.uCx, p.cx); gl.uniform1f(U.ele.uK, p.k); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(tri); uso('frente', { uR: [W, H], uOff: off, uT: T, uFl: flash, uChuva: est.chuva, uLuz: est.luz }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fr.f); gl.viewport(0, 0, fr.w, fr.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (raios.length) { const q = fitas(est, cam); gl.bindVertexArray(fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, fita.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fita.a.subarray(0, q * 5)); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); uso('raio', { uE: [2 / A, 2] }); gl.drawArrays(gl.TRIANGLES, 0, q); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fr.t); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fc.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.bindVertexArray(tri); uso('lente', { uR: [tela.width, tela.height], uCt: [est.x * u, tela.height - est.y * u], uOff: off, uT: T, uGotas: est.gotas, uNoite: est.noite, uExpl: est.expl, uSai: est.sai, uClarao: est.clarao, uPlano: est.plano, uFl: flash }); gl.uniform1i(U.lente.uC, 0); gl.uniform1i(U.lente.uB, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    est, prepara, baixa, cai, raio,
    /* explosão: raios saindo do meio da carta para todos os lados, inclusive na direção de quem olha */
    estoura(n = 11) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + sorte(-.2, .2), r = sorte(3.5, 6), z = 4.5, d = sorte(-3.2, 2.5); raio([0, .6, z], [Math.cos(a) * r, .6 + Math.sin(a) * r * .8, z + d], { larg: sorte(.05, .085), vida: sorte(.8, 1.15), nivel: 1, cl: i ? 0 : 1, corre: .10 }); } },
    async abre(x, y) { const ok = await prepara(); Object.assign(est, ZERO, { x, y }); if (!ok) return false; const m = App.movel, esc = Math.min(m ? 1 : devicePixelRatio || 1, (m ? 900 : 1500) / Math.max(innerWidth, innerHeight)); u = esc; tela.width = Math.round(innerWidth * esc); tela.height = Math.round(innerHeight * esc); solta(fc); solta(fr); const e = m ? .72 : .85; fc = alvo(Math.round(tela.width * e), Math.round(tela.height * e), true); fr = alvo(Math.round(tela.width * .6), Math.round(tela.height * .6), false, true); raios = []; flash = 0; t0 = App.agora; ativo = true; App.quadros.add(desenha); desenha(0, App.agora); return true; },
    fecha() { ativo = false; App.quadros.delete(desenha); if (gl) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  };
});
/* ---- a revelação ---- */
{
  const { sorte } = App, TAU = Math.PI * 2, roxo = '#8f5bff', claro = '#e6dcff', base = App.efeitos.de({ efeito: 'exclusiva' }), espera = (c, dt, ch, cada) => { c[ch] = (c[ch] || 0) + dt; let n = 0; while (c[ch] > cada) { c[ch] -= cada; n++; } return n; };
  const FALAS = {
    1: ['vaelthar-voz-1', '神よ…なぜ…なのです…！', 'Deus... por quê...?! Por que o levaram de mim...?', '5499857444310000000000000000000001596795153000000000029312774058312321'],
    2: ['vaelthar-voz-2', '神よ…どうかお守りください！', 'Deus... eu imploro... proteja o meu filho!', '4479554332210000000000000000000655794038677569749854026893198621'],
    3: ['vaelthar-voz-3', 'もうしわけ…ありません…', 'Me perdoe... meu filho...', '6973655596546304310000000000000992267458823566332'],
    4: ['vaelthar-grito', 'ぐ…ぐあああ…！', '', '67124210111000000000079548942000008967777686652100039732453023321']
  };
  App.efeitos.registrar('vaelthar-tempestade', {
    prepara: () => App.vaelthar.prepara(), sons: ['vaelthar-chuva', 'vaelthar-bebe', 'vaelthar-voz-1', 'vaelthar-voz-2', 'vaelthar-voz-3', 'vaelthar-grito', 'vaelthar-raio', 'vaelthar-explode'],
    aura: `float ra=pow(N(dir*15.+t*.25)*N(dir*35.-t*.2)*2.5,2.5);float pu=.82+.18*sin(t*1.7);float n=fbm(vec2(q.x*2.+t*.15,q.y*1.4-t*.8)*1.8);
      return vec3(.36,.16,1.)*(exp(-d*(3.2-2.6*n))*.95*pu+ra*exp(-d*.7)*.75)+vec3(.86,.80,1.)*(exp(-d*13.)*.75*pu+ra*exp(-d*2.2)*.5);`,
    forca: 1.15, escuro: .90, brilho: 3.2, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const V = App.vaelthar, S = V.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, M = App.mistura, E = App.E, D = Math.hypot(innerWidth, innerHeight), dorme = App.esperar, calmo = k => k * k * (3 - 2 * k), k = api.carta, leg = App.$('#nero-fala');
      const diz = (ja, pt) => { App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('chuvosa', 'sobe'); }, cala = () => leg.classList.remove('sobe');
      const fala = async (n, extra) => { const [s, ja, pt, b] = FALAS[n]; App.fx(s, 1); if (pt) diz(ja, pt); let v = 0; await App.animar(b.length / 25, (e, q) => { const i = q * (b.length - 1), j = i | 0; v += (M(+b[j], +(b[j + 1] || 0), i - j) / 9 - v) * .45; S.boca = v * .95; extra?.(q, v); }, E.linear); App.animar(.15, e => { S.boca = v * (1 - e); }); cala(); };
      const troveja = (x, z, op = {}, vol = .8) => { V.cai(x, z, op); App.fx('vaelthar-raio', vol, sorte(.86, 1.14)); App.animar(.5, e => { S.treme = 5 * vol * (1 - e); }); };
      const ok = await V.abre(R.x, R.y); P.limpa(); som?.abaixa(.05, 1.4); F.aura = c.indice; F.tom = [.36, .20, 1]; F.tinge = .95; const e0 = F.escuro, f0 = F.forca;
      if (!ok) { api.mostraFrente(); som?.abaixa(1, .8); App.fx('vaelthar-explode', 1); App.clarao([.8, .6, 1.3], .9); F.forca = 1.2; F.escuro = .9; return; }
      /* 1. a noite fecha, a chuva começa mansa e o berço vazio ainda balança; o choro vai ficando longe */
      App.fx('vaelthar-chuva', 1); S.balanco = 1; App.animar(9, (e, q) => { S.balanco = Math.exp(-q * 2.4); S.cam = .34 * calmo(q); }, E.linear); App.animar(6, e => { S.chuva = .35 + .45 * e; S.gotas = .75 * e; }, E.linear);
      await App.animar(1.7, e => { S.noite = e; F.escuro = M(e0, 1, e); F.forca = f0 * (1 - e); k.s.alfa = 1 - e; k.s.esc = 1 - .12 * e; k.pinta(); }, calmo); S.noite = 1; el.visibility = 'hidden'; k.s.alfa = 1; k.s.esc = 1; api.mostraFrente(); F.forca = 0; F.escuro = 1;
      App.fx('vaelthar-bebe', 1); diz('……', '(o choro de um bebê, cada vez mais longe...)'); await dorme(2.5); troveja(-2.6, 9, { larg: .045, forca: .8 }, .45); await dorme(1.0); cala(); await dorme(1.5);
      /* 2. o clarão troca a cena: ele, de rosto para o céu, na chuva */
      troveja(.4, 6.5, { larg: .07 }, .9); await dorme(.09); await App.animar(.10, e => { S.clarao = .55 * e; }, E.linear); S.plano = 1; S.luz = .30; S.cabX = .05; App.animar(1.1, e => { S.clarao = .55 * (1 - e); }, E.sai); App.animar(3.2, e => { S.luz = .30 + .50 * e; S.chuva = .8 + .2 * e; S.cabX = .05 * (1 - e); }, calmo); App.animar(12.5, e => { S.perto = e; }, calmo); await dorme(.75);
      await fala(1); await dorme(.35); troveja(-2.4, 7, { chao: -2.5, larg: .05 }, .5); await dorme(.35);
      await fala(2, (q, v) => { S.cab = .035 * Math.sin(q * 3.1); }); await dorme(.2); troveja(2.6, 6, { chao: -2.5, larg: .065 }, .75); await dorme(.55);
      await fala(3, q => { S.cabX = -.05 * Math.sin(q * 3.1); }); await dorme(.15);
      /* 3. o grito: os raios caem um atrás do outro em volta dele */
      const onde = [[-2.2, 5.5], [2.4, 7], [-1.1, 8], [1.5, 5], [-2.9, 6.5], [.5, 9], [2.9, 5.2]]; let n = 0; S.vento = .3; await fala(4, (q, v) => { S.vento = .3 + 1.3 * q; S.treme = 1.5 + 6 * q; S.luz = .8 + .25 * q; S.cabX = .06 * q; S.perto = 1 + .25 * q; if (q > n * .135 && n < onde.length) { const [x, z] = onde[n]; V.cai(x, z, { chao: -2.6, larg: .045 + .008 * n, vida: .8, cl: n % 2 ? .35 : .85 }); if (n % 2 === 0) App.fx('vaelthar-raio', .45 + .07 * n, sorte(.85, 1.2)); n++; } });
      /* 4. explode: raios saem do meio para todos os lados e a carta aparece */
      App.fx('vaelthar-explode', 1); V.estoura(); som?.abaixa(1, 1.2); App.tremer(36, 1.4); S.treme = 14; leg.classList.remove('chuvosa');
      await App.animar(.14, e => { S.clarao = .95 * e; S.gotas = .75 * (1 - e); }, E.linear); el.visibility = ''; App.animar(1.0, e => { S.clarao = .95 * (1 - e) ** 2; S.treme = 14 * (1 - e); }, E.sai); App.animar(1.5, (e, q) => { S.expl = Math.max(.001, q); }, E.linear); dorme(.35).then(() => App.animar(2, (e, q) => { S.sai = Math.max(.001, q); }, E.linear)).then(() => V.fecha());
      P.anel({ x: R.x, y: R.y, ate: D * .7, vida: 1.2, cor: roxo, larg: 60 * u }); P.anel({ x: R.x, y: R.y, ate: D * .46, vida: 1.5, cor: claro, larg: 10 * u, t: -.12 });
      P.solta(210, i => { const a = sorte(TAU), v = sorte(180, 1350) * u; return { x: R.x + Math.cos(a) * 24, y: R.y + Math.sin(a) * 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * u, ar: 1.5, g: i % 3 ? 620 * u : 60 * u, vida: sorte(.9, 2.4), tam: i % 3 ? sorte(1.6, 4.5) * u : sorte(6, 15) * u, tipo: ['caco', 'ponto', 'faisca'][i % 3], ...(i % 3 === 2 ? { tam: 2 * u } : {}), gr: sorte(-7, 7), cor: i % 4 === 0 ? '#ffffff' : i % 2 ? roxo : claro }; });
      App.animar(1.9, (e, q) => { const x = Math.max(0, (q - .15) / .85); F.forca = 1.15 * Math.min(1, x * 2.5) + .7 * Math.sin(Math.PI * x); F.escuro = 1 - .10 * e; });
      await App.animar(1.7, e => { k.s.esc = M(.35, 1, e); k.pinta(); el.setProperty('--rz', M(-7, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg');
    },
    /* a chuva continua caindo em volta da carta, respinga na borda de cima e, às vezes, um raio corre pela moldura */
    continuo(c, dt) {
      const R = c.ret; for (let n = espera(c, dt, 'a', .016); n--;) c.P.solta(1, () => { const v = sorte(1050, 1500) * c.u; return { x: R.x + sorte(-1, 1) * (R.l + 420 * c.u), y: R.y - R.a - sorte(120, 320) * c.u, vx: -v * .10, vy: v, vida: sorte(.75, 1.15), tam: sorte(.8, 1.6) * c.u, tipo: 'faisca', cor: Math.random() < .3 ? '#cfc6ff' : '#7d72c8', alfa: .42 }; });
      for (let n = espera(c, dt, 'b', .05); n--;) c.P.solta(2, () => ({ x: R.x + sorte(-1, 1) * R.l, y: R.y - R.a - 2, vx: sorte(-70, 70) * c.u, vy: -sorte(40, 150) * c.u, g: 620 * c.u, vida: sorte(.25, .5), tam: sorte(1.2, 2.6) * c.u, cor: claro, alfa: .8 }));
      for (let n = espera(c, dt, 'k', 1.5); n--;) { const s = Math.random(), l = sorte(.10, .22); for (let q = 0; q < 2; q++) c.P.raio({ pts: Array.from({ length: 13 }, (_, i) => c.P.contorno(R, s + l * i / 12, sorte(-3, 15) * c.u)), cor: q ? '#ffffff' : roxo, larg: (q ? 1 : 2.4) * c.u, vida: .22 }); }
      for (let n = espera(c, dt, 's', .8); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(20, 54) * c.u, vida: .7, cor: claro }; });
    }
  });
}
