// One 60 degree line runs through everything: it is the leg of R, the leg of A, the gap in S,
// the tails of the bow, the X in the visor and the tear along which the old logo is ripped apart.
export const notes={
 idea:'一条 60° 的红线把旧标志撕成两半，念力把它们掰开、拧碎成三角形抛走；裂口后面是一片白雾，戴兜帽的兔子早就站在那里。红线缆从雾里升起来接到身上，两只垂着的耳朵（就是两根线缆）通上电，一下竖起，面罩里的 X 点亮；红线从领结射出去，划到哪里，哪里就拼出斜切的字。之后电流一直在线缆和字间的红线里跑，碎三角浮在半空，隔几秒被念力托起来，再落回去。',
 research:'官方图和预告片截图：标题是很细的方正字，每个端头都沿 60° 斜切，几条红线斜穿过字缝，线头碎裂；人物罩着黑兜帽，看不见脸，只有橙色三角网格的面罩发光；橙红色的扁线缆从白雾上方垂下来，接在身上，接头是金色圆点；周围飘着红色三角碎片。取舍：不画原作人物和标题原字，只取斜切线、三角网格、兜帽、线缆和白雾。',
 sources:['https://store.steampowered.com/app/775500/','https://www.gematsu.com/2020/08/scarlet-nexus-gamescom-2020-preview-developer-discussion-and-gameplay-impressions']
}
export const overlap=.35
export const legibleAt=.62
export const rest=.74
export const fit=.92

const K=.57735,H=16.8,X0=-15.08,CAP=137.2,BASE=154,KX=60,KY=105.46
const INK='#0b0d12',FOG='#eef1f5',RED='#e0211b',DEEP='#7d1016',EMBER='#ff7a1c',HOT='#ffe0a0',VIOLET='#8f4bff'
const {sin,cos,PI,abs,min,max,hypot,floor,exp}=Math
const lerp=(a,b,t)=>a+(b-a)*t
const hash=(a,b=0)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-floor(n)}

// ---- lettering, cap height 100, stem 14, every loose end cut along the line
const O1='M58.66 3.83A30 30 0 0 0 44 0H30A30 30 0 0 0 0 30V70A30 30 0 0 0 8.41 90.85L15.98 77.75A16 16 0 0 1 14 70V30A16 16 0 0 1 30 14H44A16 16 0 0 1 51.66 15.95Z'
const O2='M15.34 96.17A30 30 0 0 0 30 100H44A30 30 0 0 0 74 70V30A30 30 0 0 0 65.59 9.15L58.02 22.25A16 16 0 0 1 60 30V70A16 16 0 0 1 44 86H30A16 16 0 0 1 22.34 84.05Z'
const S1='M57.7 0H28.5A28.5 28.5 0 0 0 24.95 56.77L32.84 43H28.5A14.5 14.5 0 0 1 28.5 14H49.6Z'
const S2='M10.3 100H39.5A28.5 28.5 0 0 0 43.05 43.23L35.16 57H39.5A14.5 14.5 0 0 1 39.5 86H18.4Z'
const LETTERS=[
 [0,S1+S2],[90,O1+O2],
 [188,'M0 4.7L14 28.9V100H0ZM7.3 0H41A28.5 28.5 0 0 1 43.3 56.9L68.1 100H51.9L19 43H41A14.5 14.5 0 0 0 41 14H15.4Z'],
 [272,'M57.7 0H66A12 12 0 0 1 78 12V100H64V17.2L16.2 100H0Z'],
 [412,S1+S2],
 [496,'M8 0H55L63 14H49V100H35V14H0ZM65 0H94L86 14H73Z'],
 [610,'M0 0H14V68A18 18 0 0 0 32 86H38A18 18 0 0 0 56 68V0H70V68A32 32 0 0 1 38 100H32A32 32 0 0 1 0 68Z'],
 [714,'M22 0H40A32 32 0 0 1 72 32V68A32 32 0 0 1 40 100H0V38.1ZM30.1 14L14 41.9V86H40A18 18 0 0 0 58 68V32A18 18 0 0 0 40 14Z'],
 [814,'M0 0H14V100H0Z'],
 [855,O1+O2]
]
// x of a line on height y (y down, 0 cap, 100 baseline)
const slash=b=>y=>b+(100-y)*K, back=b=>y=>b-(100-y)*K
const LN={S:slash(5.13),R:back(248),A:slash(280.1),T:back(613.7),U:slash(672),Z:slash(417.13)}
const bar=(f,y0,y1,w0,w1)=>`M${f(y0)-w0/2} ${y0}L${f(y0)+w0/2} ${y0}L${f(y1)+w1/2} ${y1}L${f(y1)-w1/2} ${y1}Z`
// the splintered end of a line: pieces along the line (a) and across it (b)
const SHARDS=[
 [[0,-.5],[1.25,-.5],[.7,.5],[0,.5]],
 [[1.55,-.5],[2.45,-.2],[2.05,.5],[1,.5]],
 [[2.75,-.52],[3.75,-.62],[3.2,-.12],[2.6,-.1]],
 [[2.3,.58],[2.72,.05],[3.5,.2],[3.62,.72]],
 [[3.95,-.42],[4.6,-.2],[4.1,.08]]
]
function splinter(f,y,dir,w,len=1){
 let d=''
 for(const p of SHARDS)p.forEach(([a,b],i)=>{
   const yy=y+dir*a*w*len*.86,q=f(yy)+b*w*(1+.12*a)
   d+=(i?'L':'M')+q.toFixed(2)+' '+(yy+b*w*.1).toFixed(2)
   if(i===p.length-1)d+='Z'
 })
 return d
}
const LINES=[
 bar(LN.S,-52,-5,5,5.5)+splinter(LN.S,-52,-1,6,.9),
 bar(LN.S,17,83,3.6,3.6),
 bar(LN.S,105,128,6,8)+splinter(LN.S,128,1,9,.9),
 bar(LN.R,-82,-5,6,7)+splinter(LN.R,-82,-1,7,.9),
 bar(LN.R,105,126,13,14)+splinter(LN.R,126,1,15,.7),
 bar(LN.A,105,138,14,17)+splinter(LN.A,138,1,18,.8),
 bar(LN.A,-166,-5,5.5,6.5),
 bar(LN.T,-166,-5,12,14),
 bar(LN.T,18,88,4.4,4.4),
 `M${LN.T(105)-6} 105H${LN.T(105)+5}L642.9 142L${LN.U(105)-7} 105H${LN.U(105)+7}L642.9 162Z`,
 bar(LN.U,8,92,4.4,4.4),
 bar(LN.U,-70,-5,14,15)+splinter(LN.U,-70,-1,16,.8),
 bar(LN.Z,17,83,3.6,3.6),
].join('')

// ---- the white ground: a fan above the knot, a band below it, cut on a lattice of 60 degrees
const CELL=7,ROW=CELL*.866025
const inFan=(x,y)=>min(x-(KX-23+(y-KY)*K),(KX+23+(KY-y)*K)-x,(y-4)*1.1,(130-y))
const inBand=(x,y)=>min(y-126,166-y,x+29-abs(y-146)*K,152-abs(y-146)*K-x)
const inside=(x,y)=>max(inFan(x,y),inBand(x,y))
const GROUND=(()=>{
 let solid='';const chips=[]
 for(let j=-3;j<32;j++)for(let i=-8;i<30;i++)for(let up=0;up<2;up++){
   const y0=-15+j*ROW,x0=-38+i*CELL+(j&1?CELL/2:0)
   const pts=up?[[x0,y0+ROW],[x0+CELL,y0+ROW],[x0+CELL/2,y0]]:[[x0+CELL/2,y0],[x0+CELL*1.5,y0],[x0+CELL,y0+ROW]]
   const cx=(pts[0][0]+pts[1][0]+pts[2][0])/3,cy=(pts[0][1]+pts[1][1]+pts[2][1])/3,d=inside(cx,cy),h=hash(i*2+up,j)
   if(d>5||(d>0&&h>.34)){solid+='M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z';continue}
   if(d<-9||h<(d>0?.1:.55-d*.035))continue
   const k=d>0?.72:.62+.03*d
   chips.push({x:cx,y:cy,h,out:d<=0,grey:h*31%1>.5,d:new Path2D('M'+pts.map(p=>((p[0]-cx)*k).toFixed(2)+' '+((p[1]-cy)*k).toFixed(2)).join('L')+'Z')})
 }
 return {solid:new Path2D(solid),chips}
})()

// ---- hood, face towards us; origin in the middle of the visor
const HOOD='M0 29C-9 27.5-19.5 21.5-25 12C-30 3.5-29.5-9-24.5-17.5C-18.5-27.5-9.5-32-3.5-36C4-33 15-29.5 21.5-20.5C28.5-10 30.5 3 25.5 12.5C19.5 21.5 9 27.5 0 29Z'
const BRIM='M-22 2C-21-10.5-11-16.5 0-16.5C11-16.5 21-10.5 22 2C22.4 11 12 20.5 0 24.5C-12 20.5-22.4 11-22 2Z'
const GLASS='M-19.2 2.2C-18.2-8-9.8-12.8 0-12.8C9.8-12.8 18.2-8 19.2 2.2C19.6 10 10.4 18.2 0 21.4C-10.4 18.2-19.6 10-19.2 2.2Z'
const EYE=9.4
const LATTICE=(()=>{
 const a=4.85,h=a*.866025,R=23
 const node=(i,j)=>{let x=i*a+(j&1?a/2:0),y=j*h,r=hypot(x,y);const k=r?R*sin(r/R)/r:1;return [x*k,y*k+1]}
 let d='';const f=p=>p[0].toFixed(2)+' '+p[1].toFixed(2)
 for(let j=-5;j<=6;j++){
   for(let i=-6;i<=6;i++){
     const n=node(i,j),right=node(i+1,j),dl=node(j&1?i:i-1,j+1),dr=node(j&1?i+1:i,j+1)
     d+='M'+f(n)+'L'+f(right)+'M'+f(n)+'L'+f(dl)+'M'+f(n)+'L'+f(dr)
   }
 }
 return d
})()
// one arm of the X lies on the lattice: long blade, sharp ends
const BLADE='M-.95-6.2L0-9.4L.95-6.2V6.2L0 9.4L-.95 6.2Z'

// Cables in the fog behind the hood: foot, two bends, head, width, colour, phase.
const WIRES=[
 [42,112,22,84,34,40,6,-4,2.2,'#f6b0a4',.10],[78,112,104,86,82,44,121,-4,2,'#f6b0a4',.55],[50,110,30,92,52,46,24,-4,1.3,'#f29384',.80],[70,110,92,96,72,52,100,-4,1.4,'#f29384',.30],
 [38,116,8,92,30,50,-8,-4,2.8,'#f0614c',.45],[84,116,116,94,92,38,133,-4,2.6,'#f0614c',.95],[44,118,20,96,8,58,18,-4,1.2,RED,.20],[76,118,98,84,112,56,96,-4,1.2,RED,.70],[88,120,124,110,100,66,118,-4,.9,EMBER,.62],[32,120,2,108,22,70,2,-4,.9,EMBER,.05]
]
const clamp=x=>max(0,min(1,x)),sm=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
const spring=(x,d,f)=>x<=0?0:1-exp(-d*x)*cos(f*x),stay=(q,a,b,x,y)=>sm(q,a,b)-sm(q,x,y),lapse=(now,from,span)=>{const q=(now-from)/span;return q<0?0:q-floor(q)}
const known=new Map(),path=d=>{if(typeof d!=='string')return d;let p=known.get(d);if(!p)known.set(d,p=new Path2D(d));return p}
const parts=LETTERS.map(([x,d])=>[x,d.split('Z').filter(Boolean).map(q=>q+'Z')])
// The hole in R and in D belongs to its letter and must not travel alone.
for(const l of parts)if(l[1].length>1&&l[0]!==0&&l[0]!==412&&l[0]!==90&&l[0]!==855&&l[0]!==496&&l[0]!==188)l[1]=[l[1].join('')]

export function paint({c,at},t,now=t){
 if(t<.004)return
 // Colours are set directly: the white fog and the black hood belong together on both pages.
 const fill=(d,k)=>{c.fillStyle=k;c.fill(path(d),'evenodd')},stroke=(d,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(path(d))}
 const clip=(d,fn)=>{c.save();c.clip(path(d));fn();c.restore()},fade=(a,fn)=>{c.save();c.globalAlpha*=a;fn();c.restore()}
 const seg=(x,y,X,Y,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const oval=(x,y,r,k,w)=>{c.beginPath();c.arc(x,y,r,0,7);if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.fillStyle=k;c.fill()}}
 c.lineCap='butt';c.lineJoin='miter'

 // ---- time: the current comes on, then runs for ever; every five seconds the splinters are lifted by will alone
 const q=lapse(now,.80,2.05),bye=stay(t,.80,.87,.93,1),lift=max(stay(q,.18,.27,.44,.50),bye*.7)
 const live=sm(t,.60,.70),plug=spring(t-.375,13,25),lit=sm(t,.385,.46),eyes=spring(t-.435,26,44)
 const blink=max(stay(q,.70,.712,.722,.74),stay(q,.765,.777,.785,.80)),glow=1+.10*live*sin(now*4.4)+.35*lift

 // ---- fog and what floats in it
 fill(GROUND.solid,FOG)
 clip(GROUND.solid,()=>{
  c.lineCap='round'
  for(const [x,y,ax,ay,bx,by,X,Y,w,k,ph] of WIRES){
   const up=sm(t,.33+.05*ph,.45+.05*ph);if(up<=0)continue
   const a=sin(now*2.1+ph*9),b=sin(now*1.5+ph*14),d=new Path2D();d.moveTo(x,y);d.bezierCurveTo(ax+2.2*a,ay,bx-4.6*b,by,X+3.4*a,Y)
   c.setLineDash([190*up,400]);stroke(d,k,w)
   // a light travels up from the body
   if(live>0){c.setLineDash([9,205]);c.lineDashOffset=-214*lapse(now,.60-ph,1.05+.5*ph)+9;fade(live*.95,()=>stroke(d,'#ff9a3c',w*.62));c.lineDashOffset=0}
   c.setLineDash([])
   if(w<1.3&&up>.95){const u=.42+.03*b,v=1-u,g=(p,m,n,z)=>v*v*v*p+3*v*v*u*m+3*v*u*u*n+u*u*u*z;oval(g(x,ax+2.2*a,bx-4.6*b,X+3.4*a),g(y,ay,by,Y),1.5,'#ffb340')}
  }
  c.lineCap='butt'
 })
 for(const p of GROUND.chips){
  const k=p.out?spring(t-.30-.12*p.h,16,24):1;if(k<=0)continue
  const dx=p.x-60,dy=p.y-92,l=hypot(dx,dy)||1,far=lift*(1.5+4.5*p.h)*(p.out?1:.8),hang=live*(p.out?1:.5)
  at(p.x+dx/l*far+hang*.5*sin(now*1.7+p.h*40),p.y+dy/l*far-lift*3.4*p.h+hang*(.4+.8*p.h)*sin(now*2.3+p.h*60),hang*.16*sin(now*1.9+p.h*25)+lift*(p.h-.5)*2.6,()=>{
   if(lift>.03)fade(lift*.8,()=>stroke(p.d,VIOLET,1.5));fill(p.d,p.grey?'#aeb8c4':FOG)},k,k)
 }

 // ---- ears: two cables. Without current they hang, with it they jump up
 const spine=(x,y,a,turn,L,n=22)=>{const p=[[x,y,a]];for(let i=1;i<=n;i++){const u=i/n,b=a+turn(u);x+=cos(b)*L/n;y+=sin(b)*L/n;p.push([x,y,b])}return p}
 const smooth=(pts,d,first=true)=>{
  if(first)d.moveTo(pts[0][0],pts[0][1]);else d.lineTo(pts[0][0],pts[0][1])
  for(let i=1;i<pts.length-1;i++)d.quadraticCurveTo(pts[i][0],pts[i][1],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
  d.lineTo(pts[pts.length-1][0],pts[pts.length-1][1])}
 const off=(p,w)=>[p[0]-sin(p[2])*w,p[1]+cos(p[2])*w]
 const ribbon=(sp,l,r,from=0,to=1)=>{const A=[],B=[],n=sp.length-1;for(let i=Math.round(from*n);i<=Math.round(to*n);i++){const u=i/n;A.push(off(sp[i],l(u)));B.push(off(sp[i],r(u)))}const d=new Path2D();smooth(A,d);smooth(B.reverse(),d,false);d.closePath();return d}
 const thread=(sp,o)=>{const A=[],n=sp.length-1;for(let i=1;i<=n;i++)A.push(off(sp[i],o(i/n)));const d=new Path2D();smooth(A,d);return d}
 const half=u=>u<.58?lerp(4,8,sm(u,0,.58)):lerp(8,3.6,sm(u,.58,1)),inner=u=>max(0,sin(PI*min(1,max(0,(u-.1)/.86))))**.8
 const sway=live*(1-.5*lift),wind=ph=>u=>u*u*(.10*sin(now*2.5+ph-u*1.6)*sway-.16*lift*(ph?-1:1))
 const pose=(rest,limp)=>u=>lerp(limp(u),rest(u),plug)
 const wl=wind(0),wr=wind(1.7)
 const L=spine(49,57,lerp(-PI/2-1.05,-PI/2-.3,plug),u=>pose(v=>.1+.32*sm(v,.2,1),v=>-1.75*sm(v,.05,.7))(u)+wl(u),53)
 const R=spine(72,57,lerp(-PI/2+1.05,-PI/2+.36,plug),u=>pose(v=>-.12+1.75*sm(v,.34,.74),v=>1.75*sm(v,.05,.7))(u)+wr(u),60)
 // frayed end of the left one
 {const tip=L[L.length-1],k=lerp(.4,1,plug);for(const [i,o] of [-3,-1,1,3].entries()){const w=live*sin(now*3.1+i*1.3)*1.1;at(tip[0],tip[1],tip[2]+PI/2,()=>stroke(`M${o*.9} 0C${o*.9+.6} -3 ${o*2.2*k+w*.5} -5 ${o*2.5*k+w} -8`,i%2?EMBER:RED,.95))}}
 const ear=(sp,side,ph)=>{
  fill(ribbon(sp,u=>-half(u),half),INK)
  fill(ribbon(sp,u=>-half(u)*.58*inner(u)+side*.8,u=>half(u)*.58*inner(u)+side*.8,.1,.96),'#2a0a0d')
  ;[-.62,-.2,.22,.64].forEach((o,i)=>{const d=thread(sp,u=>o*half(u)*.58*inner(u)+side*.8+o*1.4*(1-inner(u)))
   stroke(d,'#5d1114',1.05);if(lit>0){c.setLineDash([64*lit,400]);stroke(d,RED,1.05);c.setLineDash([])}
   if(live>0){c.setLineDash([6,68]);c.lineDashOffset=-74*lapse(now,.60-ph-i*.13,.62+.08*i)+6;fade(live,()=>stroke(d,HOT,1.15));c.setLineDash([]);c.lineDashOffset=0}})
  const tip=sp[sp.length-1]
  at(tip[0],tip[1],tip[2]+PI/2,()=>{fill('M-4.4-1.6H4.4V1.6H-4.4Z',INK);seg(-3.4,-.1,3.4,-.1,lit>.95?RED:'#5d1114',.8)})
 }
 ear(L,1,0);ear(R,-1,.3)

 // ---- hood
 const nod=live*.012*sin(now*2.5-.6)-.03*bye
 at(60,75,nod,()=>{
  fill(HOOD,INK)
  clip(HOOD,()=>{
   fill('M-3.5-36C-12-31-23-26-26-14C-29-4-27 6-23 13C-24 2-22-10-14-17C-9-21.5-3-23.5 0-24Z','#2b313c')
   fill('M-3.5-36C-10-30-15-25-17-19C-10-24-3-26 0-26.5Z','#434c5a')
   fill('M-25 12C-18 20-9 25 0 27L6 26L0 32L-26 24Z','#1f242c')
   stroke('M9-32C14-22 20-12 24.5-6',RED,1.1);stroke('M13-31C18-23 23-14 27-9',RED,1.1)
  })
  fill(BRIM,'#2f3641')
  fill('M-22 2C-21-10.5-11-16.5 0-16.5C11-16.5 21-10.5 22 2L19.2 2.2C18.2-8 9.8-12.8 0-12.8C-9.8-12.8-18.2-8-19.2 2.2Z','#4b5563')
  fill(GLASS,'#08090c')
  clip(GLASS,()=>{
   // the lattice lights up from the eyes, afterwards a slow wave of light goes over it
   const r=4+26*sm(t,.435,.52),w=live*lapse(now,.62,.9)*44-6
   for(const e of [-EYE,EYE]){const g=c.createRadialGradient(e,1,0,e,1,r);g.addColorStop(0,'#c2400f');g.addColorStop(.7,'#8a2a10');g.addColorStop(1,'#8a2a1000');fade(eyes>0?.72:0,()=>stroke(LATTICE,g,.42))}
   stroke(LATTICE,'#3a120855',.42)
   if(live>0){const h=c.createLinearGradient(w-29,-4,w-11,4);h.addColorStop(0,'#ff7a1c00');h.addColorStop(.5,'#ff9a40');h.addColorStop(1,'#ff7a1c00');fade(live*.85,()=>stroke(LATTICE,h,.55))}
   if(eyes>0)for(const e of [-EYE,EYE])at(e,1,0,()=>{
    fill('M0 0L-4.4-7.6H4.4ZM0 0L-4.4 7.6H4.4Z','#c9480f')
    for(const a of [-PI/6,PI/6]){at(0,0,a,()=>fill(BLADE,EMBER),1.5*glow,1.12);at(0,0,a,()=>fill(BLADE,HOT),glow,1)}
   },eyes,eyes*(1-.9*blink))
  })
 })

 // ---- title: every stroke comes along the 60 degree line and stops where the line cuts it
 at(X0,CAP,0,()=>{
  parts.forEach(([x,list],i)=>list.forEach((d,j)=>{
   const a=t-.478-.0105*i-.012*j;if(a<=0)return
   const e=exp(-a*52)*cos(a*30),way=(j%2?-1:1)*(i%2?-1:1)*96*e
   fade(min(1,a*60),()=>at(x+way*K,-way,0,()=>fill(d,INK)))
  }))
  // the red lines shoot out of the knot, later a light keeps running along them
  const shot=sm(t,.462,.60)*1010,heart=[(KX-X0)/H*100,(KY-CAP)/H*100]
  if(shot>1){
   c.save();c.beginPath();c.arc(...heart,shot,0,7);c.clip();fill(LINES,RED);c.restore()
   const run=t<.62?shot:live*max(0,lapse(now,.74,1.025))*760-40
   if(run>0&&run<700)c.save(),c.beginPath(),c.arc(...heart,run,0,7),c.arc(...heart,max(0,run-46),0,7,true),c.clip('evenodd'),fill(LINES,'#ff8a3a'),c.restore()
  }
 },H/100)

 // ---- the bow, tied out of the same cable
 const tie=spring(t-.45,24,38)
 if(tie>0)at(KX,KY,nod*2,()=>{
  for(const m of [-1,1])at(0,0,m*.05*live*sin(now*2.5-1.2),()=>{const loop='M0 0C5-8 14-11.5 18.5-8C22-4.5 19 3 13 5C8 6.4 3 4 0 0Z';stroke(loop,INK,4.2);stroke(loop,RED,2)
   if(live>0){c.setLineDash([5,48]);c.lineDashOffset=-53*lapse(now,.70,.8)+5;fade(live,()=>stroke(loop,HOT,1.6));c.setLineDash([]);c.lineDashOffset=0}},m*tie,tie)
  oval(0,0,4.4,INK);oval(0,0,2.9,EMBER,1.3);oval(0,0,1.1*glow,HOT)
 })
}

// The same without WebGL: torn along the line, the two halves are pulled apart.
const open=t=>13*sm(t,.07,.16)+150*clamp((t-.16)/.175)**2.2
export function enter2d(c,from,to,k,light){
 const t=k*overlap,w=open(t),dx=.5,dy=-.866,nx=.866,ny=.5
 c.save();c.scale(c.canvas.width/192,c.canvas.width/192);c.translate(36,11)
 const strip=(a,b)=>{c.beginPath();[[a,-260],[b,-260],[b,260],[a,260]].forEach(([n,d],i)=>c[i?'lineTo':'moveTo'](60+nx*n+dx*d,75+ny*n+dy*d));c.closePath();c.clip()}
 if(w>0){c.save();strip(-w,w);c.drawImage(to,-36,-11,192,192);c.restore()}
 for(const e of [-1,1]){c.save();c.translate(e*(nx*w+dx*w*.35),e*(ny*w+dy*w*.35));strip(e<0?-300:0,e<0?0:300);c.drawImage(from,-36,-11,192,192);c.restore()}
 const line=clamp((t-.03)/.035);if(line>0&&t<.30){c.strokeStyle=RED;c.lineWidth=1.8*(1-sm(t,.2,.3))
  for(const e of w>.2?[-1,1]:[0]){c.beginPath();c.moveTo(60+e*nx*w-dx*120,75+e*ny*w-dy*120);c.lineTo(60+e*nx*w+dx*(240*line-120),75+e*ny*w+dy*(240*line-120));c.stroke()}}
 c.restore()
}
export const shader=`
vec4 scarletLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 p=uv*192.-vec2(36.,11.);
 vec3 c=a.rgb/max(a.a,.001);float white=smoothstep(.80,.92,min(c.r,min(c.g,c.b)));
 // fog: bright behind the hood, cooler towards the edges and below
 float d=length((p-vec2(60.,62.))*vec2(1.,.8));
 c*=mix(vec3(1.),mix(vec3(1.02,1.01,1.),vec3(.80,.84,.90),smoothstep(24.,118.,d)),white);
 vec4 o=vec4(min(c,1.)*a.a,a.a);
 // everything with current in it glows, also into the fog around it
 vec3 near=textureLod(tex,uv,log2(float(textureSize(tex,0).x)/192.*2.6)).rgb,wide=textureLod(tex,uv,log2(float(textureSize(tex,0).x)/192.*8.)).rgb;
 float hot=max(0.,near.r-near.b*1.15-.10),soft=max(0.,wide.r-wide.b*1.1-.05);
 float dark=1.-smoothstep(.25,.75,dot(o.rgb,vec3(.333)));
 o.rgb+=vec3(1.,.34,.10)*(hot*.42+soft*.40)*dark*o.a;
 o.rgb-=white*a.a*vec3(0.,.30,.42)*(hot*.35+soft*.75);
 o.rgb=clamp(o.rgb,vec3(0.),vec3(o.a));
 return o;
}
// The lattice of the fog. xy: middle of the triangle at p, z: 0 in its middle, 1 on its edge.
vec3 scarletCell(vec2 p){
 float R=6.0621778,y=(p.y+15.)/R,j=floor(y),v=y-j,u=(p.x+38.-mod(j,2.)*3.5)/7.,i=floor(u),f=u-i,up=step(abs(f-.5),v*.5);
 vec2 m=up>.5?vec2(i+.5,.66667):vec2(f<.5?i:i+1.,.33333);
 m=vec2(m.x*7.+mod(j,2.)*3.5-38.,(j+m.y)*R-15.);
 vec2 q=p-m;q.y*=up*2.-1.;
 return vec3(m,max(q.y,.8660254*abs(q.x)-.5*q.y)/2.0207259);
}
float scarletOpen(float t){return 13.*smoothstep(.07,.16,t)+150.*pow(sat((t-.16)/.175),2.2);}
vec4 scarletCut(vec2 uv,float t,vec2 p,float k){
 vec2 heart=vec2(60.,75.),along=vec2(.5,-.8660254),out1=vec2(.8660254,.5);
 float w=scarletOpen(t),grab=smoothstep(0.,.05,t)*(1.-smoothstep(.22,.32,t)),s=dot(p-heart,out1),l=dot(p-heart,along);
 // the fog appears triangle by triangle where the tear has passed
 vec3 cell=scarletCell(p);float at=w-abs(dot(cell.xy-heart,out1))+(hash(cell.xy)-.5)*9.;
 float grown=smoothstep(0.,8.,at);
 vec4 o=scarletLayer(liveMap,uv,t)*(grown>.995?1.:smoothstep(grown*1.02+.02,grown*1.02-.04,cell.z)*step(.01,grown));
 // the two halves of the old logo, held by will, shaking, broken up on their way out
 vec2 shake=grab*.45*vec2(sin(t*830.),cos(t*710.));
 for(int i=0;i<2;i++){
  float e=float(i)*2.-1.;vec2 q=p-e*(out1*w+along*w*.35)-shake*(1.+float(i));
  float a=e*.0022*w;q=heart+vec2(cos(a)*(q.x-heart.x)+sin(a)*(q.y-heart.y),cos(a)*(q.y-heart.y)-sin(a)*(q.x-heart.x));
  vec3 h=scarletCell(q);vec2 seat=w>.05?h.xy:q;
  float mine=step(0.,e*dot(seat-heart,out1)),z=1.-smoothstep(0.,1.,(w-12.)/44.+(hash(h.xy+9.)-.62)*1.1)*smoothstep(0.,5.,w);   // unbroken until the tear is there
  vec2 g=(h.xy+(q-h.xy)/max(.05,z)+vec2(36.,11.))/192.;
  float whole=step(.995,z),in1=whole>.5?1.:smoothstep(z,z-.08,h.z)*step(.03,z);
  vec2 r=whole>.5?(q+vec2(36.,11.))/192.:g,b=step(vec2(0.),r)*step(r,vec2(1.));
  float ok=mine*in1*b.x*b.y;vec4 old=textureLod(prevMap,r,0.)*ok;
  float aura=textureLod(prevMap,r,log2(float(textureSize(prevMap,0).x)/192.*3.4)).a*mine*b.x*b.y*max(in1,.35);
  old=energy(old,vec3(.50,.24,1.),grab*(aura*(1.-old.a)*1.25+.25*old.a)+(1.-whole)*.55*smoothstep(z-.30,z,h.z)*in1*old.a);
  o=old+o*(1.-old.a);
 }
 // the red line that does it: it shoots through, then its two lips glow
 float len=smoothstep(4.,-4.,l+118.-236.*sat((t-.03)/.035)),lips=(1.-smoothstep(.19,.30,t))*step(.03,t);
 float red=len*lips*(smoothstep(1.5,.7,abs(abs(s)-w))+.35*exp(-abs(abs(s)-w)*.55));
 o=energy(o,vec3(1.,.16,.09),red);
 return o;
}
`
