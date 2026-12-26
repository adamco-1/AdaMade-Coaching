/* One shader draws everything that glass can bend: the page, the foil tiles and up to three pieces of glass on top.
   The page is painted twice. Page A is what you see. Page B is what you can only read through the glass. */
{
const HEAD = `#version 300 es
precision highp float;precision highp int;
out vec4 O;
uniform vec2 uRes,uPx;uniform float uDpr,uTime,uDark;uniform vec3 uPal[4],uShade,uInk,uAcc;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .55*noise(p)+.3*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7);}
vec3 pal(float a){float t=fract(a)*4.;return t<1.?mix(uPal[0],uPal[1],smoothstep(0.,1.,t)):t<2.?mix(uPal[1],uPal[2],smoothstep(0.,1.,t-1.)):t<3.?mix(uPal[2],uPal[3],smoothstep(0.,1.,t-2.)):mix(uPal[3],uPal[0],smoothstep(0.,1.,t-3.));}
/* a box with a continuous corner (60 per cent smoothing) */
float sq(vec2 p,vec2 b,float r){r*=1.6;vec2 q=abs(p)-b+r,m=max(q,0.);return pow(pow(m.x,3.5)+pow(m.y,3.5),1./3.5)+min(max(q.x,q.y),0.)-r;}

vec2 at(){return vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr;}
vec3 tx(sampler2D t,vec2 p){return texture(t,vec2(p.x/uRes.x,1.-p.y/uRes.y)).rgb;}
`;
/* pass 1: the page and the foil tiles, once as you see them and once as the glass sees them */
const SCENE = HEAD + `uniform float uMix,uCell,uIns;uniform sampler2D uA,uB,uM,uX,uF;uniform vec3 uS1,uS2,uHand,uLampC;
uniform vec3 uCs;                     /* tile: width, height, corner */
uniform vec4 uLamp;                   /* x, y, power, radius */
uniform mat3 uH[3];uniform vec4 uC[3],uD[3],uE[3],uBb[3];
/* a foil tile: paper, foil lines that catch the light, an engraved figure, ink and handwriting */
vec4 tile(int i,vec2 p,float ins){
  vec4 C=uC[i],D=uD[i],E=uE[i];vec4 bb=uBb[i];
  if(C.y<.002||p.x<bb.x||p.y<bb.y||p.x>bb.z||p.y>bb.w)return vec4(0.);
  vec3 h=uH[i]*vec3(p,1.);if(h.z<=0.)return vec4(0.);
  vec2 q=h.xy/h.z,hs=uCs.xy*.5;float bl=C.z,d=sq(q,hs,uCs.z),w=.5/E.x+bl*9.,a=1.-smoothstep(-w,w,d);if(a<=0.)return vec4(0.);
  float back=D.w;vec2 t=D.xy,n=q/uCs.xy,cq=vec2(q.x*(1.-2.*back),q.y);
  vec3 c=mix(uS1,uS2,clamp(n.y+.5+n.x*.35-t.y*.35,0.,1.));
  vec2 cell=vec2(mod(C.x,4.),floor(C.x/4.)),cu=clamp(vec2(cq.x/uCs.x+.5,(cq.y+hs.y)/uCell),.003,.997),uv=(cell+cu)/vec2(4.,2.);
  bool in2=back>.5;float lod=bl*4.6;
  /* the light stands still in the room, so its reflection runs over the tile when the tile turns */
  vec2 a1=(n-vec2(.35,-.10)-t*vec2(.75,.6))*vec2(3.0,3.4),a2=(n-vec2(-.40,.0)-t*vec2(.55,.7))*vec2(4.2,4.2),a3=(n-vec2(.02,-.44)-t*vec2(.95,.5))*vec2(4.4,5.6);
  float m=1.15*exp(-dot(a1,a1))+.9*exp(-dot(a2,a2))+.8*exp(-dot(a3,a3)),lit=C.w;
  float hu=n.y*.55+n.x*.30+t.x*.60-t.y*.3+C.x*.11,ln,area=1.;
  if(E.y<-.5){ /* a rest day is a moon of foil: rings, with light that turns like light on a record */
    vec2 o=q-vec2(0.,-26.);float r=length(o),an=atan(o.y,o.x);area=1.-smoothstep(83.,84.5,r);ln=smoothstep(.40,.08,abs(fract(r/4.6+.12*sin(an*3.+C.x))-.5));
    float f=an+t.x*3.2+t.y*1.6;m=.16+pow(.5+.5*cos(2.*(f-.9)),7.)*1.15+.35*pow(.5+.5*cos(f*3.+1.),9.);hu=an/6.283+t.x*.6+r*.0022;ln*=smoothstep(10.,16.,r);
  }else{float f=q.y*.285+5.6*noise(q*.0155+C.x*3.1)+1.1*sin(q.x*.028+C.x*2.);ln=smoothstep(.40,.10,abs(fract(f)-.5));}
  ln=mix(ln,.45,smoothstep(0.,.3,bl));vec3 fo=pal(hu+m*.10);
  float k=in2?.22:1.,L=ln*m*lit*k*area,S=m*(.35+.65*lit)*k*area;
  if(uDark>.5)c+=fo*(L*1.25+S*(.20+.5*bl)*lit+S*.04);else c=mix(c,fo,clamp(L*.95+S*.24*lit+S*.05,0.,1.));
  /* the engraved figure sits a little above the paper, so it moves less than the foil */
  if(E.y>-.5&&!in2){vec2 fq=cq+t*vec2(-7.,-5.);vec2 fu=vec2((E.y+clamp(fq.x/uCs.x+.5,.004,.996))/4.,clamp((fq.y+hs.y)/uCell,.004,.996));vec4 f=textureLod(uF,fu,lod);
    float cov=f.a*(1.-smoothstep(208.,292.,fq.y+hs.y))*smoothstep(.0,.03,.5-abs(fq.x/uCs.x)),tn=f.a>.01?f.r/f.a:0.;
    vec2 g=mat2(.7071,-.7071,.7071,.7071)*fq*2.45;float ht=.5+.25*(sin(g.x)+sin(g.y));tn=mix(tn,smoothstep(ht-.24,ht+.24,tn),.52*(1.-smoothstep(0.,.25,bl)));
    float dim=.55+.45*lit;vec3 fc=uDark>.5?mix(vec3(.045,.038,.07),mix(uInk,vec3(1.),.3)*.95*dim,tn):mix(uInk,vec3(1.),tn*(.90+.1*dim)+.10*(1.-lit));
    fc=mix(fc,fc*(fo*1.1+.25),clamp(m*.55*lit*tn,0.,.55));c=mix(c,fc,cov);}
  vec3 M=textureLod(uM,uv,lod).rgb;if(in2)M=textureLod(uX,uv,lod).rgb;
  /* foil pictures, ink, then the hand */
  vec3 ic=uDark>.5?fo*(.42+1.0*m*lit)+.10*lit:mix(fo*.86,fo*.62,.4);c=mix(c,mix(mix(uInk,c,.62),ic,.25+.75*lit),M.b);
  c=mix(c,uInk,M.r);float rv=smoothstep(0.,9.,D.z*E.z+14.-(cq.x+hs.x)+(cq.y+hs.y-330.)*.35);c=mix(c,in2?uAcc:uHand,M.g*(in2?1.:rv));
  /* the edge catches the same light */
  float rim=1.-smoothstep(0.,1.25/E.x+bl*8.,abs(d+.8)),g1=max(dot(normalize(q/hs+1e-4),normalize(vec2(.75,-.65)+t*1.4)),0.);
  c=uDark>.5?c+mix(uInk,fo,.35)*rim*(.11+.62*g1*g1*g1)*(1.-.75*min(bl*1.4,1.)):mix(c,mix(uShade*.78,vec3(1.),g1),rim*.62);
  float sw=n.x*.8+n.y*.45-t.x*1.5+.62;c+=(uDark>.5?.055:.10)*exp(-sw*sw*26.);
  return vec4(c*a,a)*C.y;
}
vec3 page(vec2 p,float ins){vec2 q=clamp(p/uRes,.0005,.9995);vec3 a=texture(uA,q).rgb;if(ins<.5&&uMix<=0.)return a;return mix(a,texture(uB,q).rgb,ins>.5?1.:uMix);}
vec3 scene(vec2 p,float ins){
  vec3 c=page(p,ins);float l=0.;
  if(uLamp.z>0.){vec2 v=p-uLamp.xy;l=uLamp.z*exp(-dot(v,v)/(uLamp.w*uLamp.w));c=c*(1.+l*.85)+uLampC*l*.20;}
  for(int i=0;i<3;i++){
    if(uC[i].y<.002)continue;vec4 bb=uBb[i];if(p.x<bb.x-60.||p.x>bb.z+60.||p.y>bb.w+80.||p.y<bb.y-60.)continue;
    vec3 h=uH[i]*vec3(p-vec2(0.,20.),1.);if(h.z>0.){float s=(1.-smoothstep(-34.,46.,sq(h.xy/h.z,uCs.xy*.5,uCs.z)))*uC[i].y*(1.-uC[i].z);c*=mix(vec3(1.),uShade,s*(uDark>.5?.8:.55));}
    vec4 q=tile(i,p,ins);
    if(uLamp.z>0.)q.rgb*=.80+.62*l;c=c*(1.-q.a)+q.rgb;}
  return c;
}
void main(){O=vec4(scene(at(),uIns),1.);}`;
/* pass 2: up to three pieces of glass on top of it */
const LENS = HEAD + `uniform sampler2D uS0,uSee;uniform vec2 uV;uniform vec3 uLampC;uniform vec4 uLamp;uniform vec3 uSide;
uniform vec4 uG[3],uP[3],uBall;       /* centre and half size | kind, page, tint, glow. ball: enlarge, glow, fill, level */
vec3 see(vec2 p,float ins){p=clamp(p,vec2(.5),uRes-.5);return ins>.5?tx(uSee,p):tx(uS0,p);}
vec3 slab(int i,vec2 p,vec3 c){ /* a flat piece of glass: a pill. It bends only near its edge */
  vec4 g=uG[i],P=uP[i];if(P.x<.5||g.z<2.)return c;vec2 d=p-g.xy;if(abs(d.x)>g.z+30.||abs(d.y)>g.w+34.)return c;
  float r=min(g.z,g.w);vec2 b=g.zw-r,v=d-clamp(d,-b,b);float L=length(v),e=L-r;
  vec2 v2=d-vec2(0.,7.);v2-=clamp(v2,-b,b);c*=mix(vec3(1.),uShade,(1.-smoothstep(r*.6,r+20.,length(v2)))*(uDark>.5?.35:.5));
  if(e>1.)return c;vec2 n=L>.01?v/L:vec2(0.,-1.);float x=clamp(L/r,0.,1.),z=sqrt(max(1.-x*x,0.)),k=pow(x,6.);vec2 o=n*k*r*.42-d*.07;
  vec3 s=vec3(see(p+o*.84,P.y).r,see(p+o,P.y).g,see(p+o*1.16,P.y).b);
  s=mix(s,mix(uDark>.5?uInk:vec3(1.),pal(n.x*.2+p.x*.004+.1),.18),P.z);s+=pal(atan(v.y,v.x)/6.283+p.x*.003)*P.w*smoothstep(.45,.95,x)*(1.-smoothstep(.95,1.,x));
  float up=max(-n.y,0.),dn=max(n.y,0.);s=mix(s,vec3(1.),pow(x,10.)*(uDark>.5?.16+.46*up+.16*dn:.35+.45*up));s*=1.-(uDark>.5?0.:.07)*smoothstep(.55,.95,x)*dn;
  return mix(s,c,smoothstep(-.6/uDpr*2.,.6,e));
}
vec3 ball(vec2 p,vec3 back){
  vec4 g=uG[0],P=uP[0];if(P.x<.5||g.z<1.)return back;vec2 d=p-g.xy;float R=g.w;
  if(P.x<1.5){float r=min(g.z,g.w);vec2 b=g.zw-r,v=d-clamp(d,-b,b);return mix(see(p,1.),back,smoothstep(-.6,.6,length(v)-r));} /* no glass: the second page shows through a plain hole */
  if(length(d)>R*1.9+20.)return back;
  float sp=min(length(uV),1.);vec2 dir=sp>.01?normalize(uV):vec2(0.,1.);float s=1.+sp*.12,al=dot(d,dir);vec2 e=dir*(al/s)+(d-dir*al)*sqrt(s);float L=length(e),rr=min(L/R,1.);
  float dk=uDark;back*=mix(vec3(1.),uShade,smoothstep(R*1.55,R*.72,length(d-vec2(0.,R*.3)))*mix(.8,.42,smoothstep(50.,170.,R))*(1.-dk*.6));back+=pal(atan(d.y,d.x)/6.283+.1)*exp(-max(L-R,0.)/(R*(.16+.10*dk)))*(.05+.07*dk)*(1.+2.*P.w);
  if(L>R+1.)return back;
  vec2 u=L>.001?e/L:vec2(0.);float q=rr*rr*rr;q*=q;float z=sqrt(max(1.-rr*rr,0.)),mg=uBall.x;vec3 col=vec3(0.),sum=vec3(0.);float j=(hash(p)-.5)*.1;
  for(int i=0;i<6;i++){float f=(float(i)+.5)/6.+j;vec3 m=clamp(vec3(1.6-3.2*f,1.-abs(f-.5)*2.4,3.2*f-1.6),0.,1.);float b=rr*(mg-(1.7+(f-.5)*.62)*q*q*(.55+.45*q));col+=see(g.xy+u*R*b,1.)*m;sum+=m;}col/=sum;
  if(dk>.5)col+=uAcc*.035+pal(.2+u.x*.2)*.05*(1.-z);
  if(uLamp.z>0.){col+=uLampC*(.05+.20*pow(rr,3.))*min(uLamp.z,1.);back+=uLampC*exp(-max(L-R,0.)/(R*.6))*.26*uLamp.z;}
  vec3 liq;float hz=fbm(e/R*(uBall.w<1.5?.95:1.4)+vec2(uTime*.1,0.));
  if(uBall.w<1.5){liq=mix(uPal[0],uPal[1],smoothstep(.34,.66,hz));liq=mix(liq,uPal[2],.45*smoothstep(.55,1.,rr)*(.5+.5*sin(atan(u.y,u.x)+uTime*.2)));liq*=mix(.80+.22*uDark,1.,rr*rr);} /* the rest clock keeps to two colours, so the time stays easy to read */
  else liq=pal(.5+.18*sin(uTime*.35)+.5*hz+L/R*.25);float ring=smoothstep(.2,.92,rr)*smoothstep(1.,.9,rr);
  float sy=mix(1.12,-1.12,uBall.w)*R+R*.035*sin(d.x/R*5.+uTime*1.1)+R*.02*sin(d.x/R*9.-uTime*1.7),wet=uBall.w>1.5?1.:smoothstep(-1.2,1.2,d.y-sy);
  col=mix(col,liq,clamp(ring*uBall.y+uBall.z*wet*(uBall.w<1.5?.90:.42+.58*smoothstep(0.,1.,rr)),0.,1.)*.92);if(uBall.w<1.5)col+=.35*uBall.z*exp(-abs(d.y-sy)*.55)*z;
  col*=1.-(.13-.05*dk)*smoothstep(.5,.97,rr)*(.35+.65*clamp(.5+.6*u.y,0.,1.));
  float fr=pow(1.-z,3.);col=mix(col,vec3(1.),fr*(.42-.10*dk)*(.35+.65*max(dot(u,vec2(-.5,-.86)),0.)));
  vec3 n=vec3(u*rr,z);col+=.9*pow(max(dot(n,normalize(vec3(-.42,-.76,.5))),0.),34.)+.3*pow(max(dot(n,normalize(vec3(.5,.74,.44))),0.),40.);
  float ed=smoothstep(.945,.985,rr);col=mix(col,vec3(1.),ed*mix(.72,.30+.55*max(dot(u,normalize(vec2(-.5,-.86))),0.)+.25*max(dot(u,normalize(vec2(.5,.86))),0.),dk));
  return mix(back,col,smoothstep(1.+.75/R,1.-.75/R,L/R));
}
void main(){vec2 p=at();float k=uSide.x*(1.-smoothstep(0.,54.,min(p.x,uRes.x-p.x)))*smoothstep(uSide.y,uSide.y+30.,p.y)*(1.-smoothstep(uSide.z-30.,uSide.z,p.y));vec3 c=k>.01?vec3(see(p-vec2(4.*k,0.),0.).r,see(p,0.).g,see(p+vec2(4.*k,0.),0.).b):see(p,0.);
  c=slab(1,p,c);c=slab(2,p,c);c=ball(p,c);c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/150.;O=vec4(c,1.);}`;
/* pass 3, only while one screen opens over another. The edge of the bubble is a sound wave.
   uW: centre, size, 1 = crossfade or 2 = bubble. uWv: shape, clock, height of the wave, how far it is open (0 to 1).
   The same four shapes are in wave.js (K.front), which cuts the words of the page along the same edge. */
const LAST = HEAD + `uniform sampler2D uSrc,uOld;uniform vec4 uW,uWv;uniform float uKeep,uAim;
vec3 src(vec2 p){return tx(uSrc,clamp(p,vec2(.5),uRes-.5));}vec3 old(vec2 p){return tx(uOld,clamp(p,vec2(.5),uRes-.5));}
/* a is the angle from the way the bubble travels. The waves keep their length while the bubble grows, so they run round its edge */
float hum(float a,float r,float t){float s=abs(a)*r,en=pow(.5+.5*cos(a),.8);return en*(.62+.38*sin(s*.021-t*2.6))*(.74*cos(s*.068-t*3.)+.26*cos(s*.113-t*4.4));}
float lobe(float a,float t,float k){return .55*sin((4.+k)*a+(2.1+k*.5)*t+k*2.)+.45*sin((7.+k)*a-(2.9-k*.4)*t+k);}
float talk(float x,float t){return .5+.5*sin(x*.047+t*3.1)*(.62+.38*sin(x*.019-t*1.9+1.))+.13*sin(x*.092-t*3.6);}
float front(vec2 p){vec2 v=p-uW.xy;
  if(uWv.x>2.5&&uWv.x<3.5){float r=uW.z,d=v.x/(r*1.55+50.),en=exp(-d*d*1.6);return abs(v.y)-(r*en+uWv.z*en*talk(v.x,uWv.y)+uWv.w*uWv.w*uRes.y*1.08-1.5);}
  float L=length(v),a=atan(v.y,v.x);if(uWv.x<1.5)return L-uW.z-uWv.z*hum(mod(a-uAim+9.42478,6.28319)-3.14159,uW.z,uWv.y);if(uWv.x<2.5)return L-uW.z;return L-uW.z-uWv.z*lobe(a,uWv.y,0.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr;vec3 c;
  if(uW.w<.5)c=src(p);
  else if(uW.w<1.5){float k=1.-uW.x;if(p.y>uKeep)k=0.;c=src(p);if(k>0.)c=mix(c,old(p),k);}
  else{float e=front(p);vec2 g=vec2(front(p+vec2(1.,0.))-e,front(p+vec2(0.,1.))-e);float m=clamp(length(g),1.,2.4);vec2 n=g/max(length(g),1e-3);e/=m;if(uWv.x<2.5||uWv.x>3.5){if(length(p-uW.xy)<uW.z*.45)e=min(e,-60.);}float up=.45+.55*max(dot(n,vec2(-.5,-.86)),0.),fade=1.-uWv.w*uWv.w;
    if(uWv.x>1.5&&uWv.x<2.5){ /* echo: rings of pressure run through both pages, and the pages melt into each other */
      float q=e/30.,w1=sin(q*2.1)*exp(-abs(e)/120.);vec2 o=n*w1*5.5*uWv.z;float k=smoothstep(34.,-34.,e);c=mix(old(p+o),src(p+o*.8),k);
      float cr=pow(max(sin(q*2.1+1.2),0.),3.)*exp(-abs(e)/110.);c+=pal(atan(n.y,n.x)/6.283+e*.002)*cr*.20*uWv.z*fade+vec3(1.)*cr*cr*.10*up*uWv.z;}
    else{float bd=min(46.,uWv.x>2.5&&uWv.x<3.5?46.:uW.z*.5);
      if(e<0.){float x=clamp(1.+e/bd,0.,1.);if(x<.02)c=src(p);else{vec2 o=-n*x*x*x*bd*1.25;c=vec3(src(p+o*.84).r,src(p+o).g,src(p+o*1.16).b);float rim=smoothstep(.25,.95,x)*(1.-smoothstep(.95,1.,x));c+=pal(atan(n.y,n.x)/6.283+p.x*.0016)*rim*.34*fade;c=mix(c,vec3(1.),pow(x,7.)*up*.62*fade);}}
      else{c=old(p);
        if(uWv.x>3.5){for(int k=2;k>0;k--){float f=float(k),a=atan(p.y-uW.y,p.x-uW.x),e2=length(p-uW.xy)-uW.z*(1.+.05*f)-8.*f-uWv.z*1.25*lobe(a,uWv.y,f),in2=smoothstep(1.,-1.,e2);vec3 t=k==2?uPal[3]:uPal[2];c=mix(c,old(p-n*12.*f)*.62+t*(.20+.55*exp(min(e2,0.)/16.)),in2*.80*fade);}}
        c+=pal(atan(n.y,n.x)/6.283)*exp(-e/26.)*.16*fade;c*=mix(vec3(1.),uShade,.42*exp(-e/20.));}
      c=mix(c,vec3(1.)*mix(.8,1.,up),.42*exp(-e*e/1.6)*fade);}}
  c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)/150.;O=vec4(c,1.);
}`;
window.Glass = (cv, W, H, DPR) => {
  const g = cv.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'high-performance'}); if (!g) return null;
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const TEX = ['uA', 'uB', 'uM', 'uX', 'uF', 'uOld', 'uS0', 'uSee', 'uSrc'], make = src => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, src]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); p.h = h; } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); return p; };
  const P = [SCENE, LENS, LAST].map(make), U = []; for (const p of P) { if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error(g.getShaderInfoLog(p.h) || g.getProgramInfoLog(p)); return null; } const m = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); m[a.name] = [g.getUniformLocation(p, a.name), a.type]; } U.push(m); g.useProgram(p); TEX.forEach((t, i) => m[t] && g.uniform1i(m[t][0], i)); }
  const T = TEX.map((n, i) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); const mip = i > 1 && i < 5; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return x; }), F = [6, 7, 8].map(() => g.createFramebuffer());
  let d = DPR, slow = 0, n = 0, clock = 3, last = '', page = '', kept = false, was = 0;
  const size = () => { cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.viewport(0, 0, cv.width, cv.height); [6, 7, 8].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + t); g.bindTexture(g.TEXTURE_2D, T[t]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, cv.width, cv.height, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, F[i]); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T[t], 0); }); g.bindFramebuffer(g.FRAMEBUFFER, null); last = ''; }; size();
  const put = (i, u, x) => { g.useProgram(P[i]); const m = U[i], S = {uRes: [W, H], uPx: [cv.width, cv.height], uDpr: d, uTime: clock % 1000, ...u, ...x}; for (const k in S) { const l = m[k]; if (!l) continue; const v = S[k]; if (typeof v === 'number') g.uniform1f(l[0], v); else if (l[1] === g.FLOAT_MAT3) g.uniformMatrix3fv(l[0], false, v); else g[l[1] === g.FLOAT_VEC4 ? 'uniform4fv' : l[1] === g.FLOAT_VEC3 ? 'uniform3fv' : 'uniform2fv'](l[0], v); } }, tri = f => { g.bindFramebuffer(g.FRAMEBUFFER, f); g.drawArrays(g.TRIANGLES, 0, 3); };
  const R = {ok: true, gl: g, cv, W, H, get time() { return clock % 1000; },
    tex(i, src, mip) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 4); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D); last = ''; },
    /* draws only when something changed. The colour inside the glass moves only while the glass moves */
    draw(u, dt, force) {
      const {uW, uWv, uAim, ...rest} = u, k0 = JSON.stringify(rest), key = k0 + uW + uWv; if (key === last && !force) { was = 0; return false; } const held = !force && uW[3] === 2 && kept && k0 === page && last !== ''; last = key; page = k0; kept = uW[3] === 2; clock += K.calm ? 0 : dt;
      const now = performance.now(), ms = now - was; if (was && n++ > 30 && ms < 200) { slow = slow * 0.93 + (ms > 24 ? 0.07 : 0); if (slow > 0.62 && d > 1) { d = Math.max(1, d * 0.8); slow = n = 0; size(); last = key; } } was = now;
      if (held) { put(2, u); tri(null); return true; }
      put(0, u, {uIns: 0}); tri(F[0]);
      /* what the glass sees is only drawn where there is glass */
      const G = u['uG[0]'], Q = u['uP[0]'], box = []; for (let i = 0; i < 3; i++) if (Q[i * 4] > 0.5 && Q[i * 4 + 1] > 0.5) { const k = i ? 1.2 : 1.12, a = G[i * 4 + 2] * k + 14, b = G[i * 4 + 3] * k + 14; box.push([G[i * 4] - a, G[i * 4 + 1] - b, G[i * 4] + a, G[i * 4 + 1] + b]); }
      if (box.length) { put(0, u, {uIns: 1}); g.enable(g.SCISSOR_TEST); for (const b of box) { const x = Math.max(0, Math.floor(b[0] * d)), y = Math.max(0, Math.floor((H - b[3]) * d)), w = Math.min(cv.width, Math.ceil(b[2] * d)) - x, h = Math.min(cv.height, Math.ceil((H - b[1]) * d)) - y; if (w > 0 && h > 0) { g.scissor(x, y, w, h); tri(F[1]); } } g.disable(g.SCISSOR_TEST); }
      const more = u.uW[3] > 0; put(1, u); tri(more ? F[2] : null); if (more) { put(2, u); tri(null); } return true;
    },
    /* a picture of the screen as it is now, to move away from */
    snap(u) { last = ''; R.draw(u, 0, true); g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, T[5]); g.copyTexImage2D(g.TEXTURE_2D, 0, g.RGB, 0, 0, cv.width, cv.height, 0); last = ''; },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); }};
  return R;
};
/* where a tile lies in space, turned the other way round: from a point on the screen to a point on the tile */
Glass.pose = ({x, y, rx = 0, ry = 0, rz = 0, s = 1}, w, h) => {
  const D = 1100, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const c1 = [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz], c2 = [-cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz];
  const m = [c1[0] * s * D, c2[0] * s * D, 0, c1[1] * s * D, c2[1] * s * D, 0, c1[2] * s, c2[2] * s, D]; /* the nearer side is larger */
  const [a, b, c, d, e, f, g, i, j] = m, A = e * j - f * i, B = -(d * j - f * g), C = d * i - e * g, det = a * A + b * B + c * C, k = 1 / det;
  const I = [A * k, -(b * j - c * i) * k, (b * f - c * e) * k, B * k, (a * j - c * g) * k, -(a * f - c * d) * k, C * k, -(a * i - b * g) * k, (a * e - b * d) * k];
  /* move the screen to the centre of the tile first, then keep h.z positive */
  const M = [I[0], I[1], I[2] - I[0] * x - I[1] * y, I[3], I[4], I[5] - I[3] * x - I[4] * y, I[6], I[7], I[8] - I[6] * x - I[7] * y], q = 1000;
  let bb = [1e9, 1e9, -1e9, -1e9]; for (const [u, v] of [[-w, -h], [w, -h], [w, h], [-w, h]]) { const X = m[0] * u / 2 + m[1] * v / 2, Y = m[3] * u / 2 + m[4] * v / 2, Z = m[6] * u / 2 + m[7] * v / 2 + m[8], px = x + X / Z, py = y + Y / Z; bb = [Math.min(bb[0], px), Math.min(bb[1], py), Math.max(bb[2], px), Math.max(bb[3], py)]; }
  return {m: [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]].map(v => v * q), bb, back: cx * cy < 0 ? 1 : 0};
};
}
