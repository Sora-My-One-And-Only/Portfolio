export const notes={
 idea:'两团带着 X 纽扣眼的火从两边冲来，一团是火羽，一团长着弯角，把旧标志烧穿后迎面相撞，撞成一只兔子。长耳先交叉成 X，弹开成 V，再并拢成 I；随后左耳展开成火羽翅膀，右耳伸成裂开的熔岩角，标题从火墙里变成灰白。',
 research:'官方标题是一行极窄极高的衬线大写，压在一幅由金橙、深红过渡到蓝紫的流动插画上，字下有一条等宽的横线；按画面量得竖笔约为字高的百分之十一。官方访谈说明，标志画的是两只召唤兽对峙，由天野喜孝绘制，召唤兽之间是肉身相搏。预告片里标题的出场顺序是：两兽冲撞，火墙升起，字先是火前的黑影，再由横线上的光点亮成灰白。这里只取这些关系和节奏，兔子、羽毛、角和字形都是重新设计的，没有描摹官方图案。',
 sources:['https://gameinformer.com/exclusive-feature/2023/06/06/creating-the-look-of-final-fantasy-16','https://blog.playstation.com/2022/06/21/interview-naoki-yoshida-sheds-new-light-on-final-fantasy-xvi/','https://www.animenewsnetwork.com/interview/2023-07-06/final-fantasy-artist-yoshitaka-amano-discusses-next-big-projects/.199747','https://store.steampowered.com/app/2515020/']}
export const overlap=.43
export const legibleAt=.62
const shownAt=.91
export{shownAt as fit}
const {sin,cos,exp,PI,min,max,pow,abs,sqrt,atan2}=Math
const mix=(a,b,k)=>a+(b-a)*k,sat=v=>v<0?0:v>1?1:v
function keyed(q,u){
 const n=q.length-1,f=min(n-1e-6,max(0,u*n)),i=f|0,k=f-i
 const a=q[max(0,i-1)],b=q[i],c=q[i+1],d=q[min(n,i+2)]
 return .5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k)
}
const N=60
function fit(pts,keys=13){
 const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),S=[[X[0],Y[0],0]],M=400
 for(let i=1;i<=M;i++){const x=keyed(X,i/M),y=keyed(Y,i/M),q=S[i-1];S.push([x,y,q[2]+sqrt((x-q[0])**2+(y-q[1])**2)])}
 const len=S[M][2],head=[];let last
 for(let j=0,i=0;j<keys;j++){
  const want=len*min(.998,max(.002,j/(keys-1)));while(S[i+1][2]<want)i++
  let a=atan2(S[i+1][1]-S[max(0,i-1)][1],S[i+1][0]-S[max(0,i-1)][0])
  if(last!==undefined){while(a-last>PI)a-=2*PI;while(a-last<-PI)a+=2*PI}
  head.push(last=a)
 }
 return {x:X[0],y:Y[0],len,head}
}
function ear(q,width){
 const P=[];let {x,y}=q
 for(let i=0;i<=N;i++){const a=keyed(q.head,i/N);P.push([x,y,a]);x+=cos(a)*q.len/N;y+=sin(a)*q.len/N}
 return {P,len:q.len,width}
}
function point(E,u,off){
 const f=max(0,u)*N,i=min(N-1,f|0),k=f-i,A=E.P[i],B=E.P[i+1]
 const a=A[2]+(B[2]-A[2])*min(k,1),x=A[0]+(B[0]-A[0])*k,y=A[1]+(B[1]-A[1])*k
 return [x-sin(a)*off,y+cos(a)*off]
}
// adds one tapered brush mark along a list of centre points; half(k) is its half width
function add(p,C,half){
 const n=C.length-1,L=[],R=[]
 for(let i=0;i<=n;i++){
  const a=C[i?i-1:0],b=C[i<n?i+1:n],dx=b[0]-a[0],dy=b[1]-a[1],h=half(i/n)/max(.001,sqrt(dx*dx+dy*dy))
  L.push(C[i][0]-dy*h,C[i][1]+dx*h);R.push(C[i][0]+dy*h,C[i][1]-dx*h)
 }
 p.moveTo(L[0],L[1])
 for(let i=2;i<2*n;i+=2)p.quadraticCurveTo(L[i],L[i+1],(L[i]+L[i+2])/2,(L[i+1]+L[i+3])/2)
 p.lineTo(L[2*n],L[2*n+1]);p.lineTo(R[2*n],R[2*n+1])
 for(let i=2*n-2;i>0;i-=2)p.quadraticCurveTo(R[i],R[i+1],(R[i]+R[i-2])/2,(R[i+1]+R[i-1])/2)
 p.lineTo(R[0],R[1]);p.closePath()
 return p
}
const mark=(C,half)=>add(new Path2D(),C,half)
// a place inside a mark: k along, side across
function loc(C,half,k,side){
 const n=C.length-1,f=min(n-1e-4,max(0,k*n)),i=f|0,q=f-i,a=C[i],b=C[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=max(.001,sqrt(dx*dx+dy*dy)),h=half(k)*side
 return [a[0]+dx*q-dy/l*h,a[1]+dy*q+dx/l*h]
}
// one hair of ink inside a mark, thick towards its first third
const swell=k=>pow(sin(PI*pow(k,.66)),.85)
function hair(p,C,half,a,b,v,z,w,n=9){
 const Q=[];for(let i=0;i<=n;i++)Q.push(loc(C,half,mix(a,b,i/n),mix(v,z,i/n)))
 return add(p,Q,k=>w*swell(k))
}
const part=x=>x-Math.floor(x)
// centre line on the ear between two u values; v(k) across, -1 inner edge .. 1 outer edge
function along(E,u0,u1,v,n=20){
 const C=[]
 for(let i=0;i<=n;i++){const k=i/n,u=mix(u0,u1,k);C.push(point(E,u,v(k,u)*E.width(min(1,u))))}
 return C
}
// a free chain: starts at a point, follows a list of headings
function trail(x,y,len,head,n=24){
 const C=[[x,y]]
 for(let i=0;i<n;i++){const a=head((i+.5)/n);x+=cos(a)*len/n;y+=sin(a)*len/n;C.push([x,y])}
 return C
}
const tangent=(E,u)=>{const f=min(N-1e-4,max(0,u)*N),i=f|0;return mix(E.P[i][2],E.P[i+1][2],f-i)}
const RAD=PI/180
const letters={
 S:[300,'M292 300V176C292 60 236-16 150-16C62-16 6 66 6 196C6 330 60 412 118 512C160 586 180 650 180 770C180 880 170 948 148 948C124 948 116 890 116 800V640L2 706V826C2 944 62 1016 150 1016C242 1016 300 936 300 800C300 668 246 586 186 484C140 406 124 340 124 214C124 110 132 52 152 52C174 52 180 108 180 196V364Z'],
 O:[320,'M160-16C52-16 0 130 0 500C0 870 52 1016 160 1016C268 1016 320 870 320 500C320 130 268-16 160-16ZM160 52C192 52 202 200 202 500C202 800 192 948 160 948C128 948 118 800 118 500C118 200 128 52 160 52Z'],
 R:[340,'M0 0H178C276 0 318 84 318 236C318 372 280 456 214 486C268 520 284 600 288 720L296 900Q300 962 338 978V1000H226Q186 1000 182 920L172 640Q168 520 158 520V880Q158 970 198 985V1000H0V985Q40 970 40 880V120Q40 30 0 15ZM158 62V456C190 456 200 380 200 250C200 130 190 62 158 62Z'],
 A:[346,'M118 0H232L306 880Q314 970 346 985V1000H168V985Q204 975 198 900L190 790H104L96 900Q90 970 126 985V1000H0V985Q32 970 42 880ZM161 180L110 730H186Z'],
 T:[330,'M0 0H330V336H318C308 196 284 84 224 62V880Q224 970 266 985V1000H64V985Q106 970 106 880V62C46 84 22 196 12 336H0Z'],
 U:[372,'M0 0H198V15Q158 30 158 120V800C158 900 172 940 204 940C240 940 252 900 252 800V120Q252 30 212 15V0H372V15Q332 30 332 120V806C332 950 284 1016 194 1016C90 1016 40 950 40 806V120Q40 30 0 15Z'],
 D:[332,'M0 0H170C286 0 332 150 332 500C332 850 286 1000 170 1000H0V985Q40 970 40 880V120Q40 30 0 15ZM158 62V938C202 938 214 800 214 500C214 200 202 62 158 62Z'],
 I:[198,'M0 0H198V15Q158 30 158 120V880Q158 970 198 985V1000H0V985Q40 970 40 880V120Q40 30 0 15Z']
}
const word=[],GAP=128
{let x=0;for(const ch of 'SORA STUDIO'){if(ch===' '){x+=300;continue}word.push([ch,x]);x+=letters[ch][0]+GAP}word.wide=x-GAP}
const wingPose=fit([[372,250],[356,170],[306,106],[230,72],[148,88],[86,148],[54,244]])
const hornPose=fit([[424,246],[466,166],[548,140],[622,206],[646,334],[626,470],[614,590],[650,692],[718,700],[760,620],[752,508]])
const wingW=q=>keyed([27,42,51,52,46,33,13,1],q)
const hornW=q=>keyed([27,53,64,64,60,54,48,41,30,15,0],q)
const smooth=x=>{x=sat(x);return x*x*(3-2*x)},out=x=>1-pow(1-sat(x),3),into=x=>pow(sat(x),2.4)
// comes in fast, runs past its place and falls back
const settle=(x,firm=3.6)=>{x=sat(x);const y=x*(.35+.65*x);return 1-pow(1-y,firm)*cos(8.4*y)*(1-x*x*x*x)}
// the open inner ear of the horn: centre and half width across
const openC=u=>.3+.42*smooth((u-.28)/.34),openH=u=>.45*pow(sin(PI*pow(sat((u-.045)/.575),.8)),.62)
// flames of the wing: root on the ear, length, first and last heading, half width
const vane=[[.95,776,97,4,25],[.885,694,100,17,26],[.815,610,102,31,26],[.745,528,104,44,26],[.675,452,105,55,26],[.6,380,106,64,25],[.52,316,107,71,25],[.44,262,107,77,24],[.355,212,106,83,22]]
// the fight: headings of both ears from root to tip while they charge, are thrown apart (V) and struck together (I)
const line=(a,b)=>Array.from({length:13},(_,j)=>mix(a,b,j/12)*RAD)
const charge=[line(-168,-146),line(12,34)],crossed=[line(-66,-52),line(-114,-128)],thrown=[line(-108,-132),line(-72,-48)],struck=[line(-93,-82),line(-86,-97)]
const T={meet:.265,cross:.33,apart:.4,strike:.475,settled:.665}
const bump=x=>exp(-x*x)
// while the logo rests a spark makes the round: hook, rule, claws, wing, head, seam of the horn, hook
const go=(t,a,b)=>sat((t-a)/(b-a))
// At rest the feathers and the horn move in the heat and embers rise. Every five seconds fire runs through the rule,
// the wing and the crack of the horn, and the eyes flare up. Leaving, both ears lift once more.
export const rest=.69
const ROUND=2.1
export function paint({c,at,fill,stroke,seg,oval,cut,fade,s,clip},t,now=t){
 const TT=now<rest?t:rest+(now-rest+ROUND-.3)%ROUND,bye=smooth((t-.79)/.07)*(1-smooth((t-.92)/.07))
 const u=c.canvas.width/800;c.setTransform(u,0,0,u,0,0)
 const grad=q=>{const g=c.createLinearGradient(110,60,690,750);q.forEach(p=>g.addColorStop(...p));return g}
 const wash=grad([[0,'#ffc850'],[.2,'#ff9f38'],[.4,'#f65c2d'],[.56,'#c4363e'],[.7,'#914875'],[.86,'#4b5eb9'],[1,'#3f6bd8']])
 const mid=grad([[0,'#f2872c'],[.2,'#e25522'],[.4,'#b02929'],[.56,'#782241'],[.7,'#522d60'],[.86,'#2d3a86'],[1,'#28479c']])
 const deep=grad([[0,'#6d1f14'],[.4,'#4f111c'],[.62,'#2e1029'],[1,'#111944']])
 const lava='#ffd27a'
 const ink=(p,g=wash)=>{c.fillStyle=g;c.fill(p)}
 const fire=(x,y,r)=>{const g=c.createRadialGradient(x,y,r*.08,x,y,r);[[0,'#ffd884'],[.22,'#ffb045'],[.5,'#f9632b'],[.78,'#c4363e'],[1,'#7c2340']].forEach(p=>g.addColorStop(...p));return g}
 // a body of fire: every tongue grows out of (x,y), turns from d0 to d1, lets go of its root and thins out; a and b are the ends that burn
 // all outlines first, then all bodies, then the hot insides, so that the tongues melt into one shape
 const blaze=(list,g,hot=lava)=>{
  const M=[]
  for(const [x,y,d0,d1,len,w,a,b,sway=.35,bare] of list){
   if(b-a<.06)continue
   const F=trail(x,y,len,k=>mix(d0,d1,smooth(k))+sway*sin(k*5.2-.6)*(.25+k),18),C=[],z=min(1,(b-a)*2.4)*(1-.8*a)
   for(let i=0;i<=14;i++){const f=mix(a,b,i/14)*17.999,j=f|0,k=f-j;C.push([mix(F[j][0],F[j+1][0],k),mix(F[j][1],F[j+1][1],k)])}
   const root=a>0?sat(a*9):0
   M.push([C,k=>z*w*mix(min(1,.86+k)*pow(max(0,1-k),.72),pow(sin(PI*pow(max(0,k),.62)),.9),root),bare])
  }
  for(const [C,h] of M)ink(mark(C,k=>h(k)+3.2*min(1,(1-k)*8+.1)),deep)
  for(const [C,h] of M)ink(mark(C,h),g)
  const p=new Path2D();for(const [C,h] of M){hair(p,C,h,.3,.92,.55,.2,2.2,8);hair(p,C,h,.42,.84,-.5,-.3,1.6,8)}ink(p,deep)
  if(hot)for(const [C,h,bare] of M)if(!bare)ink(mark(C.slice(0,11),k=>h(k*.72)*.5*pow(max(0,1-k),.55)),hot)
 }
 // ---------- the course of the fight
 const run=pow(sat(t/T.meet),1.6),met=sat((t-T.meet)/.06)
 const open=settle((t-T.strike-.015)/(T.settled-T.strike)),rise=settle((t-T.strike-.03)/.17)
 const born=mix(.8,1,out((t-T.meet)/.024)),hit=exp(-pow((t-T.meet-.008)/.016,2))+.5*exp(-pow((t-T.strike-.012)/.016,2)),head={x:402,y:mix(512,314,rise)+16*hit,tilt:-.12+.1*sin((t-T.meet)*34)*exp(-max(0,t-T.meet)*13),sx:(1+.13*hit)*born,sy:(1-.15*hit)*born}
 const live=smooth((t-.6)/.09)
 const bend=(side,final,lag)=>final.map((f,j)=>{
  const q=t-lag*j/12
  let a=mix(charge[side][j]+.16*sin(j*.62-q*46+side*2)*(1-sat((q-T.meet)/.05)),crossed[side][j],out((q-T.meet)/(T.cross-T.meet+.02)))
  a=mix(a,thrown[side][j],smooth((q-T.cross)/(T.apart-T.cross)))
  a=mix(a,struck[side][j],into((q-T.apart-.01)/(T.strike-T.apart-.01)))
  a=mix(a,f,settle((q-T.strike-.012)/(T.settled-T.strike),side?5.4:4.2))
  a+=(live*.026*sin((now-lag*j/12)*9-j*.45+side*1.4)+(side?.05:-.08)*bye)*pow(j/12,.7)
  return side&&j>7?a+(j-7)/5*(.12*bump((TT-.712)/.016)-.34*bump((TT-.746)/.016)+.09*bump((TT-.784)/.018)):a
 })
 const nose=[[mix(56,366,run),mix(286,452,run)],[mix(748,430,run),mix(652,456,run)]],size=mix(.12,1,pow(sat(t/T.meet),.85))*sat(t/.02)
 const root=side=>{const d=side?[22,-68]:[-30,-64];return [mix(nose[side][0],head.x+d[0],met),mix(nose[side][1],head.y+d[1],met)]}
 const reach=(side,full)=>mix(mix(mix(20,side?320:262,run),side?372:298,met),full,side?smooth((t-.515)/.13):smooth((t-.535)/.1))
 const pose=(side,q,lag)=>{const [x,y]=root(side);return {x,y,len:reach(side,q.len),head:bend(side,q.head,lag)}}
 const grow=size,fold=1-smooth((t-.52)/.1)
 // ---------- where the two meet the fire is thrown out in long veils
 if(t>T.meet-.012&&t<.43){const list=[],x0=400,y0=470
  // the blow opens along both diagonals: an X of fire with a few short tongues between its arms
  for(let j=0;j<18;j++){
   const f=part(j*.618),g=part(j*.382+.3),arm=[-48,-134,42,140][j%4],lead=j<4,wild=j>13
   const up=wild?[-92,2,88,178][j-14]:arm+(lead?0:(f-.5)*46),len=lead?[372,392,300,322][j]:wild?120+60*f:150+150*g,late=lead?0:.006+.026*g
   const z=t-T.meet+.012-late,a=smooth((z-(lead?.03:.016))/(lead?.1:.075));list.push([x0+26*cos(up*RAD),y0+26*sin(up*RAD),up*RAD,(up+(lead?[16,-18,-14,15][j]:(j%3-1)*52))*RAD,len,lead?33:12+13*f,a,out(z/(lead?.07:.05)),lead?.2:.34+.24*f])}
  blaze(list,fire(x0,y0,370))
 }
 // the pair keeps burning on the ground until the ears strike and the wall of fire goes up
 if(t>.33&&t<.505){const z=smooth((t-.33)/.05)*(1-smooth((t-.478)/.026)),list=[]
  for(let j=0;j<11;j++){const v=(j-5)/5,n=.5+.5*sin(t*74+j*2.3);list.push([402+v*176,632-12*(1-v*v),(-90+v*34)*RAD,(-90+v*6+(j%2?20:-20))*RAD,z*(196-128*abs(v)+52*n),z*(27-13*abs(v)),0,1,.3+.14*sin(t*52+j*1.7)])}
  blaze(list,fire(402,650,230))}
 const heat=(C,h,a,b)=>{const Q=[],l=max(0,a),r=min(.985,b);if(r-l<.03)return;for(let i=0;i<=10;i++)Q.push(loc(C,h,mix(l,r,i/10),0));ink(mark(Q,k=>h(mix(l,r,k))*.78*pow(sin(PI*pow(mix(sat((l-a)/(b-a)),1,k),.55)),.8)+.05),'#ffe0a0')}
 // ---------- left ear: the ear is the arm of a wing, the flames hang from it
 if(live>0)for(let i=0;i<13;i++){const z=(now-.6)/(1.1+.7*part(i*.37))+part(i*.618),e=z-Math.floor(z),x=mix(96,706,part(i*.618+.13))+26*sin(e*7+i),y=mix(628,64+150*part(i*.27),e);oval(x,y,live*(2.2+2.6*part(i*.77))*sin(PI*e),live*(2.2+2.6*part(i*.77))*sin(PI*e),i%3?'#ffb84a':'#ffd070')}
 const L=ear(pose(0,wingPose,.035),q=>wingW(q)*mix(1,.74,fold)*grow)
 const fan=t<T.meet?.34:mix(.34,.05,sat((t-T.meet)/.1))
 for(let j=0;j<vane.length;j++){
  const i=vane.length-1-j,[a,len,h0,h1,wide]=vane[i],[x,y]=point(L,a,0)
  const w=wide*mix(1,.62,fold)*grow,long=mix(len,L.len*(1-a)+L.len*(.1+.26*(1-i/8)),fold)*(1-.2*bump((t-.552)/.02))
  const base=tangent(L,min(1,a)),lean=(i/8-.5)*2*fan+(i%2?.05:-.04)
  const lift=k=>settle((t-T.strike-.02-.004*i-.05*k)/(T.settled-T.strike-.03))
  const turn=k=>{const f=(mix(h0,h1,pow(k,1.2))-360)*RAD+.1*sin(k*5.4+i)*k;return mix(base+lean*(.35+k)+.07*sin(k*5+i-t*30),f,lift(k))+live*.045*sin(now*9-1-i*.4-k*1.7)*(.3+k)}
  let C
  if(i)C=trail(x,y,long,turn,30)
  else{C=along(L,.7,1,()=>0,7);const z=C.pop();C.push(...trail(z[0],z[1],long-30*(1-fold),turn,27))}
  const h=i?k=>w*min(1,.74+k*1.2)*min(1,pow(max(0,1-k)/.62,.8)):k=>mix(30*mix(1,.62,fold)*grow,w,min(1,k*4))*min(1,pow(max(0,1-k)/.6,.8))
  ink(mark(C,k=>h(k)+3*min(1,(1-k)*8+.1)),deep)
  ink(mark(C,h))
  const warm=mix(1.02,-.4,go(TT,.782+.007*i,.92));if(warm<1&&warm>-.35)heat(C,h,warm,warm+.34)
  const p=new Path2D()
  hair(p,C,h,.03,.95,.04,0,2.9,14)
  for(let m=0;m<(fold>.5?4:7);m++){
   const f=part(i*.618+m*.382),g=part(i*.27+m*.618),v=[.9,.72,.54,.34,-.3,-.56,-.8][m]
   const b=.03+.26*f+(m>3?.08:0),e=min(.97,b+(m<4?.52:.3)+.26*g)
   hair(p,C,h,b,e,v,v*.86,(m<3?2.7:1.7)-.7*g)
  }
  ink(p,deep)
 }
 for(let j=0;j<9;j++){
  const a=mix(.33,.92,j/8),[x,y]=point(L,a,-L.width(a)*.3)
  const base=tangent(L,a),go=settle((t-T.strike-.03)/(T.settled-T.strike-.03))
  const C=trail(x,y,mix(70,140,j/8)*grow,k=>mix(base-.16,(mix(112,88,k)-360)*RAD,go),14)
  const h=k=>19*mix(1,.7,fold)*grow*min(1,.8+k)*min(1,pow(max(0,1-k)/.62,.74))
  ink(mark(C,k=>h(k)+2.8*min(1,(1-k)*8+.1)),deep);ink(mark(C,h))
  const p=new Path2D();hair(p,C,h,.1,.92,0,0,2.4);hair(p,C,h,.1,.8,.62,.5,2.6);hair(p,C,h,.15,.66,.3,.25,1.5);hair(p,C,h,.2,.6,-.5,-.4,1.3);ink(p,deep)
 }
 {const C=along(L,0,1,()=>0,44),h=k=>max(1,L.width(k)),p=new Path2D()
  ink(mark(C,k=>h(k)+3*min(1,(1-k)*9)),deep);ink(mark(C,h))
  const warm=mix(1.02,-.4,go(TT,.84,.94));if(warm<1&&warm>-.35)heat(C,h,warm,warm+.36)
  hair(p,C,h,.05,.95,-.4,-.2,8,24)
  for(const [a,b,v,z,w] of [[.02,.98,-.62,-.5,2.6],[.12,.9,-.78,-.7,1.8],[.0,.62,-.16,-.1,3],[.2,.97,-.12,-.1,2.4],[.03,.5,.06,.02,2.2],[.34,.99,.06,.0,2.6],[.0,.34,.3,.24,2.6],[.22,.8,.28,.2,3.2],[.6,.98,.26,.2,2],[.06,.46,.48,.44,2.4],[.38,.86,.46,.36,2.6],[.15,.6,.66,.6,2],[.5,.94,.62,.5,2.2],[.3,.7,.82,.76,1.5]])hair(p,C,h,a,b,v,z,w,20)
  ink(p,deep)
 }
 // ---------- right ear: a horn whose crust has split over the fire inside
 const R=ear(pose(1,hornPose,.05),q=>hornW(q)*mix(1,.72,fold)*grow)
 const q=(uu,v)=>point(R,uu,v*R.width(min(1,uu)))
 ink(mark(along(R,0,1,()=>0,46),k=>max(0,R.width(k)+4*min(1,(1-k)*12))),deep)
 {const C=along(R,.045,.62,(k,u)=>openC(u),28),h=k=>{const u=mix(.045,.62,k);return openH(u)*R.width(u)}
  ink(mark(C,h),lava)
  const pulse=mix(-.45,1.15,TT<1.5?go(TT,.90,1.02):go(TT,1.82,1.96));if(pulse>-.4&&pulse<1.1)heat(C,k=>h(k)*1.28,pulse,pulse+.4)
  const p=new Path2D(),l=new Path2D()
  const stone=(a,b,v0,v1,t0,t1)=>{const Q=[loc(C,h,a+t0,v0),loc(C,h,mix(a,b,.5)+t0*.4,mix(v0,v0-.06,1)),loc(C,h,b+t0,v0),loc(C,h,b+t1,v1),loc(C,h,mix(a,b,.5)+t1,v1+.08),loc(C,h,a+t1,v1)]
   p.moveTo((Q[0][0]+Q[5][0])/2,(Q[0][1]+Q[5][1])/2);for(let i=0;i<6;i++){const A=Q[i],B=Q[(i+1)%6];p.quadraticCurveTo(A[0],A[1],(A[0]*.18+B[0]*.82),(A[1]*.18+B[1]*.82))}p.closePath()
   hair(l,C,h,a+.012,b-.004,mix(v0,v1,.3),mix(v0,v1,.36),3.2,5)}
  for(let j=0;j<8;j++){const a=.045+.112*j,b=a+.092
   stone(a,b,-1.02,-.02+.1*sin(j*2.1),.0,.03);stone(a+.055,b+.055,.13+.1*sin(j*2.1),1.02,.02,-.01)}
  ink(p,deep);ink(l,mid)
 }
 ink(mark(along(R,.0,.7,(k,u)=>max(.8,openC(u)+openH(u)*.5+.33),26),k=>9.5*mix(1,.7,fold)*grow*pow(sin(PI*pow(k,.7)),.6)))
 const plates=17,cut0=j=>.03+.87*(1-pow(1-j/plates,1.22)),spur=[1.2,1.5,1.9,2.02,1.92,1.72,1.52,1.36,1.28]
 // the bare point of the horn
 {const C=along(R,.8,1,()=>0,16),h=k=>R.width(mix(.8,1,k));ink(mark(C,h));const p=new Path2D();for(let n=0;n<6;n++)hair(p,C,h,.0,[.9,.7,.86,.6,.74,.5][n],-.75+.3*n,-.5+.2*n,[2.4,1.8,2.2,1.6,2,1.4][n]*mix(1,.6,fold));ink(p,deep)}
 for(let j=plates-1;j>=0;j--){
  const a=cut0(j),b=cut0(j+1),g=.011,p=new Path2D(),m=smooth((a-.4)/.16),e=mix(spur[j]||1.22,1.2,fold)
  const wa=mix(openC(a)-openH(a)-.03,.97,smooth((a-.5)/.09)),wb=mix(openC(b)-openH(b)-.03,.97,smooth((b-.5)/.09)),z=mix(-.56,-.05,m)
  const A=q(a+g,wa),B=q(a+g*.2,-1.04),C=q(b+.013+.022*(e-1.2),-e),D=q(b-g*(1-m)+.012*m,wb),bow=(v,w,z)=>[2*v[0]-(w[0]+z[0])/2,2*v[1]-(w[1]+z[1])/2],M=bow(q(mix(a,b,.55),-1.08),B,C),W=bow(q(mix(a,b,.5),mix(wa,wb,.5)),D,A)
  const I=q(mix(mix(a,b,.45)-.02,a+.004,m),z),J=q(mix(b-.028,b+.03,m),z-.04),M2=q(b+.004,-1.02)
  p.moveTo(...A);p.quadraticCurveTo(...I,...B);p.quadraticCurveTo(...M,...C);p.quadraticCurveTo(...M2,...q(b-.012+.02*m,-.8));p.quadraticCurveTo(...J,...D);p.quadraticCurveTo(...W,...A);p.closePath()
  c.strokeStyle=deep;c.lineWidth=mix(5.6,3.4,fold);c.stroke(p);ink(p)
  if(fold>.6)continue
  const l=new Path2D(),d=(b-a)*.2
  for(let n=0;n<(j?4:0);n++)add(l,[q(a+mix(.018,.03,m)+d*n,wa-.05-.05*n),q(a+mix(.004,.052,m)+d*n,z-.02*n),q(a+mix(.012,.03,m)+d*n,-.96+.07*n)],k=>[mix(2.8,4.6,m),mix(2.1,2.6,m),1.6,1.1][n]*sin(PI*pow(k,.8)))
  ink(l,deep)
 }
 // ---------- the head throws its shadow on the roots of both ears
 const roots=(E,reach,m)=>{const p=new Path2D();for(let n=0;n<m;n++){const v=-1+2*(n+.5)/m,e=reach*(.62+.7*part(n*.618+.2));add(p,[0,.34,.67,1].map(k=>point(E,e*k,v*E.width(e*k))),k=>E.width(.05)*1.12/m*pow(1-k,.62))}ink(p,deep)}
 if(met>0){roots(L,.135*wingPose.len/L.len,11);roots(R,.098*hornPose.len/R.len,11)}
 // ---------- head
 const tilt=head.tilt
 const H=(x,y)=>{const a=cos(tilt),b=sin(tilt);x*=head.sx;y*=head.sy;return [head.x+x*a-y*b,head.y+x*b+y*a]}
 const headPath=e=>{const p=new Path2D();p.ellipse(head.x,head.y,108*head.sx+e,99*head.sy+e,tilt,0,2*PI);return p}
 const wake=bump((TT-.93)/.03)
 const eye=(x,y,k)=>at(x,y,tilt,()=>{oval(0,0,33,33,'#4f111c');oval(0,0,30,30,'#14080d');if(wake>.02)c.scale(1+.2*wake,1+.2*wake);fill('M-19-18H-4L2.6-6.4L10-15.4L6-18H20L5.4-1.5L18 18H3L-3.6 6.4L-11 15.4L-7 18H-20L-6.4 1.5Z','#ffe6b0')},k)
 const gone=smooth((t-T.meet+.004)/.034)
 if(gone<1)for(const side of [0,1]){
  const [x,y]=nose[side],k=size*(1+.35*gone),back=(side?20:-164)*RAD,list=[]
  if(side){for(const v of [-1,1])list.push([x+30*k*cos(back+v*1.7),y+30*k*sin(back+v*1.7),back+v*1.75,back-v*.12,k*(218+10*sin(t*70)),27*k,gone,1,-.1*v,1]);for(const v of [-.5,-.17,.17,.5])list.push([x+36*k*cos(back+v),y+36*k*sin(back+v),back+v*1.7,back+v*.6,k*(96+20*sin(t*80+v*9)),17*k,gone,1,.1,1])}
  else for(let j=0;j<7;j++){const v=(j-3)/3,z=.5+.5*sin(t*90+j*2.4);list.push([x+34*k*cos(back+v*1.5),y+34*k*sin(back+v*1.5),back+v*1.5,back+v*.2,k*(176-40*abs(v)+26*z),25*k,gone,1,.34+.1*sin(t*60+j)])}
  blaze(list,wash)
 }
 if(met<=0){
  for(const side of [0,1]){
   const [x,y]=nose[side],r=56*size;if(r<1)continue
   const p=new Path2D(),z=new Path2D(),l=new Path2D(),back=(side?20:-164)*RAD
   p.arc(x,y,r+3,0,2*PI);ink(p,deep);z.arc(x,y,r,0,2*PI);ink(z)
   for(let j=0;j<4;j++){const q=r*(.95-.09*j),Q=[];for(let i=0;i<=10;i++){const a=back+mix(-1.35+.2*j,1.35-.2*j,i/10);Q.push([x+q*cos(a),y+q*sin(a)])}add(l,Q,k=>size*(3-.6*j)*pow(sin(PI*k),.8))}
   ink(l,deep);eye(x,y,size)
  }
 }else{
 c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.rect(0,head.y-52,800,200);c.clip();c.fill(headPath(9));c.restore()
 ink(headPath(0),deep)
 ink(headPath(-3))
 {const p=new Path2D()
  for(let j=0;j<11;j++){
   const r=1-.043*j,a0=mix(-.62,.2,j/10),a1=mix(2.6,1.45,j/10),Q=[]
   for(let i=0;i<=16;i++){const a=mix(a0,a1,i/16);Q.push(H(105*r*cos(a),96*r*sin(a)))}
   add(p,Q,k=>mix(3.4,1,j/10)*pow(sin(PI*k),.8))
  }
  for(let j=0;j<4;j++){const r=.985-.05*j,Q=[];for(let i=0;i<=12;i++){const a=mix(2.75+.1*j,3.75-.06*j,i/12);Q.push(H(105*r*cos(a),96*r*sin(a)))}add(p,Q,k=>mix(2.4,1,j/3)*sin(PI*k))}
  ink(p,deep)}
 {const p=new Path2D(),crack=(pts,w)=>{const L=[],Q=[],n=pts.length-1
   pts.forEach((v,i)=>{const a=pts[max(0,i-1)],b=pts[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=sqrt(dx*dx+dy*dy),h=w*(1+.7*wake)*(1-i/n)*(i%2?1.15:.8);L.push(H(v[0]-dy/d*h,v[1]+dx/d*h));Q.push(H(v[0]+dy/d*h,v[1]-dx/d*h))})
   p.moveTo(...L[0]);for(const v of [...L.slice(1),...Q.reverse()])p.lineTo(...v);p.closePath()}
  crack([[116,-4],[99,8],[92,25],[76,31],[66,46],[47,48],[35,60],[14,62]],4.6)
  crack([[92,25],[88,43],[74,55],[70,71]],3.2);crack([[66,46],[60,61],[44,74]],2.6);crack([[99,8],[82,9],[78,18]],2.2);crack([[47,48],[36,43],[26,46]],1.9);crack([[88,43],[93,54]],1.7)
  c.save();c.clip(headPath(-3));c.strokeStyle=deep;c.lineWidth=4.4;c.lineJoin='miter';c.stroke(p);c.restore();c.save();c.clip(headPath(-1));ink(p,lava);c.restore()}
 for(const d of [-1,1]){const [ex,ey]=H(d*43,-3);eye(ex,ey,1)}
 }
 // ---------- both ears struck together: a line of light falls between them, through the head, and runs out along the rule
 if(t>T.strike+.012&&t<.55){const z=t-T.strike-.012,a=smooth((z-.018)/.03),b=smooth(z/.026),y=q=>mix(46,418,q)
  if(b-a>.03){const p=mark([0,.25,.5,.75,1].map(k=>[mix(399,397,mix(a,b,k)),y(mix(a,b,k))]),k=>9*pow(sin(PI*pow(max(0,k),.8)),.7)+.1);c.strokeStyle=deep;c.lineWidth=7;c.stroke(p);ink(p,'#fff0c4')}}
 if(t<T.strike+.03)return
 // ---------- bow: blades folded over a splinter of crystal
 const tie=settle((t-.555)/.12,3),knot=settle((t-.54)/.09,3)
 if(t>.54){const bx=404,by=441
  if(t>.555)for(const d of [-1,1]){
   const X=(x,y)=>[bx+d*x*tie,by+y*mix(.4,1,tie)-d*x*.05*tie-(1-tie)*x*.5],P=(...v)=>{const p=new Path2D();p.moveTo(...X(...v[0]));for(let i=1;i<v.length;i++)p.quadraticCurveTo(...X(v[i][0],v[i][1]),...X(v[i][2],v[i][3]));p.closePath();return p}
   const tail=P([10,4],[44,14,66,34],[42,30,30,26],[18,18,10,4]),loop=P([9,-3],[52,-36,112,-32],[92,-14,88,-4],[94,8,106,22],[60,22,9,6])
   for(const f of [tail,loop]){c.strokeStyle=deep;c.lineWidth=6;c.stroke(f);ink(f)}
   const p=new Path2D()
   for(const [x0,y0,x1,y1,x2,y2,w] of [[14,-1,46,-16,90,-24,3.2],[14,0,50,-4,84,-6,3.6],[14,2,44,6,88,14,3],[20,-6,50,-22,76,-27,1.5],[30,-3,56,-9,80,-14,1.6],[26,4,52,11,70,16,1.5],[30,0,54,1,78,4,1.5],[14,6,34,14,54,28,2.2]])add(p,[X(x0,y0),X(mix(x0,x1,.6),mix(y0,y1,.6)),X(x1,y1),X(mix(x1,x2,.5),mix(y1,y2,.55)),X(x2,y2)],k=>w*pow(1-k,.8))
   ink(p,deep)
  }
  at(bx,by,0,()=>{cut(()=>fill('M0-29L18 0L0 29L-18 0Z'));fill('M0-24L13 0L0 24L-13 0Z','#dcebf5');fill('M0-24L4-2L0 24L-13 0Z','#9fc4ea')},max(.05,knot))
 }
 // ---------- title: a wall of fire stands up from the rule, the letters are dark in front of it and turn to ash from below
 const k=630/word.wide,mid0=397,wide=smooth((t-T.strike-.03)/.05),order=x=>abs(x-mid0)/315
 const show=smooth((t-.52)/.05)
 {const g=c.createLinearGradient(0,466,0,652);g.addColorStop(0,'#00000000');g.addColorStop(.13,'#00000080');g.addColorStop(.87,'#00000080');g.addColorStop(1,'#00000000')
  c.save();c.globalAlpha=show;c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(92,466,610,186)
  for(let j=0;j<8;j++){c.globalAlpha=show*(1-(j+.5)/8);c.fillRect(92-5*(j+1),466,5,186);c.fillRect(702+5*j,466,5,186)}c.restore()}
 if(t>.5&&t<.7){const list=[],g=c.createLinearGradient(0,648,0,400);[[0,'#ffd884'],[.3,'#ffa63f'],[.62,'#f65c2d'],[1,'#a82c3c']].forEach(p=>g.addColorStop(...p))
  for(let j=0;j<17;j++){const x=mix(100,694,(j+.5)/17),f=part(j*.618),o=order(x),z=t-.505-.05*o
   const a=smooth((z-.062)/.075);list.push([x,646,(-90+10*sin(j*2.3))*RAD,(-90+34*sin(j*1.7+1))*RAD,(150+90*f)*(1.1-.35*o),36,a,out(z/.05),.3+.2*f])}
  c.save();c.beginPath();c.rect(0,0,800,640);c.clip();blaze(list,g);c.restore()
 }
 const pass=x=>bump((TT-.742-(712-x)/630*.09)/.02)
 c.save();c.translate(82,486);c.scale(k,k)
 for(const [ch,x] of word){
  const [w,d]=letters[ch],z=t-.52-.05*order(82+(x+w/2)*k),dark=smooth(z/.02),lit=smooth((z-.024)/.03)
  if(dark<=0)continue
  c.save();c.translate(x,0)
  fade(dark,()=>cut(()=>{stroke(d,'#ffffff',44);fill(d)}))
  if(lit>0){const top=mix(1016,-20,lit);c.beginPath();c.rect(-40,top,w+80,1080-top);c.clip();fill(d,'#f1ece4');if(lit<1){c.beginPath();c.rect(-40,top,w+80,90);c.clip();fill(d,lava)}
   const e=pass(82+(x+w/2)*k);if(e>.02){const g=c.createLinearGradient(0,1010,0,220);g.addColorStop(0,'#ff8a2e');g.addColorStop(1,'#ff8a2e00');c.globalAlpha=e;c.fillStyle=g;c.fill(new Path2D(d),'evenodd')}}
  c.restore()
 }
 c.restore()
 if(wide>0){const l=mid0-315*wide,r=mid0+315*wide,warm=1-smooth((t-.56)/.05)
  cut(()=>fill(`M${l-4} 633H${r+4}V648H${l-4}Z`))
  fill(`M${l} 637H${r}V644H${l}Z`,'#f1ece4');if(warm>0)fade(warm,()=>fill(`M${l} 636H${r}V645H${l}Z`,lava))
  const run=go(TT,.72,.826);if(run>0&&run<1){const x=mix(716,40,run),spark=(l,w,g)=>ink(mark(Array.from({length:9},(_,i)=>[min(714,max(80,x+l*i/8)),640.5]),k=>w*min(1,k*6+.04)*pow(1-k,.7)),g);spark(230,8,'#ffa63f');spark(120,6,'#fff0c4')}
 }
}
export const shader=`
vec4 xviLayer(sampler2D tex,vec2 uv,float t){
 vec2 P=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.002);
 float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),pale=smoothstep(.34,.12,hi-lo)*smoothstep(.45,.7,lo),title=step(472.,P.y);
 float lava=smoothstep(.7,.8,c.g)*smoothstep(.93,1.,c.r)*smoothstep(.2,.3,hi-lo);
 // heat wanders through the print in broad patches, the molten parts beat against each other
 float heat=sin(dot(P,vec2(.012,-.015))+1.7*sin(P.x*.009-now*5.)+now*11.);
 c*=1.+(1.-pale)*.075*heat;
 c+=lava*(noise(P*.02+vec2(0.,now*6.))-.45)*vec3(.0,.14,.22);
 if(light){
  c=mix(c,vec3(.085,.062,.09),pale*title);
  return vec4(c*a.a,a.a);
 }
 // ash: warm where the fire was, cool on the far side
 c=mix(c,c*mix(vec3(1.02,.965,.9),vec3(.9,.945,1.03),smoothstep(120.,690.,P.x)),pale*title);
 vec3 far=textureLod(tex,uv,5.2).rgb,near=textureLod(tex,uv,3.4).rgb;
 vec3 glow=vec3(1.,.36,.12)*(max(0.,far.r-far.b)*.34+max(0.,near.r-near.b*1.2)*.16);
 float g=max(glow.r,max(glow.g,glow.b))*.8;
 return vec4(c*a.a+glow*(1.-a.a),a.a+(1.-a.a)*g);
}
// how far a place still is from the fire of one attacker, 1 from the left, -1 from the right
float xviFar(vec2 P,float t,float way){
 float r=pow(sat(t/.265),1.6),over=sq(sat((t-.232)/.062))*640.-340.*sq(1.-sat(t/.1));
 float w=34.*(noise(P*vec2(.009,.017)+vec2(3.,-t*8.))-.5)+16.*(noise(P*vec2(.026,.045)-vec2(t*9.,0.))-.5);
 vec2 n=way>0.?mix(vec2(56.,286.),vec2(366.,452.),r):mix(vec2(748.,652.),vec2(430.,456.),r);
 return way*(P.x-n.x)-66.-over+.58*abs(P.y-n.y)+w;
}
// what stood at the front is drawn out into tongues that curl back along the attacker
float xviTongue(vec2 P,float t,float s,vec2 back){
 if(s<0.)return 0.;
 vec2 side=vec2(-back.y,back.x);
 float x=dot(P,side)+s*.3*sin(s*.026+t*24.+dot(P,side)*.012);
 float wide=x*.0165+1.3*noise(vec2(x*.011,s*.004-t*3.)),lick=1.-abs(2.*fract(wide)-1.),big=hash(vec2(floor(wide),2.));
 float len=30.+(90.+150.*big)*lick*sqrt(lick);
 vec2 q=P-back*s*.92+side*(x-dot(P,side))*.5;
 return textureLod(prevMap,q/800.,3.2).a*1.5*smoothstep(30.,-10.,(398.-q.x)*sign(back.x))-s/len;
}
vec4 xviCut(vec2 uv,float t,vec2 p,float k){
 vec2 P=uv*800.,L=vec2(-.95,-.31),R=vec2(.95,.31);
 float a=xviFar(P,t,1.),b=xviFar(P,t,-1.),d=min(a,b);
 vec4 v=xviLayer(liveMap,uv,t),u=vec4(0.);
 vec3 dark=vec3(.25,.05,.08),red=vec3(.77,.2,.2),orange=vec3(1.,.46,.13),gold=vec3(1.,.83,.5);
 if(d>-1.5){
  // still standing: pushed ahead of the fire, its contours catch first, then it chars and splits
  float on=smoothstep(0.,.098,k),ha=smoothstep(180.,0.,a)*on,hb=smoothstep(180.,0.,b)*on,h=max(ha,hb);
  vec2 q=(P+(L*ha*ha+R*hb*hb)*24.*(.5+noise(P*.02)))/800.;
  vec4 o=textureLod(prevMap,q,0.);
  float rim=smoothstep(.16,.3,o.a-textureLod(prevMap,q,3.).a),n=noise(P*.019+7.),z=h+.34*(noise(P*.031)-.5);
  float vein=smoothstep(.05,.03,abs(n-.5)*(1.6-h)),black=smoothstep(.45,.47,z),line=smoothstep(.36,.4,z)*(1.-black);
  vec3 lit=mix(orange,gold,smoothstep(.62,.8,z));
  o.rgb=mix(o.rgb,o.a*dark,black);
  o.rgb=mix(o.rgb,o.a*orange,max(line,rim*smoothstep(.14,.3,h)*(1.-black)));
  o.rgb=mix(o.rgb,o.a*lit,max(rim*black,vein*smoothstep(.5,.6,z)));
  o.rgb=mix(o.rgb,o.a*vec3(1.,.9,.66),smoothstep(11.,6.,d));
  u=o*smoothstep(-1.5,1.5,d);
 }
 float body=max(xviTongue(P,t,-a,L),xviTongue(P,t,-b,R));
 if(body>0.){
  float e=fwidth(body)*1.3+.004;
  vec3 c=mix(dark,red,smoothstep(.05,.05+e,body));
  c=mix(c,orange,smoothstep(.2,.2+e*2.,body));
  c=mix(c,gold,smoothstep(.66,.66+e*2.,body));
  u+=vec4(c,1.)*smoothstep(0.,e,body)*(1.-u.a);
 }
 u*=1.-smoothstep(.04,.42,textureLod(liveMap,uv,2.4).a);
 return v+u*(1.-v.a);
}
`
// the same charge without WebGL: what still stands lies between two spearheads of fire
export function enter2d(c,old,live,k){
 const t=overlap*k,u=c.canvas.width/800,r=pow(sat(t/T.meet),1.6),over=pow(sat((t-.232)/.062),2)*640-340*pow(1-sat(t/.1),2)
 const edge=(way,cut)=>{const [x,y]=way>0?[mix(56,366,r),mix(286,452,r)]:[mix(748,430,r),mix(652,456,r)],Q=[]
  for(let j=0;j<=20;j++){const Y=j*40;Q.push([x+way*(66+over-.58*abs(Y-y)-cut+(j%2?15:-15)+9*sin(j*2.4+t*50)),Y])}
  return Q}
 const line=(p,Q)=>{for(let j=1;j<Q.length-1;j++)p.quadraticCurveTo(Q[j][0],Q[j][1],(Q[j][0]+Q[j+1][0])/2,(Q[j][1]+Q[j+1][1])/2);return p}
 c.save();c.scale(u,u)
 for(const [cut,tone] of [[0,'#ffd884'],[-9,'#f9732b'],[-24,'#3f0d14'],[-96,'']]){
  const L=edge(1,cut),R=edge(-1,cut)
  c.save();c.beginPath()
  for(const [Q,x] of [[L,900],[R,-100]]){const p=new Path2D();p.moveTo(x,-50);p.lineTo(Q[0][0],-50);line(p,Q);p.lineTo(Q[20][0],850);p.lineTo(x,850);p.closePath();c.clip(p)}
  if(tone){c.clearRect(-20,-20,840,840);c.drawImage(old,0,0,800,800);c.globalCompositeOperation='source-atop';c.fillStyle=tone;c.fillRect(-20,-20,840,840)}
  else{c.clearRect(-20,-20,840,840);c.drawImage(old,0,0,800,800)}
  c.restore()
 }
 c.drawImage(live,0,0,800,800)
 c.restore()
}
