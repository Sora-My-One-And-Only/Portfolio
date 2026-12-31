// One figure with two readings. Left as it is alive: ink, wind, curves.
// Wherever a square lies on it, the same figure is read inverted, as a machine: stone, rivets, steps.
export const notes={
 idea:'同一只兔子有两种读法：左边还活着，是墨、是风、是曲线；方块压到哪里，哪里就翻成反相，变成机械，只会一格一格地动。小箭头飞进来骇入旧标志，圆弹打中的地方翻出方格，旧图变成反相，再变成新的兔子；接着一面方块墙从右边压进来，把右耳一格一格扳直。停住以后，左耳和布带一直在风里摆，右边只随齿轮走：每走一齿，断口的方块滑一格，墙顶的方块升一级、变小，最后成为火星；机器镜头隔几秒眨一次眼。',
 research:'标题：在官方标题上量过，竖笔约为大写字高的 .17，细线约 .08，A 平顶，R 的碗口由斜笔收住，O 里有中心点；右半边被方块从左下斜着断开，字从墙上镂空。界面：制作组的文章讲过，菜单用米色、细网格和暗橙红，骇入画面用同一套配色；机械生物会用镜头盖眨眼，动作像鸟一样一顿一顿。取舍：不画人物、剑和机械生物，只留遮眼布、齿轮和方块。没有查到标题的设计者。',
 sources:['https://www.platinumgames.com/official-blog/article/9624','https://www.platinumgames.com/official-blog/article/9863','https://www.platinumgames.com/official-blog/article/9581','https://store.steampowered.com/app/524220/']
}
export const overlap=.36
export const legibleAt=.62
export const rest=.73
export const fit=.92
const {sin,cos,PI,pow,max,min,abs,floor,atan2,hypot}=Math
const IVORY='#f0ead6',STONE='#cdc7b0',CLOTH='#8d8674',BACK='#5d5849',DEEP='#454137',EMBER='#ce664f',SHOT='#dfe6ff' // a cool ivory: the shader keeps it above both pictures
const LIGHTER='#d8d2bd',DARKER='#bdb7a1',GREY=['#b5ae99','#8d8674','#575549']
// ---------------------------------------------------------------- lettering, on a grid of 100
const path=d=>new Path2D(d),ring=(...e)=>{const p=new Path2D();for(const [x,y,a,b,r=0] of e){const q=new Path2D();q.ellipse(x,y,a,b,r,0,7);p.addPath(q)}return p}
const GLYPH={
 S:[path('M56 5L56.5 31C51 15.5 42 7 30.5 7C21.5 7 16.5 12 16.5 19C16.5 28.5 26 33.5 38 39.5C52.5 46.8 63 55.5 63 72C63 91 48 102 30.5 102C20 102 10.5 99 3 94L1 67C7 85 18 94.5 31 94.5C41 94.5 46.5 88.5 46.5 80.5C46.5 70 36.5 64.5 25 58.5C11 51.3 1 43.5 1 27C1 9.5 14 -2 30.5 -2C40 -2 49 .5 56 5Z'),64],
 O:[ring([49,50,49,52],[49,50,31.5,44.5,-.16]),98],
 R:[path('M0 0H58C78 0 89 8 89 21.5C89 33 80 39.5 64 45.5C72 56 78 70 82.5 82C85 89.5 90 96 99 100H66C71 97 72 92 70 85C66 71 58 57 51 49.5L28 57.5V86C28 94 32 98 38.5 100H-1C6 98 10 94 10 86V14C10 6 6 2 0 0ZM28 8V46.5C52 38 69.5 35 69.5 21.5C69.5 12 63 8 53 8Z'),99],
 A:[path('M30 0H66C62 2 59.5 6 61 11.5L85.5 87C88 94.5 91.5 98.5 98 100H57C64 98.5 67.5 95 65.5 88L58 62.5L28.4 74.5L24.6 84C21.5 93 25 98 32 100H-1C6.5 98 11 93 14 85.5L41.5 12.5C43 8 37 2 30 0ZM47.5 27L54.9 52L32.6 64Z'),98],
 T:[path('M3 0H71L74 27C68 15 61 12 52 12H47V86C47 94 51 98 57 100H17C23 98 27 94 27 86V12H22C13 12 6 15 0 27Z'),74],
 U:[path('M0 0H37C31 2 28.5 6 28.5 13V63C28.5 81 35 90 48 90C61 90 68 81 68 64V13C68 6 65 2 58 0H88C82 2 79.5 6 79.5 13V64C79.5 89 67 102 45 102C22 102 9 89 9 64V13C9 6 6 2 0 0Z'),88],
 D:[path('M0 0H40C73 0 91 20 91 49C91 80 71 100 38 100H0C6 98 9 94 9 87V13C9 6 6 2 0 0ZM28.5 11V89H37C58 89 71 75 71 49C71 25 58 11 38 11Z'),91],
 I:[path('M0 0H38C32 2 29 6 29 13V87C29 94 32 98 38 100H0C6 98 9.5 94 9.5 87V13C9.5 6 6 2 0 0Z'),38]}
const WORD=[['S',23.6],['O',50.36],['R',90.6],['A',130.6]]
const SECOND=(()=>{let x=73;return[...'STUDIO'].map(ch=>{const r=[ch,x];x+=GLYPH[ch][1]*.076+4.1;return r})})()
// ---------------------------------------------------------------- the figure
const HEAD=path('M96 63C79 63 68 73.5 68 89C68 101 75.5 110.5 86 117C90 119.4 93 121 96 121C113 121 125 107.5 125 91.5C125 75.5 113 63 96 63Z')
const BAND=path('M64 85.5Q80 81 96 81Q112 81 128 85.5V96.5Q114 100.5 100 101L96 103.5L92 101Q78 100.5 64 96.5Z')
const FOLDS=path('M64 88L75.5 85.6L66 89.4ZM64 91.4L74.5 91L64 92.6ZM64 94L75.5 97.4L66 93ZM87 84.2L95 85.6V87ZM88 98.6L95 96V97.6Z')
const CROSS=path('M-7 -7.5L-3.5 -7L0 -2.2L3.5 -7L7 -7.5L6.5 -4L2.2 0L6.5 4L7 7.5L3.5 7L0 2.2L-3.5 7L-7 7.5L-6.5 4L-2.2 0L-6.5 -4Z')
const LOOP=[path('M-4 .6C-8 -2.8 -13 -4.6 -17.4 -3.6C-20.6 -2.4 -20.4 1.6 -16.6 2.4C-12.6 3 -8.6 2.4 -4 .6Z'),path('M-5 2.4C-10 4.4 -14 5 -18.5 4.4C-14 6 -9.5 5.5 -5 2.4Z'),path('M0 0C-6 -6 -14 -8.5 -20 -7.5C-27 -6 -27 6 -20 7.2C-14 8 -6 5 0 0Z')]
const TOOTH=path('M-.95 -5L-.7 -6.7H.7L.95 -5Z'),SPOKE=path('M-.5 0V-4.5H.5V0Z')
const NIB=path('M0 -1.9L1.6 -2.3L7 0L1.6 2.3L0 1.9L1.2 0ZM-2.4 -1.9H-1.3V-.8H-2.4ZM-2.4 .8H-1.3V1.9H-2.4Z')
// A limb is a chain: every link turns a little further than the one before.
const chain=(x,y,len,turn,n=40)=>{const p=[];for(let i=0;i<=n;i++){const v=i/n,g=turn(v);p.push([x,y,g]);x+=len/n*sin(g);y-=len/n*cos(g)}return p}
const skin=(p,wide,shift=0,from=0,to=1,N=44)=>{const L=[],M=[]
 for(let j=0;j<=N;j++){const q=(1-cos(PI*j/N))/2,f=(from+(to-from)*q)*(p.length-1),i=min(p.length-2,floor(f)),[x,y,g]=[0,1,2].map(n=>p[i][n]+(p[i+1][n]-p[i][n])*(f-i)),w=wide(q)
  L.push([x+(shift-w)*cos(g),y+(shift-w)*sin(g)]);M.push([x+(shift+w)*cos(g),y+(shift+w)*sin(g)])}
 const o=new Path2D();[...L,...M.reverse()].forEach((a,i)=>i?o.lineTo(...a):o.moveTo(...a));o.closePath();return o}
// Width along an ear, a table smoothed so that the outline has no corners.
const EAR=[[0,.60],[.24,.86],[.46,1],[.66,.90],[.84,.60],[.95,.29],[1,0]]
const earWidth=q=>{let i=0;while(i<EAR.length-2&&q>EAR[i+1][0])i++
 const P=j=>EAR[max(0,min(EAR.length-1,j))],[a,b]=EAR[i],[c,d]=EAR[i+1],h=c-a,k=max(0,min(1,(q-a)/h)),m=(d-P(i-1)[1])/(c-P(i-1)[0])*h,n=(P(i+2)[1]-b)/(P(i+2)[0]-a)*h,k2=k*k,k3=k2*k
 return 9.6*max(0,(2*k3-3*k2+1)*b+(k3-2*k2+k)*m+(3*k2-2*k3)*d+(k3-k2)*n)}
const slit=q=>2.7*pow(max(0,sin(PI*pow(q,.72))),.8)
// ---------------------------------------------------------------- the wall, whole squares only
const WALL=[[120,12,16,8],[116,20,20,8],[116,28,28,4],[112,32,32,12],[112,44,40,12],[108,56,44,8],[104,64,56,8],[96,72,64,16],[96,88,72,32],[92,120,76,4],[84,124,84,4],[76,128,92,4],[68,132,100,36]]
const ORDER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5] // an ordered 4 x 4 screen, no chance involved
const CELLS=[];for(let y=12;y<168;y+=4)for(let x=68;x<168;x+=4)if(WALL.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)){
 const i=x>>3,j=y>>3;CELLS.push([x,y,(168-(i<<3))/100*.60+(168-(j<<3))/156*.22+ORDER[(i&3)+4*(j&3)]/16*.18])}
const WINDOWS=(()=>{const q=[[],[]];['.b...','bbb..','bab..','abb..','aabb.','baab.','.aaab','.abaa','.aaaa','.aaaa','.a.aa','.aaa.','..a.a'].forEach((r,j)=>[...r].forEach((m,i)=>m!=='.'&&q[+(m==='b')].push([130+i*8,18+j*8,4,4])));return q})()
// Squares over the border: size, tone (0 inverts, 1 light and 2 mid grey are half way), and the places they slide between.
const SORT=[
 [4,8,0,[112,24],[108,24]],[8,8,0,[104,36],[104,44]],[4,4,0,[104,52],[108,48]],[8,4,0,[100,56],[100,60]],[8,4,0,[96,64],[88,64]],
 [8,4,0,[88,76],[88,72]],[4,4,0,[96,84],[96,88]],[4,4,0,[92,96],[92,92]],[4,8,0,[92,108],[92,104]],[4,4,0,[80,116],[84,116]],
 [4,4,2,[108,24],[104,28]],[4,4,2,[100,40],[100,36]],[4,4,2,[112,44],[108,40]],[4,4,2,[92,68],[92,64]],[4,4,2,[84,120],[80,120]],
 [2,2,0,[106,46],[104,46]],[2,2,0,[98,72],[96,70]],[2,2,1,[90,104],[90,102]],[2,2,2,[114,20],[112,20]],[2,2,0,[82,122],[80,122]],
 [4,4,1,[116,16],[116,12]],[4,4,1,[108,32],[112,32]],[4,4,1,[100,52],[96,60]],[4,4,1,[88,112],[88,116]]]
// Above every step the squares are lifted off, smaller at each stop; the last stop is a spark.
const LIFT=[
 [[136,28,8],[137.5,16,5],[138.7,8,2.6],[139.6,4.5,0]],
 [[144,44,8],[144,31,8],[145.4,20.5,5.2],[146.6,13,2.8],[147,7.4,2],[148,5,0]],
 [[152,64,8],[152,51,8],[153,39.5,6],[154.2,30.5,3.6],[155,23.6,2],[156,19,0]],
 [[160,88,8],[160,75,8],[160.8,62.5,6.4],[161.8,52.6,4.4],[162.7,45,2.6],[163,38,2],[164,33,0]]]
// The clockwork: fast while the wall is being built, slow afterwards.
const TICKS=[.455,.495,.535,.575,.62],EVEN=.70,EACH=.235
const once=(x,span)=>{const q=max(0,min(1,x/span));return q*q*(3-2*q)}
const step=(now,late=0,span=.045)=>{let n=0;for(const k of TICKS)n+=once(now-k-late,span);const x=now-EVEN-late;if(x>0){const j=floor(x/EACH);n+=j+once(x-j*EACH,span)}return n}
const lapse=(now,from,span)=>{const q=(now-from)/span;return q<0?0:q-floor(q)}
// The hack: a small arrow comes in, fires five times, and ends as the cursor in front of STUDIO.
const SHOTS=[[62,72,.13],[96,40,.20],[120,84,.27],[100,140,.34],[150,60,.41]]
const ROUTE=[[-6,190,-.12],[8,172,0],[20,148,.15],[32,126,.30],[36,150,.50],[50,172,.70],[62.2,179,.93],[62.2,179,1.2]]
const route=k=>{let i=1;while(i<ROUTE.length-3&&k>ROUTE[i+1][2])i++;const [a,b,d,e]=ROUTE.slice(i-1,i+3),q=max(0,min(1,(k-b[2])/(d[2]-b[2])));return[0,1].map(n=>.5*(2*b[n]+(d[n]-a[n])*q+(2*a[n]-5*b[n]+4*d[n]-e[n])*q*q+(3*b[n]-a[n]-3*d[n]+e[n])*q*q*q))}
const negative=v=>{const [r,g,b]=v.slice(1).match(/../g).map(h=>parseInt(h,16)/255),l=1-.955*(.3*r+.59*g+.11*b);return'#'+[1,.968,.885].map(k=>Math.round(k*l*255).toString(16).padStart(2,'0')).join('')}
export function paint(tools,t,now=t){
 const {c,s}=tools,u=c.canvas.width/192;c.setTransform(u,0,0,u,0,0)
 // Browsers without WebGL show this drawing directly; by day it is then printed as its own negative.
 tools.fill('M0 0',IVORY);const day=c.fillStyle!==IVORY,ink=v=>day&&v!==EMBER?negative(v):v
 const fill=(p,col=IVORY)=>{c.fillStyle=ink(col);c.fill(p,'evenodd')}
 const line=(p,col,w)=>{c.strokeStyle=ink(col);c.lineWidth=w;c.stroke(p)}
 const cut=f=>{c.save();c.globalCompositeOperation='destination-out';f();c.restore()}
 const within=(p,f)=>{c.save();c.clip(p,'evenodd');f();c.restore()}
 const at=(x,y,a,k,f)=>{c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(k,k);f();c.restore()}
 const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p}
 const boxes=list=>{const q=new Path2D();for(const [x,y,w,h] of list)q.rect(x,y,w,h??w);return q}
 const mix=(a,b,k)=>a+(b-a)*k
 c.lineCap='butt'
 if(t<.004)return
 // ---- time
 const beat=lapse(now,.80,1.72),bye=s(t,.79,.88)*s(t,1,.93)
 const n=step(now),swing=-.17*Math.exp(-max(0,t-.16)*9)*cos((t-.16)*26),gust=max(s(beat,.05,.16)*s(beat,.46,.24),bye)
 const upright=min(1,.42*s(t,.455,.475)+.36*s(t,.495,.515)+.22*s(t,.535,.555))
 // ---- the ears: one stays in the wind, the other is straightened, stop by stop
 const alive=(lean,bend,late)=>v=>lean-.10*v-bend*pow(v,2.5)+pow(v,1.6)*(.085*sin((now-.70)*12.5-late-1.5*v)+.085*sin(late+1.5)+swing-.20*gust)
 const flow=alive(-.05,1.78,0),sister=alive(.06,1.42,.5)
 const left=chain(83.5,71,83,flow),right=chain(110,71,mix(80,68,upright),v=>mix(sister(v),.10+.10*v,upright))
 const ear=(p,o)=>{const q=skin(p,earWidth);q.addPath(skin(p,slit,o,.14,.80));return q}
 const earL=ear(left,-.8),earR=ear(right,mix(-.8,.4,upright))
 const second=t>.555,nib=t>=overlap*.93
 const letters=(list,y,k,draw)=>{for(const [ch,x] of list)at(x,y,0,k,()=>draw(GLYPH[ch][0]))}
 // ---- cloth: a bow at the temple, two tails turning over in the wind
 const tail=(x,y,len,w,g,a,b)=>{const p=chain(x,y,len,g,56);let run=[],sign=0
  const flush=()=>{if(run.length<2)return;const q=new Path2D();run.forEach(([x,y,g,h],i)=>i?q.lineTo(x-h*cos(g),y-h*sin(g)):q.moveTo(x-h*cos(g),y-h*sin(g)));for(const [x,y,g,h] of [...run].reverse())q.lineTo(x+h*cos(g),y+h*sin(g));q.closePath();const col=sign>0?CLOTH:BACK;fill(q,col);line(q,col,.6)}
  p.forEach(([X,Y,g],i)=>{const v=i/56,f=cos(a+b*v),h=w*(.42+.58*min(1,v*3))*f,m=f>=0?1:-1;if(sign&&m!==sign){run.push([X,Y,g,0]);flush();run=[[X,Y,g,0]]}sign=m;run.push([X,Y,g,abs(h)])});flush()}
 const lag=v=>(now-.70)*12.5*min(1,v*2.5),lift=.22*gust-.5*swing
 tail(61,89,52,3.1,v=>-1.60+lift*v+.62*cos(v*6.1-.1-lag(v)),.1+.35*sin((now-.70)*9),2.3)
 tail(61,94,44,2.9,v=>-1.82+lift*v+.55*cos(v*5.6+.5-lag(v)),-.2+.35*sin((now-.70)*9-.6),2.2)
 at(64,91,0,1,()=>{for(const [a,z,o] of [[1.12,1,0],[-.98,.94,1]])at(0,0,a+.05*sin((now-.70)*12.5-o)+.05*sin(o)+.10*gust*(o?-1:1),z,()=>{fill(LOOP[2],CLOTH);fill(LOOP[0],DEEP);fill(LOOP[1],BACK)})})
 // ---- first reading
 fill(earL);fill(earR);cut(()=>line(HEAD,IVORY,4.4));fill(HEAD)
 within(HEAD,()=>{fill(BAND,DEEP);fill(FOLDS,BACK)})
 at(81.5,91.3,0,.9,()=>fill(CROSS));at(110.5,91.3,0,.9,()=>fill(CROSS))
 letters(WORD,132,.36,p=>fill(p));fill(disc(68,150,2.3))
 if(second)letters(SECOND,175.2,.076,p=>fill(p))
 if(nib)at(62.2,179,0,.92,()=>fill(NIB))
 // ---- where the squares are
 const A0=.415,A1=.545,on=[],half=[[],[],[]];let run
 if(t>A0){
  if(t>A1+.03)on.push(...WALL)
  else for(const [x,y,f] of CELLS){const d=t-A0-f*(A1-A0);if(d>.022){if(run&&run[1]===y&&run[0]+run[2]===x)run[2]+=4;else on.push(run=[x,y,4,4])}else{run=0;if(d>0)half[d>.010?1:2].push([x,y,4,4])}}
 }
 SORT.forEach(([w,h,tone,a,b],i)=>{const born=.53+.05*((i*7)%10)/10;if(t<born)return
  const m=step(now,.004*((i*3)%8),.035)-5,k=((m%2)+2)%2,q=k>1?2-k:k,box=[mix(a[0],b[0],q),mix(a[1],b[1],q),w,h];(tone?half[tone-1]:on).push(box)})
 // ---- the bar opens out of an upright cursor and breaks in the middle
 const open=s(t,.475,.55),gap=s(t,.565,.62)
 if(t>.45){const w=max(.7,floor(open*18+.01)*4);if(gap<=0)on.push([96-w,175,2*w,8])
  else{on.push([24,175,20,8],[148,175,20,8]);for(let x=44;x<148;x+=4)for(let j=0;j<2;j++){const d=abs(x+2-96)/52,o=ORDER[(x>>2&3)+4*j]/16,stay=(x===44&&!j)||(x===48&&j)||(x===144&&j)||(x===140&&!j),tone=(x===44&&j)||(x===144&&!j)?1:(x===52&&!j)||(x===136&&j)?2:-1
   if(stay||gap<.12+.62*d+.26*o)on.push([x,175+4*j,4,4]);else if(tone>=0)half[tone].push([x,175+4*j,4,4])}
   half[0].push([56,181,2,2],[134,175,2,2])}}
 // ---- second reading, only inside the squares
 if(on.length)within(boxes(on),()=>{
  c.clearRect(0,0,192,192);fill(boxes([[0,0,192,192]]),STONE)
  fill(boxes(WINDOWS[0]),'#b9b29c');fill(boxes(WINDOWS[1]),'#a59e88')
  fill(boxes([[96,120,12,8],[108,152,12,16],[84,144,8,8]]),LIGHTER);fill(boxes([[96,156,12,12],[100,128,8,4],[160,152,8,16]]),DARKER)
  cut(()=>{fill(earL);fill(earR)});line(HEAD,STONE,4.4)
  cut(()=>{fill(HEAD);letters(WORD,132,.36,p=>fill(p));fill(disc(68,150,2.3));letters(SECOND,175.2,.076,p=>fill(p));if(nib)at(62.2,179,0,.92,()=>fill(NIB))})
  for(const [a,b] of [[-1.25,-.42],[.36,1.2]]){const p=new Path2D();p.arc(96,92,25,a,b);line(p,STONE,.7)}
  for(const a of [-1.15,-.85,-.55,.5,.8,1.1])fill(disc(96+21.8*cos(a),92+21.8*sin(a),.9),STONE)
  within(HEAD,()=>{fill(BAND);fill(disc(110.5,91.3,10.4))})
  at(110.5,91.3,0,1,()=>{
   cut(()=>{line(disc(0,0,7.9),IVORY,1.8);at(0,0,0,.74,()=>fill(CROSS))})
   // The lens cleans itself: two covers close over it and open again.
   const shut=max(s(beat,.60,.615)*s(beat,.655,.635),s(beat,.675,.69)*s(beat,.73,.71))
   if(shut>0)within(disc(0,0,6.9),()=>{const y=7*(1-shut)+.35;fill(boxes([[-8,-8,16,8-y],[-8,y,16,8]]));cut(()=>fill(boxes([[-8,-y,16,.7],[-8,y-.7,16,.7]])))})})
 })
 GREY.forEach((tone,i)=>half[i].length&&fill(boxes(half[i]),tone))
 // ---- squares leaving the wall
 LIFT.forEach((stops,i)=>{const m=step(now,.006*i,.035);for(let k=max(0,floor(m)-stops.length);k<=floor(m);k++){const p=m-k;if(p<=.02||p>=stops.length-1)continue
  const j=floor(p),q=p-j,[x,y,z]=stops[j],[X,Y,Z]=stops[j+1],w=mix(z,Z,q);fill(boxes([[mix(x,X,q),mix(y,Y,q),w,w]]),i&&p>stops.length-2.5?EMBER:STONE)}})
 // ---- the cog of the title, now the knot: one tooth with every tick
 at(65,91,n*PI/6,1,()=>{cut(()=>fill(disc(0,0,7.6)));line(disc(0,0,4.7),IVORY,1.7);for(let i=0;i<12;i++)at(0,0,i*PI/6,1,()=>fill(TOOTH));for(let i=0;i<3;i++)at(0,0,i*2.0944,1,()=>fill(SPOKE));fill(disc(0,0,1.5))})
 // ---- the arrow that breaks in
 const k=t/overlap
 if(k<.93){
  const [x,y]=route(k),aim=k<.13?SHOTS[0]:SHOTS.find(q=>q[2]>k)||[x+40,y],free=s(k,.44,.62),a=atan2(aim[1]-y,aim[0]-x)*(1-free),size=mix(3.1,.92,s(k,.55,.93))
    at(x,y,a,size,()=>{fill(NIB,SHOT);if(k<.6)fill(boxes([[-4.8-1.4*((k*40)%1),-.6,1.8,1.2]]),SHOT)})
  for(const [X,Y,T] of SHOTS)for(let i=0;i<3;i++){const f=(k-T+.075+.012*i)/.075;if(f<=0||f>=1)continue
   const [ox,oy]=route(T-.075-.012*i),px=mix(ox,X,f),py=mix(oy,Y,f);fill(disc(px,py,2.9-.6*i),SHOT)}
  for(const [X,Y,T] of SHOTS){const f=(k-T)/.09;if(f>0&&f<1){const r=3+20*f,q=boxes([[X-r,Y-r,2*r,2*r],[X-r+2.4*(1-f),Y-r+2.4*(1-f),2*r-4.8*(1-f),2*r-4.8*(1-f)]]);fill(q,SHOT)}}
 }
}
// The same without WebGL: cells turn to stone, then to the new picture.
export function enter2d(c,from,to,k,light){
 const w=c.canvas.width,u=w/192,fresh=new Path2D(),stone=new Path2D();let any=0
 for(let i=0;i<24;i++)for(let j=0;j<24;j++){
  const x=i*8,y=j*8,a=min(...SHOTS.map(([X,Y,T])=>T+.03*max(abs(i-floor(X/8)),abs(j-floor(Y/8))))),q=k-a,side=4*once(q+.07,.07)*(1-once(q-.12,.09))
  if(q>=.06){fresh.rect(x*u,y*u,8*u+.5,8*u+.5);any=1}
  if(side>.1&&hypot((x+4-96)/84,(y+4-100)/92)<1)stone.rect((x+4-side)*u,(y+4-side)*u,2*side*u,2*side*u)
 }
 c.drawImage(from,0,0)
 if(any){c.save();c.clip(fresh);c.clearRect(0,0,w,w);c.drawImage(to,0,0);c.restore()}
 c.save();c.globalCompositeOperation='xor';c.fillStyle=light?'#33322c':STONE;c.fill(stone);c.restore()
 if(k<.93){const [x,y]=route(k);c.save();c.scale(u,u);c.translate(x,y);c.scale(2.6,2.6);c.fillStyle=light?'#192738':IVORY;c.fill(NIB);c.restore()}
}
export const shader=`
vec4 nierLayer(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*192.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 raw=a.rgb/max(a.a,.001);
 raw=mix(raw,vec3(.941,.918,.839),smoothstep(.02,.08,raw.b-raw.r)*smoothstep(.5,.8,raw.b));
 float lum=dot(raw,vec3(.3,.59,.11));
 float ivory=smoothstep(.87,.90,lum);
 float stone=(1.-ivory)*smoothstep(.60,.66,lum);
 vec2 m=abs(fract(q*.5+.5)-.5)*2.;
 float mesh=max(1.-smoothstep(.10,.16,m.x),1.-smoothstep(.10,.16,m.y));
 vec3 col=raw;
 col*=1.-stone*mesh*.085;
 col*=1.-stone*.16*smoothstep(20.,175.,q.y)*smoothstep(0.,1.,(q.x-90.)/80.);
 col*=mix(1.,1.03-.10*smoothstep(10.,175.,q.y),ivory);
 float ember=smoothstep(.12,.30,raw.r-raw.b);
 if(light){
  float l=dot(col,vec3(.3,.59,.11));
  vec3 ink=vec3(1.,.968,.885)*(1.-.955*l);
  col=mix(ink,raw,ember);
 }else col=mix(col,raw*1.12,ember);
 vec4 o=vec4(col*a.a,a.a);
 vec3 glow=textureLod(tex,uv,3.2).rgb;
 o=energy(o,vec3(.85,.34,.16),max(0.,glow.r-glow.b*1.25-.004)*1.6*(1.-a.a));
 return o;
}
float nierHit(vec2 g,vec2 at,float when){vec2 d=abs(g-floor(at/8.));return when+.03*max(d.x,d.y);}
vec4 nierCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*192.,g=floor(q/8.);
 float a=min(min(nierHit(g,vec2(62.,72.),.13),nierHit(g,vec2(96.,40.),.20)),min(min(nierHit(g,vec2(120.,84.),.27),nierHit(g,vec2(100.,140.),.34)),nierHit(g,vec2(150.,60.),.41)));
 float s=k-a;vec4 live=nierLayer(liveMap,uv,t),old=textureLod(prevMap,uv,0.);
 // the hacked picture loses its colours first
 float l=dot(old.rgb,vec3(.3,.59,.11))/max(old.a,.001);
 old.rgb=mix(old.rgb,old.a*(light?vec3(.12,.115,.10)+.55*l:vec3(.94,.91,.82)*(.18+.86*l)),smoothstep(0.,.14,k));
 // the arrow, its shots and the flying squares lie above both pictures
 vec4 shot=textureLod(liveMap,uv,0.);float mark=step(k,.93)*smoothstep(.02,.08,shot.b-shot.r)*shot.a;
 vec4 pic=s<.06?old:live;
 float side=4.*smoothstep(-.07,0.,s)*(1.-smoothstep(.12,.21,s));
 vec2 d=abs(q-g*8.-4.);
 if(max(d.x,d.y)<side){
  float lum=dot(pic.rgb,vec3(.3,.59,.11)),solid=light?smoothstep(.25,.6,pic.a-.8*lum):smoothstep(.16,.42,lum);
  vec2 mid=(g+.5)/24.;float near=step(.05,max(textureLod(prevMap,mid,5.5).a,textureLod(liveMap,mid,5.5).a))*(1.-solid);
  vec2 m=abs(fract(q*.5+.5)-.5)*2.;float mesh=max(1.-smoothstep(.10,.16,m.x),1.-smoothstep(.10,.16,m.y));
  pic=vec4(light?vec3(.20,.195,.175):vec3(.804,.780,.690)*(1.-.085*mesh),1.)*near;
 }
 return mix(pic,vec4(light?vec3(.10,.095,.085):vec3(.98,.955,.875),1.),mark);
}
`
