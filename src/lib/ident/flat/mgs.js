import { surface } from '../surface.js'
// The alert mark splits and becomes a rabbit's two ears. One of them is lost: only smoke
// still keeps its shape, until four red shells click into its place. With every shell one
// red letter of the name comes down, above the white line that was there first.
export const notes={
 idea:'一只回收气球把旧标志从中间吊起来，两边垂下来，晃一晃，被一把拽上天，只剩一团尘。红色的警报“！”沿着同一条线砸下来，从顶上劈成两半，成了兔子的两只长耳朵。右边那只耳朵没了，只有烟还记得它的形状；四片红漆外壳一片一片扣上去补位，每扣一片，就有一个红字落到白字上面。停住以后，烟一直在飘，光在脸上慢慢移，义耳隔几秒像手指一样依次张开又合上，缝里能看见那只烟耳朵。',
 research:'标题：在官方封面上量过，“！”外边斜率约 .139，上段占三分之二，中间的缺口很深；白字笔画约为字高的 .137，红字更粗。官方标题两行相叠，照搬过来像排错了，所以这里两行分开、左右对齐。为什么这样做：标志公司说明过，片名是先把一部分藏在黑暗里，之后才补全的；片名讲的是失去肢体和同伴的人。气球回收是游戏里最有名的动作，气球张开后先停一瞬，再被拽上天。取舍：不画人物侧脸、眼罩、弹片和组织徽章。',
 sources:['https://prologue.com/?p=4144','https://blog.playstation.com/archive/2014/06/13/metal-gear-solid-v-will-make-laugh-well-cry/','https://en.wikipedia.org/wiki/Fulton_surface-to-air_recovery_system','https://store.steampowered.com/app/287700/']
}
// Beats, as fractions of the exposure.
const YANK=.2,STAGE=.3,LAND=.352,SPLIT=.405,LOSE=.46,CLICK=[.525,.5475,.57,.5925],OPEN=.745,FIRST=.78,EVERY=1.6
export const overlap=.27
export const legibleAt=.61
export const rest=.72
export const fit=.93

// The doll is painted in data colours. Cloth is bluish and metal is yellowish, so a half
// covered pixel can never be taken for the other one; the darker channel is the light on
// it. What red has more than green says "behind the red glass".
const two=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')
// Without WebGL nothing turns these data into cloth, so plain colours are used there.
let plain=null,asked=null
const flat=()=>{const way=(globalThis.HTMLCanvasElement || OffscreenCanvas).prototype.getContext;if(asked!==way){asked=way;try{const g=surface().getContext('webgl2');plain=!g;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{plain=false}}return plain}
const lit=l=>flat()?(l<20?'#a59d88':l>200?'#fff6df':'#4a4439'):'#'+two(l)+two(l)+two(l+40),steel=l=>flat()?(l<1?'#8e0a12':l>100?'#d8c9c4':'#1d0a0c'):'#'+two(l+40)+two(l+40)+two(l)
const RED='#e30d14',BONE='#eef0e2',GLASS='#be0000'
const n=v=>v.toFixed(2)
const line=pts=>'M'+pts.map(p=>n(p[0])+' '+n(p[1])).join('L')+'Z'
const {exp,sin,cos,abs,min,max}=Math

// The mark: one long wedge, cut by a gap and a notch.
const DROP=3
const TOP=-4,BASE=88,DOT=98.5,END=134,TIP=60,NOTCH=8.6
const half=y=>33.5-.139*(y-TOP),inner=y=>NOTCH*max(0,(TIP-y)/(TIP-TOP))
// The new ear is made of four shells. Their seams rise to the outside and make a step.
const RISE=.24
const seam=(y0,step,at0)=>{
 const a=60+inner(y0),far=(x,y)=>{let e=y;for(let i=0;i<9;i++)e=y-RISE*(60+half(e)-x);return [60+half(e),e]}
 const x=a+(half(y0)-inner(y0))*at0,y=y0-RISE*(x-a)
 return [[a,y0],[x,y],[x+(step?.6:0),y-step],far(x+(step?.6:0),y-step)]
}
const GAP=1.25
const seams=[[43,0,.5],[32.3,2.3,.42],[21.4,2.3,.42],[10.5,2.3,.42]].map(v=>seam(...v))
const lift=(q,d)=>q.map(([x,y],i)=>[i===0?60+inner(y-d):i===3?60+half(y-d):x,y-d])
const roof=[[60+inner(TOP),TOP],[60+half(TOP),TOP]]
const shells=seams.map((q,i)=>line([...lift(q,GAP),...(i<3?seams[i+1]:roof).slice().reverse()]))
const gaps=seams.map(q=>line([...q,...lift(q,GAP+.3).reverse()]))
const screws=[36,25,14.1,3.2].map(y=>[60+inner(y)+(half(y)-inner(y))*.76,y-RISE*(half(y)-inner(y))*.76+1.2])
const wedge=root=>line([[60-half(TOP),TOP],[60-inner(TOP),TOP],[60,TIP],...root,[60+half(BASE),BASE],[60-half(BASE),BASE]])
const whole=wedge(roof),stump=wedge(seams[0])
const dot=line([[60-half(DOT),DOT],[60+half(DOT),DOT],[60+half(END),END],[60-half(END),END]])
// Head: a softly squared ball of cloth.
const HX=60,HY=70,RX=33,RY=27,EYE=73.5
const head=line(Array.from({length:72},(_,i)=>{
 const a=i/72*Math.PI*2,x=cos(a),y=sin(a),k=Math.pow(Math.pow(abs(x),2.3)+Math.pow(abs(y),2.3),-1/2.3)
 return [HX+RX*x*k,HY+RY*y*k]
}))
const seamX=y=>34.2+Math.pow((y-70)/21,2)*3.6
const cheek='M'+Array.from({length:12},(_,i)=>{const y=49+i*3.9;return n(seamX(y))+' '+n(y)}).join('L')
const ear='M37 52C28 41 20 26 18.5 11C17.5 1 20 -7 26.500 -7C36 -7 47 5 52 20C55 30 57 41 56 52Z'
const loop='M3 -3.300C11 -9.300 21 -12.800 30.500 -14.300C28 -6.300 28 5.700 31 14.200C21 11.700 11 8.200 3 3.200Z'

// Letters: one monoline alphabet, 100 units high, level cuts at the cap and base lines.
// [advance, centre line, how far round letters pass the lines]
function alphabet(w){
 const h=w/2,q=(...a)=>a.map(v=>typeof v==='number'?+v.toFixed(2):v).join(' ')
 const R=51-h,u=37-h,d=50-h,b=(60-w)/2,k=.416
 return {
  S:[70,q('M',64,19.2,'C',57.4,11.6,48,h-1,37,h-1,'C',21.8,h-1,11.2,16.8,11.2,28.8,'C',11.2,41.4,22.8,45.4,36.4,49,'C',51.6,53,62.4,58.4,62.4,71.6,'C',62.4,84,51.8,101-h,37.4,101-h,'C',26.6,101-h,16.6,96.4-h*.5,8,83-h*.3),1.2],
  O:[102,q('M',51,50-R,'A',R,R,0,1,1,50.9,50-R,'Z'),1.2],
  R:[74,q('M',h,100,'V',h,'H',43,'A',b,b,0,0,1,43,h+2*b,'H',h,'M',36,h+2*b-2,'L',71,108),0],
  A:[104,q('M',9.5-8*k,108,'L',51.5+6*k,-6,'M',94.5+8*k,108,'L',52.5-6*k,-6,'M',22,72,'H',82),0],
  T:[77,q('M',0,h,'H',77,'M',38.5,h,'V',100),0],
  U:[75,q('M',h,0,'V',101-h-u,'A',u,u,0,0,0,h+2*u,101-h-u,'V',0),1.2],
  D:[84,q('M',h,h,'H',34,'A',d,d,0,0,1,34,100-h,'H',h,'Z'),0],
  I:[w,q('M',h,0,'V',100),0],
 }
}
const thick=alphabet(17.5),thin=alphabet(13.6)
// Two lines of the same width, one under the other: they never touch.
const LEFT=9,RIGHT=111,CAPR=15.8,CAPW=9.6,YR=139.8,YW=YR+CAPR+3.4
const row=(set,word,cap)=>{
 const wide=[...word].map(k=>set[k][0]*cap/100),gap=(RIGHT-LEFT-wide.reduce((a,b)=>a+b))/(word.length-1)
 let x=LEFT
 return [...word].map((k,i)=>{const place=x;x+=wide[i]+gap;return [k,place]})
}
// letter, place, stem (it catches a hair of light before the letter itself is there)
const upper=row(thick,'SORA',CAPR)
const lower=row(thin,'STUDIO',CAPW).map((l,i)=>[...l,[37,38.5,6.8,6.8,6.8,95][i]])

const ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a)))
const soft=x=>x*x*(3-2*x)
const bump=(t,a,b,c,d)=>soft(ramp(t,a,b))*(1-soft(ramp(t,c,d)))
// How the old logo hangs: raised by the middle, dropping at the sides, then torn away.
// The shader uses the same three curves.
const raise=t=>{const s=t-.055;return (s>0?8.5*(1-exp(-s*70)*cos(s*75)):0)-3.4*bump(t,.176,.2,.2,.214)-1.5*bump(t,.018,.028,.028,.05)}
const sway=t=>{const s=max(0,t-.06);return .055*sin(s*58)*min(1,s*30)*exp(-s*7)}
const torn=(t,y)=>{const z=max(0,t-YANK-(y+11)*.00012);return 211000*z*z}

function fulton(tools,t){
 const {c,at,fade,clip,fill,stroke,seg,oval,s}=tools
 const px=60-42*sway(t),py=52-raise(t)-torn(t,52)
 const CORD='#9b967f',SEAM='#8f8a76'
 // the balloon shoots out of the pack, fills, tugs, and is gone first
 const u=t-.04,full=u>0?1-exp(-u*58)*cos(u*105):0
 const away=max(0,t-YANK+.014),by=9+43*exp(-max(0,u)*75)-90000*away*away+1.2*sin((t-.1)*50)*s(t,.09,.12)
 const bx=60-sway(t)*4
 if(u>0){
  const ring=min(by+29,py-7),rx=px+(bx-px)*.4
  c.lineCap='butt'
  for(const x of [-11.6,-6.6,0,6.6,11.6])seg(bx+x*full,by+(8.6+.018*(134-x*x))*full,rx,ring,CORD,.5)
  seg(rx,max(ring,-20),px,py-4,CORD,.85)
  const wob=.05*sin(u*150)*exp(-u*22)
  at(bx,by,sway(t)*1.6,()=>{
   oval(0,0,15,15.8,'#e6e1cd')
   clip('M-15 0A15 15.800 0 1 0 15 0A15 15.800 0 1 0 -15 0Z',()=>{
    fill('M-20 -20H20V20H-20ZM-19 -4A16.500 16.500 0 1 0 14 -4A16.500 16.500 0 1 0 -19 -4Z','#b5af99')
    fill('M-20 -20H20V20H-20ZM-22.500 -8A18.500 18.500 0 1 0 14.500 -8A18.500 18.500 0 1 0 -22.500 -8Z','#8a8571')
    for(const r of [5.2,10.8])oval(0,0,r,15.8,SEAM,.45)
    seg(0,-16,0,16,SEAM,.45)
    for(const y of [-8.4,5.4])stroke('M-15 '+y+'Q0 '+(y+4.6)+' 15 '+y,SEAM,.45)
    c.lineCap='butt'
    for(const x of [-11.6,-6.6,0,6.6,11.6])seg(x,5.6+.018*(134-x*x),x,10.4+.018*(134-x*x),'#3c3b2e',1.7)
   })
  },full*(1+wob),full*(1-wob))
  oval(rx,ring,1.7,1.7,'#2c2b22');oval(rx,ring,1.05,1.05,'#ff3a26')
 }
 // the pack, strapped on with one slap
 const slap=ramp(t,.006,.02)
 fade(slap,()=>at(px,py,.35*(1-slap)+sway(t)*2,()=>{
  c.lineCap='butt'
  seg(-17,-5.500,17,6,'#33331f',2.3);seg(-17,6,17,-5.500,'#33331f',2.3)
  fill('M-8 -5.500Q-8 -7 -6.500 -7H6.500Q8 -7 8 -5.500V6Q8 7.500 6.500 7.500H-6.500Q-8 7.500 -8 6Z','#55553a')
  fill('M-8.600 -6.200Q-8.600 -7.600 -7 -7.600H7Q8.600 -7.600 8.600 -6.200V-.4Q0 2.400 -8.600 -.4Z','#6d6b49')
  for(const x of [-4.6,4.6]){seg(x,-7.400,x,4,'#33331f',1.5);fill('M'+n(x-1.4)+' .8H'+n(x+1.4)+'V3.200H'+n(x-1.4)+'Z','#b9b498')}
 },1+.8*(1-slap)))
}

export function paint(tools,t,now=t){
 if(t<STAGE){if(t>.006)fulton(tools,t);return}
 const {c,at,fade,cut,crop,withState,s}=tools
 // the doll and the mark keep their colours on a light page, only the white letters follow it
 const path=p=>typeof p==='string'?new Path2D(p):p,fill=(p,col='#ffffff')=>{c.fillStyle=col;c.fill(path(p))},stroke=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path(p))}
 const seg=(x,y,X,Y,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()},oval=(x,y,a,b,col='#ffffff',w=0)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
 const add=fn=>withState(()=>{c.globalCompositeOperation=flat()?'multiply':'lighter';fn()})
 const g=now<FIRST?0:OPEN+(now-FIRST)%EVERY*.5 // the hand of red shells opens now and then
 const fall=ramp(t,.334,LAND),hit=max(0,t-LAND)
 if(fall<=0)return
 c.translate(0,DROP-150*(1-fall));c.lineJoin='miter';c.miterLimit=4

 // Without WebGL the smoke is drawn too: thin curls that climb, widen and are gone.
 if(flat()&&t>.42)for(let i=0;i<7;i++){
  const x=(now*.34+i/7)%1,left=i%3===2,X=left?22:88+i%2*5,Y=(left?126:66)-(left?34:58)*x,w=(left?-1:1)*(3+9*x)
  fade(.34*sin(x*Math.PI)*s(t,.42,.5),()=>{c.lineCap='round';stroke('M'+n(X)+' '+n(Y+15)+'C'+n(X+w)+' '+n(Y+9)+' '+n(X-w*.6)+' '+n(Y+4)+' '+n(X+w*.9)+' '+n(Y-5),'#8d9a98',1.4+4.2*x)})
 }
 // --- the doll -------------------------------------------------------------
 if(t>.375){
  const dark=lit(9),up=max(0,t-SPLIT),swing=t<SPLIT?-.6:-.6*exp(-up*34)*cos(up*64)
  at(47,50,swing,()=>{c.translate(-47,-50);fill(ear,dark)})
  fill(head,dark)
  // seam on the lit cheek
  c.lineCap='round'
  cut(()=>stroke(cheek,BONE,.55))
  for(let i=0;i<6;i++){const y=54+i*6.2,x=seamX(y),a=.24+(y-70)*.008
   at(x,y,a,()=>{cut(()=>{seg(-1.5,.62,2.1,.62,BONE,.8);oval(-2.1,.1,.55,.55);oval(2.1,.1,.55,.55)});seg(-1.9,0,1.9,0,lit(170),.8)})}
  // bow, unfolding from its knot
  const bow=max(0,t-.42),open=1-exp(-bow*40)*cos(bow*70)
  if(bow>0)for(const j of [-1,1])at(60,112.3,.06*j*(1-open),()=>fill(loop,dark),j*max(.12,open),.55+.45*min(1,open))
  oval(60,112.3,6,6.6,dark)
  // buttons, sewn on stitch by stitch
  for(const j of [-1,1])at(HX+11*j,EYE,.08*j,()=>{
   const a=.452+(j>0?.022:0),k=s(t,a,a+.022),m=s(t,a+.022,a+.044)
   cut(()=>oval(0,0,7.9,7.9))
   oval(0,0,6.5,6.5,lit(j<0?96:62),.9)
   c.lineCap='butt'
   cut(()=>oval(0,0,5.6,5.6))
   if(k>0)seg(-3.9,-3.9,-3.9+7.8*k,-3.9+7.8*k,lit(214),2.4)
   if(m>0){cut(()=>seg(3.9,-3.9,3.9-7.8*m,-3.9+7.8*m,BONE,3.1));seg(3.9,-3.9,3.9-7.8*m,-3.9+7.8*m,lit(214),2.4)}
  })
 }
 // --- the red glass --------------------------------------------------------
 const leap=3.4*exp(-hit*50)*abs(sin(hit*92)),thud=fall<1?0:exp(-hit*62)*cos(hit*120)
 add(()=>{
  at(0,-leap,0,()=>fill(t<LOSE+.07?whole:stump,GLASS))
  at(60,END,0,()=>{c.translate(-60,-END);fill(dot,GLASS)},1+.10*thud,1-.18*thud)
 })
 if(flat()&&t>.5){c.lineCap='butt';for(const j of [-1,1])at(HX+11*j,EYE,.08*j,()=>{seg(-3.9,-3.9,3.9,3.9,'#ffd9c4',2.4);seg(3.9,-3.9,-3.9,3.9,'#ffd9c4',2.4)})}
 // --- the ear that replaces the lost one: red shells, one click after the other --
 let rise=0
 shells.forEach((p,i)=>{
  const x=ramp(t,CLICK[i]-.032,CLICK[i])
  if(x<=0)return
  rise+=2*bump(g,OPEN+.016*i,OPEN+.016*i+.034,OPEN+.07-.008*i,OPEN+.112-.008*i)
  const [cx,cy]=screws[i],off=1-x*x,after=max(0,t-CLICK[i]),kick=1.1*exp(-after*75)*sin(after*120)
  at(cx+25*off-kick+rise*.136,cy-8*off-rise,.42*off,()=>{
   c.translate(-cx,-cy)
   if(x===1){cut(()=>fill(gaps[i]));fill(gaps[i],steel(3))}
   fade(min(1,x*2.5),()=>{cut(()=>fill(p));fill(p,steel(0));add(()=>fill(p,GLASS))})
   // its screw turns in
   if(x===1)at(cx,cy,-2.4*exp(-after*26),()=>{
    cut(()=>oval(0,0,1.35,1.35));oval(0,0,1.35,1.35,steel(4));c.lineCap='butt';seg(-.8,.55,.8,-.55,steel(150),.5)})
  })
 })

 // --- the name -------------------------------------------------------------
 c.lineCap='butt'
 const glyph=(set,k,w,x,y,cap,col,over=0,pen=stroke)=>{
  const [width,d,lap]=set[k]
  at(x,y,0,()=>crop(-20,-lap-over,width+40,100+2*lap+2*over,()=>pen(d,col,w)),cap/100)
 }
 lower.forEach(([k,x,stem],i)=>{
  const a=.436+.0135*i
  fade(s(t,a+.012,a+.04),()=>glyph(thin,k,13.6,x,YW,CAPW,BONE,0,tools.stroke))
  const hair=bump(t,a,a+.014,a+.022,a+.062)
  if(hair>0)fade(.75*hair,()=>seg(x+stem*CAPW/100,YW-2.4*hair,x+stem*CAPW/100,YW+CAPW+5*hair,BONE,.3))
 })
 upper.forEach(([k,x],i)=>{
  const u=ramp(t,CLICK[i]-.03,CLICK[i]),after=max(0,t-CLICK[i])
  if(u>0)fade(min(1,u*1.8),()=>glyph(thick,k,17.5,x,YR-11*(1-u*u)+(u===1?.9*exp(-after*80)*sin(after*140):0),CAPR,RED))
 })
}

const f=v=>v.toFixed(5)
// The same without WebGL: the old picture hangs in strips from the cord, and is torn away.
export function enter2d(c,from,to,k){
 const t=k*overlap,w=c.canvas.width,u=w/192,q=max(0,t-.06),hang=t>.06?15*(1-exp(-q*55)*cos(q*95)):0,N=48
 for(let i=0;i<N;i++){
  const X=(i+.5)/N*192-96,x=X/80,z=max(0,t-YANK-.01*x*x),up=raise(t)+211000*z*z,left=i*w/N
  if(up<210)c.drawImage(from,left,0,w/N,w,left-.5,(hang*x*x-up)*u,w/N+1,w*(1+z*30))
 }
 c.drawImage(to,0,0)
}
export const shader=`
// Smoke is built from round puffs that melt into each other.
float mgsPuffs(vec2 q){float n=noise(q)*.66+noise(mat2(.8,.6,-.6,.8)*q*1.7+3.1)*.34;return .57+.50*smoothstep(.08,.92,n);}
float mgsSoft(vec2 q){return .66*noise(q)+.34*noise(mat2(.8,.6,-.6,.8)*q*2.3+4.7);}
float mgsBump(float t,float a,float b,float c,float d){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
float mgsHand(){return now<${f(FIRST)}?0.:${f(OPEN)}+.5*mod(now-${f(FIRST)},${f(EVERY)});}
float mgsRing(float t,float a,float slow,float fast){float s=max(0.,t-a);return exp(-s*slow)*sin(s*fast);}
// How thick the smoke is. First the dust the old logo leaves behind, then one stream:
// up from the lower left, behind the head, to the lost ear.
vec2 mgsCloud(vec2 p,float t){
 // the landing pushes everything away for a moment
 vec2 from=p-vec2(60.,100.);
 p-=from/max(1.,length(from))*30.*exp(-max(0.,t-${f(LAND)})*17.)*step(${f(LAND)},t)*exp(-length(from)/70.);
 vec2 seed=vec2(33.6,17.1),drift=vec2(-.34,.86)*now;
 vec2 w=vec2(mgsSoft(p*.021+seed+drift*.6),mgsSoft(p*.021+seed+vec2(5.2,1.3)+drift*.6))-.5;
 vec2 q=p*.034+seed+drift+1.15*w;
 float shape=.56*mgsPuffs(mat2(.87,.5,-.5,.87)*q)+.29*mgsPuffs(mat2(.42,.91,-.91,.42)*q*2.05+3.3)+.15*mgsPuffs(mat2(-.17,.985,-.985,-.17)*q*4.1+7.1);
 vec2 toward=vec2(.17,-.17);float lit=.56*mgsPuffs(mat2(.87,.5,-.5,.87)*(q+toward))+.29*mgsPuffs(mat2(.42,.91,-.91,.42)*(q+toward)*2.05+3.3)+.12;
 vec2 k=p+30.*w;
 float l=smoothstep(-26.,118.,k.x);
 float env=1.-length(vec2((k.x-62.)/80.,(k.y-mix(106.,58.,l*l*(1.6-.6*l)))/mix(20.,36.,l)));
 // it never reaches the border of the picture or the name
 vec2 far=abs(p-vec2(60.,64.))/vec2(92.,70.);
 env-=1.1*smoothstep(.70,1.,max(far.x,far.y))+.6*smoothstep(116.,136.,p.y);
 env=env*1.10-1.3*(1.-smoothstep(.34,.50,t));
 float s=sat((t-.205)/.10),g=1.-sq(1.-s);
 float dust=1.25*(1.-length((k-vec2(60.,128.-14.*g))/vec2(16.+66.*g,9.+19.*g)))-1.3*smoothstep(.245,.36,t)-3.*step(t,.205);
 return vec2(max(env,dust)+1.5*(shape-.82),1.7*(shape-lit)+.10);
}
// The lost ear: threads of smoke rise from the head, keep the shape and gather at the tip.
// x: density, y: how bright the thread is
vec2 mgsGhost(vec2 p,float t){
 float up=smoothstep(48.,-6.,p.y);
 p+=up*(vec2(9.,5.)*(vec2(mgsSoft(p*.045+vec2(2.,.9*now)),mgsSoft(p*.045+vec2(9.,.9*now)))-.5));
 p.x-=3.*sq(smoothstep(6.,-10.,p.y));
 float s=(p.y+5.5)/57.5,b=clamp(s,.03,1.);
 float w=b<.46?15.9*sqrt(1.-sq((.46-b)/.46)):15.9-6.4*pow((b-.46)/.54,1.3);
 float u=(p.x-92.5+19.*s)/w;
 float bend=mgsSoft(vec2(u*1.1+4.,s*2.6+1.7*now));
 float f=noise(vec2(u*2.3+1.9*bend+7.,s*1.5+1.1*now)),h=noise(vec2(u*5.1+2.6*bend+3.,s*2.2+1.6*now));
 float thread=.65*pow(1.-abs(2.*f-1.),3.)+.35*pow(1.-abs(2.*h-1.),3.);
 float edge=1.02+.30*(noise(vec2(s*5.+1.5*now,step(0.,u)*7.+2.))-.5)*up;
 float d=smoothstep(edge,edge-.26,abs(u))*smoothstep(-.085,.16,s)*smoothstep(1.,.72,s);
 float rim=smoothstep(.45,.92,abs(u));
 return vec2(d*(.26+.40*rim+.62*thread),.25+.45*rim+.75*thread);
}
// Plain weave: slope of the thread that lies on top, and the pinholes between threads.
vec3 mgsWeave(vec2 w){
 vec2 f=fract(w)-.5,g=abs(f);
 float odd=mod(floor(w.x)+floor(w.y),2.);
 vec2 n=mix(vec2(.8*f.x,2.2*f.y),vec2(2.2*f.x,.8*f.y),odd);
 float side=mix(g.y,g.x,odd);
 return vec3(n,min(1.,.30*smoothstep(.30,.50,side)+1.5*smoothstep(.22,.5,g.x)*smoothstep(.22,.5,g.y)));
}
float mgsCloth(vec4 c){return sat((c.b-c.g)*6.375);}
vec2 mgsPuff(sampler2D tex,vec2 uv,float lod){
 vec2 d=vec2(.8*exp2(lod)/res,0.);
 return vec2(mgsCloth(textureLod(tex,uv+d,lod))-mgsCloth(textureLod(tex,uv-d,lod)),
             mgsCloth(textureLod(tex,uv+d.yx,lod))-mgsCloth(textureLod(tex,uv-d.yx,lod)));
}
// How far each ear leans outwards: x straight, y bent. Closed, the two are one mark.
vec2 mgsEars(float side,float t){
 float s=max(0.,t-${f(SPLIT)}-(side>0.?.007:0.));
 float open=1.-exp(-s*36.)*cos(s*84.);
 vec2 e=vec2((open-1.)*8.6,0.);
 if(s<=0.)e.x-=.5;
 e.y+=2.2*mgsRing(t,${f(SPLIT+.016)},26.,92.)-1.3*mgsRing(t,${f(LAND)},40.,130.);
 if(side>0.)e.y-=1.7*(mgsRing(t,${f(CLICK[0])},44.,115.)+mgsRing(t,${f(CLICK[1])},44.,115.)+mgsRing(t,${f(CLICK[2])},44.,115.)+1.5*mgsRing(t,${f(CLICK[3])},34.,105.));
 else e.y+=3.6*mgsRing(mgsHand(),${f(OPEN+.062)},30.,84.)+smoothstep(.56,.70,t)*(1.7*sin(now*4.6+.6)+.7*sin(now*7.9));
 // before it leaves, it hears something: both ears come up, nearly one mark again
 float heard=smoothstep(.850,.880,t);
 e.x-=4.2*heard;e.y+=1.6*mgsRing(t,.872,26.,88.);
 return e;
}
vec4 mgsSmoke(vec2 p,float t){
 if(t<.205)return vec4(0.);
 float mist=smoothstep(.34,.50,t);
 vec2 cl=mgsCloud(p,t);
 float dens=smoothstep(-.08,.78,cl.x),side=smoothstep(-.22,.42,cl.y);
 float haze=.20*mist*(1.-smoothstep(0.,1.,length((p-vec2(62.,66.))/vec2(88.,68.))));
 float dusty=1.-smoothstep(.25,.40,t);
 vec3 fog=mix(mix(vec3(.080,.112,.120),vec3(.13,.12,.10),dusty),mix(vec3(.55,.65,.655),vec3(.70,.66,.57),dusty),side*(.30+.70*dens));
 fog=mix(vec3(.13,.18,.19),fog,sat(dens*2.));
 float fa=sat(dens*.92+haze*(1.-dens));
 if(light){fog=mix(mix(vec3(.43,.49,.54),vec3(.56,.51,.43),dusty),mix(vec3(.72,.77,.80),vec3(.78,.74,.66),dusty),side*(.30+.70*dens));fa*=mix(.58,.85,dusty);}
 fa=max(0.,fa+(hash(gl_FragCoord.xy)-.5)*.010*smoothstep(0.,.02,fa)); // hides the 8 bit steps
 // a searchlight passes behind it; where it is, the smoke and the glass in front of it wake up
 float beam=exp(-sq((p.x-60.-78.*sin(now*1.9-.7)-.3*(p.y-60.))/46.))*mist;
 if(light)fa*=1.-.35*beam;else{fog*=.74+.50*beam;}
 return vec4(fog*fa,fa);
}
// the balloon and its pack are painted in real colours; one red beacon glows
vec4 mgsPack(sampler2D tex,vec2 uv,vec4 col){
 vec4 a=textureLod(tex,uv,0.),b=textureLod(tex,uv,3.6);
 return energy(a+col*(1.-a.a),vec3(1.,.16,.08),.9*sat(b.r-1.6*b.g));
}
vec4 mgsLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*192.-vec2(36.,14.);
 vec4 col=mgsSmoke(p,t);
 if(t<${f(STAGE)})return mgsPack(tex,uv,col);
 float mist=smoothstep(.34,.50,t);
 float ghost=smoothstep(${f(LOSE)},${f(LOSE+.05)},t)*(1.3-.3*smoothstep(.52,.61,t))+.6*mgsBump(mgsHand(),${f(OPEN)},${f(OPEN+.05)},${f(OPEN+.07)},${f(OPEN+.15)});
 if(ghost>0.&&p.x>58.&&p.y<54.){
  vec2 gh=mgsGhost(p,t);
  float ga0=sat(gh.x*.86*ghost);
  vec3 gc=mix(vec3(.20,.27,.28),vec3(.76,.87,.87),sat(gh.y));
  if(light)gc=mix(vec3(.30,.36,.40),vec3(.58,.65,.69),sat(gh.y));
  gc=mix(gc,vec3(.85,.10,.08)*sat(.3+gh.y),1.-smoothstep(${f(LOSE+.01)},${f(LOSE+.06)},t));
  col=vec4(gc*ga0+col.rgb*(1.-ga0),ga0+col.a*(1.-ga0));
 }
 float behind=dot(col.rgb,vec3(.33));
 // --- the ears move, everything below them stands still
 float side=p.x<60.?-1.:1.,up=clamp((60.-p.y)/64.,0.,1.15);
 vec2 lean=mgsEars(side,t);
 vec2 q=vec2(p.x-side*(lean.x*up+lean.y*up*up),p.y);
 vec2 st=(q+vec2(36.,14.))/192.;
 vec4 a=textureLod(tex,st,0.);
 if(t<${f(LAND)}){a*=0.;for(int i=0;i<40;i++)a+=.025*textureLod(tex,st+vec2(0.,.0096*float(i)),2.);} // it falls as one streak, without steps
 if(p.y<137.5){
  float object=0.,lacquer=0.;
  // --- the doll
  vec2 h=(q-vec2(60.,70.))/vec2(33.,27.);
  float ball=pow(pow(abs(h.x),2.3)+pow(abs(h.y),2.3),1./2.3);
  float there=smoothstep(.38,.43,t);
  float inHead=(1.-smoothstep(.985,1.005,ball))*step(.375,t);
  float raw=(a.b-a.g)*6.375;
  float cloth0=sat(raw),metal=sat(-raw);
  float cover=max(max(cloth0,inHead*(1.-metal))*there,metal);
  float hole=inHead*(1.-cloth0)*(1.-metal);
  float L=max(0.,min(a.g,a.b)-.035*cloth0);
  if(cover>.003){
   float z=sqrt(max(.02,1.-min(1.,ball*ball)));
   vec3 nrm=vec3(h*ball/max(.05,length(h)),z);
   vec2 g=mgsPuff(tex,st,3.3)*.55+mgsPuff(tex,st,4.6)*.75;
   vec3 pillow=normalize(vec3(-1.5*g,.75));
   nrm=normalize(mix(pillow,nrm,inHead));
   // the cloth ear is hollow: its far wall catches the light
   float es=(q.y+7.)/59.,ec=27.5+19.*es,ew=.60*(es<.46?15.9*sqrt(max(0.,1.-sq((.46-es)/.46))):15.9-6.4*pow((es-.46)/.54,1.3));
   float eu=(q.x-ec+.8)/max(.5,ew);
   float inEar=(1.-inHead)*step(q.y,60.)*step(q.x,60.);
   float hollow=inEar*smoothstep(1.,.80,abs(eu))*smoothstep(.10,.20,es);
   nrm=normalize(mix(nrm,vec3(-.95*eu*abs(eu),.10,.55),hollow));
   // pleats run out from the knot
   vec2 bw=vec2(abs(q.x-60.),q.y-112.3);
   float pl=step(98.,q.y)*exp(-bw.x/15.)*smoothstep(4.,8.,bw.x);
   nrm=normalize(nrm+vec3(0.,1.1*sin(atan(bw.y,bw.x)*17.+.6*sign(q.x-60.)),0.)*pl);
   // the buttons are pulled in deep, the seam is a valley
   vec2 e=vec2(abs(q.x-60.)-11.,q.y-73.5);
   float r=max(.5,length(e));
   vec2 dir=vec2(e.x*sign(q.x-60.),e.y)/r;
   nrm.xy-=inHead*dir*.75*exp(-sq((r-9.2)/3.));
   float sx=q.x-(34.2+3.6*sq((q.y-70.)/21.));
   nrm.x-=inHead*.55*sx*exp(-sq(sx/1.7));
   nrm=normalize(nrm);
   // threads run with the shape they are sewn into
   float fr=min(.86,res/192./3.6);
   vec2 w=inHead>.5?vec2(atan(h.x,z)*31.,asin(clamp(h.y,-1.,1.))*26.):
     q.y>96.?mat2(.97,.24,-.24,.97)*vec2(abs(q.x-60.),q.y-112.):vec2(q.x-27.5-.33*(q.y+7.),q.y);
   vec3 th=mgsWeave(w*fr);
   float keep=smoothstep(.02,.30,nrm.z);
   vec3 fine=normalize(vec3(nrm.xy+th.xy*.22*keep,nrm.z));
   // one hard lamp from the left; it comes round from behind
   float day=smoothstep(.40,.56,t);
   vec3 key=normalize(vec3(-.93,-.36,mix(-1.1,-.02,day)+.26*sin(now*2.6)*smoothstep(.56,.72,t)));
   float lam=mix(dot(nrm,key),dot(fine,key),.75);
   float shade=smoothstep(.0,1.,lam+.20*day*step(96.,q.y));
   shade*=1.-th.z*keep*mix(.50,.20,smoothstep(.25,.75,shade));
   float back=pow(sat(1.-nrm.z),2.2)*sat(dot(nrm.xy,vec2(.90,-.36)));
   vec3 cloth=vec3(.018,.021,.024)+vec3(.060,.066,.068)*day*nrm.z*(1.-.55*th.z)*(1.+1.2*th.x)+vec3(.93,.88,.77)*shade+vec3(.42,.53,.54)*mist*back*(1.-.5*th.z);
   // the ear stands behind the head and is darker where it is tucked in
   cloth*=mix(mix(.25,1.,smoothstep(1.,1.22,ball)),1.,max(inHead,step(96.,q.y)));
   cloth=mix(cloth,vec3(1.,.96,.88)*L*1.22*mix(.35,1.,day),smoothstep(.0,.30,L));
   if(light)cloth*=mix(.40,.93,smoothstep(.55,.95,max(mgsCloth(textureLod(tex,st,2.6)),inHead*smoothstep(1.,.93,ball))));
   cloth*=1.-.94*hole;
   vec3 hard=vec3(.010,.012,.014)+vec3(.95,.96,.95)*L;
   vec3 doll=mix(cloth,hard,metal);
   object=cover;lacquer=metal;
   col=vec4(doll*cover+col.rgb*(1.-cover),cover+col.a*(1.-cover));
  }
  // --- red glass on top of everything behind it
  float glass=sat((a.r-a.g)/min(.745,1.0001-a.g));
  // the right ear is lost: from the tip down the glass turns into smoke
  float lost=smoothstep(${f(LOSE)},${f(LOSE+.07)},t);
  if(lost>0.&&q.x>60.){
   float low=43.-.24*(q.x-62.3),high=sat((low-q.y)/44.);
   float eaten=smoothstep(-.10,.10,lost*1.7-1.15+.62*high-1.3*(mgsSoft(q*vec2(.13,.07)+vec2(3.,2.4*t))-.5));
   glass*=1.-eaten*step(q.y,low)*(1.-metal);
  }
  float y=dot(col.rgb,vec3(.30,.52,.18));
  vec3 empty=mix(vec3(.50,.002,.018),vec3(.95,.07,.07),sat(behind*2.1));
  vec3 seen=mix(vec3(.43,.000,.014),vec3(.93,.055,.055),smoothstep(.0,.62,y));
  seen=mix(seen,vec3(1.,.76,.66),smoothstep(.62,.97,y));
  vec3 ink=mix(empty,seen,object);
  // --- the new ear is not glass but lacquer: solid, smooth, one long reflection
  float i0=8.6*max(0.,(60.-q.y)/64.),o0=33.5-.139*(q.y+4.);
  float u=(q.x-60.-i0)/(o0-i0);
  vec3 enamel=mix(vec3(.50,.004,.016),vec3(.78,.018,.030),smoothstep(0.,.30,u)*smoothstep(1.2,.45,u));
  enamel+=vec3(1.,.66,.58)*.42*smoothstep(.022,.0,abs(u-.20));
  ink=mix(ink,enamel,lacquer);
  float ga=mix(col.a,1.,.95);
  col=mix(col,vec4(ink*ga,ga),glass);
 }else{
  if(light)a.rgb=mix(a.rgb,vec3(.085,.095,.105)*a.a,smoothstep(.5,.75,min(a.r,min(a.g,a.b))/max(a.a,.001)));
  col=a+col*(1.-a.a);
 }
 // the landing throws one flat red light, as wide as the picture and as thin as a wire
 float s=t-${f(LAND)};
 if(s>0.&&s<.14){
  float fl=exp(-s*30.),x=abs(p.x-60.),yy=abs(p.y-93.2);
  float wire=(exp(-yy/(.30+.9*fl))+.22*exp(-yy/(2.+7.*fl)))*(1.-smoothstep(10.,40.+50.*smoothstep(0.,.02,s),x));
  col=energy(col,vec3(1.,.13,.09),wire*fl*1.1);
  col=energy(col,vec3(1.,.70,.62),exp(-yy/.35)*(1.-smoothstep(0.,46.,x))*fl*fl);
 }
 return col;
}
// --- the recovery ------------------------------------------------------------
float mgsRaise(float t){float s=t-.055;return (s>0.?8.5*(1.-exp(-s*70.)*cos(s*75.)):0.)-3.4*mgsBump(t,.176,.2,.2,.214)-1.5*mgsBump(t,.018,.028,.028,.05);}
vec4 mgsOld(vec2 q,float t){
 float s=max(0.,t-.06);
 float hang=15.*(1.-exp(-s*55.)*cos(s*95.))*step(.06,t),sway=.055*sin(s*58.)*min(1.,s*30.)*exp(-s*7.);
 float x=(q.x-60.)/80.;
 // torn upwards: the top and the middle go first, the rest is pulled out behind them
 float tau=t-${f(YANK)}-.010*x*x,y=q.y,reach=-11.+tau/.00012-y;
 if(tau>0.&&reach>0.){
  float z=(-8333.3+sqrt(8333.3*8333.3+844000.*reach))/422000.;
  y+=211000.*z*z;
  q.x=60.+(q.x-60.)*(1.+.012*min(120.,211000.*z*z));
 }
 x=(q.x-60.)/80.;
 vec2 o=vec2(q.x+sway*(y-10.),y+mgsRaise(t)-hang*x*x);
 o.x=60.+(o.x-60.)*(1.+.0085*hang*x*x);
 // the straps draw it together around the pack
 vec2 c=o-vec2(60.,52.);
 o+=c*.30*exp(-dot(c,c)/260.)*smoothstep(.012,.05,t);
 vec2 st=(o+vec2(36.,11.))/192.;
 return textureLod(prevMap,st,0.)*step(0.,st.x)*step(st.x,1.)*step(0.,st.y)*step(st.y,1.);
}
vec4 mgsCut(vec2 uv,float t,vec2 p,float k){
 vec4 old=vec4(0.);
 float shutter=.013*smoothstep(${f(YANK)},${f(YANK+.012)},t);
 for(int i=0;i<6;i++)old+=mgsOld(p,t+shutter*(float(i)/5.-.5))/6.;
 vec4 live=mgsPack(liveMap,uv,mgsSmoke(p-vec2(0.,3.),t));   // the finished picture counts from three lower
 return live+old*(1.-live.a);
}
`
