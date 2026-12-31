export const notes={
 idea:'兔子就是小写毛笔字“sora”里的那个 o：黑脸、两颗 X 纽扣、一枚橙色光珠系住的领结。长耳朵先是“猛击”的箭头，放手后变成飞行拖在身后的光带，落地后弯成发光的垂柳，枝条和蓝紫色的雾从耳朵上垂下来。旧标志被一圈笔触的光握住、压小、朝反方向甩出去，碎成五点光；五点光飞回来，一笔一笔写出 s、r、a、STUDIO，第五点系好领结。静下来以后，耳朵之间的小火苗会低头碰一下兔子的额头，它抬眼、眨一下。',
 research:'官方主视觉里的标题是饱满的白色毛笔小写字：o 上薄下厚、中间有一点，r 的横画像飞出去的刀锋，i 的点是一撇火苗，下面一行细线小型大写。这里量了笔画粗细、收笔的毛刺和小字的比例，再自己写 s、o、r、a，不描原字。故事取自公开介绍：柳树的光碎成五点散落各地，最后重新合为一体，所以旧标志碎成五点，再由它们写出名字。机制取“猛击”：资料写明人往一个方向弹出、目标往反方向飞；时间停住和箭头只见于转述，预告片里也看不清，所以箭头改由两只耳朵来当，是这里自己的设计。色彩取主视觉的靛蓝、紫罗兰和林子深处那一点橙。原作主角本身就是发白光的长耳生灵，因此不画它，只保留纽扣眼、领结和玩偶的头。白天不能发光，就换成靛蓝墨笔和淡紫的水彩雾。',
 sources:['https://en.wikipedia.org/wiki/Ori_and_the_Will_of_the_Wisps','https://kb.speeddemosarchive.com/Ori/Skills_and_Abilities','https://critpoints.net/2016/01/21/ori-and-the-blind-forest-overview/','https://www.thegamer.com/ori-and-the-will-of-the-wisps-art-interview/','https://www.gamedeveloper.com/design/q-a-designing-the-gorgeous-metroidvania-i-ori-and-the-will-of-the-wisps-i-','https://store.steampowered.com/app/1057090/'],
}
export const overlap=.24
export const legibleAt=.58
const {sin,cos,PI,abs,min,max,pow,sqrt,floor,ceil,hypot,exp}=Math
const rnd=(a,b=0)=>{const x=sin(a*91.73+b*47.31+.37)*43758.5453;return x-floor(x)}
const mix=(a,b,t)=>a+(b-a)*t,sq=x=>x*x
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x
const ss=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
const out=(t,a,b)=>1-pow(1-clamp((t-a)/(b-a)),3)
const back=(t,a,b,o=1.6)=>{const x=clamp((t-a)/(b-a))-1;return 1+x*x*((o+1)*x+o)}
// ---------------------------------------------------------------- the brush
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
// A line through the points [x, y, width], cut into even steps. What sways takes a fixed number of `parts`:
// if that changed with its length, the outline would tremble.
function spine(P,step=5,parts=0){
  const n=P.length,R=[],g=i=>i<0?P[0].map((v,k)=>2*v-P[1][k]):i>=n?P[n-1].map((v,k)=>2*v-P[n-2][k]):P[i]
  for(let i=0;i<n-1;i++){
    const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=max(3,ceil(hypot(c[0]-b[0],c[1]-b[1])/4))
    for(let j=0;j<m;j++){const t=j/m;R.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t),max(0,cr(a[2],b[2],c[2],d[2],t))])}
  }
  R.push(P[n-1])
  const cum=[0];for(let i=1;i<R.length;i++)cum.push(cum[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]))
  const L=cum[cum.length-1],N=parts||max(4,ceil(L/step)),x=[],y=[],w=[],nx=[],ny=[]
  for(let i=0,k=0;i<=N;i++){
    const s=L*i/N;while(k<cum.length-2&&cum[k+1]<s)k++
    const f=clamp((s-cum[k])/max(1e-6,cum[k+1]-cum[k]))
    x.push(mix(R[k][0],R[k+1][0],f));y.push(mix(R[k][1],R[k+1][1],f));w.push(mix(R[k][2],R[k+1][2],f))
  }
  for(let i=0;i<=N;i++){const a=max(0,i-1),b=min(N,i+1),dx=x[b]-x[a],dy=y[b]-y[a],l=hypot(dx,dy)||1;nx.push(-dy/l);ny.push(dx/l)}
  return{x,y,w,nx,ny,L,N,parts}
}
// On the inside (side -1 or 1) of a tight bend an edge would run past the middle of the bend and cross itself.
// There the stroke stays as narrow as the bend allows.
function snug(S,inner){
  let k=[]
  for(let i=0;i<=S.N;i++){
    const p=max(0,i-2),q=min(S.N,i+2),turn=(S.nx[p]*S.ny[q]-S.ny[p]*S.nx[q])*inner,way=(q-p)*S.L/S.N
    k.push(turn>.02?min(1,.56*way/turn/(.5*S.w[i]+.01)):1)
  }
  // it narrows and widens again gently, or the bend would come to a point
  const near=(r,f)=>{k=k.map((_,i)=>f(k.slice(max(0,i-r),min(S.N,i+r)+1)))}
  near(5,v=>min(...v));for(let n=0;n<3;n++)near(4,v=>v.reduce((x,y)=>x+y)/v.length)
  S.k=k;S.inner=inner;return S
}
// The point at arc length s, u half widths to the side. Beyond the ends the line goes straight on.
function edge(S,s,u,out=[0,0]){
  const f=s/S.L*S.N,i=clamp(floor(f),0,S.N-1),k=f-i,j=i+1,q=clamp(k)
  const h=.5*mix(S.w[i],S.w[j],q)*u*(S.k&&u*S.inner>0?mix(S.k[i],S.k[j],q):1)
  out[0]=mix(S.x[i],S.x[j],k)+mix(S.nx[i],S.nx[j],q)*h;out[1]=mix(S.y[i],S.y[j],k)+mix(S.ny[i],S.ny[j],q)*h
  return out
}
const pt=[0,0]
// `even`: points at the same places for all that start together, or two neighbours would cross again and again.
function ribbon(path,S,s0,s1,lo,hi,step=5,cap=0,even=false){
  if(s1<=s0)return
  const m=step<0?-step:max(3,ceil((s1-s0)/step)),q=[]
  if(even){for(let s=s0;s<s1-step*.4;s+=step)q.push(s);q.push(s1)}else for(let i=0;i<=m;i++)q.push(mix(s0,s1,i/m))
  // a round cap needs its points close to the tip
  if(cap)for(let i=1;i<7;i++){const d=cap*(1-cos(i/7*PI/2));if(s0+d<s1)q.push(s0+d,s1-d)}
  if(cap)q.sort((a,b)=>a-b)
  q.forEach((s,i)=>{edge(S,s,lo(s),pt);i?path.lineTo(pt[0],pt[1]):path.moveTo(pt[0],pt[1])})
  for(let i=q.length-1;i>=0;i--){edge(S,q[i],hi(q[i]),pt);path.lineTo(pt[0],pt[1])}
  path.closePath()
}
// A bristled end. tips: [share of the width, how far it reaches, where the slit after it starts, lean].
// All lengths are measured from the end of the line, outwards positive. dir -1 is the landing of the brush.
function bristles(path,S,at,dir,z,from,first,tips){
  const all=tips.reduce((a,p)=>a+p[0],0),deep=min(first,...tips.map(p=>p[2]))*z
  let u=-1,cut=first*z
  for(const [share,tip,next,lean=0] of tips){
    const a=u,b=u+2*share/all,ca=cut,nx=next*z;u=b;cut=nx
    const c=(a+b)/2+lean,to=tip*z
    const side=(p,start,d)=>d<=start?p:mix(p,c,pow(clamp((d-start)/max(1,to-start)),1.15))
    const D=s=>(s-at)*dir,pad=.012
    const lo=s=>side(a,ca,D(s))-(D(s)<ca&&a>-1?pad:0),hi=s=>side(b,nx,D(s))+(D(s)<nx&&b<1?pad:0)
    if(dir>0)ribbon(path,S,max(from,at+deep-1),at+to,lo,hi,4,0,true)
    else ribbon(path,S,at-to,at-deep+1,lo,hi,4)
  }
  return deep
}
// A separate hair next to the stroke, or (as a cut) a dry slit inside it. s0 and s1 are shares of the line.
function hair(path,S,s0,s1,u,w,bend=0){
  const m=max(6,ceil((s1-s0)*S.L/6)),q=[]
  for(let i=0;i<=m;i++){
    const v=i/m,s=mix(s0,s1,v)*S.L,W=max(4,.5*S.w[clamp(floor(s/S.L*S.N),0,S.N)]),h=.5*w*pow(max(0,sin(PI*v)),.6)/W,U=u+bend*sq(2*v-1)
    edge(S,s,U-h,pt);i?path.lineTo(pt[0],pt[1]):path.moveTo(pt[0],pt[1]);q.push(edge(S,s,U+h))
  }
  for(const e of q.reverse())path.lineTo(e[0],e[1])
  path.closePath()
  return path
}
// head and tail: 0 = round, otherwise [first slit, tips]. end: how far the brush has come. z scales the bristles.
function brush(S,head=0,tail=0,hairs=[],path=new Path2D(),end=S.L,z=1){
  let a=0,b=end
  if(head)a=-bristles(path,S,0,-1,z,0,...head)
  if(tail)b=end+bristles(path,S,end,1,z,end<S.L?0:-1e3,...tail)
  const ra=head?0:.5*S.w[min(S.N,2)],rb=tail?0:.5*S.w[max(0,S.N-2)]
  const W=s=>{let k=1;if(ra&&s<ra)k*=sqrt(max(0,1-sq(1-s/ra)));if(rb&&end-s<rb)k*=sqrt(max(0,1-sq(1-(end-s)/rb)));return k}
  ribbon(path,S,a,b,s=>-W(s),s=>W(s),S.parts?-S.parts:S.L<120?2.5:5,head&&tail?0:max(ra,rb))
  for(const h of hairs)hair(path,S,...h)
  return path
}
const move=(P,x,y,k=1)=>P.map(p=>[x+k*p[0],y+k*p[1],k*p[2]])
// ---------------------------------------------------------------- the word
const Y0=420
// s: three quarters of a turn, the weight sits in the spine and the lower bowl
const sS=spine(move([[112,40,34],[96,22,32],[70,14,28],[43,23,33],[29,51,40],[42,82,47],[68,105,52],[84,136,52],[68,169,47],[38,180,43],[12,170,42]],46,Y0))
// o: one turn from the top, thin where the brush lands, heavy at the bottom. Drawn around its own middle.
const HOME=[283,514]
const pO=move([[100,-8,30],[74,0,35],[40,28,40],[19,72,43],[19,122,50],[46,168,58],[98,190,60],[152,177,52],[190,134,42],[202,84,37],[186,38,34],[156,6,34],[128,-8,32]],174-HOME[0],Y0+2-HOME[1])
const sO=spine(pO)
// r: a stem that widens downwards, and an arm shaped like a long ear
const sR1=spine(move([[18,4,30],[22,22,38],[31,60,45],[35,104,51],[27,146,55],[10,176,53]],410,Y0))
const sR2=spine(move([[42,96,14],[52,60,28],[70,30,38],[94,20,37],[120,34,30]],410,Y0))
// a: the turn of the o once more, closed by a crescent
const sA1=spine(move([[116,30,24],[94,10,29],[62,8,34],[30,38,42],[17,90,48],[32,144,51],[66,172,45],[98,154,33],[118,116,20]],546,Y0+4))
const sA2=spine(move([[138,-8,24],[129,24,37],[121,76,45],[124,128,49],[141,162,47],[166,174,44]],546,Y0+4))
const wet=[-8,[[.5,8,-20],[.8,26,-34],[.5,16,-22],[1,40,-40],[.4,24,-26],[.7,34,-30],[.5,14,-18],[.6,22,-8]]]
const hO=[-4,[[.9,2,-14],[1.2,14,-26],[.6,5,-10],[1,18,-34],[.8,4,-6]]],tO=[-4,[[.8,2,-26],[1.1,18,-14],[.6,8,-40],[1.1,22,-20],[.5,10,-12],[.8,2,-6]]],rO=[[.58,.81,1.14,2.6],[.63,.76,1.25,1.8]]
// [line, landing, end, hairs, dry streaks, start, duration]
const strokes={
 s:[[sS,[-2,[[.8,2,-10],[1.3,14,-18],[.6,6,-6],[1.1,20,-12],[.7,8,-4]]],[-4,[[.8,0,-10],[.5,8,-7],[1.3,5,-24],[.5,16,-9],[1.1,9,-16],[.4,20,-8],[.9,8,-20],[.6,14,-4]]],[],[[.66,.93,.62,3.2,.1]],.335,.105]],
 r:[[sR1,0,[-4,[[.9,-10,-12],[.5,0,-8],[1.2,-4,-22],[.5,10,-9],[1.1,6,-18],[.4,20,-8],[.9,14,-26],[.5,26,-4]]],[],[[.53,.97,-.5,3,.1]],.385,.055],
    [sR2,0,[-4,[[1,6,-26],[1.1,20,-12],[.6,14,-34],[.9,32,-6]]],[],[[.48,.95,-.45,3,.1]],.452,.04]],
 a:[[sA1,[-4,[[1,4,-10],[1.3,12,-7],[.8,6,-4]]],0,[],[[.33,.60,-.62,3.2,.1]],.422,.08],
    [sA2,0,[-4,[[.6,20,-10],[1.1,10,-22],[.5,18,-8],[1.2,8,-26],[.5,14,-9],[1,2,-14],[.7,6,-4]]],[],[[.57,.94,.45,3,.1]],.518,.045]],
}
const all=[...strokes.s,...strokes.r,...strokes.a]
for(const k of all)k.push(brush(k[0],k[1],k[2],k[3]))
const oDone=brush(sO,hO,tO,rO)
const slitsO=[hair(new Path2D(),sO,.69,.91,.5,3.6,.15),hair(new Path2D(),sO,.79,.98,-.15,2.6,.1),hair(new Path2D(),sO,.035,.19,.4,3,.1)]
// STUDIO: one thin line of the same brush
const y1=686,h1=50,Y=v=>y1+v*h1
const small=[
 [[454,Y(.12)],[440,Y(.02)],[424,Y(.08)],[422,Y(.28)],[438,Y(.46)],[454,Y(.66)],[448,Y(.94)],[430,Y(1)],[416,Y(.9)]],
 [[468,Y(.04)],[488,Y(.02)],[508,Y(.03)]],[[488,Y(.03)],[487,Y(.5)],[486,Y(1)]],
 [[524,Y(0)],[523,Y(.5)],[526,Y(.88)],[540,Y(1.01)],[554,Y(.88)],[557,Y(.5)],[558,Y(0)]],
 [[578,Y(.02)],[577,Y(.5)],[578,Y(1)]],[[572,Y(.03)],[594,Y(.08)],[612,Y(.34)],[610,Y(.7)],[592,Y(.96)],[574,Y(1)]],
 [[634,Y(0)],[633,Y(.5)],[634,Y(1)]],
 [[674,Y(-.01)],[656,Y(.2)],[652,Y(.56)],[662,Y(.92)],[682,Y(1.01)],[700,Y(.82)],[704,Y(.44)],[694,Y(.1)],[676,Y(-.01)]],
].map(P=>{const S=spine(P.map(([x,y],i)=>[x,y,5*(i?i===P.length-1?.75:1:1.05)]),4);return{S,x0:min(...P.map(p=>p[0])),done:brush(S)}})
// ---------------------------------------------------------------- the leap
// Bash: the ring grips the old logo (until GRIP), the arrow aims, at GO both fly apart, at LAND the ring is the o.
const GRIP=.085,GO=.155,LAND=.37,C0=[400,384],AIM=.96,TOUCH=.772
// From here on it only lives: every five seconds one of the lights comes down to its forehead.
export const rest=.69
const beat=now=>now<rest?now:rest+(now-rest)%1.95
// how small the ring presses the old logo, and the ring itself, which comes from further out
const shrink=t=>mix(1,.42,ss(t,.004,GRIP))-.022*ss(t,.10,GO)
const ringK=t=>shrink(t)*3.98+.6*sq(1-clamp(t/.05))
const pull=t=>28*ss(t,.02,.10)+20*ss(t,.112,GO-.012)
const aim=t=>mix(-.75,AIM,ss(t,.076,.128))+.09*sin(PI*clamp((t-.118)/.034))
const hold=t=>[C0[0]-sin(AIM)*pull(t),C0[1]+cos(AIM)*pull(t)]
// up to the right, over the top, and down along the arch that will be its long ear: [t, x, y, tilt]
const way=[[GO,...hold(GO),AIM],[.175,512,296,.80],[.197,608,221,.55],[.221,664,152,.22],[.245,632,98,-.16],[.267,549,95,-.44],[.293,456,140,-.50],[.322,376,240,-.38],[.348,318,372,-.22],[LAND,HOME[0],HOME[1]-14,-.10]]
const slopeAt=(i,k)=>{const a=way[max(0,i-1)],b=way[min(way.length-1,i+1)];return(b[k]-a[k])/(b[0]-a[0])}
function onWay(t,k){
  let i=0;while(i<way.length-2&&t>way[i+1][0])i++
  const a=way[i],b=way[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h),v=1-u
  return v*v*(1+2*u)*a[k]+u*v*v*h*slopeAt(i,k)+u*u*(3-2*u)*b[k]-u*u*v*h*slopeAt(i+1,k)
}
function head(t,now=t){
  let x,y,k=1,m=1,sx=1,sy=1,a=0
  if(t<=GO){[x,y]=hold(t);a=aim(t);k=ringK(t);m=mix(.04,.21,ss(t,0,GRIP))+.05*ss(t,.10,GO)}
  else if(t<LAND){
    x=onWay(t,1);y=onWay(t,2);a=onWay(t,3)
    k=mix(mix(ringK(GO),.52,ss(t,GO,GO+.05)),1,ss(t,.295,LAND));m=mix(.26,.92,ss(t,GO,GO+.06))
    sy=1+.13*ss(t,.30,LAND);sx=1/sqrt(sy)
  }else{
    const d=t-LAND,e=beat(now)-TOUCH
    let q=exp(-26*d)*(.13*cos(58*d)-.34*sin(58*d))
    if(e>0)q-=.06*exp(-26*e)*sin(62*e)
    sy=1+q;sx=1-q*.5;x=HOME[0];y=HOME[1]+108*(1-sy);m=mix(.92,1,ss(d,0,.03));a=-.10*exp(-30*d)*cos(50*d)
  }
  return{x,y,k,m,sx,sy,a}
}
// ---------------------------------------------------------------- the ears
const ears=[
 {side:-1,S:spine([[250,398,16],[236,348,42],[210,272,60],[172,202,62],[126,164,50],[88,178,35],[66,218,22]]),air:.92,tail:[-20,[[1,30,-60],[.8,66,-34],[1,40,-20]]],hairs:[[.18,.60,-1.12,3]],slits:[[.21,.72,-.12,9,.3],[.35,.84,.22,4.5,.2]]},
 {side:1,S:spine([[324,396,16],[342,334,44],[384,244,66],[456,156,74],[544,114,64],[624,132,48],[680,192,34],[704,254,22]]),air:.80,tail:[-20,[[1,26,-50],[.8,60,-90],[1,44,-30],[.7,70,-20]]],hairs:[[.2,.76,-1.1,3.4],[.40,.65,-1.2,2]],slits:[[.14,.60,.1,11,.4],[.24,.70,-.28,5,.2],[.40,.78,.34,3.5,.1]]},
]
const NODE=14,DT=.0025
const base=(e,t,now=t)=>{const h=head(t,now),r=ears[e].S,x=(r.x[0]-HOME[0])*h.k*h.sx,y=(r.y[0]-HOME[1])*h.k*h.sy,A=cos(h.a),B=sin(h.a);return[h.x+x*A-y*B,h.y+x*B+y*A]}
// While it aims, the two ears lean together into one point: they are the arrow. When it is let go they are swept back.
const BACK=.05
function blade(side,t){
  const g=back(t,.045,.10,1.5),h=head(t),k=ss(t,GO,GO+BACK),len=mix(mix(.06,1,clamp(g))*204*(1+.07*ss(t,.115,GO-.01)),side>0?300:250,k)/(NODE-1),o=[]
  const X=side*31*h.k,Y=-108*h.k-mix(10,-14,k),A=cos(h.a),B=sin(h.a)
  let x=h.x+X*A-Y*B,y=h.y+X*B+Y*A
  for(let i=0;i<NODE;i++){
    const v=i/(NODE-1),turn=clamp(out(t,GO,GO+BACK)*1.35-.35*v),q=h.a+side*(mix(.02,-.27,ss(v,.0,.75))*(1-turn)+PI*.94*turn)
    o.push([x,y,mix(.4,1,clamp(g))*mix(15,44,pow(sin(PI*pow(v,.72)),.85))*(v>.98?.12:1)])
    x+=sin(q)*len;y-=cos(q)*len
  }
  return o
}
const wait=(t,e)=>sin(t*7.5+e*1.9)
const flow=ears.map((E,e)=>{
  const rest=[],frames=[],P=blade(E.side,GO).map(p=>[p[0],p[1]]),V=P.map(()=>[0,0])
  for(let i=0;i<NODE;i++)rest.push(edge(E.S,i/(NODE-1)*E.S.L,0))
  for(let n=0;n<=ceil((1-GO)/DT)+1;n++){
    const t=GO+n*DT;if(t<GO+BACK){blade(E.side,t).forEach((p,i)=>{V[i]=n?[(p[0]-P[i][0])/DT,(p[1]-P[i][1])/DT]:[0,0];P[i]=[p[0],p[1]]})}else{
      const b=base(e,t),pose=e?ss(t,LAND-.004,LAND+.045):ss(t,LAND-.06,LAND+.01),fall=e?1:ss(t,LAND+.012,LAND+.085),len=E.S.L/(NODE-1)*mix(mix(e?.47:.76,E.air,ss(t,GO+BACK,GO+BACK+.06)),1.04,ss(t,LAND,LAND+.13))
      const was=[],T=[]
      for(let i=0;i<NODE;i++){
        const v=i/(NODE-1),w=mix(46,25,v),z=2*(e?.46:.60)*w*pose+34*(1-pose)
        // the short ear first streams straight up, then falls over to its own side
        const tx=mix(b[0]-len*i*.22,rest[i][0]+(b[0]-rest[0][0])*sq(1-v)+5*v*v*wait(t,e),fall),ty=mix(b[1]-len*i*.96,rest[i][1]+(b[1]-rest[0][1])*sq(1-v)+3*v*v*wait(t+.1,e),fall);T.push([tx,ty])
        V[i][0]+=(pose*w*w*(tx-P[i][0])-z*V[i][0])*DT;V[i][1]+=(pose*w*w*(ty-P[i][1])-z*V[i][1]+(1-pose)*1500)*DT
        P[i][0]+=V[i][0]*DT;P[i][1]+=V[i][1]*DT;P[i][0]+=.35*(max(0,(e?42:52+34*v)-P[i][0])-max(0,P[i][0]-745));was.push([P[i][0],P[i][1]])
      }
      for(let j=0;j<10;j++){
        P[0][0]=b[0];P[0][1]=b[1]
        for(let i=1;i<NODE;i++){
          const dx=P[i][0]-P[i-1][0],dy=P[i][1]-P[i-1][1],d=hypot(dx,dy)||1
          if(d>len){const f=(d-len)/d*(i>1?.5:1);P[i][0]-=dx*f;P[i][1]-=dy*f;if(i>1){P[i-1][0]+=dx*f;P[i-1][1]+=dy*f}}
        }
      }
      for(let i=1;i<NODE-1;i++)for(const c of [0,1])P[i][c]+=.12*((P[i-1][c]+P[i+1][c])/2-P[i][c]-pose*((T[i-1][c]+T[i+1][c])/2-T[i][c]))
      const keep=mix(.62,1,pose);for(let i=1;i<NODE;i++){V[i][0]=(V[i][0]+(P[i][0]-was[i][0])/DT)*keep;V[i][1]=(V[i][1]+(P[i][1]-was[i][1])/DT)*keep}
    }
    frames.push(P.map(p=>[p[0],p[1]]))
  }
  return frames
})
const weight=ears.map(E=>{const o=[];for(let i=0;i<NODE;i++)o.push(E.S.w[floor(i/(NODE-1)*E.S.N)]);return o})
const swell=t=>mix(.35,1,ss(t,LAND-.03,LAND+.12))
const aimed=ears.map(E=>blade(E.side,GO))
function ear(e,t,now=t){
  if(t<=GO)return spine(blade(ears[e].side,t),5)
  const f=(min(t,rest)-GO)/DT,i=min(floor(f),flow[e].length-2),q=f-i,A=flow[e][i],B=flow[e][i+1],z=swell(t),m=ss(t,GO,GO+BACK)
  const P=A.map((p,j)=>[mix(p[0],B[j][0],q),mix(p[1],B[j][1],q),mix(aimed[e][j][2],weight[e][j]*z,m)])
  // in the air both wave like ribbons, each in its own time
  const air=ss(t,GO+.025,GO+.065)*(1-ss(t,LAND-.09,LAND-.02))
  // at rest they drift by themselves, follow the head, and twitch when the light has touched it
  const calm=ss(t,.52,rest),hit=beat(now)-TOUCH,twitch=hit>0?exp(-11*hit)*sin(44*hit):0,b0=base(e,min(t,rest)),b1=calm?base(e,t,now):b0
  if(!air&&!calm)return snug(spine(P,5,ears[e].S.N),ears[e].side)
  return snug(spine(P.map((p,j)=>{
    const a=P[max(0,j-1)],b=P[min(NODE-1,j+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,v=j/(NODE-1),d=air*v*(e?22:17)*sin(6.4*v-t*58+e*1.8)+calm*v*(v*(e?10:8)*sin(2.4*v-now*7+e*1.9)+(e?11:-9)*twitch)
    return[p[0]-(b[1]-a[1])/l*d+(b1[0]-b0[0])*(1-v),p[1]+(b[0]-a[0])/l*d+(b1[1]-b0[1])*(1-v),p[2]]
  }),5,ears[e].S.N),ears[e].side)
}
// ---------------------------------------------------------------- the willow
// Where a twig leaves the ear (share of its length), across, length, lean, curl, width, seed
const lit=[
 [[.66,-.92,96,-10,-6,6,1],[.80,-.86,168,-10,4,8,2],[.95,-.55,120,-10,-14,6,3],[1,.35,206,-6,-6,9,4]],
 [[.50,.94,84,-10,-8,6,6],[.585,.94,158,-14,2,8,7],[.665,.94,104,-10,-12,6,8],[.75,.92,206,-12,-2,9,9],[.835,.86,126,-8,-10,6,10],[.93,.66,232,-6,8,10,11],[1,0,130,6,6,7,12]],
]
const dark=[[[.735,-.6,150],[.90,-.6,96]],[[.47,.6,96],[.545,.6,176],[.632,.6,226],[.712,.6,150],[.79,.6,270],[.885,.6,170]]]
const grown=(t,e,from)=>out(t,.44+.07*from+.02*e,.56+.07*from+.02*e)
// ---------------------------------------------------------------- the five lights
const bez=(a,b,c,d,u)=>{const v=1-u,A=v*v*v,B=3*v*v*u,C=3*v*u*u,D=u*u*u;return[A*a[0]+B*b[0]+C*c[0]+D*d[0],A*a[1]+B*b[1]+C*c[1]+D*d[1]]}
const fling=u=>{u=clamp(u);return u+.05*sin(2*PI*u)}
// seed: which part of the old logo it carries away; then the way to the stroke it will write
const lights=[
 {seed:[-150,-150],b:[176,500],c:[70,420],d:edge(sS,0,0),at:.335},
 {seed:[10,-40],b:[190,600],c:[400,800],d:edge(sR1,0,0),at:.385},
 {seed:[150,-150],b:[170,640],c:[640,830],d:edge(sA1,0,0),at:.42},
 {seed:[150,190],b:[200,690],c:[300,800],d:[452,690],at:.462},
 {seed:[-150,190],b:[196,560],c:[210,800],d:[283,677],at:.39},
]
for(const l of lights){const C=hold(GO),z=shrink(GO);l.a=[C[0]+l.seed[0]*z,C[1]+l.seed[1]*z]}
const FIVE=[strokes.s,strokes.r,strokes.a]
function light(i,t,perch){
  const l=lights[i]
  if(t<l.at)return bez(l.a,l.b,l.c,l.d,fling((t-GO)/(l.at-GO)))
  if(i===4)return l.d
  if(i===3){
    const u=(t-.465)/.10,x=mix(430,716,clamp(u)),y=711-20*cos(x*.075)
    if(u<1)return[x,y];const k=ss(u,1,1.35);return bez([716,731],[738,700],[700,668],[679,712],k)
  }
  const L=FIVE[i]
  for(let j=0;j<L.length;j++){
    const [S,,,,,from,span]=L[j],p=(t-from)/span
    if(p<=1)return p>=0||!j?edge(S,max(0,p)*S.L,0):(()=>{const q=L[j-1],e=edge(q[0],q[0].L,0),n=edge(S,0,0),k=ss(t,q[5]+q[6],from);return[mix(e[0],n[0],k)+18*sin(PI*k),mix(e[1],n[1],k)]})()
  }
  const q=L[L.length-1],e=edge(q[0],q[0].L+16,0),end=q[5]+q[6],k=ss(t,end,end+.115)
  const [b,c]=[[[46,650],[30,540]],[[600,470],[430,250]],[[776,640],[786,500]]][i]
  return bez(e,b,c,perch||e,k)
}
// ---------------------------------------------------------------- the colours
const NIGHT={white:'#ffffff',thread:'#bdb6ff',barb:'#9b8df2',face:'#1a1048',near:'#1a2a74',button:'#4336ab',ember:'#ffb05a',core:'#fffbd0',rose:'#f0687a',gold:'#ffc468',yolk:'#ffe284'}
const DAY={white:'#241a66',thread:'#6a55c9',barb:'#8a78da',face:'#e4dcff',near:'#4a3d9c',button:'#b9abf5',ember:'#ef7d33',core:'#ffd9a0',rose:'#d8486a',gold:'#e58a3a',yolk:'#ffb45e'}
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>floor(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)+.5).toString(16).padStart(2,'0')).join('')
export function paint({c,fill,at,cut,fade},t,now=t){
  const g=c.canvas.width/800
  c.setTransform(g,0,0,g,0,0)
  if(t<=.002)return
  // Without WebGL the tools turn the colours over for the light page; then this drawing uses its own day colours.
  fill('M0 0','#ffffff')
  const K=c.fillStyle==='#ffffff'?NIGHT:DAY
  const ink=(p,col)=>{c.fillStyle=col;c.fill(p)}
  const disc=(x,y,rx,ry,col)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,7);ink(p,col)}
  // before it goes, the light rises once more and it looks after it
  const T=beat(now),bye=ss(t,.79,.88)*(1-ss(t,.93,.995))
  const h=head(t,now),both=t>.045?[ear(0,t,now),ear(1,t,now)]:null,tips=[]
  // twigs
  if(t>.44){
    const near=new Path2D(),barbs=new Path2D(),threads=new Path2D()
    dark.forEach((list,e)=>list.forEach(([from,side,D],i)=>{
      const S=both[e],k=grown(t,e,from-.5);if(k<=0)return
      const a=edge(S,from*S.L,side),P=[],parts=ceil(D/6);D*=k
      for(let j=0;j<=6;j++){const v=j/6;P.push([a[0]-.12*D*v+(4+D*.03)*v*sin(2*v-now*7+i*2.1+e),a[1]+D*v,[4,3,3.4,5.4,6.4,4,.6][j]*k])}
      const T=spine(P,6,parts);brush(T,0,0,[],near)
      for(let j=0;j<D/13;j++){
        const v=.26+.70*j/(D/13),p=edge(T,min(v,.97)*T.L,0),q=j%2?1:-1,l=(15+9*sin(PI*v))*k
        const C=[[p[0]-1.2,p[1]-3],[p[0]+q*l*.40,p[1]+l*.25],[p[0]+q*l*.42,p[1]+l*1.2],[p[0]+q*l*.16,p[1]+l*.6],[p[0]+1.2,p[1]+3]]
        if(q<0)C.reverse()
        near.moveTo(...C[0]);near.quadraticCurveTo(...C[1],...C[2]);near.quadraticCurveTo(...C[3],...C[4]);near.closePath()
      }
    }))
    lit.forEach((list,e)=>list.forEach(([from,u,D,lean,curl,w,seed])=>{
      const S=both[e],k=grown(t,e,from-.5);if(k<=0)return
      const parts=ceil(D/6)+4;D*=k;lean*=k;curl*=k
      // It leaves along the middle line of the ear: on the inside of the bend the edge itself runs backwards,
      // and a twig that followed it would flap. Its root is pointed and stays under the white.
      const s0=from*S.L,m0=edge(S,s0-12,0),m1=edge(S,s0+12,0),l=hypot(m1[0]-m0[0],m1[1]-m0[1])||1,tx=(m1[0]-m0[0])/l,ty=(m1[1]-m0[1])/l
      const a=edge(S,s0,u),root=from<.9?20:from<1?70:44,P=[[a[0]-tx*root,a[1]-ty*root,w*.12]]
      for(let i=0;i<=7;i++){
        const v=i/7,m=1-v,sway=(5+D*.035)*v*sin(2.4*v-now*8+seed*1.7)
        const q1=[a[0]+tx*D*.28,a[1]+ty*D*.28],q2=[a[0]+tx*D*.24+lean*.6,a[1]+D*.6],q3=[a[0]+tx*D*.24+lean+curl,a[1]+D]
        const B=j=>m*m*m*a[j]+3*m*m*v*q1[j]+3*m*v*v*q2[j]+v*v*v*q3[j]
        P.push([B(0)+sway,B(1),w*k*[.62,.42,.34,.5,.86,.62,.4,.08][i]])
      }
      const T=spine(P,6,parts);brush(T,0,0,[],threads);tips[seed]=edge(T,T.L*.985,0)
      const n=floor(D/8)
      for(let j=0;j<n;j++){
        const v=.40+.56*j/n,dir=j%2?1:-1,r=(7+11*sin(PI*clamp((v-.36)/.66)))*(.8+.4*rnd(seed,j))*k,p=edge(T,v*T.L,0),e2=edge(T,min(T.L*.999,v*T.L+r),0)
        const dx=e2[0]-p[0],dy=e2[1]-p[1],ox=-dy*dir,oy=dx*dir
        barbs.moveTo(p[0]-dy*.07,p[1]+dx*.07)
        barbs.quadraticCurveTo(p[0]+dx*.5+ox*.3,p[1]+dy*.5+oy*.3,p[0]+dx*1.35+ox*.5,p[1]+dy*1.35+oy*.5)
        barbs.quadraticCurveTo(p[0]+dx*.6+ox*.16,p[1]+dy*.6+oy*.16,p[0]+dy*.07,p[1]-dx*.07);barbs.closePath()
      }
    }))
    ink(near,K.near);ink(barbs,K.barb);ink(threads,K.thread)
  }
  const born=ss(t,GO+.03,GO+.09),dip=72*ss(T,.70,TOUCH)*(1-back(T,TOUCH,.91,1.9))-54*bye
  const flame=i=>{
    if(born<=0)return
    const l=lights[i],perch=i===0?tips[4]:i===1?[287+6*sin(now*5.5),312+6*sin(now*7.5)+dip]:i===2?tips[11]:null
    const p=light(i,t,perch),o=light(i,t-.02,perch),fly=t<l.at,far=hypot(p[0]-o[0],p[1]-o[1])
    if(i===4&&!fly){
      const z=mix(9,19,back(t,l.at,l.at+.04,3)),G=c.createRadialGradient(p[0]-z*.2,p[1]-z*.2,0,p[0],p[1],z)
      G.addColorStop(0,K.core);G.addColorStop(.40,K.yolk);G.addColorStop(.74,K.ember);G.addColorStop(1,K.rose)
      return disc(p[0],p[1],z,z,G)
    }
    // a comet while it flies, a small flame where it rests
    const end=i<3?FIVE[i][FIVE[i].length-1]:null,writes=!fly&&t<(i===3?.565:end[5]+end[6])
    const after=fly?GO+.02:i===3?.565:end[5]+end[6]
    const rest=1-clamp(far/26),z=(fly?mix(1.8,1,ss(t,GO+.12,l.at)):i===3?mix(1,.72,ss(t,.57,.60)):i===1?mix(1,1.45,ss(t,.60,.66)):1)*mix(.4,1,born),P=[]
    if(writes)return disc(p[0],p[1],5,5,K.core)
    for(let j=8;j>=0;j--){
      const v=j/8,q=light(i,max(after,t-j*(fly?.0112:.0085)),perch),r=1-v
      P.push([q[0]+rest*v*5*sin(now*19+i-v*2),q[1]-rest*(i===3?0:30*z)*v,(fly?11.5:14)*z*(j?pow(r,1.25)*mix(1,.92,rest):.9)])
    }
    const T=spine(P,4),e=P[0],G=c.createLinearGradient(p[0],p[1],e[0]+.01,e[1]+.01)
    G.addColorStop(0,K.gold);G.addColorStop(.30,K.ember);G.addColorStop(.68,K.rose);G.addColorStop(1,K.button)
    ink(brush(T),G);disc(p[0],p[1],4.6*z,4.6*z,K.core)
  }
  // one of them passes behind the long ear
  const hidden=i=>i===1&&t>.50&&t<.69
  if(hidden(1))flame(1)
  // ears
  if(both)both.forEach((S,e)=>{
    if(S.L<30)return
    const E=ears[e],z=mix(.4,1,ss(t,LAND,LAND+.12))
    ink(brush(S,0,E.tail,t<GO+.05?[]:E.hairs,undefined,undefined,min(z,S.L/90)),K.white)
    const zz=S.w[S.N>>1]/E.S.w[E.S.N>>1]
    cut(()=>fade(ss(t,.06,.10),()=>{for(const [a,b,u,w,r] of E.slits)ink(hair(new Path2D(),S,a,b,u,w*zz,r),K.white)}))
  })
  // the ring is the o is the head
  c.save();c.translate(h.x,h.y);c.rotate(h.a);c.scale(h.k*h.sx,h.k*h.sy)
  const calm=t>LAND+.03
  if(t>GO)fade(ss(t,GO,GO+.025),()=>disc(-1,6,84,86,K.face))
  fade(ss(t,0,.03),()=>ink(calm?oDone:brush({...sO,w:sO.w.map(v=>v*h.m)},hO,tO,rO,undefined,undefined,mix(.3,1,h.m)),K.white))
  if(t>GO)cut(()=>fade(ss(t,GO,GO+.1),()=>{for(const p of slitsO)ink(p,K.white)}))
  // eyes: two buttons, sewn on with a cross
  const see=back(t,.225,.27)
  if(see>0){
    // the light comes down to its forehead: it looks up, and winks when it is touched
    const up=max(ss(T,.69,.74)*(1-ss(T,.83,.89)),bye),shut=max(ss(T,TOUCH-.016,TOUCH+.010)*(1-ss(T,TOUCH+.030,TOUCH+.060)),ss(T,1.70,1.712)*(1-ss(T,1.726,1.745)))
    for(const [x,y,a] of [[-32,9,.05],[33,7,-.06]])at(x,y-7*up,a,()=>{
      disc(0,0,25,25.5,K.button)
      const r=14.5,z=mix(1,.22,shut)
      ink(brush(spine([[-r,-r*.9*z,7],[0,0,11.5],[r,r*.95*z,7]],2.5)),K.white);ink(brush(spine([[r*.95,-r*z,7],[0,0,10.5],[-r,r*.9*z,7]],2.5)),K.white)
    },see)
  }
  c.restore()
  // letters: where the brush has just been, the light is still warm
  const warmth=(p,r,k)=>{const G=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);G.addColorStop(0,blend(K.white,K.gold,k));G.addColorStop(.3,blend(K.white,K.gold,.7*k));G.addColorStop(1,K.white);return G}
  all.forEach(([S,hd,tl,hr,sl,from,span,done])=>{
    const p=clamp((t-from)/span);if(p<=0)return
    const cool=1-ss(t,from+span,from+span+.07)
    if(p>=1&&t>from+span+.05)ink(done,cool>0?warmth(edge(S,S.L,0),62,cool):K.white)
    else{
      const fat=ss(t,from+span*.3,from+span+.05),T={...S,w:S.w.map((w,i)=>w*mix(mix(.3,1,ss(p-i/S.N,-.04,.30))*(p<1?mix(.42,1,ss((p-i/S.N)*S.L,-6,44)):1),1,fat))}
      ink(brush(T,hd,p<1?wet:tl,hr,undefined,p*S.L,p<1?.8:1),warmth(edge(S,p*S.L,0),62,cool))
    }
    cut(()=>fade(ss(t,from+span,from+span+.06),()=>{for(const q of sl)ink(hair(new Path2D(),S,...q),K.white)}))
  })
  // bow: the head of the arrow, tied with the fifth light
  const open=t<LAND?back(t,.065,.12)*mix(.44,.62,ss(t,GO,GO+.05)):mix(.62,1,back(t,.39,.465,3.4))
  if(open>0){
    c.save();c.translate(h.x,h.y);c.rotate(h.a);c.scale(h.k,h.k);c.translate(0,108*h.sy+mix(22,55,ss(t,GO,LAND)))
    const knot=mix(8,17,ss(t,.38,.41)),bl=spine([[-knot,-1,14*open],[-17-22*open,-13*open,30*open],[-17-48*open,-21*open,38*open],[-17-74*open,-11*open,30*open]]),br=spine([[knot,-1,14*open],[17+22*open,-15*open,30*open],[17+48*open,-23*open,38*open],[17+74*open,-39*open,28*open]])
    ink(brush(bl,0,[-6,[[.8,12,-16],[1,30,-10],[.8,16,-24],[1,38,-8]]],[],undefined,undefined,open),K.white);ink(brush(br,0,[-6,[[.8,20,-14],[1,36,-10],[.8,18,-22],[1,12,-6]]],[],undefined,undefined,open),K.white)
    c.restore()
  }
  // STUDIO
  const w=light(3,t)[0]
  if(t>.462)for(const {S,x0,done} of small){const p=t>.575?1:clamp((w-x0)/38);if(p>=1)ink(done,K.white);else if(p>0)ink(brush(S,0,0,[],undefined,max(6,p*S.L)),K.white)}
  // the five lights
  for(let i=0;i<5;i++)if(!hidden(i))flame(i)
}
const F=v=>v.toFixed(4),V2=p=>'vec2('+F(p[0])+','+F(p[1])+')'
export const shader=`
vec4 oriSoft(sampler2D tex,vec2 uv,float lod){
 float d=exp2(lod)/res*.8;
 vec4 a=textureLod(tex,uv,lod)*2.;
 a+=textureLod(tex,uv+vec2(d,d*.4),lod)+textureLod(tex,uv+vec2(-d*.4,d),lod)+textureLod(tex,uv+vec2(-d,-d*.4),lod)+textureLod(tex,uv+vec2(d*.4,-d),lod);
 return a/6.;
}
float oriBlob(vec2 q,vec2 c,vec2 r){vec2 v=(q-c)/r;return exp(-dot(v,v));}
vec4 oriMist(vec2 q,float t){
 float x=q.x,y=q.y;
 // the crown of the willow: everything that hangs below the two ears
 float yr=x<544.?146.+250.*pow((544.-x)/220.,1.6):146.+124.*pow(min(1.7,(x-544.)/160.),2.2);
 float yl=x>126.?194.+204.*pow((x-126.)/124.,1.5):194.+44.*pow((126.-x)/60.,2.);
 float d=y-mix(yl,yr,smoothstep(262.,312.,x));
 // broad strokes that hang down and swing a little, each with its own length
 float bend=x+20.*sin(y*.009+now*3.)+.10*y;
 float one=noise(vec2(bend*.020,1.7+now*.25)),two=noise(vec2(bend*.047+7.,y*.0022-now*.3)),hairs=noise(vec2(bend*.15,y*.003));
 float cloud=noise(q*vec2(.0048,.009)+vec2(now*.6,2.))*.62+noise(q*vec2(.011,.021)+vec2(5.-now*.5,-now*.4))*.38;
 float veil=smoothstep(.30,.72,.62*one+.38*two+.10*(hairs-.5));
 float sides=smoothstep(0.,150.,x+70.*(cloud-.5))*(1.-smoothstep(660.,800.,x+70.*(cloud-.5)));
 float low=1.-smoothstep(560.,770.,y+150.*(cloud-.5)+.0008*sq(x-390.));
 float a=smoothstep(-34.,50.,d)*sides*low*mix(.62+.30*cloud,1.,veil*(1.-smoothstep(260.,470.,d+150.*(one-.5))));
 // it unrolls downwards from the ears
 float reach=760.*smoothstep(.465,.67,t);
 a*=1.-smoothstep(reach-150.,reach,d+90.*(one-.5));
 // blue under the leaves, violet in the middle, rose above the ground
 float g=y+90.*(cloud-.5);
 vec3 col=mix(vec3(.16,.27,.80),vec3(.34,.26,.80),smoothstep(0.,170.,d));
 col=mix(col,vec3(.47,.27,.74),smoothstep(330.,500.,g));
 col=mix(col,vec3(.74,.36,.72),smoothstep(480.,660.,g));
 col*=mix(.66,1.10,veil*(1.-smoothstep(330.,560.,y)*.7)+.35*cloud);
 col+=vec3(1.,.46,.26)*.42*oriBlob(q,vec2(283.,676.),vec2(130.,75.));
 vec2 b=min(q,800.-q);
 a*=smoothstep(0.,50.,min(b.x,b.y))*.86;
 if(light){
  // by day it is a wash of thin colour on the page
  col=mix(vec3(.60,.70,.98),vec3(.71,.64,.97),smoothstep(0.,200.,d));
  col=mix(col,vec3(.82,.68,.95),smoothstep(330.,500.,g));
  col=mix(col,vec3(.98,.72,.86),smoothstep(480.,660.,g));
  col=mix(col,vec3(1.),.30*(1.-veil)*(1.-smoothstep(330.,560.,y)*.7));
  col=mix(col,vec3(1.,.70,.52),.65*oriBlob(q,vec2(283.,676.),vec2(120.,70.)));
  a*=.86;
 }
 return vec4(col*a,a);
}
// night paint to day pigment: light becomes ink, the dark face becomes paper, fire stays fire
// leaf: a twig in the back. Where a pale twig crosses it the edge pixels are a mixture of the two, and must not take the way over the paper of the face:
// they came out lighter than both, a row of sparks along every barb
vec3 oriInk(vec3 c,float body,float leaf){
 float v=sat((c.r-.10)/.90),h=c.r-c.b;
 vec3 ink=mix(vec3(.33,.24,.72),vec3(.115,.075,.36),body);
 vec3 cold=mix(mix(vec3(.90,.875,1.),vec3(.60,.55,.90),leaf),ink,pow(v,.8))+max(0.,-h)*vec3(.27,.02,.62)*v;
 cold=mix(cold,vec3(.60,.55,.90),smoothstep(.02,.05,c.g-c.r)*(1.-v));
 vec3 fire=mix(vec3(.86,.24,.42),vec3(.95,.46,.13),smoothstep(.42,.68,c.g));
 vec3 o=mix(cold,fire,smoothstep(0.,.50,h));
 return mix(o,vec3(1.,.84,.52),smoothstep(.02,.045,c.g-1.+.39*h)*smoothstep(.10,.15,h));
}
vec3 oriInk(vec3 c,float body){return oriInk(c,body,0.);}
vec4 oriLayer(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec4 n=oriSoft(tex,uv,2.2),m=oriSoft(tex,uv,3.8),f=oriSoft(tex,uv,5.4);
 vec4 mist=oriMist(q,t);
 vec3 bare=a.rgb/max(a.a,.001);
 float leaf=smoothstep(-.035,0.,bare.g-bare.r)*(1.-smoothstep(.72,.9,min(bare.r,bare.g)));
 // light has a core: thin hairs and rims are cooler than the body of a stroke
 float pale=smoothstep(.55,.8,min(a.r,a.g)/max(a.a,.001))*smoothstep(.90,.97,a.b/max(a.r,.001));
 float body=smoothstep(.30,.90,n.b);
 a.rgb=mix(a.rgb,a.rgb*mix(vec3(.70,.76,1.),vec3(1.),body),pale);
 float warm=max(0.,m.r-m.b),near=max(0.,f.r-f.b);
 if(light){
  a.rgb=oriInk(a.rgb/max(a.a,.001),body,leaf)*a.a;
  a.rgb=mix(a.rgb,a.a*vec3(.50,.12,.34),pale*sat(warm*1.6+near*3.)*.55);
  float halo=sat(m.b*.26+f.b*.22),ember=sat(max(0.,n.r-n.b)*.5+warm*1.5+near*1.2);
  vec4 wash=vec4(vec3(.66,.60,.97)*halo,halo);
  wash=vec4(1.,.66,.42,1.)*ember*.8+wash*(1.-ember*.8);
  wash+=mist*(1.-wash.a);
  return a+wash*(1.-a.a);
 }
 // a warm light nearby colours the paint
 a.rgb=mix(a.rgb,a.rgb*vec3(1.,.84,.70),pale*sat(warm*2.2+near*5.));
 float within=smoothstep(.55,.95,n.b);
 vec3 glow=vec3(.10,.44,.95)*(n.b*.50+m.b*.34)*(1.-.72*within)+vec3(.26,.18,.78)*f.b*.46*(1.-.4*within)+vec3(1.,.42,.12)*(max(0.,n.r-n.b)*1.2+warm*2.2+near*1.6);
 vec2 e=min(q,800.-q);
 glow*=smoothstep(0.,40.,min(e.x,e.y));
 vec4 back=mist;
 back.rgb+=glow;
 back.a=max(back.a,sat(max(glow.r,max(glow.g,glow.b))));
 return a+back*(1.-a.a);
}
const vec2 oriSeed[5]=vec2[5](${lights.map(l=>V2(l.seed)).join()});
const vec2 oriA[5]=vec2[5](${lights.map(l=>V2(l.a)).join()});
const vec2 oriB[5]=vec2[5](${lights.map(l=>V2(l.b)).join()});
const vec2 oriC[5]=vec2[5](${lights.map(l=>V2(l.c)).join()});
const vec2 oriD[5]=vec2[5](${lights.map(l=>V2(l.d)).join()});
const float oriT[5]=float[5](${lights.map(l=>F(l.at)).join()});
vec2 oriBez(int i,float t){
 float u=sat((t-${F(GO)})/(oriT[i]-${F(GO)}));u+=.05*sin(6.28318*u);
 vec2 a=mix(oriA[i],oriB[i],u),b=mix(oriB[i],oriC[i],u),c=mix(oriC[i],oriD[i],u);
 return mix(mix(a,b,u),mix(b,c,u),u);
}
// the old logo, at a place given from its middle; moon turns its colours into cold light
vec4 oriOld(vec2 v,float lod,float moon){
 vec2 s=v+vec2(${F(C0[0])},${F(C0[1])});
 if(min(s.x,s.y)<0.||max(s.x,s.y)>800.)return vec4(0.);
 vec4 c=textureLod(prevMap,s/800.,lod);
 float l=dot(c.rgb,vec3(.3,.55,.15))/max(c.a,.001);
 vec3 cold=light?mix(vec3(.20,.13,.47),vec3(.62,.55,.93),l):mix(vec3(.17,.17,.60),vec3(.84,.86,1.),smoothstep(.05,.85,l));
 return vec4(mix(c.rgb,cold*c.a,moon),c.a);
}
float oriOut(float t,float a,float b){float x=1.-sat((t-a)/(b-a));return 1.-x*x*x;}
vec4 oriCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 vec4 old=vec4(0.);
 float back=28.*smoothstep(.02,.10,t)+20.*smoothstep(.112,${F(GO-.012)},t);
 vec2 C=vec2(${F(C0[0])},${F(C0[1])})+vec2(${F(-sin(AIM))},${F(cos(AIM))})*back;
 float press=1.-.58*smoothstep(.004,${F(GRIP)},t)-.022*smoothstep(.10,${F(GO)},t);
 float moon=smoothstep(.01,${F(GRIP+.02)},t);
 if(t<${F(GO)}){
  old=oriOld((q-C)/press,max(0.,-log2(press)-.25),moon);
 }else{
  float u=smoothstep(${F(GO)},${F(GO+.085)},t);
  float z=mix(${F(shrink(GO))},.23,u);
  for(int i=0;i<5;i++){
   vec2 P=oriBez(i,t),V=P-oriBez(i,t-.004);
   V=length(V)>.01?normalize(V):vec2(${F(-sin(AIM))},${F(cos(AIM))});
   vec2 d=q-P,w=vec2(dot(d,V),dot(d,vec2(-V.y,V.x)));
   float pullout=1.+1.1*smoothstep(${F(GO+.01)},${F(GO+.07)},t);
   w.x/=w.x<0.?pullout:mix(1.,1.3,u);w.y*=mix(1.,1.35,u);
   vec2 v=oriSeed[i]+(V*w.x+vec2(-V.y,V.x)*w.y)/z;
   float own=1.;
   for(int j=0;j<5;j++)if(j!=i){
    vec2 g=oriSeed[j]-oriSeed[i];float m=dot(v-.5*(oriSeed[i]+oriSeed[j]),g)/length(g);
    own*=1.-smoothstep(-3.,3.,m);
   }
   vec2 room=mix(vec2(260.,260.),vec2(w.x<0.?24.:16.,15.),smoothstep(0.,.8,u));
   own*=1.-smoothstep(.55,1.,length(w/room));
   vec4 c=oriOld(v,1.2,1.);
   float l=dot(c.rgb,vec3(.33))/max(c.a,.001);
   vec3 gold=light?mix(vec3(.80,.32,.10),vec3(1.,.66,.30),l):mix(vec3(1.,.50,.20),vec3(1.,.92,.72),l);
   c.rgb=mix(c.rgb,gold*c.a,smoothstep(${F(GO+.015)},${F(GO+.10)},t));
   old+=c*own*(1.-old.a);
  }
  old*=1.-smoothstep(${F(GO+.04)},${F(GO+.08)},t);
 }
 // inside the ring time stands still
 float R=108.*(press*3.98+.6*sq(1.-sat(t/.05)))*(1.+.35*smoothstep(${F(GO)},${F(GO+.06)},t));
 float inside=(1.-smoothstep(R*.90,R*1.0,length(q-C)))*smoothstep(.01,.06,t)*(1.-smoothstep(${F(GO)},${F(GO+.05)},t));
 float deep=length(q-C)/R;
 vec4 still=vec4(light?mix(vec3(.93,.90,1.),vec3(.72,.66,.97),deep*deep):mix(vec3(.05,.05,.20),vec3(.19,.15,.60),deep*deep*deep),1.)*inside*(light?.75:.80);
 old+=still*(1.-old.a);
 vec4 live=oriLayer(liveMap,uv,t);
 return live+old*(1.-live.a);
}
`
// Without WebGL: the same grip and the same throw, with the five pieces cut out by straight scissors.
const cells=lights.map((l,i)=>{
  let P=[[-C0[0],-C0[1]],[800-C0[0],-C0[1]],[800-C0[0],800-C0[1]],[-C0[0],800-C0[1]]]
  lights.forEach((o,j)=>{
    if(i===j)return
    const g=[o.seed[0]-l.seed[0],o.seed[1]-l.seed[1]],m=[(o.seed[0]+l.seed[0])/2,(o.seed[1]+l.seed[1])/2],Q=[]
    const far=p=>(p[0]-m[0])*g[0]+(p[1]-m[1])*g[1]
    P.forEach((p,n)=>{
      const q=P[(n+1)%P.length],a=far(p),b=far(q)
      if(a<=0)Q.push(p)
      if(a*b<0)Q.push([mix(p[0],q[0],a/(a-b)),mix(p[1],q[1],a/(a-b))])
    })
    P=Q
  })
  return P
})
export function enter2d(c,from,to,k,day){
  const t=k*overlap,g=c.canvas.width/800,held=min(t,GO),[x,y]=hold(held),z=shrink(held)
  c.save();c.setTransform(g,0,0,g,0,0)
  c.globalAlpha=.8*ss(t,.01,.06)*(1-ss(t,GO,GO+.05));c.fillStyle=day?'#d6cefa':'#141043'
  c.beginPath();c.arc(x,y,102*ringK(held)*(1+.35*ss(t,GO,GO+.06)),0,7);c.fill()
  if(t<GO){c.globalAlpha=1;c.translate(x,y);c.scale(z,z);c.drawImage(from,-C0[0],-C0[1],800,800)}
  else{
    const u=ss(t,GO,GO+.085),left=1-ss(t,GO+.04,GO+.08)
    if(left>0)lights.forEach((l,i)=>{
      const p=light(i,t),keep=mix(1,.12,ss(u,0,.9))
      c.save();c.globalAlpha=left;c.translate(p[0],p[1]);c.rotate((i-2)*.35*u);c.scale(mix(z,.25,u),mix(z,.25,u))
      c.beginPath();for(const q of cells[i])c.lineTo((q[0]-l.seed[0])*keep,(q[1]-l.seed[1])*keep);c.closePath();c.clip()
      c.drawImage(from,-C0[0]-l.seed[0],-C0[1]-l.seed[1],800,800);c.restore()
    })
  }
  c.restore();c.drawImage(to,0,0)
}
