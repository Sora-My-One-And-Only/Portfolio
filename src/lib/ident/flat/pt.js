// P.T., the playable teaser. A door stands open, the light falls to your feet, and somebody is already there.
// Everything black is a shadow: that is why the letters have such long tails.
export const notes={
 idea:'门自己开了，光照到你脚下。兔子逆光站在门口，不动。地上的影子却有自己的主意：耳朵伸得比兔子长得多，还会自己动。SORA 也是影子，所以竖画拖着长长的尾巴。灯每灭一次，再亮时门口就有一点不一样：挥着手、倒挂着，或者不见了；影子始终站在原地。',
 research:'标题是白色干笔，竖画往下拖出和字高差不多长的尾巴，末端收尖起毛；片尾是字距很宽的细体字。走廊一直重复，每走一遍变一点；灯会晃，会整个变红。字没有照描，改成了光里的影子；没有画原作里的人物。',
 sources:['https://en.wikipedia.org/wiki/P.T._(video_game)','https://press-start.gla.ac.uk/press-start/article/view/121','https://www.hardcoregaming101.net/p-t/']
}
export const overlap=.36
export const legibleAt=.54
export const rest=.66
const {sin,cos,PI,max,min,pow,floor}=Math
const clamp=v=>max(0,min(1,v)),ramp=(t,a,b)=>clamp((t-a)/(b-a)),smooth=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)},fract=x=>x-floor(x)
const rnd=(a,b=0)=>fract(sin(a*127.1+b*311.7)*43758.5453)
// the door frame, and the lamp behind it
const DL=272,DR=528,DT=52,DB=372
// It hangs on a chain, and something heavy has just fallen down in front of it (at t = THUD).
const THUD=.34,DOWN=.15
const sway=(now,t)=>{const a=max(0,t-THUD);return sin(now*1.7)*.75+.25*sin(now*2.9+1.1)+2.4*Math.exp(-9*a)*sin(30*a)}

// ---- a dry brush: a handful of hairs along one line. `P`: [x, y, width]
function along(P,n){
 const out=[],N=P.length,at=i=>P[max(0,min(N-1,i))]
 for(let i=0;i<N-1;i++)for(let j=0;j<n+(i===N-2?1:0);j++){
  const t=j/n,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
  out.push([f(0),f(1),max(0,f(2))])
 }
 return out
}
function hairs(path,P,seed,{n=13,from=.05,dry=.3,ragged=.5,steps=9}={}){
 const L=along(P,steps),M=L.length-1
 const nrm=L.map((p,i)=>{const a=L[max(0,i-1)],b=L[min(M,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return [-y/l,x/l]})
 for(let h=0;h<n;h++){
  const o=(h+.5)/n*2-1,r=rnd(seed,h),q=rnd(seed+7,h),edge=o*o
  const a=from*(r*r+.5*edge*q),b=1-dry*pow(rnd(seed+3,h),1.4)*(.35+.65*(1-.5*edge)),A=[],B=[]
  for(let i=0;i<=M;i++){
   const u=i/M;if(u<a-1e-6||u>b+1/M)continue
   const v=min(u,b),w=L[i][2],late=ramp(v,1-dry*1.7,1),k=ramp(v,a,a+.03)*(1-ramp(v,b-.12,b)**1.6)
   const off=o*w*.47+(sin(v*9+h*2.1+seed)*.018+(rnd(seed+h,floor(v*5))-.5)*.02)*w
   const t=max(.25,w/n*(1.05-ragged*late*(.35+.65*q))*k)
   A.push([L[i][0]+nrm[i][0]*(off+t),L[i][1]+nrm[i][1]*(off+t)]);B.push([L[i][0]+nrm[i][0]*(off-t),L[i][1]+nrm[i][1]*(off-t)])
  }
  if(A.length<2)continue
  A.forEach((p,i)=>i?path.lineTo(p[0],p[1]):path.moveTo(p[0],p[1]));B.reverse().forEach(p=>path.lineTo(p[0],p[1]));path.closePath()
 }
}
const letter=(x,...S)=>{const p=new Path2D();S.forEach(([P,seed,o])=>hairs(p,P.map(q=>[(x?417-367*1.08:144-134*1.08)+(q[0]-x)*1.08,478+(q[1]-496)*1.1,q[2]*1.09]),seed,o));return p}
const long={n:15,dry:.42,ragged:.62},body={n:14,dry:.16,ragged:.4}
const WORD=[
 letter(0,[[[226,526,19],[206,507,25],[176,502,27],[148,517,26],[141,543,26],[166,566,28],[202,586,28],[222,610,27],[210,637,26],[178,648,25],[146,636,18],[134,622,7]],11,body],
  [[[186,640,17],[184,664,13],[186,690,8],[185,712,3]],14,long]),
 letter(0,[[[298,500,17],[268,512,26],[252,546,27],[251,588,27],[266,628,26],[298,647,20],[312,645,9]],21,body],
  [[[286,499,14],[320,508,25],[342,542,27],[341,592,27],[326,628,26],[306,656,19],[295,690,10],[291,720,3]],24,{n:14,dry:.34,ragged:.6}]),
 letter(80,[[[463,494,23],[466,530,26],[466,580,26],[463,634,24],[459,684,16],[454,722,8],[451,741,2]],31,long],
  [[[447,512,15],[482,502,25],[522,506,26],[540,532,27],[524,560,25],[490,574,20],[470,578,8]],33,body],
  [[[482,572,14],[506,594,25],[528,624,26],[546,654,17],[553,670,6]],36,{n:13,dry:.3,ragged:.6}]),
 letter(76,[[[622,496,19],[610,532,25],[596,584,26],[582,636,23],[573,668,13],[568,692,3]],41,long],
  [[[610,498,17],[626,530,25],[643,580,27],[657,630,25],[667,668,16],[672,696,7],[674,712,2]],44,long],
  [[[588,606,9],[614,600,16],[646,599,14],[664,602,5]],47,{n:9,dry:.5,ragged:.7}]),
]
// The word is brushed once and then only leaned over: drawn anew for every frame its finest hairs would glitter.
const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const TOP=470,TALL=290
let word,wordOf=''
function brushed(w,tint){
 if(wordOf===w+tint)return word
 word??=sheet(1,1);word.width=w;word.height=Math.ceil(w*TALL/800);wordOf=w+tint
 const x=word.getContext('2d');x.setTransform(w/800,0,0,w/800,0,-TOP*w/800);x.fillStyle=tint;WORD.forEach(q=>x.fill(q));return word
}
// ---- the small word, near the door: wide and plain, like the credits
const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`,W=22,H=27,B=5.4
const ring=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w-2*r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h-2*r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
const small={
 S:x=>`M${x+W} 0v${B}h${-(W-9)}a3 3 0 0 0 0 5.6h${W-13}a7.8 7.8 0 0 1 0 16h${-(W-4.4)}v${-B}h${W-4.2}a2.7 2.7 0 0 0 0 -5.3h${-(W-13.4)}a7.7 7.7 0 0 1 0 -15.9Z`,
 T:x=>box(x,0,W,B)+box(x+(W-B)/2,B,B,H-B),
 U:x=>`M${x} 0h${B}v16.6a5 5 0 0 0 5 5h1.2a5 5 0 0 0 5 -5V0h${B}v17.4a9.6 9.6 0 0 1 -9.6 9.6h-2.8a9.6 9.6 0 0 1 -9.6 -9.6Z`,
 D:x=>`M${x} 0h11.5a10.5 10.5 0 0 1 10.5 10.5v6a10.5 10.5 0 0 1 -10.5 10.5h-11.5ZM${x+B} ${B}v${H-2*B}h5.6a5.4 5.4 0 0 0 5.4 -5.4v-5.4a5.4 5.4 0 0 0 -5.4 -5.4Z`,
 I:x=>box(x,0,B,H),
 O:x=>ring(x,0,W,H,10.4)+ring(x+B,B,W-2*B,H-2*B,5.2),
}
const row=(s,x,gap)=>new Path2D([...s].map(ch=>{const d=small[ch](x);x+=(ch==='I'?B:W)+gap;return d}).join(''))
const STU=row('STU',213,14),DIO=row('DIO',497,14),SY=422

// ---- the rabbit: an old doll, standing very still, its head a little to one side
function flat(d){
 const out=[];let P,x=0,y=0
 for(const [,k,v] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)){
  const n=v.trim().split(/[ ,]+/).map(Number)
  if(k==='M'){out.push(P=[[x,y]=n])}
  else if(k==='L')for(let i=0;i<n.length;i+=2)P.push([x=n[i],y=n[i+1]])
  else if(k==='C')for(let i=0;i<n.length;i+=6){for(let j=1;j<=9;j++){const t=j/9,m=1-t,f=o=>m*m*m*(o?y:x)+3*m*m*t*n[i+o]+3*m*t*t*n[i+2+o]+t*t*t*n[i+4+o];P.push([f(0),f(1)])}x=n[i+4];y=n[i+5]}
 }
 return out
}
const turned=(P,r,x,y)=>P.map(l=>l.map(([a,b])=>[x+(a-x)*cos(r)-(b-y)*sin(r),y+(a-x)*sin(r)+(b-y)*cos(r)]))
const area=l=>l.reduce((a,[x,y],i)=>{const [X,Y]=l[(i+1)%l.length];return a+x*Y-X*y},0),round=L=>L.map(l=>area(l)<0?[...l].reverse():l)
const solid=(L,f=(x,y)=>[x,y])=>{const p=new Path2D();for(const l of L){l.forEach(([x,y],i)=>{const q=f(x,y);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])});p.closePath()}return p}
const EAR_L='M384 192C372 168 366 134 367 104C367 86 373 73 380 73C389 73 394 92 395 112C397 142 398 168 397 190Z'
const EAR_R='M403 190C403 162 405 138 410 119C414 102 423 88 435 85C449 81 460 92 461 107C462 119 457 127 452 126C446 125 447 115 442 110C437 105 431 110 427 119C421 134 418 164 417 192Z'
const HEAD='M400 176C430 176 448 193 448 218C448 245 428 260 400 260C372 260 352 245 352 218C352 193 370 176 400 176Z'
const TRUNK='M389 250C382 256 379 266 378 282L375 330C374 342 374 348 375 356L379 381C380 389 397 389 397 381L399 352L401 352L403 381C403 389 420 389 421 381L425 356C426 348 426 342 425 330L422 282C421 266 418 256 411 250Z'
const ARM_L='M389 251C379 258 373 267 370 281L352 352C349 366 364 370 368 358L383 306Z',ARM_R='M411 251C421 258 427 267 430 281L448 352C451 366 436 370 432 358L417 306Z'
const HELLO='M409 262C422 262 434 256 442 246L464 206C470 193 485 200 480 213L457 262C447 280 430 290 414 290Z'
const LIMP='M392 256C378 262 366 256 358 242L330 176C324 163 308 170 313 184L338 254C346 274 368 288 388 286Z'
const BOW='M400 268C388 255 366 247 359 253C354 259 355 282 360 287C367 292 389 282 400 273C411 282 433 292 440 287C445 282 446 259 441 253C434 247 412 255 400 268Z'
const TAILS='M395 270L380 315L391 310L397 317L403 273Z M398 273L411 311L418 304L427 308L406 269Z'
const NX=400,NY=256,mirrored=L=>L.map(l=>l.map(([x,y])=>[800-x,y])),hung=L=>L.map(l=>l.map(([x,y])=>[x,DT+FOOT-4-y]))
const CROSS=[[380,216],[420,216]].flatMap(([x,y])=>[[[x-9.5,y-9.5],[x+9.5,y+9.5]],[[x+9.5,y-9.5],[x-9.5,y+9.5]]])
const FOOT=384,LAMP=391
function pose(tilt,{other,hello,upside}={}){
 const head=L=>turned(other?mirrored(L):L,tilt,NX,NY),way=upside?hung:L=>L,skull=round(head(flat(HEAD))),trunk=round(flat(TRUNK)),limp=flat(LIMP),arms=upside?[...limp,...mirrored(limp)]:flat(ARM_L+(hello?HELLO:ARM_R))
 return {eyes:way(head(CROSS)),skull,trunk,doll:solid(round(way([...head(flat(EAR_L+EAR_R)),...skull,...trunk,...arms]))),bow:solid(round(way(flat(BOW+TAILS))))}
}
const still=pose(.085),greets=pose(-.1,{other:true,hello:true}),hangs=pose(-.05,{upside:true}),NOBODY=null

// ---- the lamp goes out for a moment, and when it is back something is different. OFF: when it first happens at rest,
// how often, how long the other light stays; LEAVE: the last time is when the logo leaves.
const OFF=[2.4,6.4,1.9],LEAVE=.755
function lamp(t,now){
 const idle=now-t-OFF[0],v=idle<0?-9:idle%OFF[1],n=idle<0?0:floor(idle/OFF[1])%3,red=v>=.22&&v<.22+OFF[2]
 const dip=max(1-smooth(Math.abs(v-.22),0,.2),1-smooth(Math.abs(v-.22-OFF[2]),0,.2))*(1-smooth(t,.67,.71)),last=1-smooth(Math.abs(t-LEAVE),.02,.085)
 return {red,level:1-.94*max(dip,last),who:t>LEAVE?NOBODY:red?[greets,NOBODY,hangs][n]:still}
}

// How long the shadows are: the lamp behind the door sinks, and they grow.
const reach=t=>{const k=ramp(t,.27,.53);return k<=0?0:1-pow(1-k,3)*(1+.9*k)}
const thrown=g=>(x,y)=>{const h=(FOOT-y)*(.35+.65*g),k=h/(LAMP-h);return [400+(x-400)*(1+.24*k),FOOT+k*97.7]}
// One gesture that comes back: an ear of the shadow turns. The ear of the rabbit does not.
const gesture=(now,from,every,len)=>{const v=(now-from)%every;return now<from||v>len?0:pow(sin(PI*v/len),2)}
const EARS=[[[388,486],[385,545],[380,610],[370,672],[358,722]],[[412,486],[417,545],[424,610],[440,670],[474,706],[508,694],[519,664]]]
const WIDE=[[17,25,33,41,44],[17,24,30,37,40,36,30]]
function ear(p,d,now,g){
 const mine=d?gesture(now,2.7,3.2,1.2):gesture(now,1,3.2,1.1),C=EARS[d],W=WIDE[d],n=C.length-1,A=[],B=[],s=d?1:-1
 const L=along(C.map(([x,y],i)=>{const v=i/n,far=v*v;return [x+s*(4*sin(now*1.3+d)*far-26*mine*far),486+(y-486)*g*(1-.1*mine*far),W[i]]}),6),N=L.length-1
 L.forEach((q,i)=>{const a=L[max(0,i-1)],b=L[min(N,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1,w=q[2]/2;A.push([q[0]-y/l*w,q[1]+x/l*w]);B.push([q[0]+y/l*w,q[1]-x/l*w])})
 const e=L[N],f=L[N-1],turn=Math.atan2(e[1]-f[1],e[0]-f[0]),tip=[];for(let i=1;i<8;i++){const a=turn+PI/2-PI*i/8;tip.push([e[0]+cos(a)*e[2]/2,e[1]+sin(a)*e[2]/2])}
 ;[...A,...tip,...B.reverse()].forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath()
}
const figure=g=>solid([...still.skull,...still.trunk],thrown(g)),grown=figure(1)

// ---- without a shader the light itself is painted too, a little plainer
const quad=(...P)=>{const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p}
const coatOf=()=>{const P=[[153,461]];for(let i=0;i<=62;i++)P.push([153+i*494/62,16+30*rnd(i,5)**1.6+(i%2?9:0)]);P.push([647,461],[DR,DB],[DL,DB]);return quad(...P)}
const COAT=coatOf(),GLIM=['#fff6de','#e6d9b0','#8a8260','#12110c'],GLOW=['#ff5a40','#c81a14','#5a0806','#120302']
const openOf=t=>smooth(t,.01,.25)
function lamplight(c,t,now,day,red){
 const o=openOf(t);if(o<=0)return
 const [hi,mid,olive,night]=red?GLOW:GLIM,ang=1.5*o,ca=cos(ang),sa=sin(ang),z=1+.49*sa,free=400+(-128+256*ca)/z,see=max(DL,400+(-128+256*ca)*430/(430-256*sa))
 const down=(y,Y,...S)=>{const g=c.createLinearGradient(0,y,0,Y);S.forEach(([k,v])=>g.addColorStop(k,v));return g},across=(x,X,...S)=>{const g=c.createLinearGradient(x,0,X,0);S.forEach(([k,v])=>g.addColorStop(k,v));return g}
 const far=y=>1+(y-DB)*.0128,X=(x,y)=>400+(x-400)*far(y)
 c.save()
 if(see<DR-1){
  c.globalAlpha=day&&!red?.6:1;c.fillStyle=down(DB,752,[0,hi],[.62,mid],[.86,olive+(day?'40':'a0')],[1,olive+'00']);c.fill(quad([X(see,DB),DB],[X(DR,DB),DB],[X(DR,760),760],[X(see,760),760]))
  c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.fillStyle=across(40,150,[0,'#000000'],[1,'#00000000']);c.fillRect(0,DB,150,430);c.fillStyle=across(650,760,[0,'#00000000'],[1,'#000000']);c.fillRect(650,DB,150,430);c.globalCompositeOperation='source-over'
 }
 if(day){c.globalAlpha=smooth(o,0,.4);c.fillStyle=night;c.fill(COAT);c.globalAlpha=1;c.clip(quad([153,40],[647,40],[647,461],[DR,DB],[DR+90,800],[DL-90,800],[DL,DB],[153,461]))}
 c.globalAlpha=o*.8
 for(const d of [-1,1]){const x=v=>400+d*v;c.fillStyle=across(x(166),x(330),[0,olive],[1,olive+'00']);c.fill(quad([x(166),16],[x(330),-40],[x(330),506],[x(166),DB]));c.fillStyle='#0b0a08';c.fill(quad([x(206),104],[x(250),76],[x(250),226],[x(206),226]))}
 if(!day){c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.fillStyle=down(4,120,[0,'#000000'],[1,'#00000000']);c.fillRect(0,0,800,120);c.globalCompositeOperation='source-over'}
 c.globalAlpha=o;c.fillStyle=olive;c.fillRect(DL-13,DT-13,DR-DL+26,DB-DT+13)
 c.globalAlpha=1;c.fillStyle='#16140e';c.fillRect(DL,DT,DR-DL,DB-DT)
 c.save();c.beginPath();c.rect(DL,DT,DR-DL,DB-DT);c.clip();c.fillStyle=mid;c.fillRect(DL,DT,DR-DL,DB-DT);c.fillStyle=hi;c.fillRect(max(DL,free),DT,DR-DL,DB-DT)
 c.strokeStyle=mid;for(let i=0;i<4;i++){const k=.56**(i+1-fract(now*.3));c.lineWidth=7*k;c.strokeRect(400-128*k,236-184*k,256*k,320*k)}
 c.fillStyle=olive;c.globalAlpha=.35+.65*sa;c.fill(quad([DL,DT],[free,236-184/z],[free,236+136/z],[DL,DB]));c.restore()
 c.restore()
}
export function paint(T,t,now=t){
 const c=T.c,u=c.canvas.width/800,g=reach(t),lean=sway(now,t)*.045,coded=T.shaded,{red,level,who}=lamp(t,now),seen=coded?1:smooth(openOf(t),0,.5)
 c.setTransform(u,0,0,u,0,0);c.lineCap='butt';c.lineJoin='round'
 if(!coded)lamplight(c,t,now,T.light,red)
 // on the floor everything hangs from the threshold and follows the lamp
 c.save();c.globalAlpha=seen;c.transform(1,0,-lean,1,lean*DB,0)
 if(g>0){
  // a shadow stands there whoever is in the door: dark at its feet, thinner where the ears end
  const f=thrown(g),far=c.createLinearGradient(0,DB,0,745)
  for(const [o,a] of [[0,.96],[.2,.88],[.34,.68],[.7,.52],[1,.4]])far.addColorStop(o,coded?`rgb(0,${Math.round(a*255)},0)`:`rgba(11,10,8,${a})`)
  const p=new Path2D(g<1?figure(g):grown);ear(p,0,now,g);ear(p,1,now,g)
  c.save()
  if(!coded){const q=new Path2D();q.rect(0,0,800,800);for(const [[ax,ay],[bx,by]] of still.eyes){const [x,y]=f(ax,ay),[X,Y]=f(bx,by);q.addPath(quad([x-3,y],[x+3,y],[X+3,Y],[X-3,Y]))}c.clip(q,'evenodd')}
  c.fillStyle=far;c.fill(p)
  if(coded){c.globalCompositeOperation='destination-out';c.lineWidth=5.5;c.beginPath();for(const [a,b] of still.eyes){c.moveTo(...f(...a));c.lineTo(...f(...b))}c.stroke()}
  c.restore()
  // the words, growing towards us
  const ink=coded?'#ff0000':'#0b0a08';c.fillStyle=ink;if(coded)c.globalCompositeOperation='lighter'
  c.save();c.translate(0,478);c.scale(1,g);c.translate(0,-478);const W=c.canvas.width;c.drawImage(brushed(W,ink),0,TOP,800,Math.ceil(W*TALL/800)/W*800);c.restore()
  // While the logos are rehearsed (onesheet.js) a picture made here stays empty: it is not kept.
  if(T.maps?.rehearsal)wordOf=''
  const h=smooth(t,.3,.5);if(h>0){c.save();c.translate(0,SY);c.scale(1,h);c.fill(STU,'evenodd');c.fill(DIO,'evenodd');c.restore()}
 }
 c.restore()
 // the rabbit in the door
 if(who){
  c.globalAlpha=seen;c.fillStyle=coded?'#00ff00':'#0b0a08';c.fill(who.doll)
  c.lineWidth=6;c.beginPath();for(const [a,b] of who.eyes){c.moveTo(...a);c.lineTo(...b)}
  if(coded){c.save();c.globalCompositeOperation='destination-out';c.stroke();c.restore()}else{c.strokeStyle=red?GLOW[0]:GLIM[0];c.stroke()}
  c.fillStyle=coded?'#0000ff':red?'#4a0806':'#b3221d';c.fill(who.bow)
 }
 if(!coded&&level<1){c.globalAlpha=(1-level)*.9;c.globalCompositeOperation='source-atop';c.fillStyle='#060604';c.fillRect(0,0,800,800);c.globalCompositeOperation='source-over'}
 c.globalAlpha=1
}
// The same change without a shader: a black board that tips over, drawn in strips.
let board
export function enter2d(c,old,live,k){
 const w=live.width,s=w/800,f=ramp(k*overlap,DOWN,THUD),a=1.5*pow(f,2.1),ca=cos(a),sa=sin(a),dark=ramp(k,0,.2)
 c.drawImage(live,0,0);if(f>=1)return
 if(dark<1)c.drawImage(old,0,0)
 if(dark<=0)return
 board??=sheet(1,1);const n=w>>1;if(board.width!==n)board.width=board.height=n
 const b=board.getContext('2d');b.globalCompositeOperation='copy';b.drawImage(old,0,0,n,n);b.globalCompositeOperation='source-in';b.fillStyle='#0b0a08';b.fillRect(0,0,n,n)
 c.globalAlpha=dark
 const at=h=>{const m=1700/(1700-h*sa);return [m,420+(332-h*ca)*m]}
 for(let h=-48;h<752;h+=20){if(1700-(h+20)*sa<120)break;const [m0,y0]=at(h),[m1,y1]=at(h+20),m=(m0+m1)/2;if(y0-y1>.2)c.drawImage(board,0,(732-h)/800*n,n,20/800*n,(400-400*m)*s,y1*s,800*m*s,(y0-y1)*s+1)}
 c.globalAlpha=1
}

export const shader=`
const vec4 PTD=vec4(272.,528.,52.,372.);
float ptBox(vec2 q,vec4 b){vec2 d=max(vec2(b.x-q.x,b.z-q.y),vec2(q.x-b.y,q.y-b.w));return length(max(d,0.))+min(max(d.x,d.y),0.);}
float ptIn(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
float ptSway(float t){float a=max(0.,t-.34);return sin(now*1.7)*.75+.25*sin(now*2.9+1.1)+2.4*exp(-9.*a)*sin(30.*a);}
// how far the door is open: 1 = all the way
float ptOpen(float t){return smoothstep(.01,.25,t);}
// the lamp. x = whether it is the red one, y = how far it is up. It changes while it is down, the last time when the logo leaves.
vec2 ptLamp(float t){
 float a=now-phase-2.4,v=mod(a,6.4),last=1.-smoothstep(.02,.085,abs(t-.755));if(a<0.)return vec2(0.,1.-.94*last);
 float dip=max(1.-smoothstep(0.,.2,abs(v-.22)),1.-smoothstep(0.,.2,abs(v-2.12)))*(1.-smoothstep(.67,.71,t));
 return vec2(step(.22,v)*step(v,2.12),1.-.94*max(dip,last));
}
// a floor of boards laid in a zigzag: x = how much of a joint, y = the tone of the board
vec2 ptBoards(vec2 g,float px){
 g=vec2(g.x+g.y,g.x-g.y)*.7071;vec2 c=floor(g),f=g-c;float m=mod(c.x-c.y,8.);
 float a,b;vec2 id;
 if(m<4.){a=f.y;b=m+f.x;id=vec2(c.x-m,c.y);}else{a=f.x;b=7.-m+f.y;id=vec2(c.x,c.y-7.+m)+.5;}
 float d=min(min(a,1.-a),min(b,4.-b));
 return vec2((1.-smoothstep(.0,.035+px,d))*sat(.09/(.035+px)),hash(id));
}
// what is lit. x: how much; y: whether it is the open door itself; z: whether the floor gets any light here
vec3 ptLight(vec2 q,float t){
 float o=ptOpen(t),ang=1.5*o+.035*sin(now*.9)*o,ca=cos(ang),sa=sin(ang),free=400.+(-128.+256.*ca)/(1.+.49*sa);
 float s=ptSway(t)*16.,see=max(400.+s+(-128.+256.*ca-s)*430./(430.-256.*sa),PTD.x+.5);
 if(q.y<=PTD.w){
  float in1=ptIn(q.x,PTD.x,PTD.y,.8)*smoothstep(-.8,.8,q.y-PTD.z);
  // door behind door behind door, always coming nearer
  vec2 v=q-vec2(400.,236.);float m=max(abs(v.x)/128.,v.y<0.?-v.y/184.:v.y/136.);
  float n=log(max(m,.02))/log(.56)+now*.3,f=fract(n),deep=smoothstep(.02,.2,m);
  float frame=smoothstep(0.,.03,f)*(1.-smoothstep(.13,.17,f)),room=.5+.5*cos(3.14159*floor(n));
  float lit=1.-deep*(.15*frame+.08*room*(1.-frame)+.06*f);
  // the leaf swings away from us, and the lamp behind it finds its face
  float r=(q.x-272.)/(ca-(q.x-400.)*sa/520.),z=1.+r*sa/520.,y=236.+(q.y-236.)*z;
  float leaf=step(0.,r)*(1.-smoothstep(255.,256.5,r))*ptIn(y,52.,372.,.8)*step(.001,ca-(q.x-400.)*sa/520.);
  float pan=min(abs(ptBox(vec2(r,y),vec4(40.,216.,86.,214.))),abs(ptBox(vec2(r,y),vec4(40.,216.,244.,338.))));
  float face=(.05+.55*sa*sa*(1.-.35*r/256.))*(1.-.4*(1.-smoothstep(3.,6.,pan)));
  float knob=length(vec2((r-236.)*max(ca,.35),y-228.));face*=smoothstep(8.,9.5,knob);
  return vec3(mix(lit*mix(.62,1.,step(free,q.x)),face,leaf)*in1,in1*(1.-leaf)*step(free,q.x),0.);
 }
 float k=(q.y-PTD.w)*.0128,x0=(q.x+k*(400.+s))/(1.+k),soft=.4+.7*k;
 float in2=smoothstep(-soft,soft,x0-see)*smoothstep(-soft,soft,PTD.y-x0),zz=136./(q.y-236.);
 vec2 g=ptBoards(vec2((q.x-400.)*zz,520.*zz)/19.,zz*zz*.16*800./res);
 return vec3(in2*(.99/(1.+.055*k*k))*(1.-.16*g.x-.055*g.y),0.,in2);
}
// lamplight, from white over olive to nothing; the other lamp is red
vec3 ptTone(float v,float r){
 vec3 w=v>.62?mix(vec3(.78,.72,.54),vec3(1.,.965,.87),(v-.62)/.38):v>.3?mix(vec3(.40,.37,.24),vec3(.78,.72,.54),(v-.3)/.32):mix(vec3(.05,.047,.03),vec3(.40,.37,.24),v/.3);
 vec3 a=v>.55?mix(vec3(.70,.065,.045),vec3(.94,.25,.17),(v-.55)/.45):mix(vec3(.09,.0,.0),vec3(.70,.065,.045),v/.55);
 return mix(w,a,r);
}
// what the corridor gives back: the wall round the door, and the two walls that run towards us
float ptWalls(vec2 q,float o,float r){
 float a=abs(q.x-400.),near=ptIn(q.y,PTD.z-13.,900.,1.)*(1.-smoothstep(141.,142.,a));
 if(a<166.){
  if(q.y>PTD.w||ptBox(q,PTD)<0.)return 0.;
  float d=ptBox(q,PTD);return o*(.16+.08*exp(-d/30.)+.34*near*(1.-.35*smoothstep(3.,4.,abs(d-6.5)))*exp(-d/60.));
 }
 float z=166.*520./a,y=236.+(q.y-236.)*z/520.;if(y>PTD.w)return 0.;
 float back=.30*exp(-(520.-z)/118.)*(1.-.35*smoothstep(150.,-60.,y));
 back*=1.+.9*ptIn(y,346.,372.,.8)-.5*ptIn(y,343.,346.,.6);
 vec2 f=abs(vec2(z-(q.x<400.?392.:408.),y-(q.x<400.?172.:166.)))-(q.x<400.?vec2(46.,58.):vec2(34.,46.));float e=max(f.x,f.y);
 back=mix(back,back*2.1,1.-smoothstep(-.8,.8,e));back=mix(back,back*.16,1.-smoothstep(-8.8,-7.2,e));
 // in the red light the pictures look back
 vec2 x=abs(vec2(z-(q.x<400.?392.:408.),y-(q.x<400.?160.:158.)));x.x=abs(x.x-14.);back=max(back,r*.62*(1.-smoothstep(1.4,2.8,abs(x.x-x.y)))*(1.-smoothstep(7.,8.4,max(x.x,x.y))));
 return back*o;
}
vec4 ptScene(vec4 ink,float glow,vec2 q,float t){
 vec3 l=ptLight(q,t);vec2 lamp=ptLamp(t);float o=ptOpen(t),r=lamp.x,floorl=step(PTD.w,q.y);ink*=smoothstep(.01,.3,o);
 // the pool ends where the lamp does not reach
 vec2 e=pow(abs(q-vec2(400.,372.))/vec2(378.,386.),vec2(3.));float pool=mix(1.,1.-smoothstep(.84,1.,pow(e.x+e.y,.3333)),floorl);
 float side=(1.-smoothstep(250.,352.,abs(q.x-400.)))*smoothstep(6.,62.,q.y),lum=l.x*pool,back=ptWalls(q,o,r)*side;
 float all=max(lum,back)*lamp.y*smoothstep(0.,.02,o);
 
 float body=sat(ink.r+ink.g),rest=1.-sat(ink.r+ink.g+ink.b);
 vec3 lit=ptTone(all,r),dark=vec3(.035,.031,.024)+ptTone(.62,r)*.62*glow*all;
 vec3 silk=mix(vec3(.62,.07,.055),vec3(.26,.015,.015),r)*(.62+1.5*glow)*lamp.y;
 vec3 c=lit*rest+dark*body+silk*ink.b;
 if(!light){float alpha=smoothstep(.0,.16,all);return vec4(c*alpha,alpha);}
 // By day the page is the light, and it is the dark of the corridor that is painted: one broad, dry coat of black.
 float a=abs(q.x-400.),hair=noise(vec2(q.x*.5,q.y*.011)),strand=noise(vec2(q.x*.075,4.)),dry=.25+.75*hair;
 float load=min((q.y-6.-14.*strand)/34.,(266.-a+14.*noise(vec2(q.y*.013,q.x>400.?1.:7.)))/42.),coat=smoothstep(dry-.12,dry+.12,load);
 coat*=1.-smoothstep(-16.,16.,q.y-mix(-60.,570.,smoothstep(.005,.17,t))-90.*(hair-.5));
 coat*=q.y>PTD.w?(1.-l.z)*(1.-smoothstep(0.,1.,(q.y-446.-22.*(strand-.5))/16.-.8*(hair-.5))):1.;
 vec3 room=vec3(.055,.052,.04)+ptTone(all,r)*smoothstep(0.,.2,all);
 room=room*rest+dark*body+silk*ink.b;
 // the light on the floor thins out into the page
 float wash=floorl*lum*mix(1.-smoothstep(20.,250.,q.y-PTD.w),.8,r);
 vec4 page=vec4(ptTone(.70+.30*l.x,r)*wash,wash)*(1.-body)+vec4(dark*body,body);
 return mix(page,vec4(room,1.),coat);
}
vec4 ptLayer(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*800.;float fine=max(0.,log2(res/800.)),glow=0.;
 vec4 ink=textureLod(tex,uv,0.);
 if(q.y>PTD.w+12.){
  // letters are full, the shadow of the doll is not, and the farther it falls the softer it gets
  float far=smoothstep(400.,745.,q.y);ink.r=mix(ink.r,textureLod(tex,uv,fine+.9).r,smoothstep(590.,720.,q.y));
  vec2 d=vec2(.0022*(.4+far),0.);float w=.8+fine+1.5*far;
  ink.g=.25*(textureLod(tex,uv+d,w).g+textureLod(tex,uv-d,w).g+textureLod(tex,uv+d.yx,w).g+textureLod(tex,uv-d.yx,w).g);
 }else if(ink.g+ink.b>.01){
  for(int i=0;i<12;i++){float a=float(i)*2.4;vec4 w=textureLod(tex,uv+vec2(cos(a),sin(a))*(.004+.0009*float(i)),2.+fine);glow+=.08333*(1.-sat(w.g+w.b));}
 }
 return ptScene(ink,glow,q,t);
}
vec4 ptCut(vec2 uv,float t,vec2 p,float k){
 vec4 room=ptLayer(liveMap,uv,t);vec2 q=uv*800.;
 // The light in front of the old logo goes out and the door behind it opens: a black board now.
 // It tips over, towards us, and behind it somebody has been standing all the time.
 float f=sat((t-.15)/.19),a=1.5*pow(f,2.1),ca=cos(a),sa=sin(a),y=q.y-420.,low=1700.*ca-y*sa;if(low<=0.)return room;
 float h=1700.*(332.-y)/low,z=1.-h*sa/1700.;if(z<.07)return room;
 vec2 from=vec2(400.+(q.x-400.)*z,752.-h)/800.;if(from.y<0.||from.x<0.||from.x>1.||from.y>1.)return room;
 float soft=4.2*smoothstep(.03,.6,1.-z);vec4 old=textureLod(prevMap,from,soft*.8);
 if(soft>.1){old*=.2;for(int i=0;i<8;i++){float b=float(i)*.7854;old+=.1*textureLod(prevMap,from+vec2(cos(b),sin(b))*.0011*exp2(soft),soft*.8);}}
 float off=1.-smoothstep(0.,.2,k),rim=(1.-textureLod(prevMap,from,3.6).a)*ptOpen(t);
 vec3 c=old.rgb*off*off+old.a*(1.-off)*(vec3(.012,.012,.014)+ptTone(.55,0.)*sat(rim*1.1-.12)*(light?.5:.8));
 // it may come nearer than the picture is wide
 vec2 side=smoothstep(vec2(0.),vec2(46.),vec2(400.)-abs(q-400.));float near=mix(1.,side.x*side.y,smoothstep(0.,.12,a));
 return (vec4(c,old.a)+room*(1.-old.a))*near+room*(1.-near);
}
`
