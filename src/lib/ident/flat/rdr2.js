// The numeral is the pair of ears. Everything is cut with a straight knife: no curve
// except the sun. Four inks: ochre, red, black and the bare bone of the wood type.
export const notes = {
 idea:'标题右边那对红色“II”就是兔子的两只长耳朵，从黑色牛仔帽里戳出来；帽檐下是一张木版画的黑脸，两只扣子眼都打着叉。时间变慢，旧标志褪成赭色木刻，六个红叉一个个画上去，六声枪响，木头顺着纹路劈开，碎片变成墨，重新印出两行木活字，红耳朵最后弹起来。停留时右耳朝前折一下，红眼闭一闭，又弹回去。',
 research:'标题：两行左右齐平的白色木活字压在黑色毛边底板上，两行字高约 1.34 比 1，竖笔约为字高的五分之一，内孔是细缝，转角都是一刀切掉，没有曲线；红色 II 跨两行。预告片里字从左往右出现，先露出木纹再变实，红色 II 最后由暗变亮。这类字的渊源是手刻橡皮章的货箱字，所以全部用直刀口。主视觉：红、黄、黑三色，大太阳边缘是断开的同心笔触，黑色人物左侧受光，帽檐下有一道红边，太阳里有杉树剪影。死神之眼：画面变成赭色、四周压暗，红叉逐个标记，再一口气全部打中；它的图标是瞳孔为叉的眼睛，正好接上兔子的扣子眼。取舍：没有描官方字形，没有画游戏人物和枪，也没有血。',
 sources:['https://store.steampowered.com/app/1174180/','https://en.wikipedia.org/wiki/Red_Dead_Redemption_2','https://steelseries.com/blog/how-to-use-dead-eye-in-rdr2-1225','https://reddeadredemption2.wiki.fextralife.com/Dead-Eye','https://comicbook.com/gaming/news/red-dead-redemption-2-dead-eye-how-it-works','https://luc.devroye.org/fonts-96811.html','https://www.myfonts.com/collections/chinese-rocks-font-typodermic','https://www.dualshockers.com/red-dead-redemption-2-ps4-xb1-box-art/']
}
export const overlap = .41
export const legibleAt = .54
export const fit = .915

const bone='#f3efe6', red='#dc0a10', dark='#8f0a0c', ink='#070606', sun='#ffab0a', dull='#b0720f'
const {sin,cos,PI,abs,min,max,hypot,round,exp}=Math
const h=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const P=a=>'M'+a.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z'
const lerp=(a,b,u)=>a+(b-a)*u,ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a))),soft=(t,a,b)=>{const u=ramp(t,a,b);return u*u*(3-2*u)},late=u=>1-(1-u)**3
const ring=(x,f,k)=>x<=0?0:exp(-k*x)*sin(f*x)
const tint=(a,b,u)=>{const q=round(max(0,min(1,u))*14)/14,n=i=>round(lerp(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),q)).toString(16).padStart(2,'0');return '#'+n(1)+n(3)+n(5)}

// ---- the knife
// It never makes one long edge: it stops, and starts again a hair beside the line.
// `chip` is how many splinters have broken out of the rim since.
function hand(poly,seed=1,amp=.8,step=30,chip=0){
 const out=[]
 poly.forEach((a,i)=>{
  const b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy)||1,n=max(1,round(L/step)),X=dx/L,Y=dy/L
  out.push([a[0]+(h(seed+i*7.1)-.5)*amp,a[1]+(h(seed+i*3.7+9)-.5)*amp])
  for(let j=1;j<n;j++){
   const f=(j+(h(seed*3+i*11+j)-.5)*.5)/n,o=(h(seed*5+i*13+j*3)-.5)*2*amp,x=a[0]+dx*f-Y*o,y=a[1]+dy*f+X*o
   if(h(seed*7+i*17+j*5)<chip){const w=amp*(2.2+3*h(seed+i+j)),d=amp*(1.7+2.1*h(seed*2+i-j));out.push([x-X*w,y-Y*w],[x-Y*d+X*w*.2,y+X*d+Y*w*.2],[x+X*w*.7,y+Y*w*.7])}
   else out.push([x,y])
  }
 })
 return out
}
// A single pass of the gouge: enters thin, digs in, leaves thin.
function gouge(x,y,X,Y,w,seed=1){
 const dx=X-x,dy=Y-y,L=hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,q=(f,o)=>[x+dx*f+nx*o*w,y+dy*f+ny*o*w],e=h(seed)*.16
 return P([q(0,0),q(.13+e,-.42),q(.46,-.55),q(.8-e,-.36),q(1,0),q(.72,.4),q(.4+e,.5),q(.16,.34)])
}
// The same tool led round the sun, from angle a to b in degrees.
function sweep(cx,cy,r,a,b,w){
 const n=max(3,round(abs(b-a)/9)),out=[],back=[]
 for(let i=0;i<=n;i++){const f=i/n,v=(a+(b-a)*f)*PI/180,g=w*min(1,f*5,(1-f)*4)*(.8+.2*sin(i*2.3+r))/2;out.push([cx+cos(v)*(r+g),cy+sin(v)*(r+g)]);back.unshift([cx+cos(v)*(r-g),cy+sin(v)*(r-g)])}
 return P([...out,...back])
}

// ---- the type
// Block capitals on a cap height of 100: stem 20, slit counters, corners taken off with one cut.
// Q is the second O: no two sorts of a hand-cut fount are alike.
const glyph={
 S:[57,[[9,0],[55,1],[56,34],[37,35],[36,20],[22,21],[21,37],[26,42],[49,43],[57,51],[57,91],[48,100],[1,99],[0,65],[19,64],[20,80],[35,80],[36,63],[31,58],[8,57],[0,49],[0,9]]],
 O:[58,[[8,0],[50,0],[58,8],[58,91],[49,100],[9,100],[0,92],[0,8]],[[23,20],[35,20],[35,80],[23,80]]],
 Q:[58,[[9,0],[49,0],[58,9],[58,92],[50,100],[8,100],[0,91],[0,9]],[[22,20],[34,20],[35,80],[22,80]]],
 R:[59,[[0,0],[48,0],[57,9],[57,38],[46,47],[59,100],[38,100],[25,50],[20,50],[20,100],[0,100]],[[20,17],[37,17],[37,30],[20,30]]],
 A:[60,[[17,0],[43,0],[60,100],[40,100],[38,83],[22,83],[20,100],[0,100]],[[27,30],[33,30],[36,65],[24,65]]],
 T:[56,[[0,0],[56,0],[56,21],[38,21],[38,100],[18,100],[18,21],[0,21]]],
 U:[57,[[0,0],[23,0],[23,79],[34,79],[34,0],[57,0],[57,91],[48,100],[5,100],[0,95]]],
 D:[60,[[0,0],[49,0],[60,11],[60,89],[49,100],[0,100],[0,80],[9,80],[9,20],[0,20]],[[29,20],[39,20],[39,80],[29,80]]],
 I:[34,[[0,0],[34,0],[34,20],[27,20],[27,80],[34,80],[34,100],[0,100],[0,80],[7,80],[7,20],[0,20]]]
}
// Worn places inside a sort, by hand: [x, y from, y to, width] on the same 100 grid. The grain
// of the block runs upright, so every sliver that lifted off runs upright too.
const worn={
 S0:[[49,58,92,2.2],[7,14,34,1.6]],O0:[[6,60,97,2.4],[50,8,26,1.8]],R0:[[9,58,86,2.2],[44,66,97,1.8]],A0:[[9,76,99,2],[46,48,82,1.8]],
 S1:[[48,64,92,2.6]],T1:[[25,26,60,2.4]],U1:[[7,4,44,2.4],[48,62,80,2]],D1:[[53,30,66,2.4]],I1:[[12,40,72,2.4]],Q1:[[7,30,56,2.4],[50,70,94,2.2]]
}
function setLine(word,x,y,W,seed,row,gap=3.3){
 const total=[...word].reduce((n,c)=>n+glyph[c][0],0)+gap*(word.length-1),k=W/total
 let cur=x
 const sorts=[...word].map((c,i)=>{
  const [w,...rings]=glyph[c],dy=(h(seed+i*5)-.5)*1.6,sk=(h(seed*2+i)-.5)*.02,put=([a,b])=>[cur+(a+(b-50)*sk)*k,y+(b+dy+(a-30)*sk)*k]
  const d=rings.map((r,j)=>P(hand(r,seed*10+i*17+j*3,.8,22,.42).map(put))).join('')+(worn[c+row]||[]).map((q,j)=>gouge(...put([q[0],q[1]]),...put([q[0]+(h(seed+i+j*3)-.5)*1.6,q[2]]),q[3]*k,seed+i+j)).join('')
  cur+=(w+gap)*k
  return d
 })
 return {sorts,cap:100*k}
}
const upper=setLine('SORA',-31,9,101.4,3,0),lower=setLine('STUDIQ',-31,9+upper.cap+2.3,101.4,8,1)
// The black ground follows the letters: it dips between R and A and leans with the A.
const plate=P(hand([[-34.6,5],[-20,3.8],[6,4.6],[44.6,3.4],[47.4,12],[49.8,3.2],[66.4,3],[70.6,27],[73.6,50],[74,70],[73.2,87.4],[44,86.4],[33,88.6],[8,87],[-10,88.4],[-24,88],[-26,90.2],[-34.4,89.8],[-33.6,62],[-35.6,59],[-35.2,30]],9,.7,15,.24))

// ---- the rabbit, local to the middle of its face
// One ear, one numeral: foot at the origin, so it can spring from the hat.
const post=(w,H,seed)=>{const st=w*.62,a=(w-st)/2,b=H*.135,q=H*.05,x=-w/2,y=-H
 return hand([[x,y],[x+w,y],[x+w,y+b],[x+w-a,y+b+q],[x+w-a,y+H-b-q],[x+w,y+H-b],[x+w,y+H],[x,y+H],[x,y+H-b],[x+a,y+H-b-q],[x+a,y+b+q],[x,y+b]],seed,.55,11,.3)}
const postL=post(23.4,88,1),postR=post(23.4,89,6)
const earL=P(postL)+gouge(-6.4,-30,-5.4,-20,.9,2)+gouge(4.6,-58,5.4,-46,.8,3),earR=P(postR)+gouge(6.2,-40,5.2,-27,.9,4)+gouge(-7,-84,-1,-83,.9,6)
const slitL=gouge(.2,-72,-.2,-29,2.7,2),slitR=gouge(-.2,-73,.3,-31,2.7,5)
const crease=-58
const flap=P((()=>{const out=[];postR.forEach((a,i)=>{const b=postR[(i+1)%postR.length],A=a[1]<crease,B=b[1]<crease;if(A)out.push(a);if(A!==B)out.push([a[0]+(b[0]-a[0])*(crease-a[1])/(b[1]-a[1]),crease])});return out})().map(([x,y])=>[x,y-crease]))
// Where one shot went through the ear: a clean hole, the wood split away from it.
const hole=P(Array.from({length:14},(_,i)=>{const a=i*PI/7+.2,q=i%2?1.9:[3.2,2.4,4.4,2.6,3,2.4,4.8][i>>1];return [5+q*cos(a)*(i%2?1:.8),-82+q*sin(a)]}))
const brim=[[-59,-2.6],[-57.4,-7],[-50,-15.4],[-41,-21],[-30,-24.2],[-16,-25.4],[0,-26.4],[22,-30],[34,-34.6],[42,-41.4],[46.4,-46.4],[49.8,-44.4],[48.8,-35.4],[44,-26],[35,-19.4],[20,-14.8],[0,-12.4],[-18,-11],[-34,-8.4],[-47,-4.4]]
const lining='M-59 -2.6L-47 -4.4L-34 -8.4L-18 -11L0 -12.4L20 -14.8L35 -19.4L44 -26L47.8 -32L43.4 -23.4L35 -16.4L20.4 -12L0 -9.6L-18 -8.2L-33 -5.2L-46 -1.2Z'
const crown='M-22 -20L-23 -37L-18.4 -48.6L-8 -46.4L3 -49L21 -53L31 -48.4L34.4 -40L34.6 -26Z'
const brimLit='M-56 -6.4L-48.6 -13.8L-40 -18.6L-29 -21.6L-15 -22.4L-3 -23.2L-15 -20.4L-28 -18.6L-39 -15L-47 -10.6ZM-49 -7.6L-37 -12.6L-20 -15.4L-35 -10.2Z'
const brimRed='M20 -26L32 -30L41 -36.6L46.8 -43L44 -35.8L35 -28.4ZM12 -21L26 -24L37 -29.4L27 -22Z'
const face=[[-29,-14],[29,-18],[33.6,-6],[34.2,5],[30.6,15.4],[23,24.2],[12,29.8],[-1,31.2],[-13,29.6],[-24,24],[-31.4,14.6],[-34.2,3.4],[-33,-7]]
// Light comes from the left, as on the cover. Where it dies away the knife leaves wedges.
const edgeX=(poly,y)=>{let x=1e9;poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])x=min(x,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))});return x}
function comb(poly,y0,y1,step,inset,solid,reach,seed){
 const l=[],r=[]
 for(let y=y0,j=0;y<y1;y+=step,j++){
  const x=edgeX(poly,y)+inset
  l.push([x+(h(seed+j)-.5)*.5,y]);r.push([edgeX(poly,y-step*.42)+inset+solid,y-step*.42],[x+solid+reach[j%reach.length],y+(h(seed*2+j)-.5)*.8])
 }
 return P([...l,...r.reverse()])
}
const cheek=comb(face,-3,29.4,3.5,1.6,3.4,[9,13,8,15,12,20,14,17,9,6],3)
const glow='M31.4 -3L32.2 5L28.8 14.4L22 22.4L15 26.6L22.6 19.6L27.4 12.4L30 4Z'
const cross=(r,w)=>{const q=w*.7071;return `M${-r} ${-r+q}L${-r+q} ${-r}L0 ${-q}L${r-q} ${-r}L${r} ${-r+q}L${q} 0L${r} ${r-q}L${r-q} ${r}L0 ${q}L${-r+q} ${r}L${-r} ${r-q}L${-q} 0Z`}
const disc=(r,n,seed)=>P(Array.from({length:n},(_,i)=>{const a=i*2*PI/n+(h(seed+i)-.5)*.16;return [r*cos(a)*(1+(h(seed*3+i)-.5)*.05),r*sin(a)*(1+(h(seed*3+i)-.5)*.05)]}))
const button=disc(8.4,13,4),button2=disc(8.4,13,9),socket=disc(10.4,13,2)
// The bow. Its right wing is short, the wind has taken the left one; a star holds the knot.
const wing='M3.4 30.4L14 26L27.6 19.4L27 30L32 41.4L17 39L5.4 38.6Z',wingFold='M9 32.4L18 29.4L25 26.6L18 31.4ZM10 35.4L20 35L28 37.6L19 36.8Z'
const star=P(Array.from({length:10},(_,i)=>{const a=.12+i*PI/5,q=i%2?3.7:8.4;return [q*sin(a),-q*cos(a)]}))
function cloth(t,len,wide,amp,phase,sag,end){
 const n=9,wave=u=>2*PI*(1.02*u-1.6*t)+phase,y=u=>sag(u)+amp*u**.75*sin(wave(u)),w=u=>wide*(.34+.66*min(1,u*2.4))*(1+.2*cos(wave(u)+.6))
 const top=[],bot=[]
 for(let i=0;i<=n;i++){const u=i/n;top.push([-len*u*(1+end),y(u*(1+end))-w(u)*.5]);bot.push([-len*u,y(u)+w(u)*.5])}
 return {d:P([...top,...bot.reverse()]),at:(u,o)=>[-len*u*(1+end*(.5-o)),y(u)+w(u)*o]}
}

// ---- the land in the sun
// A spruce in five cuts a side; boughs hang, the trunk shows at the foot.
function pine(x,y,H,seed){
 const l=[],r=[],n=5
 for(let i=0;i<n;i++){const f=(i+1)/n,w=H*(.07+.17*f)*(1+.3*(h(seed+i)-.5)),v=H*(.07+.17*f)*(1+.3*(h(seed*3+i)-.5)),Y=y-H+H*.9*f;l.push([x-w,Y+H*.03],[x-w*.42,Y-H*.035]);r.push([x+v,Y+H*.03],[x+v*.42,Y-H*.035])}
 l.pop();r.pop();return P([[x,y-H],...r,[x+H*.03,y-H*.08],[x+H*.03,y+2],[x-H*.03,y+2],[x-H*.03,y-H*.08],...l.reverse()])
}
const ridge=[pine(43.4,139.8,16.4,3),pine(49.2,142.6,23,1),pine(56.2,144.4,28,2),pine(62.4,145.4,18.4,4),P([[23,137],[46,140],[67,143.6],[86,142.6],[111,146.4],[127,142.6],[148,130],[150,162],[23,162]])]
const SUN=[86.3,95.6,58.1]
const strokes=[[61.4,-84,-34,1.6],[61.4,-26,10,1.45],[64.4,-70,-16,1.15],[61.4,96,150,1.55],[64.4,108,138,1.05],[61.4,26,60,1.45]]
const nicks=[[55.1,-62,-20,1.15],[54.9,152,204,1.25],[52,164,190,1],[55.1,8,24,1]]

// ---- Dead Eye: six chambers, six marks. The last two are struck on the eyes.
const marks=[[31,50,.1],[89,47,-.16],[42,139,.06],[82,138,-.1],[50.5,60,.04],[69.5,60,-.06]]
const struck=[.06,.1,.134,.162,.186,.206],shot=[.248,.264,.279,.293,.307,.318]
const bar=(x,y,X,Y,w,u)=>{const dx=(X-x)*u,dy=(Y-y)*u,L=hypot(X-x,Y-y),nx=-(Y-y)/L*w/2,ny=(X-x)/L*w/2;return P([[x+nx*.86,y+ny*.86],[x+dx+nx,y+dy+ny],[x+dx-nx,y+dy-ny],[x-nx*.9,y-ny*.9]])}
const burst=(r,n,seed)=>P(Array.from({length:n*2},(_,i)=>{const a=i*PI/n+seed+(h(seed+i)-.5)*.2,q=i%2?r*.44:r*(.72+.5*h(seed*7+i));return [q*cos(a)*.72,q*sin(a)*(i%2?1:1.5)]}))

// Where the picture stands at time t. The old head's place is where the new head begins.
function lens(t){
 const open=late(ramp(t,0,.08)),aim=soft(t,.222,.246)*(1-soft(t,.318,.365)),go=soft(t,.32,.4),kick=ring(t-.386,75,30)*2.4
 return {x:lerp(60,SUN[0],go),y:lerp(78,SUN[1],go),a:lerp(lerp(46,87,open),SUN[2],go)+kick,b:lerp(lerp(0,79,open)-25*aim,SUN[2],go)+kick,e:lerp(lerp(1.2,.6,open)+.34*aim,.5,go)}
}
function headAt(t){
 const u=ramp(t,.324,.388),land=t-.388
 return {x:lerp(60.2,99.74,1-(1-u)**1.7),y:lerp(57.3,122.44,u**1.9)-7*sin(PI*min(1,u*1.6))*(1-u)-abs(ring(land,62,30))*5,k:lerp(.596,.96,soft(t,.322,.386)),turn:-.34*sin(PI*u)*(1-u*.4)+ring(land,80,34)*.05,squash:ring(land,85,40)*.16}
}
// At rest the wind goes on: scarf, trees, the heat round the sun. Every five seconds the ear folds over and the
// red eye closes, then carrion birds cross the sun behind the hat. Leaving, it tips its hat.
export const rest=.69
const ROUND=2.2
const BIRDS=[[1.0,60,88,8.6,0],[1.09,74,99,6.6,2.1],[1.2,66,81,5.2,4]]
const bird=f=>{const y=[-.12-.06*f,-.2-.3*f,.02-.56*f,.1-.5*f,.02-.18*f].map(v=>v.toFixed(3));return `M0 -.02L-.2 ${y[0]}L-.58 ${y[1]}L-1 ${y[2]}L-.9 ${y[3]}L-.56 ${y[4]}L-.26 .14L-.12 .2L-.17 .5H.17L.12 .2L.26 .14L.56 ${y[4]}L.9 ${y[3]}L1 ${y[2]}L.58 ${y[1]}L.2 ${y[0]}Z`}
export function paint(tools,t,now=t){
 const {c,at,fade,cut,crop,withState,fill,stroke}=tools
 const T=now<rest?t:rest+(now-rest)%ROUND,live=soft(t,.56,rest),bye=soft(t,.79,.86)*(1-soft(t,.92,.985))
 c.lineJoin='miter';c.miterLimit=4;c.lineCap='butt'
 // Browsers without WebGL get daylight colours in which white and black are the same ink:
 // there the pale parts are cut out of the black instead.
 fill('M0 0Z',bone);const knock=String(c.fillStyle).toLowerCase()!==bone
 const pale=(d,col=bone)=>knock?cut(()=>fill(d,ink)):fill(d,col)

 // The eye opens, becomes the sun, and the land comes up in it.
 const e=lens(t),lit=tint(dull,sun,ramp(t,.31,.385))
 if(e.b>.2){
  const eye=P(Array.from({length:72},(_,i)=>{const a=i*PI/36,sn=sin(a);return [e.x+e.a*cos(a),e.y+(sn<0?-1:1)*e.b*(sn*sn)**e.e]}))
  fill(eye,lit)
  if(t>.38){
   strokes.forEach(([r,a,b,w],i)=>{const u=late(ramp(t,.395+i*.014,.475+i*.014));const q=live*5*sin(now*3+i*2.1);if(u>0)fill(sweep(SUN[0],SUN[1],r,a+q,lerp(a,b,u)+q,w),lit)})
   cut(()=>nicks.forEach(([r,a,b,w],i)=>{const u=late(ramp(t,.425+i*.02,.515+i*.02));const q=live*4*sin(now*2.6+i*1.7+1);if(u>0)fill(sweep(SUN[0],SUN[1],r,a+q,lerp(a,b,u)+q,w),ink)}))
   const rise=late(ramp(t,.39,.475))
   if(rise>0)withState(()=>{c.clip(new Path2D(eye))
    ridge.forEach((d,i)=>at(0,(1-rise)*(i<4?34+i*5:20),0,()=>{if(i<4){const q=live*.034*(sin(now*5+i*1.3)+.5*sin(now*11+i*2));c.transform(1,0,q,1,-q*(140+i*1.6),0)}fill(d,ink)}))
    BIRDS.forEach(([from,,y,r,ph])=>{const u=(T-from)/1.35;if(u>0&&u<1)at(24+130*u,y-30*u*u+2.4*sin(u*9+ph),-.16+.05*sin(u*9+ph),()=>fill(bird(.5+.8*sin(now*19+ph)*(.35+.65*max(0,sin(now*3.4+ph)))),ink),r)})
   })
  }
 }

 // Boards shoot up along the grain and close to the ground of the title.
 at(3.74,-1.4,0,()=>{
  if(t>.324){
   if(t<.405){const n=9
    for(let i=0;i<n;i++){
     const x0=-37+i*112/n,x1=x0+112/n+.05,u=late(ramp(t,.324+.028*h(i+3),.372+.03*h(i*3+1))),mid=66+14*(h(i+11)-.5),y0=lerp(mid,0,u),y1=lerp(mid,94,u),m=(x0+x1)/2,p=16*(1-u),w=lerp(.12,1,u)
     if(u>0)withState(()=>{c.clip(new Path2D(P([[m+(x0-m)*w,y0+p],[m,y0-p],[m+(x1-m)*w,y0+p*.7],[m+(x1-m)*w,y1-p],[m,y1+p],[m+(x0-m)*w,y1-p*.7]])));fill(plate,ink)})
    }
   }else fill(plate,ink)
  }
  // Each sort takes the ink along the grain first, then it is solid. The cold grey is a sign for the shader.
  const sort=(d,a)=>{const u=ramp(t,a,a+.055);if(u>0)u<1?pale(d,tint('#1a2433','#e2ecf6',u)):pale(d)}
  upper.sorts.forEach((d,i)=>sort(d,.376+i*.018));lower.sorts.forEach((d,i)=>sort(d,.398+i*.014))
 },.96)

 // The rabbit
 const hd=headAt(t),born=ramp(t,.318,.338)
 // one small answer to the visitor: the ear folds over, the red eye closes, both spring back
 const nod=soft(T,.74,.785)*(1-soft(T,.90,.94)),fold=nod*2.5-ring(T-.93,56,22)*.5,wink=soft(T,.785,.81)*(1-soft(T,.87,.895))
 if(born>0)at(hd.x,hd.y,hd.turn,()=>{
  const up=13*soft(t,.334,.384)*(1-ramp(t,.416,.444)**2)+abs(ring(t-.444,70,34))*3-nod*1.2+7.5*bye+live*.35*sin(now*5),tip=-.012*up+nod*.03-.05*bye
  const spring=i=>{const a=.456+i*.018,u=ramp(t,a,a+.034);return {y:u<=0?0:late(u)*(1+ring(t-a-.03,58,17)*.17),r:ring(t-a-.02,46,12)*(i?.16:-.13)}}
  const E=[spring(0),spring(1)],hot=i=>tint('#5e0608',red,ramp(t,.504+i*.018,.559+i*.018))
  const hat=fn=>at(0,-up,tip,fn)
  hat(()=>{
   if(t>.34)fill(crown,ink)
   if(E[0].y>0)at(-9.2,-26,-.016+E[0].r-nod*.02,()=>{fill(earL,hot(0));fill(slitL,ink)},1+.3*(1-min(1,E[0].y)),E[0].y)
   if(E[1].y>0)at(15.8,-28.6,.034+E[1].r,()=>{
    const all=()=>{fill(earR,hot(1));fill(slitR,ink);cut(()=>fill(hole,ink))}
    if(fold<.02)at(0,0,0,all,1,1-min(0,fold)*.05)
    else{
     const q=cos(fold)
     crop(-20,crease-.05,40,80,all)
     if(q>0)at(0,crease,0,()=>crop(-20,-60,40,60.1,()=>{c.translate(0,-crease);all()}),1,q)
     else at(0,crease,-.05*nod,()=>{fill(flap,ink);at(0,0,0,()=>fill(flap,dark),.86,.94)},1.04,q)
    }
   },1+.3*(1-min(1,E[1].y)),E[1].y)
  })
  const blow=late(ramp(t,.44,.57))
  if(blow>0)at(-1,34,0,()=>{
   const s1=u=>(-2*u-10*u*u)*blow+(1-blow)*13*u*u,s2=u=>7*u+8*u*u,L=blow
   const q=cloth(now,70*L,12,4,1.3,s2,.1);fill(q.d,dark)
   fill(P([q.at(.1,-.05),q.at(.35,.1),q.at(.7,.05),q.at(.35,.24)]),ink);fill(P([q.at(.98,.22),q.at(.8,.3),q.at(.55,.26),q.at(.8,.16)]),ink)
   fill(cloth(now+.09,102*L,17,7,0,s1,.13).d,dark)
   const m=cloth(now,104*L,16,7,0,s1,.13);fill(m.d,red)
   fill(P([m.at(.05,-.1),m.at(.2,-.26),m.at(.38,-.2),m.at(.55,.02),m.at(.38,-.06),m.at(.2,-.1)]),ink)
   fill(P([m.at(.1,.2),m.at(.3,.24),m.at(.5,.3),m.at(.72,.16),m.at(.5,.44),m.at(.3,.36)]),ink)
   fill(P([m.at(.99,-.16),m.at(.84,-.3),m.at(.66,-.24),m.at(.84,-.14)]),ink)
  })
  // Head: a splash of ink with straight edges that closes to a face.
  const wild=1-born
  fill(P(face.map(([x,y],i)=>{const q=lerp(.25,1,late(born))*(1+wild*(i%2?.9:-.1));return [x*q,(y-4.5)*q+4.5]})),ink)
  const light=ramp(t,.392,.43)
  if(light>0)at((1-light)*-3,0,0,()=>{pale(cheek);fill(glow,red)})
  if(t>.334)hat(()=>{fill(P(brim),ink);if(t>.414){pale(brimLit);fill(lining+brimRed,red)}})
  const ek=.96/hd.k,xr=lerp(7.3,5.1,soft(t,.33,.39)),X=cross(xr,xr*.57),pop=i=>{const a=t-shot[4+i];return min(1,max(0,a)/.01)*(1+ring(a-.01,120,45)*.3)}
  at(-15.6,5.4,.04,()=>{at(0,0,0,()=>{fill(socket,ink);pale(button)},pop(0));fill(X,tint(red,ink,ramp(t,.414,.454)))},ek)
  at(15,3.6,-.06,()=>{at(0,0,0,()=>pale(button2),pop(1));fill(X,red)},ek,ek*(1-.84*wink))
  const w=late(ramp(t,.446,.492));if(w>0)at(2,34,0,()=>{c.translate(-2,-34);fill(wing,red);fill(wingFold,ink)},w)
  if(w>0)fill('M-7 30L.6 28.4L8 30.4L8.6 37.6L.4 40L-7.4 38.4Z',red)
  const st=ramp(t,.47,.5);if(st>0)at(.8,34.6,(1-st)*-1.6+ring(t-.5,60,22)*.3+live*.07*sin(now*5+1),()=>{stroke(star,ink,3);pale(star)},st*(1+ring(t-.49,60,26)*.35))
 },hd.k*(1+hd.squash),hd.k*(1-hd.squash))

 deadEye(t,fill,at)
}
// The marks and the volley lie on top of everything; the version without WebGL draws them again.
function deadEye(t,fill,at){
 marks.forEach(([x,y,r],i)=>{
  const a=struck[i],slow=i<2?.02:.014,u=ramp(t,a,a+slow),v=ramp(t,a+slow,a+2*slow),age=t-shot[i],eye=i>3
  if(u<=0||eye&&t>=.318)return
  if(age<0||eye)at(x,y,r,()=>{fill(bar(-7,-7,7,7,3.7,late(u)),red);if(v>0)fill(bar(7,-7,-7,7,3.7,late(v)),red)},1+.22*(1-ramp(t,a+slow,a+2*slow+.012)))
  else if(age<.09){
   const go=late(min(1,age/.014)),gone=1-soft(t,.326,.374)
   at(x,y,r,()=>{
    if(!eye&&gone>0){
     const reach=go*gone
     fill(burst(10.5*reach,6,i+1),'#ffc21e')
     fill(gouge(-1,-5,-1.6+i*.6,-5-34*late(min(1,age/.04))*gone,3.2*gone,i+2),'#ffc21e');fill(gouge(1,5,1.8-i*.5,5+30*late(min(1,age/.045))*gone,3*gone,i+4),'#ffc21e')
    }
    const f=min(1,age/.036)
    if(f<1)for(let j=0;j<4;j++)at(0,0,j*PI/2+PI/4,()=>fill(P([[5+17*f,-1.85*(1-f)],[9.6+20*f,-1.6*(1-f)],[9.6+20*f,1.6*(1-f)],[5+17*f,1.85*(1-f)]]),red))
    const g=min(1,age/.03)
    if(g<1)for(let j=0;j<9;j++)at(0,0,j*2*PI/9+i,()=>{const l=8+7*h(i*9+j);fill(P([[12+12*g,-1.2*(1-g)],[12+12*g+l*(1-g*.6),0],[12+12*g,1.2*(1-g)]]),ink)})
   })
  }
 })
}

export const shader=`
// Long slivers along the grain of the block. They are shapes with clean ink between them.
float rdr2Grain(vec2 p,float wide){
 float v=0.,px=100./res;
 for(int i=0;i<2;i++){
  float n=float(i),cell=3.3-1.2*n;
  float x=p.x/cell+.34*sin(p.y*.041+2.*n)+.1*sin(p.y*.12+p.x*.07);
  float id=floor(x),len=24.+38.*hash(vec2(id,7.+n)),y=p.y/len+9.*hash(vec2(id,3.+n)),seg=floor(y);
  float on=step(.5,hash(vec2(id*1.7+31.*n,seg))),half_=wide*on*(.14+.3*hash(vec2(seg,id)))*(1.-sq(2.*fract(y)-1.));
  float off=(hash(vec2(id,seg+5.))-.5)*.5;
  v=max(v,smoothstep(px,-px,abs(fract(x)-.5-off)*cell-half_)*step(.01,half_));
 }
 return v;
}
// Ink taking on bare wood: needles along the grain that widen until they meet.
float rdr2Press(vec2 p,float q){
 float x=p.x/1.9+.3*sin(p.y*.05)+.12*sin(p.y*.17),id=floor(x),y=p.y/30.+7.*hash(vec2(id,4.));
 float half_=(q*2.2-hash(vec2(id,9.))*1.1)*mix(1.-.8*sq(2.*fract(y)-1.),1.,sat(q*1.6-.6))*.5;
 return smoothstep(100./res,-100./res,(abs(fract(x)-.5)-half_)*1.9);
}
// Centre and size of the eye that becomes the sun, as in the drawing.
vec3 rdr2Sun(float t){float g=smoothstep(.32,.4,t);return mix(vec3(60.,78.,83.),vec3(86.3,95.6,58.1),g);}
// The sun is cut across the trunk: broken year rings, closer towards the bark.
float rdr2Rings(vec2 q,float R,float deep){
 float r=length(q)*58./R,a=atan(q.y,q.x)+.2*now,px=100./res;
 float w=r+.5*sin(a*3.+1.)+.35*sin(a*7.),cell=mix(7.4,3.7,smoothstep(12.,58.,r)),x=w/cell;
 float id=floor(x),n=2.+floor(r/9.),y=(a/6.2832+hash(vec2(id,2.)))*n,seg=floor(y);
 float on=step(.42-.42*deep,hash(vec2(id*3.1,mod(seg,n)+.5))),half_=on*(.1+.34*smoothstep(17.,58.,r)*(.4+hash(vec2(mod(seg,n),id))))*(1.+2.2*deep*smoothstep(20.,58.,r))*(1.-sq(sq(2.*fract(y)-1.)));
 return smoothstep(px,-px,abs(fract(x)-.5)*cell-half_)*step(.01,half_);
}
float rdr2Ochre(vec3 c){return smoothstep(.4,.55,c.g/max(c.r,.01))*(1.-smoothstep(.2,.45,c.b/max(c.r,.01)))*smoothstep(.3,.5,c.r);}
vec4 rdr2Layer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 if(a.a<.004)return a;
 vec2 p=uv*192.-vec2(36.,11.);
 vec3 c=a.rgb/a.a;
 float hi=max(c.r,max(c.g,c.b)),g=rdr2Grain(p,1.);
 float ochre=rdr2Ochre(c),cold=smoothstep(.01,.035,c.b-c.r);
 c=mix(c,mix(vec3(.027,.024,.024),vec3(.953,.937,.902),rdr2Press(p,sat((hi-.2)/.74))),cold);
 hi=max(c.r,max(c.g,c.b));
 float black=1.-smoothstep(.06,.16,hi),pale=smoothstep(.45,.75,c.b),reds=(1.-ochre)*(1.-black)*(1.-pale);
 c=mix(c,vec3(.155,.1,.07),.62*g*black);
 c*=1.-.25*g*reds*smoothstep(.4,.5,t);
 float slow=1.-smoothstep(.305,.395,t),plain=1.-smoothstep(.69,.74,c.g/max(c.r,.01));vec3 s=rdr2Sun(t);
 c=mix(c,mix(vec3(.95,.48,.02),vec3(.3,.15,.02),slow),(.6+.25*slow)*rdr2Rings(p-s.xy,s.z,slow)*ochre*plain);
 c=mix(c,vec3(.8,.75,.66),.42*g*pale);
 return vec4(c*a.a,a.a);
}
const vec3 rdr2Shot[6]=vec3[6](vec3(31.,50.,.248),vec3(89.,47.,.264),vec3(42.,139.,.279),vec3(82.,138.,.293),vec3(50.5,60.,.307),vec3(69.5,60.,.318));
vec4 rdr2Cut(vec2 uv,float t,vec2 p,float k){
 vec4 raw=textureLod(liveMap,uv,0.),L=rdr2Layer(liveMap,uv,t);
 vec3 lc=raw.rgb/max(raw.a,.004);
 // The field lies behind the old logo, everything else has been printed over it. The light in
 // the shot holes is mixed a little greener than the field, that is how the two are told apart.
 float field=rdr2Ochre(lc)*(1.-smoothstep(.69,.74,lc.g/max(lc.r,.01))),show=1.-raw.a*(1.-field);
 // each shot knocks the wood away from it
 vec2 q=p;
 for(int i=0;i<6;i++){
  float age=t-rdr2Shot[i].z;vec2 d=p-rdr2Shot[i].xy;float r=length(d)+.01;
  if(age>0.)q-=d/r*7.*exp(-r/12.)*exp(-age*34.);
 }
 q=mix(q,vec2(60.,70.)+(q-vec2(60.,70.))/1.05,smoothstep(0.,.2,t));
 float drain=max(raw.a*field,smoothstep(.05,.1,t))*smoothstep(0.,.012,t),split=smoothstep(.3,.39,t);
 // the old logo as a print of itself: tone becomes the width of a cut line
 vec2 st=(q+vec2(36.,11.))/192.;
 vec4 o=textureLod(prevMap,st,0.),wide=textureLod(prevMap,st,1.6);
 float tone=dot(wide.rgb/max(wide.a,.004),vec3(.3,.59,.11));
 float line=(q.y+2.2*sin(q.x*.045+.6))/2.5,half_=.62*smoothstep(.86,.1,tone);
 float cutLine=smoothstep(.06,-.06,abs(fract(line)-.5)-half_);
 vec3 cream=vec3(.965,.915,.79);
 vec4 old=vec4(mix(o.rgb/max(o.a,.004),mix(cream,vec3(.085,.045,.025),cutLine),drain)*o.a,o.a);
 float shade=textureLod(prevMap,st-vec2(1.7)*drain/192.,.5).a*(1.-o.a)*drain;
 old+=vec4(vec3(.06,.035,.02)*shade,shade)*.92;
 // The wood gives way along the grain. Every splinter is drawn out to a needle, upwards on
 // the left of the shots and downwards on the right, and turns to ink on the way.
 float x=(q.x+.7*sin(q.y*.05))/3.1,id=floor(x),n=hash(vec2(id,1.)),go=sat(split*1.45-n*.45);
 if(go>0.){
  float side=q.x<60.?-1.:1.,far=side*(10.+64.*go)*go,cx=(id+.5)*3.1-.7*sin(q.y*.05),off=abs(fract(x)-.5);
  float body=0.,s0=smoothstep(.25,1.,go),lod=clamp(log2(abs(far)*(1.-s0)*res/2300.)+.2,0.,4.);
  for(int j=0;j<12;j++){
   float s=float(j)/11.,a=textureLod(prevMap,(vec2(mix(q.x,cx,.5*go),q.y-far*mix(s0,1.,s))+vec2(36.,11.))/192.,lod).a;
   float w=mix(.52,.5*(1.-s)*sin(1.5708*min(1.,(1.-go)*2.4+.12)),smoothstep(0.,.3,go));
   body=max(body,smoothstep(.12,.55,a*(1.+.5*lod))*smoothstep(.07,-.07,off-w));
  }
  // the ink runs along the needle towards its tip, so no stripe changes all at once
  float along=sat(side<0.?(150.-q.y)/150.:q.y/150.),dark=smoothstep(-.05,.05,go*1.5-.06-.25*n-along);
  old=vec4(mix(cream,vec3(.055,.035,.028),dark),1.)*body*(1.-step(.999,split));
 }
 old*=show;
 return L*(1.-old.a)+old;
}
`
// Without WebGL the old logo lies on the open eye as it is. The volley breaks it along the grain:
// every splinter thins out and shoots off, upwards on the left and downwards on the right.
export function enter2d(c,from,to,k){
 const t=overlap*k,w=c.canvas.width,u=w/192,split=ramp(t,.3,.39),n=52,step=from.width/n
 c.drawImage(to,0,0,w,w)
 for(let i=0;i<n;i++){
  const go=min(1,max(0,split*1.45-h(i*3+1)*.45)),x=(i+.5)*w/n
  if(go>=1)continue
  const wide=w/n*(go>0?1-go:1.06)
  c.drawImage(from,i*step,0,step,from.height,x-wide/2,(x<w/2?-1:1)*(10+64*go)*go*u,wide,w)
 }
 c.translate(36*u,11*u);c.scale(u,u)
 const at=(x,y,turn,fn,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(turn);c.scale(sx,sy);fn();c.restore()}
 deadEye(t,(q,col)=>{c.fillStyle=col;c.fill(typeof q==='string'?new Path2D(q):q,'evenodd')},at)
}
