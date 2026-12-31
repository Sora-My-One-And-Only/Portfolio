// The rabbit hangs from its own ears: they have caught the wind like the cloth of a glider.
export const notes={
 idea:'上一枚标志被时停的锁链锁住，三下重击让箭头从黄变橙再变红，锁链一断，它就被打飞到天边，成了一颗星；那颗星又滑翔回来，是一只抓着自己两只长耳的布偶兔，耳朵张开就是滑翔伞。一阵碎片从左吹到右，吹过的地方留下刻字标题，最后字脚边开出一朵小花。停住以后伞面一直在鼓动，绿色的体力环慢慢用掉再补满。',
 research:'标题：对照官方标题图量过，首字高约为其余大写的 1.53 倍，竖笔约为字高的 .22，楔形衬线的下缘削成 45 度，边上有缺口和 Y 形细裂。官方视频里，副标题是一阵碎片从左吹到右之后留下来的，首字脚边的小花最后才开。时停：官方演示里锁链从四周射入，每挨一下箭头就变长，解除时锁链断成几节。滑翔：伞是一道浅弧，头旁有绿色体力环。底下的干笔触来自官方人物立绘的背景。取舍：首字后面不立剑，S 加一竖会读成美元符号。',
 sources:['https://www.nintendo.com/us/store/products/the-legend-of-zelda-breath-of-the-wild-switch/']
}
export const overlap=.42
export const legibleAt=.60
export const rest=.74
export const fit=.94
const {sin,cos,PI,min,max,abs,hypot}=Math
const cream='#fbf6e0',thread='#f1e4b6',sand='#e0cc98',mid='#c6b37c',dune='#9c8b54',ink='#1a2018',moss='#66793a',leaf='#93a453',shade='#3f4e27'
const teal='#2f8587',deep='#17464f',strap='#4c4428',green='#35e27c'
// Wedge capitals on a height of 180; the S is a letter of its own, 276 high.
const S='M110-3C56-3 15 28 15 73C15 117 50 141 91 165C126 185 151 194 151 215C151 236 131 247 101 247C66 247 37 224 19 182L8 182L8 277L15 277L31 263C52 274 76 279 104 279C163 279 207 251 207 205C207 160 169 139 127 114C93 94 67 86 67 66C67 43 87 28 114 28C146 28 173 50 190 90L201 90L201-1L194-1L178 13C160 2 136-3 110-3Z'
const word=[
 [244,'M83-3C132-3 166 36 166 90C166 144 132 183 83 183C34 183 0 144 0 90C0 36 34-3 83-3ZM83 18C56 18 41 48 41 90C41 132 56 162 83 162C110 162 125 132 125 90C125 48 110 18 83 18Z'],
 [412,'M0 0L92 0C132 0 154 18 154 50C154 76 140 92 118 98L166 160L186 175L186 180L128 180L76 102L61 102L61 160L80 175L80 180L0 180L0 175L20 160L20 20L0 5ZM61 19L61 83L84 83C102 83 112 72 112 51C112 30 102 19 84 19Z'],
 [594,'M44 0L94 0L142 158L160 174L160 180L88 180L88 174L98 160L92 138L50 138L43 158L58 174L58 180L0 180L0 174L18 158L60 18L44 5ZM71 66L56 117L86 117Z']]
const small=[
 [0,'M40-2C16-2 2 9 2 28C2 46 18 54 34 61C46 66 50 69 50 75C50 82 44 86 34 86C22 86 13 78 7 63L1 63L1 100L6 100C8 96 11 96 16 98C22 101 28 102 36 102C58 102 73 92 73 72C73 54 57 46 41 39C29 34 24 31 24 25C24 18 30 14 40 14C51 14 60 21 65 34L71 34L71 0L66 0C64 4 61 3 57 1C52-1 46-2 40-2Z'],
 [100,'M0 0L88 0L88 36L82 36C78 24 72 15 58 15L57 15L57 84L68 94L68 100L20 100L20 94L31 84L31 15L30 15C16 15 10 24 6 36L0 36Z'],
 [215,'M0 0L46 0L46 6L36 15L36 62C36 77 42 85 53 85C64 85 70 77 70 62L70 15L60 6L60 0L98 0L98 6L88 15L88 62C88 88 74 102 49 102C24 102 10 88 10 62L10 15L0 6Z'],
 [340,'M0 0L42 0C74 0 90 18 90 50C90 82 74 100 42 100L0 100L0 94L10 85L10 15L0 6ZM36 15L36 85L41 85C56 85 64 74 64 50C64 26 56 15 41 15Z'],
 [457,'M0 0L46 0L46 6L36 15L36 85L46 94L46 100L0 100L0 94L10 85L10 15L0 6Z'],
 [530,'M48-2C76-2 95 19 95 50C95 81 76 102 48 102C20 102 1 81 1 50C1 19 20-2 48-2ZM48 15C35 15 27 28 27 50C27 72 35 85 48 85C61 85 69 72 69 50C69 28 61 15 48 15Z']]
const rnd=n=>{const v=sin(n*127.1+11.3)*43758.5453;return v-Math.floor(v)}
const mix=(a,b,k)=>a+(b-a)*k
const line=(list,close=true)=>{const p=new Path2D();list.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(close)p.closePath();return p}
// A soft closed line through the middles of its sides.
const round=list=>{const p=new Path2D(),n=list.length,mid=i=>{const a=list[i%n],b=list[(i+1)%n];return[(a[0]+b[0])/2,(a[1]+b[1])/2]};p.moveTo(...mid(0));for(let i=1;i<=n;i++){const a=list[i%n],m=mid(i);p.quadraticCurveTo(a[0],a[1],m[0],m[1])}p.closePath();return p}
// The cloth of one ear: the direction it runs in, and how far it reaches to either side.
const keys=[0,.08,.18,.32,.48,.66,.82,.93,1]
const up=[-1.5,-1.32,-1.2,-1.24,-1.36,-1.5,-1.6,-1.62,-1.55],wide=[-1.2,-.95,-.42,-.08,.1,.27,.3,-.05,-.95]
const over=[15,30,52,60,52,36,22,12,1],under=[15,22,46,50,30,18,13,9,1]
const look=(row,v)=>{let i=0;while(i<7&&v>keys[i+1])i++;const k=(v-keys[i])/(keys[i+1]-keys[i]);return mix(row[i],row[i+1],k*k*(3-2*k)*.5+k*.5)}
const steps=34
function ear(open,length,flap){
 const X=[],Y=[],A=[];let x=18,y=-148
 for(let i=0;i<=steps;i++){const v=i/steps,a=mix(look(up,v),look(wide,v),open)+flap(v);X.push(x);Y.push(y);A.push(a);x+=cos(a)*length/steps;y+=sin(a)*length/steps}
 const full=mix(.42,1,max(0,min(1,open)))
 // A point of the cloth: v along the ear, h across it (1 is the upper edge, -1 the lower).
 return (v,h,inset=0)=>{const f=max(0,min(1,v))*steps,i=min(steps-1,Math.floor(f)),k=f-i,a=mix(A[i],A[i+1],k)
  let w=(h>0?look(over,v):look(under,v))*full;w=max(0,w-inset)*h
  return[mix(X[i],X[i+1],k)+sin(a)*w,mix(Y[i],Y[i+1],k)-cos(a)*w]}
}
const along=(at,a,b,h,inset,n=24,bend=()=>0)=>Array.from({length:n+1},(_,i)=>{const v=mix(a,b,i/n);return at(v,h,inset+bend(v))})
// Chips and hairline cracks: place, direction into the letter, size, kind.
const H=PI/2
const wear=[[92,456,PI,1.3,2],[166,463,PI+.2,1,0],[46,512,H,1.1,1],[62,574,H-.7,1,0],[231,524,-H,1.1,0],[133,586,H+.6,.9,1],[88,619,.5,1.1,2],[38,668,H,1,0],[38,716,H,1.2,2],[112,737,0,1.3,1],[186,722,-.5,1.1,0],[237,650,-H,1.2,2],[214,604,-H-.6,1,1],[181,672,H,.9,0],
 [262,540,H+.4,1,0],[300,506,PI-.3,1,1],[372,517,PI+.5,1.1,2],[410,610,-H,1,0],[286,612,-H,.9,1],[369,572,H,1,0],[336,689,0,1.2,2],[262,652,H-.5,.9,0],
 [470,506,PI,1.2,0],[424,518,H+.7,.8,2],[432,566,H,1.1,1],[432,640,H,.9,0],[560,532,-H+.3,1.1,2],[549,592,-H-.6,.9,0],[473,626,-H,1,2],[449,686,0,1.1,1],[553,642,H-.65,.9,0],[545,686,0,1,0],
 [664,506,PI,1.1,2],[705,558,-H+.28,1.1,1],[728,634,-H+.28,1,0],[639,560,H+.28,.9,0],[623,612,H+.28,1.1,2],[668,623,PI,.8,0],[612,686,0,1,0],[738,686,0,1.1,2],[708,686,0,.8,1]]
// ---- time ------------------------------------------------------------------------------------
const clamp=x=>max(0,min(1,x)),ramp=(t,a,b)=>clamp((t-a)/(b-a)),soft=(t,a,b)=>{const x=ramp(t,a,b);return x*x*(3-2*x)}
const swing=(x,damp,f)=>x<=0?0:1-Math.exp(-damp*x)*cos(f*x)
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(k))).toString(16).padStart(2,'0')).join('')
const BLOWS=[.085,.145,.205],FREE=.268,TURN=-.695,DX=cos(TURN),DY=sin(TURN),STAR=[690,136]
// Every blow stores more force: yellow, orange, red.
const heat=t=>t<.145?blend('#ffdf6b','#ffb338',ramp(t,.085,.1)):blend('#ffb338','#ff6a2c',ramp(t,.145,.225))
const CHAINS=[[-160,366,150],[-117,362,120],[-66,366,150],[-14,360,170],[33,372,150],[88,360,130],[139,368,140]]
function links(T,x,y,a,n,w=1){ // n links from x,y in direction a, one flat, one on edge
 const {c}=T;c.save();c.translate(x,y);c.rotate(a);c.lineWidth=4.6*w;c.lineCap='round'
 for(let i=0;i<n;i++){c.beginPath();if(i%2){c.moveTo(i*19-8,0);c.lineTo(i*19+8,0)}else c.ellipse(i*19,0,12.5,7*w,0,0,2*PI);c.stroke()}
 c.restore()
}
// Time is held: chains from all sides, three blows, an arrow that grows with the force stored.
function hold(T,t){
 const {c}=T,col=heat(t);if(t<.004||t>.43)return
 c.strokeStyle=blend(col,'#fff6d2',.35)
 CHAINS.forEach(([deg,far,near],i)=>{
  const a=deg*PI/180+.0*i,k=ramp(t,.006+.006*i,.034+.006*i),shake=BLOWS.reduce((s,b)=>s+(t>b?Math.exp(-(t-b)*70)*sin((t-b)*330+i):0),0)*7
  const x=400+cos(a)*far-sin(a)*shake,y=400+sin(a)*far+cos(a)*shake,all=Math.floor((far-near)/19)+1
  if(t<FREE)return links(T,x,y,a+PI,Math.ceil(all*k))
  const go=t-FREE,left=1-ramp(t,FREE+.015,.345);if(left<=0)return
  let at=0;for(let j=0;j<3;j++){const n=3+(i+j*2)%3,r=far-(at+n/2)*19-10,v=(160+90*rnd(i*3+j))*(1-Math.exp(-go*16));at+=n+1
   links(T,400+cos(a)*(r+v*.35)+v*.3*sin(i*7+j),400+sin(a)*(r+v*.35)+v*.35*cos(i*5+j)+go*go*5200,a+PI+(rnd(i+j*5)-.5)*go*38,Math.max(1,Math.round(n*left)),left)}
 })
 const spark=(x,y,r,n,thin,a0=0)=>{const p=new Path2D();for(let i=0;i<n*2;i++){const a=a0+i*PI/n,q=i%2?r*thin:r*(i%4?.62:1);p.lineTo(x+cos(a)*q,y+sin(a)*q)}p.closePath();c.fillStyle='#fff3c4';c.fill(p)}
 const lock=sin(PI*ramp(t,.026,.082));if(lock>0)spark(400,400,150*lock,8,.13,.2)
 for(const [i,b] of BLOWS.entries()){ // the blow comes from below left: gold splinters fly back, a white arc shows the swing
  const k=(t-b)/.052;if(k<=0||k>=1)continue
  const x=400-DX*96,y=400-DY*96,e=1-(1-k)**3,p=new Path2D()
  for(let j=0;j<9;j++){const a=TURN+PI+(j-4)*.29+.1*(rnd(j+i*9)-.5),l=(120+150*rnd(j*3+i))*e,from=l*k*k*.9,w=(9-6*k)*(1-k*k);p.moveTo(x+cos(a)*from-sin(a)*w,y+sin(a)*from+cos(a)*w);p.lineTo(x+cos(a)*l,y+sin(a)*l);p.lineTo(x+cos(a)*from+sin(a)*w,y+sin(a)*from-cos(a)*w)}
  c.fillStyle=blend(col,'#ffe9a0',.4);c.fill(p)
  const q=new Path2D(),s0=2.5+i*.3,r=170+26*i;for(let j=0;j<=20;j++){const v=j/20,a=s0-2.3*(k*.5+v*.62);q.lineTo(x+cos(a)*r,y+sin(a)*r)}for(let j=20;j>=0;j--){const v=j/20,a=s0-2.3*(k*.5+v*.62),r2=r-20*sin(PI*v)*(1-k);q.lineTo(x+cos(a)*r2,y+sin(a)*r2)}
  c.fillStyle='#fffaf0';c.fill(q)
 }
 const len=[150,105,95].reduce((s,l,i)=>s+l*swing(t-BLOWS[i]-.004,55,75),0),tail=len*ramp(t,FREE+.004,.325)
 if(len>4&&tail<len-20){
  c.save();c.translate(400,400);c.rotate(TURN);const h=min(88,len*.6),w=min(42,len*.3),p=new Path2D(`M${tail} -4L${len-h+18} -12L${len-h-16} ${-w}L${len} 0L${len-h-16} ${w}L${len-h+18} 12L${tail} 4Z`)
  c.lineJoin='round';c.strokeStyle='#4a1a08';c.lineWidth=9;c.stroke(p);c.fillStyle=col;c.fill(p);c.fillStyle=blend(col,'#fff2c0',.55);c.fill(new Path2D(`M${tail} -4L${len-h+18} -12L${len-h-16} ${-w}L${len} 0Z`));c.restore()
 }
 const kira=sin(PI*ramp(t,.362,.428));if(kira>0){const [x,y]=STAR;c.fillStyle='#fff6d8';const r=74*kira;c.fill(new Path2D(`M${x} ${y-r}Q${x+3} ${y-3} ${x+r} ${y}Q${x+3} ${y+3} ${x} ${y+r}Q${x-3} ${y+3} ${x-r} ${y}Q${x-3} ${y-3} ${x} ${y-r}Z`))}
}
export function paint(T,t,now=t){
 const {c,at,cut}=T,u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0);c.lineJoin='miter';c.miterLimit=4;c.lineCap='butt'
 // the figure and the ground keep their colours on a light page, only the title follows it
 const path=p=>typeof p==='string'?new Path2D(p):p
 const fill=(p,col)=>{c.fillStyle=col;c.fill(path(p),'evenodd')},stroke=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path(p))}
 const clip=(p,fn)=>{c.save();c.clip(path(p));fn();c.restore()},seg=(x,y,X,Y,col,w)=>{const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,col,w)}
 const oval=(x,y,a,b,col,w=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,0,0,2*PI);if(w)stroke(p,col,w);else fill(p,col)}
 // One pull of a broad dry brush: it starts wet and round, and ends in single hairs.
 const brush=(x,y,len,w,turn,seed,col,gaps=true,k=1)=>{if(k<=.02)return;at(x,y,turn,()=>{
  c.translate(-len*(1-k)/2,0);len*=k
  const n=Math.max(6,Math.round(w/6)),left=[],right=[],sag=-len*.035
  for(let i=0;i<=n;i++){const h=i/n*2-1,yy=h*w/2
   left.push([-len/2+min(len*.3,w*.34)*(1-Math.sqrt(1-h*h*.96))+w*.05*(rnd(seed+i)-.5),yy])
   const dry=rnd(seed+i*3.1)*rnd(seed+i*1.7),tip=len/2-len*(.02+.34*dry)-min(len*.4,w*.5)*h*h
   right.unshift([tip,yy+sag],[tip-len*(.05+.2*rnd(seed+i*2.3)),yy-w/n*.5+sag*.8])}
  const p=new Path2D();p.moveTo(...left[0]);for(let i=1;i<=n;i++)p.lineTo(...left[i])
  p.quadraticCurveTo(0,w/2+sag*.1,...right[0]);for(let i=1;i<right.length;i++)p.lineTo(...right[i]);p.quadraticCurveTo(0,-w/2+sag*.1,...left[0]);p.closePath()
  fill(p,col)
  if(gaps)cut(()=>{for(let i=0;i<6;i++){const h=rnd(seed+i*9.7)*1.6-.8,a=len*(-.1+.3*rnd(seed+i*4.4)),b=len*(.3+.16*rnd(seed+i*6)),yy=h*w/2;fill(line([[a,yy+.6+sag*.4],[b,yy-1.6+sag],[b,yy+1.8+sag]]),ink)}})
 })}
 // the wake of what was launched: gold first, then the cold of the high air
 ;[[330,150,540,86,3,'#0f2b34'],[250,300,420,92,71,'#123640'],[440,262,660,118,31,'#1b4750'],[400,372,520,84,12,'#235a60'],[520,404,380,64,57,'#3b7f7c']].forEach(([x,y,len,w,seed,col],i)=>{
  const o=.013*[2,3,0,1,4][i],k=ramp(t,.279+o,.35+o);brush(x,y,len,w*(.25+.75*k),-.42,seed,blend('#ffb43c',col,soft(t,.303+o,.385+o)),k>=1,1-(1-k)**2)})
 // --- lettering: a gust carries splinters from left to right, and where it has passed the name stands
 const xf=mix(-70,1015,ramp(t,.335,.612))
 if(xf>10)title(T,t,now,xf)
 // --- the rabbit comes back out of the sky and catches the wind with its ears
 if(t>.384){
  const v=ramp(t,.384,.505),z=v*v*(3-2*v),land=soft(t,.83,.925),g=soft(t,.54,.68)
  const x=(1-z)**2*STAR[0]+2*(1-z)*z*612+z*z*405,y=(1-z)**2*STAR[1]+2*(1-z)*z*452+z*z*326,size=mix(.03,1,Math.pow(v,1.7))
  const open=t<.47?0:swing(t-.47,28,40)*(1-.14*land),hold=clamp(open)
  const jerk=t>.488?-34*Math.exp(-(t-.488)*24)*sin((t-.488)*42):0,sway=.05*sin(now*7.4+.6)*g*(1-.6*land)
  const R=ear(open,384,q=>g*(.055*sin(now*10.5-q*4.6)*q+.03*sin(now*7.4+.6))+.10*land*q)
  at(x,y+jerk+44*land+7*sin(now*5.2)*g*(1-land),mix(.8,-.07,soft(v,.25,1)),()=>{
   c.translate(0,-176);c.rotate(sway);c.translate(0,176)
   doll(R,hold)
  },size)
 }
 // --- stamina: used up slowly, then it fills again with a glint
 if(t>.53){
  const q=((now-.55)/1.9%1+1)%1,used=q<.80?q/.80:1-soft(q,.84,.97),left=mix(1-.78*used,1,soft(t,.86,.95)),glint=sin(PI*ramp(q,.95,.999))*(t<.86?1:0),size=swing(t-.53,58,60)
  at(606,330+5*sin(now*5.2)*soft(t,.6,.7),0,()=>{
   const ring=(a,b,col,w)=>{if(b<=a)return;const p=new Path2D();p.arc(0,0,38,a,b);stroke(p,col,w)}
   ring(0,PI*2,'#24322b',22);ring(-PI/2,-PI/2+PI*2*left,blend(green,'#d9ffe9',glint),22)
  },size)
 }
 hold(T,t)
 // The dark line around a shape is heavier on the side away from the sun.
 function line2(p,w){at(-w*.22,w*.26,0,()=>stroke(p,ink,w));stroke(p,ink,w*.7)}
 function doll(R,hold){
  // arms go up behind the head
  for(const d of [-1,1])at(0,0,0,()=>{
   c.translate(26,10);c.rotate(-.30*(1-hold));c.scale(1,1+.12*(1-hold));c.translate(-26,-10)
   const arm='M12 30C26-10 52-60 76-154L105-150C96-80 80-6 40 34Z'
   fill(arm,d>0?sand:dune);if(d>0)clip(arm,()=>fill('M88-160C80-90 60-30 40 40L120 40L120-160Z',thread))
  },d,1)
  // legs and trunk swing back in one line
  const legB='M-6 74C-14 106-32 132-52 158C-60 172-50 184-36 180C-22 176-18 160-8 142C6 118 18 100 24 80Z'
  const legA='M-34 70C-44 100-66 122-92 142C-104 154-98 168-82 168C-66 168-58 152-44 138C-24 118-8 104 2 80Z'
  fill(legA,dune);line2(legB,8);fill(legB,sand);clip(legB,()=>{fill('M-4 60C-18 110-46 140-62 190L-90 176L-40 60Z',mid);fill('M-16 60C-26 104-56 136-74 176L-90 176L-40 60Z',dune)})
  const trunk='M-34 12C-20 2 20 2 34 12C38 40 38 64 29 92C8 105-26 101-41 85C-35 58-38 36-34 12Z'
  line2(trunk,8);fill(trunk,sand)
  clip(trunk,()=>{fill('M-60-10L4-10C-6 34 0 70-14 112L-70 110Z',mid);fill('M-60-10L-12-10C-20 34-14 70-32 112L-70 110Z',dune);fill('M44-10C32 30 40 60 18 110L60 110Z',thread)})
  // tails of the bow stream away behind the body
  for(const [dy,l,h] of [[0,1,0],[10,.8,.5]]){const o=[],q=[];for(let i=0;i<=18;i++){const k=i/18,x=-14-150*l*k,y=10+dy+26*k*k+(10+8*k)*sin(k*7+h-now*23)*k,w=5+6*k;o.push([x,y-w]);q.unshift([x,y+w])}
   const e=o[18],f=q[0],p=line([...o,[e[0]+16,(e[1]+f[1])/2],...q]);line2(p,7);fill(p,h?deep:teal)}
  // ears
  for(const d of [-1,1])at(0,0,0,()=>{
   const rim=round([...along(R,0,1,1,0,30),...along(R,1,0,-1,0,30)])
   stroke(rim,ink,9)
   fill(rim,d>0?sand:mid)
   clip(rim,()=>{fill(round([...along(R,.1,.9,1.1,-6),...along(R,.9,.1,1,d>0?6:4)]),d>0?thread:sand);fill(round([...along(R,0,1,-1.1,-6),...along(R,1,0,-1,4)]),dune)})
   const panel=round([...along(R,.1,.92,1,12),...along(R,.92,.12,-1,10)])
   fill(panel,d>0?moss:'#5d7034')
   clip(panel,()=>{
    fill(round([...along(R,.05,.95,1.1,0),...along(R,.95,.05,.52,0)]),d>0?leaf:'#83954a')
    fill(round([...along(R,.05,.95,-.5,0),...along(R,.95,.05,-1.3,-9)]),shade)
    // in the shade of the head the cloth darkens in dry strokes
    const fan=[];for(let i=0;i<9;i++){const h=1.1-2.2*i/8;fan.push(R(.16+.1*rnd(i*3+1),h),R(.12+.02*rnd(i),h-.12))}
    fill(line([R(0,1.3),...fan,R(0,-1.3)]),shade)
    // the woven thread with its lozenges, cut like the groove of the initial
    const o=[],q=[];for(let k=0;k<=24;k++){const v=mix(.15,.9,k/24),w=.03+.07*sin(PI*k/24);o.push(R(v,.04+w));q.unshift(R(v,.04-w))}
    fill(round([...o,...q]),thread)
    for(const [v,r,h] of [[.31,.068,.6],[.48,.046,.56],[.625,.032,.56],[.745,.022,.56]])fill(line([R(v-r,.04),R(v,.04+h),R(v+r,.04),R(v,.04-h)]),thread)
    const teeth=[];for(let i=0;i<9;i++){const a=.15+i*.082;teeth.push(R(a,-1,9),R(a+.041,-1,9+17*(1-i*.07)),R(a+.082,-1,9))}
    fill(line([...teeth,...along(R,.888,.15,-1.3,-9)]),thread)
   })
   fill(line([R(.865,1.1),R(.9,1.16),R(.9,-1.16),R(.865,-1.1)]),strap)
  },d,1)
  // hands
  for(const d of [-1,1])at(d*mix(46,92,hold),mix(-206,-160,hold),d*.1,()=>{const hand='M-17 14C-22-4-17-20-1-21C16-22 22-6 17 14C8 19-8 19-17 14Z';line2(hand,7);fill(hand,d>0?sand:mid);clip(hand,()=>{fill('M-30-30L-9-30C-14-10-12 4-14 24L-30 24Z',d>0?mid:dune)});for(const x of [-6,2,10])seg(x,-9,x-.6,4,strap,2.4)})
  // head
  const skull='M0-154C18-154 33-149 43-138C58-120 88-92 88-54C88-18 56 0 0 0C-56 0-88-18-88-54C-88-92-58-120-43-138C-33-149-18-154 0-154Z'
  line2(skull,10);fill(skull,sand)
  clip(skull,()=>{brush(-62,-24,170,74,-.95,5,mid,false);brush(-50,-104,120,40,-1.05,23,mid,false);brush(-82,-22,150,66,-.95,8,dune,false);fill('M52-150C82-112 84-54 60-14L110 10L110-160Z',thread)})
  stroke('M0-150C3-138 3-126 0-114',strap,2.8);for(let i=0;i<3;i++)seg(-6,-141+i*11,7,-143.5+i*11,strap,2.8)
  const cross='M-16-10L-10-16L0-5L10-16L16-10L5 0L16 10L10 16L0 5L-10 16L-16 10L-5 0Z'
  for(const d of [-1,1])at(d*38,-56,d*.08,()=>{oval(0,0,25,25,ink);oval(0,0,21,21,'#36412f',2.2);fill(cross,thread)})
  // bow
  const knot='M-10 0L-58-22L-66 2L-56 28L-10 14ZM10 0L58-22L66 2L56 28L10 14Z'
  line2(knot,9);fill(knot,'#3aa39c');clip(knot,()=>{fill('M-10 4L-62-6L-66 30L-10 30ZM10 4L62-6L66 30L10 30Z',teal);fill('M-10 0L-34-10L-30 18L-10 14ZM10 0L34-10L30 18L10 14Z',deep)})
  fill('M0-9L17 7L0 23L-17 7Z',thread);stroke('M0-9L17 7L0 23L-17 7Z',ink,4)
 }
}
// The name, as far as the gust has come (xf): gold where it has just passed, cream further back.
function title(T,t,now,xf){
 const {c,at,cut,fill,stroke}=T
 fill('M0 0',cream);const calm=c.fillStyle
 let ink2=calm
 if(xf<1010){ink2=c.createLinearGradient(xf-240,0,xf,0);ink2.addColorStop(0,calm);ink2.addColorStop(.7,'#ffc552');ink2.addColorStop(1,'#ff9c2e')}
 const put=(p,x,y,k,gap)=>at(x,y,0,()=>{const q=new Path2D(p);if(gap)cut(()=>{stroke(q,ink,gap/k);c.fill(q,'nonzero')});else{let col=ink2;if(xf<1010){col=c.createLinearGradient((xf-240-x)/k,0,(xf-x)/k,0);col.addColorStop(0,calm);col.addColorStop(.7,'#ffc552');col.addColorStop(1,'#ff9c2e')}c.fillStyle=col;c.fill(q,'evenodd')}},k)
 const y0=458
 c.save()
 if(xf<800){const p=new Path2D();p.moveTo(-20,440);for(let i=0;i<=15;i++)p.lineTo(xf-46*rnd(i*2.7),440+i*21),p.lineTo(xf+16-30*rnd(i*5.1),450+i*21);p.lineTo(-20,780);p.closePath();c.clip(p)}
 for(const gap of [16,0]){for(const [x,p] of word)put(p,x,y0+48,1,gap);put(S,30,y0,1,gap);for(const [x,p] of small)put(p,430+x*.54,y0+243,.52,gap&&12)}
 cut(()=>{
  const shapes=['M-7 2L-4-4L0-2L3-8L7 2Z','M-2.4 2L-1.4-7L-7-12L-5-14L0.4-10L4-18L6-17L3-7L3 2Z','M-9 2L-6-4L-1-3L2-10L9-8L11 2Z']
  for(const [x,y,turn,k,i] of wear)at(x,y,turn,()=>fill(shapes[i],ink),k)
 })
 cut(()=>at(30,y0,0,()=>{
  const spine=k=>{const h=k<.5?k*2:k*2-1,q=k<.5?[[41,60],[41,98],[72,118],[109,140]]:[[109,140],[147,162],[179,180],[179,218]],m=1-h
   return [0,1].map(i=>m*m*m*q[0][i]+3*m*m*h*q[1][i]+3*m*h*h*q[2][i]+h*h*h*q[3][i])}
  const o=[],q=[];for(let i=0;i<=30;i++){const k=i/30,a=spine(k),b=spine(min(1,k+.01)),e=spine(max(0,k-.01)),l=hypot(b[0]-e[0],b[1]-e[1])||1,w=.6+4*Math.pow(sin(PI*k),.8);o.push([a[0]-(b[1]-e[1])/l*w,a[1]+(b[0]-e[0])/l*w]);q.unshift([a[0]+(b[1]-e[1])/l*w,a[1]-(b[0]-e[0])/l*w])}
  fill(line([...o,...q]),ink);fill('M109 123L125 140L109 157L93 140Z',ink)
 }))
 c.restore()
 if(xf<960){ // splinters on the wind
  for(let i=0;i<58;i++){
   const r=rnd(i*1.9),x=xf-70+230*rnd(i*3.3)+36*sin(t*40+i),y=452+296*rnd(i*7.1)+(20+20*r)*sin(t*46+i*1.7)-14
   const size=(4+11*r*r)*clamp(x/40)*clamp((785-x)/90)*min(1,(xf+70)/160);if(size<.6)continue
   at(x,y,t*(30+50*r)*(i%2?1:-1)+i,()=>{c.fillStyle=['#ffd977','#ff9c2e','#fff0bf'][i%3];c.fill(new Path2D(i%2?'M-1-.5L1-.2L-.2.8Z':'M-1.2 0L.2-.6L1.1.1L-.1.5Z'))},size)}
 }
 // --- a small flower grows at the foot of the initial, and opens last
 const grow=soft(t,.555,.66);if(grow<=0)return
 at(262,752,.045*sin(now*6.1+.8)*soft(t,.68,.74),()=>{
  c.translate(-262,-752)
  const stem=(p,l,a,b)=>{const k=ramp(grow,a,b);if(k<=0)return;c.save();c.setLineDash([l*k,l*2]);stroke(p,cream,4.2);c.restore()}
  stem('M250 752C282 750 306 738 322 716',84,0,.9);stem('M290 746C312 744 334 742 352 726',70,.35,1)
  const bloom=swing(t-.635,44,44)
  if(bloom>0)at(326,712,.25-.9*(1-clamp(bloom)),()=>{for(let i=0;i<5;i++)at(0,0,i*PI*2/5,()=>fill('M-2-4C-10-10-10-21-4-24L0-20L4-24C10-21 10-10 2-4Z',cream),mix(.35,1,clamp(bloom)),1)},.9*bloom)
  const leaf1=swing(t-.60,50,50),leaf2=swing(t-.622,50,50)
  if(leaf1>0)at(288,747,-.6*(1-leaf1),()=>fill('M-6 2C-20-5-28-16-28-28C-13-24-3-12 0 0Z',cream),leaf1)
  if(leaf2>0)at(353,728,.6*(1-leaf2),()=>fill('M-1 0C-7-12-1-22 8-26C13-18 11-6 1 1Z',cream),leaf2)
 })
}
export const shader=`
const vec2 zeldaD=vec2(.768,-.640);
float zeldaRamp(float t,float a,float b){return sat((t-a)/(b-a));}
vec4 zeldaLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec3 c=a.rgb/max(a.a,.001);vec2 q=uv*800.;
 // the broad brush leaves its hairs in the ground
 float ground=smoothstep(.02,.09,min(c.g,c.b)-c.r)*smoothstep(.62,.46,c.g);
 vec2 d=vec2(.913*q.x-.408*q.y,.408*q.x+.913*q.y);
 float hair=.62*noise(vec2(d.x*.0065,d.y*.26))+.38*noise(vec2(d.x*.018+9.,d.y*.8));
 c*=mix(1.,.72+.60*hair,ground);
 // moss cloth is woven, linen is spun: threads, not grain
 float cloth=smoothstep(.10,.18,c.g-c.b)*smoothstep(-.02,.03,c.g-c.r)*(1.-ground);
 c*=1.+cloth*.11*(noise(vec2(d.y*.5,d.x*.05))-.5)+cloth*.08*(noise(vec2(d.x*.5,d.y*.05+7.))-.5);
 float linen=smoothstep(.14,.22,c.r-c.b)*smoothstep(-.01,.03,c.r-c.g)*step(c.r,.95)*smoothstep(.35,.5,c.r);
 c*=1.+linen*.055*(noise(vec2(q.x*.34,q.y*.045))+noise(vec2(q.x*.045,q.y*.34+5.))-1.);
 if(light){ // on paper the title is the sand gold of the box, from the moment the gust has left it
  float type=smoothstep(.72,.84,min(c.r,min(c.g,c.b)))*smoothstep(.17,.13,c.r-c.b);
  type=max(type,smoothstep(.955,.98,c.r)*smoothstep(.74,.78,c.g)*smoothstep(.32,.6,c.b)*step(452.,uv.y*800.));
  c=mix(c,vec3(.545,.445,.235),type);
 }
 // the light of held time
 float held=smoothstep(.50,.40,t);
 if(held>0.){
  vec3 far=.55*textureLod(tex,uv,3.2).rgb+.5*textureLod(tex,uv,4.8).rgb;
  float glow=sat((far.r-.9*far.b)*1.25)*held;
  if(light)c=mix(c,c*vec3(.96,.66,.18),held*smoothstep(.8,.95,c.r)*smoothstep(.05,.2,c.r-c.b)*.8);
  vec4 o=vec4(c*a.a,a.a);
  vec3 lamp=mix(vec3(1.,.72,.24),vec3(1.,.42,.13),smoothstep(.12,.23,t));
  return light?o+vec4(lamp*vec3(1.,.85,.6),1.)*glow*.40*(1.-o.a):vec4(o.rgb+lamp*glow*.55*(1.-.6*o.rgb),max(o.a,glow*.5));
 }
 return vec4(c*a.a,a.a);
}
vec4 zeldaPast(vec2 q,float lod){vec2 u=q/800.;vec2 e=smoothstep(vec2(0.),vec2(.01),u)*smoothstep(vec2(1.),vec2(.99),u);return textureLod(prevMap,u,lod)*e.x*e.y;}
vec4 zeldaCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 live=zeldaLayer(liveMap,uv,t);
 // three blows shake it on the spot; when the chains break all the force goes into the flight
 float jolt=0.;
 for(int i=0;i<3;i++){float b=t-(.085+.06*float(i));jolt+=step(0.,b)*exp(-b*75.)*sin(b*430.);}
 float f=zeldaRamp(t,.268,.386),e=1.-pow(1.-f,2.1);
 vec2 at=mix(vec2(400.),vec2(690.,136.),e)+zeldaD*jolt*6.;
 float size=mix(1.,.028,pow(e,.72)),pull=1.+1.5*sin(3.1416*sqrt(f)),lod=max(0.,-log2(size)-.4);
 vec2 v=q-at,side=vec2(-zeldaD.y,zeldaD.x);
 vec4 old=vec4(0.);float n=f>0.?12.:1.;
 for(int i=0;i<12;i++){if(float(i)>=n)break;float a=dot(v,zeldaD)/(size*pull)+float(i)*9.*(1.-f)*step(.0001,f),b=dot(v,side)/size;old+=zeldaPast(vec2(400.)+zeldaD*a+side*b,lod)*(f>0.?(12.-float(i))/78.:1.);}
 // held in time: gold spreads from the middle, and turns red with every blow
 float reach=smoothstep(.004,.075,t),r=length(q-vec2(400.)),in1=smoothstep(640.*reach+1.,640.*reach-130.,r)*step(.0045,t);
 float edge=exp(-sq((r-640.*reach+50.)/38.))*(1.-smoothstep(.06,.085,t))*step(.0045,t);
 vec3 hot=mix(mix(vec3(1.,.80,.30),vec3(1.,.62,.17),smoothstep(.085,.10,t)),vec3(1.,.36,.13),smoothstep(.145,.225,t));
 float lum=dot(old.rgb,vec3(.3,.59,.11)),beat=.70+.16*sin(t*105.);
 vec3 lit=light?mix(hot*vec3(.95,.72,.40)*old.a,old.rgb,.18):hot*(.30*old.a+.85*lum);
 old.rgb=mix(old.rgb,lit,in1*beat);
 old.rgb+=hot*edge*old.a*(light?.25:.6);
 vec4 halo=vec4(0.);
 if(f<.6){float g=textureLod(prevMap,(vec2(400.)+(v/size))/800.,4.6).a*in1*(1.-smoothstep(.2,.6,f));halo=vec4(hot*(light?vec3(1.,.86,.62):vec3(1.)),1.)*g*.30;}
 old+=halo*(1.-old.a);
 old*=1.-smoothstep(.75,1.,f);
 // before the launch the chains lie over it, afterwards it flies in front of its own wake
 vec4 over=live+old*(1.-live.a),under=old+live*(1.-old.a);
 return mix(over,under,smoothstep(.270,.284,t)*(1.-smoothstep(.9,1.,f)));
}
`
// The same without WebGL: a gold tint, three jolts, and the flight into the sky.
export function enter2d(c,from,to,k,light){
 const w=c.canvas.width,t=k*overlap,f=ramp(t,.268,.386),e=1-(1-f)**2.1,size=mix(1,.028,Math.pow(e,.72)),pull=1+1.5*sin(PI*Math.sqrt(f))
 const jolt=BLOWS.reduce((s,b)=>s+(t>b?Math.exp(-(t-b)*75)*sin((t-b)*430):0),0)*6
 c.save();c.scale(w/800,w/800);c.translate(mix(400,STAR[0],e)+DX*jolt,mix(400,STAR[1],e)+DY*jolt);c.rotate(TURN);c.scale(size*pull,size);c.rotate(-TURN)
 c.globalAlpha=1-ramp(f,.75,1);c.drawImage(from,-400,-400,800,800);c.restore()
 c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.62*soft(t,.01,.07);c.fillStyle=light?'#c47a12':heat(t);c.fillRect(0,0,w,w);c.restore()
 c.globalCompositeOperation=t>.276&&f<1?'destination-over':'source-over';c.drawImage(to,0,0,w,w);c.globalCompositeOperation='source-over'
}
