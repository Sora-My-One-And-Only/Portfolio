// One chain runs through the rabbit's head. The end that is hauled in locks into a great
// sword, the end that is let out becomes a whip: those are the two long ears.
export const notes={
 idea:'One chain runs through the head. The end that is hauled in locks into a great sword, the end that is let out is a whip: two long ears, one weapon. Dust takes the old mark away, lightning finds the ear, the whip strikes the horizon, and verdigris grows down over the copper.',
 research:'The art director describes the weapon of the cover monster as a sword that works as one great blade or as a whip. The land turns from a dry season through a storm into plenty. The title sets pale carved capitals over gold ones that are mirrored under a thin line. Letters, links and head are drawn for this mark; the official emblem is not used.',
 sources:['https://www.famitsu.com/article/202503/33795','https://www.famitsu.com/article/202412/26011','https://www.playstation.com/en-us/games/monster-hunter-wilds/','https://store.steampowered.com/app/2246340/']
}
export const overlap=.36
export const legibleAt=.63
export const fit=.94

const {sin,cos,PI,hypot,atan2,min,max,pow,exp}=Math
const lerp=(a,b,k)=>a+(b-a)*k
const clamp=v=>v<0?0:v>1?1:v
const smooth=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
// A blow that rings out, a light that comes fast and leaves slowly, an arrival that overshoots.
const ringing=(t,a,rate,fall)=>t<a?0:sin((t-a)*rate)*exp((a-t)*fall)
const flare=(t,a,up,down)=>t<a-up?0:t<a?(t-a+up)/up:exp((a-t)/down)
const pop=k=>k<=0?0:k>=1?1:1+2.3*pow(k-1,3)+1.3*pow(k-1,2)
const bone='#f7f4ec',taupe='#a08c76',gold='#f3c964',ember='#c4620c',light='#f4ffae'

// ---- the beats
const STRIKE=.376,LAND=.52

// The patina runs from the upper left to the lower right.
const ramp=[[0,0x98,0xc4,0x98],[.28,0x8f,0xb2,0x78],[.46,0xa8,0x9c,0x48],[.62,0xc8,0x90,0x22],[.8,0xec,0x9a,0x10],[1,0xca,0x6a,0x0c]]
const hex=v=>Math.round(max(0,min(255,v))).toString(16).padStart(2,'0')
function tint(x,y,k=1,rich=false){
 const g=clamp((x*.42+y*.86-150)/960)
 let i=1
 while(i<ramp.length-1&&g>ramp[i][0])i++
 const a=ramp[i-1],b=ramp[i],q=clamp((g-a[0])/(b[0]-a[0]))
 const v=[1,2,3].map(n=>lerp(a[n],b[n],q)*k)
 const m=max(...v),span=m-min(...v)
 if(rich&&span<66)for(let n=0;n<3;n++)v[n]=m-(m-v[n])*66/max(1,span)
 return '#'+v.map(hex).join('')
}

// ---- the chain
const N=9
// It swings towards the viewer: the links grow on the way down.
const size=i=>{const u=i/N;return .68+.48*pow(sin(PI*.5*min(1,u*1.35)),1.25)-.08*max(0,u-.72)/.28}
const STEP=Array.from({length:N},(_,i)=>112*size(i))
// A curve in cubic pieces, cut into links: the angle of every link.
function hang(curve,scale=1){
 const pts=[];let [x,y]=curve,run=0
 pts.push([x,y,0])
 for(let i=2;i<curve.length;i+=6){
  const [a,b,e,f,X,Y]=curve.slice(i,i+6)
  let lx=x,ly=y
  for(let j=1;j<=60;j++){
   const k=j/60,q=1-k
   const nx=q*q*q*x+3*q*q*k*a+3*q*k*k*e+k*k*k*X,ny=q*q*q*y+3*q*q*k*b+3*q*k*k*f+k*k*k*Y
   run+=hypot(nx-lx,ny-ly);pts.push([nx,ny,run]);lx=nx;ly=ny
  }
  x=X;y=Y
 }
 const at=d=>{let i=1;while(i<pts.length-1&&pts[i][2]<d)i++;const a=pts[i-1],b=pts[i],q=(d-a[2])/(b[2]-a[2]);return [lerp(a[0],b[0],q),lerp(a[1],b[1],q)]}
 let d=0,last=0
 return STEP.map(h=>{const a=at(d),b=at(d+=h*scale);let v=atan2(b[1]-a[1],b[0]-a[0]);while(v-last>PI)v-=2*PI;while(v-last<-PI)v+=2*PI;return last=v})
}
const joints=(x,y,angle,pitch)=>{const j=[[x,y]];for(let i=0;i<N;i++)j.push([j[i][0]+pitch(i)*cos(angle(i)),j[i][1]+pitch(i)*sin(angle(i))]);return j}
const LEFT=[398,370],RIGHT=[552,366],HORIZON=905
// Right ear: at rest, and thrown out by the storm.
const LOOSE=hang([...RIGHT, 548,246,600,136,712,136, 826,136,862,260,846,410, 832,540,806,660,806,772, 806,850,806,900,806,960])
const BLOWN=hang([...RIGHT, 554,262,588,190,662,190, 730,190,770,236,798,304, 812,340,822,376,838,430],.42)
// Left ear: the blade, and the same links lashing about.
const BLADE=STEP.map((_,i)=>-PI/2-.25+.018*i)
const LASH=hang([...LEFT, 380,300,330,240,266,240, 206,240,178,296,174,372, 171,430,188,470,172,540],.49)
const REST=joints(...RIGHT,i=>LOOSE[i],i=>STEP[i])
const POINT=REST[N][1]+140*size(N)*sin(LOOSE[N-1])

// A plate folded flat into the blade, and the same plate standing open as a thorn.
// back, belly, heel, edge, point, front, throat | end of the ground edge, its curve, its start
const SHUT=[-.6,0, -.7,.4, -.84,.72, -.42,1.02, .1,1, .3,.5, .5,0, .2,.74, -.35,.76, -.84,.5]
const OPEN=[-.42,-.04, -.52,.5, -.24,.86, .36,1.14, 1.02,.86, .52,.5, .42,-.06, .84,.71, .36,.86, -.34,.62]

// First line, cap height 400.
const S='M276-8Q252 52 240 116C224 78 192 54 150 54C104 54 74 78 74 112C74 146 100 164 142 172L176 178C240 190 282 228 282 288C282 358 226 406 146 406C108 406 76 396 48 374Q20 384-4 402Q26 340 42 262C60 312 98 346 146 346C192 346 222 324 222 288C222 254 198 238 158 230L124 224C58 212 14 174 14 112C14 40 70-6 148-6C184-6 214 4 238 24Q260 12 276-8Z'
const O='M138-7C212-7 270 84 270 200C270 316 212 407 138 407C64 407 6 316 6 200C6 84 64-7 138-7ZM122 54C84 54 66 104 70 178C76 276 112 346 154 346C194 346 210 296 206 222C200 124 164 54 122 54Z'
const R='M-22-2H156C232-2 274 40 274 112C274 162 250 206 200 228C232 292 262 372 314 406C262 412 218 404 196 372C172 334 150 284 130 234H86V350Q90 384 126 402H-16Q22 384 26 350V52Q20 16-22-2ZM86 56V176H148C190 176 212 152 212 114C212 78 190 56 148 56Z'
const A='M104-6H190L300 350Q310 386 340 402H198Q236 386 230 354L218 310H106L94 354Q90 386 118 402H-18Q20 386 34 350L134 46Q134 14 104-6ZM120 262H203L161 122Z'
const PUPIL='M138 90Q172 200 138 310Q104 200 138 90Z'
// Broken edges, and the carving that shows where the stone is worn down to dust.
const CHIPS=[
 'M6 98L28 106L20 118L8 126ZM292 258L268 272L278 282L290 298ZM222-14L216 8L230 14L246 6ZM196 186L206 168L222 190ZM150 414L144 392L164 396L172 414Z',
 'M-2 236L18 242L12 256L-2 268ZM280 126L256 136L266 148L280 156ZM176-14L170 12L188 8L194-10ZM92 414L106 386L112 414Z',
 'M14 142L40 150L32 164L14 174ZM98 284L74 296L82 308L98 318ZM286 86L260 98L270 110L286 118ZM166-10L156 12L180 8L184-8Z',
 'M100 172L108 188L92 202L76 200ZM210 112L236 110L240 138ZM274 254L248 272L264 284L286 290ZM60 240L84 256L70 268L52 268Z'
]
const CARVE=[
 'M36 330C64 370 104 384 146 384C204 384 252 352 258 300M84 344C108 362 140 368 168 362M196 350L212 372M120 366L114 392M232 322L254 336M70 366L52 376M150 352V386',
 'M24 262C36 330 82 386 138 386C194 386 240 330 252 262M102 352A40 40 0 0 0 174 352M138 392V366M40 300L60 288M236 300L216 288M70 340L86 326M206 340L190 326',
 'M36 262L76 280L36 300L76 320L36 340L76 360L36 380M150 262L182 268L172 298L206 304L198 336L232 342L228 374L262 380M46 250H78',
 'M40 392L74 376L48 360L84 344L60 328L92 312M286 392L252 376L282 360L244 344L272 328L236 312M118 300H204M126 286H198'
]
// Second line, cap height 100. The T is planted through the horizon like a blade.
const SMALL=[
 ['M57 0L58 30Q51 7 33 7C21 7 14 13 14 22C14 32 24 36 37 42C55 50 65 57 65 74C65 92 51 102 32 102C20 102 10 99 3 94L1 66Q10 94 33 94C44 94 50 88 50 79C50 69 40 64 28 58C11 50 0 43 0 26C0 9 15-2 34-2C43-2 50 0 57 0Z',0],
 ['M-1-4Q8 1 18 1H68Q78 1 87-4L89 28Q82 11 67 10H53L52 98L43 124L34 98L33 10H19Q4 11-3 28Z',128],
 ['M-4 0H32Q22 4 21 13V62C21 82 30 92 47 92C65 92 73 82 73 64V13Q73 4 62 0H94Q84 4 83 13V64C83 90 67 103 44 103C18 103 3 90 3 64V13Q3 4-4 0Z',281],
 ['M-4 0H44C80 0 102 18 102 50C102 82 80 100 44 100H-4Q7 96 8 87V13Q7 4-4 0ZM27 9V91H43C68 91 82 76 82 50C82 24 68 9 43 9Z',442],
 ['M0 0H46Q33 4 32.5 13V87Q33 96 46 100H0Q13 96 13.5 87V13Q13 4 0 0Z',610],
 ['M52-3C84-3 104 19 104 50C104 81 84 103 52 103C20 103 0 81 0 50C0 19 20-3 52-3ZM50 6C30 6 20 24 20 48C20 76 34 94 55 94C74 94 84 76 84 52C84 24 70 6 50 6Z',722]
]

export const rest=.7
export function paint({c,at,fade,cut,clip,fill,stroke,seg,oval},t,now=t){
 const unit=c.canvas.width/1000
 c.setTransform(unit,0,0,unit,0,0)
 c.lineJoin='round'
 // Gradients have to follow the pigments of the plain day drawing by themselves.
 fill('M0 0','#ffffff')
 const day=c.fillStyle!=='#ffffff'
 // Under the storm everything is a dark shape. The light comes back behind the lightning.
 const dim=lerp(.42,1,smooth(t,.4,.54))
 const tone=(x,y,k=1)=>tint(x,y,k*dim,day)
 const rgba=(h,a,k=1)=>{
  let [r,g,b]=h.slice(1).match(/../g).map(v=>parseInt(v,16)*k)
  if(day){const lo=min(r,g,b),q=max(r,g,b)-lo<70?.26:.72;r*=q;g*=q*.94;b*=q*.88}
  return `rgba(${r|0},${g|0},${b|0},${a})`
 }
 const wash=(x,y,X,Y,...stops)=>{const g=c.createLinearGradient(x,y,X,Y);for(const [o,h,a=1,k=1] of stops)g.addColorStop(o,rgba(h,a,k));return g}
 const pour=(d,g)=>{c.fillStyle=g;c.fill(typeof d==='string'?new Path2D(d):d,'evenodd')}

 // One link: a long ring with a plate on each flank. o 0 = locked, 1 = loose.
 function plates(x,y,a,z,o,bend,lean,slim,glow){
  const ca=cos(a),sa=sin(a),both=new Path2D(),bodies=[],edges=[],marks=new Path2D(),seams=new Path2D(),dots=[]
  for(const d of [-1,1]){
   const tight=1-max(0,d*bend)*.8,wide=(1-d*lean)*slim
   const f=.36*tight*o,cf=cos(f),sf=sin(f),L=lerp(66,92*lerp(.74,1,tight),o)*z,W=lerp(50*wide,50*lerp(.72,1,tight),o)*z,off=18*o*z
   const put=(u,v)=>{u*=L;v*=W;const p=u*cf-v*sf,q=(off+u*sf+v*cf)*d;return [x+p*ca-q*sa,y+p*sa+q*ca]}
   const P=[];for(let i=0;i<20;i+=2)P.push(put(lerp(SHUT[i],OPEN[i],o),lerp(SHUT[i+1],OPEN[i+1],o)))
   const [A,c1,B,c2,C,c3,D,E,G,F]=P
   const body=new Path2D(),edge=new Path2D()
   body.moveTo(...A);body.quadraticCurveTo(...c1,...B);body.quadraticCurveTo(...c2,...C);body.quadraticCurveTo(...c3,...D);body.closePath()
   edge.moveTo(...B);edge.quadraticCurveTo(...c2,...C);edge.lineTo(...E);edge.quadraticCurveTo(...G,...F);edge.closePath()
   both.addPath(body);bodies.push([body,d]);edges.push([edge,d])
   if(o>.5){marks.moveTo(...put(-.12,.34));marks.quadraticCurveTo(...put(.2,.6),...put(.5,.62));dots.push([...put(.52,.62),4.6]);marks.moveTo(...put(.09,.5));marks.lineTo(...put(.3,.3));dots.push([...put(.31,.29),3])}
   else{seams.moveTo(...D);seams.quadraticCurveTo(...c3,...C)}
  }
  cut(()=>stroke(both,bone,lerp(7,12,o)))
  for(const [q,d] of bodies)fill(q,tone(x,y,d<0?.8:.62))
  for(const [q,d] of edges)fill(q,tone(x,y,d<0?1.16:.94))
  if(o>.5)cut(()=>{stroke(marks,bone,3);for(const [u,v,r] of dots)oval(u,v,r*z,r*z)})
  fade(glow,()=>{stroke(o>.5?marks:seams,light,4);for(const [u,v,r] of dots)oval(u,v,r*z,r*z,light)})
 }
 function ring(x,y,a,z,o){
  const A=74*z,B=lerp(10,35,o)*z,h=20*z,ca=cos(a),sa=sin(a)
  const band=new Path2D(),inlay=new Path2D(),put=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca]
  const loop=(p,A,B)=>{p.moveTo(...put(-A,0));p.bezierCurveTo(...put(-A,-B*1.25),...put(-A*.2,-B*1.1),...put(A*.12,-B));p.bezierCurveTo(...put(A*.6,-B*.86),...put(A*.94,-B*.5),...put(A,0))
   p.bezierCurveTo(...put(A*.94,B*.5),...put(A*.6,B*.86),...put(A*.12,B));p.bezierCurveTo(...put(-A*.2,B*1.1),...put(-A,B*1.25),...put(-A,0));p.closePath()}
  loop(band,A,B);const outline=new Path2D(band);loop(band,A-h,max(1,B-h*.92));loop(inlay,A-h*.5,max(1,B-h*.46))
  for(const d of [-1,1])for(const u of [-.42,-.3,.3]){inlay.moveTo(...put(u*A,d*(B-h*.4)*(1-u*u*.5)));inlay.lineTo(...put(u*A,d*B*1.05))}
  return {outline,band,inlay,col:tone(x,y,1.1)}
 }
 function link(r,glow){cut(()=>stroke(r.band,bone,9));fill(r.band,r.col);cut(()=>stroke(r.inlay,bone,2.6));fade(glow,()=>stroke(r.inlay,light,4.4))}
 // The point of the blade.
 function point(j,o,lean){
  const [x,y]=j[N],a=atan2(y-j[N-1][1],x-j[N-1][0]),z=size(N),L=lerp(104,140,o)*z,ca=cos(a),sa=sin(a),put=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca]
  const half=(d,k)=>{const w=lerp(40*(1-d*lean),46,o)*z*k,p=new Path2D();p.moveTo(...put(-34*z,0));p.lineTo(...put(-50*z,d*w*.92));p.quadraticCurveTo(...put(lerp(10,20,o)*z,d*w*1.16),...put(L,0));p.closePath();return p}
  const halves=[half(-1,1),half(1,1)]
  return {halves,draw(){
   cut(()=>halves.forEach(p=>stroke(p,bone,12)))
   for(const d of [-1,1]){fill(half(d,1),tone(x,y,d<0?1.16:.94));fill(half(d,.62),tone(x,y,d<0?.8:.62))}
   const p=new Path2D(),m=lerp(14,-6,o)*z
   p.moveTo(...put(m,0));p.lineTo(...put(m+54*z,0))
   for(let i=0;i<3;i++){const u=m+i*13*z,w=(15-i*3.4)*z;p.moveTo(...put(u-w*.62,-w));p.lineTo(...put(u,0));p.lineTo(...put(u-w*.62,w))}
   cut(()=>{stroke(p,bone,3);oval(...put(m+58*z,0),4.6*z,4.6*z)})
  }}
 }
 function ear(j,open,lean,glow){
  const way=i=>{const a=j[max(0,i-1)],b=j[min(N,i+1)];return atan2(b[1]-a[1],b[0]-a[0])}
  const bend=i=>{if(!i)return 0;const a=atan2(j[i][1]-j[i-1][1],j[i][0]-j[i-1][0]),b=atan2(j[i+1][1]-j[i][1],j[i+1][0]-j[i][0]);return atan2(sin(b-a),cos(b-a))}
  const tip=point(j,open(N),lean)
  tip.draw()
  for(let i=N-1;i>=0;i--)if(i||open(0)<.5)plates(...j[i],way(i),size(i),open(i),bend(i),lean,lerp(1.22,.8,i/N),glow(i))
  const r=[]
  for(let i=0;i<N;i++)if(open(i)>.02)r[i]=ring(...j[i],way(i),size(i),open(i))
  const solid=i=>clamp(open(i)*2.4-.25)
  r.forEach((q,i)=>fade(solid(i),()=>cut(()=>{fill(q.outline);stroke(q.outline,bone,9)})))
  r.forEach((q,i)=>fade(solid(i),()=>{
   link(q,glow(i))
   // The link before passes over on one side, so the rings really hold each other.
   const b=r[i-1];if(!b)return
   const a=way(i),mx=(j[i][0]+j[i-1][0])/2,my=(j[i][1]+j[i-1][1])/2,ca=cos(a),sa=sin(a),p=new Path2D(),e=56*size(i)
   p.moveTo(mx-e*ca,my-e*sa);p.lineTo(mx+e*ca,my+e*sa);p.lineTo(mx+e*ca+e*sa,my+e*sa-e*ca);p.lineTo(mx-e*ca+e*sa,my-e*sa-e*ca);p.closePath()
   clip(p,()=>link(b,glow(i-1)))
  }))
  return tip
 }

 // ---- poses
 const storm=1-smooth(t,.37,.5)
 // While it rests, the chain is hauled one notch through the head and let go again, every five seconds.
 const T=now<rest?now:rest+(now-rest)%2.05,bye=smooth(t,.79,.87)*(1-smooth(t,.93,.995))
 const drop=1-smooth(T,.812,.842),haul=i=>max(smooth(T,.715+.007*i,.745+.007*i)*drop,.8*bye),hauled=haul(N)
 const nod=.075*storm*sin(26*t+.6)+.05*storm+.09*ringing(t,STRIKE,48,20)-.05*ringing(t,LAND,44,20)
 const hx=462+12*storm,hy=448-16*ringing(t,STRIKE,60,24)+15*ringing(t,LAND,50,20)+9*ringing(T,.842,50,22)+3.4*sin(6*now)
 const root=([x,y])=>{const X=x-462,Y=y-448;return [hx+X*cos(nod)-Y*sin(nod),hy+X*sin(nod)+Y*cos(nod)]}

 const sway=smooth(t,LAND,.6)
 const lock=i=>pop((t-STRIKE-.012-.0105*i)/.046),shut=i=>clamp((t-STRIKE-.012-.0105*i)/.036)
 const quiver=.035*ringing(t,.505,78,24)+.02*ringing(T,.842,70,22)
 const blade=joints(...root(LEFT),
  i=>lerp(LASH[i]+.2*sin(34*t-.85*i)*(.3+i/N),BLADE[i]+quiver*i/N+.05*nod+.016*sway*sin(6*now+.8-.25*i),lock(i)),
  i=>size(i)*lerp(70+8*sin(40*t-i),25+2.6*haul(i),lock(i)))

 const pay=i=>smooth(t,.392+.0085*i,.446+.0082*i),fall=i=>smooth(t,.374+.0078*i,.437+.0076*i)
 const whip=joints(...root(RIGHT),
  i=>lerp(BLOWN[i]+.26*sin(30*t-.9*i)*(.25+i/N),LOOSE[i],fall(i))+.16*ringing(t,LAND-.004,40,15)*sin(PI*(i+1)/N*2)+.06*sway*sin(7*now-.62*i),
  i=>STEP[i]*lerp(.43,1,pay(i))*(1-.105*haul(i)))
 {// Once it has struck, the tip stays in the horizon.
  const k=smooth(t,LAND-.04,LAND),ex=(REST[N][0]-whip[N][0])*k,ey=(REST[N][1]-whip[N][1])*k*(1-hauled)
  whip.forEach((q,i)=>{const w=pow(i/N,1.5);q[0]+=ex*w;q[1]+=ey*w})
 }

 const tip=ear(whip,i=>lerp(.5,1,pay(min(N-1,i))),0,i=>max(flare(t,.432+.0095*i,.014,.034),.7*flare(T,.85+.0085*(N-1-i),.012,.026)))
 ear(blade,i=>1-shut(min(N-1,i))+.1*haul(i)*(t>.6),.14,i=>flare(t,STRIKE+.05+.0105*i,.012,.026)*(t>STRIKE))

 // The drawn-in chain lies in a slit of the blade, where the inner ear is. The lightning made it.
 const [bx,by]=root(LEFT),bl=BLADE[4]+.05*nod+quiver*.5
 at(bx+20*cos(bl),by+20*sin(bl),bl,()=>{
  const L=(hypot(blade[N][0]-blade[1][0],blade[N][1]-blade[1][1])+22)*smooth(t,STRIKE+.02,.505)
  if(L<30)return
  const slit=`M0 0Q${L*.4}-26 ${L} 0Q${L*.4} 26 0 0Z`,hot=flare(t,.47,.1,.045)
  cut(()=>fill(slit))
  clip(slit,()=>{for(let i=0;i<7;i++){const w=9.5*sin(PI*(.14+i*.115));at(24+i*L*.125,0,0,()=>oval(0,0,24,w,tone(bx,by-i*26,1.2),5))}})
  fade(hot,()=>fill(slit,light))
 })
 {// The lightning itself: one bolt, down the line the blade is about to take.
  const k=t<STRIKE?flare(t,STRIKE,.012,1):exp(-max(0,t-STRIKE-.014)/.016)
  if(t>STRIKE-.012&&k>.02)at(400,352,-PI/2-.17,()=>{
   const P=[[-20,4],[36,-14],[60,10],[116,-13],[140,13],[194,-10],[220,12],[262,-7],[318,2]]
   const run=w=>P.map(([x,y],i)=>[x,y+w*(1-i/8.4)]).concat(P.map(([x,y],i)=>[x,y-w*(1-i/8.4)]).reverse()).map((q,i)=>(i?'L':'M')+q.map(v=>v.toFixed(1))).join('')+'Z'
   for(const [w,a] of [[46,.06],[33,.09],[22,.14],[13,.26]])fade(k*a,()=>fill(run(w),light))
   fade(k,()=>{
    fill('M108-18L146-52L170-46L212-92L174-34L149-39L124-6ZM186-14L220 34L246 27L300 70L241 40L216 47L180-2ZM52 14L78 48L108 45L74 57L44 16Z',light)
    fill(run(8),light);fill(run(4.4),'#fffdf0')
   })
  })
 }

 // The head: three plates locked together. Their seam is the split lip of a rabbit.
 const heat=flare(t,.43,.03,.04)
 at(hx,hy,nod,()=>{
  const T=(x,y,k)=>tone(462+x,448+y,k)
  const skull='M0-120C50-120 92-98 108-56C116-34 118-14 124 6C132 34 126 66 104 88C82 110 44 122 0 122C-44 122-82 110-104 88C-126 66-132 34-124 6C-118-14-116-34-108-56C-92-98-50-120 0-120Z'
  const inner='M0-109C44-109 82-88 96-51C103-32 105-14 109 5C115 30 109 55 91 73C71 94 40 105 0 105C-40 105-71 94-91 73C-109 55-115 30-109 5C-105-14-103-32-96-51C-82-88-44-109 0-109Z'
  cut(()=>{fill(skull);stroke(skull,bone,26)})
  const half={[-1]:'M-150-150H0V150H-150Z',1:'M0-150H150V150H0Z'}
  clip(half[-1],()=>fill(skull,T(-90,-20,1.2)));clip(half[1],()=>fill(skull,T(90,10,1)))
  clip(inner,()=>{
   fill(half[-1],T(-40,-40,.98));fill(half[1],T(40,-30,.8))
   fill('M-150 14Q-62 84 0 44V150H-150Z',T(-50,80,.9));fill('M150 14Q62 84 0 44V150H150Z',T(50,80,.74))
  })
  const seam='M-127 20Q-62 84 0 44Q62 84 127 20M0 44V124',war=[0,1,2].map(i=>`M${-26+i*6}${-78+i*15}L0${-94+i*15}L${26-i*6}${-78+i*15}`).join('')
  cut(()=>{
   stroke(seam,bone,6);fill('M0 28L15 44L0 62L-15 44Z')
   // war paint: the plates of the ear, once more
   stroke(war,bone,4.4)
   for(const d of [-1,1])for(let i=0;i<3;i++)oval(d*(32+i*19),84-i*i*2.2-i*2,5.8-i*1.1,5.8-i*1.1)
  })
  fade(heat,()=>{stroke(seam,light,5);stroke(war,light,4.4);fill('M0 28L15 44L0 62L-15 44Z',light)})
  for(const q of [-1,1])at(q*51,-8,0,()=>{
   cut(()=>oval(0,0,41,41))
   oval(0,0,33.5,33.5,T(q*50,0,1.22),4.4)
   fade(heat,()=>oval(0,0,33.5,33.5,light,4.4))
   for(const d of [-1,1])at(0,0,d*PI/4,()=>fill('M0-29Q12 0 0 29Q-12 0 0-29Z',tintBone(dim+heat)))
  })
  // The lip is closed with two staples.
  for(const y of [78,97]){cut(()=>seg(-13,y,13,y,bone,11));seg(-12,y,12,y,tintBone(dim),5)}
 })
 // Bow: two folded plates of the chain around a knot.
 at(hx-nod*146,hy+146,nod*.6,()=>{
  for(const d of [-1,1])at(0,0,d*(.22*storm*sin(38*t+d)+.1*ringing(t,LAND,46,18)),()=>{
   const wing='M12-9C32-26 70-40 118-40Q98-18 94-2Q98 14 110 30C68 30 34 22 12 9Z'
   cut(()=>{fill(wing);stroke(wing,bone,12)})
   fill(wing,tone(462+d*50,612,d<0?.76:.62))
   fill('M12-9C32-26 70-40 118-40Q98-18 94-2Q50 2 12 0Z',tone(462+d*50,590,d<0?.98:.82))
   fill('M118-40Q98-18 94-2Q98 14 110 30Q98 30 88 29Q78 12 78-1Q78-18 92-38Q104-40 118-40Z',tone(462+d*70,590,d<0?1.2:1.02))
  },d,1)
  cut(()=>oval(0,0,27,27));oval(0,0,15,15,tone(462,600,1.16),9.4)
  fade(heat,()=>oval(0,0,15,15,light,5))
 })

 // ---- first line: carved and pale, turning to dust at the feet. The wind lays it bare.
 const k=.4,y0=640,blow=smooth(t,.372,.488)
 if(blow>0){
  const edge=Array.from({length:12},(_,j)=>lerp(-10,800,blow)+44*sin(j*2.3+.4)+26*sin(j*5.1+1))
  const bare=new Path2D();bare.moveTo(-60,624)
  edge.forEach((x,j)=>{const y=626+j*16;bare.lineTo(x-64,y);bare.quadraticCurveTo(x-10,y+4,x+44,y+8);bare.quadraticCurveTo(x-10,y+12,x-64,y+16)})
  bare.lineTo(-60,820);bare.closePath()
  const stone=wash(0,0,0,400,[0,bone,1,dim],[.46,bone,1,dim],[1,taupe,1,dim]),carve=wash(0,250,0,350,[0,'#e6d9c4',0,dim],[1,'#e6d9c4',.95,dim])
  const write=()=>[[S,85.6],[O,233.6],[R,388.8],[A,547]].forEach(([d,x],n)=>at(x,y0,0,()=>{
   pour(d,stone);if(d===O)pour(PUPIL,stone)
   clip(d,()=>{c.strokeStyle=carve;c.lineWidth=5.5;c.stroke(new Path2D(CARVE[n]))})
   cut(()=>fill(CHIPS[n]))
  },k))
  if(blow<1)clip(bare,write)
  else write()
 }

 // ---- second line. The tip strikes the horizon, the blow runs along it and wakes the letters.
 const run=clamp((t-LAND)/.068),ran=run*(2-run),X=lerp(806,40,ran),Y=lerp(806,940,smooth(t,LAND,.55))
 if(t<LAND)return
 const h=.72,base=824
 const line=wash(40,0,940,0,[0,gold,0],[.12,gold,.9],[.5,'#ffe39a',1],[.86,gold,1],[1,gold,0])
 const rule=()=>{c.strokeStyle=line;c.lineWidth=3.6;c.beginPath();c.moveTo(X,HORIZON);c.lineTo(Y,HORIZON);c.stroke()}
 // Ripples in threes, open towards the light. They lie behind the letters.
 const arcs=(x,y,rs,from,a,k)=>{
  if(k<=0)return
  const g=c.createConicGradient(from+.5*(1-k)+.16*sin(5*now),x,y)
  g.addColorStop(0,rgba(gold,0));g.addColorStop(.3,rgba(gold,a));g.addColorStop(.55,rgba(gold,a));g.addColorStop(.85,rgba(gold,0));g.addColorStop(1,rgba(gold,0))
  c.strokeStyle=g
  rs.forEach((r,i)=>{c.lineWidth=i===rs.length-1?3.4:2.2;c.beginPath();c.arc(x,y,max(1,r*pop(k*1.3-.15*i)*(1+.035*sin(7*now-i))),0,2*PI);c.stroke()})
 }
 arcs(806,HORIZON,[38,47,60],-.5,.95,clamp((t-LAND)/.07))
 arcs(866,HORIZON-10,[30,39],1.6,.6,clamp((t-LAND-.03)/.07))
 arcs(118,HORIZON-20,[54,64,77],1.05,.95,clamp((t-.565)/.07))
 // The haul lets go: one more ring opens where the tip comes down.
 {const k=clamp((T-.842)/.1);if(k>0)fade((1-k)*.9,()=>oval(806,HORIZON,30+44*k,30+44*k,gold,3))}
 rule()
 const set=[88,180,289,407,527,606].map((x,i)=>[SMALL[i][0],x,LAND+.068*(1-Math.sqrt(1-(776-x)/766))])
 for(const [d,x,on] of set){
  const e=pop((t-on)/.044);if(e<=0)continue
  const m=d===SMALL[1][0]?base+123*h:HORIZON,Y=HORIZON-(HORIZON-base)*e
  at(x,Y,0,()=>cut(()=>{stroke(d,bone,18);fill(d)}),h,h*e)
  const low=v=>(2*m-base-v)/h
  at(x,m+(m-base)*e,0,()=>{cut(()=>stroke(d,bone,10));pour(d,wash(0,low(HORIZON+4),0,low(HORIZON+56),[0,ember,.9],[.4,'#b05c14',.6],[1,'#a0621c',0]))},h,-h*e)
 }
 rule()
 for(const [d,x,on] of set){
  const e=pop((t-on)/.044);if(e<=0)continue
  at(x,HORIZON-(HORIZON-base)*e,0,()=>{
   if(d===SMALL[1][0])cut(()=>stroke('M51 96L43 124L35 96',bone,10))
   pour(d,wash(0,0,0,100,[0,'#f8d56c'],[.5,'#e6a62f'],[1,ember]))
   fade(flare(t,on+.02,.02,.03),()=>fill(d,light))
  },h,h*e)
 }
 if(ran<1)fade(1-ran*ran,()=>fill(`M${X-16} ${HORIZON}Q${X+10} ${HORIZON-9} ${X+150} ${HORIZON}Q${X+10} ${HORIZON+9} ${X-16} ${HORIZON}Z`,light))
 // The whip ends in the horizon and meets itself there.
 at(0,2*POINT,0,()=>tip.halves.forEach((p,i)=>{cut(()=>stroke(p,bone,10));fade(smooth(t,LAND,.56),()=>pour(p,wash(0,2*POINT-HORIZON-4,0,2*POINT-HORIZON-58,[0,ember,i?.7:.9],[1,'#a0621c',0])))}),1,-1)
 point(whip,1,0).draw()
 fade(.72*flare(t,LAND,.01,.03),()=>tip.halves.forEach(p=>fill(p,light)))
}
function tintBone(k){k=min(1,k);return '#'+hex(247*k)+hex(244*k)+hex(236*k)}

// Browsers without WebGL: the same wall, cut from three sheets of paper.
export function enter2d(c,old,live,k,day){
 const w=old.width,u=w/1000,front=-260+1850*k*(.75+.25*k),rows=50,h=w/rows
 const lobe=(y,n)=>105*sin((y-210)/290)+120*Math.abs(sin(y*.0068+n*1.7+k*2))+52*Math.abs(sin(y*.019+n*2.9-k*3))+20*Math.abs(sin(y*.047+n))
 const gust=(y,n)=>Math.abs(sin(y*.083+n*2.1)+.6*sin(y*.031-n))*150
 for(let j=0;j<rows;j++){
  const y=j*1000/rows,x=max(0,min(1000,front+lobe(y,1)-60))*u,drag=70*min(1,k*8)*(.4+.6*Math.abs(sin(j*2.7)))*u
  if(x>0)c.drawImage(live,0,j*h,x,h,0,j*h,x,h)
  if(x<w)c.drawImage(old,x-drag,j*h,min(w-x,200*u),h+.5,x,j*h,min(w-x,200*u),h+.5)
  if(x+200*u<w)c.drawImage(old,x+200*u,j*h,w-x-200*u,h+.5,x+200*u,j*h,w-x-200*u,h+.5)
 }
 const tones=day?['#8c6b3d','#ad874a','#cca35c','#e8c98a']:['#2b2213','#6b5226','#a87d38','#dbb56b']
 // Its own outline on every side: lobes in front and on top, ribbons where it comes and goes.
 tones.forEach((tone,n)=>{
  const here=max(0,min(1,(front-n*78+200)/260))*(1-max(0,min(1,(front-n*78-1100)/260)))
  if(here<=0)return
  const keep=(x,y,g)=>[max(16+1.3*g*here,min(984-1.1*g*here,x))*u,y*u]
  const p=new Path2D(),odd=y=>((y/9)|0)&1,lead=y=>front-n*78+lobe(y,n)
  const back=y=>lead(y)-(n?290:170)-gust(y,n)*1.1-(odd(y)?gust(y+400,n)*.8:0)
  const rim=x=>22+40*Math.abs(sin(x*.011+k*9+n))+16*Math.abs(sin(x*.029-n))+min(1,((x-500)/500)**2)*60
  for(let y=70;y<=930;y+=9)p[y===70?'moveTo':'lineTo'](...keep(lead(y),y,odd(y)?gust(y,n)*.5:0))
  for(let x=lead(930);x>back(930);x-=14)p.lineTo(...keep(x,990-rim(x),0))
  for(let y=930;y>=70;y-=9)p.lineTo(...keep(back(y),y,odd(y)?gust(y,n):0))
  for(let x=back(70);x<lead(70);x+=14)p.lineTo(...keep(x,10+rim(x),0))
  p.closePath();c.fillStyle=tone;c.fill(p)
 })
}

export const shader=`
const vec2 wildsSun=vec2(-.56,-.83);
// Bronze below, verdigris above: the same path the drawing follows.
vec3 wildsBronze(float g){
 vec3 c=mix(vec3(.62,.58,.32),vec3(.71,.59,.24),smoothstep(.05,.34,g));
 c=mix(c,vec3(.84,.60,.13),smoothstep(.36,.62,g));
 c=mix(c,vec3(.97,.63,.07),smoothstep(.6,.78,g));
 return mix(c,vec3(.85,.44,.05),smoothstep(.82,1.,g));
}
// Slow, tall tongues: the green runs down from the high places.
float wildsRun(vec2 q){
 float w=noise(q*vec2(.012,.007)+3.1);
 q.x+=13.*sin(q.y*.031+q.x*.012)+6.*sin(q.y*.083+8.4*w);
 return .64*noise(vec2(q.x*.036+1.9*w,q.y*.0092+9.))+.36*noise(vec2(q.x*.082+2.6*w,q.y*.021+4.));
}
vec4 wildsOver(vec4 a,vec4 b){return a+b*(1.-a.a);}

// ---- the wall of dust
// Round lobes with sharp valleys between them.
float wildsPuff(vec2 p){return abs(2.*noise(p)-1.);}
float wildsFront(float t){return -390.+5000.*t*(.8+.62*t+.9*t*t);}
float wildsEdge(float y,float t,float i){
 float s=t*5.+i*7.3;
 return wildsFront(t)-i*78.+105.*sin((y-210.)/290.)+160.*wildsPuff(vec2(y*.0041+i*2.3+1.4,s*.35))+78.*wildsPuff(vec2(y*.0118+i*3.7+.4,s*.7))+24.*wildsPuff(vec2(y*.027+i*5.1,s));
}
// Long ribbons in the wind: thick at the root, thin at the end.
float wildsRibbon(vec2 q,float t,float i){
 float y=q.y+16.*sin(q.x*.006+i*2.+3.*t);
 return .6*noise(vec2((q.x-2600.*t)*.0032+i*7.,y*.034+i*13.))+.4*noise(vec2((q.x-3300.*t)*.0078+i*3.,y*.088+i*5.));
}
vec4 wildsDust(vec2 q,float t){
 vec4 sum=vec4(0.);
 // It has its own outline on every side: lobes above and below, ribbons where it comes and goes.
 float bow=70.*sq((q.x-500.)/500.),slide=q.x-1900.*t;
 float ragged=max(1.-smoothstep(12.,250.,q.x-70.*noise(vec2(q.y*.02,2.))),smoothstep(770.,986.,q.x+60.*noise(vec2(q.y*.017,5.))));
 for(int n=0;n<4;n++){
  float i=float(n),depth=wildsEdge(q.y,t,i)-q.x;
  float wake=depth-(n==0?150.:n==1?260.:n==2?150.:10.);
  float tear=max(sat(wake/(n==0?240.:n==1?400.:480.)),ragged);
  float ribbon=(wildsRibbon(q,t,i)-mix(-.1,1.02,pow(tear,.62)))*30.;
  float room=min(q.y-24.,976.-q.y)-bow-64.*wildsPuff(vec2(slide*.0062+i*.8,step(500.,q.y)*7.+1.))-22.*wildsPuff(vec2(slide*.019,step(500.,q.y)*5.+i));
  float f=min(min(depth,ribbon),room-40.*tear);
  float a=smoothstep(-1.3,1.3,f);
  if(a<.003)continue;
  vec3 base=n==0?vec3(.17,.135,.075):n==1?vec3(.42,.32,.15):n==2?vec3(.66,.49,.22):vec3(.86,.71,.42);
  if(light)base=n==0?vec3(.55,.42,.24):n==1?vec3(.68,.53,.29):n==2?vec3(.80,.64,.36):vec3(.91,.79,.54);
  // Rolling lobes, cut in three clear tones.
  vec2 r=vec2(q.x-wildsFront(t)*.86,q.y)+i*vec2(130.,310.);
  float h=.62*wildsPuff(r*vec2(.0082,.0098)+vec2(0.,t*2.))+.38*wildsPuff(r*vec2(.021,.025)+vec2(3.,-t*3.));
  float roll=mix(.74,1.,smoothstep(.15,.175,h))+.16*smoothstep(.5,.53,h);
  base*=mix(roll,1.,tear);
  base+=vec3(.2,.16,.08)*(1.-smoothstep(4.,17.,depth))*(1.-tear);
  sum=wildsOver(vec4(min(base,1.)*a,a),sum);
 }
 return sum;
}

vec4 wildsBody(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*1000.;
 vec4 s=textureLod(tex,uv,0.);
 // The reflection lies on moving water.
 float under=smoothstep(907.,914.,q.y);
 if(under>0.){
  float stir=2.6+7.*exp(-sq((t-.545)/.05))+5.*exp(-sq((.7+mod(max(now-.7,0.),2.05)-.87)/.035));
  s=textureLod(tex,uv+vec2(stir*under*sin(q.y*.34-24.*now)*(q.y-900.)/60000.,0.),0.);
 }
 vec3 raw=s.rgb/max(s.a,.004);
 float low=min(raw.r,min(raw.g,raw.b));
 vec2 n=slope(tex,uv,.5)*.62+slope(tex,uv,1.5)*.5;
 float day=mix(.42,1.,smoothstep(.4,.54,t)),lit=dot(n,wildsSun)*day;

 // ---- metal of the rabbit
 float g=sat((q.x*.42+q.y*.86-150.)/960.);
 vec3 bronze=wildsBronze(g);
 float v=dot(raw,vec3(.33,.55,.12))/dot(mix(vec3(.60,.76,.58),bronze,smoothstep(.2,.5,g)),vec3(.33,.55,.12));
 // Dry season first: dusty and pale. Then the green comes down, and it never quite stops.
 float grow=smoothstep(.505,.655,t);
 vec3 dry=mix(bronze,vec3(.80,.66,.42),.42*(1.-grow));
 // Ground edges and rubbed rings keep their metal longest.
 float level=1.06-q.y/440.+.1*(1.-q.x/1000.)+1.15*(wildsRun(q)-.5)-.34*smoothstep(.9,1.08,v/day)-1.75*(1.-grow)+.42*(t-.7)+.05*sin((now-.7)*2.4);
 float green=smoothstep(0.,.03,level),crust=green*(1.-smoothstep(.05,.1,level)),burn=(1.-green)*smoothstep(-.09,-.02,level);
 vec3 verd=mix(vec3(.50,.64,.44),vec3(.56,.71,.53),smoothstep(.3,.36,level));
 verd=mix(verd,vec3(.70,.82,.62),crust*.7);
 vec3 metal=mix(dry*(1.-.36*burn),verd,green);
 float fresh=(1.-grow)*smoothstep(.0,.2,grow)*4.*grow;
 metal=mix(metal,vec3(.95,1.,.52),sat(fresh*1.25)*green*(1.-smoothstep(.04,.46,level))*.95);
 metal*=v;
 metal+=vec3(1.,.93,.7)*max(lit,0.)*.17;
 metal*=1.-.4*max(-lit,0.);
 // One stroke of lightning, seen only on what stands near it.
 float bolt=t<.376?smoothstep(.364,.376,t):exp(-max(0.,t-.39)/.02);
 if(bolt>.01){
  vec2 d=vec2(372.,clamp(q.y,50.,340.))-q;float far=length(d);
  metal+=vec3(1.,.95,.68)*bolt*(max(dot(n,d/max(far,1.)),0.)*1.5+.34*v)/(1.+sq(far/170.));
 }

 // ---- carved stone and gilt letters
 float pale=smoothstep(637.,640.,q.y)*(1.-smoothstep(808.,812.,q.y))*(1.-smoothstep(704.,712.,q.x));
 vec3 stone=raw*(1.-.3*max(-lit,0.))+vec3(1.,.97,.9)*max(lit,0.)*.1;
 float gilt=smoothstep(812.,818.,q.y)*(1.-smoothstep(706.,730.,q.x)*(1.-smoothstep(903.,907.,q.y)));
 vec3 gold=raw*(1.-.26*max(-lit,0.))+vec3(1.,.88,.55)*max(lit,0.)*.24;
 // the low sun wanders along the gilt line
 gold*=1.+.34*grow*streak(q.x+.5*q.y-mix(300.,1500.,lap(.74,1.6)*1.3),.014);
 // Light keeps its own colour, whatever it falls on.
 float glow=smoothstep(.80,.9,min(raw.r,raw.g))*(1.-pale);

 vec3 lamp=raw;
 if(light){
  // On paper: ink for the stone, deeper copper, burnt orange for the second line.
  float l=dot(raw,vec3(.3,.59,.11));
  vec3 ink=mix(vec3(.52,.42,.32),vec3(.15,.13,.12),smoothstep(.46,.93,l));
  stone=ink+vec3(.1)*max(lit,0.);
  metal=pow(max(metal,0.),vec3(1.22))*vec3(.80,.80,.74);
  metal=mix(metal,ink,smoothstep(.80,.9,low));
  gold=pow(max(gold,0.),vec3(1.35))*vec3(.80,.66,.5);
  lamp=mix(vec3(.90,.58,.04),vec3(.99,.80,.22),smoothstep(.92,.98,raw.b));
  glow*=1.-smoothstep(.86,.92,raw.b)*step(raw.b,.955)*step(.36,t);
 }
 vec3 col=mix(metal,stone,pale);
 col=mix(col,gold,gilt);
 col=mix(col,lamp,glow);
 return vec4(min(col,1.)*s.a,s.a);
}
vec4 wildsLayer(sampler2D tex,vec2 uv,float t){
 vec4 col=wildsBody(tex,uv,t);
 vec2 q=uv*1000.;
 // The last of it lies on the first word and is carried off.
 if(t>.36&&t<.52){
  float x=mix(-10.,800.,smoothstep(.372,.488,t)),d=q.x-x;
  float bed=min(q.y-612.-26.*noise(vec2(q.x*.02-9.*t,3.)),838.-q.y-24.*noise(vec2(q.x*.017-9.*t,7.)));
  for(int n=0;n<3;n++){
   float i=float(n),far=n==0?360.:n==1?250.:150.;
   float thin=max(max(sat((d-10.)/far),sat((-d-20.)/(110.-20.*i))),1.-smoothstep(30.,170.,q.x));
   thin=max(thin,smoothstep(700.,930.,q.x));
   float f=min((wildsRibbon(vec2(q.x*1.1,q.y*1.35),t*.7,i+4.)-mix(.3,1.02,pow(thin,.7)))*26.,bed-i*9.-16.*thin);
   float a=smoothstep(-1.2,1.2,f-18.*(1.-smoothstep(.36,.392,t)))*smoothstep(.36,.374,t)*(1.-smoothstep(.486,.515,t));   // it blows in, it is not simply there
   vec3 c=n==0?vec3(.34,.26,.13):n==1?vec3(.62,.46,.21):vec3(.86,.71,.42);
   if(light)c=n==0?vec3(.66,.51,.28):n==1?vec3(.80,.64,.36):vec3(.91,.79,.54);
   col=wildsOver(vec4(c*a,a),col);
  }
 }
 return col;
}
vec4 wildsCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*1000.;
 float edge=wildsEdge(q.y,t,1.),ahead=q.x-edge,on=smoothstep(0.,.12,k);
 // The wind reaches it before the wall does and drags it along, row by row.
 float row=noise(vec2(q.y*.052,3.))*.7+noise(vec2(q.y*.13,8.))*.3;
 float pull=on*(.25+.95*row)*88.*exp(-max(ahead,0.)/74.);
 vec4 old=textureLod(prevMap,uv-vec2(pull*.001,0.),0.)*smoothstep(-70.,-10.,ahead);
 vec4 col=wildsOver(old,wildsBody(liveMap,uv,t)*(1.-smoothstep(-170.,-120.,ahead)));
 // Its own colours fly ahead in long torn ribbons.
 float reach=130.+330.*noise(vec2(q.y*.03,21.));
 vec4 torn=textureLod(prevMap,vec2((edge-30.-70.*row)*.001,uv.y),2.2);
 float strip=smoothstep(-.015,.015,wildsRibbon(q,t,9.)-mix(.3,1.,max(sat(ahead/reach),smoothstep(800.,980.,q.x))))*smoothstep(-20.,0.,ahead)*on;
 torn.rgb=mix(torn.rgb,vec3(.80,.62,.32)*torn.a,.35);
 col=wildsOver(torn*strip,col);
 vec4 dust=wildsDust(q,t);
 // Inside the wall it is ground down to pigment.
 vec4 dye=textureLod(prevMap,uv-vec2(max(-ahead,0.)*.00045,0.),2.6);
 float stain=dye.a*exp(-max(-ahead,0.)/120.)*smoothstep(.34,.5,wildsRibbon(q,t,6.))*on*.8;
 dust.rgb=mix(dust.rgb,dye.rgb/max(dye.a,.01)*dust.a,stain*smoothstep(-60.,30.,-ahead));
 return wildsOver(dust*(1.-smoothstep(.93,1.,k)),col);
}
`
