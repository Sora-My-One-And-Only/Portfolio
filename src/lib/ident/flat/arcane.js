// The rabbit is written, not modelled: every part of it is one stroke of a broad, wet brush.
// The longer the spell, the longer the strokes, and the two longest are the ears.
export const notes={
 idea:'兔子是一笔一笔写出来的：尖顶帽一笔，两只长耳朵是两道甩出去的水彩大笔触，墨线勾边，金色的星盘弧线绕着它。旁边的小阵里，火、水、雷、风轮流亮。',
 research:'自己做的游戏《ARCANE CHRONICLE》。美术方向是绘本和手稿：标题画面用青蓝水彩、墨线、细金线，魔导书里的字像墨水一样渗出来，咏唱就是一节一节往下写。取了四样东西：露米娅的尖顶帽、衣摆甩开的笔触、星盘和十字星、手心里那团被小圈圈住的元素。',
 sources:[] // an own game: there is no public page to cite
}
export const overlap=.32
export const fit=.93
export const legibleAt=.62
export const rest=.78
const {sin,cos,PI,abs,min,max,sqrt,pow,exp,atan2,floor,round,ceil}=Math,TAU=PI*2
const sat=v=>min(1,max(0,v)),lerp=(a,b,k)=>a+(b-a)*k
// Paper, four strengths of the same teal, ink, gold.
const paper='#f8f2e4',aqua='#8fd0d2',teal='#2b8896',deep='#0c3f4e',ink='#0c1c24',gold='#d9b56c',glint='#f6e4b4'
const kept={}
// The letters are written with a broad nib held at a slant: a line of Bezier curves (cap height 100)
// and how the nib is pressed. `stem` stands on feet, `thin` is drawn with the edge, `bar` lies flat.
const letters={
 S:{w:62,strokes:[{d:[[55,-73],[58,-86,50,-101,34,-101],[14,-101,5,-86,9,-72],[13,-57,42,-46,51,-29],[60,-11,46,5,24,5],[4,5,-13,-8,-11,-26],[-10,-37,0,-40,5,-33]],taper:[.05,.3]}]},
 O:{w:98,strokes:[{d:[[42,-106],[14,-100,0,-76,0,-49],[0,-20,20,2,49.4,2]],taper:[.35,0]},{d:[[30,-58],[22,-78,34,-102,55,-102],[82,-102,98,-78,98,-50],[98,-20,78,2,48.6,2]],taper:[.22,0]}]},
 R:{w:72,strokes:[{d:[[14,-98],[14,-60,14,-40,14,-2]],stem:1},{d:[[4,-97],[18,-99.5,28,-101,37,-100],[53,-98,59,-87,59,-75],[59,-60,42,-49,12,-49.5]],taper:[0,.04]},{d:[[13,-44.5],[32,-37,48,-13,66,6],[76,17,88,19,98,11]],taper:[0,.42]}]},
 A:{w:92,strokes:[{d:[[46,-92],[34,-60,20,-28,8,-4]],thin:1},{d:[[10,-90],[14,-106,34,-110,44,-95],[56,-74,68,-34,80,-8],[88,9,102,20,122,12]],taper:[.12,.3]},{d:[[22,-35],[38,-36,54,-36,66,-35]],bar:1},{d:[[0,-1.6],[6,-2.8,14,-2.8,21,-1.6]],bar:.9}]},
 T:{w:74,strokes:[{d:[[-2,-82],[-8,-98,6,-101,18,-99],[36,-97,56,-97,72,-100]],bar:1.5},{d:[[37,-97],[37,-60,37,-40,37,-2]],stem:1}]},
 U:{w:86,strokes:[{d:[[14,-98],[14,-70,14,-56,14,-38],[14,-10,28,2,46,2],[64,2,74,-10,74,-36],[74,-60,74,-80,74,-98]],flare:1}]},
 D:{w:90,strokes:[{d:[[16,-98],[16,-60,16,-40,16,-2]],stem:1},{d:[[-4,-84],[-2,-98,12,-100,34,-99],[70,-97,88,-78,88,-50],[88,-20,68,-2,34,-1],[24,-1,18,-1,12,-1]],taper:[.12,0]}]},
 I:{w:34,strokes:[{d:[[17,-98],[17,-60,17,-40,17,-2]],stem:1}]}
}
function walk(d,n){
 const out=[];let p=d[0]
 for(let i=1;i<d.length;i++){
  const [a,b,e,f,g,h]=d[i]
  for(let j=i===1?0:1;j<=n;j++){
   const v=j/n,u=1-v
   out.push([u*u*u*p[0]+3*u*u*v*a+3*u*v*v*e+v*v*v*g,u*u*u*p[1]+3*u*u*v*b+3*u*v*v*f+v*v*v*h])
  }
  p=[g,h]
 }
 return out
}
function poly(all){const q=new Path2D();all.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();return q}
// The two edges of a line drawn with a nib whose half width is given at every point.
function edges(pts,width){
 const n=pts.length-1,left=[],right=[]
 pts.forEach((p,i)=>{
  const a=pts[max(0,i-1)],b=pts[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=sqrt(dx*dx+dy*dy)||1,w=width(i/n,atan2(dy,dx))
  left.push([p[0]-dy/l*w,p[1]+dx/l*w]);right.push([p[0]+dy/l*w,p[1]-dx/l*w])
 })
 return[left,right]
}
const outline=(pts,width)=>{const [l,r]=edges(pts,width);return poly([...l,...r.reverse()])}
// The strokes of a letter as far as they are written, 0..1 over the whole letter.
function written(key,heavy,far){
 const sides=kept[key+heavy]??=letters[key].strokes.map(k=>edges(walk(k.d,14),(v,dir)=>{
  const slant=dir+.32
  let w=k.stem?heavy*.5:k.thin?heavy*.23:k.bar?heavy*.17*k.bar:.5*sqrt(pow(heavy*sin(slant),2)+pow(heavy*.27*cos(slant),2))
  if(k.taper){const [a,b]=k.taper;if(a)w*=min(1,.12+.88*pow(min(1,v/a),.7));if(b)w*=min(1,.1+.9*pow(min(1,(1-v)/b),.7))}
  if(k.stem||k.flare)w*=1+(k.stem?.9:.7)*pow(max(0,1-min(v,1-v)/(k.stem?.07:.04)),2.2)
  return w
 }))
 const total=sides.reduce((a,[l])=>a+l.length,0),out=[]
 let left=far*total
 for(const [l,r] of sides){
  const m=min(l.length,round(left));left-=l.length
  if(m>1)out.push(m===l.length&&far>=1?kept[key+heavy+out.length]??=poly([...l,...r.slice().reverse()]):poly([...l.slice(0,m),...r.slice(0,m).reverse()]))
 }
 return out
}

const chance=(x,y)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-floor(n)}
const wander=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return lerp(lerp(chance(i,j),chance(i+1,j),a),lerp(chance(i,j+1),chance(i+1,j+1),a),b)}
const mixed=(a,b,k)=>k<=0?a:k>=1?b:'#'+[1,3,5].map(i=>round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
const step=(v,a,b)=>{const q=sat((v-a)/(b-a));return q*q*(3-2*q)}
// The hairs of the brush run along the stroke, so its colours tear lengthwise.
const torn=(u,v,n)=>wander(u*5+n,v*4.5)*.55+wander(u*13+n*3,v*11)*.45-.5
// What every hair leaves behind: stretches of paper white, aqua, teal and deep teal. Worked out once.
// `dry` says where the brush runs out of paint. Anything shorter than a few steps would only look like dirt.
const SPLIT=48
function load(key,hairs,tone,dry=()=>0){
 return kept[key]??=[0,1,2,3].map(level=>{
  const out=[]
  for(let j=0;j<hairs;j++){
   const v=-1+(2*j+1)/hairs,runs=[]
   for(let i=0;i<SPLIT;i++){
    const u=(i+.5)/SPLIT
    if(level?dry(u,v)>.5||tone(u,v)<=level:dry(u,v)>.5)continue
    const last=runs.at(-1)
    if(last&&i-last[1]<4)last[1]=i+1;else runs.push([i,i+1])
   }
   for(const [i,k] of runs)if(k-i>(level?5:3))out.push([v,i/SPLIT,k/SPLIT])
  }
  return out
 })
}
// The way of a stroke: a chain of curves, the half width along it, and how it stirs.
function way(d,wide,stir){
 const pts=walk(d,12),n=pts.length-1,P=pts.map((p,i)=>{
  const a=pts[max(0,i-1)],b=pts[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=sqrt(dx*dx+dy*dy)||1,m=stir?stir(i/n):0
  return[p[0]-dy/l*m,p[1]+dx/l*m,-dy/l,dx/l,wide(i/n)]
 })
 return(u,v)=>{const q=min(n-1e-4,max(0,u*n)),i=floor(q),k=q-i,a=P[i],b=P[i+1],w=lerp(a[4],b[4],k)*v;return[lerp(a[0],b[0],k)+lerp(a[2],b[2],k)*w,lerp(a[1],b[1],k)+lerp(a[3],b[3],k)*w]}
}
// The strokes the rabbit is made of. An ear is a strip of paper: its inside is washed dark, its rims stay white.
const EAR=n=>(u,v)=>{
 const t=torn(u*1.4,v,n),m=1-abs(v-.04)
 return .5+3.5*step(m,.36,.7)*step(u,-.02,.05)*(1-step(u,.36,.84))+1.1*step(-v,.45,1)*step(u,.06,.5)+1.3*step(u,.13,0)+t*2.3
}
const TIP=(n,from)=>(u,v)=>step(u,from,1.03)*(.35+chance(v*31+n,3)*1.05)+(abs(v)>.8?.12:0)
const LEAF=w=>u=>w*pow(sin(PI*min(1,.13+.87*pow(u,.9))),1.05)
const bowed=n=>(u,v)=>1.5+1.5*step(u,.5,.08)+1.5*step(-v,-.1,.8)-1.7*step(v,.3,.9)+torn(u*.8,v,n)*1.7
const STROKES={
 left:{d:[[41,64],[36,45,26,21,9,12],[-6,4,-20,14,-22,34],[-23,49,-22,62,-31,75]],wide:LEAF(11.8),hairs:28,tone:EAR(1.3),dry:TIP(2,.76)},
 right:{d:[[76,58],[82,38,94,16,111,9],[127,3,139,14,140,32],[141,46,139,57,147,70]],wide:u=>-LEAF(11.8)(u),hairs:28,tone:EAR(7.7),dry:TIP(5,.76)},
 cone:{d:[[57,60],[58,40,55,20,64,5],[67,-1,74,-5,82,-2]],wide:u=>21*pow(1-u,1.32)+1.1*(1-u),hairs:24,tone:(u,v)=>.3+2.7*step(v,-.35,.62)+1.2*step(u,.24,0)+torn(u*1.3,v,4.1)*2.5},
 brim:{d:[[7,75],[25,73,39,60,58,58],[77,56,92,55,109,45]],wide:u=>6.6*pow(sin(PI*min(1,max(0,u))),.62),hairs:13,tone:(u,v)=>.5+3.3*step(v,-.05,.5)+torn(u*2,v,9.2)*1.9},
 wingL:{d:[[56,103],[49,101,40,95,30,97]],wide:u=>6*pow(sin(PI*min(1,.06+.83*u)),.75),hairs:10,tone:bowed(2.2)},
 wingR:{d:[[58,103],[65,101,74,94,85,94]],wide:u=>-6*pow(sin(PI*min(1,.06+.83*u)),.75),hairs:10,tone:bowed(5.2)},
 tailL:{d:[[56,104],[52,108,48,113,39,115]],wide:u=>2.6*(.45+.75*u)*(1-step(u,.9,1.05)),hairs:7,tone:(u,v)=>1.5+1.6*step(u,.5,0)+torn(u,v,12)*2,dry:TIP(9,.66)},
 tailR:{d:[[58,104],[62,109,68,112,79,112]],wide:u=>2.6*(.45+.75*u)*(1-step(u,.9,1.05)),hairs:7,tone:(u,v)=>1.5+1.6*step(u,.5,0)+torn(u,v,17)*2,dry:TIP(11,.66)},
}
// The four elements in their own pigments: vermilion, blue, violet, green. Body, light, shape, light shape, ink.
const SIGNS=[
 ['#c94a2c','#f3b27c','M-.6 8.6C-5.2 8.4-7.4 5-6.6 1.2C-6-1.6-3.6-3-3.9-6.4C-2-5.4-1-3.8-.9-2C1-4.2 2.8-6 1.6-10C5.6-7.6 5-4.6 5.6-2.6C6.4-3.2 6.6-4.4 6.4-5.6C9 .4 7.4 8.8-.6 8.6Z','M-.2 7.6C-3 7.2-3.8 4.8-2.6 2.6C-1.8 1.2-.6 .4-.4-1.4C1.6 0 3.6 2 3 4.8C2.6 6.6 1.6 7.6-.2 7.6Z','M-4.2 10.2C-9.4 7-9 .6-6.2-2.6M4.4 9.8C8 8 9.8 4 8.8-.6'],
 ['#377fbf','#b6dff2','M.4-10C2.2-5.4 6.8-2.2 6.8 2.4C6.8 6.2 3.8 8.8 0 8.8C-3.8 8.8-6.8 6.2-6.8 2.4C-6.8-1.4-1.4-4.4 .4-10Z','M-4.4 1.6C-4.8 5.2-2.4 7.2 .6 7.4C-1.6 6-2.6 4.2-2.2 1C-3 .4-4 .6-4.4 1.6Z','M-8.6-1C-9.8 3-9 7.4-5.6 9.8M8.6 .4C9 4.4 7.6 8 4.6 10.2M2.8-9.4C4-7 5.6-5.4 7-3.6'],
 ['#8360bd','#dcc8f2','M3.4-10.4L-6 1.4L-1.4 1.2L-3.8 10.2L6.4-2.8L1.6-2.2Z','M2-6.6L-3-.2L.4-.6L1.4-1.4L.2-3.2Z','M-5.4-7.4L-8-3.4L-6.4-3.2L-8.6 .4M6.2 1.6L8.6 1.4L5 7.6'],
 ['#38a07a','#bce6ca','M-8.4 3C-6.4-6.2 2.6-10 6.8-4.6C9.4-.6 5.2 3.8 1.8 1.6C-.4 0 1-3 3-2.4C1.2-5.4-4-3.2-5.2 2C-6.4 7-.8 9.6 5 7C1.2 11.4-10.4 11-8.4 3Z','M-6.6 1.8C-5-3.6 .4-6.6 4-5C0-4.8-3.8-1.8-5.4 2.6Z','M-9.4-3.6C-7-8.2-2.4-10.6 1.8-10M8.8 2.4C8 5.6 7 7.4 5.8 8.8M4.4-10C6.6-9.2 8.2-7.6 9.2-5.4']
]
export function paint(T,t,now){
 const {c,at,cut,clip,fade,s,shine}=T
 c.lineJoin='round'
 const path=q=>typeof q==='string'?new Path2D(q):q
 const fill=(q,col)=>{c.fillStyle=col;c.fill(path(q))}
 const stroke=(q,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path(q))}
 const oval=(x,y,rx,ry,col,w=0)=>{const q=new Path2D();q.ellipse(x,y,rx,ry,0,0,TAU);if(w)stroke(q,col,w);else fill(q,col)}
 // A stroke as far as the brush has come. The hairs do not all let go of the paper at the same moment.
 function brush(name,far,stir){
  if(far<=0)return
  const {d,wide,hairs,tone,dry}=STROKES[name],go=way(d,wide,stir),reach=far*1.12
  load(name,hairs,tone,dry).forEach((runs,level)=>{
   const q=new Path2D(),h=1.16/hairs
   for(const [v,a,b] of runs){
    const end=min(b,reach-.12*chance(v*17,level));if(end-a<.02)continue
    const n=max(2,ceil((end-a)*17)),low=[],high=[]
    for(let i=1;i<n;i++){const u=lerp(a,end,i/n);low.push(go(u,max(-1,v-h)));high.push(go(u,min(1,v+h)))}
    const all=[go(a,v),...low,go(end,v),...high.reverse()]
    all.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath()
   }
   fill(q,[paper,aqua,teal,deep][level])
  })
  return go
 }
 // An ink line along a stroke: pressed harder here, lifted there.
 const line=(go,v,a,b,w,col,n)=>{if(b-a>.02)fill(outline(Array.from({length:33},(_,i)=>go(lerp(a,b,i/32),v)),k=>w*(.35+.9*wander(lerp(a,b,k)*9+n,n))*pow(sin(PI*min(1,.06+.94*k)),.35)),col)}
 // ---- the golden orbit behind everything. It leaves room for the small circle that rides on it.
 const orbit=s(t,.34,.58),X=59,Y=52,R=56,part=s(t,rest,1),drift=.05*sin(now*.7)+.5*part*part
 if(orbit>0){
  T.arc(X,Y,R,.18,.18+4.3*orbit,gold,.75);T.arc(X,Y,R-3.2,.3+drift,.3+drift+1.5*orbit,gold,.45);T.arc(X,Y,R+2.8,3.6-drift,3.6-drift+1*orbit,gold,.4);T.arc(X,Y,R,-1.3,-1.3+.7*orbit,gold,.75)
  // The two stars take turns to glint.
  const star=(a,r,n)=>at(X+R*cos(a),Y+R*sin(a),0,()=>{const g=pow(max(0,sin(now*1.7+n)),6);shine(0,0,r*orbit*(1+.35*g),gold);shine(0,0,r*(.56+.3*g)*orbit,glint)})
  star(.86+drift*.4,8,0);star(3.05+drift*.4,5.4,2.6)
  const run=-1.1+now*.62;at(X+R*cos(run),Y+R*sin(run),0,()=>{oval(0,0,1.9,1.9,ink);oval(0,0,1.35,1.35,glint)},orbit)
 }
 // ---- ears
 const wind=(size,pace,n)=>u=>size*pow(u,1.6)*(sin(now*pace-u*3.4+n)+.35*sin(now*pace*2.3-u*6+n*2))
 for(const [name,n,from] of [['left',1,.2],['right',5,.24]]){
  const go=brush(name,s(t,from,from+.2),wind(4+2.4*part,1.9,n));if(!go)continue
  const far=s(t,from+.04,from+.24)
  line(go,-1,0,.92*far,.66,ink,n+3);line(go,1,0,.92*far,.66,ink,n+5)
  line(go,-.78,.08,.08+.7*far,.3,gold,n+8);line(go,.84,.1,.1+.62*far,.3,gold,n+9)
 }
 // ---- the spell in a small circle of stars, under the right ear
 const lit=s(t,.5,.6)
 if(lit>0)at(113.4,38,0,()=>{
  const turn=now/2.4,which=floor(turn),frac=turn-which,out=s(frac,.86,1),come=s(frac,0,.12)
  for(let i=0;i<12;i++)at(0,0,i*TAU/12+now*.5,()=>at(0,-13.4,0,()=>i%3?T.oval(0,0,.55,.55,gold):shine(0,0,2.7,glint)))
  T.arc(0,0,13.4,now*.5+.2,now*.5+1.3,gold,.35);T.arc(0,0,13.4,now*.5+3.3,now*.5+4.5,gold,.35)
  const [body,light,big,small,lines]=SIGNS[which%4]
  at(0,.4*sin(now*4),.05*sin(now*3),()=>{cut(()=>stroke(big,ink,2.6));fill(big,body);fill(small,light);stroke(big,ink,.75);stroke(lines,body,.8)},1.12*(now>t?come:1)*(1-out)*(.95+.05*sin(now*7)))
 },lit)
 // ---- head: one round line in ink, then the paper inside it fills
 const line_=s(t,.2,.29),born=s(t,.25,.32),open=s(t,.35,.43)
 if(line_>0)at(57,78+.5*sin(now*1.9),.012*sin(now*1.5),()=>{
  const head='M-22.4 .6C-23-11-13-19 0-19C13-19 23-11 22.4 .6C22 11.6 13 17.6 0 17.6C-13 17.6-22 11.6-22.4 .6Z'
  fade(born,()=>{cut(()=>stroke(head,ink,3.4));fill(head,paper)
   clip(head,()=>{fill('M-26-24H26V-8.6C17-1.6 10-6 1-4.4C-8-2.6-15-.4-26-4.6Z',aqua);fill('M-26-24H26V-12.4C15-7.4 8-10 0-9C-9-8-16-5.4-26-9.6Z',teal);fill('M7 19C18 15 20.4 5 18-7L28-4V22Z',aqua)})})
  if(line_<1){c.setLineDash([128*line_,200]);stroke(head,mixed(aqua,ink,born),1.5);c.setLineDash([])}else stroke(head,ink,1.5)
  for(const j of [-1,1])if(open>0)at(j*9.4,3.6,0,()=>{oval(0,0,6.1*open,6.1*open,ink);oval(0,0,4.85*open,4.85*open,teal,.7);const e=2.6*s(t,.38,.42),f=2.6*s(t,.41,.45);if(e>.1)stroke(`M-2.6-2.6L${-2.6+2*e} ${-2.6+2*e}`,paper,1.85);if(f>.1)stroke(`M2.6-2.6L${2.6-2*f} ${-2.6+2*f}`,paper,1.85)})
 })
 // ---- bow
 for(const [name,n,from] of [['tailL',1,.44],['tailR',2,.45],['wingL',3,.4],['wingR',4,.41]]){
  const go=brush(name,s(t,from,from+.08),name[0]==='t'?wind(1.6,2.1,n):null);if(!go)continue
  const far=s(t,from+.02,from+.1);line(go,-1,0,far,.55,ink,n);line(go,1,0,far,.55,ink,n+4)
 }
 at(57,103,0,()=>{oval(0,0,3.7,3.7,ink);oval(0,0,2.9,2.9,deep);shine(0,0,4.6,glint)},s(t,.44,.5))
 // ---- hat
 const cone=brush('cone',s(t,.26,.4),u=>2.2*u*u*sin(now*1.5-1))
 if(cone){const k=s(t,.3,.42);line(cone,-1,0,k,.66,ink,2);line(cone,1,0,k,.74,ink,6);line(cone,-.2,.06,.62*k,.34,ink,11);line(cone,.35,.03,.5*k,.34,ink,13)}
 const brim=brush('brim',s(t,.24,.36))
 if(brim){const k=s(t,.28,.4);line(brim,-1,0,k,.66,ink,1);line(brim,1,0,k,.8,ink,4);line(brim,-.42,.1,.1+.8*k,.34,gold,15)}
 // ---- the name
 const k=.278
 let x=60-(62+98+72+92+23)*k/2-1
 ;[['S',7],['O',9],['R',7],['A',0]].forEach(([key,gap],i)=>{
  const from=.39+.042*i,far=s(t,from,from+.075)
  if(far>0)at(x,151,0,()=>{for(const q of written(key,16,far))T.fill(q,paper)},k)
  x+=(letters[key].w+gap)*k
 })
 const m=.086;x=60-(62+74+86+90+34+98+5*46)*m/2
 ;[...'STUDIO'].forEach((key,i)=>{
  const far=s(t,.5+.014*i,.545+.014*i)
  if(far>0)at(x,167,0,()=>{for(const q of written(key,17,far))T.fill(q,gold)},m)
  x+=(letters[key].w+46)*m
 })
}
export const shader=`
// How much of a wash lies here, whatever its strength: teal everywhere, any colour inside the small circle.
float arcaneWash(vec4 c,float sign_){vec3 q=c.rgb/max(c.a,.02);return c.a*max(smoothstep(.04,.2,max(q.g,q.b)-q.r),sign_*smoothstep(.1,.3,max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b))));}
// Paint on paper: twice the pigment lets half the light through.
vec3 arcaneDye(vec3 c,float much){vec3 white_=vec3(.973,.949,.894);return white_*pow(clamp(c/white_,.02,1.),vec3(much));}
vec4 arcaneLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*192.-vec2(36.,11.);
 vec4 a=textureLod(tex,uv,0.);
 float sign_=smoothstep(12.6,11.8,length(p-vec2(113.4,38.)));
 float wash=arcaneWash(a,sign_),near=arcaneWash(textureLod(tex,uv,2.4),sign_),wide=arcaneWash(textureLod(tex,uv,4.),sign_);
 // Water carries the pigment outwards: a wash is deepest along its edge and clears up in the middle.
 float shore=sat((wash-near)*1.6)+.45*sat(wash-wide);
 float pool=noise(p*.115+vec2(now*.42,3.-now*.23))*.62+noise(p*.31+vec2(9.-now*.3,now*.2))*.38;
 vec3 c=a.rgb/max(a.a,.001);
 c=mix(c,arcaneDye(c,.55+.86*pool+.62*shore),wash);
 a.rgb=min(c,1.)*a.a;
 if(light){
  float word=smoothstep(119.,122.,p.y);
  a.rgb=mix(a.rgb,mix(vec3(.10,.17,.2),vec3(.46,.33,.12),smoothstep(153.,155.,p.y))*a.a,word);
 }
 return a;
}
// The brush goes once round the circle in one breath. Ahead of it the old logo still stands; under it
// the old lines are dragged along, turn into wash and dry up; behind it the paper is free.
vec4 arcaneCut(vec2 uv,float t,vec2 p,float k){
 vec4 mark=arcaneLayer(liveMap,uv,t);
 vec2 d=p-vec2(59.,60.);
 float r=length(d),way=fract((atan(d.y,d.x)-1.02)/6.28318+1.);
 float hair=noise(vec2(r*.42,2.))*.55+noise(vec2(r*1.35,7.))*.45;
 float gone=k*1.36-way-.13*hair*smoothstep(0.,.06,k);
 // Ahead: untouched.
 vec4 col=textureLod(prevMap,uv,0.)*(1.-smoothstep(0.,.012,gone));
 float behind=smoothstep(0.,.012,gone);
 col+=mark*behind*smoothstep(.02,.16,gone);
 // Under the brush: what it picked up a moment ago, drawn out along its way.
 float held=way+min(gone,.3)*.86,an=held*6.28318+1.02;
 vec2 q=(vec2(59.,60.)+r*vec2(cos(an),sin(an))+vec2(36.,11.))/192.;
 vec4 old=textureLod(prevMap,q,1.6);
 float wet=behind*(1.-smoothstep(.05,.2+.12*hair,gone));
 vec3 pigment=light?vec3(.12,.42,.48):vec3(.36,.72,.76);
 old.rgb=mix(old.rgb,pigment*old.a,.35+.5*smoothstep(0.,.1,gone));
 col=old*wet+col*(1.-old.a*wet);
 // The stroke itself: a broad ring of colour that dries, hair by hair, down to the thin golden line.
 float v=(r-56.)/11.,age=smoothstep(.1,.62,gone+.2*hair),tone=noise(vec2(way*9.,v*3.+1.))*.5+noise(vec2(way*26.,v*8.))*.5;
 float body=behind*smoothstep(1.,.86,abs(v)+.16*hair)*smoothstep(age-.02,age+.1,tone*.62+.42*(1.-abs(v)))*(1.-smoothstep(.9,1.,k));
 vec3 paint_=arcaneDye(mix(vec3(.17,.53,.59),vec3(.62,.84,.84),smoothstep(.35,.75,tone+.25*v)),.8+.7*hair);
 return vec4(paint_*body,body)+col*(1.-body);
}
`
// The same sweep for browsers without WebGL, and for the way back to the plain studio logo.
function sweep(c,from,to,k,light){
 const w=c.canvas.width,u=w/192,x=95*u,y=71*u,HAIRS=64,far=132*u,start=1.02,passed=new Path2D(),ahead=new Path2D()
 if(k>=1){c.drawImage(to,0,0);return}
 // Every hair of the brush is a ring of its own and lags a little.
 const front=i=>start+TAU*sat(k*1.3-(.05+.17*wander(i*.4,2)+.06*chance(i,4))*step(k,0,.08))
 for(let i=0;i<HAIRS;i++){
  const a=i/HAIRS*far,b=(i+1)/HAIRS*far+.4,end=front(i)
  for(const [q,s0,s1] of [[passed,start,end],[ahead,end,start+TAU]])if(s1-s0>.002){q.moveTo(x+b*cos(s0),y+b*sin(s0));q.arc(x,y,b,s0,s1);q.arc(x,y,a,s1,s0,true);q.closePath()}
 }
 for(const [q,img] of [[passed,to],[ahead,from]]){c.save();c.clip(q);c.drawImage(img,0,0);c.restore()}
 const tones=light?[teal,aqua,deep,teal]:[aqua,paper,teal,aqua]
 for(let i=0;i<34;i++){
  const r=(43+i*.72)*u,hair=r/far*HAIRS,end=front(floor(hair)),long=(1.5+1.5*wander(i*.5,5)-abs(i-17)*.05)*(1-step(k,.55,1)),begin=max(start,end-long)
  if(end-begin<.03||k<.01)continue
  c.strokeStyle=tones[floor(wander(i*.45,9)*3.99)];c.lineWidth=.86*u
  // Towards its end every hair breaks up.
  const gap=begin+(end-begin)*(.12+.2*chance(i,6));c.beginPath();c.arc(x,y,r,gap,end);c.stroke()
  if(chance(i,8)>.45){c.beginPath();c.arc(x,y,r,begin,begin+(gap-begin)*.6);c.stroke()}
 }
}
export const enter2d=(c,from,to,k,light)=>sweep(c,from,to,k,light)
export const returnSpan=.4
export const returnToStudio=(c,outgoing,studio,k,day)=>sweep(c,outgoing,studio,step(k,0,1),day)
