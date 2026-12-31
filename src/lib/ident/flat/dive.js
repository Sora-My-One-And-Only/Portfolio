// Helldivers 2: the ears are the giant II behind the title, and the landing itself
// types the code for a reinforcement: up, down, right, left, up.
export const notes={
 idea:'两只长耳并在一起就是一支大箭头：兔子像空降舱一样砸进旧标志，落地时用耳朵打完增援指令 ↑↓→←↑，底下五个按键跟着亮起。最后一下立正，SORA 砸到耳朵前面，箭头的两翼翻平，变成标题后面那个巨大的“II”，STUDIO 一个字母一个字母冲压出来。静下来以后，一发流弹飞过，两只耳朵缩到字后面，再一先一后弹回来。',
 research:'官方字标是很宽的白色切角大写字，竖画约为字高的 0.36，横画约 0.26，后面压着巨大的 II，下面是一级级收短的翼形横条、骷髅和星星，漆只在角和边上剥落。这里按量到的比例重新画字，没有描字标；骷髅的位置换成兔子的头，星星的位置换成指令。发售预告片里标题从上方砸下，约 0.4 秒后 II 才出现，所以也是字先落、II 后起。增援指令在预告片的界面和指令表里都核对过；光束标出落点、舱体带火砸下、升降装置把人托起，也都来自游戏。成品里黄色只用在耳朵内侧、眼睛、蝴蝶结的结和指令上；白天改成黑漆配黄键。',
 sources:['https://helldivers.wiki.gg/wiki/Stratagem_Codes_(Helldivers_2)','https://helldivers.wiki.gg/Hellpod','https://blog.playstation.com/?p=391723','https://store.steampowered.com/app/553850/'],
}
export const overlap=.37
export const legibleAt=.56
export const fit=.92
const white='#f1efe4',yell='#ffe01e',ink='#12161a',steel='#46545f',grey='#7d8890',bare='#36424b',fire='#ff8a1c',hot='#ffd23c',sand='#a08c62',dirt='#4d4636'
const {sin,cos,PI,min,max,exp,abs}=Math
// The five inputs, the word touching down, the ears shooting up, a stray shot.
const KEY=[.045,.12,.19,.26,.33],LAND=KEY[1],STRIKE=LAND+.031,WORD=.43,RISE=.5,SHOT=.745
// Movements that the drawing and the shader share: a start value, then [from, to, value].
const tracks={
 top:[149,[.19,.21,133],[.26,.28,116],[.33,.35,97],[WORD,WORD+.012,103],[WORD+.02,WORD+.046,87]],
 tall:[11,[.19,.21,17],[.26,.28,23],[.33,.35,27]],
 slide:[0,[.19,.206,6],[.26,.276,-6],[.33,.346,0]],
}
const run=(k,t)=>{let v=k[0];for(const [a,b,w] of k.slice(1)){const x=max(0,min(1,(t-a)/(b-a)));v+=(w-v)*x*x*(3-2*x)}return v}
const glsl=k=>k.slice(1).reduce((e,[a,b,w])=>`mix(${e},${w.toFixed(2)},smoothstep(${a.toFixed(4)},${b.toFixed(4)},t))`,k[0].toFixed(2))
const clamp=x=>max(0,min(1,x)),sign=Math.sign
// One module (.36 of the cap height) for stems, the main bar and the slabs.
const word=[
 ['M6 0H30L35 5V7.7H10.8V10.6H29.4L35 16.2V23.4L29.4 29H5L0 24V21.3H24.2V18.4H5.6L0 12.8V6Z',35],
 ['M6 0H29L35 6V23L29 29H6L0 23V6ZM10.8 7.8V21.2H24.2V7.8Z',35],
 ['M0 0H29L34.6 5.6V13L31 16.6L34.6 20.2V29H23.8V20.4H10.8V29H0ZM10.8 7.6V12.9H23.6V7.6Z',34.6],
 ['M13 0H27L40 29H28.6L26.4 23.8H13.6L11.4 29H0ZM20 9L16.7 16.8H23.3Z',40],
]
const small=[
 ['M1.6 0H8.6V2.1H2.5V3.4H7.4L9 5V7.6L7.6 9H0V6.9H6.5V5.6H1.6L0 4V1.6Z',9],
 ['M0 0H9V2.2H5.75V9H3.25V2.2H0Z',9],
 ['M0 0H2.5V6.8H6.5V0H9V7.4L7.4 9H1.6L0 7.4Z',9],
 ['M0 0H7.2L9 1.8V7.2L7.2 9H0ZM2.5 2.2V6.8H6.5V2.2Z',9],
 ['M0 0H2.5V9H0Z',2.5],
 ['M1.6 0H7.4L9 1.6V7.4L7.4 9H1.6L0 7.4V1.6ZM2.5 2.2V6.8H6.5V2.2Z',9],
]
// The crown is only seen while the head stands free; behind the word the forehead runs straight up.
const jaw='V-3.4L31 5.4V12.6L25.4 18.6L14 20.6L7.8 21.8V28.4L6.2 30H-6.2L-7.8 28.4V21.8L-14 20.6L-25.4 18.6L-31 12.6V5.4L-22.6 -3.4V'
const arrow='M0 -4.8L5.2 .2H2.4V4.8H-2.4V.2H-5.2Z',code=[0,2,1,3,0]
// Where the paint has come off the steel: five shapes, set by hand at corners and edges.
const chip=[
 'M0 0H8.4L6.6 1.7L4.4 1.2L2.9 2.9L2.1 5.6L0 7.4Z M4.5 3.4L6.1 2.9L5.6 4.7Z',
 'M0 .2L3.4 -.9L5.8 .5L9.4 0L7.4 2.1L4.6 2.7L2.9 1.7L1.2 2.8Z M10.8 .8L12.3 .3L11.8 1.8Z M5.4 3.9L7 3.6L6.3 5Z',
 'M0 0L5.6 -.8L10.6 .1L7 1.2L3.8 .8Z M12.2 .1L14.8 -.3L13.6 .8Z',
 'M0 0L2.2 -.6L2 1.3Z M3.8 1.6L6 1L5.3 3L4.1 2.8Z M7.7 -.3L8.8 .3L8 1.2Z',
 'M0 0L2.6 1.5L2 3.6L4 5.4L3.2 7.6L0 9.4Z M4.9 2.8L6.3 3.2L5.3 4.4Z',
]
// x, y, angle, size, shape: the word, the wings and the head of the finished logo, the slab, the ears.
const wordWear=[
 [-18.7,66,0,1.1,4],[16.4,57,1.571,.62,0],[-4,80.1,3.14,.9,1],[9.4,72.6,.5,.8,3],
 [47,51,0,.95,1],[20.6,80,-1.571,.78,0],[53,71.4,1.3,.8,3],
 [60,51,0,.92,0],[94.8,58,1.571,.9,2],[84.6,72.4,.2,.72,3],
 [120,51,0,.7,1],[136.8,80.1,3.142,.98,0],[108.6,72.4,.4,.75,3],
]
const wingWear=[
 [-23,87,0,1.02,2],[17,97.6,3.142,.92,1],[33.4,87,1.571,.6,2],[148,87,1.571,1.02,0],[104,87,0,.9,1],[96,97.6,3.142,.7,2],[9,100.8,0,.74,2],[118,100.8,0,.6,1],
]
const headWear=[[-31.2,6,-.3,.66,4],[20.6,16,3.4,.62,1],[22.5,-19.6,1.571,.6,2]]
const slabWear=[[-37.4,0,0,.62,0],[43.4,14.2,3.142,.7,0],[21,0,0,.55,2]]
const earWear=[
 [[9.5,20,3.142,.9,4],[-3.5,-10.8,0,.86,1],[-9.5,33,0,.6,4],[21,-.1,3.142,.66,2],[-2,22,1.45,.62,3]],
 [[-9.5,-2.6,0,.78,4],[13,-10.8,0,.9,1],[30.6,-10.8,1.571,.8,0],[9.5,37,3.142,.66,4],[1.4,33,1.2,.56,3]],
]
const wordCuts=[[-10,76,21,.56],[31.4,75,13,.46],[73.4,78.6,24,.6],[112.4,78.4,15,.5]],wingCuts=[[-2,96,9.5,.46],[126.6,96,10,.46],[87.4,97.6,9,.44]]
const poly=q=>new Path2D('M'+q.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z')
// Four shapes for the end of an ear, as [sideways, forward] seen from the last joint: at ease,
// half an arrowhead (the two ears together make one arrow), a whole one, half a slab.
const EASE=[[-9.5,0],[-9.5,8],[-5,22],[2.5,20.5],[9.5,11],[9.5,5],[9.5,0]]
const HALF=[[-9.5,0],[-9.5,2],[-9.5,26],[-9.3,25.9],[24.5,-7.6],[24.4,-7.8],[9.5,-7.8]]
const FULL=[[-9.5,-2],[-19.6,-2],[-.1,17.4],[.1,17.4],[19.6,-2],[19.5,-2.1],[9.5,-2]]
const SLAB=[[-9.5,0],[-9.5,2],[-9.5,4],[-3.5,10.8],[30.4,10.8],[20.5,0],[9.5,0]]
const blend=(a,b,k)=>a.map((p,i)=>[p[0]+(b[i][0]-p[0])*k,p[1]+(b[i][1]-p[1])*k])
// An ear is five hinged plates, given by their lengths and headings (degrees, 0 = straight up).
// Written for the right one, the left is its mirror image.
// `flare` opens the finished pair: fuller in the middle and leaning away from each other.
const LEAN=[0,2,9,15,19],FULLER=[0,0,1.3,1.9,.7]
function ear(x,y,lens,heads,end,flare=0){
 const L=[],R=[],l=[],r=[],rad=PI/180
 let px=x,py=y,a=heads[0]*rad
 lens.forEach((len,i)=>{
  const b=(heads[i]+flare*LEAN[i])*rad,w=9.5+flare*FULLER[i],m=(a+b)/2,k=1/max(.6,abs(cos((b-a)/2))),u=cos(m)*k,v=sin(m)*k
  L.push([px-u*w,py-v*w]);R.push([px+u*w,py+v*w]);l.push([px-u*3.7,py-v*3.7]);r.push([px+u*3.7,py+v*3.7])
  px+=sin(b)*len;py-=cos(b)*len;a=b
 })
 const to=(g,f)=>[px+sin(a)*f+cos(a)*g,py-cos(a)*f+sin(a)*g]
 return {
  tip:[px,py,a],
  skin:poly([...L,...end.map(e=>to(...e)),...R.reverse()]),
  inner:poly([...l,to(-3.7,-5.2),to(-.5,.4),to(.5,.4),to(3.7,-5.2),...r.reverse()]),
 }
}
// Left and right ear for each input. Sideways they run next to each other round the same corner.
const flat5=[0,0,0,0,0],inner5=[[4.2,8.5,12.8,12.8,12.8],[0,45,90,90,90]],outer5=[[13.7,27.4,15.9,15.9,15.9],[0,-45,-90,-90,-90]],hang=[[4,14,14,14,47],[0,45,90,135,180]]
const poses=[
 [[[10,10,10,10,10],flat5],[[10,10,10,10,10],flat5]],
 [hang,hang],
 [outer5,inner5],
 [inner5,outer5],
 [[[10.6,10.6,10.6,10.6,10.6],flat5],[[10.6,10.6,10.6,10.6,10.6],flat5]],
]
// Thrown up on impact. Puffs of earth: start, from the middle, way outwards and up, size, colour.
const PUFF=[[LAND,30,44,20,9,dirt],[LAND+.002,34,52,8,12,dirt],[LAND+.004,28,26,30,8,dirt],[LAND,30,30,6,13,sand],[LAND+.004,32,50,3,9,sand],[LAND+.007,28,16,17,9,sand],
 [STRIKE,48,30,18,9,dirt],[STRIKE+.002,40,-6,26,8,dirt],[STRIKE,50,38,5,8,sand],[STRIKE+.003,38,-8,7,9,sand],[STRIKE+.005,52,18,12,7,sand]]
const SPLASH=[[LAND,12,16,2,7,sand],[LAND+.003,4,8,0,5,dirt],[LAND+.004,17,20,8,4.4,dirt]]
const puff='M-1 -.42L-.42 -1H.42L1 -.42V.42L.42 1H-.42L-1 .42Z'
const ROCK=[[LAND,-34,-48,150,4,.4,steel],[LAND,33,50,132,3.4,1.2,steel],[LAND,-36,-44,96,3,2,dirt],[LAND,35,46,104,3.6,.2,dirt],[LAND,-32,-22,172,2.6,2.6,sand],[LAND,32,30,166,3,3.3,steel],
 [STRIKE,-56,-28,120,3.4,.9,steel],[STRIKE,57,30,128,3,1.7,steel],[STRIKE,-60,-12,140,2.6,2.2,sand],[STRIKE,61,16,118,2.8,.6,dirt]]
const FLAKE=[[-18,76,-11,40,3.4,.3],[-10,51,-18,34,2.4,1],[12,51,-24,48,2.8,2],[38,51,-12,58,2.2,.6],[50,51,4,44,1.7,1.4],[92,51,16,54,3,2.2],[84,51,6,38,1.9,.2],[122,51,20,44,2.6,3],[136,76,12,38,3.6,1.1],[128,51,10,30,1.8,2.6]]
const SPARK=[[30,-.32,44,15,0],[42,-.62,34,12,.004],[46,-.12,36,14,.002],[56,-.44,26,12,.006],[66,-.95,24,10,.001],[68,-.24,18,9,.005],[64,.28,22,9,.003]]
// How the plates turn over, one bar after the other: 1 = the old side, -1 = freshly painted.
const FLIP=[.334,.028,.008]
// At rest: a lamp wanders over the metal, embers rise, now and then a stray shot whistles past and the ears duck.
// Once in a round the five inputs are entered again; the ears jump when the code is accepted. Leaving, they salute.
export const rest=.7
const ROUND=2.2,SKIP=.27,ENTER=1.42,TYPE=.085
const EMBER=[[-24,150,-9,86,1.1,.95],[-6,158,8,70,.8,.7],[17,160,-6,58,.7,.35],[103,160,7,60,.75,.1],[127,156,-8,74,.9,.55],[143,150,6,92,1.1,.25],[150,132,-5,64,.7,.8],[-29,128,6,60,.7,.45]]
export function paint({c,at,cut,clip,fade,fill,stroke,seg,oval,s,fract,withState},t,clock=t){
 c.lineJoin='miter';c.miterLimit=4;c.lineCap='butt'
 const T=clock<rest?t:rest+(clock-rest+SKIP)%ROUND,live=s(t,.60,rest),bye=s(t,.79,.84)*(1-s(t,.93,.99)),typed=T-ENTER-4*TYPE
 const hop=typed>0?exp(-typed*10)*sin(typed*27):0,look=live*(-1.9*(s(T,.71,.728)-s(T,.745,.765))+1.9*(s(T,.745,.765)-s(T,.90,.95)))
 if(live>0)EMBER.forEach(([x,y,vx,up,r,ph],i)=>{const q=fract((clock-.6)/(1.5+.5*ph)+ph);at(x+vx*q+2.4*sin(clock*5+i*2),y-up*q,q*5+i,()=>fill('M-1 -.6L.8 -.9L.6 .5L-.5 .9Z',i%3?fire:hot),live*r*sin(PI*q))})
 const after=(a,b)=>t>=a?exp(-(t-a)*b):0
 // Marks that only take on what is already painted; fresh ones glow and cool down.
 const atop=fn=>withState(()=>{c.globalCompositeOperation='source-atop';fn()})
 const worn=(list,heat,k=1)=>{if(k>0)atop(()=>fade(k,()=>list.forEach(([x,y,a,r,i])=>at(x,y,a,()=>{
  fill(chip[i],bare);if(heat>.07)fade(heat,()=>fill(chip[i],heat>.45?hot:fire))
 },r))))}
 const score=list=>atop(()=>list.forEach(([x,y,len,w],i)=>{
  const k=s(t,WORD+.004*i,WORD+.012+.004*i)
  if(k>0)at(x,y,-1.12,()=>fill(`M0 0L${len*.3} ${-w/2}L${len*k} 0L${len*.55*k} ${w/2}Z`,bare))
 }))
 const landed=t>=LAND,solid=(p,col)=>{fill(p,col);c.fill(p)}
 // Height of the head. It falls, digs in, and is lifted a step with every input.
 let Y=landed?126+6*after(LAND,60)*cos((t-LAND)*120):-60+186*(t/LAND)**1.6
 Y+=-4*s(t,.19,.21)-5*s(t,.26,.28)-6*s(t,.33,.35)+7*s(t,WORD,WORD+.012)-15*s(t,WORD+.02,WORD+.046)
 const tilt=-.1*(s(t,.19,.21)-s(t,.26,.28))+.1*(s(t,.26,.28)-s(t,.33,.35))
 const X=-5*(s(t,.19,.21)-s(t,.26,.28))+5*(s(t,.26,.28)-s(t,.33,.35))
 // --- wings: three plates hammered out of the old logo, then turned over
 if(t>=STRIKE){
  const spread=.86+.17*s(t,STRIKE,STRIKE+.012)-.03*s(t,STRIKE+.012,STRIKE+.04)
  const top=run(tracks.top,t),tall=run(tracks.tall,t)
  ;[['M26.2 0H88L77.4 10.6H26.2Z',0,10.6],['M27.4 0H74.2L69 5.2H32.4Z',13.8,5.2],['M34.6 0H65.8L61 4.8H34.6Z',22.2,4.8]].forEach(([d,y,h],i)=>{
   const q=cos(PI*clamp((t-FLIP[0]-FLIP[2]*i)/FLIP[1])),k=abs(q)
   if(k<.04)return
   for(const j of [-1,1])at(60+run(tracks.slide,t),top+(y+h/2)*tall/27,0,()=>{
    c.translate(0,-h/2);fill(d,q>0?steel:white)
   },j*spread,tall/27*k)
  })
 }
 // --- the rabbit
 const rabbit=()=>{
  // Which of the five poses the ears are in; each plate follows the one before it.
  const step=(u,i)=>{const k=clamp((u-KEY[i]+.01)/.026);return k**1.7}
  const now=(j,part,n)=>{
   const u=t-.0036*n
   let v=poses[0][j][part][n]+(part&&u<LAND?3*sin(u*230+n+j)*n/4:0)
   for(let i=1;i<5;i++){
    const w=poses[i][j][part][n],d=u-KEY[i]-.016
    v+=(w-v)*(part?step(u,i):step(u,i)**2.4)
    if(part&&d>0)v-=.07*(w-poses[i-1][j][1][n])*sin(d*210)*exp(-d*75)
   }
   return v
  }
  // The end snaps open into an arrow as soon as the ear points the right way.
  let open=1
  for(const i of [1,2,3,4])open+=(0-open)*s(t,KEY[i]-.01,KEY[i])+0,open+=(1.16-open)*s(t,KEY[i]+.014,KEY[i]+.026)-.16*s(t,KEY[i]+.026,KEY[i]+.034)
  const both=s(t,LAND-.01,LAND)-s(t,KEY[2]-.01,KEY[2])
  // After the word has landed the ears only slide up and down behind it.
  const base=Y-27
  const down=s(T,SHOT-.026,SHOT-.004),up=j=>s(T,SHOT+.05+.034*(1-j),SHOT+.082+.034*(1-j))
  const peek=j=>41-1.5*s(t,.45,.47)-37*s(t,RISE,RISE+.026)+4.5*s(t,RISE+.026,RISE+.056)+31*(down-up(j))-3*(up(j)-s(T,SHOT+.082+.034*(1-j),SHOT+.13+.034*(1-j)))-4.5*hop-4.5*bye+.9*live*sin(clock*6+(j<0?1.4:0))
  const press=s(t,WORD,WORD+.014)
  const flat=j=>s(t,RISE-.004,RISE+.018)*1.22-.3*s(t,RISE+.018,RISE+.034)+.08*s(t,RISE+.034,RISE+.05)-.8*(down-s(T,SHOT+.062+.034*(1-j),SHOT+.078+.034*(1-j)))+.18*(s(T,SHOT+.066+.034*(1-j),SHOT+.08+.034*(1-j))-s(T,SHOT+.08+.034*(1-j),SHOT+.1+.034*(1-j)))
  const wide=11.4+1.7*press
  for(const j of t<.26?[0,1]:[1,0])at(60+X,0,0,()=>{
   const lens=[0,1,2,3,4].map(n=>now(j,0,n)+((base-peek(j))/5-now(j,0,n))*press),heads=[0,1,2,3,4].map(n=>now(j,1,n))
   const end=blend(blend(EASE,blend(HALF,FULL,both),open),SLAB,flat(j))
   const flare=s(t,RISE,RISE+.03)*(1.12-.12*s(t,RISE+.03,RISE+.06))*(1-.75*(down-up(j)))
   const {skin,inner,tip}=ear(wide,base,lens,heads,end,flare)
   if(t<WORD)cut(()=>{stroke(skin,white,4.4);solid(skin,white)})
   solid(skin,white);solid(inner,yell)
   if(t>=RISE)at(...tip,()=>worn(earWear[j],after(RISE+.02,24),s(t,RISE+.03,RISE+.034)))
  },j?1:-1,1)
  at(60+X,Y,tilt,()=>{
   const free=t<WORD,skull=free?'M-15 -30H15L22.6 -22'+jaw+'-22Z':'M-22.6 -48H22.6'+jaw+'-48Z'
   if(free)cut(()=>{stroke(skull,white,4.4);fill(skull)});fill(skull,white)
   for(const j of [-1,1]){
    fill(`M${j*wide-3.7} ${free?-30:-48}H${j*wide+3.7}V-4H${j*wide-3.7}Z`,yell)
    at(13.1*j+look,2.6-1.3*bye,0,()=>{
     oval(0,0,9.2,9.2,ink)
     oval(0,0,6.7,6.7,yell,1.7)
     stroke('M-3.1 -3.1L3.1 3.1M3.1 -3.1L-3.1 3.1',yell,2.4)
    })
   }
   cut(()=>{fill('M-3.2 12.4H3.2L.7 15.6V17.4H-.7V15.6Z');if(t>.336){fill('M-.65 21.6H.65V31H-.65Z');for(const j of [-1,1])fill(`M${11.4*j-.6} 15.4H${11.4*j+.6}V22H${11.4*j-.6}Z`)}})
   // The nose of the pod, a shield in two halves, folds open into the bow.
   const loose=s(t,.336,.35)*1.18-.18*s(t,.35,.366)
   const half=blend([[1.3,18.6],[29.4,15.4],[14.6,33.4],[1.3,47]],[[5.6,33.2],[23,29.8],[23,43.4],[5.6,40]],loose)
   for(const j of [-1,1])at(0,0,0,()=>{const q=poly(half);cut(()=>{stroke(q,white,3.4);fill(q)});fill(q,white)},j,1)
   cut(()=>fill('M-5.8 30.8H5.8V42.4H-5.8Z'));fill('M-3.4 32.2H3.4V41H-3.4Z',yell)
  })
 }
 if(t<LAND)for(const j of [-1,1])at(60+X,Y,0,()=>{
  const g=1+.12*sin(t*620+j),h=1+.16*sin(t*470+2*j)
  fill(`M27 17L37 5L35 ${-24*g}L41 ${-34*h}L34 ${-72*h}L31 ${-44*g}L27 ${-58*g}L25 -20Z`,fire)
  fill(`M29 9L34 4L32.6 ${-18*h}L33.4 ${-40*h}L29.6 ${-26*g}Z`,hot)
 },j,1)
 if(t<.3)clip('M-40 -200H160V161H-40Z',()=>{
  for(const [t0,x,vx,vy,r,a,col] of ROCK){
   const k=(t-t0)/.15;if(k<=0||k>=1)continue
   at(60+x+vx*k,158-vy*k+118*k*k,a+k*5*sign(vx),()=>fill('M-1 -.5L-.2 -1L.9 -.4L.7 .6L-.4 .9Z',col),r)
  }
  // Earth thrown up by the shield, then by the two ears; a little of it in front of the shield.
  const earth=front=>{if(landed)for(const j of [-1,1])at(60,161,0,()=>{
   for(const [t0,x,vx,vy,r,col] of front?SPLASH:PUFF){
    const k=(t-t0)/.095;if(k<=0||k>=1)continue
    const e=1-(1-k)**2.6
    at(x+vx*e,-vy*e-r*.35,0,()=>fill(puff,col),r*min(1,.45+k*4)*(1-k**2.4))
   }
  },j,1)}
  earth(false);rabbit();earth(true)
 });else rabbit()
 // Sparks where the word strikes the wings.
 for(const j of [-1,1])at(60,86,0,()=>{
  for(const [x,a,way,len,late] of SPARK){
   const k=(t-WORD-late)/.05;if(k<=0||k>=1)continue
   const e=1-(1-k)**2,l=len*(1-k*k)
   at(x+cos(a)*way*e,sin(a)*way*e+9*k*k,a+.35*k,()=>{fill(`M${-l} 0L-1 -1L1.4 0L-1 1Z`,fire);fill(`M${-l*.5} 0L-1 -.6L1 0L-1 .6Z`,hot)})
  }
 },j,1)
 // --- the word dives in front of the ears
 const drop=(t-WORD+.058)/.058
 if(drop>0){
  const y=drop<1?-96*(1-drop**1.8):4.4*after(WORD,34)*cos((t-WORD)*150)
  const speed=drop<1?14*drop**.8:0,z=drop<1?1+.17*(1-drop):1
  const name=()=>at(-60,-65.5,0,()=>{let x=60-78.7;word.forEach(([d,w],i)=>{if(i===3)x-=2.4;at(x,51,0,()=>fill(d,white));x+=w+4.4})})
  cut(()=>at(60,65.5+y,0,()=>fill('M-80 -17.8H80V17.8H-80Z'),z))
  if(speed)for(let i=3;i>0;i--)fade(.3-.07*i,()=>at(60,65.5+y-speed*i*.6,0,name,z))
  at(60,65.5+y,0,name,z)
 }
 // --- the slab and its punched letters
 const slab=s(t,.468,.488)+.05*sin(clamp((t-.488)/.03)*PI)
 if(slab>0)at(60,149.4+[0,1,2,3,4,5].reduce((v,i)=>v+1.1*after(RISE+.01*i,150),0),0,()=>{
  fill('M-37.4 0H37.4L43.5 14.2H-43.5Z',white);worn(slabWear,after(.486,24))
  let x=-32.4
  small.forEach(([d,w],i)=>{if(t>RISE+.01*i)cut(()=>at(x,2.3,0,()=>fill(d),1.08));x+=w*1.08+2.7})
 },slab,1)
 // --- scratches, flying paint, and the stray shot the ears duck away from
 if(t>=WORD){
  const glow=after(WORD,14),sink=run(tracks.top,t)-87
  worn(wordWear,glow);score(wordCuts)
  at(0,sink,0,()=>{worn(wingWear,glow);score(wingCuts)})
  at(60,Y,0,()=>worn(headWear,glow))
 }
 if(t>=WORD&&t<WORD+.14)FLAKE.forEach(([x,y,vx,vy,r,a],i)=>{
  const k=(t-WORD)/.14
  at(x+vx*k,y-vy*k+70*k*k,a+(i%2?7:-6)*k,()=>fill(i%3?'M-1 -.3L.1 -1L1 .1L.2 .8Z':'M-1 -.6L.8 -.9L.6 .5L-.5 .9Z',i%4===1?yell:white),r*(1-k**3))
 })
 const shot=(T-SHOT)/.04
 if(shot>0&&shot<1){
  const x=-50+262*shot,a=max(-31,x-92),b=min(151,x),y=10.6
  if(b>a+2)fill(`M${a} ${y}L${b-(b-a)*.1} ${y-2}L${b} ${y}L${b-(b-a)*.1} ${y+2}Z`,fire),fill(`M${a+(b-a)*.45} ${y}L${b-(b-a)*.1} ${y-1}L${b-1} ${y}L${b-(b-a)*.1} ${y+1}Z`,hot)
 }
 // --- the inputs
 code.forEach((q,i)=>{
  const from=ENTER+TYPE*i,again=T>=from,lit=t>=KEY[i]&&(again||T<ENTER-.09),pop=lit?.5*after(KEY[i],46)+(again?.55*exp(-(T-from)*26):0):0
  fade(s(t,.004+.004*i,.02+.004*i),()=>at(60+(i-2)*15.4,172,q*PI/2,()=>fill(arrow,lit?yell:grey),1+pop))
 })
}
const f4=x=>x.toFixed(4)
export const shader=`
const vec3 diveSteel=vec3(.275,.329,.373);
float diveCoat(sampler2D tex,vec2 uv,float lod){vec4 a=textureLod(tex,uv,lod);return smoothstep(.5,.85,max(a.r,a.g));}
// By day the same plates are painted black, the wear shows bright steel, and the inputs
// become yellow keys with a black arrow.
vec4 diveDay(sampler2D tex,vec2 uv,vec2 p,float t,vec4 a,vec3 c,float rim,float lip,float lamp){
 float pale=smoothstep(.42,.72,c.b)*smoothstep(.5,.7,c.r),gold=smoothstep(.55,.8,c.r)*(1.-smoothstep(.2,.42,c.b));
 // white mixed with the dark ink beside it is a neutral grey: both are dark by day, so the edge between them must not light up
 pale=max(pale,smoothstep(-.06,-.035,c.r-c.b)*smoothstep(.085,.06,c.r-c.b)*smoothstep(.08,.2,c.r));
 vec3 col=mix(c,vec3(.074,.092,.115)+.05*lamp*vec3(.8,.95,1.),pale);
 col=mix(col,c*vec3(1.,.93,.7),gold);
 col+=pale*(max(rim,0.)*vec3(.3,.34,.38)-max(-rim,0.)*.06)-gold*max(-rim,0.)*.25;
 float steel=smoothstep(.045,.065,c.b-c.r)*(1.-pale)*(1.-gold)*step(${f4(WORD-.01)},t);
 col=mix(col,vec3(.6,.67,.72)+.1*lamp+max(lip,0.)*.2,steel);
 vec4 o=vec4(clamp(col,0.,1.)*a.a,a.a);
 if(p.y>163.9){
  float T=now<${f4(rest)}?t:${f4(rest)}+mod(now-${f4(rest)}+${f4(SKIP)},${f4(ROUND)});
  float i=floor((p.x-60.)/15.4+2.5);
  vec2 q=abs(vec2(p.x-60.-(i-2.)*15.4,p.y-172.));
  float on=step(abs(i-2.),2.1),at_=i<.5?${f4(KEY[0])}:i<1.5?${f4(KEY[1])}:i<2.5?${f4(KEY[2])}:i<3.5?${f4(KEY[3])}:${f4(KEY[4])};
  float lit=smoothstep(at_,at_+.004,t)*(1.-step(${f4(ENTER-.09)},T)*step(T,${f4(ENTER)}+${f4(TYPE)}*i)),key=on*smoothstep(.25,-.25,max(max(q.x,q.y)-6.6,(q.x+q.y)-11.))*smoothstep(.004+.004*i,.02+.004*i,t);
  vec3 face=mix(vec3(.74,.79,.84),vec3(1.,.83,.05),lit);
  col=mix(face,mix(vec3(.5,.56,.62),vec3(.074,.092,.115),lit),a.a);
  o=vec4(col*key,key);
 }
 return o;
}
// White and yellow paint on pressed sheet metal, in the light of one slow, dusty lamp.
vec4 diveLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 vec2 p=uv*192.-vec2(36.,11.);
 vec3 c=a.rgb/max(a.a,.004);
 float coat=smoothstep(.45,.8,max(c.r,c.g));
 vec2 n=slope(tex,uv,.7)*.7+slope(tex,uv,1.7)*.3;
 float rim=dot(n,vec2(-.52,-.86));
 // The broken edge of the paint is a step of its own.
 vec2 d=vec2(.42/192.,0.);
 float lip=(diveCoat(tex,uv+d.xx,.4)-diveCoat(tex,uv-d.xx,.4))*(1.-smoothstep(.02,.3,abs(n.x)+abs(n.y)));
 float lamp=exp(-sq((p.x-(now<.7?20.+150.*(t-.45):57.5+76.*sin((now-.7)*2.))+.45*(p.y-70.))/58.));
 float low=0.;
 for(int i=0;i<4;i++){float y=(2.+2.7*float(i))/192.;low+=textureLod(tex,uv-vec2(0.,y),3.4).a-textureLod(tex,uv+vec2(0.,y),3.4).a;}
 low=smoothstep(-.6,3.2,low);
 vec3 col=c*mix(1.,.95+.08*lamp-.075*low,coat);
 col*=mix(vec3(1.),mix(vec3(1.,.985,.95),vec3(1.),lamp),coat);
 col+=coat*(max(rim,0.)*.16-max(-rim,0.)*vec3(.34,.34,.32));
 // Steel: darker, with a soft sheen, and a bright torn line where the light meets the paint.
 float steel=smoothstep(.045,.065,c.b-c.r)*(1.-coat);
 col+=steel*(.05+.13*lamp)*vec3(.8,.95,1.);
 col+=steel*(max(lip,0.)*vec3(.34,.38,.4)-max(-lip,0.)*.12);
 return light?diveDay(tex,uv,p,t,a,c,rim,lip,lamp):vec4(clamp(col,0.,1.)*a.a,a.a);
}
vec4 diveOld(vec2 q){return q.y>180.||q.y<-10.9||q.x<-35.9||q.x>155.9?vec4(0.):textureLod(prevMap,(q+vec2(36.,11.))/192.,0.);}
// The old logo while the shield drives through its middle and the ears hammer the rest flat.
vec4 divePress(vec2 p,float t){
 float d=abs(p.x-60.),side=sign(p.x-60.);
 float nose=-60.+186.*pow(min(1.,t/${f4(LAND)}),1.6)+44.;
 // The shield tears its way: the edges are folded into big teeth and glow for a moment.
 float tooth=abs(fract(p.y*.071+.13*side)-.5)*2.,bite=31.5+4.6*tooth*tooth+1.6*sin(p.y*.31+side);
 float beat=pow(clamp((t-${f4(LAND+.004)})/.028,0.,1.),1.25);
 float roof=mix(-11.+161.*beat,nose-max(0.,d-4.)*.96,step(d,bite));
 roof=min(roof,149.8);
 // The halves lean away from the shield before they are struck.
 float lean=smoothstep(-6.,120.,nose)*step(bite,d);
 vec2 q=vec2(p.x-side*lean*.085*max(0.,150.-p.y),p.y);
 const float c=.06;
 if(roof>-11.){
  float seam=(roof+11.*c)/(1.-c);
  if(p.y<roof)return vec4(0.);
  if(p.y<seam)q.y=-11.+(p.y-roof)/c;
 }
 vec4 old=diveOld(q);
 float heat=step(bite,d)*(1.-smoothstep(0.,5.,d-bite))*smoothstep(-26.,10.,nose-p.y)*(1.-smoothstep(60.,190.,nose-p.y));
 old.rgb=mix(old.rgb,old.a*mix(vec3(1.,.36,.04),vec3(1.,.8,.3),smoothstep(2.4,.4,d-bite)),heat*.9);
 return old;
}
// Three plates: the pressed logo stays readable as stretched colour until they turn over.
vec4 divePlates(vec2 p,float t){
 float top=${glsl(tracks.top)},tall=${glsl(tracks.tall)}/27.,x=(p.x-60.-(${glsl(tracks.slide)}))/.96;
 float y=(p.y-top)/tall;
 vec3 bar=y<12.2?vec3(5.3,-6.,86.):y<20.6?vec3(16.4,86.,122.):vec3(24.6,122.,164.);
 float half_=y<12.2?5.3:y<20.6?2.6:2.4;
 float turn=cos(3.14159*clamp((t-${f4(FLIP[0])}-${f4(FLIP[2])}*(y<12.2?0.:y<20.6?1.:2.))/${f4(FLIP[1])},0.,1.));
 float v=clamp((y-bar.x)/(half_*max(.05,abs(turn)))*.5+.5,0.,1.);
 vec4 old=diveOld(vec2(60.+x*.74,mix(bar.y,bar.z,v)));
 return vec4(mix(diveSteel,old.rgb/max(old.a,.001),old.a),1.);
}
vec4 diveCut(vec2 uv,float t,vec2 p,float k){
 vec4 now=diveLayer(liveMap,uv,t);
 if(t>=${f4(STRIKE)}){
  vec4 raw=textureLod(liveMap,uv,0.);
  float plate=smoothstep(.1,.05,distance(raw.rgb/max(raw.a,.001),diveSteel))*step(.02,raw.a)*step(t,${f4(FLIP[0]+FLIP[1]+3*FLIP[2])});
  return mix(now,divePlates(p,t)*now.a,plate);
 }
 vec4 old=divePress(p,t);
 // The marker beam, and the light of the two blows.
 float x=abs(p.x-60.),beam=smoothstep(.002,.014,t)*(1.-smoothstep(${f4(LAND-.02)},${f4(LAND-.004)},t))*step(p.y,161.)*step(-16.+186.*pow(min(1.,t/${f4(LAND)}),1.6),p.y);
 vec3 blue=light?vec3(.06,.46,.86):vec3(.42,.76,1.);
 old=energy(old,blue,beam*((.95*exp(-x*x*2.6)+.26*exp(-x*.42))*smoothstep(-9.,24.,p.y)+.8*exp(-sq((p.y-160.)/1.5)-sq(x/13.))));
 float blow=t<${f4(LAND)}?0.:exp(-(t-${f4(LAND)})*90.);
 old=energy(old,flame,blow*.75*exp(-sq(x/34.)-sq((p.y-157.)/13.)));
 return now+(1.-now.a)*old;
}
`
// Without WebGL: the old picture is pressed down in narrow strips, first the middle, then the sides.
export function enter2d(ctx,old,live,k,light){
 const n=ctx.canvas.width,u=n/192,t=k*overlap
 if(t<STRIKE)for(let i=0;i<96;i++){
  const d=abs((i+.5)*2-96),nose=-60+186*min(1,t/LAND)**1.6+44,x=i*2*u,w=2*u+.6
  const roof=min(150,d<33?nose-max(0,d-4)*.96:-11+161*clamp((t-LAND-.004)/.028)**1.25)
  const seam=roof>-11?(roof+.66)/.94:-11
  if(roof>-11)ctx.drawImage(old,x,0,w,(seam+11)*u,x,(roof+11)*u,w,(seam-roof)*u)
  ctx.drawImage(old,x,(seam+11)*u,w,(181-seam)*u,x,(seam+11)*u,w,(181-seam)*u)
 }
 ctx.drawImage(live,0,0)
}
// The way back is one more drop: the studio logo comes down on the insignia and presses it into the ground.
export const returnSpan=.5
export function returnToStudio(c,from,home,k,day){
 const n=c.canvas.width,u=n/192,floor=163,hit=.34,c0=.06
 c.scale(u,u);c.translate(36,11)
 const f=clamp((k-.05)/(hit-.05)),dy=k<hit?-176*(1-f**1.7):3*exp(-(k-hit)*24)*cos((k-hit)*70)*(1-clamp((k-.6)/.3)),roof=floor+dy
 const slice=(y0,y1,Y0,Y1,wide=1)=>{if(y1>y0&&Y1>Y0)c.drawImage(from,0,(y0+11)*u,n,(y1-y0)*u,60-96*wide,Y0,192*wide,Y1-Y0)}
 if(k<hit){
  const seam=min(181,(roof+11*c0)/(1-c0))
  if(roof>-11)slice(-11,seam,roof,seam);
  slice(max(-11,roof>-11?seam:-11),181,max(-11,roof>-11?seam:-11),181)
  // the marker beam under the falling logo
  const on=clamp(k/.03)*(1-clamp((k-hit+.05)/.04))
  c.fillStyle=day?'#1b74d8':'#7cc8ff'
  for(let i=0;i<30;i++){const y=max(roof,-11)+i*(floor-max(roof,-11))/30,h=(floor-max(roof,-11))/30+.05;c.globalAlpha=on*min(1,(y+11)/26)*.9;c.fillRect(59.6,y,.8,h);c.globalAlpha*=.3;c.fillRect(58.4,y,3.2,h)}
  c.globalAlpha=1
 }else{
  const thin=clamp((k-hit)/.13)
  if(thin<1)slice(-11,181,163+11.5*thin,174.5,1+.1*thin)
 }
 c.drawImage(home,-36,-11+dy,192,192)
 if(k>=hit)for(const j of [-1,1])for(const [t0,x,vx,vy,r,col] of PUFF){
  const q=(k-hit-(t0-LAND)*1.6)/.3;if(q<=0||q>=1)continue
  const e=1-(1-q)**2.6,z=r*.8*min(1,.45+q*4)*(1-q**2.4)
  c.save();c.translate(60+j*(x+vx*e),174-vy*.7*e-z*.3);c.scale(z,z);c.fillStyle=col;c.fill(new Path2D(puff));c.restore()
 }
}
