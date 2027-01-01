/* Materazzi: tempestade sobre ruínas alagadas; cortes de relâmpago riscam a tela, um raio acerta o chão e ele aparece em 3D com a espada.
   O motor (chuva, água, lente molhada e raios em 3D) é o mesmo do Vaelthar; este arquivo é gerado por dev/materazzi/gera.py */
App.materazzi = App.efeito3d('materazzi', ['materazzi'], () => {
  const { $, sorte } = App, tela = $('#materazzi'), est = {}, ZERO = { noite: 0, sai: 0, plano: 0, lamina: 0, olho: 0, lente: 0, chuva: 0, gotas: 0, cam: 0, luz: .5, boca: 0, cab: 0, cabX: 0, perto: 0, vento: .3, balanco: 1, expl: 0, clarao: 0, treme: 0 }; Object.assign(est, ZERO);
  let cam0 = { x: 0, y: 0, h: .05 }, vis0 = [600, 560, 1100]; let gl = null, P = {}, U = {}, pecas = [], fundo, tri, fita, fc, fr, ativo = false, t0 = 0, cargando = null, u = 1, raios = [], flash = 0, fx = 0; const olhar = { x: 0, y: 0 };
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
/* arco em ruínas: d < 0 dentro da pedra */
float arco(vec2 p,float w,float h,float r){float f=max(abs(p.x)-w,max(-p.y-.02,p.y-h));f=max(f,(p.y-h*(.86+.20*n2(vec2(p.x*40.+r*9.,r))))-.004);float v=length(vec2(p.x,max(p.y-h*.48,0.)))-w*.58;f=max(f,-v);f=min(f,max(max(abs(p.x)-w*1.12,w*.60-abs(p.x)),abs(p.y-h*.50)-.0035));return r>.55?f:max(f,r<.28?p.x+w*.1:-9.);}
vec3 ceu(vec2 p){vec2 q=vec2(p.x*1.1,(p.y-HOR)*2.1);float a=fb(q*1.5+vec2(uT*.035,0.)),b=fb(q*3.1-vec2(uT*.05,uT*.02)+a*1.4);float nu=S(.25,.85,a*.6+b*.55);vec3 c=mix(vec3(.006,.012,.030),vec3(.035,.085,.19),nu)*(.55+.6*S(.6,-.1,p.y));
  float lz=exp(-abs(p.x-uFx)*1.6)*(.35+.65*S(-.15,.5,p.y));c+=vec3(.14,.40,1.10)*uFl*(lz*(.25+1.15*nu*nu)+.07);return c;}
/* o que está acima do chão: céu, três fileiras de morros com arcos quebrados e cachoeiras, com névoa entre elas */
vec3 acima(vec2 p){vec3 c=ceu(p);for(int i=0;i<4;i++){float k=float(i),esc=mix(.62,1.5,k/3.);float y=HOR+.150-.046*k+.17*(fb(vec2(p.x*(1.2+k*.5)+k*5.3,k*2.))-.5)+.05*smoothstep(.25,.9,abs(p.x));float ab=3.2/esc,cx=p.x*ab+k*2.7,id=floor(cx),r=h1(id+k*17.);vec2 q=vec2((fract(cx)-.5+(r-.5)*.3)/ab,0.);float px=(id+.5-(r-.5)*.3-k*2.7)/ab;float yb=HOR+.150-.046*k+.17*(fb(vec2(px*(1.2+k*.5)+k*5.3,k*2.))-.5)+.05*smoothstep(.25,.9,abs(px));q.y=p.y-yb+.006;
  float er=(fb(p*vec2(26.,22.)+k*7.)-.5)*(.008+.020*S(.03,.11,q.y))*esc+(n2(p*150.)-.5)*.0030;float d=min(p.y-y+er*.5,arco(q,.034*esc*(.7+.7*r),.125*esc*(.55+.85*h1(r*31.)),r)+er);float m=S(.0022,-.0012,d);vec3 pd=mix(vec3(.045,.085,.155),vec3(.006,.011,.024),k/3.)*(.55+.9*fb(p*vec2(34.,60.)+k*3.))*(1.-.35*S(.16,.02,min(abs(fract(q.y/(.0125*esc))-.5),abs(fract(q.x/(.021*esc)+.5*floor(q.y/(.0125*esc)))-.5)*1.6)))*(1.+uFl*2.6*exp(-abs(p.x-uFx)*1.5)*(1.-k*.2));pd+=vec3(.20,.42,1.)*S(.010,0.,-d)*(.03+uFl*.42)*n2(p*60.)*1.3*S(-.3,.4,p.y-HOR+.3);
  float ca=h1(id+k*9.+4.);if(ca>.45&&k<2.5){float cq=abs(p.x-px-.07/ab)-.010*esc*(1.+.5*n2(vec2(p.y*30.,k)));float qd=S(.004,-.002,cq)*S(y+.002,y-.02,p.y);pd+=vec3(.40,.60,.95)*qd*(.35+.65*n2(vec2(p.x*260.,p.y*26.+uT*3.6)))*(.30+uFl*1.2);}
  c=mix(c,pd,m);float nv=fb(vec2(p.x*2.2+uT*.05*(1.+k),p.y*7.+k*3.));c=mix(c,vec3(.050,.095,.185)*(1.+uFl*2.2),S(.17,0.,abs(p.y-y+.02))*.70*nv);}return c;}
${CHUVA}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;p+=uOff;vec3 c;
  if(uPlano<.5){float amp=max(1.,(.62*uR.y/uR.x));p*=amp;p.y+=.03;vec2 a=vec2(0.,HOR+.02);p=a+(p-a)/(1.+uCam);
    if(p.y>HOR)c=acima(p);else{ /* chão alagado: reflexo, ondinhas e as coroas dos pingos */
      float dp=HOR-p.y,z=.115/(dp+.016);vec2 g=vec2(p.x*z,z)*7.;vec2 w=vec2(0.);float cor=0.,ds=S(0.,.40,dp);
      for(int i=0;i<5;i++){float k=float(i);vec2 q=g*(.8+k*.34)+k*7.7,id=floor(q),f=fract(q)-.5;float r=h2(id+k*3.),ti=uT*(1.+.6*r)+r*9.;float cy=floor(ti),tt=fract(ti);vec2 ce=(vec2(h2(id+cy*1.7),h2(id+cy*2.3+5.))-.5)*.5;vec2 v=f-ce;float L=length(v),R=tt*.44;float al=(1.-tt)*(1.-tt);if(h2(id+cy)<.25+.7*uChuva){float an=sin((L-R)*62.)*S(.085,0.,abs(L-R))*al;w+=v/max(L,.001)*an;cor+=S(.12,0.,tt)*S(.06,.0,length(v*vec2(1.,.35)))*1.8+S(.030,0.,abs(L-R))*al*.50+S(.022,0.,abs(L-R*.55))*al*.25;}}
      w+=(vec2(n2(g*1.3+uT*.6),n2(g*1.7-uT*.5))-.5)*.30;vec2 e=vec2(w.x*.030,w.y*.075)*(.25+ds*1.6);
      vec3 re=acima(vec2(p.x+e.x,HOR+dp*1.05+abs(e.y)));
      vec3 lama=mix(vec3(.006,.010,.020),vec3(.020,.030,.052),fb(g*.9+3.))*(1.+uFl*3.);float poca=S(.60,.42,fb(vec2(g.x*.22+2.,g.y*.30)));c=mix(lama+re*.22,re*mix(.80,.46,ds)*vec3(.84,.88,1.05),.35+.65*poca);c+=vec3(.34,.52,.95)*cor*(.13+uFl*.9)*exp(-ds*.5)*(.45+.55*poca);
}
    c=mix(c,vec3(.035,.060,.125)*(1.+uFl*4.),.30*uChuva*S(.25,.0,abs(p.y-HOR)));
    c=c*2.7+vec3(.007,.013,.028);float ch=chuva(p*1.05,uT,uChuva);c+=vec3(.52,.66,1.)*ch*(.17+uFl*.50);
  }else{ /* fundo atrás dele: a própria chuva da arte, com nuvens e o raio iluminando */
    vec2 a=vec2(uVis.x+p.x*uVis.z,uVis.y-p.y*uVis.z),s=a/vec2(1200.,1600.);vec2 m=abs(mod(s+vec2(1.,0.),2.)-1.);m.x=s.x<0.||s.x>1.?1.-m.x*0.-abs(fract(s.x*.5)*2.-1.):s.x;float fo=S(-.62,-.22,s.x)*S(1.62,1.22,s.x);float yy=abs(s.y),ex=max(0.,s.x-1.);yy=yy*(1.-ex*.25)+ex*.62;vec3 f=texture(uFundo,clamp(vec2(s.x>1.?2.-s.x:s.x,yy),.004,.996)).rgb;f=mix(texture(uFundo,clamp(vec2(.995+min(s.x,0.)-max(s.x,0.)*.9,yy+.03),.004,.996)).rgb,f,S(.0,.13,s.x));vec3 nv=ceu(vec2(p.x,p.y*.7+.35))*1.25+vec3(.008,.016,.040);c=mix(nv,f*(.40+.45*uLuz+uFl*.5)+nv*.4,fo*.9);c+=vec3(.14,.38,1.)*uFl*exp(-abs(p.x-uFx)*1.5)*.22;c+=vec3(.50,.64,1.)*chuva(p*1.25+4.,uT*.9,uChuva)*(.05+uFl*.34);}
  o=vec4(c,1.);}`;
  /* chuva que passa na frente dele */
  const FRENTE = LIB + `uniform vec2 uR,uOff;uniform float uT,uFl,uChuva,uLuz;out vec4 o;${CHUVA}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y+uOff;float c=chuva(p*.8,uT*1.05,uChuva*.8);float bo=dot(p*vec2(uR.y/uR.x,1.),p*vec2(uR.y/uR.x,1.));float ne=fb(vec2(p.x*1.4-uT*.10,p.y*2.+uT*.03))*S(-.12,-.55,p.y);vec3 k=vec3(.60,.72,1.)*c*(.075+uFl*.42)+vec3(.030,.060,.14)*ne*(.55+uFl*2.);o=vec4(k,clamp(S(.10,.42,bo)*.72+ne*.35,0.,1.));}`;
  /* ---- ele ---- coordenadas em pixels da arte (1200 x 1600), y para baixo, z para a frente. Peças: 0 corpo e capa, 1 cabeça, 2 braços, 3 espada */
  const VM = `#version 300 es
in vec3 aP;in vec2 aU;uniform mat4 uVP;uniform float uT,uK,uVento;uniform vec3 uCab;out vec2 vA,vU;
float S(float a,float b,float x){return smoothstep(a,b,x);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float resp(){return sin(uT*1.5)+.2*sin(uT*3.);}
vec3 corpo(vec3 p){float r=resp();p.y-=r*4.*S(1250.,760.,p.y);p.z+=r*8.*exp(-pow(length((p.xy-vec2(520.,850.))/vec2(260.,260.)),2.));
  float v=uVento*(.8+.2*sin(uT*2.6+p.x*.01)),cap=S(330.,40.,p.x)*S(640.,860.,p.y),saia=S(1220.,1480.,p.y),f=uT*2.3-p.x*.010-p.y*.008;p.x+=sin(f)*(4.+16.*v)*cap;p.y+=(cos(f*1.1)*(4.+13.*v))*max(cap,saia*.8);p.z+=sin(f*1.2+1.)*(8.+26.*v)*max(cap,saia);
  float pl=S(560.,480.,p.y+.25*p.x-80.)*S(470.,200.,p.x);p.x+=sin(uT*3.1+p.y*.05+p.x*.03)*(1.6+6.*v)*pl;p.y+=cos(uT*2.7+p.x*.05)*(1.2+4.*v)*pl;return p;}
/* braços e espada sobem e descem juntos com a respiração; a ponta da lâmina treme de leve com a energia */
vec3 braco(vec3 p){float r=resp();vec3 o=vec3(470.,800.,140.);float w=S(420.,640.,p.x);p=mix(p,o+rz(.008*sin(uT*.9)*1.)*ry(.020*sin(uT*.7))*(p-o),w);p.y-=r*4.;return p;}
void main(){vec3 p=aP;vA=aP.xy;vU=aU;
  if(uK<.5)p=corpo(p);
  else if(uK<1.5){vec2 q=(p.xy-vec2(545.,350.))*vec2(1.,1.02);float d=length(q),w=S(120.,280.,d)*(1.-S(380.,440.,p.x)*S(720.,660.,p.x)*S(400.,470.,p.y));float an=atan(q.y,q.x),me=sin(an*11.),f=uT*2.4+an*3.+me*1.4,v=uVento*(.75+.25*sin(uT*2.9+an));w*=w;p.x+=(sin(f)*4.+sin(uT*4.1+me*3.)*1.6-22.*v*(.7+.3*me))*w;p.y+=(cos(uT*2.+me*2.)*3.+5.*v*sin(uT*7.+me*5.))*w;p.z+=sin(uT*1.7+an*4.)*8.*w;
    vec3 o=vec3(470.,580.,60.);p=o+rz(uCab.z+.006*sin(uT*.8))*ry(uCab.y+.018*sin(uT*.55))*rx(uCab.x+.008*sin(uT*1.5-.4))*(p-o);p+=corpo(vec3(470.,560.,60.))-vec3(470.,560.,60.);}
  else if(uK<2.5)p=braco(p);
  else{float y0=p.y;if(p.y>945.){vec2 pv=vec2(872.,952.),q=p.xy-pv;float a=(.07*sin(uT*2.2-q.y*.004)+.20*uVento*sin(uT*3.3-q.y*.007))*S(0.,70.,q.y);p.xy=pv+vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));p.z+=q.y*.08*sin(uT*1.9);}p=braco(p);p.x+=sin(uT*37.)*.7*S(560.,0.,y0)*uVento;}
  gl_Position=uVP*vec4((p.x-640.)/500.,(600.-p.y)/500.,p.z/500.,1.);}`;
  const FM = LIB + `in vec2 vA,vU;out vec4 o;uniform sampler2D uC,uN;uniform float uT,uK,uFl,uFx,uLuz,uBoca,uChuva,uLamina,uOlho,uLente;uniform vec4 uCx;
/* linha entre os lábios, medida na arte */
float labio(float x){return 541.6+S(560.,598.,x)*11.5+.6*sin((x-556.)*.07);}
vec3 escorre(vec2 a){vec3 r=vec3(0.);for(int i=0;i<4;i++){float k=float(i),x0=468.+k*36.+10.*sin(k*5.),t=uT*(.15+.06*h1(k))+h1(k+3.)*5.,j=floor(t),f=fract(t);f=S(0.,1.,f)*.6+.4*f+.03*sin(f*24.);float x=x0+14.*(h1(j+k*7.)-.5),y=mix(478.,600.,f);float cx=x-(a.y-500.)*.05+1.2*sin(a.y*.09+k);vec2 v=vec2(a.x-cx,(a.y-y)*.62);float d=length(v),g=S(2.8,1.7,d),fio=S(1.1,.3,abs(a.x-cx))*step(a.y,y)*S(y-70.,y-5.,a.y)*(.35+.65*n2(vec2(k,a.y*.2)));r.xy+=-v/3.*g;r.z+=g*.5+g*S(1.2,.2,length(v-vec2(-.7,-.8)))*2.+fio*.3;}return r;}
void main(){if(uK>3.5&&vA.y>588.&&vA.y<936.)discard;vec2 a=vA;float dentro=0.,dente=0.,cab=step(.5,uK)*step(uK,1.5),esp=step(2.5,uK);
  if(cab>.5){float x=a.x,m=S(554.,568.,x)*S(601.,588.,x),g=uBoca*10.5*m,yb=labio(x),dy=a.y-yb;if(x>505.&&x<650.&&dy>-1.&&a.y<604.){if(dy<g&&g>.3){dentro=S(-.8,.8,dy)*S(g,g-.9,dy);dente=S(g*.42,g*.24,dy)*S(562.,569.,x)*S(594.,586.,x);a.y=yb-.4;}else{float s=uBoca*10.5*S(520.,566.,x)*S(646.,600.,x);a.y=max(yb,a.y-s*S(600.,556.,a.y));}}}
  vec3 es=vec3(0.);float pele=cab*S(440.,470.,vA.x)*S(470.,490.,vA.y);if(pele>0.&&dentro<.1){es=escorre(vA)*pele*uChuva;a+=es.xy*5.;}
  vec4 c=texture(uC,(a-uCx.xy)/uCx.zw);if(c.a<.03)discard;vec3 b=c.rgb,n=normalize(texture(uN,vU).xyz*2.-1.);b=mix(b,mix(vec3(.16,.035,.05),vec3(.92,.90,.95),dente),dentro);float pe=pele*S(.02,.10,b.r-b.b);es.z*=S(.45,.6,b.r);
  vec3 L=normalize(vec3(uFx*1.6,.55,.45)),az=vec3(.20,.50,1.35);float df=max(0.,dot(n,L)),lum=dot(b,vec3(.3,.5,.2)),sk=S(.0,.08,b.r-b.b);
  vec3 k=b*(uLuz*(.66+.44*dot(n,normalize(vec3(.45,.6,.65)))));k+=b*mix(az,vec3(.8,.9,1.2),.55*sk)*uFl*(.35+1.4*df)+az*pow(df,3.)*uFl*.16*(.3+lum);
  float ra=S(.25,.60,b.b-b.r)*S(.45,.8,b.b)*(1.-cab);k+=b*ra*(.45+.45*sin(uT*9.+vA.y*.03)*sin(uT*5.3+vA.x*.02))*(.4+uLuz);
  k+=az*pow(1.-clamp(n.z,0.,1.),2.)*(.05+.35*uFl)*(.4+lum);k+=vec3(.75,.85,1.)*es.z*(.16+.35*uLuz+uFl*.9);
  if(cab>.5){ /* íris acesas e o reflexo que corre pelas lentes */
    vec2 e1=(vA-vec2(549.,438.))/vec2(17.,13.),e2=(vA-vec2(638.,486.))/vec2(11.,11.);float ir=exp(-dot(e1,e1))+exp(-dot(e2,e2));k+=b*ir*S(.1,.35,b.b-b.r)*(.5+1.6*uOlho)+vec3(.05,.35,1.)*ir*uOlho*.35;
    vec2 q=vA-vec2(566.,450.);q=vec2(q.x*.91+q.y*.41,-q.x*.41+q.y*.91);vec2 w=vA-vec2(657.,497.);w=vec2(w.x*.94+w.y*.34,-w.x*.34+w.y*.94);float l1=S(47.,43.,abs(q.x))*S(26.,22.,abs(q.y)),l2=S(28.,25.,abs(w.x))*S(23.,20.,abs(w.y));float fx=mix(-90.,260.,uLente);float fa=S(20.,0.,abs(vA.x-480.-fx+(vA.y-450.)*.6))+.5*S(7.,0.,abs(vA.x-512.-fx+(vA.y-450.)*.6));k+=vec3(.75,.9,1.3)*fa*max(l1,l2)*step(.001,uLente)*step(uLente,.999)*1.1;}
  if(esp>.5&&vA.y<540.){ /* lâmina energizada: veias de raio subindo e fio aceso */
    float y=vA.y,x=vA.x-895.;float v1=abs(x-9.*(fb(vec2(y*.030-uT*3.2,uT*1.1))-.47)*3.2),v2=abs(x+13.*(fb(vec2(y*.045-uT*4.1,7.+uT*1.7))-.47)*3.);k+=vec3(.25,.60,1.5)*(1.6/(v1+1.4)+1.1/(v2+1.4))*uLamina*(.6+.4*sin(uT*21.)*sin(uT*13.));k+=az*uLamina*.16;float vr=abs(y-mix(560.,-120.,fract(uT*.55)));k+=vec3(.5,.8,1.3)*S(46.,0.,vr)*uLamina*.55;}
  float bd=esp>.5?S(0.,60.,vA.y):uK<.5?S(2.,120.,vA.x)*S(1198.,1040.,vA.x)*S(1598.,1400.,vA.y):1.;float al=c.a*bd;o=vec4(k*al,al);}`;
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
  vec4 b=texture(uB,s);float g1=textureLod(uB,s,2.).y,g2=textureLod(uB,s,4.).y,g3=textureLod(uB,s,5.5).y;vec3 rx=vec3(.10,.38,1.);
  if(uPlano<.5){vec2 h=vec2(0.,-.10);float ho=.5+(-.215-0.03);if(s.y<ho){float w=n2(vec2(s.x*60.,s.y*220.-uT*3.))-.5;vec2 e=vec2(s.x+w*.02,2.*ho-s.y+w*.03);vec4 q=texture(uB,e);c+=(rx*(q.y*.9+textureLod(uB,e,3.).y*.6)+vec3(.7,.85,1.)*q.x*.5)*.5*S(0.,.10,s.y+.10);}}
  c+=rx*(b.y*1.25+g1*.75+g2*.8+g3*.9)+vec3(.92,.98,1.)*b.x*1.25;
  /* cada gota: miolo com a cena de cabeça para baixo, borda escura e o ponto de luz no alto */
  if(m>0.){float bo=S(.55,1.,length(g.xy));c*=1.-.45*bo*m;c+=vec3(.66,.78,1.)*S(.34,.10,length(g.xy-vec2(-.34,.42)))*m*(.20+uFl*.8)+vec3(.20,.40,.8)*S(.5,.9,-g.y)*m*(.05+uFl*.25);}
  c*=1.-.34*dot(p*vec2(min(1.,uR.y/uR.x*1.6),1.),p*vec2(min(1.,uR.y/uR.x*1.6),1.))*1.6;
  if(uExpl>0.){float a=(1.-uExpl);c+=vec3(.40,.70,1.4)*(S(.10,0.,abs(r-R))*a*1.3+exp(-r*(3.+uExpl*8.))*a*2.2);}
  c+=vec3(.80,.94,1.25)*uClarao;c=c/(1.+c*.18)*1.10;c+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.012;
  float al=uNoite;if(uSai>0.){float x=r-uSai*2.1+.35*(fb(p*4.+3.)-.5);float ab=S(.02,-.16,x);al*=1.-ab;c+=vec3(.20,.50,1.2)*ab*(1.-ab)*3.;}
  o=vec4(clamp(c,0.,1.)*al,al);}`;
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }), mult = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const alvo = (w, h, prof, mip) => { const f = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let d = null; if (prof) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { f, t, d, w, h }; }, solta = a => { if (!a) return; gl.deleteFramebuffer(a.f); gl.deleteTexture(a.t); if (a.d) gl.deleteRenderbuffer(a.d); };
  let baixando; const baixa = () => window.MODELO_MATERAZZI ? Promise.resolve() : baixando ||= App.script('js/materazzi-malha.js').catch(e => { baixando = null; throw e; });
  const monta = async () => {
    await baixa(); gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) throw Error('sem webgl2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('materazzi', gl.getShaderInfoLog(x)); return x; };
    for (const [n, a, b] of [['cena', VQ, CENA], ['frente', VQ, FRENTE], ['ele', VM, FM], ['raio', VR, FR], ['lente', VQ, LENTE]]) { const p = P[n] = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aU'); gl.linkProgram(p); U[n] = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const q = gl.getActiveUniform(p, i).name; U[n][q] = gl.getUniformLocation(p, q); } }
    tri = gl.createVertexArray(); gl.bindVertexArray(tri); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    fita = { v: gl.createVertexArray(), b: gl.createBuffer(), a: new Float32Array(5 * 6 * 5200) }; gl.bindVertexArray(fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, fita.b); gl.bufferData(gl.ARRAY_BUFFER, fita.a.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    const textura = (src, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    const M = window.MODELO_MATERAZZI, D = 4; fundo = textura(await img(M.fundo)); pecas = [];
    for (const [k, m] of M.pecas.entries()) {
      const [cor, rel] = await Promise.all([img(m.cor), img(m.rel)]), w = rel.width, h = rel.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(rel, 0, 0); const d = g.getImageData(0, 0, w, h).data, z = new Float32Array(w * h), N = new Uint8Array(w * h * 4), V = new Float32Array(w * h * 5), I = [];
      for (let i = 0; i < w * h; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 100 - 150;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = z[i - (x > 0)], r = z[i + (x < w - 1)], c = z[y ? i - w : i], b = z[y < h - 1 ? i + w : i], nx = -(r - e) / 11, ny = (b - c) / 11, l = Math.hypot(nx, ny, 1); N.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4); V.set([m.x + (x + .5) * D, m.y + (y + .5) * D, z[i], (x + .5) / w, (y + .5) / h], i * 5); if (x < w - 1 && y < h - 1 && (d[i * 4 + 2] | d[i * 4 + 6] | d[(i + w) * 4 + 2] | d[(i + w) * 4 + 6]) > 3) I.push(i, i + w, i + 1, i + 1, i + w, i + w + 1); }
      const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
      pecas.push({ va, n: I.length, cor: textura(cor), nor: textura(N, w, h), cx: [m.x, m.y, w * D, h * D], k });
    }
  };
  const prepara = () => cargando ||= monta().then(() => true, e => { console.error('Materazzi 3D indisponível', e); cargando = null; return false; });
  /* ---- raio em 3D: quebra a linha ao meio várias vezes, sempre empurrando para um lado qualquer do espaço, e solta galhos ---- */
  const galho = (a, b, larg, forca, nivel, sai, ini = 0, fim = 1, des0 = .17, ramo = 1) => {
    let p = [a, b]; const comp = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let des = comp * des0; const N = nivel > 1 ? 5 : 6; for (let i = 0; i < N; i++) { const q = [p[0]]; for (let j = 1; j < p.length; j++) { const c = p[j - 1], d = p[j]; q.push([(c[0] + d[0]) / 2 + sorte(-des, des), (c[1] + d[1]) / 2 + sorte(-des, des) * .5, (c[2] + d[2]) / 2 + sorte(-des, des)], d); } p = q; des *= .53; }
    const n = p.length - 1; for (let j = 0; j < n; j++) { const t = ini + (fim - ini) * j / n; sai.push({ a: p[j], b: p[j + 1], l: larg * (1 - .55 * j / n * (nivel ? 1.5 : .5)), f: forca * (1 - .75 * j / n * (nivel ? 1 : 0)), t }); if (nivel < 3 && Math.random() < (nivel ? .035 : .085) * ramo && j > n * .06 && j < n * .92) { const d = p[j], r = comp * sorte(.16, .42) * (nivel ? .7 : 1), dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map(v => v / comp); galho(d, [d[0] + (dir[0] * .6 + sorte(-1, 1) * .85) * r, d[1] + (dir[1] * .7 + sorte(-.35, .35)) * r, d[2] + (dir[2] * .6 + sorte(-1, 1) * .85) * r], larg * .55, forca * .62, nivel + 1, sai, t, Math.min(1, t + .4)); } }
  };
  const raio = (a, b, op = {}) => { const s = []; galho(a, b, op.larg || .05, 1, op.nivel || 0, s, 0, 1, op.torto ?? .17, op.ramo ?? 1); raios.push({ s, t: 0, vida: op.vida || .75, forca: op.forca ?? 1, x: (a[0] * .35 + b[0] * .65) / Math.max(3, b[2] || 3) * 1.1, cl: op.cl ?? 1, corre: op.corre ?? .07 }); };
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
    cam0 = cam; const q0 = est.perto, alt = A > 1 ? 1180 - 440 * q0 : Math.min(1560, 800 / A) * (1 - .22 * q0), cy = A > 1 ? 610 - 120 * q0 : 690 - 110 * q0, cx = A > 1 ? 640 + 10 * q0 : 625 + 10 * q0, vis = vis0 = [cx + olhar.x * 14, cy, alt, 0];
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fc.f); gl.viewport(0, 0, W, H); gl.bindVertexArray(tri); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fundo);
    uso('cena', { uR: [W, H], uOff: off, uT: T, uFl: flash, uFx: fx, uChuva: est.chuva, uCam: est.cam, uBal: est.balanco, uPlano: est.plano, uLuz: est.luz, uVis: vis }); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (est.plano > .5) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const D = 6.2, f = 2 * D / (alt / 500), n = .5, z = 30, ry = olhar.x * .10 + Math.sin(T * .31) * .035 + est.cab * .4, rx = -olhar.y * .06, cyA = Math.cos(ry), sy = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx), R = [cyA, sX * sy, -cX * sy, 0, 0, cX, sX, 0, sy, -sX * cyA, cX * cyA, 0, 0, 0, 0, 1], Tm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, (640 - cx) / 500 + off[0] * 2, (cy - 600) / 500 + off[1] * 2, -D, 1], Pj = [f / A, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0], VP = mult(Pj, mult(Tm, R));
      uso('ele', { uVP: VP, uT: T, uVento: est.vento, uCab: [est.cabX, est.cab + olhar.x * .05, 0], uFl: flash, uFx: fx, uLuz: est.luz, uBoca: est.boca, uChuva: est.chuva, uLamina: est.lamina, uOlho: est.olho, uLente: est.lente });
      gl.uniform1i(U.ele.uC, 0); gl.uniform1i(U.ele.uN, 1); for (const [i, kk] of [[0, 0], [1, 1], [3, 3], [2, 2], [3, 4]]) { const p = pecas[i]; gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(p.va); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.cor); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.nor); gl.uniform4fv(U.ele.uCx, p.cx); gl.uniform1f(U.ele.uK, kk); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, 0); }
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(tri); uso('frente', { uR: [W, H], uOff: off, uT: T, uFl: flash, uChuva: est.chuva, uLuz: est.luz }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fr.f); gl.viewport(0, 0, fr.w, fr.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (raios.length) { const q = fitas(est, cam); gl.bindVertexArray(fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, fita.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fita.a.subarray(0, q * 5)); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); uso('raio', { uE: [2 / A, 2] }); gl.drawArrays(gl.TRIANGLES, 0, q); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fr.t); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fc.t);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.bindVertexArray(tri); uso('lente', { uR: [tela.width, tela.height], uCt: [est.x * u, tela.height - est.y * u], uOff: off, uT: T, uGotas: est.gotas, uNoite: est.noite, uExpl: est.expl, uSai: est.sai, uClarao: est.clarao, uPlano: est.plano, uFl: flash }); gl.uniform1i(U.lente.uC, 0); gl.uniform1i(U.lente.uB, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    est, prepara, baixa, cai, raio,
/* corte: um risco de relâmpago de ponta a ponta da tela, bem perto da câmera; "ang" em graus */
    corta(ang, px = 0, py = 0, op = {}) { const z = op.z || sorte(2.6, 4.2), A = innerWidth / innerHeight, c = cam0, R = Math.hypot(A, 1) * .75 * z / 1.25, g = ang * Math.PI / 180, X = px * A * .5 * z / 1.25 + c.x, Y = (py * .5 - c.h) * z / 1.25 + c.y, dx = Math.cos(g) * R * 1.15, dy = Math.sin(g) * R * 1.15, dz = sorte(-.8, .8); raio([X - dx, Y - dy, z - dz], [X + dx, Y + dy, z + dz], { larg: .034, vida: .42, torto: .035, ramo: .55, corre: .055, cl: .22, ...op }); },
    /* faísca presa na lâmina, em pixels da arte */
    faisca(y0, y1) { const z = 5, v = vis0, p = (x, y) => [((x - v[0]) / v[2]) * z / 1.25 + cam0.x, ((v[1] - y) / v[2] - cam0.h) * z / 1.25 + cam0.y, z]; raio(p(895 + sorte(-14, 14), y0), p(895 + sorte(-150, 150), y1), { larg: .016, vida: .38, torto: .16, cl: .05, corre: .05, nivel: 1 }); },
    /* explosão: raios saindo do meio da carta para todos os lados, inclusive na direção de quem olha */
    estoura(n = 11) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + sorte(-.2, .2), r = sorte(3.5, 6), z = 4.5, d = sorte(-3.2, 2.5); raio([0, .6, z], [Math.cos(a) * r, .6 + Math.sin(a) * r * .8, z + d], { larg: sorte(.05, .085), vida: sorte(.8, 1.15), nivel: 1, cl: i ? 0 : 1, corre: .10 }); } },
    async abre(x, y) { const ok = await prepara(); Object.assign(est, ZERO, { x, y }); if (!ok) return false; const m = App.movel, esc = Math.min(m ? 1 : devicePixelRatio || 1, (m ? 900 : 1500) / Math.max(innerWidth, innerHeight)); u = esc; tela.width = Math.round(innerWidth * esc); tela.height = Math.round(innerHeight * esc); solta(fc); solta(fr); const e = m ? .72 : .85; fc = alvo(Math.round(tela.width * e), Math.round(tela.height * e), true); fr = alvo(Math.round(tela.width * .6), Math.round(tela.height * .6), false, true); raios = []; flash = 0; t0 = App.agora; ativo = true; App.quadros.add(desenha); desenha(0, App.agora); return true; },
    fecha() { ativo = false; App.quadros.delete(desenha); if (gl) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  };
});
/* ---- a revelação ---- */
{
  const { sorte } = App, TAU = Math.PI * 2, azul = '#2f8dff', claro = '#dcf0ff', espera = (c, dt, ch, cada) => { c[ch] = (c[ch] || 0) + dt; let n = 0; while (c[ch] > cada) { c[ch] -= cada; n++; } return n; };
  /* gravações de um dublador japonês, no tom original (créditos em dados/creditos.js); os números são o volume da fala, para a boca acompanhar */
  const FALAS = {
    1: ['materazzi-voz-1', 'さあ、やってやるか', 'Beleza... bora resolver isso!', '016996666776310000002566751002998864796310'],
    2: ['materazzi-voz-2', 'おいおい…結構強そうだぜ', 'Opa, opa... até que você parece forte, hein?', '784345554445454421001100000000289752004866201277999616876995798886310'],
    3: ['materazzi-voz-3', '俺に勝とうなんて、10年早いぜ！', 'Me vencer? Volta daqui a dez anos!', '366779854543169843766799742996321100000002324777655566673169768854457620'],
    4: ['materazzi-voz-4', '遅い遅い！', 'Lento, lento!', '7997763149789988774299898787210'],
    5: ['materazzi-voz-5', 'ありゃりゃ、もう終わりかよ', 'Ih... já acabou?', '499754765751000000000164287877889898789976533299878886210']
  };
  App.efeitos.registrar('materazzi-relampago', {
    prepara: () => App.materazzi.prepara(), sons: ['vaelthar-chuva', 'materazzi-corte-1', 'materazzi-corte-2', 'materazzi-corte-3', 'materazzi-energia', 'vaelthar-raio', 'vaelthar-explode', 'materazzi-voz-1', 'materazzi-voz-2', 'materazzi-voz-3', 'materazzi-voz-4', 'materazzi-voz-5'],
    aura: `float a=N(dir*9.+vec2(t*1.3,-t*.9))*.6+N(dir*27.-t*1.9)*.4;float v=pow(1.-abs(2.*a-1.),10.);float ra=pow(N(dir*16.+t*.3)*N(dir*36.-t*.25)*2.5,2.5);float pu=.84+.16*sin(t*2.3);
      return vec3(.06,.34,1.)*(exp(-d*3.0)*.85*pu+v*exp(-d*1.3)*(.55+k*1.2)+ra*exp(-d*.75)*.55)+vec3(.80,.94,1.)*(exp(-d*13.)*.75*pu+v*exp(-d*3.4)*.7+ra*exp(-d*2.4)*.35);`,
    forca: 1.15, escuro: .90, brilho: 2.8, giro: { dur: .1, voltas: 0 }, carga: async () => { }, impacto() { },
    async cinematica(c, api) {
      const V = App.materazzi, S = V.est, P = c.P, F = c.F, R = c.ret, u = c.u, el = c.el.style, som = App.som, M = App.mistura, E = App.E, D = Math.hypot(innerWidth, innerHeight), dorme = App.esperar, calmo = k => k * k * (3 - 2 * k), k = api.carta, leg = App.$('#nero-fala');
      const cala = () => leg.classList.remove('sobe'), fala = async (n, extra) => { const [s, ja, pt, b] = FALAS[n]; App.fx(s, 1); App.$('b', leg).textContent = ja; App.$('span', leg).textContent = pt; leg.classList.add('eletrica', 'sobe'); let v = 0; await App.animar(b.length / 25, (e, q) => { const i = q * (b.length - 1), j = i | 0; v += (M(+b[j], +(b[j + 1] || 0), i - j) / 9 - v) * .45; S.boca = v * .95; extra?.(q, v); }, E.linear); App.animar(.15, e => { S.boca = v * (1 - e); }); cala(); };
      const corta = (ang, x, y, op, vol = .7) => { V.corta(ang, x, y, op); App.fx('materazzi-corte-' + (1 + (Math.random() * 3 | 0)), vol, sorte(.88, 1.2)); App.animar(.22, e => { S.treme = 9 * vol * (1 - e); }); };
      const ok = await V.abre(R.x, R.y); P.limpa(); som?.abaixa(.05, 1.4); F.aura = c.indice; F.tom = [.10, .42, 1]; F.tinge = .95; const e0 = F.escuro, f0 = F.forca;
      if (!ok) { api.mostraFrente(); som?.abaixa(1, .8); App.fx('vaelthar-explode', 1); App.clarao([.5, .8, 1.3], .9); F.forca = 1.2; F.escuro = .9; return; }
      /* 1. a carta some e sobra só a tempestade sobre as ruínas alagadas */
      App.fx('vaelthar-chuva', 1); App.animar(7.5, (e, q) => { S.cam = .42 * calmo(q); }, E.linear); App.animar(4, e => { S.chuva = .4 + .5 * e; S.gotas = .7 * e; }, E.linear);
      await App.animar(1.5, e => { S.noite = e; F.escuro = M(e0, 1, e); F.forca = f0 * (1 - e); k.s.alfa = 1 - e; k.s.esc = 1 - .12 * e; k.pinta(); }, calmo); S.noite = 1; el.visibility = 'hidden'; k.s.alfa = 1; k.s.esc = 1; api.mostraFrente(); F.forca = 0; F.escuro = 1;
      await dorme(1.1); V.cai(2.3, 10, { larg: .045, forca: .8 }); App.fx('vaelthar-raio', .4, 1.1); await dorme(1.5);
      /* 2. cortes de relâmpago riscam a tela: de um lado para o outro, de cima para baixo, cada vez mais rápido */
      const cortes = [[4, 0, .15], [176, .1, -.25], [88, -.45, 0], [-38, 0, 0], [-90, .4, 0], [32, .1, .1], [178, 0, .45], [65, -.2, 0], [-58, .3, 0], [3, 0, -.1], [92, .1, 0], [-25, 0, .2], [140, 0, 0], [-82, -.3, 0], [20, 0, -.2], [110, .2, 0]]; let pausa = .46;
      for (const [i, [a, x, y]] of cortes.entries()) { corta(a + sorte(-4, 4), x, y, { cl: i < 4 ? .34 : .20, larg: .026 + .0012 * i }, Math.min(1, .5 + i * .035)); await dorme(pausa); pausa = Math.max(.075, pausa * .82); }
      await dorme(.42);
      /* 3. o raio acerta o chão e explode: a água sobe e, no clarão, ele está lá */
      App.fx('vaelthar-explode', 1); V.cai(0, 4.2, { larg: .13, vida: .9, torto: .11, corre: .045 }); await dorme(.07); S.x = innerWidth / 2; S.y = innerHeight * .74; App.tremer(30, 1.2); S.treme = 16; App.animar(1.3, (e, q) => { S.expl = Math.max(.001, q); S.treme = 16 * (1 - q); }, E.linear).then(() => { S.expl = 0; });
      P.solta(170, i => { const a = -Math.PI * sorte(.08, .92), v = sorte(260, 1250) * u; return { x: S.x + sorte(-60, 60) * u, y: S.y, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v, ar: .9, g: 1250 * u, vida: sorte(.7, 1.7), tam: i % 4 ? sorte(1.6, 5) * u : 2.2 * u, tipo: i % 4 ? 'ponto' : 'faisca', cor: i % 3 ? claro : azul, alfa: .85 }; });
      await App.animar(.13, e => { S.clarao = .95 * e; }, E.linear); S.plano = 1; S.luz = .55; S.vento = 1.5; S.lamina = 1; S.olho = 1; S.cab = -.05; App.animar(1.1, e => { S.clarao = .95 * (1 - e) ** 2; }, E.sai); App.animar(2.6, e => { S.vento = 1.5 - 1.1 * e; S.luz = .55 + .38 * e; S.cab = -.05 * (1 - e); S.olho = 1 - .5 * e; }, E.sai); App.fx('materazzi-energia', .8);
      for (const [i, a] of [[0, 20], [1, 160]]) V.corta(a, i ? .5 : -.5, .2, { cl: .3, vida: .6 });
      /* faíscas correm pela lâmina o tempo todo em que ele está na tela */
      let vivo = true; (async () => { while (vivo) { V.faisca(sorte(40, 480), sorte(20, 620)); await dorme(sorte(.07, .22)); } })();
      App.animar(9.5, e => { S.perto = e; }, calmo); await dorme(.9); dorme(.5).then(() => App.animar(.75, (e, q) => { S.lente = Math.min(.998, Math.max(.002, q)); }, E.linear).then(() => { S.lente = 0; }));
      await fala(1, q => { S.cab = .04 * Math.sin(q * 3.1); }); await dorme(.35); V.cai(-2.6, 7, { chao: -2.5, larg: .05, cl: .6 }); App.fx('vaelthar-raio', .45, 1.15); await dorme(.3);
      await fala(2, q => { S.cab = -.05 * Math.sin(q * 3.1); S.cabX = .03 * Math.sin(q * 3.1); }); await dorme(.3); V.cai(2.9, 6.5, { chao: -2.5, larg: .05, cl: .6 }); App.fx('vaelthar-raio', .45, 1.25); App.animar(.75, (e, q) => { S.lente = Math.min(.998, Math.max(.002, q)); }, E.linear).then(() => { S.lente = 0; });
      await dorme(.35); await fala(3, (q, v) => { S.cabX = -.05 * Math.sin(q * 3.1); S.olho = .5 + .5 * v; }); await dorme(.25);
      /* 4. "Lento, lento!": ele corta a tela inteira e tudo explode na carta */
      App.fx('materazzi-energia', .9, 1.25); App.animar(.9, e => { S.lamina = 1 + 1.6 * e; S.olho = 1 + .6 * e; S.vento = .4 + 1.2 * e; S.luz = .93 + .2 * e; }); await fala(4);
      const fim = [[24, 0, .05], [156, 0, -.05], [-62, .1, 0], [90, 0, 0], [0, 0, 0]]; for (const [a, x, y] of fim) { corta(a, x, y, { larg: .055, cl: .45, vida: .7 }, .95); await dorme(.085); } vivo = false; await dorme(.22);
      S.x = R.x; S.y = R.y; App.fx('vaelthar-explode', 1); V.estoura(13); som?.abaixa(1, 1.2); App.tremer(36, 1.4); S.treme = 14;
      await App.animar(.14, e => { S.clarao = .95 * e; S.gotas = .7 * (1 - e); }, E.linear); el.visibility = ''; App.animar(1.0, e => { S.clarao = .95 * (1 - e) ** 2; S.treme = 14 * (1 - e); }, E.sai); App.animar(1.5, (e, q) => { S.expl = Math.max(.001, q); }, E.linear); dorme(.35).then(() => App.animar(2, (e, q) => { S.sai = Math.max(.001, q); }, E.linear)).then(() => V.fecha());
      P.anel({ x: R.x, y: R.y, ate: D * .7, vida: 1.2, cor: azul, larg: 60 * u }); P.anel({ x: R.x, y: R.y, ate: D * .46, vida: 1.5, cor: claro, larg: 10 * u, t: -.12 });
      P.solta(200, i => { const a = sorte(TAU), v = sorte(180, 1400) * u; return { x: R.x + Math.cos(a) * 24, y: R.y + Math.sin(a) * 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100 * u, ar: 1.6, g: i % 3 ? 500 * u : 60 * u, vida: sorte(.8, 2.2), tam: i % 3 ? 2 * u : sorte(5, 13) * u, tipo: i % 3 ? 'faisca' : 'caco', gr: sorte(-8, 8), cor: i % 4 === 0 ? '#ffffff' : i % 2 ? azul : claro }; });
      App.animar(1.9, (e, q) => { const x = Math.max(0, (q - .15) / .85); F.forca = 1.15 * Math.min(1, x * 2.5) + .7 * Math.sin(Math.PI * x); F.escuro = 1 - .10 * e; });
      await App.animar(1.5, e => { k.s.esc = M(.35, 1, e); k.pinta(); el.setProperty('--rz', M(9, 0, e) + 'deg'); }, E.saiForte); el.setProperty('--rz', '0deg'); await fala(5); await dorme(.35); leg.classList.remove('eletrica');
    },
    /* relâmpagos correm pela moldura e de vez em quando saltam para fora */
    continuo(c, dt) {
      const R = c.ret; c.f = (c.f || 0) + dt * .5; for (let n = espera(c, dt, 'b', .06); n--;) for (const o of [0, .5]) { const s = c.f + o, l = .11; c.P.raio({ pts: Array.from({ length: 9 }, (_, i) => c.P.contorno(R, s + l * i / 8, sorte(-2, 12) * c.u)), cor: Math.random() < .35 ? '#ffffff' : azul, larg: 1.5 * c.u, vida: sorte(.07, .14) }); }
      for (let n = espera(c, dt, 'k', .9); n--;) { const a = c.P.contorno(R, Math.random(), 0), l = sorte(90, 230) * c.u, b = { x: a.x + a.nx * l + sorte(-50, 50) * c.u, y: a.y + a.ny * l + sorte(-50, 50) * c.u }; for (const [cor, larg] of [[azul, 3], ['#ffffff', 1]]) c.P.raio({ pts: c.P.quebrado(a, b, 18 * c.u, 9), cor, larg: larg * c.u, vida: .2 }); c.P.solta(6, () => ({ x: b.x, y: b.y, vx: sorte(-200, 200) * c.u, vy: sorte(-200, 200) * c.u, ar: 2, vida: sorte(.2, .6), tam: 1.6 * c.u, tipo: 'faisca', cor: claro })); }
      for (let n = espera(c, dt, 'a', .022); n--;) c.P.solta(1, () => { const v = sorte(1050, 1500) * c.u; return { x: R.x + sorte(-1, 1) * (R.l + 420 * c.u), y: R.y - R.a - sorte(120, 320) * c.u, vx: -v * .10, vy: v, vida: sorte(.75, 1.15), tam: sorte(.8, 1.5) * c.u, tipo: 'faisca', cor: Math.random() < .3 ? '#cfe4ff' : '#5f8fd8', alfa: .38 }; });
      for (let n = espera(c, dt, 's', .7); n--;) c.P.solta(1, () => { const p = c.P.contorno(R, Math.random(), 0); return { x: p.x, y: p.y, tipo: 'estrela', tam: sorte(20, 54) * c.u, vida: .6, cor: claro }; });
    }
  });
}
