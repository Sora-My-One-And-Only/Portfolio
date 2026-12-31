// Rainbow Six Siege. A boarded-up opening, crossed out in yellow, blown open from behind.
// Whoever is in there works with the ears: one leans out, the other has made its own hole.
export const notes={
 idea:'旧标志背后亮起手电，原来它画在一面钉死的木板封条上。黄漆打上大叉，灯灭，一声爆破，木板带着旧画面飞散。戴防毒面具的兔子从破口探身：右耳甩出来听动静，左耳自己另捅了一个洞。三枪沿木板逼近，左耳缩回去，过一会儿才又探出来。',
 research:'标题按经典字标的量感重画：一个词粗而斜、带一道上扬的切口，另一个词直立、较小，同一条基线，末尾三个字母原本做成镂空，认不出来，改成了实心。游戏里的封条是横钉的木板，正中一个大黄叉；墙被打穿后，声音会改走新开的洞，所以把打洞和听声交给两只耳朵。预告片结尾的标题从一条白色竖线后滑出，这里让那条线最后变成 A 里的切口。',
 sources:['https://gamedeveloper.com/design/game-design-deep-dive-dynamic-audio-in-destructible-levels-in-i-rainbow-six-siege-i-','https://news.ubisoft.com/en-us/article/4GHX2yepSaKkflLjLAlpwO/the-art-of-destruction-in-rainbow-six-siege-an-interview-with-julien-lheureux','https://tomclancy.wiki.gg/wiki/Rainbow_Six:Barricade','https://news.xbox.com/en-us/?p=31347','https://www.further.group/work/rainbow-6-siege-x'],
}
export const overlap=.345
export const legibleAt=.55
const {sin,cos,exp,PI,max,min,abs,sqrt,hypot,floor}=Math
const BANG=.18,PUNCH=.405,SHOTS=[.735,.752,.769]
const coat=['#7089a0','#657f98','#7b94aa'],dark='#0b141c',mid='#1b2d3c',lit='#2e485d',steel='#bcc3c7',iron='#727c83'
const yellow='#ffc62b',mark='#f0b020',wood='#cfa87c',bare='#a98763',white='#f4f7f7',under='#42586b',edge='#9cb3c7',amber='#f3a03c'
const poly=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z'
const chance=n=>{const v=sin(n*127.1+31.7)*43758.5453;return v-floor(v)}

// ---- the barricade. Four ways a board breaks along its grain, and how far the paint follows
const breaks=[
 [[.5,0],[1,.15],[.4,.3],[.62,.44],[.06,.54],[.46,.72],[.84,.88],[.3,1]],
 [[.15,0],[.6,.13],[.32,.26],[1,.48],[.26,.6],[.4,.74],[0,.86],[.34,1]],
 [[.94,0],[.7,.24],[.14,.36],[.46,.52],[.1,.64],[.8,.9],[.62,1]],
 [[.05,0],[.42,.2],[.16,.38],[.68,.6],[1,.8],[.44,.9],[.66,1]]]
const paints=[
 [[.1,0],[.5,.18],[.12,.34],[.2,.56],[-.1,.7],[.3,.9],[0,1]],
 [[-.1,0],[.2,.2],[.5,.46],[.04,.62],[-.16,.84],[.04,1]],
 [[.5,0],[.24,.26],[-.06,.42],[.1,.6],[.36,.88],[.2,1]],
 [[-.1,0],[.1,.24],[-.1,.42],[.5,.74],[.16,.88],[.26,1]]]
const H=54,P=58.4,TOP=70
// row, from, to, break left, depth, break right, depth (0 = sawn), tilt after the blast, nail
function plank(row,a,b,ka=0,da=0,kb=0,db=0,tilt=0,nail=(a+b)/2){
 const y=TOP+row*P
 const side=(set,x,k,d,dir)=>d?set[k].map(q=>[x+dir*q[0]*d,y+q[1]*H]):[[x,y],[x+dir*2,y+H]]
 const shape=set=>poly([...side(set,a,ka,da,-1).reverse(),...side(set,b,kb,db,1)])
 let slits=''
 for(let n=0;n<4;n++){
  const x=a+14+chance(row*7+n*3+a)*max(10,b-a-90),yy=y+11+n*10+chance(row+n*5)*4,l=34+chance(row*3+n+b)*86
  slits+=`M${x} ${yy}Q${x+l*.4} ${yy-1.8} ${x+l} ${yy+1}Q${x+l*.5} ${yy+2.4} ${x} ${yy}Z`
 }
 const chip=b-a>90?[chance(row*5+a),chance(row*11+b)].map((v,i)=>{const x=a+30+v*(b-a-80),e=i?y+H:y,d=i?-1:1,w=16+20*chance(row+i*3+a);return `M${x} ${e}L${x+w*.2} ${e+6*d}L${x+w*.55} ${e+4*d}L${x+w*.7} ${e+9*d}L${x+w} ${e}Z`}).join(''):''
 return {row,a,b,da,db,y,tilt,nail,slits,chip,raw:shape(breaks),face:shape(paints),col:coat[((row*2+(a>400?1:0))%3+3)%3]}
}
const ends={2:[0,0,1,34],5:[2,24,0,0],7:[0,0,1,30]}
const intact=[[150,640],[204,684],[122,702],[158,664],[94,706],[132,726],[80,690],[118,716],[98,668],[126,690],[90,712],[140,676],[104,700]]
 .map(([a,b],i)=>plank(i-1,a,b,...(ends[i-1]||[])))
const stay=[
 plank(0,204,684,0,0,0,0,.006,400),
 plank(3,94,330,0,0,3,46,-.006,110),plank(3,598,706,0,40,0,0,-.03,700),
 plank(4,132,306,0,0,1,50,.008,150),plank(4,616,726,1,44,0,0,.012,710),
 plank(5,80,310,2,24,0,46,-.008,120),plank(5,600,690,2,38,0,0,.13,684),
 plank(6,118,330,0,0,2,56,.006,130),plank(6,584,716,3,46,0,0,-.012,700),
 plank(7,98,668,0,0,1,30,-.005,300)]
const breached=[plank(1,122,702,0,0,0,0,-.008,600),plank(2,158,398,0,0,2,40,.004,340),plank(2,520,664,3,44,1,34,.01,640),...stay]
const pierced=[plank(1,122,196,0,0,1,26,-.02,140),plank(1,318,702,2,34,0,0,-.008,600),
 plank(2,158,186,0,0,0,24,.012,160),plank(2,322,398,1,26,2,40,.004,340),plank(2,520,664,3,44,1,34,.01,640),...stay]
const chips=[[224,146,-170,-96,-2.2,'M-38 -6L-12 -11L20 -8L42 -10L30 0L44 7L8 9L-30 11L-24 2Z'],[284,150,34,-130,1.7,'M-30 -9L16 -10L34 -2L20 9L-26 8L-16 0Z'],[212,196,-190,-20,2.1,'M-34 -8L10 -10L36 -4L22 4L30 11L-28 9L-20 1Z'],[270,222,-120,30,-1.6,'M-36 -7L22 -9L38 1L14 9L-34 7Z'],[246,172,-140,70,2.6,'M-24 -6L18 -7L28 2L-6 8L-26 5Z'],[304,196,-10,-120,-2.4,'M-20 -6L16 -7L22 3L-12 7Z'],[236,122,-90,-140,3,'M-22 -5L12 -6L26 1L-14 6Z']]
const lightOf=list=>{const span=[];for(const b of list){const s=span[b.row+1]||(span[b.row+1]=[999,0]);s[0]=min(s[0],b.a);s[1]=max(s[1],b.b)}
 return span.map(([a,b],i)=>{const y=TOP+(i-1)*P,n=span[i+1];return `M${a+9} ${y+6}H${b-9}V${y+H-2}H${a+9}Z`+(n?`M${max(a,n[0])+9} ${y+H-2}H${min(b,n[1])-9}V${y+P+6}H${max(a,n[0])+9}Z`:'')}).join('')}
const roomBefore=lightOf(intact),roomAfter=lightOf(breached)
const brush='M-292 -16L-270 -14L-278 -7L-300 -5L-274 -1L-296 6L-272 8L-284 15L-254 19L264 18L286 20L274 12L300 9L278 4L304 -1L280 -5L296 -11L270 -12L278 -18L-254 -20Z'

// ---- ears: a line with a width on either side, rounded at the tip
function spine(pts,n=48){
 const out=[],m=pts.length-1
 for(let i=0;i<=n;i++){
  const f=i/n*m,k=min(m-1,floor(f)),u=f-k,p=[pts[max(0,k-1)],pts[k],pts[k+1],pts[min(m,k+2)]]
  out.push([0,1].map(d=>.5*(2*p[1][d]+(p[2][d]-p[0][d])*u+(2*p[0][d]-5*p[1][d]+4*p[2][d]-p[3][d])*u*u+(3*p[1][d]-p[0][d]-3*p[2][d]+p[3][d])*u*u*u)))
 }
 return out
}
const prof=(list,v)=>{if(v<=list[0][0])return list[0][1];for(let i=1;i<list.length;i++)if(v<=list[i][0]){const [a,x]=list[i-1],[b,y]=list[i],u=(v-a)/(b-a);return x+(y-x)*u*u*(3-2*u)}return list[list.length-1][1]}
// out = 1: all of the ear is on the line. Less: it has been pulled back along it.
function ear(line,l,r,from=0,to=1,out=1){
 const n=line.length-1,L=[],R=[],steps=44
 for(let i=0;i<=steps;i++){
  const w=from+(to-from)*i/steps,v=w-(1-out);if(v<0)continue
  const f=min(n-1e-3,v*n),k=floor(f),u=f-k,a=line[max(0,k-1)],b=line[min(n,k+2)],x=line[k][0]+(line[k+1][0]-line[k][0])*u,y=line[k][1]+(line[k+1][1]-line[k][1])*u
  const h=hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/h,ny=(a[0]-b[0])/h,q=(w-from)/(to-from),cap=q>.86?sqrt(max(0,1-((q-.86)/.14)**2)):1
  L.push([x+nx*prof(l,q)*cap,y+ny*prof(l,q)*cap]);R.push([x-nx*prof(r,q)*cap,y-ny*prof(r,q)*cap])
 }
 return L.length>1?poly([...L,...R.reverse()]):''
}
const hang=[[398,250],[350,212],[300,186],[250,170],[206,180],[178,220],[166,282],[168,350],[182,418]]
const thrust=[[398,250],[350,214],[300,186],[254,164],[210,144],[168,128],[132,116],[98,106],[66,98]]
const wide=[[0,24],[.35,27],[.62,34],[.84,36],[1,30]]
const hood='M0 -116C44 -116 80 -96 97 -62C110 -34 111 0 102 32C92 64 66 98 36 111C14 115 -14 115 -36 111C-66 98 -92 64 -102 32C-111 0 -110 -34 -97 -62C-80 -96 -44 -116 0 -116Z'

// ---- the title: one heavy slanted word against a lighter upright one, both on one line
const G={
S:[56,'M56 27L34.6 32V25C34.6 20.6 32.4 18.6 28 18.6C23.6 18.6 21.6 20.6 21.6 25C21.6 30 23 32 28 36.4L39.5 46C50.5 55 56 61.5 56 74.5C56 91.5 46 100 28 100C10 100 0 91.5 0 75V72L21.5 67V75C21.5 79.4 23.6 81.4 28 81.4C32.4 81.4 34.4 79.4 34.4 75C34.4 70.5 33 68.4 28 64.2L16.5 54.6C5.5 45.5 0 39 0 26C0 8.6 10 0 28 0C46 0 56 8.6 56 25Z'],
O:[57,'M28.5 0C47 0 57 9 57 27V73C57 91 47 100 28.5 100C10 100 0 91 0 73V27C0 9 10 0 28.5 0ZM28.5 18.6C24 18.6 22 20.8 22 26V74C22 79.2 24 81.4 28.5 81.4C33 81.4 35 79.2 35 74V26C35 20.8 33 18.6 28.5 18.6Z'],
R:[59,'M0 0H29C48 0 57.5 9 57.5 27V33C57.5 44.5 53.5 51.5 45.5 55L59.5 100H36L24.5 60.5H22V100H0ZM22 18.6V42H27.5C33.4 42 35.5 39.6 35.5 34V26.6C35.5 21 33.4 18.6 27.5 18.6Z'],
A:[66,'M7.6 61.2L19.5 0H46.5L55 43.6L36 50L33 35L29.2 52.2Z M5.2 73.4L57.4 56L66 100H43L40.2 82H25.8L23 100H0Z']}
const up={s:[54,'M54 29.5H35.2V25.5C35.2 18.8 32.8 15.6 27 15.6C21.2 15.6 18.9 18.4 18.9 24.4C18.9 30 20.8 32.6 26 36.8L38 46.4C49 55 54 62 54 75C54 91.6 44.5 100 27 100C9.5 100 0 91.6 0 74.5V69H18.8V74.5C18.8 81.2 21.2 84.4 27 84.4C32.8 84.4 35.1 81.6 35.1 75.6C35.1 70 33.2 67.4 28 63.2L16 53.6C5 45 0 38 0 25C0 8.4 9.5 0 27 0C44.5 0 54 8.4 54 25.5Z'],
t:[50,'M0 0H50V16H34.5V100H15.5V16H0Z'],u:[54,'M0 0H19V74C19 81.2 21.4 84.4 27 84.4C32.6 84.4 35 81.2 35 74V0H54V74.5C54 91.6 44.5 100 27 100C9.5 100 0 91.6 0 74.5Z']}
// D and O stand close together until the I drops in between them
const upD='M0 0H27C44.8 0 54 8.6 54 26V74C54 91.4 44.8 100 27 100H0ZM19 15.6V84.4H26.5C32.6 84.4 35 81.4 35 74.5V25.5C35 18.6 32.6 15.6 26.5 15.6Z'
const upO='M27 0C44.8 0 54 8.6 54 26V74C54 91.4 44.8 100 27 100C9.2 100 0 91.4 0 74V26C0 8.6 9.2 0 27 0ZM27 15.6C21.6 15.6 19 18.8 19 26V74C19 81.2 21.6 84.4 27 84.4C32.4 84.4 35 81.2 35 74V26C35 18.8 32.4 15.6 27 15.6Z'

// At rest it watches through the gap: the lamp inside sways, dust drifts through the beams. Every five seconds
// a red laser dot creeps up the boards to the hanging ear, and ear and head duck. The three shots are fired once,
// their holes stay. Leaving, it straightens up and lays the ear back.
export const rest=.7
const ROUND=2.2,DOT=[[2.1,112,506],[2.32,166,436],[2.46,150,392],[2.62,186,318],[2.76,204,250],[2.88,226,206],[2.96,228,206],[3.14,262,214],[3.3,316,232]]
export function paint({c,at,cut,clip,crop,fade,fill:tone,s,ease},t,now=t){
 const T=now<rest?t:rest+(now-rest)%ROUND,later=now>rest+ROUND,bye=s(t,.79,.85)*(1-s(t,.92,.985)),look=s(T,1.6,1.7)*(1-s(T,1.98,2.08)),alive=s(t,.56,rest)
 // The boards and the mask keep their colours on a light page, only the title (`tone`) turns dark there.
 const fill=(q,col)=>{c.fillStyle=col;c.fill(typeof q==='string'?new Path2D(q):q,'evenodd')}
 const oval=(x,y,a,b,col)=>{if(a<=0||b<=0)return;c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
 const line2=(col,w,fn)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();fn();c.stroke()}
 const seg=(x,y,X,Y,col,w)=>line2(col,w,()=>{c.moveTo(x,y);c.lineTo(X,Y)}),arc=(x,y,r,a,b,col,w)=>line2(col,w,()=>c.arc(x,y,r,a,b))
 const u=c.canvas.width/800;c.setTransform(u,0,0,u,0,0)
 const since=t-BANG,open=since>=0
 // value that overshoots and settles
 const spring=(from,rate=46,damp=16)=>T<=from?0:1-exp(-(T-from)*damp)*cos((T-from)*rate)
 const kick=(from,rate=90,damp=24)=>now<=from?0:exp(-(now-from)*damp)*sin((now-from)*rate)
 const lerp=(a,b,k)=>a+(b-a)*k

 // ---- the lit room, slightly transparent: the shader finds the opening by that
 clip(open?roomAfter:roomBefore,()=>at(440,open?300:400,0,()=>{
  const g=c.createRadialGradient(10,-40,8,0,0,open?262:420)
  for(const [o,q] of [[0,'#fff6dc'],[.24,'#ffd98f'],[.5,'#f3a03c'],[.76,'#a84f17'],[.92,'#451f0f'],[1,'#1d130f']])g.addColorStop(o,q)
  c.fillStyle=g;c.globalAlpha=.9;c.fillRect(-400,-400,800,800);c.globalAlpha=1
 },open?1.14:1,1))

 // ---- who is in there
 const rise=ease((t-.235)/.115),push=t<.318?0:1-exp(-(t-.318)*24)*cos((t-.318)*40)
 const duck=s(T,.752,.785)-s(T,.86,.94),front=t>.328
 const hx=440-3*duck+10*look,hy=326+235*(1-rise)+15*duck-10*bye+2.4*alive*sin(now*5.2+1),hs=1.13*(.68+.32*push)*(1-.02*duck)
 const lean=.07-.09*look+.05*sin(now*5)*s(t,.5,.6)*(1-duck)-.05*(1-push)-.05*duck
 const inWall=fn=>clip('M60 0H740V527H60Z',fn)
 const boards=!open?intact:t<PUNCH?breached:pierced
 const jolt=b=>{
  if(!open)return [0,0,0]
  const way=b.nail<440?-1:1,k=exp(-since*17),m=kick(PUNCH,110,26)*(b.row<4&&b.b<420?1:.15)+SHOTS.reduce((v,q,i)=>v+(b.row===3+i&&b.a<300?.7*kick(q,150,60):0),0)
  const swing=b.tilt>.1?b.tilt*(1-exp(-since*9)*cos(since*44)):b.tilt*(1-k)
  return [way*7*k*sin(since*120+b.row)+m*3,(b.row<3?-5:4)*k*sin(since*105+b.a),swing+.02*k*sin(since*95+b.row*2)*way+m*.012]
 }
 const place=(b,fn)=>{const [x,y,a]=jolt(b);at(b.nail+x,b.y+H/2+y,a,()=>at(-b.nail,-b.y-H/2,0,fn))}
 const drawBoard=b=>{
  fill(b.raw,wood);fill(b.face,b.col)
  clip(b.face,()=>{fill(b.slits,under);fill(`M20 ${b.y}H780V${b.y+4}H20Z`,edge);fill(`M20 ${b.y+H-6}H780V${b.y+H}H20Z`,under);if(b.chip)fill(b.chip,bare)
   for(const [q,from] of [[.66,.07],[PI-.66,.108]]){const k=s(t,from,from+.032);if(k>0)at(440,336,q,()=>crop(-310,-30,620*k,60,()=>fill(brush,mark)))}
  })
  if(!b.da)for(const f of [.3,.7])oval(b.a+15,b.y+H*f,3.2,3.2,dark)
  if(!b.db)for(const f of [.3,.7])oval(b.b-15,b.y+H*f,3.2,3.2,dark)
 }

 // ---- the left ear
 const reach=.16+.84*ease((t-PUNCH)/.05)*(1-s(T,.742,.782))+(T>.84?.26*s(T,.845,.868)+.58*s(T,.897,.94):0)
 const flop=T<.8?(later?1:spring(PUNCH+.018,40,13)):.12*s(T,.845,.87)+spring(.905,40,17)*.88
 const sway=11*sin(now*6.5)*s(t,.52,.6)*(1-duck)
 const line=spine(hang.map((p,i)=>{const v=i/8,q=thrust[i],near=max(0,1-v*3.2);return [lerp(q[0],p[0],flop)+sway*v*v+(hx-440)*near,lerp(q[1],p[1],flop)+(hy-326)*near]}))
 const lop=ear(line,wide,wide,0,1,reach),lopIn=ear(line,[[0,0],[.3,14],[.7,20],[1,14]],[[0,0],[.3,10],[.7,18],[1,14]],.42,.965,reach)
 const leftSide=boards.filter(b=>b.b<332),rightSide=boards.filter(b=>b.b>=332)

 // ---- head, right ear, bow
 const tilts=[62,52,37,18].map((a,i)=>{
  const w=t-.322-i*.017,whip=w<0?0:1-exp(-w*13)*cos(w*41)
  return (a-[70,88,100,112][i]*(1-whip)-[10,18,24,20][i]*(s(T,.755+i*.008,.79+i*.008)-s(T,.87+i*.012,.94+i*.012))+[2,4,7,11][i]*sin(now*5.6-i*.5)*s(t,.5,.62)+[3,6,9,11][i]*bye-[0,5,11,19][i]*(T>1.56?exp((1.56-T)*13)*sin((T-1.56)*58):0))*PI/180
 })
 const chain=[[42,-78]];tilts.forEach((a,i)=>{const [x,y]=chain[i],l=[59,58,53,44][i];chain.push([x+cos(a)*l,y-sin(a)*l])})
 const rabbit=()=>{
  at(hx+6,hy+166*hs/1.13,.05+.09*kick(.345,38,11),()=>{
   fill('M-88 -36L-10 -8L-10 8L-88 36L-76 0Z',white);fill('M88 -36L10 -8L10 8L88 36L76 0Z',white)
   fill('M-14 -16L14 -16L5 0L14 16L-14 16L-5 0Z',steel)
  },hs/1.13)
  at(hx,hy,lean,()=>{
   const e=spine(chain)
   fill(ear(e,[[0,27],[.35,32],[.66,40],[.86,36],[1,28]],[[0,28],[.35,31],[.66,36],[.86,32],[1,28]]),dark)
   fill(ear(e,[[0,0],[.4,16],[.75,20],[1,12]],[[0,0],[.4,12],[.75,16],[1,12]],.18,.955),lit)
   fill(hood,dark)
   clip(hood,()=>{for(const j of [-1,1]){fill(`M${j*70} -40L${j*120} -62L${j*122} -45L${j*72} -22Z`,iron);fill(`M${j*70} 28L${j*120} 46L${j*114} 62L${j*66} 44Z`,iron)}fill('M-7 -72H7V-120H-7Z',iron)})
   fill('M-80 -52L-42 -74L42 -74L80 -52L90 -14L84 26L64 58L46 90L24 98L-24 98L-46 90L-64 58L-84 26L-90 -14Z',mid)
   fill('M-80 -52L-42 -74L-16 -74L-18 -50L-60 -40L-90 -14Z',lit)
   fill('M-14 -74L14 -74L16 -52L8 -6L20 22L44 44L36 84L18 94L-18 94L-36 84L-44 44L-20 22L-8 -6L-16 -52Z',dark)
   fill('M-10 -70L4 -70L4 -48L-2 -4L6 20L-18 24L-6 -4L-12 -50Z',lit)
   at(-84,66,.66,()=>{fill('M-33 -44H33V26H-33Z',dark);fill('M-27 -26H27V-19H-27ZM-27 -12H27V-5H-27Z',iron);oval(0,28,37,23,dark);oval(0,30,30,16.5,steel);oval(0,30,20,10.5,dark);seg(-12,30,12,30,iron,3)},.96)
   for(const j of [-1,1])at(47*j,-10,0,()=>{
    oval(0,0,44,44,dark);oval(0,0,37.5,37.5,iron);arc(0,0,35,2.7,5.2,steel,5);oval(0,0,32,32,dark)
    clip('M-32 0A32 32 0 1 1 32 0A32 32 0 1 1 -32 0Z',()=>fill('M-40 -8L-2 -40H16L-34 16Z',mid))
    for(const q of [-1,1])at(0,0,q*.785,()=>fill('M-5 -30L5 -30L5.6 30L-5.6 30Z',yellow))
   })
   fill('M-13 30L13 30L7 40L0 45L-7 40Z',steel)
   for(const j of [-1,1]){fill(`M${j*22} 54L${j*17} 50L${j*2} 53V82L${j*16} 82L${j*22} 76Z`,iron);fill(`M${j*22} 54L${j*17} 50L${j*2} 53V57L${j*17} 54L${j*22} 58Z`,steel);for(const y of [62,69,76])fill(`M${j*6} ${y}H${j*18}V${y+3}H${j*6}Z`,dark)}
  },hs)
 }

 // ---- back to front
 if(open&&rise>0){
  inWall(()=>at(hx-440,235*(1-rise)+10*duck,0,()=>{
   fill('M398 430H492L530 462L584 484L600 526V760H292V526L304 488L362 464Z',dark)
   fill('M392 470L420 452L424 526H380ZM500 470L472 452L470 526H514Z',mid)
  }))
  if(!front)inWall(rabbit)
 }
 for(const b of leftSide)place(b,()=>drawBoard(b))
 if(t>PUNCH-.01){
  fade(.5,()=>{for(const b of leftSide)place(b,()=>clip(b.face,()=>clip('M0 184H270V480H0Z',()=>at(18,16,0,()=>fill(lop,'#0a1118')))))})
  fill(lop,dark);fill(lopIn,lit)
 }
 for(const b of rightSide)place(b,()=>drawBoard(b))
 // three shots walk along the boards towards the ear
 ;[[296,272],[262,328],[232,386]].forEach(([x,y],i)=>{
  if(now<SHOTS[i])return
  const k=min(1,(now-SHOTS[i])/.012)
  at(x,y,i*1.3,()=>{fill('M-18 -3L-8 -10L-3 -17L5 -10L16 -9L11 0L18 7L8 10L2 16L-6 9L-15 10L-10 1Z',wood);const hole='M-9 -3L-4 -8L5 -7L9 0L6 7L-3 8L-8 4Z';cut(()=>fill(hole));fade(.9,()=>fill(hole,'#ffd98f'))},k)
 })
 if(open&&front)rabbit()
 // ---- the laser of whoever stands outside; it only shows on what it hits
 {const q=T<1.2?T+ROUND:T,seen=now<rest?s(t,.6,.66):s(q,2.1,2.18)*(1-s(q,3.16,3.28))
  if(seen>0){
   let [,x,y]=DOT[0];for(const [i,[z,X,Y]] of DOT.slice(1).entries()){const k=s(q,DOT[i][0],z);x=lerp(x,X,k);y=lerp(y,Y,k)}
   x+=2.2*sin(now*17);y+=2.6*sin(now*13+1)
   c.save();c.globalCompositeOperation='source-atop';c.beginPath();c.rect(0,0,800,545);c.clip()
   const g=c.createLinearGradient(x,y,x-150,y+190);g.addColorStop(0,'#ff2b1c');g.addColorStop(1,'#ff2b1c00')
   c.globalAlpha=.5*seen;c.strokeStyle=g;c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-150,y+190);c.stroke()
   for(const [r,a,col] of [[17,.22,'#ff2b1c'],[11,.4,'#ff2b1c'],[6.6,1,'#ff3a24'],[3,1,'#ffe2d6']]){c.globalAlpha=a*seen;oval(x,y,r,r,col)}
   c.restore()
  }}

 // ---- what the ear knocks out
 if(t>PUNCH&&t<PUNCH+.1)chips.forEach(([x,y,X,Y,q,d],i)=>{
  const a=t-PUNCH,k=1-exp(-a*17)
  fade(1-s(a,.06,.098),()=>at(x+X*k,y+Y*k+5200*a*a,q*k,()=>{at(3,4,0,()=>fill(d,wood));fill(d,coat[i%3])},1+.35*k))
 })
 // splinters: blast, ear, shots
 const splinter=(x,y,from,n,v0,life,seed,way=0,spread=PI*2)=>{
  const a=now-from;if(a<=0||a>=life)return
  for(let i=0;i<n;i++){
   const q=way+(i/n-.5)*spread+chance(seed+i)*.5,v=v0*(.55+.9*chance(seed+i*3)),k=1-exp(-a*12)
   fade(1.5*(1-a/life),()=>at(x+cos(q)*v*k,y+sin(q)*v*k+2600*a*a,q+(chance(seed+i*7)-.5)*14*k,()=>fill(i%3?'M-13 -1.5L2 -3L15 0L1 2.5Z':'M-9 -4L5 -3L10 1L-3 4Z',i%3===1?coat[1]:wood),.6+.8*chance(seed+i*5)))
  }
 }
 splinter(440,320,BANG,22,330,.2,3)
 splinter(262,190,PUNCH,9,120,.12,40,PI,2.4)
 SHOTS.forEach((q,i)=>splinter(296-32*i,272+57*i,q,4,46,.07,60+i*9,PI*1.1,2.6))

 // ---- the title slides out from behind a line of light; the line then turns into the cut through the A
 const base=704,cap=135,k=cap/100,sl=.135,x0=74,join=421
 if(t>.33){
  const lineOn=s(t,.334,.356)
  const gaps=[3.4,4,1.2,0],word=['S','O','R','A'];let x=0
  const starts=word.map((g,i)=>{const v=x;x+=G[g][0]+gaps[i];return v})
  clip(`M0 540H${join}V740H0Z`,()=>at(x0,base-cap,0,()=>{c.scale(k,k);c.transform(1,0,-sl,1,sl*100,0)
   word.forEach((g,i)=>{
    const q=ease((t-.352-.012*i)/.085),dx=(1-q)*((join-x0)/k-starts[i]+6)
    if(q>0)at(starts[i]+dx,0,0,()=>{tone(G[g][1],white);if(g==='A'){const cutAt=s(t,.492,.52);if(cutAt<1)crop(60*cutAt-2,0,80,100,()=>tone('M7.6 61.2L55 43.6L57.4 56L5.2 73.4Z',white))}})
   })
  }))
  const sx=x0+(56+57+59+66+8.6+13.5)*k-6,parts=[[0,up.s[1]],[56.5,up.t[1]],[109,up.u[1]],[167,upD],[248,upO]],bar=ease((t-.474)/.03)
  clip(`M${join} 540H800V740H${join}Z`,()=>at(sx,base-100,0,()=>{parts.forEach(([x,d],i)=>{
   const q=ease((t-.352-.01*(4-i))/.085),slot=i===4?-23*(1-s(t,.462,.492)):0
   if(q>0)at(x+slot-(1-q)*(x+sx-join+i*4),0,0,()=>tone(d,white))
  });if(bar>0)tone(`M225 0H244V${100*bar}H225Z`,white)}))
  // the line itself
  if(t<.51){
   const turn=s(t,.455,.495),ax=lerp(join,x0+(starts[3]+31)*k+5,turn),ay=lerp(636,base-cap+59*k,turn),len=lerp(84,36,turn)*lineOn
   at(ax,ay-(1-lineOn)*70,lerp(0,PI/2-.3,turn),()=>tone(`M-2 ${-len}H2V${len}H-2Z`,turn<.7?white:amber))
  }
 }
}
export const shader=`
const float siegeBang=.18;
vec2 siegeSun(float t){return t<siegeBang?vec2(mix(90.,452.,smoothstep(0.,.11,t)),mix(420.,270.,smoothstep(0.,.11,t))):vec2(452.+13.*sin(now*4.4),262.+6.*sin(now*6.1));}
float siegeLevel(float t){
 if(t<siegeBang)return smoothstep(.004,.04,t)*(1.-smoothstep(.138,.15,t));
 return 1.+.9*exp(-(t-siegeBang)*15.);
}
float siegeSlit(vec2 q,float soft){
 float f=fract((q.y-70.)/58.4)*58.4,d=min(abs(f-56.2),abs(f+2.2));
 return (1.-smoothstep(max(0.,2.2-soft),2.2+soft,d))*2.6/(2.6+soft)*smoothstep(80.,150.,q.x)*(1.-smoothstep(640.,710.,q.x));
}
// The opening is painted slightly transparent; that is how it is told from everything else.
float siegeOpen(sampler2D tex,vec2 q,float lod){
 if(phase<siegeBang)return siegeSlit(q,exp2(lod));
 float d=1.-textureLod(tex,q/800.,lod).a;
 float room=1.-smoothstep(.77,1.,length((q-vec2(415.,300.))/vec2(246.,232.)));
 return smoothstep(.02,.08,d)*(1.-smoothstep(.13,.34,d))*room;
}
vec3 siegeFire(float r){return mix(mix(mix(vec3(1.,.96,.86),vec3(1.,.83,.47),smoothstep(30.,110.,r)),vec3(.97,.53,.13),smoothstep(100.,200.,r)),vec3(.34,.12,.05),smoothstep(190.,330.,r));}
vec3 siegeGlow(float v){return mix(mix(mix(mix(vec3(.10,.055,.045),vec3(.46,.12,.035),smoothstep(0.,.3,v)),vec3(.93,.36,.055),smoothstep(.25,.52,v)),vec3(1.,.72,.25),smoothstep(.48,.74,v)),vec3(1.,.97,.86),smoothstep(.7,1.,v));}
float siegePuff(vec2 q){return .55*noise(q)+.3*noise(q*2.07+5.3)+.15*noise(q*4.1+1.7);}
float siegeCoat(vec3 c){float v=c.r/max(c.b,.01);return smoothstep(.55,.6,v)*(1.-smoothstep(.8,.84,v))*smoothstep(.12,.2,dot(c,vec3(.3,.59,.11)));}
vec4 siegeLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*800.,sun=siegeSun(t);
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001),o=c;
 float level=siegeLevel(t),since=t-siegeBang;
 float hole=siegeOpen(tex,p,0.),lum=dot(c,vec3(.3,.59,.11));
 if(phase<siegeBang)hole=step(.5,hole)*step(.5,a.a);
 vec2 d=p-sun;float r=length(d*vec2(.9,1.));
 // shafts: the light travels outward through every gap
 float beam=0.,w=1.,sum=0.;
 for(int i=0;i<14;i++){
  float f=float(i)/14.;
  vec2 q=sun+d*(1.-f*.62);
  beam+=siegeOpen(tex,q,1.+3.*f)*w*exp(-length(q-sun)*.0042);sum+=w;w*=.93;
 }
 beam*=level/sum;
 float dust=siegePuff(p*.0085-vec2(now*.6,-now*.34));
 bool word=p.y>552.&&since>0.;
 if(!word&&a.a>.01){
  float yellow=smoothstep(.45,.6,c.r-c.b)*(1.-hole);
  float key=mix(1.02,.46,smoothstep(60.,560.,length((p-vec2(250.,120.))*vec2(.8,1.))));
  if(since<0.)key=mix(.62,key,.5);
  vec2 bc=p-vec2(440.,330.),way=normalize(bc+.001);
  float rr=length(bc*vec2(.93,1.08)),tongue=noise(way*4.6+9.)*.62+noise(way*13.+31.)*.38;
  float eye=yellow*smoothstep(.745,.768,c.g/max(c.r,.01));
  float paint=max(siegeCoat(c),yellow-eye);
  float reach2=tongue*(1.-.45*yellow);
  float burnt=since>0.?(1.-smoothstep(132.+reach2*78.,158.+reach2*132.,rr))*paint:0.;
  float pale=smoothstep(.86,.93,lum)*(1.-smoothstep(.03,.08,abs(c.r-c.b)));
  vec3 s=c*mix(key,1.,pale)*mix(vec3(1.),vec3(.30,.29,.30),burnt);
  float near=siegeOpen(tex,p,3.6)*.3,touch=siegeOpen(tex,p,2.6);
  for(int i=0;i<6;i++){float g=float(i)*1.047+.3;near+=siegeOpen(tex,p+vec2(cos(g),sin(g))*(i%2==0?13.:25.),3.2)*.117;}
  vec3 fire=siegeFire(r*.7)*level;
  float ink=1.-smoothstep(.1,.2,lum);
  s+=(c*1.1+.05)*fire*(near*1.15+touch*.75)*(1.-pale*.6);
  s+=ink*vec3(1.,.62,.27)*level*(smoothstep(.12,.62,siegeOpen(tex,p,2.2))*.75+siegeOpen(tex,p,3.6)*.16);
  // the mask turns away from a cold light at the upper left
  vec2 hd=(p-vec2(440.,328.))/122.;float ball=sat(1.-dot(hd,hd));
  s+=ink*vec3(.10,.15,.20)*smoothstep(.36,.46,t)*sat(ball*2.5)*pow(sat(dot(hd,vec2(-.62,-.72))*1.1+.25),2.);
  s=mix(s,c*mix(key,1.,.75)*mix(1.,.45,burnt),yellow*.8);
  vec3 g=siegeFire(r)*(.98+.7*(dust-.5))*min(level,1.3);
  o=mix(s,g,hole);
 }
 if(light&&word)o=mix(o,vec3(.075,.11,.15),smoothstep(.55,.85,lum));
 float al=max(a.a,hole*min(1.,level*2.));
 vec4 col=vec4(o*al,al);
 float dark2=1.-smoothstep(.12,.24,lum);
 float m=sat(beam*(.35+.9*dust)*smoothstep(400.,90.,r)*1.9*(1.-hole*.8)*smoothstep(600.,520.,p.y)*(1.-.75*dark2*a.a));
 // narrow beams out of the three shot holes
 for(int i=0;i<3;i++){
  vec2 h=i==0?vec2(296.,272.):i==1?vec2(262.,328.):vec2(232.,386.),ax=normalize(h-sun),v=p-h;
  float on=smoothstep(0.,.012,now-(i==0?.735:i==1?.752:.769)),x=dot(v,ax),y=abs(dot(v,vec2(-ax.y,ax.x))),wide=6.+x*.09;
  m+=on*step(0.,x)*(1.-smoothstep(wide*.55,wide,y))*exp(-x*.011)*.62*(.7+.6*dust)*(1.-.7*dark2*a.a);
 }
 m=sat(m);
 col.rgb=col.rgb*(1.-m*.45)+(light?vec3(1.,.70,.34):vec3(1.,.56,.17))*m*(1.-col.rgb*.6);col.a=max(col.a,light?m:m*.8);
 // the charge: fire first, then what it leaves hanging in the air
 if(since>0.&&since<.3){
  vec2 bc=p-vec2(440.,322.);float rr=length(bc*vec2(.9,1.04));
  vec2 drift=normalize(bc+.01)*since*4.;
  float puff=siegePuff(bc*.0125-drift+3.),fine=siegePuff(bc*.03-drift*1.6+8.);
  float size=60.+215.*(1.-exp(-since*24.));
  float edge2=rr+(puff-.5)*210.+(fine-.5)*50.;
  float body=1.-smoothstep(size*.72,size,edge2);
  float heat=exp(-since*19.),haze=exp(-since*10.)*(1.-smoothstep(.2,.3,since));
  float core=sat(heat*1.9-edge2/size*.75);
  float warmth=sat(core*.8+heat*.55+(.30-.0011*rr+(puff-.5)*1.5)*(1.-heat));
  float clearing=smoothstep(.05,.13,since);
  float over=mix(1.,.12+.6*hole+.45*siegeCoat(c)*(1.-smoothstep(150.,330.,rr)*.4),clearing);
  float al2=body*sat(heat*1.7+haze*.9)*over;
  vec3 f=siegeGlow(warmth);
  col=vec4(f*al2,al2)+col*(1.-al2);
 }
 return col;
}
vec2 siegeSite(vec2 g){return g+.5+.74*(vec2(hash(g+3.1),hash(g.yx+7.7))-.5);}
vec3 siegeCell(vec2 q){
 vec2 g=floor(q),best=g;float d=9.,e=9.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){
  vec2 h=g+vec2(x,y);float l=length(q-siegeSite(h));
  if(l<d){e=d;d=l;best=h;}else e=min(e,l);
 }
 return vec3(best,e-d);
}
float siegeCross(vec2 q){q-=vec2(440.,336.);float a=abs(dot(q,vec2(-.613,.790))),b=abs(dot(q,vec2(.613,.790)));return step(min(a,b),17.)*step(length(q),292.);}
vec4 siegeCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 vec4 old=textureLod(prevMap,uv,0.),base=siegeLayer(liveMap,uv,t);
 float since=t-siegeBang;
 if(since<0.){
  // a torch comes on behind the old picture: it turns out to be painted on boards
  float f=fract((q.y-70.)/58.4)*58.4,gap=min(abs(f-56.2),abs(f+2.2)),go=sat(t/.1);
  float D=length(q-siegeSun(t))+gap*7.,R=1250.*go*go+40.*go;
  float vis=(1.-smoothstep(R-260.,R,D))*smoothstep(0.,.02,t);
  vec4 raw=textureLod(liveMap,uv,0.);vec3 c=raw.rgb/max(raw.a,.001);
  float hole=step(.5,siegeSlit(q,1.)),mk=smoothstep(.45,.6,c.r-c.b)*(1.-hole);
  float shade=sat(dot(base.rgb,vec3(.3,.59,.11))/max(.05,dot(c,vec3(.3,.59,.11))));
  float grain=mix(1.,smoothstep(.18,.42,dot(c,vec3(.3,.59,.11))),.8);
  vec4 pic=old*(1.-hole*vis)*(1.-mk*vis);
  pic.rgb*=mix(1.,(.45+.75*shade)*grain,vis);
  base*=vis;
  return pic+base*(1.-pic.a);
 }
 vec4 col=base;
 vec2 bc=q-vec2(440.,330.);float rr=length(bc),front=since*2900.;
 // old paint still on the boards flakes off as the shock passes
 float age=max(0.,front-rr)/2900.;
 vec4 raw=textureLod(liveMap,uv,0.);vec3 rc=raw.rgb/max(raw.a,.001);
 {vec2 way=normalize(bc+.01),from=q-way*(age*700.+age*age*5200.);
  vec4 there=textureLod(liveMap,from/800.,0.);
  float board=siegeCoat(there.rgb/max(there.a,.001))*step(from.y,538.)*step(12.+58.,from.y);
  vec3 cell=siegeCell(from/vec2(52.,10.));
  float seed=hash(cell.xy+5.),own=sat(age*17.*(.7+.8*seed));
  float keep=smoothstep(own*.55-.02,own*.55+.05,cell.z)*(1.-smoothstep(.7,1.,own));
  vec4 flake=textureLod(prevMap,from/800.,0.)*mix(1.,keep,step(.0001,age))*board;
  flake.rgb*=.72;
  col=flake+col*(1.-flake.a);
 }
 // the boards that were in the way
 float best=0.;vec2 at=vec2(0.),size=vec2(0.),face=vec2(0.),mine=vec2(0.);float own=0.,late=0.,lowest=0.;
 for(int i=0;i<18;i++){
  float row,L,R,n,j;bool low=i>12;
  if(i<1){row=2.;L=398.;R=520.;n=1.;j=0.;}
  else if(i<13){int g=(i-1)/3;row=3.+float(g);j=float((i-1)%3);n=3.;L=g==0?330.:g==1?306.:g==2?310.:330.;R=g==0?598.:g==1?616.:g==2?600.:584.;}
  else{int g=i-13;row=g<4?8.+float(g):-1.;j=0.;n=1.;L=g==0?126.:g==1?90.:g==2?140.:g==3?104.:150.;R=g==0?690.:g==1?712.:g==2?676.:g==3?700.:640.;}
  float s1=hash(vec2(i,3.)),s2=hash(vec2(i,11.)),s3=hash(vec2(i,17.));
  float wd=(R-L)/n;vec2 c0=vec2(L+wd*(j+.5),97.+58.4*row),out2=c0-vec2(440.,320.);
  float a=max(0.,since-length(out2)/9000.),u=1.-exp(-a*13.);
  vec2 mv;float z,turn;
  if(low){
   // whole boards come off at one end, then drop
   float side=mod(row,2.)<.5?1.:-1.,fall=row<0.?-1.:1.;
   mv=vec2(side*60.*u,fall*(70.*u+21000.*a*a*(.75+.5*s1)));z=1.+.16*u;turn=side*(.2+.35*s2)*sat(a*8.)*fall;
  }else{
   mv=normalize(out2+vec2(s1-.5,s2-.5)*90.)*(400.+420.*s2)*u+vec2(0.,8000.*a*a);z=1.+(.25+1.25*s3)*u;turn=(s1-.5)*8.*u;
  }
  vec2 v=q-c0-mv;v=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*v/z;
  float jag=low?0.:(abs(fract(v.y*.043+s1*4.)*2.-1.)-.5)*17.+(abs(fract(v.y*.11+s2*4.)*2.-1.)-.5)*8.;
  if(abs(v.y)>27.||abs(v.x)>wd*.5+jag*sign(v.x)+1.)continue;
  if(z+s3*.01>best){best=z+s3*.01;at=c0+v;mine=v;size=vec2(wd*.5+jag*sign(v.x)-abs(v.x),27.-abs(v.y));own=s1;late=a;lowest=low?1.:0.;vec2 e=size.x<size.y?vec2(sign(v.x),0.):vec2(0.,sign(v.y));face=vec2(dot(mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*e,normalize(vec2(440.,320.)-c0-mv+.01)),0.);}
 }
 if(best>0.){
  vec4 pic=textureLod(prevMap,at/800.,0.);
  vec3 b=mix(vec3(.42,.52,.62),vec3(.48,.58,.67),own);
  float yy=fract((at.y-70.)/58.4)*58.4;
  b=mix(b,vec3(.62,.71,.79),1.-smoothstep(3.,5.,yy));b=mix(b,vec3(.26,.35,.42),smoothstep(47.,49.,yy));
  if(lowest>.5){
   float x0=size.x,yn=min(abs(mine.y-10.8),abs(mine.y+10.8));
   for(int i=0;i<4;i++){float h1=hash(vec2(i,own*50.)),y1=-16.+float(i)*10.,xs=(h1-.5)*380.;b=mix(b,vec3(.26,.34,.41),(1.-smoothstep(.4,1.5,abs(mine.y-y1)))*(1.-smoothstep(30.,44.,abs(mine.x-xs))));}
   b=mix(b,vec3(.06,.1,.13),1.-smoothstep(2.4,3.6,length(vec2(x0-15.,yn))));
  }
  b=mix(b,pic.rgb/max(pic.a,.001)*mix(1.,1.45,lowest),pic.a);
  b=mix(b,vec3(.93,.69,.12),siegeCross(at));
  if(size.x<9.&&lowest<.5)b=vec3(.81,.66,.49);
  float heat=exp(-late*15.);
  b*=mix(.42+.3*heat,.52,lowest);
  b+=(1.-lowest)*vec3(1.,.52,.14)*(1.-smoothstep(0.,7.,min(size.x,size.y)))*(.15+1.25*heat)*(.12+.88*smoothstep(-.1,.8,face.x));
  float al=mix(1.-smoothstep(.085,.12,late),1.-smoothstep(.105,.14,late),lowest);al*=1.-smoothstep(.14,.158,since);
  col=vec4(b*al,al)+col*(1.-al);
 }
 return mix(col,base,smoothstep(.97,1.,k));
}
`
// Without WebGL: the torch uncovers the wall, the old logo is the paint on it. The charge throws it off board by board.
export function enter2d(c,old,live,k){
 const t=overlap*k,since=t-BANG,d=old.width/800,step=(x,a,b)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
 c.scale(c.canvas.width/800,c.canvas.width/800)
 if(since<0){
  const go=min(1,t/.1),lamp=new Path2D();lamp.arc(90+362*go,420-150*go,1250*go*go+40*go,0,2*PI)
  c.save();c.clip(lamp);c.drawImage(live,0,0,800,800);c.restore();c.drawImage(old,0,0,800,800)
  for(const [q,from] of [[.66,.07],[PI-.66,.108]]){
   const go2=step(t,from,from+.032);if(go2<=0)continue
   c.save();c.translate(440,336);c.rotate(q);const room=new Path2D();room.rect(-310,-30,620*go2,60);c.clip(room);c.fillStyle=mark;c.fill(new Path2D(brush));c.restore()
  }
  return
 }
 c.drawImage(live,0,0,800,800)
 for(let i=-1;i<13;i++){
  const y=TOP+i*P,way=y+27<320?-1:1,a=max(0,since-abs(y-293)/9000),q=1-exp(-a*13),side=i%2?1:-1,show=1-step(a,.05,.12)
  if(show<=0)continue
  c.save();c.globalAlpha=show;c.translate(400+side*70*q,y+27+way*(80*q+15000*a*a));c.rotate(side*way*.5*min(1,a*8));c.translate(-400,-y-27)
  c.drawImage(old,0,max(0,y)*d,800*d,P*d,0,max(0,y),800,P);c.restore()
 }
 const heat=exp(-since*19),r=60+215*(1-exp(-since*24)),g=c.createRadialGradient(440,322,0,440,322,r)
 for(const [o,q] of [[0,'#fff6dc'],[.45,'#ffc65c'],[.75,'#ee5c10'],[1,'#74200a']])g.addColorStop(o,q)
 c.globalAlpha=min(1,heat*1.5);c.fillStyle=g;c.beginPath()
 for(let i=0;i<40;i++){const a=i*PI/20,q=r*(i%2?.74+.1*chance(i):.92+.16*chance(i+9));c.lineTo(440+q*cos(a),322+q*sin(a))}
 c.fill()
}
