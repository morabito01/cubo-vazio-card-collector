/* Barak, o orc sábio: o vento traz pétalas de cerejeira, dois machados acertam a tela e racham o vidro, ele aparece em 3D,
   fala com calma e dá um soco na tela, que explode na carta.
   Duas telas: #barak (ele e o bosque, atrás do vidro) e #barak-frente (pétalas e machados, na frente do vidro). */
App.barak = App.efeito3d('barak', ['barak', 'barak-frente'], () => {
  const { $, sorte } = App, tela = $('#barak'), frente = $('#barak-frente'), est = {}, ZERO = { noite: 0, luz: .5, boca: 0, cab: 0, cabX: 0, perto: 0, fogo: .6, recua: 0, soco: 0, clarao: 0, treme: 0, pisca: 0, olho: .4, vento: 0, qtd: 0 }; Object.assign(est, ZERO);
  /* machados: g = quanto falta do golpe (1 erguido, 0 cravado), v = tremida depois da batida, cai = soltando */
  const machados = [-1, 1].map(lado => ({ lado, on: false, g: 1, v: 0, cai: 0, calor: 0, hist: [] }));
  let gl = null, g2 = null, P = {}, U = {}, pecas = [], fundo, tri, folha, quad, fc, ativo = false, t0 = 0, cargando = null, venta = 0, fogo = 0; const olhar = { x: 0, y: 0 };
  const LIB = `#version 300 es
precision highp float;precision highp int;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float S(float a,float b,float x){return smoothstep(a,b,x);}
`;
  const VQ = `#version 300 es
in vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}`;
  /* bosque ao entardecer: troncos na névoa, copas de cerejeira, raios de sol, e a aura dourada dele por cima do fundo da arte */
  const CENA = LIB + `uniform vec2 uR,uOff;uniform float uT,uFogo,uLuz,uW;uniform sampler2D uFundo;uniform vec4 uVis;out vec4 o;
float fio(vec2 p,float e){vec2 w=vec2(fb(p*1.3+vec2(0.,-uT*.55)),fb(p*1.3+vec2(5.2,-uT*.45)))-.5;float a=fb(p*2.1+w*2.6+vec2(0.,-uT*.8));return pow(max(0.,1.-abs(2.*a-1.)*1.25),e);}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y+uOff;vec2 a=vec2(uVis.x+p.x*uVis.z,uVis.y-p.y*uVis.z),s=a/1254.,q=(a-vec2(626.,330.))/500.;q.y=-q.y;
  float lz=exp(-dot(q,q)*.55);vec3 c=mix(vec3(.030,.014,.012),vec3(.34,.15,.055),lz*.9+.25*S(-.6,1.,q.y));
  for(int i=0;i<3;i++){float k=float(i),x=q.x*(1.7-.35*k)+k*3.1+uW*.0,id=floor(x),r=h1(id+k*9.),f=abs(fract(x)-.5+(r-.5)*.5+.05*sin(q.y*2.+r*9.))*1.0;float tr=S(.11+.06*r,.05+.05*r,f);c=mix(c,mix(vec3(.21,.095,.045),vec3(.030,.014,.013),k*.5)*(.6+.7*fb(vec2(x*9.,q.y*3.+k))),tr*(.55+.2*k));c=mix(c,vec3(.42,.20,.08),.16*fb(vec2(q.x*1.5+uT*.05+k,q.y*2.-k)));}
  float co=fb(q*vec2(2.,2.6)+vec2(uW*.02,0.))+.35*fb(q*9.+vec2(.1*sin(uT*.9),uT*.05));float cp=S(.62,.92,co+.42*S(.25,1.25,q.y+.30*abs(q.x)));c=mix(c,mix(vec3(.34,.09,.13),vec3(1.,.55,.60),S(.5,1.,fb(q*13.+uT*.04)))*(.35+.75*lz),cp*.85);
  vec2 sol=q-vec2(1.25,1.35);float an=atan(sol.y,sol.x);float ra=pow(n2(vec2(an*11.,uT*.13))*n2(vec2(an*23.+4.,-uT*.10)),1.3);c+=vec3(1.,.66,.32)*ra*.95*exp(-length(sol)*.75);
  float dentro=S(.02,.16,s.x)*S(.98,.84,s.x)*S(.44,.24,s.y)*S(-.01,.07,s.y);c=mix(c,texture(uFundo,clamp(s,.004,.996)).rgb*(.55+.45*uLuz),dentro*.85);
  float aro=exp(-pow(length(q*vec2(.86,1.)-vec2(0.,-.10))-.66,2.)*5.),f1=fio(q*1.5,9.),f2=fio(q*2.4+9.,20.);c+=uFogo*aro*(vec3(1.,.40,.05)*f1*.42+vec3(1.,.74,.26)*f2*1.15)*(.8+.2*sin(uT*7.)*sin(uT*4.3));c+=vec3(1.,.50,.12)*uFogo*aro*.05;
  c*=.50+.80*uLuz;o=vec4(c,1.);}`;
  /* ---- ele ---- em pixels da arte (1254 x 1254), y para baixo, z para a frente. 0 corpo, 1 cabeça, 2 braço do soco */
  const VM = `#version 300 es
in vec3 aP;in vec2 aU;uniform mat4 uVP;uniform float uT,uK,uRecua,uSoco;uniform vec3 uCab;uniform vec2 uAlvo;out vec2 vA,vU;out float vS;
float S(float a,float b,float x){return smoothstep(a,b,x);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float resp(){return sin(uT*1.05)+.18*sin(uT*2.1);}
vec3 corpo(vec3 p){float r=resp(),l=sign(p.x-626.);p.y-=r*6.*S(1000.,560.,p.y);p.x+=l*r*2.5*S(120.,420.,abs(p.x-626.));p.z+=r*12.*exp(-pow(length((p.xy-vec2(626.,720.))/vec2(420.,260.)),2.));
  vec3 o=vec3(626.,1000.,0.);p=o+ry(-.20*uRecua+.26*uSoco)*rx(.04*uRecua-.10*uSoco)*(p-o);return p;}
void main(){vec3 p=aP;vA=aP.xy;vU=aU;vS=0.;
  if(uK<.5)p=corpo(p);
  else if(uK<1.5){float ore=S(170.,330.,abs(p.x-626.))*S(420.,360.,p.y);p.y+=ore*sin(uT*2.2+p.x*.004)*3.;p.z+=ore*sin(uT*1.7)*6.;float ba=S(440.,600.,p.y);p.x+=ba*sin(uT*1.6+p.y*.012)*7.;p.z+=ba*cos(uT*1.3)*8.;
    vec3 o=vec3(636.,470.,20.);p=o+rz(uCab.z+.006*sin(uT*.7))*ry(uCab.y+.02*sin(uT*.43))*rx(uCab.x+.010*sin(uT*1.05-.5))*(p-o);p+=corpo(vec3(636.,500.,20.))-vec3(636.,500.,20.);}
  else{float w=S(70.,640.,p.x);vS=w;p=corpo(p);p+=vec3(-70.,70.,-190.)*uRecua*w;float k=uSoco*pow(w,1.25);vec2 m=vec2(748.,800.);p.xy=mix(p.xy,uAlvo+(p.xy-m)*mix(1.,.92,w),k);p.z+=1420.*uSoco*pow(w,2.);}
  gl_Position=uVP*vec4((p.x-626.)/500.,(520.-p.y)/500.,p.z/500.,1.);}`;
  const FM = LIB + `in vec2 vA,vU;in float vS;out vec4 o;uniform sampler2D uC,uN;uniform float uT,uK,uLuz,uBoca,uFogo,uOlho,uPisca,uRecua,uSoco;uniform vec4 uCx;
float labio(float x){float d=(x-643.)/88.;return 296.5+10.*d*d;}
void main(){vec2 a=vA;float dentro=0.,dente=0.,cab=step(.5,uK)*step(uK,1.5);
  if(cab>.5){float x=a.x,m=S(566.,606.,x)*S(722.,682.,x),g=uBoca*17.*m,yb=labio(x),dy=a.y-yb;if(x>520.&&x<766.&&dy>-1.&&a.y<470.){if(dy<g&&g>.4){dentro=S(-.8,1.2,dy)*S(g,g-1.4,dy);dente=S(g*.40,g*.24,dy)*S(576.,592.,x)*S(712.,696.,x);a.y=yb-.5;}else{float s=uBoca*17.*S(520.,606.,x)*S(766.,682.,x);a.y=max(yb,a.y-s*S(470.,350.,a.y));}}}
  vec4 c=texture(uC,(a-uCx.xy)/uCx.zw);if(c.a<.03)discard;vec3 b=c.rgb,n=normalize(texture(uN,vU).xyz*2.-1.);b=mix(b,mix(vec3(.15,.03,.02),vec3(.93,.87,.74),dente),dentro);
  if(cab>.5&&uPisca>0.)for(int i=0;i<2;i++){vec2 e=i==0?vec2(571.,212.):vec2(714.,214.);vec2 q=(vA-e)/vec2(i==0?44.:42.,15.);float in_=S(1.05,.9,length(q*vec2(1.,1.)));float lid=mix(-1.1,1.1,uPisca);vec3 pe=i==0?vec3(.66,.50,.24):mix(vec3(.66,.50,.24),vec3(.55,.06,.05),S(700.,730.,vA.x));float f=in_*S(lid+.06,lid-.06,q.y);b=mix(b,pe*(.80+.16*q.y),f);b=mix(b,vec3(.07,.03,.02),in_*S(.22,.05,abs(q.y-lid))*step(-1.,lid));}
  float tr=.5+.5*sin(uT*6.1)*sin(uT*3.7),lum=dot(b,vec3(.3,.5,.2));vec3 ouro=vec3(1.25,.70,.22);
  vec3 k=b*uLuz*(.58+.42*dot(n,normalize(vec3(.35,.65,.65))));k+=b*ouro*uFogo*(.03+.05*tr)*(1.-n.z*.5);k+=ouro*pow(1.-clamp(n.z,0.,1.),2.2)*uFogo*(.05+.05*tr)*(.35+lum);
  /* brasas vivas nas rachaduras da armadura */
  float br=S(.22,.55,b.r-b.b)*S(.34,.62,b.r)*(1.-cab)*step(uK,2.5);float pele=S(.42,.52,b.g)*S(.25,.4,b.r-b.b);k+=b*br*(1.-pele)*(.10+.55*n2(vA*.02+vec2(0.,uT*1.1)))*uFogo;
  if(uK<.5){float so=exp(-pow(length((vA-vec2(520.,850.))/vec2(390.,160.)),4.));k*=1.-.82*so*max(uRecua*.6,uSoco);}
  if(cab>.5){vec2 e1=(vA-vec2(573.,212.))/vec2(15.,11.),e2=(vA-vec2(708.,215.))/vec2(15.,11.);float ir=exp(-dot(e1,e1))+exp(-dot(e2,e2));k+=vec3(1.3,.80,.15)*ir*uOlho*(1.-uPisca)*(.25+lum);}
  if(uK>1.5)k*=1.-.14*uSoco*vS;
  float bd=uK<.5?S(4.,120.,vA.x)*S(1250.,1136.,vA.x):1.;float al=c.a*bd;o=vec4(k*al,al);}`;
  const LENTE = LIB + `uniform sampler2D uC;uniform vec2 uR,uOff;uniform float uT,uNoite,uClarao,uFogo;out vec4 o;
vec3 alto(vec2 s,float l){vec3 c=textureLod(uC,s,l).rgb;return max(vec3(0.),c-.62)*1.5;}
void main(){vec2 uv=gl_FragCoord.xy/uR,p=(gl_FragCoord.xy-.5*uR)/uR.y;float calor=(fb(vec2(p.x*7.,p.y*6.-uT*1.6))-.5)*.0035*uFogo*S(-.1,.5,p.y);vec2 s=clamp(uv+vec2(calor,0.),.002,.998);vec3 c;c.r=texture(uC,s+vec2(.0008,0.)).r;c.g=texture(uC,s).g;c.b=texture(uC,s-vec2(.0008,0.)).b;
  c+=alto(s,2.5)*.22+alto(s,4.)*.22+alto(s,5.5)*.22;vec2 v=p*vec2(min(1.,uR.y/uR.x*1.5),1.);c*=1.-.62*dot(v,v)*1.5;c+=vec3(1.25,1.02,.66)*uClarao;c=c/(1.+c*.20)*1.08;c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012;o=vec4(clamp(c,0.,1.)*uNoite,uNoite);}`;
  /* ---- pétalas: cada uma é uma folhinha curva que dá cambalhotas; as de perto passam grandes e desfocadas. As últimas são riscos de vento ---- */
  const VP = LIB.replace('precision highp float;precision highp int;', 'precision highp float;') + `in vec2 aP;uniform float uA,uT,uW,uQtd,uN,uVento;out vec2 v;out vec4 vC;out float vB,vR;
mat3 gira(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
void main(){float i=float(gl_InstanceID),r1=h1(i+1.3),r2=h1(i*1.7+5.),r3=h1(i*2.3+11.),r4=h1(i*3.1+17.),r5=h1(i*.7+29.);v=aP;vR=r3;
  if(i>=uN){float z=mix(1.5,3.5,r1),f=fract(uW*(.16+.10*r3)+r2),x=mix(-1.5,1.5,f)*max(uA,1.)*1.1,y=mix(-.95,.95,r4);vec2 q=vec2(x+aP.x*(.35+.35*r5),0.);q.y=y+.10*sin(q.x*2.2+r2*9.)+.03*sin(q.x*5.+r3*9.)+aP.y*.0035;vC=vec4(1.,.93,.86,.30*uVento*sin(f*3.14159)*(1.-aP.x*aP.x));vB=9.;gl_Position=vec4(q.x/uA,q.y,0.,1.);return;}
  float z=mix(1.05,6.5,pow(r1,.75)),vel=(.10+.05*r3)/sqrt(z),f=fract(uW*vel+r2),la=max(uA,.9)*z*.86;float x=mix(-1.25,1.25,f)*la,y=mix(1.15,-.95,fract(r4+f*(.45+.3*r5)))*z*.84;y+=.16*sin(uW*.9+r5*20.)*z*.3;x+=.12*sin(uW*1.3+r4*20.);
  vec3 l=vec3(aP.x*.80,aP.y,.30*aP.x*aP.x+.18*aP.y*aP.y-.15);mat3 M=gira(vec3(uW*(.9+1.6*r3)+r1*9.,uW*(.7+1.3*r4)+r2*9.,uW*(.5+.9*r5)+r3*9.));vec3 n=normalize(M*vec3(-.6*aP.x,-.36*aP.y,1.));l=M*l*(.080+.045*r5);vec3 w=vec3(x,y,z)+l;
  float luz=.60+.40*abs(dot(n,normalize(vec3(.4,.7,-.6)))),bri=pow(abs(dot(n,normalize(vec3(.3,.5,-.8)))),18.)*.35;vec3 cor=mix(vec3(1.,.80,.86),vec3(1.,.50,.64),.25+.6*r4*(1.-.4*aP.y));vC=vec4(cor*luz+bri,step(r5*.999,uQtd)*S(0.,.04,f)*S(1.,.96,f));vB=z<2.?mix(.42,.03,(z-1.05)/.95):.03;gl_Position=vec4(w.x/uA*1.2/w.z,w.y*1.2/w.z,0.,1.);}`;
  const FP = `#version 300 es
precision highp float;in vec2 v;in vec4 vC;in float vB,vR;out vec4 o;void main(){if(vC.a<.004)discard;if(vB>5.){float a=vC.a*(1.-v.y*v.y);o=vec4(vC.rgb*a,a);return;}
  float w=.62*sqrt(max(0.,1.-v.y*v.y))*(1.+.42*v.y);float d=abs(v.x)-w,corte=(.17-abs(v.x)*1.3)-(1.-v.y)*1.1;d=max(d,corte);float a=smoothstep(vB,-vB,d)*vC.a*(vB>.1?.78:1.);if(a<.01)discard;
  vec3 c=vC.rgb*(.90+.13*v.y);c=mix(c,vec3(.93,.28,.45),.38*smoothstep(-.35,-1.,v.y));c*=1.-.09*smoothstep(.05,.0,abs(abs(v.x)-.24*(1.+v.y*.6)))-.10*smoothstep(.045,.0,abs(v.x));o=vec4(c*a,a);}`;
  /* ---- machado: relevo calculado por distância (lâminas duplas em meia-lua, gema, espigão, cabo de couro), iluminado como metal ---- */
  const VX = `#version 300 es
in vec2 aP;uniform float uA,uEsc,uAng,uVira,uZ;uniform vec2 uPe;out vec2 q;void main(){q=vec2(aP.x*1.0,mix(-2.05,.98,aP.y*.5+.5));vec2 l=(q+vec2(0.,1.85))*uEsc;float z=sin(uVira)*l.x;l.x*=cos(uVira);float c=cos(uAng),s=sin(uAng);l=vec2(l.x*c-l.y*s,l.x*s+l.y*c)+uPe;float w=1.+z*.35-uZ;gl_Position=vec4(l.x/uA,l.y,0.,w);}`;
  const FX = LIB + `in vec2 q;out vec4 o;uniform float uLado,uCalor,uAlfa,uT;
float lam(vec2 p){p.x=abs(p.x);float d=length(p-vec2(.02,0.))-.80;d=max(d,.47-length(p-vec2(.37,.80)));d=max(d,.47-length(p-vec2(.37,-.80)));d=max(d,.05-p.x);return max(d,abs(p.y)-.74);}
float caixa(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float cabo(vec2 p){return caixa(p-vec2(0.,-.72),vec2(.058+.010*sin(p.y*3.),1.02));}
float espiga(vec2 p){p.y-=.28;return max(abs(p.x)*1.9+p.y*.42-.27,-p.y);}
float gema(vec2 p){p=abs(p);return max(p.x*1.0+p.y*.62-.175,p.y-.215);}
float pomo(vec2 p){p.y+=1.80;return max(abs(p.x)*1.25+abs(p.y)*.8-.125,abs(p.x)-.10);}
float tudo(vec2 p){return min(min(min(lam(p),cabo(p)),min(espiga(p),pomo(p))),gema(p)-.045);}
/* altura da peça em cada ponto */
float alt(vec2 p){float h=0.,l=lam(p),fio=.80-length(vec2(abs(p.x)-.02,p.y));if(l<0.){float w=S(0.,.17,fio);h=.030+.085*w+.05*S(.0,.07,-l)*w;h+=.018*S(.0,.02,abs(-l-.075)-.012)*w;h-=.030*S(.022,.004,abs(length(p-vec2(sign(p.x)*.33,0.))-.155));h-=.022*S(.018,.002,abs(caixa(mat2(.707,-.707,.707,.707)*(p-vec2(sign(p.x)*.33,0.)),vec2(.072))));h+=.016*(fb(p*6.)-.5)*w+.0016*(n2(p*40.)-.5);}
  float c=cabo(p);if(c<0.){float x=p.x/.066;float e=.10+.075*sqrt(max(0.,1.-x*x));float vo=fract(p.y*4.6+p.x*2.2);e+=.020*S(.0,.10,vo)*S(1.,.9,vo)*step(p.y,-.42)*step(-1.62,p.y);h=max(h,e);}
  for(int i=0;i<4;i++){float y=i==0?-.36:i==1?-.44:i==2?-1.62:-1.69;float d=caixa(p-vec2(0.,y),vec2(.088,.024));if(d<0.)h=max(h,.17+.05*S(0.,.024,-d));}
  float e=espiga(p);if(e<0.)h=max(h,.10+.34*min(.30,-e)+.0*p.x);float m=pomo(p);if(m<0.)h=max(h,.12+.8*min(.1,-m));
  float g=gema(p);if(g<.045)h=max(h,.20+.035*S(.045,.02,g));if(g<0.)h=.215+.55*min(.085,-g);return h;}
void main(){vec2 p=q;float d=tudo(p);if(d>.016)discard;vec2 e=vec2(.0045,0.);float h=alt(p);vec3 n=normalize(vec3(alt(p-e.xy)-alt(p+e.xy),alt(p-e.yx)-alt(p+e.yx),.0125));
  float l=lam(p),fio=.80-length(vec2(abs(p.x)-.02,p.y)),g=gema(p),c=cabo(p),ou=0.;bool aro=(g<.045&&g>=0.)||pomo(p)<0.;for(int i=0;i<4;i++){float y=i==0?-.36:i==1?-.44:i==2?-1.62:-1.69;if(caixa(p-vec2(0.,y),vec2(.088,.024))<0.)aro=true;}
  float arr=S(.60,.80,n2(vec2(p.x*7.+p.y*3.,p.y*80.-p.x*50.)))*.5+fb(p*6.);vec3 m=mix(vec3(.13,.115,.135),vec3(.40,.37,.42),arr*.80);float esp=1.,lb=.80-fio;
  float ser=S(.15,.135,fio+.014*sin(p.y*37.)+.010*n2(p*30.));if(l<0.&&!aro)m=mix(m,vec3(.66,.63,.64)+.16*n2(vec2(p.y*60.,fio*9.)),ser);
  float an=S(.020,.004,abs(length(p-vec2(sign(p.x)*.33,0.))-.155))+S(.016,.002,abs(caixa(mat2(.707,-.707,.707,.707)*(p-vec2(sign(p.x)*.33,0.)),vec2(.072))));
  if(c<0.&&l>-.02&&!aro&&g>.045&&espiga(p)>0.){m=p.y<-.42&&p.y>-1.62?vec3(.42,.045,.035)*(.65+.6*fb(p*24.)):vec3(.16,.085,.05)*(.6+.9*fb(vec2(p.x*40.,p.y*5.)));esp=.25;}
  if(aro){m=vec3(.95,.60,.17);esp=1.3;}if(g<0.){m=vec3(.62,.02,.035);esp=2.2;}
  vec3 L=normalize(vec3(-.45*uLado+.1,.75,.62)),V=vec3(0.,0.,1.),R=reflect(-V,n);float df=max(0.,dot(n,L)),s=pow(max(0.,dot(R,L)),26.);float amb=S(-.3,.9,R.y+.25*sin(R.x*5.));
  vec3 k=m*(.20+1.15*df)+m*vec3(1.1,.85,.65)*amb*.60*esp+vec3(1.,.92,.78)*s*1.05*esp;k+=vec3(1.,.42,.10)*pow(max(0.,dot(n,normalize(vec3(.5*uLado,-.8,.3)))),2.)*.42*(.3+m.r);
  k+=vec3(1.6,.62,.10)*an*(.28+1.5*uCalor)*(l<0.?1.:0.);k+=vec3(1.9,.75,.16)*uCalor*(exp(-fio*16.)*step(l,0.)*.9+.10);if(g<0.)k+=vec3(1.1,.10,.08)*(S(.0,.16,-g)*.55+.5*uCalor)+vec3(1.,.75,.7)*pow(max(0.,1.-length(p-vec2(-.045,.075))*13.),2.);
  k*=.72+.28*S(0.,.05,-d);k=mix(vec3(.018,.008,.008),k,S(.004,-.006,d));float a=S(.016,.008,d)*uAlfa;o=vec4(clamp(k,0.,1.4)*a,a);}`;
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }), mult = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const alvo = (w, h) => { const f = gl.createFramebuffer(), t = gl.createTexture(), d = gl.createRenderbuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); return { f, t, d, w, h }; }, solta = a => { if (!a) return; gl.deleteFramebuffer(a.f); gl.deleteTexture(a.t); gl.deleteRenderbuffer(a.d); };
  const programa = (g, n, a, b) => { const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error('barak ' + n, g.getShaderInfoLog(x)); return x; }, p = P[n] = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, a)); g.attachShader(p, sh(g.FRAGMENT_SHADER, b)); g.bindAttribLocation(p, 0, 'aP'); g.bindAttribLocation(p, 1, 'aU'); g.linkProgram(p); U[n] = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) || 0; i--;) { const q = g.getActiveUniform(p, i).name; U[n][q] = g.getUniformLocation(p, q); } };
  const malha2 = (g, v, n = 2) => { const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, n, g.FLOAT, false, 0, 0); return a; };
  let baixando; const baixa = () => window.MODELO_BARAK ? Promise.resolve() : baixando ||= App.script('js/barak-malha.js').catch(e => { baixando = null; throw e; });
  const monta = async () => {
    await baixa(); gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); g2 = frente.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: !App.movel }); if (!gl || !g2) throw Error('sem webgl2');
    for (const [n, a, b] of [['cena', VQ, CENA], ['ele', VM, FM], ['lente', VQ, LENTE]]) programa(gl, n, a, b); programa(g2, 'petala', VP, FP); programa(g2, 'machado', VX, FX);
    tri = malha2(gl, [-1, -1, 3, -1, -1, 3]); quad = malha2(g2, [-1, -1, 1, -1, -1, 1, 1, 1]); const f = [], N = 5; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = [[x, y], [x + 1, y], [x, y + 1], [x, y + 1], [x + 1, y], [x + 1, y + 1]]; for (const [a, b] of c) f.push(a / N * 2 - 1, b / N * 2 - 1); } folha = malha2(g2, f); folha.n = f.length / 2;
    const textura = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    const M = window.MODELO_BARAK, D = 4; fundo = textura(await img(M.fundo)); pecas = [];
    for (const [k, m] of M.pecas.entries()) {
      const [cor, rel] = await Promise.all([img(m.cor), img(m.rel)]), w = rel.width, h = rel.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(rel, 0, 0); const d = g.getImageData(0, 0, w, h).data, z = new Float32Array(w * h), N = new Uint8Array(w * h * 4), V = new Float32Array(w * h * 5), I = []; for (let i = 0; i < w * h; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 100 - 150;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = z[i - (x > 0)], r = z[i + (x < w - 1)], c = z[y ? i - w : i], b = z[y < h - 1 ? i + w : i], nx = -(r - e) / 11, ny = (b - c) / 11, l = Math.hypot(nx, ny, 1); N.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4); V.set([m.x + (x + .5) * D, m.y + (y + .5) * D, z[i], (x + .5) / w, (y + .5) / h], i * 5); if (x < w - 1 && y < h - 1 && (d[i * 4 + 2] | d[i * 4 + 6] | d[(i + w) * 4 + 2] | d[(i + w) * 4 + 6]) > 3) I.push(i, i + w, i + 1, i + 1, i + w, i + w + 1); }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW); pecas.push({ va, n: I.length, cor: textura(cor), nor: textura(N, w, h), cx: [m.x, m.y, w * D, h * D], k });
    }
  };
  const prepara = () => cargando ||= monta().then(() => true, e => { console.error('Barak 3D indisponível', e); cargando = null; return false; });
  const uso = (g, n, o) => { g.useProgram(P[n]); for (const k in o) { const l = U[n][k]; if (!l) continue; const v = o[k]; Array.isArray(v) ? v.length === 16 ? g.uniformMatrix4fv(l, false, v) : g['uniform' + v.length + 'fv'](l, v) : g.uniform1f(l, v); } };
  /* onde cada machado crava: centro da lâmina, tamanho e ângulo, em meia altura de tela */
  const pouso = l => { const A = innerWidth / innerHeight; return A > 1 ? { x: l * Math.min(1.02, A * .60), y: l < 0 ? .20 : .06, e: .60, a: l * .40 } : { x: l * A * .60, y: l < 0 ? .46 : -.06, e: Math.max(.27, A * .66), a: l * .30 }; };
  /* ponta da lâmina de dentro, em pixels: é dali que o vidro racha */
  const impacto = l => { const q = pouso(l), A = innerWidth / innerHeight, c = Math.cos(q.a), s = Math.sin(q.a), x = q.x - l * .78 * q.e * c, y = q.y - l * .78 * q.e * s; return { x: (x / A * .5 + .5) * innerWidth, y: (.5 - y * .5) * innerHeight }; };
  const frenteDesenha = (dt, T) => {
    const W = frente.width, H = frente.height, A = W / H, g = g2; venta += dt * (.35 + est.vento * 2.6); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindVertexArray(quad); for (const m of machados) {
      if (!m.on) continue; const q = pouso(m.lado), c = Math.cos(q.a), s = Math.sin(q.a), pe = [q.x + s * 1.85 * q.e, q.y - c * 1.85 * q.e], an = q.a - m.lado * m.g * 1.75 + m.v * Math.sin(T * 62) * .030; if (m.cai) { pe[1] -= m.cai * m.cai * 3.4; pe[0] += m.lado * m.cai * .5; }
      m.hist.unshift(an); m.hist.length = Math.min(m.hist.length, 7); const mexe = Math.abs(an - (m.hist[1] ?? an)) > .02, base = { uA: A, uEsc: q.e, uVira: m.lado * (.10 + m.g * .9), uZ: m.g * .32 + m.v * .02, uPe: pe, uLado: m.lado, uCalor: m.calor, uT: T };
      if (mexe) for (let i = 12; i--;) { const k = (i + 1) / 13 * Math.min(1, m.hist.length - 1); uso(g, 'machado', { ...base, uAng: an + ((m.hist[1] ?? an) - an) * k, uAlfa: .16 }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } uso(g, 'machado', { ...base, uAng: an + m.cai * m.lado * -1.2, uAlfa: mexe ? .75 : 1 }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }
    if (est.qtd > .01) { const N = App.movel || App.prefs.leve ? 70 : 170; uso(g, 'petala', { uA: A, uT: T, uW: venta, uQtd: est.qtd, uN: N, uVento: Math.min(1, est.vento) }); g.bindVertexArray(folha); g.drawArraysInstanced(g.TRIANGLES, 0, folha.n, N + 12); }
  };
  const desenha = (dt, agora) => {
    if (!ativo) return; const T = agora - t0; frenteDesenha(dt, T); const pt = App.abertura?.pt || { x: 0, y: 0 }; olhar.x += (pt.x - olhar.x) * Math.min(1, dt * 3); olhar.y += (pt.y - olhar.y) * Math.min(1, dt * 3);
    if (est.noite < .01) { if (fogo) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); fogo = 0; } return; } fogo = 1;
    const W = fc.w, H = fc.h, A = W / H, tr = est.treme * .0032, off = [sorte(-tr, tr), sorte(-tr, tr)], q0 = est.perto, alt = A > 1 ? 900 - 270 * q0 : Math.min(1060, 560 / A) * (1 - .20 * q0), cy = A > 1 ? 470 - 110 * q0 : 440 - 20 * q0, cx = 634 + olhar.x * 10, vis = [cx, cy, alt, 0];
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fc.f); gl.viewport(0, 0, W, H); gl.bindVertexArray(tri); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fundo); uso(gl, 'cena', { uR: [W, H], uOff: off, uT: T, uFogo: est.fogo, uLuz: est.luz, uW: venta, uVis: vis }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const D = 6.2, f = 2 * D / (alt / 500), n = .3, z = 30, ry = (olhar.x * .10 + Math.sin(T * .31) * .030 + est.cab * .3) * (1 - est.soco), rx = -olhar.y * .05 * (1 - est.soco), cyA = Math.cos(ry), sy = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx), R = [cyA, sX * sy, -cX * sy, 0, 0, cX, sX, 0, sy, -sX * cyA, cX * cyA, 0, 0, 0, 0, 1], Tm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, (626 - cx) / 500 + off[0] * 2, (cy - 520) / 500 + off[1] * 2, -D, 1], Pj = [f / A, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0];
    uso(gl, 'ele', { uVP: mult(Pj, mult(Tm, R)), uT: T, uCab: [est.cabX, est.cab + olhar.x * .05, 0], uLuz: est.luz, uBoca: est.boca, uFogo: est.fogo, uOlho: est.olho, uPisca: est.pisca, uRecua: est.recua, uSoco: est.soco, uAlvo: [cx, cy] }); gl.uniform1i(U.ele.uC, 0); gl.uniform1i(U.ele.uN, 1);
    for (const p of pecas) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(p.va); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.cor); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.nor); gl.uniform4fv(U.ele.uCx, p.cx); gl.uniform1f(U.ele.uK, p.k); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fc.t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.bindVertexArray(tri); uso(gl, 'lente', { uR: [tela.width, tela.height], uT: T, uNoite: est.noite, uClarao: est.clarao, uFogo: est.fogo }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    est, machados, impacto, prepara, baixa, tela,
    async abre() {
      const ok = await prepara(); Object.assign(est, ZERO); if (!ok) return false; for (const m of machados) Object.assign(m, { on: false, g: 1, v: 0, cai: 0, calor: 0, hist: [] }); const m = App.movel, esc = Math.min(m ? 1 : devicePixelRatio || 1, (m ? 900 : 1500) / Math.max(innerWidth, innerHeight)), e2 = m ? 1.25 : 1; tela.width = Math.round(innerWidth * esc); tela.height = Math.round(innerHeight * esc); frente.width = Math.round(innerWidth * esc * e2); frente.height = Math.round(innerHeight * esc * e2); solta(fc); const e = m ? .8 : 1; fc = alvo(Math.round(tela.width * e), Math.round(tela.height * e));
      venta = sorte(50); t0 = App.agora; ativo = true; App.quadros.add(desenha); desenha(0, App.agora); return true;
    },
    /* desenha este instante (para o vidro poder fotografar a cena) */
    agora() { desenha(0, App.agora); },
    fecha() { ativo = false; App.quadros.delete(desenha); for (const g of [gl, g2]) if (g) { g.bindFramebuffer(g.FRAMEBUFFER, null); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } }
  };
});
/* ---- a revelação ---- */
{
  const { sorte } = App, TAU = Math.PI * 2, ouro = '#ffb02e', claro = '#fff0c4', rosa = '#ffb3c8', espera = (c, dt, ch, cada) => { c[ch] = (c[ch] || 0) + dt; let n = 0; while (c[ch] > cada) { c[ch] -= cada; n++; } return n; };
  /* gravações de um dublador japonês, no tom original (créditos em dados/creditos.js); os números são o volume da fala, para a boca acompanhar */
  const FALAS = {
    1: ['barak-voz-1', 'このような存在と、邂逅する機会があろうとは…！', 'Quem diria... que o destino ainda me traria alguém como você.', '2333444576666666567421123343355424420243577512688741355523442558996689999987764236633110'],
    2: ['barak-voz-2', 'この強大な力…おもしろい', 'Uma força imensa... Interessante.', '2332575564312335788779996884135455889953100000000000000000000001344457875357779999520'],
    3: ['barak-voz-3', 'なかなか楽しませてもらったぞ', 'Você me divertiu bastante, jovem.', '4578995357879993488323666885344788613313544456755310012221100'],
    4: ['barak-voz-4', '砕けろ！', 'Quebre!', '222222232577874356999874210'],
    5: ['barak-voz-5', 'ふん…少し遊びが過ぎたか', 'Hm... acho que brinquei demais.', '2332211115863100000000000000000000011133157764697899992279798869942224979633433127732123220']
  };
  App.efeitos.registrar('barak-sabio', {
    prepara: () => App.barak.prepara(), sons: ['barak-vento', 'barak-machado-1', 'barak-machado-2', 'barak-soco', 'vidro-trinca', 'vidro-quebra', 'barak-voz-1', 'barak-voz-2', 'barak-voz-3', 'barak-voz-4', 'barak-voz-5'],
    aura: `float n=fbm(vec2(q.x*2.4,q.y*2.-t*1.5)*1.7);float f=pow(max(0.,1.-abs(2.*N(dir*7.+vec2(n*1.5,-t*.8))-1.)),6.);float ra=pow(N(dir*13.+t*.3)*N(dir*29.-t*.3)*2.5,2.3);float pu=.88+.12*sin(t*2.1);
      return vec3(1.,.46,.07)*(exp(-d*(3.0-1.9*n))*1.15*pu+f*exp(-d*1.5)*.9+ra*exp(-d*.55)*(.9+k))+vec3(1.,.86,.52)*(exp(-d*11.)*.8*pu+f*exp(-d*4.)*.6+ra*exp(-d*2.)*.6);`,
    forca: 1.2, escuro: .74, brilho: 2.4, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const Z = App.barak, S = Z.est, V = App.vidro, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, M = App.mistura, E = App.E, W = innerWidth, H = innerHeight, D = Math.hypot(W, H), dorme = App.esperar, k = api.carta, leg = App.$('#nero-fala'), calmo = q => q * q * (3 - 2 * q), suave = W < 700;
      const cala = () => leg.classList.remove('sobe'), fala = async (n, extra) => { const [s, ja, pt, b] = FALAS[n]; App.fx(s, 1); App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('sabia', 'sobe'); let v = 0; await App.animar(b.length / 25, (e, q) => { const i = q * (b.length - 1), j = i | 0; v += (M(+b[j], +(b[j + 1] || 0), i - j) / 9 - v) * .42; S.boca = v * .9; extra?.(q, v); }, E.linear); App.animar(.15, e => { S.boca = v * (1 - e); }); cala(); };
      const pisca = async () => { await App.animar(.09, e => { S.pisca = e; }, E.linear); await App.animar(.16, e => { S.pisca = 1 - e; }, E.linear); S.pisca = 0; }, estilha = (x, y, n, v0) => P.solta(n, i => { const a = sorte(TAU), v = sorte(.15, 1) * v0 * u; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * u, ar: 1.7, g: 620 * u, vida: sorte(.5, 1.5), tam: i % 2 ? sorte(1.2, 3) * u : sorte(4, 12) * u, tipo: i % 2 ? 'faisca' : 'caco', gr: sorte(-9, 9), cor: i % 3 ? ouro : claro }; });
      const ok = await Z.abre(); F.aura = c.indice; F.tom = [1, .52, .12]; F.tinge = .95; const e0 = F.escuro, f0 = F.forca, x0 = k.s.x;
      if (!ok) { P.limpa(); api.mostraFrente(); App.fx('barak-soco', 1); App.clarao([1.3, .8, .3], .9); F.forca = 1.2; F.escuro = .74; return; }
      /* 1. começa a ventar: as pétalas entram e a carta balança */
      som?.abaixa(.05, 1.4); App.fx('barak-vento', 1); App.animar(2.6, e => { F.escuro = M(e0, .80, e); F.forca = f0 * (1 - e) + .10 * e; }); let balanca = true; const bal = (dt, t) => { if (!balanca) { App.quadros.delete(bal); return; } k.s.incl = Math.sin(t * 3.1) * 2.2 * S.vento + Math.sin(t * 7.3) * .8 * S.vento; k.s.x = x0 + Math.sin(t * 2.3) * 9 * u * S.vento; k.pinta(); }; App.quadros.add(bal);
      App.animar(2.4, e => { S.vento = .25 + .95 * e; S.qtd = e; }, calmo); await dorme(3.3);
      /* 2. os machados: um de cada lado, e a tela racha a partir de cada lâmina */
      const golpe = async (i) => {
        const m = Z.machados[i], q = Z.impacto(m.lado); m.on = true; m.g = 1; m.hist = []; App.fx('barak-machado-' + (i + 1), 1); await App.animar(.27, e => { m.g = 1 - e; }, t => t * t * t); m.g = 0; m.calor = 1;
        if (!i) { balanca = false; k.s.incl = 0; k.s.x = x0; k.pinta(); V.fotografa(api.carta); V.tingir([1.25, .92, .62], [1, .50, .10]); el.visibility = 'hidden'; api.mostraFrente(); F.forca = 0; F.escuro = 1; }
        const a0 = sorte(.2); for (let j = 0; j < 6; j++) { const a = a0 + j * Math.PI / 6 + sorte(-.14, .14); V.corta(q.x, q.y, a, sorte(1.5, 4.5) * u, sorte(-2, 2) * u); P.corte({ x0: q.x - Math.cos(a) * D * .3, y0: q.y - Math.sin(a) * D * .3, x1: q.x + Math.cos(a) * D * .3, y1: q.y + Math.sin(a) * D * .3, larg: sorte(5, 12) * u, vida: .35, cor: j % 2 ? ouro : claro }); } V.empurra(q.x, q.y, 5 * u); V.brilhar(1);
        App.fx('vidro-trinca', .8, i ? .9 : 1.05); App.tremer(26, .5); App.clarao([1.0, .62, .25], .35); P.anel({ x: q.x, y: q.y, ate: H * .42, vida: .7, cor: ouro, larg: 26 * u }); estilha(q.x, q.y, 70, 1100); App.animar(.55, e => { m.v = (1 - e) ** 2; }, E.linear); App.animar(1.6, e => { m.calor = 1 - .75 * e; });
      };
      await golpe(0); await dorme(.34); await golpe(1); V.trinca(suave ? 90 : 170); App.animar(1.3, e => { V.apagar(.80 * e); V.brilhar(1 - .55 * e); S.vento = 1.2 - .85 * e; S.qtd = 1 - .45 * e; }); await dorme(.75);
      /* 3. só a voz, com a tela rachada */
      await fala(1, (q, v) => V.brilhar(.40 + .55 * v)); await dorme(.15); S.boca = 0;
      /* 4. o vidro cai e ele está atrás, de olhos fechados, no bosque dele */
      S.noite = 1; S.luz = .30; S.fogo = .25; S.olho = 0; S.pisca = 1; S.cabX = .10; Z.agora(); App.fx('vidro-quebra', 1); V.explode(W / 2, H * .45, .85); V.brilhar(1); App.clarao([1.1, .70, .30], .5); App.tremer(20, .7); for (const m of Z.machados) App.animar(1.0, e => { m.cai = e; }, E.linear).then(() => { m.on = false; }); estilha(W / 2, H / 2, 90, 1300);
      App.animar(9, e => { S.perto = e; }, calmo); await App.animar(1.5, e => { S.luz = .30 + .68 * e; S.fogo = .25 + .65 * e; S.cabX = .10 * (1 - e); }, calmo); await App.animar(.5, e => { S.pisca = 1 - e; S.olho = .8 * e; }, calmo); S.pisca = 0; await dorme(.35);
      let vivo = true; (async () => { while (vivo) { await dorme(sorte(1.8, 3)); if (vivo) await pisca(); } })();
      await fala(2, q => { S.cab = -.07 * Math.sin(q * 3.1); S.cabX = .035 * Math.sin(q * 6.2); }); await dorme(.45);
      await fala(3, q => { S.cab = .06 * Math.sin(q * 3.1); S.cabX = .06 * Math.sin(q * 3.1); }); await dorme(.35); vivo = false;
      /* 5. recua o punho, grita e soca a tela */
      const p0 = S.perto; App.animar(.6, e => { S.recua = e; S.perto = M(p0, .12, e); S.fogo = .9 + .3 * e; S.olho = .8 + .8 * e; S.vento = .35 + .8 * e; S.cabX = .07 * e; }, E.sai); await dorme(.42); const grito = fala(4); await dorme(.34); App.fx('barak-soco', 1); await App.animar(.17, e => { S.recua = 1 - e; S.soco = e; S.treme = 7 * e; }, t => t * t);
      Z.agora(); V.fotografa(api.carta, false, Z.tela); V.tingir([1.15, .95, .70], [1, .50, .10]); S.noite = 0; const X = W / 2, Y = H / 2, a1 = sorte(1); for (let j = 0; j < 9; j++) V.corta(X + sorte(-14, 14) * u, Y + sorte(-14, 14) * u, a1 + j * Math.PI / 9 + sorte(-.08, .08), sorte(1.5, 5) * u, sorte(-2, 2) * u); V.trinca(suave ? 170 : 320); V.empurra(X, Y, 11 * u); V.brilhar(1); App.fx('vidro-trinca', 1, .85); App.tremer(38, .7); App.clarao([1.35, .85, .35], .55); P.anel({ x: X, y: Y, ate: D * .5, vida: .7, cor: claro, larg: 50 * u }); estilha(X, Y, 120, 1700);
      await dorme(.42); await grito; App.fx('vidro-quebra', 1); App.fx('pacote-explode', .9, .85); V.explode(X, Y, 1.35); V.brilhar(1); App.clarao([1.4, .95, .45], .95); App.tremer(34, 1.2); som?.abaixa(1, 1.2);
      /* 6. a carta */
      el.visibility = ''; F.forca = 3; F.escuro = 1; F.tinge = .92; P.anel({ x: R.x, y: R.y, ate: D * .65, vida: 1.2, cor: ouro, larg: 60 * u }); P.anel({ x: R.x, y: R.y, ate: D * .42, vida: 1.5, cor: claro, larg: 14 * u, t: -.12 }); estilha(R.x, R.y, 170, 1500); S.vento = 1.2; S.qtd = 1; App.animar(3.6, e => { S.vento = 1.2 - .9 * e; S.qtd = 1 - e; }).then(() => Z.fecha());
      App.animar(1.6, e => { F.forca = 3 - 1.8 * e; F.escuro = 1 - .26 * e; }); await App.animar(1.4, e => { k.s.esc = M(.35, 1, e); k.pinta(); el.setProperty('--rz', M(-8, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg'); await dorme(.2); await fala(5); await dorme(.3); leg.classList.remove('sabia');
    },
    /* brasas sobem da moldura e pétalas passam devagar */
    continuo(c, dt) {
      const R = c.ret; for (let n = espera(c, dt, 'a', .05); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), sorte(-4, 10) * c.u); return { x: p.x, y: p.y, vx: p.nx * sorte(5, 40) * c.u, vy: -sorte(40, 170) * c.u, onda: 26 * c.u, vida: sorte(.8, 2.2), tam: sorte(1.6, 5) * c.u, tipo: 'ponto', cor: Math.random() < .3 ? claro : ouro }; });
      for (let n = espera(c, dt, 'p', .22); n--;) c.P.solta(1, () => ({ x: R.x - R.l - sorte(200, 420) * c.u, y: R.y + sorte(-1.1, .7) * R.a, vx: sorte(120, 260) * c.u, vy: sorte(10, 60) * c.u, onda: 40 * c.u, vida: sorte(3, 5), tam: sorte(5, 10) * c.u, tipo: 'caco', gr: sorte(-3, 3), cor: rosa, alfa: .8 }));
      for (let n = espera(c, dt, 's', .8); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(24, 60) * c.u, vida: .7, cor: claro }; });
    }
  });
}
