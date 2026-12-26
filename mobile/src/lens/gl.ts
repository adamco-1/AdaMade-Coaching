import {pace} from '../lib/pace';
/* Liquid glass for the Lens screens, in the browser (WebGL 2). One shader draws all that the glass can bend: the page and the foil tiles.
   The page is painted twice. Page A is what you see. Page B is what you can only read through the glass.
   The plain versions for iPhone and Android are in Plain.tsx. */
const HEAD = `#version 300 es
precision highp float;precision highp int;
out vec4 O;
uniform vec2 uRes,uPx;uniform float uDpr,uTime,uMar,uOrg; /* uMar: how far the room goes on past the sides of the screen. uOrg: the same, in a pass that draws the room */uniform vec3 uPal[4],uShade,uInk,uAcc;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .55*noise(p)+.3*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7);}
vec3 pal(float a){float t=fract(a)*4.;return t<1.?mix(uPal[0],uPal[1],smoothstep(0.,1.,t)):t<2.?mix(uPal[1],uPal[2],smoothstep(0.,1.,t-1.)):t<3.?mix(uPal[2],uPal[3],smoothstep(0.,1.,t-2.)):mix(uPal[3],uPal[0],smoothstep(0.,1.,t-3.));}
/* a box with a continuous corner (60 per cent smoothing) */
float sq(vec2 p,vec2 b,float r){r*=1.6;vec2 q=abs(p)-b+r,m=max(q,0.);return pow(pow(m.x,3.5)+pow(m.y,3.5),1./3.5)+min(max(q.x,q.y),0.)-r;}

vec2 at(){return vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr-vec2(uOrg,0.);}
vec2 room(vec2 p){return vec2((p.x+uMar)/(uRes.x+2.*uMar),1.-p.y/uRes.y);}
vec3 tx(sampler2D t,vec2 p){return texture(t,room(p)).rgb;}
`;
/* pass 1: the page and the foil tiles, once as you see them and once as the glass sees them */
/* how a tile looks. The scene uses it for a tile that lies there, and FLY for a tile in the air */
const TILEGL = `uniform float uCell;uniform sampler2D uM,uX,uF;uniform vec3 uS1,uS2,uHand,uLampC;
uniform vec3 uCs;                     /* tile: width, height, corner */
uniform vec4 uLamp;                   /* x, y, power, radius */
uniform mat3 uH[3];uniform vec4 uC[3],uD[3],uE[3],uBb[3],uP[3]; /* uP: place, where the roll stands, how thick it is. uE.w: the way it rolls */
/* q: the place on the sheet. n: how the sheet leans there. j: how much it is seen from the side. bk: you see its back. cv: soft edge of the roll. sh: shade. un: the sheet is rolled away here, so you see what lies under it */
/* the wave of light on the finish screen: centre, how far it has come, how bright. Behind it lies the finished tile, in the next place of the list */
uniform vec4 uSw;float gS=0.;float front(vec2 p){return length((p-uSw.xy)*vec2(.86,1.))-uSw.z;}
struct Hit{vec2 q;vec2 n;float j;float bk;float cv;float sh;float un;};
/* a foil tile: paper, foil lines that catch the light, an engraved figure, ink and handwriting */
vec4 shade(int i,Hit h){
  vec4 C=uC[i],D=uD[i],E=uE[i];C.x+=gS;C.w=mix(C.w,1.,gS);vec2 q=h.q;float th=length(h.n)*(h.n.x<0.?-1.:1.),jx=h.j;bool rev=h.bk>.5;
  vec2 hs=uCs.xy*.5;float bl=C.z,d=sq(q,hs,uCs.z),px=(D.w>1.5||hs.x-abs(q.x)<hs.y-abs(q.y)?jx:1.)/E.x,w=.5*px+bl*9.,a=1.-smoothstep(-w,w,d);a*=h.cv;if(a<=0.)return vec4(0.);
  vec2 t=D.xy+h.n*.8,n=q/uCs.xy,cq=q;
  vec3 c=mix(uS1,uS2,clamp(n.y+.5+n.x*.35-t.y*.35,0.,1.));
  vec2 cell=vec2(mod(C.x,4.),floor(C.x/4.)),cu=clamp(vec2(cq.x/uCs.x+.5,(cq.y+hs.y)/uCell),.003,.997),uv=(cell+cu)/vec2(4.,2.);
  bool in2=h.un>.5;float lod=bl*4.6+log2(jx)*.8;
  /* the light stands still in the room, so its reflection runs over the tile when the tile turns */
  vec2 a1=(n-vec2(.35,-.10)-t*vec2(.75,.6))*vec2(3.0,3.4),a2=(n-vec2(-.40,.0)-t*vec2(.55,.7))*vec2(4.2,4.2),a3=(n-vec2(.02,-.44)-t*vec2(.95,.5))*vec2(4.4,5.6);
  float m=1.15*exp(-dot(a1,a1))+.9*exp(-dot(a2,a2))+.8*exp(-dot(a3,a3)),lit=C.w;
  float hu=n.y*.55+n.x*.30+t.x*.60-t.y*.3+C.x*.11,ln,area=1.;
  if(E.y<-.5&&!rev){ /* a rest day is a moon of foil: rings, with light that turns like light on a record */
    vec2 o=q-vec2(0.,-26.);float r=length(o),an=atan(o.y,o.x);area=1.-smoothstep(83.,84.5,r);ln=smoothstep(.40,.08,abs(fract(r/4.6+.12*sin(an*3.+C.x))-.5));
    float f=an+t.x*3.2+t.y*1.6;m=.16+pow(.5+.5*cos(2.*(f-.9)),7.)*1.15+.35*pow(.5+.5*cos(f*3.+1.),9.);hu=an/6.283+t.x*.6+r*.0022;ln*=smoothstep(10.,16.,r);
  }else{float f=q.y*.285+5.6*noise(q*.0155+C.x*3.1)+1.1*sin(q.x*.028+C.x*2.);ln=smoothstep(.40,.10,abs(fract(f)-.5));}
  ln=mix(ln,.45,smoothstep(0.,.3,bl));vec3 fo=pal(hu+m*.10);
  /* the lines run right up to the outline, and stop under it */
  float k=in2?.22:1.,L=ln*m*lit*k*area*(1.-smoothstep(-1.9,-1.1,d)),S=m*(.35+.65*lit)*k*area;
  c+=fo*(L*1.25+S*(.20+.5*bl)*lit+S*.04);if(rev)c=mix(uS1,uS2,.3)+fo*(D.w>1.5?(.16+.42*ln)*(.55+.8*m):(.08+.24*ln)*(.45+.7*m));
  /* the engraved figure sits a little above the paper, so it moves less than the foil */
  if(E.y>-.5&&!in2&&!rev){vec2 fq=cq+t*vec2(-7.,-5.);vec2 fu=vec2((E.y+clamp(fq.x/uCs.x+.5,.004,.996))/4.,clamp((fq.y+hs.y)/uCell,.004,.996));vec4 f=textureLod(uF,fu,lod);
    float cov=f.a*(1.-smoothstep(208.,292.,fq.y+hs.y))*smoothstep(.0,.03,.5-abs(fq.x/uCs.x)),tn=f.a>.01?f.r/f.a:0.;
    vec2 g=mat2(.7071,-.7071,.7071,.7071)*fq*2.45;float ht=.5+.25*(sin(g.x)+sin(g.y));tn=mix(tn,smoothstep(ht-.24,ht+.24,tn),.52*(1.-smoothstep(0.,.25,bl)));
    float dim=.55+.45*lit;vec3 fc=mix(vec3(.045,.038,.07),mix(uInk,vec3(1.),.3)*.95*dim,tn);
    fc=mix(fc,fc*(fo*1.1+.25),clamp(m*.55*lit*tn,0.,.55));c=mix(c,fc,cov);}
  vec3 M=textureLod(uM,uv,lod).rgb;if(in2)M=textureLod(uX,uv,lod).rgb;if(rev)M=vec3(0.);
  /* foil pictures, ink, then the hand */
  vec3 ic=fo*(.42+1.0*m*lit)+.10*lit;c=mix(c,mix(mix(uInk,c,.62),ic,.25+.75*lit),M.b);
  c=mix(c,uInk,M.r);float rv=smoothstep(0.,9.,D.z*E.z+14.-(cq.x+hs.x)+(cq.y+hs.y-330.)*.35);if(uSw.w>.001)rv=1.-gS;c=mix(c,in2?uAcc:uHand,M.g*(in2?1.:rv));
  /* the edge catches the same light */
  float sw=n.x*.8+n.y*.45-t.x*1.5+.62;c+=.055*exp(-sw*sw*26.);
  /* bent paper: the back of the roll catches the lamp on top, and the sheet under it lies in its shade */
  if(rev)c*=.42+.58*pow(max(cos(th-.35),0.),.8);else c*=1.-.42*(1.-cos(th));
  c*=1.-h.sh;
  /* the outline lies on top of everything that is printed on the tile */
  float rim=1.-smoothstep(.55*px,1.25*px+bl*8.,abs(d+.95)),g1=max(dot(normalize(q/hs+1e-4),normalize(vec2(.75,-.65)+t*1.4)),0.);
  c=mix(c,mix(uS1,uS2,.35)+mix(uInk,fo,.35)*(.30+.62*g1*g1*g1),rim*(1.-.6*min(bl*1.4,1.)));
  return vec4(c*a,a)*C.y;
}`;
const SCENE = HEAD + TILEGL + `uniform float uMix,uIns,uAir;uniform sampler2D uA,uB,uFly,uFar;
vec3 eye(int i,vec2 p,out vec3 o){o=uH[i]*vec3(0.,0.,-1100.);return uH[i]*vec3(p-uP[i].xy,1100.);}
vec2 turn(vec2 v,vec2 e){return vec2(dot(v,e),dot(v,vec2(-e.y,e.x)));}
/* where the eye meets the paper at p. The paper is flat up to the line F, and there it rolls up towards you on a roll with radius r, so that you see its foil back */
bool meet(int i,vec2 p,out Hit h){
  vec3 o,d=eye(i,p,o);float t=-o.z/d.z;h=Hit(o.xy+t*d.xy,vec2(0.),1.,0.,1.,0.,0.);if(t<=0.)return false;
  float F=uP[i].z,r=uP[i].w;if(F>900.)return true;vec2 hs=uCs.xy*.5,e=vec2(cos(uE[i].w),sin(uE[i].w)),k=vec2(e.x,-e.y);float u=dot(h.q,e);
  bool in0=uD[i].w<.5||sq(h.q,hs,uCs.z)<-1.6; /* when a tile shows its other side, the roll stays inside the outline */
  o.xy=turn(o.xy,e);d.xy=turn(d.xy,e);vec2 a=vec2(o.x-F,o.z+r),b=d.xz;float A=dot(b,b),B=dot(a,b),D=B*B-A*(dot(a,a)-r*r),lim=dot(hs,abs(e));
  if(D>0.&&in0){float s=sqrt(D);for(int n=0;n<2;n++){float T=(-B+(n==0?-s:s))/A;vec2 P=a+T*b;float f=atan(P.x,P.y);if(f<0.)f+=6.28318;vec2 q=turn(vec2(F+r*f,o.y+T*d.y),k);
    if(sq(q,hs,uCs.z)<.4){h.q=q;h.n=(n==0?f-3.14159:f)*e;h.bk=n==0?1.:0.;h.j=clamp(r/max(sqrt(D/A),1.),1.,6.);h.sh=n==0?0.:.5;return true;}}}
  float in1=smoothstep(-lim,-lim+30.,F);if(u>F){h.un=1.;h.sh=.42*in1*exp(-(u-F-r*.6)/(r*1.3));}else h.sh=.42*exp(-(F-u)/(r*.9));return true;}
vec4 tile(int i,vec2 p,float ins){
  vec4 bb=uBb[i];if(uC[i].y<.002||uD[i].w>1.5||p.x<bb.x||p.y<bb.y||p.x>bb.z||p.y>bb.w)return vec4(0.);
  Hit h;if(!meet(i,p,h)||(h.un>.5&&uD[i].w<.5))return vec4(0.);gS=uSw.w>.001?step(front(p),0.):0.;return shade(i,h);
}
/* how much of a tile is still flat, for its shadow */
float wide(int i){return uD[i].w>.5?1.:clamp(uP[i].z/uCs.x+.5,.1,1.);}
vec3 page(vec2 p,float ins){vec2 q=clamp(p/uRes,.0005,.9995);vec3 a=texture(uA,q).rgb;if(ins<.5&&uMix<=0.)return a;return mix(a,texture(uB,q).rgb,ins>.5?1.:uMix);}
vec3 scene(vec2 p,float ins){
  vec3 c=page(p,ins);float l=0.;
  if(uLamp.z>0.){vec2 v=p-uLamp.xy;l=uLamp.z*exp(-dot(v,v)/(uLamp.w*uLamp.w));c=c*(1.+l*.85)+uLampC*l*.20;}
  for(int i=0;i<3;i++){
    if(uC[i].y<.002||uD[i].w>1.5)continue;vec4 bb=uBb[i];if(p.x<bb.x-60.||p.x>bb.z+60.||p.y>bb.w+80.||p.y<bb.y-60.)continue;
    vec3 o,h=eye(i,p-vec2(0.,20.),o);float t=-o.z/h.z;if(t>0.){float s=(1.-smoothstep(-34.,46.,sq(o.xy+t*h.xy+vec2(cos(uE[i].w)*uCs.x*.5*(1.-wide(i)),0.),uCs.xy*.5*vec2(wide(i),1.),uCs.z*min(1.,wide(i)*1.4))))*uC[i].y*(1.-uC[i].z);c*=mix(vec3(1.),uShade,s*.8);}
    vec4 q=tile(i,p,ins);
    if(uLamp.z>0.)q.rgb*=.80+.62*l;c=c*(1.-q.a)+q.rgb;}
  /* the tiles in the air, with their soft shade under them */
  if(uAir>.5){vec2 u=room(p);float s=0.;for(int n=0;n<9;n++){float a=float(n)*2.4,r=sqrt(float(n))*8.;s+=texture(uFar,u-vec2(cos(a)*r,sin(a)*r-26.)/uRes*vec2(1.,1.)).a;}
    c*=mix(vec3(1.),uShade,s/9.*.6);vec4 q=texture(uFly,u);c=c*(1.-q.a)+q.rgb;}
  return c;
}
void main(){O=vec4(scene(at(),uIns),1.);}`;
/* a tile in the air is a net of points (fly.ts). V puts it in the room, F gives it the same foil and ink as a tile that lies there */
const FLYV = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec2 a;layout(location=1) in vec3 aP;layout(location=2) in vec2 aQ;layout(location=3) in vec3 aN;
uniform mat3 uH[3];uniform vec4 uP[3],uE[3];uniform vec2 uRes;uniform float uSlot,uMar;out vec2 vQ;out vec3 vN,vP,vB;
void main(){int i=int(uSlot+.5);float s=uE[i].x;mat3 R=transpose(uH[i])*s;vec3 p=R*aP*s;vQ=aQ;vN=R*aN;vB=aN;vP=p-vec3(0.,0.,-1100.);
  float Z=max(1100.+p.z,60.),k=1100./Z;vec2 q=uP[i].xy+p.xy*k;gl_Position=vec4(((q.x+uMar)/(uRes.x+2.*uMar)*2.-1.)*Z,(1.-q.y/uRes.y*2.)*Z,(1.-140./Z)*Z,Z);}`;
const FLYF = HEAD + TILEGL + `uniform float uSlot;in vec2 vQ;in vec3 vN,vP,vB;
void main(){
  int i=int(uSlot+.5);vec2 p=at(),e=vQ;float A=uC[i].y;
  if(e.x>1000.){float u=clamp(e.x-2000.,0.,1.),w=max(1.-e.y*e.y,0.),f=1.-u;vec3 c=mix(vec3(1.),pal(.05+u*.5),.35+.5*u);float g=vB.x*f*(pow(w,9.)*1.5+.34*w*w)*smoothstep(0.,.06,u);O=vec4(c*min(g,1.),g*.35)*A;return;}
  vec2 dx=dFdx(e),dy=dFdy(e);vec3 N=normalize(vN),W=normalize(vP);bool bk=dot(N,W)<0.;vec3 M=bk?-N:N; /* M goes away from the eye */
  float jx=max(abs(dx.x),abs(dy.x)),jy=max(abs(dx.y),abs(dy.y)),px=uDpr*uE[i].x;
  Hit h=Hit(e,vec2(0.),clamp(max(jx,jy)*px,1.,9.),bk?1.:0.,1.,0.,0.);vec3 B=normalize(vB)*(bk?-1.:1.);h.n=clamp(-B.xy*1.25,-1.6,1.6);
  /* light from the upper left, in front of the sheet. A sheet that turns away gets darker, and one that turns to the light flashes */
  vec3 T=normalize(vec3(-.42,-.72,-.62));float li=max(dot(-M,T),0.),sp=pow(max(dot(reflect(W,M),T),0.),22.);
  float bent=smoothstep(.0,.25,1.-abs(B.z)+length(B.xy)*.35);h.sh=mix(0.,1.-(.64+.84*li),bent);
  vec4 c=shade(i,h);if(c.a<.02)discard;c.rgb+=pal(e.y*.002+M.x*.5+M.y*.4)*(sp*.8+.07)*bent*c.a;
  float l=0.;if(uLamp.z>0.){vec2 v=p-uLamp.xy;l=uLamp.z*exp(-dot(v,v)/(uLamp.w*uLamp.w));c.rgb*=.80+.62*l;}O=c;}`;
/* pass 2: one piece of glass on top of it */
const LENS = HEAD + `uniform sampler2D uS0,uSee;uniform vec4 uJ;uniform float uEgg;uniform vec3 uLampC;uniform vec4 uLamp;
uniform vec4 uG,uBall;uniform float uPw;                 /* centre, size, on | enlarge, glow, fill, level | light round it */
vec3 see(vec2 p,float ins){p=clamp(p,vec2(.5-uMar,.5),uRes+vec2(uMar,0.)-.5);return ins>.5?tx(uSee,p):tx(uS0,p);}
/* the sides of the screen are curved glass, measured from Adam's video. uRim: how wide the glass is, how far it bends the light, where it ends at the bottom, its middle.
   Close to the side the light bends more, red the least and blue the most, so the picture is squeezed, soft and coloured there, and it shows what lies past the side.
   uWave: a curved front of the same glass that runs over the picture. Place, width, strength, direction. uSwell: how much more the left and the right side bend */
uniform vec4 uRim,uWave;uniform vec2 uSwell;
/* the wave of light bends what it passes, and leaves a soft trail of colour. uSwT: the middle of the tile and its half size */
uniform vec4 uSw,uSwT;
vec3 sweep(vec2 p){
  vec2 k=vec2(.86,1.),q=(p-uSw.xy)*k;float l=max(length(q),1.),d=l-uSw.z;vec2 g=normalize(q/l*k);float near=exp(-d*d/1500.)*uSw.w,s=d<0.?-1.:1.;vec3 c=vec3(0.);
  for(int i=0;i<5;i++){vec2 o=g*near*s*(20.+(float(i)-2.)*5.5);c+=vec3(see(p+o*1.18,0.).r,see(p+o,0.).g,see(p+o*.82,0.).b)*.2;}
  float A=1.-smoothstep(-5.,3.,sq(p-uSwT.xy,uSwT.zw,uSwT.w*.21));
  vec3 li=vec3(1.,.97,.92)*exp(-abs(d)/2.)*.85+vec3(1.,.80,.62)*exp(-pow((d+9.)/11.,2.))*.40+vec3(1.,.48,.62)*exp(-pow((d+27.)/17.,2.))*.30+vec3(.56,.40,.96)*exp(-pow((d+54.)/26.,2.))*.26+vec3(.36,.72,.95)*exp(-pow((d-10.)/9.,2.))*.22;
  li*=uSw.w*(A+.10*exp(-abs(d)/40.));return c+li*(1.-c*.62);
}
vec3 rim(vec2 p){
  if(uSw.w>.001)return sweep(p);if(uRim.x<1.)return see(p,0.);
  bool L=p.x<uRes.x*.5;float sd=L?-1.:1.,sw=L?uSwell.x:uSwell.y,d=min(p.x,uRes.x-p.x),my=1.-smoothstep(uRim.z-10.,uRim.z+12.,p.y),g=clamp(1.-d/(uRim.x*(1.+.55*sw)),0.,1.);g*=g*my;
  float A=uRim.y*(1.+.5*sw)*g*sd,B=0.,W=0.,r=0.;if(uWave.z>.001){float y=p.y-uRim.w;r=(p.x-uWave.x+uWave.w*(y*y*.0011-5.*sin(y*.045)))/uWave.y;W=uWave.z*my*exp(-r*r)*smoothstep(-1.02,-.86,y/(uRim.z-uRim.w));B=-W*r*uWave.y*1.15;}
  if(abs(A)+W*4.<.05)return see(p,0.);
  vec3 c=vec3(0.),s=vec3(0.);float j=(hash(p*1.7)-.5)/14.;
  for(int i=0;i<14;i++){float f=(float(i)+.5)/14.+j;vec3 m=clamp(vec3(1.6-3.2*f,1.-abs(f-.5)*2.4,3.2*f-1.6),0.,1.);float k=.74+.52*f;c+=see(vec2(p.x+A*k+B*(.3+1.4*f),uRim.w+(p.y-uRim.w)*(1.+.2*g*k)),0.)*m;s+=m;}
  c/=s;if(W>0.)c+=pal(.1+r*.18)*W*(.07*exp(-r*r)+.34*exp(-pow((r*uWave.w+.75)*5.,2.))+.12*exp(-pow((r*uWave.w-.9)*7.,2.)));return c;
}
vec3 ball(vec2 p,vec3 back){
  vec4 g=uG;if(g.w<.5||g.z<1.)return back;vec2 d=p-g.xy;float R=g.z;
  if(length(d)>R*1.9+20.)return back;
  /* soft glass: longer the way it goes, flatter across, and a little heavier in front. uJ: direction, length, height */
  vec2 dir=uJ.xy;float al=dot(d,dir);vec2 e=dir*(al/uJ.z)+(d-dir*al)/(uJ.w*(1.+uEgg*clamp(al/R,-1.2,1.2)));float L=length(e),rr=min(L/R,1.);
  back*=mix(vec3(1.),uShade,smoothstep(R*1.55,R*.72,length(d-vec2(0.,R*.3)))*mix(.8,.42,smoothstep(50.,170.,R))*.4);back+=pal(atan(d.y,d.x)/6.283+.1)*exp(-max(L-R,0.)/(R*.26))*.12*(1.+2.*uPw);
  if(L>R+1.)return back;
  vec2 u=L>.001?e/L:vec2(0.);float q=rr*rr*rr;q*=q;float z=sqrt(max(1.-rr*rr,0.)),mg=uBall.x;vec3 col=vec3(0.),sum=vec3(0.);float j=(hash(p)-.5)*.1;
  for(int i=0;i<6;i++){float f=(float(i)+.5)/6.+j;vec3 m=clamp(vec3(1.6-3.2*f,1.-abs(f-.5)*2.4,3.2*f-1.6),0.,1.);float b=rr*(mg-(1.7+(f-.5)*.62)*q*q*(.55+.45*q));col+=see(g.xy+u*R*b,1.)*m;sum+=m;}col/=sum;
  col+=uAcc*.035+pal(.2+u.x*.2)*.05*(1.-z);
  if(uLamp.z>0.){col+=uLampC*(.05+.20*pow(rr,3.))*min(uLamp.z,1.);back+=uLampC*exp(-max(L-R,0.)/(R*.6))*.26*uLamp.z;}
  vec3 liq;float hz=fbm(e/R*(uBall.w<1.5?.95:1.4)+vec2(uTime*.1,0.));
  if(uBall.w<1.5){liq=mix(uPal[0],uPal[1],smoothstep(.34,.66,hz));liq=mix(liq,uPal[2],.45*smoothstep(.55,1.,rr)*(.5+.5*sin(atan(u.y,u.x)+uTime*.2)));liq*=mix(1.02,1.,rr*rr);} /* the rest clock keeps to two colours, so the time stays easy to read */
  else liq=pal(.5+.18*sin(uTime*.35)+.5*hz+L/R*.25);float ring=smoothstep(.2,.92,rr)*smoothstep(1.,.9,rr);
  float sy=mix(1.12,-1.12,uBall.w)*R+R*.035*sin(d.x/R*5.+uTime*1.1)+R*.02*sin(d.x/R*9.-uTime*1.7),wet=uBall.w>1.5?1.:smoothstep(-1.2,1.2,d.y-sy);
  col=mix(col,liq,clamp(ring*uBall.y+uBall.z*wet*(uBall.w<1.5?.90:.42+.58*smoothstep(0.,1.,rr)),0.,1.)*.92);if(uBall.w<1.5)col+=.35*uBall.z*exp(-abs(d.y-sy)*.55)*z;
  col*=1.-.08*smoothstep(.5,.97,rr)*(.35+.65*clamp(.5+.6*u.y,0.,1.));
  float fr=pow(1.-z,3.);col=mix(col,vec3(1.),fr*.32*(.35+.65*max(dot(u,vec2(-.5,-.86)),0.)));
  vec3 n=vec3(u*rr,z);col+=.9*pow(max(dot(n,normalize(vec3(-.42,-.76,.5))),0.),34.)+.3*pow(max(dot(n,normalize(vec3(.5,.74,.44))),0.),40.);
  float ed=smoothstep(.945,.985,rr);col=mix(col,vec3(1.),ed*(.30+.55*max(dot(u,normalize(vec2(-.5,-.86))),0.)+.25*max(dot(u,normalize(vec2(.5,.86))),0.)));
  return mix(back,col,smoothstep(1.+.75/R,1.-.75/R,L/R));
}
void main(){vec2 p=at();vec3 c=ball(p,rim(p));c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/150.;O=vec4(c,1.);}`;
export type Uniforms = Record<string, number | number[]>;
export type GL = ReturnType<typeof glass>;
const TEX = ['uA', 'uB', 'uM', 'uX', 'uF', 'uS0', 'uSee', 'uFly', 'uFar'];
/* the tiles in the air: for each one its place in the list, and its points (8 numbers for each point) */
export type Air = {v: Float32Array; parts: {slot: number; from: number; n: number; soft?: boolean}[]};
export function glass(cv: HTMLCanvasElement, W: number, H: number, DPR: number, still: boolean) {
  const g = cv.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'}); if (!g) return null;
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U: Record<string, [WebGLUniformLocation, number]>[] = [], P: WebGLProgram[] = [];
  const FULL = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const build = (vert: string, src: string) => {
    const p = g.createProgram()!; let h!: WebGLShader; for (const [t, s] of [[g.VERTEX_SHADER, vert], [g.FRAGMENT_SHADER, src]] as const) { h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn(g.getShaderInfoLog(h) || g.getProgramInfoLog(p)); return false; }
    const m: Record<string, [WebGLUniformLocation, number]> = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i)!; m[a.name] = [g.getUniformLocation(p, a.name)!, a.type]; } P.push(p); U.push(m); g.useProgram(p); TEX.forEach((t, i) => m[t] && g.uniform1i(m[t][0], i)); return true;
  };
  if (!build(FULL, SCENE) || !build(FULL, LENS)) { g.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  const T = TEX.map((_, i) => { const x = g.createTexture()!; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); const mip = i > 1 && i < 5; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); if (mip) g.generateMipmap(g.TEXTURE_2D); return x; }), F = [5, 6].map(() => g.createFramebuffer());
  let d = DPR, clock = 3, last = '', was = 0, mar = 0;
  const wideW = () => cv.width + 2 * Math.round(mar * d);
  const size = () => { cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.viewport(0, 0, cv.width, cv.height); [5, 6].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + t); g.bindTexture(g.TEXTURE_2D, T[t]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, wideW(), cv.height, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, F[i]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T[t], 0); }); g.bindFramebuffer(g.FRAMEBUFFER, null); if (sky) sky.size(); last = ''; };
  /* the sky: made the first time that a tile flies. Smooth edges come from four samples for each pixel */
  type Sky = {size: () => void; draw: (a: Air, u: Uniforms) => void}; let sky: Sky | null = null, bad = false;
  const open = (): Sky | null => { if (sky || bad) return sky; if (!build(FLYV, FLYF)) { bad = true; return null; }
    const fb = g.createFramebuffer(), rb = g.createRenderbuffer(), db = g.createRenderbuffer(), one = g.createFramebuffer(), low = g.createFramebuffer(), va = g.createVertexArray(), bf = g.createBuffer(); let room = 0;
    g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, bf); [[1, 3, 0], [2, 2, 12], [3, 3, 20]].forEach(([l, c, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, 32, o); }); g.bindVertexArray(null);
    const size = () => { const w = wideW(), h = cv.height, n = Math.min(w * h > 1.8e6 ? 2 : 4, g.getParameter(g.MAX_SAMPLES)); /* a very sharp screen needs less */ g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.RGBA8, w, h); g.bindRenderbuffer(g.RENDERBUFFER, db); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.DEPTH_COMPONENT24, w, h); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, rb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, db);
      ([[7, one, w, h], [8, low, Math.max(1, w >> 3), Math.max(1, h >> 3)]] as const).forEach(([t, f, x, y]) => { g.activeTexture(g.TEXTURE0 + t); g.bindTexture(g.TEXTURE_2D, T[t]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, x, y, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T[t], 0); }); g.bindFramebuffer(g.FRAMEBUFFER, null); }; size();
    return (sky = {size, draw(a, u) { const w = wideW(), h = cv.height; g.viewport(0, 0, w, h); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, bf); if (room < a.v.length) { room = a.v.length; g.bufferData(g.ARRAY_BUFFER, room * 4, g.DYNAMIC_DRAW); } const end = a.parts.reduce((m, p) => Math.max(m, p.from + p.n), 0); g.bufferSubData(g.ARRAY_BUFFER, 0, a.v, 0, end * 8);
      put(2, u, {uOrg: Math.round(mar * d) / d}); for (const p of a.parts) { g.depthMask(!p.soft); g.uniform1f(U[2].uSlot[0], p.slot); g.drawArrays(g.TRIANGLES, p.from, p.n); } g.depthMask(true); g.bindVertexArray(null); g.disable(g.BLEND); g.disable(g.DEPTH_TEST);
      g.bindFramebuffer(g.READ_FRAMEBUFFER, fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, one); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.READ_FRAMEBUFFER, one); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, low); g.blitFramebuffer(0, 0, w, h, 0, 0, Math.max(1, w >> 3), Math.max(1, h >> 3), g.COLOR_BUFFER_BIT, g.LINEAR); }}); };
  size();
  /* a phone that cannot keep up gets a few pixels less, never so few that the words turn soft */
  const step = pace(DPR, Math.min(DPR, Math.max(1.75, DPR * 0.62)), v => { d = v; size(); });
  const put = (i: number, u: Uniforms, x: Uniforms = {}) => { g.useProgram(P[i]); const m = U[i], S: Uniforms = {uRes: [W, H], uPx: [cv.width, cv.height], uDpr: d, uMar: Math.round(mar * d) / d, uTime: clock % 1000, ...u, ...x}; for (const k in S) { const l = m[k]; if (!l) continue; const v = S[k]; if (typeof v === 'number') g.uniform1f(l[0], v); else if (l[1] === g.FLOAT_MAT3) g.uniformMatrix3fv(l[0], false, v); else if (l[1] === g.FLOAT_VEC4) g.uniform4fv(l[0], v); else if (l[1] === g.FLOAT_VEC3) g.uniform3fv(l[0], v); else g.uniform2fv(l[0], v); } }, tri = (f: WebGLFramebuffer | null) => { g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, f ? wideW() : cv.width, cv.height); g.drawArrays(g.TRIANGLES, 0, 3); };
  return {
    get time() { return clock % 1000; },
    tex(i: number, src: TexImageSource, mip?: boolean) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 4); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D); last = ''; },
    /* draws only when something changed. The colour inside the glass moves only while the glass moves */
    draw(u: Uniforms, dt: number, air: Air | null = null) {
      const key = JSON.stringify(u); if (key === last) { was = 0; return; } last = key; clock += still ? 0 : dt;
      const now = performance.now(); if (was) step(now - was); was = now; last = key;
      const fly = air && air.parts.length ? open() : null; if (fly) fly.draw(air!, u); u = {...u, uAir: fly ? 1 : 0};
      const org = Math.round(mar * d) / d; put(0, u, {uIns: 0, uOrg: org}); tri(F[0]);
      /* what the glass sees is only drawn where there is glass */
      const G = u.uG as number[]; if (G[3] > 0.5) { const a = G[2] * 1.45 + 14, x = Math.max(0, Math.floor((G[0] - a) * d)), y = Math.max(0, Math.floor((H - G[1] - a) * d)), w = Math.min(cv.width, Math.ceil((G[0] + a) * d)) - x, h = Math.min(cv.height, Math.ceil((H - G[1] + a) * d)) - y; if (w > 0 && h > 0) { put(0, u, {uIns: 1, uOrg: org}); g.enable(g.SCISSOR_TEST); g.scissor(x + Math.round(mar * d), y, w, h); tri(F[1]); g.disable(g.SCISSOR_TEST); } }
      put(1, u, {uOrg: 0}); tri(null);
    },
    /* draw the room wider than the screen, for glass that shows what lies past the sides */
    margin(m: number) { if (m !== mar) { mar = m; size(); } },
    /* draw the next frame even if nothing changed */
    wake() { last = ''; },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
export type Pose = {x: number; y: number; rx?: number; ry?: number; rz?: number; s?: number};
/* where a tile lies in space: r turns a direction in the room into a direction on the tile, bb is the box round it on the screen */
export const place = ({x, y, rx = 0, ry = 0, rz = 0, s = 1}: Pose, w: number, h: number) => {
  const D = 1100, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const c1 = [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz], c2 = [-cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz];
  const m = [c1[0] * s * D, c2[0] * s * D, 0, c1[1] * s * D, c2[1] * s * D, 0, c1[2] * s, c2[2] * s, D]; /* the nearer side is larger */
  const c3 = [c1[1] * c2[2] - c1[2] * c2[1], c1[2] * c2[0] - c1[0] * c2[2], c1[0] * c2[1] - c1[1] * c2[0]];
  let bb = [1e9, 1e9, -1e9, -1e9]; for (const [u, v] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { const X = m[0] * u / 2 + m[1] * v / 2, Y = m[3] * u / 2 + m[4] * v / 2, Z = m[6] * u / 2 + m[7] * v / 2 + m[8], px = x + X / Z, py = y + Y / Z; bb = [Math.min(bb[0], px), Math.min(bb[1], py), Math.max(bb[2], px), Math.max(bb[3], py)]; }
  return {r: [0, 1, 2].flatMap(n => [c1[n] / s, c2[n] / s, c3[n] / s]), bb};
};
