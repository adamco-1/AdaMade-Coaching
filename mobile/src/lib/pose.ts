// @ts-nocheck
/* The AdaMade exercise figures. The drawing engine comes from the website, so app and site show the same body.
   New here: a dark palette and poseFrames(), which draws a whole rep as a loop. */
export const PO={
  stand:{t:180,A:[4,6],B:[-4,-2],L:[3,0],M:[-3,0],eq:[['$','W2'],['$','W']]},
  carry:{t:178,A:[-6,-4],B:[10,8],L:[22,4],M:[-16,-34],eq:[['$','W2'],['$','W']]},
  carry1:{t:176,h:4,A:[-2,0],B:[18,40],L:[20,4],M:[-14,-32],eq:[['$','W']]},
  squat:{t:150,h:14,A:[96,96],B:[92,92],L:[82,-16],M:[78,-20]},
  bsquat:{t:146,h:18,A:{to:['N',-2,-2],b:-1},B:{to:['N',-3,-2],b:-1},L:[82,-16],M:[78,-20],eq:[['$','N',-4,-2]],imp:'bb'},
  fsquat:{t:162,h:4,A:{to:['N',6,-2],b:1},B:{to:['N',5,-2],b:1},L:[86,-20],M:[82,-24],eq:[['$','N',6,-3]],imp:'bb'},
  goblet:{t:158,h:8,A:{to:['N',9,8],b:-1},B:{to:['N',8,8],b:-1},L:[84,-18],M:[80,-22],eq:[['$','W']],imp:'kb'},
  thruster:{t:168,h:4,A:[172,182],B:[168,178],L:[30,-10],M:[26,-14],eq:[['$','W2'],['$','W']],imp:'db'},
  deadlift:{t:132,h:22,A:[2,2],B:[-2,-2],L:[64,-6],M:[60,-10],eq:[['$','W']],imp:'bb'},
  rdl:{t:106,h:30,A:[4,4],B:[0,0],L:[14,-6],M:[10,-10],eq:[['$','W']],imp:'bb'},
  row:{t:112,h:26,A:[276,2],B:[272,-2],L:[26,-10],M:[22,-14],eq:[['$','W']],imp:'bb'},
  row1:{t:106,h:22,A:[266,0],B:[0,0],L:[-8,0],M:[0,-90],fM:0,eq:[['bench',[-18,20.6],[27,20.6]],['$','W']],imp:'db'},
  cablerow:{t:186,h:-6,A:[-46,90],B:[-50,88],L:[84,94],M:[86,96],eq:[['seat',[-10,4],[10,4]],['cable','W',[46,26]]]},
  pulldown:{t:192,h:-6,A:[-36,166],B:[-40,162],L:[90,0],M:[92,0],eq:[['seat',[-10,4],[10,4]],['pad',[14,-8],[24,-8]],['cable','W',['W',3,-24]],['knob','W']]},
  pullup:{t:182,h:-8,A:{to:['N',4,-17],b:1},B:{to:['N',3,-17],b:1},L:[-6,-34],M:[4,-28],eq:[['bar',['W',-14,-1],['W',10,-1]]],g:0},
  chin:{t:178,h:-6,A:{to:['N',2,-17],b:-1},B:{to:['N',1,-17],b:-1},L:[-6,-34],M:[4,-28],eq:[['bar',['W',-14,-1],['W',10,-1]]],g:0},
  invrow:{t:112,h:14,A:{to:['N',3,-15],b:-1},B:{to:['N',2,-15],b:-1},L:[-68,-68],M:[-70,-70],fL:170,fM:170,eq:[['bar',['W',-8,-1],['W',22,-1]],['post',['W',20,-1],['W',20,40]]]},
  pullover:{t:270,h:0,A:[-82,-82],B:[-86,-86],L:[96,0],M:[92,-4],eq:[['bench',[-26,7],[6,7],1],['$','W']],imp:'db'},
  bench:{t:270,h:0,A:[180,180],B:[176,176],L:[96,0],M:[92,-4],eq:[['bench',[-26,7],[6,7],1],['$','W']],imp:'bb'},
  incbench:{t:236,h:10,A:[180,180],B:[176,176],L:[96,0],M:[92,-4],eq:[['bench',[-22,-6],[6,7],1],['$','W']],imp:'bb'},
  fly:{t:270,h:0,A:[206,166],B:[202,162],L:[96,0],M:[92,-4],eq:[['bench',[-26,7],[6,7],1],['$','W']],imp:'db'},
  floor:{t:270,h:0,A:[180,180],B:[176,176],L:[140,22],M:[136,18],eq:[['$','W']],imp:'db'},
  cablefly:{t:166,h:6,A:[64,80],B:[58,76],L:[16,-2],M:[-18,-6],eq:[['cable','W2',['N',-24,-26]],['cable','W',['N',-24,-26]]]},
  dip:{t:166,h:6,A:[-82,4],B:[-86,0],L:[12,-58],M:[18,-50],eq:[['bar',['W',-10,0],['W',10,0]]],g:0},
  mpress:{t:182,h:0,A:[90,90],B:[88,88],L:[90,0],M:[92,0],eq:[['pad',[-8,-26],[-8,2]],['seat',[-10,4],[10,4]],['knob','W']]},
  ohp:{t:180,h:0,A:[174,182],B:[170,178],L:[3,0],M:[-3,0],eq:[['$','W']],imp:'bb'},
  seatpress:{t:180,h:0,A:[156,186],B:[152,182],L:[90,0],M:[92,0],eq:[['pad',[-8,-26],[-8,2]],['seat',[-10,4],[10,4]],['$','W2'],['$','W']],imp:'db'},
  pike:{t:38,h:10,A:[34,34],B:[30,30],L:[-36,-36],M:[-38,-38]},
  pushup:{t:106,h:10,A:[4,4],B:[0,0],L:[-74,-74],M:[-76,-76]},
  pushinc:{t:122,h:10,A:[18,18],B:[14,14],L:[-58,-58],M:[-60,-60],eq:[['box',['W',-6,0],['W',12,0],'g']]},
  plank:{t:96,h:8,A:[2,90],B:[-2,88],L:[-84,-84],M:[-86,-86]},
  sideplank:{t:112,h:20,A:[2,92],B:[180,180],L:[-70,-70],M:[-72,-72]},
  deadbug:{t:270,h:0,A:[180,180],B:[-78,-78],L:[180,90],M:[100,100]},
  hollow:{t:252,h:6,A:[250,250],B:[246,246],L:[106,106],M:[104,104]},
  crunch:{t:236,h:16,A:[112,112],B:[108,108],L:[140,22],M:[136,18]},
  hangleg:{t:180,h:0,A:[178,180],B:[176,178],L:[92,92],M:[90,90],eq:[['bar',['W',-12,-1],['W',12,-1]]],g:0},
  vsit:{t:206,h:16,A:{to:['N',13,9],b:-1},B:{to:['N',12,9],b:-1},L:[132,70],M:[128,66],eq:[['$','W']],imp:'plate'},
  climber:{t:108,h:10,A:[4,4],B:[0,0],L:[48,-40],M:[-74,-74]},
  rollout:{t:112,h:10,A:[58,58],B:[54,54],L:[-6,-90],M:[-10,-92],eq:[['wheel','W']]},
  ccurl:{t:180,h:0,A:[2,150],B:[-2,146],L:[3,0],M:[-3,0],eq:[['cable','W',['T',16,0]],['knob','W']]},
  curl:{t:180,h:0,A:[2,150],B:[-2,146],L:[3,0],M:[-3,0],eq:[['$','W2'],['$','W']],imp:'db'},
  pushdown:{t:172,h:4,A:[-4,38],B:[-8,34],L:[3,0],M:[-3,0],eq:[['cable','W',['N',18,-36]],['knob','W']]},
  ohext:{t:180,h:0,A:[172,-32],B:[168,-36],L:[3,0],M:[-3,0],eq:[['$','W']],imp:'db'},
  skull:{t:270,h:0,A:[196,-62],B:[192,-66],L:[96,0],M:[92,-4],eq:[['bench',[-26,7],[6,7],1],['$','W']],imp:'bb'},
  benchdip:{t:182,h:0,A:[-56,10],B:[-60,6],L:[90,8],M:[92,10],eq:[['box',['W',-22,0],['W',2,0],'g']]},
  bulgarian:{t:176,h:2,A:[2,2],B:[-2,-2],L:[82,-4],M:{to:['F',-30,-13],b:-1},fM:-40,eq:[['box',['T2',-12,3],['T2',5,3],'g'],['$','W2'],['$','W']]},
  lunge:{t:180,h:0,A:[2,2],B:[-2,-2],L:[84,-4],M:{to:['F',-30,-2.5],b:-1},fM:50,eq:[['$','W2'],['$','W']]},
  legpress:{t:232,h:10,A:[136,120],B:[132,116],L:[148,96],M:[144,92],eq:[['pad',[-24,-14],[2,6]],['plate2','F']]},
  legext:{t:182,h:0,A:[60,20],B:[56,16],L:[90,90],M:[92,92],eq:[['pad',[-8,-26],[-8,2]],['seat',[-10,4],[12,4]],['roller','F',-1,-6]]},
  legcurl:{t:94,h:14,A:[20,50],B:[16,46],L:[-90,180],M:[-90,176],eq:[['bench',[-10,6],[26,6],1],['roller','F',2,4]]},
  hipthrust:{t:262,h:-8,A:[-100,-30],B:[-104,-34],L:[90,0],M:[88,-4],eq:[['bench',[-30,10],[-18,10],1],['$','P',2,-9]],imp:'bb',back:1},
  bridge:{t:294,h:0,A:[-74,-80],B:[-76,-82],L:[102,-12],M:[98,-16]},
  bridge1:{t:294,h:0,A:[-74,-80],B:[-76,-82],L:[102,102],M:[98,-16]},
  stepup:{t:172,h:4,A:[2,2],B:[-2,-2],L:[76,-2],M:[-8,-4],eq:[['box',['F',-9,3.5],['F',14,3.5],'g'],['$','W2'],['$','W']]},
  calf:{t:180,h:0,A:[2,2],B:[-2,-2],L:[2,0],M:[-2,0],fL:40,fM:40,eq:[['$','W2'],['$','W']],imp:'db'},
  wallsit:{t:180,h:0,A:[30,80],B:[26,76],L:[90,0],M:[92,0],eq:[['wall',-8]]},
  swing:{t:186,h:-2,A:[88,88],B:[86,86],L:[6,-4],M:[-2,-6],eq:[['$','W']],imp:'kb'},
  facepull:{t:184,h:0,A:[-100,64],B:[-104,60],L:[12,-2],M:[-14,-4],eq:[['cable','W',['N',34,-4]],['knob','W']]},
  backext:{t:136,h:16,A:{to:['N',5,5],b:-1},B:{to:['N',4,5],b:-1},L:[-44,-44],M:[-46,-46],eq:[['pad',['P',6,-2],['P',10,6]],['roller','F',4,-2]]},
  ytraise:{t:94,h:16,A:[104,104],B:[100,100],L:[-90,-90],M:[-92,-92],fL:0,fM:0},
  burpee:{t:178,h:-4,A:[168,176],B:[164,172],L:[8,-12],M:[2,-16],g:6},
  boxjump:{t:152,h:12,A:[60,90],B:[56,86],L:[78,-14],M:[74,-18],eq:[['box',['F',-14,0],['F',12,0],'g']],gL:1},
  rower:{t:200,h:-4,A:[-40,84],B:[-44,80],L:[88,92],M:[90,94],eq:[['rail'],['seat',[-8,4],[8,4]],['fly','F',10,-8],['cable','W',['F',10,-8]]]},
  run:{t:172,h:4,A:[-40,40],B:[50,140],L:[62,-6],M:[-30,-70]},
  bear:{t:92,h:16,A:[2,2],B:[-2,-2],L:[14,-84],M:[-6,-80]},
  latraise:{front:1,arm:[88,96],leg:6},
  jacks:{front:1,arm:[150,170],leg:20,g:5},
  frontraise:{t:180,h:0,A:[90,90],B:[0,0],L:[3,0],M:[-3,0],eq:[['$','W']],imp:'db'}
};
const XLEN={t:24,hd:9.4,ua:12.5,fa:11.5,th:17,sh:16.5,ft:5.2},XW={t:12.6,ua:7.2,fa:6.2,th:9.2,sh:7.4,ft:5};
const XD=a=>{const r=a*Math.PI/180;return[Math.sin(r),Math.cos(r)]},XA=(p,a,l)=>{const d=XD(a);return[p[0]+d[0]*l,p[1]+d[1]*l]};
function xik(S,T,a,b,bend){let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy);d=Math.max(Math.abs(a-b)+.01,Math.min(a+b-.01,d));
  const base=Math.atan2(dy,dx),al=Math.acos((a*a+d*d-b*b)/(2*a*d))*(bend||1),E=[S[0]+Math.cos(base+al)*a,S[1]+Math.sin(base+al)*a];
  const dd=Math.hypot(T[0]-E[0],T[1]-E[1])||1;return[E,[E[0]+(T[0]-E[0])/dd*b,E[1]+(T[1]-E[1])/dd*b]]}
/* detailed body kit: tapered segments with muscle bellies, a shaped torso, and the target muscles drawn on the right part */
const XSEG={th:[10.8,10.2,7,.42,.9,.5],sh:[7.2,7.4,4.4,.3,.15,1.35],ua:[7.9,7.3,5.6,.42,.8,.55],fa:[6.6,6,3.9,.28,.45,.35],nk:[4.8,4.5,4.4,.5,0,0],ft:[5.6,5,3.8,.5,.1,0]};
function xframe(A,B){const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,d=[dx/l,dy/l],n=[d[1],-d[0]];return{l,d,n,P:(u,v)=>[A[0]+d[0]*l*u+n[0]*v,A[1]+d[1]*l*u+n[1]*v]}}
function xsmooth(pts,closed){const n=pts.length,g=i=>pts[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))],c=[['M',pts[0]]];
  for(let i=0;i<(closed?n:n-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);c.push(['C',[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6],p2])}
  if(closed)c.push(['Z']);return c}
const xlerp=(T,u)=>{if(u<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(T[i][0]>=u){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(u-a[0])/((b[0]-a[0])||1)}return T[T.length-1][1]};
function xsides(sp){const[wa,wm,wb,pm,bf,bb]=sp,ra=wa/2,rb=wb/2,cu=2*pm-.5,cf=2*(wm/2+bf)-(ra+rb)/2,cb=2*(wm/2+bb)-(ra+rb)/2;
  const mk=c=>{const T=[];for(let i=0;i<=16;i++){const t=i/16;T.push([2*t*(1-t)*cu+t*t,(1-t)*(1-t)*ra+2*t*(1-t)*c+t*t*rb])}return u=>xlerp(T,u)};return{ra,rb,cu,cf,cb,f:mk(cf),b:mk(cb)}}
function xseg(pr,A,B,sp,c,z){const F=xframe(A,B),S=xsides(sp),k=1.33,P=F.P,l=F.l,{ra,rb,cu,cf,cb}=S;
  pr.push({k:'p',z,c,d:[['M',P(0,ra)],['Q',P(cu,cf),P(1,rb)],['C',P(1+k*rb/l,rb),P(1+k*rb/l,-rb),P(1,-rb)],['Q',P(cu,-cb),P(0,-ra)],['C',P(-k*ra/l,-ra),P(-k*ra/l,ra),P(0,ra)],['Z']]});return{F,S}}
/* a muscle on a segment: f front, b back, c centre lens; dp is how far across it reaches */
function xover(pr,G,side,u0,u1,dp,c,z,op,line){const{F,S}=G,P=F.P,N=10,o=[],q=[],m=[];
  for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N,sn=Math.pow(Math.sin(Math.PI*i/N),.7),sf=S.f(u),sb=S.b(u),W=sf+sb;
    if(side==='f'){o.push(P(u,sf-.25));q.push(P(u,sf-.25-dp*W*sn));m.push(P(u,sf-.25-dp*W*sn*.5))}
    else if(side==='b'){o.push(P(u,.25-sb));q.push(P(u,.25-sb+dp*W*sn));m.push(P(u,.25-sb+dp*W*sn*.5))}
    else{const c0=(sf-sb)/2,h=dp*W/2*sn;o.push(P(u,c0+h));q.push(P(u,c0-h));m.push(P(u,c0))}}
  pr.push({k:'p',z,c,op,d:xsmooth([...o,...q.slice(1,-1).reverse()],true)});
  if(line)pr.push({k:'p',z,c:'none',st:'#fff',sw:.55,op:.42,d:xsmooth(m.slice(2,-2),false)})}
function xcap(pr,G,u1,c,z,op){const{F,S}=G,P=F.P,ra=S.ra*1.04,pts=[];
  for(let i=0;i<=3;i++){const u=u1*(1-i/3);pts.push(P(u,S.f(u)-.15))}
  for(let i=1;i<8;i++){const a=Math.PI*i/8;pts.push(P(-Math.sin(a)*ra/F.l,Math.cos(a)*ra))}
  for(let i=0;i<=3;i++){const u=u1*i/3;pts.push(P(u,.15-S.b(u)))}
  pts.push(P(u1+.14,(S.f(u1)-S.b(u1))/2));pr.push({k:'p',z,c,op,d:xsmooth(pts,true)})}
/* fine anatomy lines on the body (lighter ink), drawn before the target muscles */
function xdef(pr,G,part,z,c){const{F,S}=G,P=F.P,ln=(pts,w)=>pr.push({k:'p',z,c:'none',st:c,sw:w||.6,op:.9,d:xsmooth(pts,false)}),at=(u,f)=>{const sf=S.f(u),sb=S.b(u);return P(u,sf-(sf+sb)*f)};
  if(part==='ua'){ln([at(.36,0),at(.42,.35),at(.38,.8)]);ln([at(.5,.48),at(.72,.5),at(.92,.5)])}
  else if(part==='fa'){ln([at(.1,.4),at(.35,.45),at(.62,.5)])}
  else if(part==='th'){ln([at(.14,.55),at(.45,.6),at(.86,.58)]);ln([at(.88,.08),at(.96,.3),at(.9,.55)],.5)}
  else if(part==='sh'){ln([at(.08,.72),at(.32,.62),at(.62,.7)])}
  else if(part==='t'){ln([at(.1,.05),at(.4,.15),at(.44,.6)]);[.58,.72,.86].forEach(u=>ln([at(u,.02),at(u,.22)],.5));ln([at(.2,.8),at(.48,.74),at(.7,.78)],.5)}}
const XTF=[[-.12,2.6],[.04,5.4],[.22,7],[.4,6.3],[.62,5.2],[.84,5.8],[1.02,5.2],[1.12,3.2]],XTB=[[-.12,2.6],[.02,5.6],[.16,6.5],[.34,5.9],[.56,4.7],[.78,5.3],[.98,6.7],[1.1,5.2]];
const XMO={chest:[['t','f',.0,.48,.72]],upperback:[['t','b',-.04,.36,.62]],lats:[['t','b',.12,.66,.74]],lowerback:[['t','b',.5,.94,.5]],abs:[['t','f',.42,1,.42,'abs']],obliques:[['t','c',.42,.98,.5]],
  glutes:[['t','b',.84,1.12,.8],['th','b',0,.24,.55]],shoulders:[['ua','cap',.36]],biceps:[['ua','f',.2,.92,.72]],triceps:[['ua','b',.1,.86,.72]],forearms:[['fa','f',.04,.66,.9]],
  quads:[['th','f',.06,.94,.92,'line']],hamstrings:[['th','b',.12,.9,.78]],adductors:[['th','c',.08,.6,.5]],calves:[['sh','b',.05,.62,.9]]};
XMO.full=[...XMO.quads,...XMO.glutes,...XMO.calves,...XMO.chest,...XMO.shoulders,...XMO.abs];
export const PAL={light:{INK:'#2B2160',FAR:'#A59CD3',EQ:'#2B2160',PAD:'#B9ADEA',HAIR:'#160E33',LN:'#4C4196',S1:'#7C70C4',S2:'#CFC8EE',GND:'#2B2160',EAR:'#4B3F92'},dark:{INK:'#D8D5DF',FAR:'#4C4957',EQ:'#6E6A7C',PAD:'#2B2933',HAIR:'#4A4755',LN:'#77738A',S1:'#3E3B48',S2:'#2B2933',GND:'#FFFFFF',EAR:'#9A96A8'}};
function posePrims(o,k,mus,imp,pal){
  const Q0=PAL[pal]||PAL.light,MO=[];(mus||[]).forEach(m=>(XMO[m]||[]).forEach(x=>MO.push(x)));
  const{INK,FAR,EQ,PAD,HAIR,LN,S1,S2,EAR}=Q0,GR='url(#xg)';
  const prims=[];/* z: 0 back, 1 far, 2 body, 3 near, 4 front */
  const L=(a,b,w,c,z)=>prims.push({k:'l',a,b,w,c,z}),C=(p,r,c,z,ex)=>prims.push({k:'c',p,r,c,z,ex});
  const head=(N,H,c,hc,z,front)=>{const hd=[(H[0]-N[0])/(Math.hypot(H[0]-N[0],H[1]-N[1])||1),(H[1]-N[1])/(Math.hypot(H[0]-N[0],H[1]-N[1])||1)],fv=[-hd[1],hd[0]];
    const Q=(u,v)=>[H[0]+hd[0]*u+fv[0]*v,H[1]+hd[1]*u+fv[1]*v];xseg(prims,N,Q(-4.4,0),XSEG.nk,c,z);C(H,6.3,c,z);
    if(front){const hp=[];for(let i=0;i<=8;i++){const a=Math.PI*(-.62+1.24*i/8);hp.push(Q(Math.cos(a)*6.8,Math.sin(a)*6.8))}hp.push(Q(2.4,4.6),Q(3.6,0),Q(2.4,-4.6));prims.push({k:'p',z,c:hc,d:xsmooth(hp,true)});
      C(Q(-.6,6.2),1.3,c,z);C(Q(-.6,-6.2),1.3,c,z);return}
    const hp=[];[-125,-95,-55,-15,25,58].forEach(g=>{const a=g*Math.PI/180;hp.push(Q(Math.cos(a)*6.8,Math.sin(a)*6.8))});hp.push(Q(3.1,2.4),Q(1.7,-1.5),Q(-2.6,-5.2));
    prims.push({k:'p',z,c:hc,d:xsmooth(hp,true)});C(Q(-.5,-.9),1.4,EAR,z);C(Q(-.7,6.05),1.25,c,z)};
  const fist=(E,W,c,z)=>{const l=Math.hypot(W[0]-E[0],W[1]-E[1])||1;C([W[0]+(W[0]-E[0])/l*1.7,W[1]+(W[1]-E[1])/l*1.7],2.75,c,z)};
  const shoe=(F,T,c,z,sole)=>{const l=Math.hypot(T[0]-F[0],T[1]-F[1])||1,hl=[F[0]-(T[0]-F[0])/l*1.7,F[1]-(T[1]-F[1])/l*1.7],G=xseg(prims,hl,T,XSEG.ft,c,z);xover(prims,G,'b',.02,.98,.32,sole,z)};
  const muscles=(G,part,z,op)=>MO.forEach(([pt,sd,u0,u1,dp,ex])=>{if(pt!==part||!G)return;if(sd==='cap')return xcap(prims,G,u0,GR,z,op);xover(prims,G,sd,u0,u1,dp,GR,z,op,ex==='line');
    if(ex==='abs'){const{F,S}=G;[.56,.7,.84].forEach(u=>{const v=S.f(u)-.25,W=S.f(u)+S.b(u);prims.push({k:'p',z,c:'none',st:'#fff',sw:.55,op:.45,d:[['M',F.P(u,v-.2)],['L',F.P(u,v-.36*W)]]})})}});
  if(o.front){/* front view: symmetric */
    const N=[0,-24],H=[0,-34.4],sw=7.6,hw=4.4,aU=o.arm[0],aF=o.arm[1],lg=o.leg;
    const TR=[[0,-26.4],[4.2,-25.6],[8.8,-23.6],[8.4,-19],[6.9,-14],[5.6,-8.6],[6.5,-3],[6.1,1.2],[2.6,3.4],[0,2.8]],out=[...TR,...TR.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
    [1,-1].forEach(s=>{const Hp=[s*hw,0],K=XA(Hp,s*lg,XLEN.th),F=XA(K,s*lg*.6,XLEN.sh);const g1=xseg(prims,Hp,K,XSEG.th,INK,3),g2=xseg(prims,K,F,XSEG.sh,INK,3);shoe(F,[F[0]+s*4.2,F[1]+.9],INK,3,S1);
      muscles(g1,'th',3,1);muscles(g2,'sh',3,1)});
    prims.push({k:'p',z:2,c:INK,d:xsmooth(out,true)});head([0,-25],H,INK,HAIR,2,1);
    MO.forEach(([pt])=>{if(pt!=='t')return});
    const has=m=>(mus||[]).includes(m)||(mus||[]).includes('full');
    if(has('chest'))[1,-1].forEach(s=>prims.push({k:'p',z:2,c:GR,d:xsmooth([[s*.8,-22.6],[s*4.6,-23.4],[s*7.6,-21.6],[s*7,-18],[s*4,-16.4],[s*.9,-17.4]],true)}));
    if(has('abs')){prims.push({k:'p',z:2,c:GR,d:xsmooth([[-3.3,-15.6],[3.3,-15.6],[3.6,-8],[3,-1.2],[0,.4],[-3,-1.2],[-3.6,-8]],true)});[-12.6,-9.4,-6.2].forEach(y=>prims.push({k:'p',z:2,c:'none',st:'#fff',sw:.5,op:.45,d:[['M',[-3.1,y]],['L',[3.1,y]]]}));prims.push({k:'p',z:2,c:'none',st:'#fff',sw:.5,op:.45,d:[['M',[0,-15]],['L',[0,-1.5]]]})}
    [1,-1].forEach(s=>{const Sx=[N[0]+s*sw,N[1]+1.6],E=XA(Sx,s*aU,XLEN.ua),W=XA(E,s*aF,XLEN.fa);const g1=xseg(prims,Sx,E,XSEG.ua,INK,3),g2=xseg(prims,E,W,XSEG.fa,INK,3);fist(E,W,INK,3);
      if(has('shoulders'))xcap(prims,g1,.4,GR,3.5,1);if(has('biceps'))xover(prims,g1,'c',.2,.9,.62,GR,3.5,1);if(has('forearms'))xover(prims,g2,'c',.05,.7,.7,GR,3.5,1);
      if(k==='latraise')prims.push({k:'db',p:W,c:EQ,z:4})});
    return{prims,J:{F:[0,34],P:[0,0],W:[0,0]},g:o.g}}
  const P=[0,0],N=XA(P,o.t,XLEN.t),M=[(P[0]+N[0])/2,(P[1]+N[1])/2],H=XA(N,o.t+(o.h||0),XLEN.hd);
  const J={P,N,M,H};const ref=r=>typeof r==='string'?J[r]:typeof r[0]==='string'?[J[r[0]][0]+(r[1]||0),J[r[0]][1]+(r[2]||0)]:r;
  const arm=s=>{if(Array.isArray(s)){const E=XA(N,s[0],XLEN.ua);return[E,XA(E,s[1],XLEN.fa)]}return xik(N,ref(s.to),XLEN.ua,XLEN.fa,s.b)};
  const leg=(s,f)=>{let K,F;if(Array.isArray(s)){K=XA(P,s[0],XLEN.th);F=XA(K,s[1],XLEN.sh)}else{[K,F]=xik(P,ref(s.to),XLEN.th,XLEN.sh,s.b)}
    const sa=Math.atan2(F[0]-K[0],F[1]-K[1])*180/Math.PI;return[K,F,XA(F,f!=null?f:sa+90,XLEN.ft)]};
  const[E,W]=arm(o.A),[E2,W2]=arm(o.B),[K,F,T]=leg(o.L,o.fL);Object.assign(J,{E,W,E2,W2,K,F,T});const[K2,F2,T2]=leg(o.M,o.fM);Object.assign(J,{E,W,E2,W2,K,F,K2,F2,T,T2});
  const implement=(t,p,z,c)=>{if(!t)return;prims.push({k:t,p,c,z})};
  const im=imp===undefined?o.imp:imp;
  (o.eq||[]).forEach(e=>{const[t,...r]=e;
    if(t==='$'){const far=r[0].slice(-1)==='2';implement(im,ref(r),o.back?0:far?1:4,far?FAR:EQ)}
    else if(t==='bench'||t==='seat'||t==='pad'){const a=ref(r[0]),b=ref(r[1]);prims.push({k:'pad',a,b,w:t==='pad'?6:7,c:PAD,z:0,legs:t!=='pad'})}
    else if(t==='box'){prims.push({k:'box',a:ref(r[0]),b:ref(r[1]),c:PAD,z:0})}
    else if(t==='bar'){const a=ref(r[0]),b=ref(r[1]);L(a,b,3.6,EQ,0)}
    else if(t==='post'){const a=ref(r[0]),b=ref(r[1]);L(a,b,3.4,PAD,0)}
    else if(t==='cable'){const a=ref(r[0]),b=ref(r[1]);prims.push({k:'cable',a,b,c:r[0].slice(-1)==='2'?FAR:EQ,z:0})}
    else if(t==='knob'){C(ref(r),2.6,EQ,4)}
    else if(t==='wheel'){prims.push({k:'wheel',p:ref(r),c:EQ,z:4})}
    else if(t==='roller'){C(ref(r),4.2,PAD,4)}
    else if(t==='plate2'){const p=ref(r);prims.push({k:'pad',a:[p[0]-6,p[1]+5],b:[p[0]+4,p[1]-7],w:4.6,c:PAD,z:4})}
    else if(t==='wall'){prims.push({k:'wall',x:r[0],c:PAD,z:0})}
    else if(t==='rail'){prims.push({k:'rail',c:PAD,z:0})}
    else if(t==='fly'){C(ref(r),7,PAD,0)}
  });
  /* far limbs */
  const gf1=xseg(prims,P,K2,XSEG.th,FAR,1),gf2=xseg(prims,K2,F2,XSEG.sh,FAR,1);shoe(F2,T2,FAR,1,S2);
  const gf3=xseg(prims,N,E2,XSEG.ua,FAR,1),gf4=xseg(prims,E2,W2,XSEG.fa,FAR,1);fist(E2,W2,FAR,1);
  muscles(gf1,'th',1,.82);muscles(gf2,'sh',1,.82);muscles(gf3,'ua',1,.82);muscles(gf4,'fa',1,.82);
  /* torso, neck and head */
  const TF=xframe(N,P),TS={f:u=>xlerp(XTF,u),b:u=>xlerp(XTB,u)};
  prims.push({k:'p',z:2,c:INK,d:xsmooth([[-.17,0],...XTF,[1.17,-.6],...XTB.slice().reverse().map(([u,v])=>[u,-v])].map(([u,v])=>TF.P(u,v)),true)});
  xdef(prims,{F:TF,S:TS},'t',2,LN);muscles({F:TF,S:TS},'t',2,1);
  head(N,H,INK,HAIR,2);
  /* near limbs */
  const gn1=xseg(prims,P,K,XSEG.th,INK,3),gn2=xseg(prims,K,F,XSEG.sh,INK,3);shoe(F,T,INK,3,S1);xdef(prims,gn1,'th',3,LN);xdef(prims,gn2,'sh',3,LN);muscles(gn1,'th',3,1);muscles(gn2,'sh',3,1);
  const gn3=xseg(prims,N,E,XSEG.ua,INK,3),gn4=xseg(prims,E,W,XSEG.fa,INK,3);fist(E,W,INK,3);xdef(prims,gn3,'ua',3,LN);xdef(prims,gn4,'fa',3,LN);muscles(gn3,'ua',3,1);muscles(gn4,'fa',3,1);
  return{prims,J,g:o.g,gL:o.gL};
}
function xfit(prims,g,gcol){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ext=(p,r)=>{x0=Math.min(x0,p[0]-r);x1=Math.max(x1,p[0]+r);y0=Math.min(y0,p[1]-r);y1=Math.max(y1,p[1]+r)};
  const RAD={bb:10.6,db:5.8,kb:7.5,plate:7.5,wheel:5.4};
  prims.forEach(q=>{if(q.k==='p'){if(q.c!=='none')q.d.forEach(([t,...ps])=>ps.forEach(p=>ext(p,0)))}else if(q.k==='l'||q.k==='pad'||q.k==='cable'){ext(q.a,(q.w||1)/2);ext(q.b,(q.w||1)/2)}else if(q.k==='box'){x0=Math.min(x0,q.a[0]);x1=Math.max(x1,q.b[0]);y0=Math.min(y0,q.a[1])}else if(q.p)ext(q.p,q.r||RAD[q.k]||3)});
  const bodyY1=y1;/* ground: lowest point unless the pose floats */
  prims.forEach(q=>{if(q.k==='box'){q.a=[q.a[0],q.a[1]];q.gy=bodyY1}});
  const gy=g===0?null:bodyY1+(g||0);if(gy!=null)y1=Math.max(y1,gy);
  const w=x1-x0,h=y1-y0,s=Math.min(1.25,82/w,78/h),ox=50-(x0+w/2)*s,oy=(gy!=null?90:50+h*s/2)-y1*s;
  const X=p=>[(p[0]*s+ox).toFixed(1),(p[1]*s+oy).toFixed(1)];
  let out='';const z=[[],[],[],[],[],[]];
  if(gy!=null)z[0].push(`<path d="M6 ${(gy*s+oy+1.5).toFixed(1)}H94" stroke="${gcol||'#2B2160'}" stroke-opacity=".16" stroke-width="2.4" stroke-linecap="round"/>`);
  prims.forEach(q=>{const zi=Math.round(q.z)|0;let e='';
    if(q.k==='p'){e=`<path d="${q.d.map(([t,...ps])=>t+ps.map(p=>X(p).join(' ')).join(' ')).join('')}" fill="${q.c}"${q.st?` stroke="${q.st}" stroke-width="${(q.sw*s).toFixed(2)}" stroke-linecap="round"`:''}${q.op!=null&&q.op!==1?` opacity="${q.op}"`:''}/>`}
    else if(q.k==='l'){const a=X(q.a),b=X(q.b);e=`<path d="M${a}L${b}" stroke="${q.c}" stroke-width="${(q.w*s).toFixed(1)}" stroke-linecap="round"/>`}
    else if(q.k==='c'){const p=X(q.p);e=`<circle cx="${p[0]}" cy="${p[1]}" r="${(q.r*s).toFixed(1)}" fill="${q.c}"/>`}
    else if(q.k==='pad'){const a=X(q.a),b=X(q.b);e=`<path d="M${a}L${b}" stroke="${q.c}" stroke-width="${(q.w*s).toFixed(1)}" stroke-linecap="round"/>`;
      if(q.legs&&gy!=null){const mx=(+a[0]+ +b[0])/2,my=Math.max(+a[1],+b[1]);e=`<path d="M${mx.toFixed(1)} ${my.toFixed(1)}V${(gy*s+oy).toFixed(1)}" stroke="${q.c}" stroke-width="${(3.6*s).toFixed(1)}" stroke-linecap="round"/>`+e}}
    else if(q.k==='box'){const a=X(q.a),b=X(q.b),top=Math.min(+a[1],+b[1]),bot=gy!=null?gy*s+oy:top+20;e=`<rect x="${a[0]}" y="${top}" width="${(b[0]-a[0]).toFixed(1)}" height="${(bot-top).toFixed(1)}" rx="${(3*s).toFixed(1)}" fill="${q.c}"/>`}
    else if(q.k==='cable'){const a=X(q.a),b=X(q.b);e=`<path d="M${a}L${b}" stroke="${q.c}" stroke-width="1.5" stroke-dasharray="0" opacity=".8"/><circle cx="${b[0]}" cy="${b[1]}" r="${(3.4*s).toFixed(1)}" fill="none" stroke="${q.c}" stroke-width="2"/>`}
    else if(q.k==='wall'){const x=(q.x*s+ox).toFixed(1);e=`<path d="M${x} 8V${gy!=null?(gy*s+oy).toFixed(1):92}" stroke="${q.c}" stroke-width="4" stroke-linecap="round"/>`}
    else if(q.k==='rail'){e=gy!=null?`<path d="M14 ${(gy*s+oy-2).toFixed(1)}H86" stroke="${q.c}" stroke-width="4" stroke-linecap="round"/>`:''}
    else{const p=X(q.p),r=(RAD[q.k]||4)*s;
      if(q.k==='bb')e=`<circle cx="${p[0]}" cy="${p[1]}" r="${r.toFixed(1)}" fill="${q.c}"/><circle cx="${p[0]}" cy="${p[1]}" r="${(r*.62).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.3"/><circle cx="${p[0]}" cy="${p[1]}" r="${(r*.2).toFixed(1)}" fill="#ECE6FF"/>`;
      else if(q.k==='db')e=`<circle cx="${p[0]}" cy="${p[1]}" r="${r.toFixed(1)}" fill="${q.c}"/><circle cx="${p[0]}" cy="${p[1]}" r="${(r*.3).toFixed(1)}" fill="#ECE6FF"/>`;
      else if(q.k==='kb')e=`<circle cx="${p[0]}" cy="${(+p[1]+5.2*s).toFixed(1)}" r="${(6*s).toFixed(1)}" fill="${q.c}"/><circle cx="${p[0]}" cy="${(+p[1]-.2*s).toFixed(1)}" r="${(3.2*s).toFixed(1)}" fill="none" stroke="${q.c}" stroke-width="${(2.4*s).toFixed(1)}"/>`;
      else if(q.k==='plate')e=`<circle cx="${p[0]}" cy="${p[1]}" r="${r.toFixed(1)}" fill="${q.c}"/><circle cx="${p[0]}" cy="${p[1]}" r="${(r*.28).toFixed(1)}" fill="#ECE6FF"/>`;
      else if(q.k==='wheel')e=`<circle cx="${p[0]}" cy="${p[1]}" r="${r.toFixed(1)}" fill="none" stroke="${q.c}" stroke-width="${(2.6*s).toFixed(1)}"/><circle cx="${p[0]}" cy="${p[1]}" r="${(1.4*s).toFixed(1)}" fill="${q.c}"/>`}
    z[Math.min(5,zi)].push(e)});
  return z.flat().join('');
}
const DEF='<defs><linearGradient id="xg" gradientUnits="userSpaceOnUse" x1="14" y1="10" x2="86" y2="92"><stop offset="0" stop-color="#7A5CFF"/><stop offset=".55" stop-color="#2EC5CE"/><stop offset="1" stop-color="#F2B5D4"/></linearGradient></defs>';
export function poseSVG(k,mus,imp,pal='light'){const r=posePrims(PO[k]||PO.stand,k,mus,imp,pal);
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${DEF}${xfit(r.prims,r.g,PAL[pal].GND)}</svg>`}

/* the other end of each rep: what changes from the pose above, and which joint stays still */
const S=(x={})=>({t:179,h:0,L:[4,0],M:[0,-4],...x});
export const REP={
  squat:[S({A:[80,86],B:[76,82]}),'F'],bsquat:[S(),'F'],fsquat:[S(),'F'],goblet:[S({t:178}),'F'],thruster:[{t:162,h:6,A:[60,168],B:[56,164],L:[78,-16],M:[74,-20]},'F'],
  deadlift:[S({A:[2,2],B:[-2,-2]}),'F'],rdl:[S({A:[2,2],B:[-2,-2]}),'F'],row:[{A:[8,2],B:[4,-2]},'F'],row1:[{A:[6,0]},'P'],cablerow:[{t:172,A:[70,86],B:[66,84]},'P'],
  pulldown:[{t:184,A:[150,172],B:[146,168]},'P'],pullover:[{A:[-172,-172],B:[-176,-176]},'P'],bench:[{A:[262,158],B:[258,154]},'P'],incbench:[{A:[250,158],B:[246,154]},'P'],
  floor:[{A:[266,178],B:[262,174]},'P'],fly:[{A:[182,176],B:[178,172]},'P'],cablefly:[{A:[-20,40],B:[-26,34]},'F'],mpress:[{A:[-30,86],B:[-34,82]},'P'],ohp:[{A:[40,166],B:[36,162]},'F'],
  seatpress:[{A:[62,178],B:[58,174]},'P'],curl:[{A:[2,6],B:[-2,2]},'F'],ccurl:[{A:[2,20],B:[-2,16]},'F'],pushdown:[{A:[-4,112],B:[-8,108]},'F'],ohext:[{A:[176,178],B:[172,174]},'F'],skull:[{A:[186,180],B:[182,176]},'P'],
  bulgarian:[{t:178,L:[20,-4]},'F'],lunge:[{L:[26,-4],M:{to:['F',-30,-2.5],b:-1}},'F'],legpress:[{L:[118,100],M:[114,96]},'P'],legext:[{L:[90,6],M:[92,8]},'P'],legcurl:[{L:[-90,-88],M:[-90,-92]},'P'],
  hipthrust:[{t:238,L:[104,8],M:[102,4]},'F'],bridge:[{t:272,L:[126,-2],M:[122,-6]},'F'],bridge1:[{t:272,L:[126,126],M:[122,-6]},'F'],calf:[{fL:90,fM:90},'F'],swing:[{t:128,h:16,A:[-14,-14],B:[-16,-16],L:[34,-14],M:[28,-18]},'F'],
  facepull:[{A:[70,84],B:[66,80]},'F'],deadbug:[{A:[180,180],B:[176,176],L:[100,30],M:[180,90]},'P'],crunch:[{t:262,h:6,A:[104,104],B:[100,100]},'P'],hangleg:[{L:[4,2],M:[0,-2]},'W'],vsit:[{t:214},'P'],
  climber:[{L:[-74,-74],M:[48,-40]},'W'],pushup:[{t:98,A:[-58,46],B:[-62,42],L:[-80,-80],M:[-82,-82]},'F'],pushinc:[{t:116,A:[-40,58],B:[-44,54],L:[-62,-62],M:[-64,-64]},'F'],pike:[{t:52,A:[-10,80],B:[-14,76]},'F'],
  carry:[{L:[-16,-34],M:[22,4],A:[10,8],B:[-6,-4]},'P'],carry1:[{L:[-14,-32],M:[20,4],B:[-6,10]},'P'],run:[{A:[50,140],B:[-40,40],L:[-30,-70],M:[62,-6]},'P'],bear:[{A:[24,10],B:[-20,-10],L:[-6,-80],M:[14,-84]},'P'],
  stepup:[{L:[8,0],M:[-4,-2]},'F'],backext:[{t:104,h:10},'P'],ytraise:[{A:[60,60],B:[56,56]},'P'],plank:[{h:4,t:95.4},'W'],wallsit:[{h:3},'F'],hollow:[{t:250.6},'P'],rower:[{t:160,A:[70,84],B:[66,80],L:[128,40],M:[130,42]},'F'],frontraise:[{A:[4,4]},'F'],
  pullup:[{t:180},'W'],stand:[{A:[4,6]},'F']
};
const mix=(a,b,u)=>{if(typeof a==='number'&&typeof b==='number')return a+(b-a)*u;if(Array.isArray(a)&&Array.isArray(b)&&typeof a[0]==='number')return a.map((v,i)=>mix(v,b[i],u));return u<.5?a:b};
const RADS={bb:10.6,db:5.8,kb:7.5,plate:7.5,wheel:5.4};
/* every part of the body as a path, for n moments of one rep. Same parts in the same order in every frame. */
export function poseFrames(k,mus,imp,pal='dark',n=20){
  const a=PO[k]||PO.stand,[db,anc]=REP[k]||[{h:(a.h||0)+3},'F'],b={...a,...db};if(a.front)return null;
  const fr=[];for(let i=0;i<n;i++){const u=i/(n-1),o={...a};['t','h','A','B','L','M','fL','fM'].forEach(q=>{if(a[q]!==undefined||b[q]!==undefined)o[q]=mix(a[q]??b[q],b[q]??a[q],u)});fr.push(posePrims(o,k,mus,imp,pal))}
  /* hold one joint still so the body moves and the camera does not */
  const A0=fr[0].J[anc]||[0,0],box=[1e9,1e9,-1e9,-1e9];
  fr.forEach(f=>{const j=f.J[anc]||[0,0];f.o=[A0[0]-j[0],A0[1]-j[1]];f.prims.forEach(q=>{const ex=(p,r)=>{const x=p[0]+f.o[0],y=p[1]+f.o[1];box[0]=Math.min(box[0],x-r);box[2]=Math.max(box[2],x+r);box[1]=Math.min(box[1],y-r);box[3]=Math.max(box[3],y+r)};
    if(q.k==='p'){if(q.c!=='none')q.d.forEach(([t,...ps])=>ps.forEach(p=>ex(p,0)))}else if(q.a&&q.b){ex(q.a,(q.w||1)/2);ex(q.b,(q.w||1)/2)}else if(q.p)ex(q.p,q.r||RADS[q.k]||3)})});
  const w=box[2]-box[0],h=box[3]-box[1],s=Math.min(1.3,88/w,84/h),ox=50-(box[0]+w/2)*s,oy=92-box[3]*s,f1=v=>v.toFixed(1),gy=a.g===0?null:box[3]*s+oy;
  const circ=(x,y,r)=>`M${f1(x-r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2*r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2*r)} 0Z`;
  const shapes=fr.map(f=>{const X=p=>[(p[0]+f.o[0])*s+ox,(p[1]+f.o[1])*s+oy],out=[];
    const P=(z,d,st)=>out.push({z,d,...st});
    f.prims.forEach(q=>{const z=q.z;
      if(q.k==='p')P(z,q.d.map(([t,...ps])=>t+ps.map(p=>{const v=X(p);return f1(v[0])+' '+f1(v[1])}).join(' ')).join(''),{fill:q.c,stroke:q.st,sw:q.st?q.sw*s:0,op:q.op??1});
      else if(q.k==='l'||q.k==='pad'||q.k==='cable'){const u=X(q.a),v=X(q.b);P(z,`M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}`,{fill:'none',stroke:q.c,sw:q.k==='cable'?1.4:q.w*s,op:q.k==='cable'?.7:1});
        if(q.legs&&gy!=null){const mx=(u[0]+v[0])/2,my=Math.max(u[1],v[1]);P(z,`M${f1(mx)} ${f1(my)}V${f1(gy)}`,{fill:'none',stroke:q.c,sw:3.6*s,op:1})}}
      else if(q.k==='box'){const u=X(q.a),v=X(q.b),top=Math.min(u[1],v[1]);P(z,`M${f1(u[0])} ${f1(top)}H${f1(v[0])}V${f1(gy??top+20)}H${f1(u[0])}Z`,{fill:q.c,op:1})}
      else if(q.k==='wall'){const x=X([q.x,0])[0];P(z,`M${f1(x)} 8V${f1(gy??92)}`,{fill:'none',stroke:q.c,sw:4,op:1})}
      else if(q.k==='rail'){P(z,`M12 ${f1((gy??92)-2)}H88`,{fill:'none',stroke:q.c,sw:4,op:1})}
      else if(q.k==='c'){const u=X(q.p);P(z,circ(u[0],u[1],q.r*s),{fill:q.c,op:1})}
      else{const u=X(q.p),r=(RADS[q.k]||4)*s,hub=pal==='dark'?'#D8D5DE':'#ECE6FF';
        if(q.k==='kb'){P(z,circ(u[0],u[1]+5.2*s,6*s),{fill:q.c,op:1});P(z,circ(u[0],u[1]-.2*s,3.2*s),{fill:'none',stroke:q.c,sw:2.4*s,op:1})}
        else{P(z,circ(u[0],u[1],r),{fill:q.c,op:1});P(z,circ(u[0],u[1],r*.3),{fill:hub,op:1})}}});
    return out.map((q,i)=>[q,i]).sort((x,y)=>x[0].z-y[0].z||x[1]-y[1]).map(x=>x[0])});
  const m=shapes[0].length;if(shapes.some(x=>x.length!==m))return null;
  return{gy,parts:shapes[0].map((q,i)=>({fill:q.fill,stroke:q.stroke,sw:q.sw,op:q.op,d:shapes.map(x=>x[i].d)}))};
}
