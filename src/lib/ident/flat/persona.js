// Cut paper on an 800 grid. The white rabbit is only a mask: one sheet with four windows, two for
// the eyes, two for the ears. The black shape under it, which passes for a drop shadow, is the
// rabbit itself. Everything moves in held drawings, two film frames each.
export const notes={
 idea:'白兔子是一张剪出来的纸面具，底下那块看着像投影的黑色才是它本人，红叉眼睛，咧着嘴笑。上一枚标志先被揭成贴纸，再沿着眼睛撕开，裂口里露出一双红叉眼；上半张撕下来翻个面就是面具，下半张剪成六片，翻过来拼成 STUDIO。停稳以后，面具会被拽着耳朵扯开一次，露出底下的黑兔子，再扣回去。',
 research:'标题对着图量过：字身右倾约 34 度，竖画约为字高的 0.35，第二个字母抬高约三分之一，背后拖着很厚的黑影。照这个比例自己画字，S 最低最大，O、R、A 往上爬，没有描原标题。制作方在公开演讲里讲过，界面概念是流行朋克，主色用热烈的红，几乎没有副色，靠白线带视线；界面负责人说过菜单字的灵感来自勒索信式的剪贴字，也说自己不爱用渐变，所以这里全部平涂，STUDIO 用六张不同的纸片。带白边的星形和方格圆点来自标题出场的动画，露出眼睛的斜窗来自预告片。觉醒时要把面具从脸上撕下来，这个动作拿来撕掉上一枚标志。没有画怪盗团的标志，也没有画任何角色。',
 sources:['https://www.famitsu.com/news/201711/13145540.html','https://segabits.com/?p=54918','https://www.dtnext.in/amp/story/edit/exuberant-video-game-menus-designed-with-da-vinci-in-mind-807823','https://www.gematsu.com/2014/02/persona-5-game-attaining-freedom','https://artofthetitle.com/title/persona-5','https://store.steampowered.com/app/1687950/']
}
export const overlap=.44          // falls into the middle of a held drawing
export const legibleAt=.5
export const fit=.915

const INK='#050505',PAPER='#ffffff',RED='#d61a1a'
const SCREEN='#5a0c20'            // the shader turns this one into red dots on black
const TILT=-.13,SLANT=.665
const rnd=(i,j)=>{const v=Math.sin(i*12.9898+j*78.233)*43758.5453;return v-Math.floor(v)}

// ---- lettering: upright on a 100 grid, slanted when it is set
const CAPS={
 S:'M92 0V21H53C43 21 39 25 39 30C39 35 43 38 51 40L65 43.5C83 48 92 57 92 70C92 89 77 100 51 100H-6V78H42C51 78 56 74 56 69.5C56 65 52 62.5 44 60.5L30 57C12 52.5 3 44 3 31C3 11 18 0 44 0Z',
 O:'M48-2C80-2 97 17 97 50C97 83 80 102 48 102C16 102-1 83-1 50C-1 17 16-2 48-2ZM48 20C39 20 35.5 30 35.5 50C35.5 70 39 80 48 80C57 80 60.5 70 60.5 50C60.5 30 57 20 48 20Z',
 R:'M0 0H54C80 0 92 10.5 92 31C92 46 84 56 69 60.5L92 100H51L36.5 67V100H0ZM36.5 19.5V43H49C60 43 60 19.5 49 19.5Z',
 A:'M-4 100L31 0H69L103 100H64L59 82H37L31 100ZM50 29L41.5 62H56.5Z'}
// letter, x, top, cap height, width; the big one stands low, the others climb
const WORD=[['S',52,480,234,.94],['O',315,524,135,1],['R',432,526,143,1],['A',551,524,151,1]]
// ---- six letters out of six different papers, each on its own scrap
const NOTE=[
 {box:'M-6-5L76-8L80 104L-2 107Z',bg:PAPER,ink:INK,w:72,k:1.02,y:2,a:-.07,d:'M66 34H42V29C42 22 30 22 30 29C30 36 35 38 47 44C61 51 68 58 68 71C68 87 56 96 36 96C15 96 4 87 4 70V64H29V71C29 79 42 79 42 71C42 64 36 61 25 55C11 48 4 41 4 28C4 12 16 4 35 4C55 4 66 12 66 28Z'},
 {box:'M-6-2L78-6L74 104L-2 107Z',bg:INK,ink:PAPER,w:72,k:1.18,y:-5,a:.05,d:'M3 6H69V36H60C59 28 55 25 47 25V79C47 84 50 86 57 86V95H15V86C22 86 25 84 25 79V25C17 25 13 28 12 36H3Z'},
 {box:'M-8-6L80-2L83 106L-4 103Z',bg:PAPER,ink:INK,w:74,k:.94,y:4,a:-.05,d:'M1 6H37V15H31V66C31 78 35 84 43 84C52 84 56 78 56 66V15H49V6H73V15H66V66C66 86 57 96 38 96C18 96 8 86 8 68V15H1Z'},
 {box:'M-6-3L84-8L80 106L-3 102Z',bg:RED,ink:PAPER,w:76,k:1.12,y:-3,a:.06,d:'M3 6H38C62 6 74 22 74 50C74 78 62 95 38 95H3V85H10V16H3ZM33 19V82C46 82 51 72 51 50C51 28 46 19 33 19Z'},
 {box:'M-6-3L52-6L55 105L-9 102Z',bg:INK,ink:PAPER,w:46,k:1.06,y:-4,a:-.08,d:'M4 6H42V17H35V84H42V95H4V84H11V17H4Z'},
 {box:'M-6-6L85-3L82 107L-9 103Z',bg:PAPER,ink:INK,w:76,k:1,y:3,a:.05,d:'M38 3C62 3 74 20 74 50C74 80 62 97 38 97C14 97 2 80 2 50C2 20 14 3 38 3ZM38 25C30 25 28 34 28 50C28 66 30 75 38 75C46 75 48 66 48 50C48 34 46 25 38 25Z'},
]
{ let x=330
  for(const m of NOTE){
    m.s=.58*m.k
    const w=m.w*m.s,dx=x+w/2-400,dy=712+m.y-600
    m.x=400+dx*Math.cos(TILT)-dy*Math.sin(TILT);m.y=600+dx*Math.sin(TILT)+dy*Math.cos(TILT)
    m.a+=TILT+.03;x+=w+14
  } }
// ---- the rabbit, local units, origin between the eyes; every curve is a few straight snips
const FACE=[[[-111,-66],[-60,-92],[30,-102],[112,-96],[140,-62],[150,-6],[140,44],[102,92],[14,140],[-22,134],[-84,86],[-104,30]]]
const FAR=[[[-106,-52],[-136,-108],[-160,-196],[-172,-318],[-126,-262],[-70,-178],[-26,-98]]]
const NEAR=[[[34,-102],[48,-154],[74,-206],[106,-246],[194,-194],[168,-134],[146,-58]]]
const MASK=[
 [[-106,-52],[-136,-108],[-160,-196],[-172,-318],[-126,-262],[-70,-178],[-26,-98],[4,-78],[34,-102],[48,-154],[74,-206],[106,-246],[194,-194],[168,-134],[146,-58],[172,-6],[124,56],[82,32],[36,28],[-14,88],[-40,28],[-66,28],[-84,54],[-128,-10]],
 [[-92,-84],[-122,-136],[-146,-204],[-157,-278],[-112,-222],[-50,-102]],
 [[60,-104],[78,-160],[116,-212],[170,-184],[148,-138],[126,-82]],
 [[-17,10],[-29,-47],[-109,-72],[-99,-4],[-62,21]],
 [[4,12],[24,-51],[142,-84],[127,5],[70,28]]]
// The tip of the near ear: snapped over at the crease, showing the printed back of the sheet, or up.
const FLAP=[[[106,-246],[156,-274],[252,-256],[332,-178],[194,-194]]]
const FLAPSCREEN=[[[116,-244],[158,-266],[246,-248],[312,-186],[198,-199]]]
const BLADE=[[[106,-246],[146,-306],[208,-350],[216,-290],[208,-236],[194,-194]]]
const GRIN='M-68 64L-30 84L30 80L78 54L116 14L96 68L62 100L20 116L-14 118L-48 100Z'
const TEETH='M-38 70L-44 114M-6 78L-7 122M28 75L38 116M62 58L80 96'
const CROSS='M-36-23L-23-37L36 22L24 37ZM23-38L37-24L-21 36L-37 21Z'
const WINGS=['M-2-13L-114-60L-136-2L-106 36L-2 15Z','M2-13L128-68L144-2L118 48L2 15Z']
const PLEATS=['M-20 2L-80-17L-75 9Z','M22 1L86-19L82 10Z'],KNOT='M-19-23L17-26L23 21L-15 26Z'
// ---- the star behind them: its points stand in the gaps between the ears
const MID=[430,320]
const STAR=[[32,404],[216,284],[122,106],[330,168],[512,30],[590,190],[760,294],[652,352],[712,520],[668,628],[540,640],[300,640],[190,560],[206,414]]
// ---- the tear: a jagged line through the eyes of whatever logo was there before
const TEAR={x:412,y:300,a:-.235},GAP=56
const JAG=[6,-9,4,14,-3,-12,5,11,-7,-15,2,9,-6,12,-4,7]
const CORE=[9,5,14,7,11,4,13,8,5,15,9,6,12,5,10,7]

// ---- paper work
const {sin,cos,floor,hypot,min,max,PI}=Math
const memo=new Map()
const keep=(k,make)=>{let p=memo.get(k);if(!p)memo.set(k,p=make());return p}
const P=d=>typeof d==='string'?keep(d,()=>new Path2D(d)):d
const poly=(...loops)=>{const p=new Path2D();for(const a of loops){a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath()}return p}
// A shape dragged along a vector: the solid black side of the title letters.
const drag=(p,dx,dy)=>{const q=new Path2D(),n=Math.ceil(hypot(dx,dy)/.8);for(let i=0;i<=n;i++)q.addPath(p,{a:1,b:0,c:0,d:1,e:dx*i/n,f:dy*i/n});return q}
const side=(d,dx,dy)=>keep(d+'>'+dx+','+dy,()=>drag(P(d),dx,dy))
const lean=(d,h,w)=>{const p=new Path2D(),q=h/100;p.addPath(P(d),{a:q*w,b:0,c:-SLANT*q,d:q,e:SLANT*h,f:0});return p}
const slanted=(k,h,w)=>keep('/'+k,()=>lean(CAPS[k],h,w))
const counter=(k,h,w)=>keep('o'+k,()=>lean('M'+(CAPS[k].split('M')[2]||'0 0')+(k==='A'?'M31 100L37 82H59L64 100Z':''),h,w))
const slantedSide=(k,h,w)=>keep('//'+k,()=>drag(slanted(k,h,w),7,22))
// Ears bend from the root: far ear by f, near ear by n. Straight snips stay straight.
const bent=(name,loops,f,n)=>keep(name+f+'/'+n,()=>poly(...loops.map(a=>a.map(([x,y])=>{
  if(y>-60)return [x,y]
  const near=x>4,X=near?90:-66,Y=near?-82:-76,q=(near?n:f)*min(1,((-y-60)/(near?190:250))**1.3),C=cos(q),S=sin(q)
  return [X+(x-X)*C-(y-Y)*S,Y+(x-X)*S+(y-Y)*C]}))))
// Parallel outline with mitred corners, the way a second pair of scissors follows the first cut.
const inset=(a,w)=>{const n=a.length,u=(x,y)=>{const d=hypot(x,y)||1;return [x/d,y/d]}
  return a.map((q,i)=>{const b=a[(i+n-1)%n],m=a[(i+1)%n],e=u(q[0]-b[0],q[1]-b[1]),f=u(m[0]-q[0],m[1]-q[1])
    const g=u(e[1]+f[1],-e[0]-f[0]),c=max(.24,g[0]*e[1]-g[1]*e[0]);return [q[0]-g[0]*w/c,q[1]-g[1]*w/c]})}
// The white core of a torn edge: the outline pushed out by an uneven amount.
const torn=(a,seed,mid=MID)=>{const c=[];a.forEach((q,i)=>{const m=a[(i+1)%a.length]
  const push=(x,y,w)=>{const d=hypot(x-mid[0],y-mid[1]);c.push([x+(x-mid[0])/d*w,y+(y-mid[1])/d*w])}
  push(q[0],q[1],i%2?5+5*rnd(i,1):9+5*rnd(i,2))
  push(q[0]*.6+m[0]*.4+4*rnd(i,5),q[1]*.6+m[1]*.4,3+13*rnd(i,3+seed))
  push(q[0]*.3+m[0]*.7,q[1]*.3+m[1]*.7+3*rnd(i,6),3+8*rnd(i,4+seed))});return c}
const starOf=v=>keep('star'+v,()=>{const a=STAR.map((q,i)=>[q[0]+(v?7*rnd(i,v)-3.5:0),q[1]+(v?7*rnd(i,v+9)-3.5:0)])
  const rim=poly(torn(a,v));return {rim,side:drag(rim,9,24),sheet:poly(a),line:poly(inset(a,28)),field:poly(inset(a,34))}})
// Speed lines: black wedges that point at the face.
const rays=v=>keep('rays'+v,()=>{const p=new Path2D();for(let i=0;i<26;i++){const a=(i+.75*rnd(i,v+31))/26*2*PI,w=.022+.05*rnd(i,v+32),r=150+90*rnd(i,v+33)
  p.moveTo(445+cos(a-w)*470,318+sin(a-w)*470);p.lineTo(445+cos(a)*r*1.1,318+sin(a)*r);p.lineTo(445+cos(a+w)*470,318+sin(a+w)*470);p.closePath()}return p})
const flapDots=()=>{const p=new Path2D();for(let y=-268;y<-176;y+=13)for(let x=100;x<340;x+=13){p.moveTo(x+4.7,y);p.arc(x,y,4.7,0,7)}return p}
// The slit of the cut-in, in the frame of the tear.
const SLIT=[[-398,34],[-296,-26],[-304,-44],[-168,-60],[-158,-46],[24,-80],[36,-64],[196,-84],[208,-66],[290,-72],[384,-40],[300,4],[308,24],[204,54],[190,40],[44,78],[28,62],[-128,82],[-142,64],[-262,70],[-254,52]]

// ---- the drawings. Every line is one key pose; a pose holds until the next one is due.
const STEP=.032,FINE=.016
const pose=(list,b)=>{let r=list[0];for(const q of list)if(q[0]<=b)r=q;return r}
//            from  x    y    angle  sx   sy  far ear, near ear, tip (0 snapped over, 1 up)
const MASKS=[
 [0,0],
 [9,  276,286,-1.0, .62,.86, -.12,.1,0],
 [10, 446,322,.24,  .96,.76,  -.42,.34,1],
 [11, 440,317,.10,  .85,.85,  .2,-.16,1],
 [12, 440,311,.18,  .865,.85, -.07,.06,1],
 [13, 440,310,.16,  .86,.86,  0,.05,0],
 [14, 440,310,.16,  .86,.86,  0,0,0],
 [22, 443,316,.2,   .88,.83,  -.12,.14,0],
 [23, 352,296,-.42, .8,.86,   .2,.1,0],
 [24, 262,300,-1.0, .76,.72,  .1,.16,0],
 [25, 272,304,-.94, .74,.74,  .02,.06,0],
 [27, 270,302,-.97, .74,.74,  .06,.02,0],
 [28, 446,318,.23,  .9,.8,    -.32,.28,1],
 [29, 440,314,.13,  .86,.86,  .1,-.1,1],
 [30, 440,310,.16,  .86,.86,  0,.05,0],
 [31, 440,310,.16,  .86,.86,  0,0,0]]
//           from   x   y    angle  size  far, near, tip, eyes, look x, cut out
const DARK=[
 [0,0],
 [4,  446,315,-.2,  1.12, 0,0,1,    .7,0,0],
 [5,  446,315,-.2,  1.12, 0,0,1,    1.1,0,0],
 [6,  446,315,-.2,  1.12, 0,0,1,    1.1,9,0],
 [7,  446,326,.12,  .78,  -.34,.24,1, 1,0,1],
 [8,  440,330,.02,  .87,  .02,-.06,1, 1.3,0,1],
 [9,  452,318,.08,  .84,  -.06,.08,1, 1.1,-9,1],
 [10, 446,322,.24,  .84,  -.42,.34,1, 1,0,0],
 [11, 440,317,.10,  .85,  .2,-.16,1, 1,0,0],
 [12, 440,311,.18,  .86,  -.07,.06,1, 1,0,0],
 [13, 440,310,.16,  .86,  0,.05,0,  1,0,0],
 [14, 440,310,.16,  .86,  0,0,0,    1,0,0],
 [17, 440,310,.16,  .86,  0,0,0,    1,-9,0],
 [20, 440,310,.16,  .86,  0,0,0,    1,0,0],
 [22, 443,316,.2,   .85,  -.12,.14,0, 1,0,0],
 [23, 462,324,.12,  .83,  -.1,.1,1, 1.1,-6,1],
 [24, 480,325,.05,  .86,  .03,-.04,1, 1.35,0,1],
 [25, 478,327,.06,  .85,  0,0,1,   1.3,0,1],
 [27, 478,327,.06,  .85,  -.03,.03,1, 1.3,0,1],
 [28, 446,318,.23,  .85,  -.32,.28,1, 1,0,0],
 [29, 440,314,.13,  .86,  .1,-.1,1, 1,0,0],
 [30, 440,310,.16,  .86,  0,.05,0,  1,0,0],
 [31, 440,310,.16,  .86,  0,0,0,    1,0,0]]
const STARS=[[0,0],[7,.6],[8,1],[9,.955],[10,.99],[11,1],[22,.985],[23,1],[28,.97],[29,1]]
// Letters: a slash along the slant first, then the letter smeared over it, then the letter.
const FALL={S:[10,11,12,13],O:[11,12,13,14],R:[11,12,13,14],A:[12,13,14,15]}

// At rest the paper keeps changing under the camera. Every five seconds the mask is taken off for a moment;
// in between the eyes wander and the letters jump one after the other. Leaving, the mask comes off once more.
export const rest=.672
export function paint({c,at,clip},t,now=t){
 const n=floor(now/STEP+1e-6),f=floor(t/FINE+1e-6),went=floor(t/STEP+1e-6),idle=floor((now-t)/STEP+1e-6)%63
 const b=went===21&&idle>=26&&idle<36?22+idle-26:went,calm=went>18&&went<22&&b<22?idle:-99
 const u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0)
 c.lineJoin='miter';c.miterLimit=6;c.lineCap='butt'
 const ink=(d,col)=>{c.fillStyle=col;c.fill(P(d),'evenodd')}
 const solid=(d,col)=>{c.fillStyle=col;c.fill(P(d))}
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(P(d))}
 if(b<3)return

 // The slit in the old picture: only the eyes look out.
 const dark=[...pose(DARK,b)],slit=b<7
 if(calm>7&&calm<14)dark[9]=calm<11?-9:7
 const rabbit=()=>{
  const [,x,y,a,s,fe,ne,tip,eye,look,out]=dark
  const shapes=[bent('far',FAR,fe,ne),bent('near',NEAR,fe,ne),tip?bent('blade',BLADE,fe,ne):bent('flap',FLAP,fe,ne),poly(...FACE)]
  at(x,y,a,()=>{
   c.miterLimit=4
   if(out)for(const d of shapes)line(d,PAPER,17)
   else at(22,13,.05,()=>{for(const d of shapes)solid(d,INK)})
   for(const d of shapes)if(out||d!==shapes[2])solid(d,INK)
   at(-63+look,-20,-.04,()=>solid(CROSS,RED),.8*eye);at(80+look,-24,.06,()=>solid(CROSS,RED),1.02*eye)
   ink(GRIN,PAPER);line(TEETH,INK,5.5)
  },s)
  c.miterLimit=6
 }
 if(slit){
  const k=[0,0,0,.3,.62,1,1.02][b],l=[0,0,0,.6,.96,1,1.005][b]
  const a=SLIT.map(([x,y])=>[x*l,y*k]),key='slit'+b
  at(TEAR.x,TEAR.y,TEAR.a,()=>{
   const s=keep(key,()=>{const rim=poly(torn(a,1,[0,0]));return {rim,side:drag(rim,9,20),sheet:poly(a),field:poly(a.map(([x,y])=>[x*.8,y>0?y+30:y-30]))}})
   solid(s.side,INK);solid(s.rim,PAPER);solid(s.sheet,SCREEN)
   clip(s.sheet,()=>{solid('M-236-120L-214-34L-252-20L-222 30L-262 44L-240 120L186 120L214 48L188 30L246 8L222-22L262-40L250-120Z',RED)
    if(b>3)at(0,0,-TEAR.a,()=>{c.translate(-TEAR.x,-TEAR.y);rabbit()})})
  })
  return
 }

 // star
 {const s=starOf(b<14||b>22&&b<30?n%3:floor(n/3)%3),k=pose(STARS,b)[1]
  at(MID[0],MID[1],0,()=>{c.translate(-MID[0],-MID[1])
   solid(s.side,INK);solid(s.rim,PAPER);solid(s.sheet,SCREEN);solid(s.line,PAPER);solid(s.field,RED)
   if([8,10,11,23,24,25,26,27,28].includes(b))clip(s.field,()=>solid(rays(b%3),INK))
   if(b>11)solid('M250 540L400 470L424 660L340 672L250 600Z',RED)
  },k)}

 // bow
 if(b>8)at(480,447,-.07+[0,.2,-.1,0][max(0,min(3,b-9))],()=>{
  WINGS.forEach((d,i)=>{solid(side(d,8,18),INK);line(d,INK,11);ink(d,PAPER);ink(PLEATS[i],INK)})
  line(KNOT,INK,11);ink(KNOT,RED)
 },.8*[.5,1.15,.95,1][max(0,min(3,b-9))])

 rabbit()
 {const [,x,y,a,sx,sy,fe,ne,tip]=pose(MASKS,b)
  if(x)at(x,y,a,()=>{
   const flap=bent('flap',FLAP,fe,ne)
   if(dark[10]){const s=bent('sheet',MASK.slice(0,1),fe,ne),e=tip?bent('blade',BLADE,fe,ne):flap,C=cos(a),S=sin(a)
    at((8*C+18*S)/sx,(18*C-8*S)/sy,0,()=>{solid(s,INK);solid(e,INK)});solid(s,INK)}
   else if(!tip)at(8,12,0,()=>solid(flap,INK))
   ink(bent('mask',MASK,fe,ne),PAPER)
   if(tip)solid(bent('blade',BLADE,fe,ne),PAPER)
   else{at(6,10,0,()=>solid(flap,INK));ink(flap,PAPER);clip(bent('fs',FLAPSCREEN,fe,ne),()=>solid(keep('dots',flapDots),RED))}
  },sx,sy)}

 // Snips of paper thrown out where something lands.
 for(const [from,n,r0,x,y] of [[7,13,150,430,330],[10,11,200,440,310],[28,7,210,440,300]]){
  const q=b-from;if(q<0||q>3)continue
  for(let i=0;i<n;i++){
   const a=i/n*2*PI+rnd(i,from)*.4,r=r0+[0,74,112,130][q]*(.7+.6*rnd(i,from+1)),k=(18+20*rnd(i,from+2))*[.8,1,.6,.25][q]
   const X=x+cos(a)*r*1.12,Y=y+sin(a)*r*.86
   if(X<40||X>748||Y<36||Y>764)continue
   at(X,Y,a+q*.7,()=>{const d=poly([[-k,-k*.3],[k*1.2,-k*.1],[k*.1,k*.6]]);line(d,INK,6);solid(d,i%3?PAPER:RED)})
  }
 }

 // the name
 at(400,600,TILT,()=>{
  c.translate(-400,-600)
  const set=WORD.map(([k,x,y,h,w],i)=>{const q=FALL[k],hop=calm-44-i;if(b<q[0])return null
   if(b===q[0])return {slash:1,x,y,h,w,k}
   const m=b===q[1]?[1.08,.9,-.16]:b===q[2]?[.97,1.04,.05]:hop===0?[1.04,.94,-.08]:hop===1?[.98,1.04,.05]:hop===2?[1.01,.99,-.02]:[1,1,0]
   return {k,x,y,h,w,m}}).filter(Boolean)
  const place=(o,fn)=>at(o.x+SLANT*o.h*.5+o.h*o.w*.47,o.y+o.h,0,()=>{c.transform(o.m[0],0,o.m[2],o.m[1],0,0);c.translate(-(SLANT*o.h*.5+o.h*o.w*.47),-o.h);fn(slanted(o.k,o.h,o.w))})
  for(let i=set.length-1;i>=0;i--){const o=set[i];if(!o.slash)place(o,p=>{line(p,INK,16);solid(slantedSide(o.k,o.h,o.w),INK);solid(counter(o.k,o.h,o.w),INK)})}
  for(let i=set.length-1;i>=0;i--){const o=set[i]
   if(o.slash){const w=o.h*1.5;at(o.x+o.h*.75,o.y+o.h*.6,-.5,()=>{const d=poly([[-w*.62,10],[-w*.1,-o.h*.1],[w*.62,-12],[w*.16,o.h*.09]]);line(d,INK,14);solid(d,PAPER)})}
   else place(o,p=>{line(p,INK,11);ink(p,PAPER)})}
 })
 NOTE.forEach((m,i)=>{const n=f-20-i,hop=calm-48-i;if(n<2)return
  at(m.x,m.y+(hop===0?-9:hop===1?3:0),m.a+(n<3?.12:n<4?-.05:hop===0?.09:hop===1?-.04:0),()=>{
   c.translate(-m.w/2,-50)
   if(m.bg===PAPER){line(m.box,INK,10);solid(side(m.box,6,16),INK)}
   else{line(m.box,INK,22);solid(side(m.box,8,18),INK);line(m.box,PAPER,11)}
   solid(m.box,m.bg);ink(m.d,m.ink)
  },m.s*(n<3?.55:n<4?1.12:1),m.s*(n<3?1.1:n<4?1.06:1))})
}

// ---- plain canvas: a picture torn in two along the line through its eyes
const rip=(c,pic,sgn,{x=0,y=0,a=0,s=1,w=1},core=false)=>{
 const C=cos(TEAR.a),S=sin(TEAR.a),put=(q,d)=>[TEAR.x+q*C-d*S,TEAR.y+q*S+d*C]
 const edge=d=>JAG.map((j,i)=>put(-420+GAP*i,j+d*CORE[i]))
 c.save();c.translate(TEAR.x+x,TEAR.y+y);c.rotate(a);c.scale(s*w,s);c.translate(-TEAR.x,-TEAR.y)
 if(core){c.fillStyle=PAPER;c.fill(poly([...edge(0).slice(2,12),...edge(-sgn*1.2).slice(3,11).reverse()]))}
 c.clip(poly([...edge(0),put(620,sgn*1100),put(-620,sgn*1100)]));c.drawImage(pic,0,0,800,800);c.restore()}
const apart=(g,h)=>({x:-sin(TEAR.a)*g*h,y:cos(TEAR.a)*g*h})
export function enter2d(c,from,to,k){
 const t=k*overlap,b=floor(t/STEP+1e-6),u=c.canvas.width/800
 c.drawImage(to,0,0)
 if(b<1){c.drawImage(from,0,0);return}
 if(b>12)return
 c.setTransform(u,0,0,u,0,0);c.lineJoin='miter'
 if(b<3){c.translate(400,400);c.rotate(b===1?-.03:0);c.scale(.965,.965);c.drawImage(from,-400,-400,800,800);return}
 if(b<7){const g=[0,0,0,10,40,58,60][b];for(const h of [-1,1])rip(c,from,h,{...apart(g,h),s:b<4?.965:b<5?.89:.84});return}
 if(b===7)rip(c,from,-1,{x:-90,y:-70,a:-.3,s:.9})
 NOTE.forEach((m,i)=>{if(floor(t/FINE+1e-6)>20+i)return
  const q=b===7?0:b===8?.6:1,X=178+89*i,w=b===7?41:25,h=b===7?122:33,Y=b===7?590:640
  c.save();c.translate(X+(m.x-X)*q,Y+(m.y-Y)*q);c.rotate(b===7?.16*rnd(i,7)-.08:m.a*q)
  c.fillStyle=INK;c.fillRect(-w+3,-h+10,2*w+6,2*h+6);c.fillStyle=PAPER;c.fillRect(-w,-h,2*w,2*h);c.fillStyle=INK;c.fillRect(-w+5,-h+5,2*w-10,2*h-10)
  c.drawImage(from,(X-w+5)*u,(Y-h+5)*u,(2*w-10)*u,(2*h-10)*u,-w+5,-h+5,2*w-10,2*h-10);c.restore()})
}

// ---- the way back: the picture is torn once more, and the studio rabbit looks through the slit
export const returnSpan=.4
export function returnToStudio(c,from,home,k,day){
 const n=floor(k*12.5+1e-6),u=c.canvas.width/800,ground=day?PAPER:INK
 c.setTransform(u,0,0,u,0,0);c.lineJoin='miter';c.miterLimit=6
 if(n<1){c.drawImage(from,0,0,800,800);return}
 const studio=q=>{c.save();c.translate(400,296);c.scale(q,q);c.translate(-400,-296);c.drawImage(home,0,0,800,800);c.restore()}
 if(n>7){studio(n===8?1.04:1);return}
 if(n<5){
  const h=[0,.16,.6,1,1.02][n],a=SLIT.map(([x,y])=>[x*.97,y*h]),g=[0,9,30,44,45][n],s=[1,.98,.91,.87,.87][n]
  c.save();c.translate(TEAR.x,TEAR.y);c.rotate(TEAR.a)
  const rim=poly(torn(a,1,[0,0]))
  c.fillStyle=INK;c.fill(drag(rim,9,20));c.fillStyle=PAPER;c.fill(rim);c.fillStyle=RED;c.fill(poly(a))
  c.clip(poly(a));c.fillStyle=ground;c.fill(P('M-236-120L-214-34L-252-20L-222 30L-262 44L-240 120L186 120L214 48L188 30L246 8L222-22L262-40L250-120Z'))
  c.rotate(-TEAR.a);c.translate(-TEAR.x,-TEAR.y);studio(1.5);c.restore()
  for(const q of [-1,1])rip(c,from,q,{...apart(g,q),s},true)   // smaller while apart, so that no edge of the page cuts them
  return
 }
 studio([1.16,1.08,1.02][n-5])
 const f=n-5
 // the halves are thrown aside like cards and turn edge-on, clear of the studio's lettering
 const w=[.34,.13,.035][f],s=[.9,.86,.84][f]
 rip(c,from,-1,{x:[-262,-306,-326][f],y:[-6,-20,-26][f],a:[-.1,-.18,-.24][f],s,w},true)
 rip(c,from,1,{x:[238,284,304][f],y:[6,22,30][f],a:[.08,.16,.22][f],s,w},true)
}

const g1=v=>{const s=(+v).toFixed(3);return s},list=a=>a.map(g1).join(',')
const v4=a=>a.map(q=>'vec4('+list(q)+')').join(',')
export const shader=`
const float PJ[16]=float[16](${list(JAG)});
const float PW[16]=float[16](${list(CORE)});
const vec4 PT[6]=vec4[6](${v4(NOTE.map(m=>[m.x,m.y,m.a,(m.w/2+5)*m.s]))});
const vec2 PM=vec2(${g1(TEAR.x)},${g1(TEAR.y)}),PE=vec2(${g1(cos(TEAR.a))},${g1(sin(TEAR.a))}),PN=vec2(-PE.y,PE.x);
const vec3 PINK=vec3(.02);
float personaAA(float d){return sat(d*res/800.+.5);}
mat2 personaTurn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 personaOver(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 personaLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 // One painted colour stands for the screen: exact round dots, red on black, in a square grid
 // that keeps sliding along the slant of the title. Its share of blue tells how much of a pixel it covers.
 float m=sat((a.b-a.g)/.0784);
 if(m>.02){
  vec2 q=uv*800.-vec2(-26.,39.)*now;
  q=mat2(.9916,.1296,-.1296,.9916)*q;
  float d=length(mod(q,12.)-6.);
  float dot_=smoothstep(.6,-.6,(d-3.9)*res/800.);
  a.rgb+=m*(mix(vec3(.02),vec3(.839,.102,.102),dot_)-vec3(.353,.047,.125));
 }
 return a;
}
// How deep a point lies inside the paper of the outgoing logo: its blurred outline, read on a
// coarse triangle grid, so that the edge is a chain of straight snips.
float personaVert(vec2 v){
 float z=log2(res/768.),n=textureLod(prevMap,v/800.,4.7+z).a,w=textureLod(prevMap,v/800.,6.7+z).a;
 float e=min(min(v.x,800.-v.x),min(v.y,800.-v.y));
 return min(max(log(n+.004)+3.9,(log(w+.004)+2.05)*4.),(e-16.)*.055);
}
vec2 personaBody(vec2 q){
 const mat2 r=mat2(.93,.3676,-.3676,.93);
 vec2 g=r*q/46.,i=floor(g),f=g-i,o=f.x>f.y?vec2(1.,0.):vec2(0.,1.);
 float a=personaVert(transpose(r)*i*46.),b=personaVert(transpose(r)*(i+o)*46.),c=personaVert(transpose(r)*(i+1.)*46.);
 float x=max(f.x,f.y),y=min(f.x,f.y);
 return (a*(1.-x)+b*(x-y)+c*y-vec2(0.,.5))*46./max(length(vec2(b-a,c-b)),.8);
}
// x: the sheet with its white core, y: the printed skin on it, z: distance to the tear
vec3 personaSheet(vec2 q,float side,float s0){
 vec2 d=personaBody(q);float e=999.,w=0.;
 if(side!=0.){
  vec2 v=q-PM;float s=dot(v,PE);
  if(s>s0){
   float x=clamp((s+420.)/${g1(GAP)},0.,14.99);int i=int(x);x-=float(i);
   e=side*(dot(v,PN)-mix(PJ[i],PJ[i+1],x));w=mix(PW[i],PW[i+1],x);
  }
 }
 return vec3(min(d.x,e+w),min(d.y,e),e);
}
vec4 personaPiece(vec2 q,float side,float s0,float pull,vec4 under){
 vec3 a=personaSheet(q,side,s0);
 float cover=personaAA(a.x);
 if(cover<=0.)return under;
 vec4 old=textureLod(prevMap,q/800.,0.);
 vec3 ground=light?vec3(1.):PINK,skin=old.rgb+ground*(1.-old.a);
 if(pull>0.){
  // folds running out of the pulled corner: one lit side, one dark side, sharp at both ends
  vec2 v=q-vec2(680.,150.);float l=length(v),n=atan(v.y,-v.x);
  for(int i=0;i<4;i++){
   float f=(n-(-.12+.29*float(i)))*l,z=(l-34.)/(150.+90.*hash(vec2(float(i),5.))),w=pull*7.*sat(z*5.)*sat(1.-z);
   skin=mix(skin,vec3(light?.02:1.),personaAA(w-abs(f-w)-.6));
   skin=mix(skin,vec3(light?.8:.02),personaAA(w*.8-abs(f+w*.8)-.6));
  }
 }
 vec3 rim=light&&a.x<a.z?PINK:vec3(1.);
 vec3 c=mix(rim,skin,personaAA(a.y));
 if(light)c=mix(c,PINK,personaAA(1.3-abs(a.z)));
 return personaOver(vec4(c,1.)*cover,under);
}
vec2 personaLift(vec2 v,int b,float side,float open){
 // undo, in reverse order: the gap, the pull at one corner, the size of the lifted sheet
 v-=side*open*PN;
 vec2 a=v-vec2(650.,170.);
 v-=vec2(60.,-44.)*(b==2?1.:b==3?.7:0.)*exp(-dot(a,a)/26000.);
 return PM+personaTurn(b==1?.035:0.)*(v-PM)/(b<4?.965:b==4?.89:.84);
}
vec4 personaCut(vec2 uv,float t,vec2 p,float k){
 int b=int(floor(t/${STEP}+1e-4)),f=int(floor(t/${FINE}+1e-4));
 if(b<1)return textureLod(prevMap,uv,0.);
 vec4 col=personaLayer(liveMap,uv,t);
 if(b>12)return col;
 vec2 q=uv*800.;
 if(b<7){
  // lifted off the page, then pulled at one corner, then torn right through
  float s=dot(q-PM,PE),open=b<3?0.:b==3?max(0.,s+70.)*.085:b==4?40.:b==5?58.:60.;
  float s0=b==3?-70.:-999.;
  vec2 drop=b<4?vec2(9.,23.):vec2(4.,10.);
  for(int h=0;h<2;h++){
   float side=float(h)*2.-1.;
   if(b<3&&h==1)break;
   col=personaOver(vec4(PINK,1.)*personaAA(personaSheet(personaLift(q-drop,b,side,open),b<3?0.:side,s0).x),col);
  }
  for(int h=0;h<2;h++){
   float side=float(h)*2.-1.;
   if(b<3&&h==1)break;
   col=personaPiece(personaLift(q,b,side,open),b<3?0.:side,s0,b==2?1.:b==3?.7:0.,col);
  }
  return col;
 }
 if(b<9){
  // the upper half is ripped away and turns over; its back is the mask
  vec2 T=b==7?vec2(-66.,-24.):vec2(-112.,-14.),z=b==7?vec2(.86,.92):vec2(.13,1.05);
  mat2 r=personaTurn(b==7?.3:.5);
  vec2 C=vec2(400.,240.);
  col=personaOver(vec4(PINK,1.)*personaAA(personaSheet(C+r*(q-C-T-vec2(10.,24.))/z,-1.,-999.).x),col);
  col=personaPiece(C+r*(q-C-T)/z,-1.,-999.,0.,col);
 }
 // the lower half is cut up: six snips with a bit of the old lettering on each
 for(int i=0;i<6;i++){
  int n=f-20-i;
  if(n>=1)continue;
  float j=float(i),X=178.+89.*j,h1=hash(vec2(j,3.)),h2=hash(vec2(j,7.));
  vec4 T=PT[i];
  vec2 at_=b==7?vec2(400.+(X-400.)*1.05,590.+30.*h1):b==8?mix(vec2(X,640.),T.xy,.6)+vec2(0.,-46.*h2):T.xy+vec2(0.,b==9?8.*h1-10.:0.);
  float a=b==7?.16*h2-.08:b==8?.9*h1-.45:T.z+(b==9?.1*h2-.05:0.);
  vec2 hs=b==7?vec2(41.,122.):b==8?vec2(33.,50.):vec2(T.w+2.,34.);
  float sx=n==0?.55:1.;
  vec2 v=personaTurn(-a)*(q-at_);v.x/=sx;
  vec2 w=personaTurn(-a)*(q-at_-vec2(6.,14.));w.x/=sx;
  float dw=min(hs.x-abs(w.x)-.04*w.y,hs.y-abs(w.y)+.05*w.x);
  col=personaOver(vec4(PINK,1.)*personaAA(dw),col);
  float d=min(hs.x-abs(v.x)-.04*v.y,hs.y-abs(v.y)+.05*v.x),cover=personaAA(d);
  if(cover<=0.)continue;
  vec2 src=vec2(X,b==7?590.:640.)+v;
  vec4 old=textureLod(prevMap,src/800.,0.);
  vec3 ground=light?vec3(1.):PINK,c=mix(light?PINK:vec3(1.),old.rgb+ground*(1.-old.a),personaAA(d-5.));
  col=personaOver(vec4(c,1.)*cover,col);
 }
 return col;
}
`
