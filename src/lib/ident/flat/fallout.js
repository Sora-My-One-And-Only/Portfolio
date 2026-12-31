// An old tin sign that still works: a lop-eared salesman behind a slanted name plate.
// Drawn on a field of 1000 x 1000.
export const notes={
 idea:'一块五十年代的旧铁皮广告牌。没电时，上面是那只垂着长耳的缝线兔；齿轮咔、咔、咔三下，左耳被抬起来，一根一根折下手指，弹出一个竖起的大拇指，闪电点亮名牌，他咧嘴眨眼。表面热情，底下全是锈。旧标志画在避难所的齿轮大门上，门往里一退，向右滚开，后面才是这块牌子。',
 research:'标题：斜框里极粗的窄斜体字，O 的位置被闪电劈开（这里反过来，O 是实心，闪电压在上面，字全部重画）。官方短片是五十年代广告动画的画法：粗墨线、套色略有错位、人物探出圆框竖拇指。标题在预告片里由亮处向外铺开，招牌通电的顺序就取自这里。避难所的蓝和黄、齿轮大门是全系列的记号；没有使用官方角色的形象。',
 sources:['https://store.steampowered.com/app/377160/','https://motionographer.com/2015/12/18/making-cute-1950s-style-animations-for-a-cruel-post-apocalyptic-world/','https://killscreen.com/turning-fallout-4s-world-into-1950s-style-animations/']
}
export const overlap=.36
export const legibleAt=.5
export const fit=.9
const {sin,cos,PI,abs,max,min,hypot,atan2,sqrt,exp}=Math
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>max(a,min(b,x))
const S=(x,a,b)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}

// ---- inks. Every plate is printed over the cream ground, so its colour is a product.
const over=(a,b)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*parseInt(b.slice(i,i+2),16)/255).toString(16).padStart(2,'0')).join('')
const INK='#12261f',PAPER='#f2ead3',TEETH='#fffdf2',BOLT='#ffcf3f',PLATE='#101a17'
const BLUE='#74abd8',DEEP='#86adc8',YEL='#f2df78',LEAF=over(YEL,PAPER),WARM=over('#f2dcb2',PAPER)
const RIM='#2f4f45',FIELD='#1e3f59',FIELD2='#2b526f',RUST='#6a3b22',DARK='#2c1a12',BARE='#d8cfb4'

// ---- letters: own condensed capitals, 1000 high, drawn upright and slanted on the plate
const GLYPH={
 S:[465,'M465 335V232C465 74 388 -12 232 -12C76 -12 0 72 0 226V298C0 402 40 460 128 520L222 584C262 612 275 640 275 690V780C275 826 262 850 232 850C202 850 190 826 190 780V665H0V766C0 926 76 1012 232 1012C392 1012 465 926 465 766V692C465 577 425 516 338 457L244 393C204 366 190 340 190 295V220C190 174 203 150 232 150C262 150 275 174 275 220V335Z'],
 O:[485,'M242 -12C405 -12 485 74 485 234V766C485 926 405 1012 242 1012C80 1012 0 926 0 766V234C0 74 80 -12 242 -12ZM242 150C210 150 196 176 196 222V778C196 824 210 850 242 850C275 850 289 824 289 778V222C289 176 275 150 242 150Z'],
 R:[492,'M0 0H255C410 0 480 74 480 226V342C480 446 442 512 374 538C448 560 480 616 480 710V880C480 936 482 974 494 1000H300C289 974 286 938 286 888V716C286 652 271 622 226 622H195V1000H0ZM195 152V478H226C270 478 286 455 286 404V224C286 174 270 152 226 152Z'],
 A:[548,'M152 0H396L548 1000H354L334 806H214L194 1000H0ZM233 650H315L279 288H269Z'],
 T:[424,'M0 0H424V160H310V1000H114V160H0Z'],
 U:[480,'M0 0H195V776C195 826 209 850 240 850C271 850 285 826 285 776V0H480V766C480 926 402 1012 240 1012C78 1012 0 926 0 766Z'],
 D:[482,'M0 0H248C410 0 482 78 482 238V762C482 922 410 1000 248 1000H0ZM195 155V845H232C272 845 287 826 287 780V220C287 174 272 155 232 155Z'],
 I:[195,'M0 0H195V1000H0Z'],
 // the first o is one solid piece, split by the bolt
 '*':[550,'M275 -12C455 -12 550 74 550 234V766C550 926 455 1012 275 1012C95 1012 0 926 0 766V234C0 74 95 -12 275 -12Z'],
}
const KERN={'S*':66,'*R':78,RA:52,ST:62,TU:64,UD:82,DI:80,IO:78}
const WORD=(()=>{const out=[];let x=0;for(const w of ['S*RA','STUDIO']){for(let i=0;i<w.length;i++){out.push([w[i],x]);x+=GLYPH[w[i]][0]+(w[i+1]?KERN[w[i]+w[i+1]]:0)}x+=170}return {out,width:x-170}})()
const SPARK='M428 -146L62 560L256 548L132 1146L492 432L302 446Z'

// ---- geometry
const P=d=>typeof d==='string'?new Path2D(d):d
function trace(d,step=6){
 const n=d.match(/[MLCZ]|-?\d*\.?\d+/g),out=[];let i=0,cmd='',x=0,y=0
 const num=()=>+n[i++]
 while(i<n.length){
  if(/[A-Z]/.test(n[i]))cmd=n[i++]
  if(cmd==='M'){x=num();y=num();out.push([x,y]);cmd='L'}
  else if(cmd==='L'){const X=num(),Y=num(),m=max(1,Math.ceil(hypot(X-x,Y-y)/step/2));for(let k=1;k<=m;k++)out.push([lerp(x,X,k/m),lerp(y,Y,k/m)]);x=X;y=Y}
  else if(cmd==='C'){const [a,b,p,q,X,Y]=[num(),num(),num(),num(),num(),num()],m=max(4,Math.ceil((hypot(a-x,b-y)+hypot(p-a,q-b)+hypot(X-p,Y-q))/step))
   for(let k=1;k<=m;k++){const t=k/m,u=1-t;out.push([u*u*u*x+3*u*u*t*a+3*u*t*t*p+t*t*t*X,u*u*u*y+3*u*u*t*b+3*u*t*t*q+t*t*t*Y])}x=X;y=Y}
  else break
 }
 return out
}
const poly=p=>{const q=new Path2D();p.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));q.closePath();return q}
// A brush line: w0 wide at the start, w1 at `mid`, w2 at the end.
function brush(d,w0,w1,w2,mid=.5){
 const p=typeof d==='string'?trace(d,5):d,L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const T=L[L.length-1]||1,a=[],b=[]
 p.forEach((q,i)=>{const f=p[max(0,i-1)],g=p[min(p.length-1,i+1)],h=hypot(g[0]-f[0],g[1]-f[1])||1,nx=(g[1]-f[1])/h,ny=-(g[0]-f[0])/h
  const s=L[i]/T,w=(s<mid?lerp(w0,w1,S(s,0,mid)):lerp(w1,w2,S(s,mid,1)))/2
  a.push([q[0]+nx*w,q[1]+ny*w]);b.push([q[0]-nx*w,q[1]-ny*w])})
 return poly(a.concat(b.reverse()))
}
// A point and its direction on a cubic spine.
function spot(b,s){const u=1-s
 const x=u*u*u*b[0]+3*u*u*s*b[2]+3*u*s*s*b[4]+s*s*s*b[6],y=u*u*u*b[1]+3*u*u*s*b[3]+3*u*s*s*b[5]+s*s*s*b[7]
 const dx=u*u*(b[2]-b[0])+2*u*s*(b[4]-b[2])+s*s*(b[6]-b[4]),dy=u*u*(b[3]-b[1])+2*u*s*(b[5]-b[3])+s*s*(b[7]-b[5]),q=hypot(dx,dy)||1
 return [x,y,dx/q,dy/q]
}
// A band along the spine, w(s) to each side; lo and hi pick a part of it (-1..1).
function strip(b,w,lo=-1,hi=1,s0=0,s1=1,n=36){
 const A=[],B=[],f=v=>typeof v==='function'?v:()=>v,l=f(lo),h=f(hi)
 for(let i=0;i<=n;i++){const e=i/n,s=lerp(s0,s1,s1>=1?e*(2-e):e),[x,y,dx,dy]=spot(b,s),W=w(s)
  A.push([x-dy*W*l(s),y+dx*W*l(s)]);B.push([x-dy*W*h(s),y+dx*W*h(s)])}
 return poly(A.concat(B.reverse()))
}
const slab=(x0,y0,W,H,r,sl=.2535)=>m=>{const w=W-2*m,q=new Path2D(),R=max(4,r-m*.6),A=[[x0+m+(H-m)*sl,y0+m],[x0+m+w+(H-m)*sl,y0+m],[x0+m+w+m*sl,y0+H-m],[x0+m+m*sl,y0+H-m]];q.moveTo((A[0][0]+A[1][0])/2,A[0][1]);for(const i of [1,2,3,0])q.arcTo(A[i][0],A[i][1],A[(i+1)%4][0],A[(i+1)%4][1],R);q.closePath();return q}
const cog=(n,r,R,a0=0,wid=.27,taper=.72)=>{const q=new Path2D(),s=2*PI/n;for(let i=0;i<n;i++){const a=a0+i*s,t=s*wid;[[r,-t],[R,-t*taper],[R,t*taper],[r,t]].forEach(([d,b],j)=>i||j?q.lineTo(d*cos(a+b),d*sin(a+b)):q.moveTo(d*cos(a+b),d*sin(a+b)));q.arc(0,0,r,a+t,a+s-t)}q.closePath();return q}
const ring=(x,y,r)=>{const q=new Path2D();q.arc(x,y,r,0,7);return q}
const placed=(d,x,y,a=0,k=1,l=k)=>{const q=new Path2D(),A=k*cos(a),B=k*sin(a);q.addPath(P(d),{a:A,b:B,c:-l*sin(a),d:l*cos(a),e:x,f:y});return q}

// ---- how things move
// A pawl dropping into its notch: quick, with one small recoil.
const snap=(t,at,d=.011,w=130)=>t<at?0:1-exp((at-t)/d)*cos((t-at)*w)
const CLICK=[.3,.348,.396],SPARKS=.44
// Spines swing about their root: the far points follow later.
const swing=(from,to,k)=>{const out=[from[0],from[1]];for(let i=1;i<4;i++){const f=[from[2*i]-from[0],from[2*i+1]-from[1]],g=[to[2*i]-to[0],to[2*i+1]-to[1]];let a=atan2(f[1],f[0]),b=atan2(g[1],g[0]);if(b-a>PI)a+=2*PI;if(a-b>PI)b+=2*PI
 const o=k[i-1],q=lerp(a,b,o),r=lerp(hypot(...f),hypot(...g),min(1,o))*(1-.45*max(0,o-1));out.push(lerp(from[0],to[0],k[0])+r*cos(q),lerp(from[1],to[1],k[0])+r*sin(q))}
 out[0]=lerp(from[0],to[0],k[0]);out[1]=lerp(from[1],to[1],k[0]);return out}
const blend=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k))
const curves=(n,cmd)=>{let i=0;return cmd.replace(/[MCL]/g,m=>m+n.slice(i,i+=m==='C'?6:2).map(v=>v.toFixed(1)).join(' '))}

// ---- the drawing, in parts
const HEAD='M-128 -84C-108 -134 -50 -156 18 -156C90 -156 140 -130 150 -76C156 -40 176 -18 180 22C183 58 156 80 134 102C106 130 66 162 8 162C-52 162 -96 134 -128 102C-150 78 -170 56 -166 18C-162 -20 -142 -46 -128 -84Z'
const SUIT='M526 600C480 612 436 630 416 668C400 700 397 744 395 800H800C800 744 795 700 779 668C758 632 716 612 672 598Z'
const PALM=[-44,-60,-14,-76,40,-74,70,-48,98,-18,100,36,74,72,48,104,-8,112,-48,100,-68,90,-66,36,-62,0,-60,-26,-60,-52,-44,-60]
const TIP=(()=>{const out=[],h=.4332;for(let i=0;i<=5;i++){const f=(k,d)=>{const a=(k*72+95)*PI/180,x=74*(cos(a)-d*sin(a)),y=43*(sin(a)+d*cos(a)),u=-.67,v=.74;return [36+x*u-y*v,12+x*v+y*u]};if(i)out.push(...f(i-1,h),...f(i,-h));out.push(...f(i,0))}return out})()
const HEEL=[26,-70,64,-56,90,-22,86,22,82,66,40,98,-40,96,10,40],POINT=[62,-52,84,-46,96,-22,90,2,76,44,40,66,0,58,28,14]
const THUMB='M-28 -40C-32 -84 -52 -116 -46 -158C-40 -202 2 -218 32 -194C56 -174 48 -138 42 -110C38 -84 50 -68 70 -46L20 10Z'
const FINGERS=['M-66 -58C-98 -56 -102 -14 -72 -11L20 -4C62 0 66 -46 32 -56C4 -64 -30 -62 -66 -58Z','M-70 -10C-104 -8 -106 34 -76 38L16 44C58 46 60 6 26 -2C-2 -8 -36 -12 -70 -10Z','M-62 38C-92 40 -92 80 -62 86C-34 92 0 92 18 88C48 80 46 50 16 45C-8 40 -34 36 -62 38Z']
const board=slab(128,326,704,434,34),plate=slab(44,744,852,214,30)
// Where the colour has flaked off the edge of a sheet: [sheet, outline].
const CHIPS=[
 [board,'M838 306L852 336C862 343 868 335 880 340L899 334C909 342 920 337 925 346L938 340L952 306Z'],
 [board,'M112 622L160 614C171 623 160 632 167 645L156 656C163 668 151 680 155 694L143 706L100 706Z'],
 [board,'M925 540L880 550C872 560 883 566 877 577L888 588L908 592Z'],
 [plate,'M636 976L648 943C660 936 668 945 683 938L706 943C718 934 730 943 745 938L757 949L770 976Z'],
 [plate,'M968 768L929 775C920 783 931 792 924 801L933 812L956 818Z'],
 [plate,'M34 842L79 838C88 847 79 856 86 867L75 879C80 888 71 894 73 903L30 906Z'],
]
const RUNS=[['M868 336C869 366 865 392 867 420',13],['M899 334C901 380 896 430 898 486',9],['M165 650C167 676 163 700 165 724',9]]

const EAR={
 // [root, two handles, end]: hanging like the studio's rabbit, and raised
 yes:[[524,356,476,262,372,292,356,540],[524,356,486,200,350,196,232,326]],
 up:[[690,340,716,262,838,262,872,452],[690,340,660,236,712,112,796,26]],
}
const SMILE={
 off:{lip:[-92,70,-40,76,48,74,104,58,48,78,20,80,4,80,-14,80,-40,80,-92,70],seam:[-92,70,-40,79,48,78,104,58]},
 on:{lip:[-106,44,-50,72,58,72,120,30,106,90,60,114,6,114,-48,114,-90,92,-106,44],seam:[-100,50,-46,94,58,94,114,36]},
}
// At rest the cog behind goes on by one notch a second, ear and head keep swaying. Every five seconds it opens the
// closed eye, winks again and presses the thumb; a surge runs from the bolt through the letters; then the brows
// go up twice. Leaving, the thumb is pressed once more.
export const rest=.7
const ROUND=2.1,NOTCH=.4
function pose(t,now=t){
 const T=now<rest?t:rest+(now-rest)%ROUND,live=S(t,.56,rest),bye=S(t,.79,.815)*S(t,.93,.88),breath=live*sin((now-.7)*4.4)
 const e=d=>CLICK.reduce((q,c,i)=>q+[.36,.34,.3][i]*snap(t-d,c),0),on=snap(t,SPARKS,.02,95)
 const spring=d=>snap(t-d,SPARKS+.004,.034,74)
 // the small encore: he opens the eye, winks again and presses the thumb once more
 const again=S(T,.78,.798)*S(T,1.052,1.038),press=max(S(T,1.034,1.05)*S(T,1.15,1.08),bye)
 const wiggle=S(T,1.74,1.765)*S(T,1.845,1.815)+S(T,1.88,1.905)*S(T,2.0,1.96),blink=S(T,2.32,2.335)*S(T,2.375,2.358)
 const notch=max(0,Math.floor((now-.71)/NOTCH)),since=now-.71-notch*NOTCH,tick=notch+snap(since,0,.013,110)
 return {
  t,on,tick,press,
  yes:[e(0),e(.007)+.012*breath,e(.016)+.02*live*sin((now-.7)*4.4-.7)],
  fingers:CLICK.map(c=>snap(t,c+.004,.012,115)),
  thumb:snap(t,SPARKS-.004,.02,100)*(1+.09*press),
  up:[0,.012,.026].map(d=>.07*snap(t-d,CLICK[0])+.07*snap(t-d,CLICK[1])+.08*snap(t-d,CLICK[2])+.78*spring(d)+.014*(since<d?0:exp((d-since)/.03)*sin((since-d)*95))+.028*live*sin((now-.7)*4.4-d*40)+.02*press),
  smile:snap(t,SPARKS+.018,.018,90)+.1*wiggle,blink,
  eye:1-snap(t,.53,.012,105)*(t<.6?1:0)-(t<.6?0:1-again),
  brow:snap(t,SPARKS+.01,.02,80)+.5*again+.95*wiggle,
  gear:CLICK.reduce((q,c)=>q+snap(t,c),0)+tick,
  nod:.075*(1-on)+.03*(S(t,.52,.54)-S(t,.56,.62))+.018*(S(T,1.034,1.05)-S(T,1.1,1.16)+bye)+.014*breath,
  duck:13*(1-on)-3*CLICK.reduce((q,c)=>q+(t<c?0:exp((c-t)/.012)*sin(min(PI,(t-c)*150))),0)+4*press+2*live*sin((now-.7)*8.8),
 }
}

export function paint({c,at,clip},t,now=t){
 const unit=c.canvas.width/1000,m=pose(t,now)
 c.setTransform(unit,0,0,unit,0,0);c.lineJoin=c.lineCap='round'
 const fill=(d,col)=>{c.fillStyle=col;c.fill(P(d),'evenodd')}
 const print=(d,col)=>{c.globalCompositeOperation='multiply';fill(d,col);c.globalCompositeOperation='source-over'}
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(P(d))}
 // One printed area: black key line, heavier below and to the left, the bare
 // ground, then its colour a little off the register.
 const part=(d,col,{w=15,sh=[-6,7],reg=[6,4]}={})=>{
  const all=Array.isArray(d)?d.map(P):[P(d)]
  for(const q of all)line(q,INK,w)
  at(sh[0],sh[1],0,()=>all.forEach(q=>fill(q,INK)))
  for(const q of all)fill(q,PAPER)
  if(col)at(reg[0],reg[1],0,()=>all.forEach(q=>print(q,col)))
 }

 // ---- the board behind, with the door printed on it
 fill(board(-8),INK);fill(board(0),PAPER);fill(board(9),FIELD)
 clip(board(9),()=>{
  at(590,506,.13-m.gear*PI/6,()=>{fill(cog(12,262,306,0,.25,.78),FIELD2);fill(ring(0,0,206),FIELD);for(let i=0;i<12;i++){const a=(i+.5)*PI/6;fill(ring(234*cos(a),234*sin(a),7),FIELD)}})
 })
 // rust shows where the edge was knocked, and has run down the enamel
 clip(board(9),()=>{for(const [d,w] of RUNS){const p=trace(d),y=p[0][1],g=c.createLinearGradient(0,y,0,p[p.length-1][1]);g.addColorStop(0,RUST+'cc');g.addColorStop(1,RUST+'00');fill(brush(p,w,w*.7,2),g)}})
 const chips=on=>{for(const [sheet,d] of CHIPS)if(sheet===on)clip(sheet(-8.5),()=>{fill(d,BARE);clip(d,()=>{at(3,-3,0,()=>fill(d,RUST));at(7,-7,0,()=>fill(d,DARK))})})}
 chips(board)

 // ---- the ear that stands
 {const b=swing(...EAR.up,m.up),w=s=>s<.56?lerp(38,57,S(s,-.1,.56)):57*sqrt(max(0,1-((s-.56)/.44)**2.2))
  part(strip(b,w,-1,s=>1-.42*max(0,1-abs(s-.63)/.045),0,1,64))
  fill(strip(b,w,s=>-.45,s=>-.45+1.2*sin(PI*clamp(S(s,-.14,.95))),.05,.9),LEAF)
  const e=[];for(let i=0;i<=22;i++){const s=lerp(.02,.86,i/22),[x,y,dx,dy]=spot(b,s),k=lerp(-.52,.06,S(s,.1,.9))*w(s);e.push([x-dy*k,y+dx*k])}
  fill(brush(e,4,16,3,.55),INK)}
 // ---- suit
 part(SUIT,BLUE,{reg:[-6,4]})
 clip(SUIT,()=>print('M712 580L850 620V800H736C742 730 734 650 712 580Z',DEEP))
 fill(brush('M456 800C450 762 452 728 466 700',9,7,2),INK);fill(brush('M746 800C750 764 746 734 734 706',9,7,2),INK)
 // ---- the ear that says yes: ear, palm and thumb are one piece
 {const g=m.yes[2],b=swing(...EAR.yes,m.yes),w=s=>lerp(42+13*sin(PI*min(1,s*.75)),42+15*sin(PI*min(1,s*1.05))-10*s,g)
  const [ex,ey,dx,dy]=spot(b,1);let a=atan2(dy,dx)-2.3077;if(a<-PI)a+=2*PI;a=a*.9-.02
  const X=ex-62*cos(a)-12*sin(a),Y=ey-62*sin(a)+12*cos(a),F=(d,sx=1,sy=sx,ox=0,oy=0)=>{const q=new Path2D(),C=1.1*cos(a),D=1.1*sin(a);q.addPath(P(d),{a:C*sx,b:D*sx,c:-D*sy,d:C*sy,e:X+C*ox*(1-sx)-D*oy*(1-sy),f:Y+D*ox*(1-sx)+C*oy*(1-sy)});return q}
  const h=min(1,g*1.7),palm=F(curves(blend(TIP,PALM,h),'MCCCCCZ')),k=m.thumb,thumb=k>.03?F(THUMB,lerp(.7,1,min(1,k)),k,10,-40):null
  part([strip(b,w),palm,...thumb?[thumb]:[]],null,{w:16})
  // the yellow inside runs from the root through the palm into the thumb
  fill(strip(b,w,-.98,s=>-.98+1.2*S(s,-.12,.5),0,.99),LEAF)
  fill(F(curves(blend(POINT,HEEL,h),'MCCLZ')),LEAF)
  if(thumb)fill(F('M-6 -52C-8 -84 -4 -120 16 -160C30 -132 20 -112 18 -92C18 -76 28 -62 44 -50L20 -20Z',lerp(.7,1,min(1,k)),k,10,-40),LEAF)
  const e=[];for(let i=0;i<=24;i++){const s=lerp(-.02,.96,i/24),[x,y,tx,ty]=spot(b,s),o=lerp(-.62,.12,S(s,-.1,.8))*w(max(0,s));e.push([x-ty*o,y+tx*o])}
  fill(brush(e,4,14,3,.55),INK)
  FINGERS.forEach((d,i)=>{const f=m.fingers[i];if(f>.06)part(F(placed(d,34*(1-h),0),f,lerp(.6,1,min(1,f)),-60,[-34,14,66][i]),null,{w:13,sh:[-3,5]})})
 }
 // ---- head
 at(590,440+m.duck,.12+m.nod,()=>{
  part(HEAD,null,{w:17,sh:[-9,9]})
  clip(HEAD,()=>fill('M112 -160C138 -80 134 60 36 170H200V-160Z',WARM))
  const eye=(x,y,open,lean)=>at(x,y,lean,()=>{
   const o=clamp(open,-.15,1.1),a=lerp(58,40,o),h=lerp(23,54,o),arch=lerp(17,0,o),f=(u,v)=>[u*a,v*h-arch*(1-u*u)*1.2+arch*.5]
   const e=[];for(let i=0;i<44;i++){const q=i/44*2*PI;e.push(f(cos(q),sin(q)))}
   fill(poly(e),INK);if(o>.5)at(0,0,0,()=>line(poly(e),RIM,4),.8);c.strokeStyle=PAPER;c.lineWidth=lerp(9,12,o)
   for(const d of [1,-1]){c.beginPath();for(let i=0;i<=8;i++){const k=i/4-1,q=f(k*lerp(.56,.42,o),d*k*lerp(.5,.45,o));i?c.lineTo(...q):c.moveTo(...q)}c.stroke()}
  })
  eye(-66,-34,1-m.blink,.02);eye(80,-28,m.eye,.04)
  const up=lerp(13,0,m.brow)
  at(0,up,0,()=>{fill(brush('M-112 -100C-94 -122 -66 -126 -42 -110',4,15,4,.55),INK);fill(brush('M36 -90C60 -122 106 -118 128 -82',4,17,4,.5),INK)})
  fill('M-14 4C-4 -5 24 -5 36 4C34 20 20 31 11 33C2 31 -12 20 -14 4Z',INK)
  const k=m.smile,lip=curves(blend(SMILE.off.lip,SMILE.on.lip,k),'MCCCZ'),seam=trace(curves(blend(SMILE.off.seam,SMILE.on.seam,k),'MC'),5)
  if(k>.04){line(lip,INK,13);at(-3*k,7*k,0,()=>fill(lip,INK));fill(lip,TEETH)}
  fill(brush(seam,5,9,5),INK)
  for(const f of [.2,.38,.56,.74]){const i=Math.round(f*(seam.length-1)),q=seam[i],r=seam[i+1],l=seam[i-1];at(q[0],q[1],atan2(r[1]-l[1],r[0]-l[0]),()=>fill(brush('M0 -13L0 15',4,8,4),INK))}
  if(k>.1){const r=min(1,k);fill(brush('M-126 30C-118 42 -108 48 -94 48',3*r,12*r,4*r),INK);fill(brush('M138 14C132 26 124 32 110 34',3*r,12*r,4*r),INK);fill(brush('M-20 136C-4 143 16 143 28 136',3*r,9*r,3*r),INK)}
 })
 // ---- bow with a cog for a knot
 at(598,642+m.duck*.3,.06,()=>{
  part('M-22 10H20L10 170H-40Z',YEL)
  const k=.85,f=k*(.94+.06*m.on)
  at(0,0,0,()=>{
   part('M-14 -12C-56 -42 -112 -56 -146 -50C-160 -18 -158 26 -142 58C-102 50 -50 30 -14 12Z',YEL);part('M14 -12C54 -44 108 -58 142 -52C158 -20 154 22 140 54C102 50 50 30 14 12Z',YEL)
   fill(brush('M-28 -4C-60 -18 -88 -20 -112 -16',4,11,2),INK);fill(brush('M28 -4C60 -20 88 -22 114 -18',4,11,2),INK)
  },f,lerp(.7,.85,min(1.2,m.on)))
  at(0,0,0,()=>{part(cog(8,27,40,.2+m.gear*PI/4),YEL,{w:12,sh:[-4,4]});fill(ring(0,0,10),INK)},k)
 })
 // ---- the name plate
 fill(plate(-9),INK);fill(plate(0),PAPER);fill(plate(9),PLATE)
 const k=.147,cap=147
 c.save();c.translate(470+107*.2535-WORD.width*k/2-cap*.2535/2,851+cap/2);c.transform(1,0,-.2535,1,0,0);c.translate(0,-cap);c.scale(k,k)
 WORD.out.forEach(([ch,x])=>at(x,0,0,()=>{fill(GLYPH[ch][1],PAPER);if(ch==='*'){line(SPARK,PLATE,58);fill(SPARK,BOLT)}}))
 c.restore()
 chips(plate)
}
export const shader=`
// Pressed tin: whatever is printed stands up, the ink lines are the grooves between.
float falloutRise(sampler2D tex,vec2 uv,float l){return smoothstep(.1,.44,dot(textureLod(tex,uv,l).rgb,vec3(.3,.59,.11)));}
vec3 falloutNormal(sampler2D tex,vec2 uv){
 float l=1.2+log2(res/768.);vec2 e=vec2(.0026,0.);
 vec2 g=vec2(falloutRise(tex,uv-e,l)-falloutRise(tex,uv+e,l),falloutRise(tex,uv-e.yx,l)-falloutRise(tex,uv+e.yx,l));
 e*=2.6;l+=1.5;
 g+=.7*vec2(falloutRise(tex,uv-e,l)-falloutRise(tex,uv+e,l),falloutRise(tex,uv-e.yx,l)-falloutRise(tex,uv+e.yx,l));
 return normalize(vec3(g*.75,1.));
}
float falloutSeg(vec2 q,vec2 a,vec2 b){q-=a;b-=a;return length(q-b*sat(dot(q,b)/dot(b,b)));}
// Current through the bolt: it catches, sags once and holds.
float falloutPower(float t){return smoothstep(.436,.446,t)*(1.-.5*smoothstep(.45,.46,t)*smoothstep(.482,.468,t));}
vec4 falloutLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 vec2 q=uv*1000.;
 vec3 base=a.rgb/max(a.a,.001),n=falloutNormal(tex,uv);
 float T=now<.7?t:.7+mod(now-.7,2.1),surge=max(0.,T-1.22);
 float power=falloutPower(t),hum=1.+.05*sin(now*29.)*sin(now*11.)+(surge>0.?1.4*smoothstep(0.,.03,surge)*exp(-surge*11.):0.);
 vec3 v=vec3(vec2(228.,850.)-q,70.);float d=length(v);
 float bolt=smoothstep(.93,.985,base.r)*smoothstep(.36,.29,base.b);
 // the room: nearly dark until the light of the bolt has travelled through it
 float lit=smoothstep(0.,1.,(1150.*smoothstep(.438,.58,t)-length(v.xy*vec2(.55,1.)))/200.);
 float key=dot(n,normalize(vec3(-.5,-.75,.85)))/.686;
 vec3 cold=base*vec3(.20,.26,.31)*mix(1.,key,.9);
 vec3 col=base*mix(1.,key,.42)*.985;
 // varnish: a far window mirrored in it, bent where the tin is pressed
 vec2 m=q+n.xy*150.;float line=m.y+.34*m.x-640.-90.*sin(2.4*now);
 col+=vec3(.55,.68,.75)*smoothstep(26.,-26.,line)*smoothstep(-300.,-60.,line)*.05;
 col+=surge>0.?base*vec3(1.,.72,.3)*exp(-sq((d-2100.*surge)/85.))*exp(-surge*2.2)*smoothstep(738.,752.,q.y)*.42:vec3(0.);
 col=mix(cold,col,lit);
 // the bolt is the lamp
 float lamp=max(0.,dot(n,v/d))/(1.+sq(d/140.));
 col+=(base*.9+.05)*vec3(1.,.66,.2)*lamp*power*hum*.5;
 float sd=min(falloutSeg(q,vec2(268.,764.),vec2(214.,848.)),min(falloutSeg(q,vec2(214.,848.),vec2(246.,844.)),falloutSeg(q,vec2(246.,844.),vec2(188.,936.))));
 col+=vec3(1.,.62,.13)*exp(-sd/15.)*.34*power*hum*(1.-bolt);
 vec3 spark=mix(vec3(1.,.74,.16),vec3(1.,.97,.74),smoothstep(11.,1.,sd));
 col=mix(col,mix(base*vec3(.3,.27,.25),spark,power),bolt);
 return vec4(min(col,1.)*a.a,a.a);
}
// The door of the vault, centre 0, teeth up to 92: a raised rim with rivets around a flat plate.
float falloutHigh(vec2 v){
 float r=length(v),a=atan(v.y,v.x)/6.28318;
 vec2 rivet=vec2(r-73.5,(fract(a*24.+.5)-.5)*19.24);
 return smoothstep(63.5,66.,r)-.6*smoothstep(79.5,82.,r)+.7*smoothstep(2.9,1.7,length(rivet))-.5*smoothstep(1.2,.5,abs(r-60.5));
}
vec4 falloutCut(vec2 uv,float t,vec2 p,float k){
 // It stands close, moves back with a jolt, then rolls away to the right.
 float z=(k-.2)/.13,size=z>0.?.92+.63*exp(-5.5*z)*cos(4.5*z):1.55;
 float h=sat((k-.38)/.58),way=182.*h*h*(1.6-.6*h),turn=way/79.;
 vec2 at=vec2(60.+way,85.)+vec2(1.,.6)*2.2*sin(k*330.)*exp(-max(0.,k-.2)*38.)*step(.2,k);
 vec2 far=p-at;float c=cos(turn),d=sin(turn);
 vec2 v=vec2(far.x*c+far.y*d,far.y*c-far.x*d)/size;
 float r=length(v),a=atan(v.y,v.x),R=mix(83.,92.,smoothstep(-.3,.12,cos(a*12.))),px=192./res/size;
 float door=smoothstep(R+px,R-px,r);
 // the old logo is paint on the plate; a lamp comes on and shows it
 vec4 o=textureLod(prevMap,(v*1.55+96.)/192.,0.);
 float lamp=smoothstep(0.,.2,k),pool=1.-smoothstep(118.*lamp-34.,118.*lamp,length(p-vec2(60.,85.)-vec2(way,0.)));
 vec2 e=vec2(.7,0.),g=vec2(falloutHigh(v-e)-falloutHigh(v+e),falloutHigh(v-e.yx)-falloutHigh(v+e.yx));
 float key=dot(g,vec2(-.55*c-.83*d,.55*d-.83*c));
 float brush=noise(vec2(v.x*.07,v.y*1.3))-.5,spots=noise(v*.13+3.)+.35*noise(v*.55);
 vec3 steel=(light?vec3(.63,.70,.745):vec3(.225,.285,.315))*(1.+.16*brush+.5*key);
 steel=mix(steel,(light?vec3(.88,.72,.30):vec3(.62,.49,.17))*(1.+.5*key),smoothstep(.62,.5,spots)*step(66.,r)*step(r,69.5));
 steel=mix(steel,vec3(.36,.19,.10)*(light?1.5:.8)*(1.+.6*brush),smoothstep(.86,1.,spots)*smoothstep(40.,80.,r));
 float chip=smoothstep(.40,.52,noise(v*.6+20.)+.45*noise(v*1.9));
 vec3 coat=o.rgb/max(o.a,.001)*(light?1.:.9)*(1.+.12*brush);
 vec3 skin=mix(steel,coat,o.a*mix(1.,chip,.85*lamp));
 // the amber light of the alarm turns above the door
 vec2 b=p-vec2(60.,-16.);float beam=pow(.5+.5*cos(atan(b.y,b.x)-.4-k*8.5),9.)*smoothstep(.04,.14,k)*(1.-smoothstep(.8,.96,k));
 skin+=skin*vec3(1.5,.8,.12)*beam*(light?.3:1.);
 vec4 col=mix(o*mix(1.,door,smoothstep(.12,.2,k)),vec4(min(skin,1.)*door,door),pool);
 // behind it the sign, without power, in the shadow of the door
 float gap=(r-R)*size;
 vec4 live=falloutLayer(liveMap,uv,t);
 vec4 back=live;back.rgb*=1.-.75*smoothstep(24.,0.,gap)*(1.-smoothstep(.9,1.,k));
 col+=back*(1.-door)*(1.-col.a);
 // pressure escapes round the rim
 float blow=max(0.,k-.2),steam=step(.0001,blow)*exp(-blow*13.)*smoothstep(34.+blow*160.,0.,abs(gap-6.-blow*110.))*smoothstep(.36,.75,noise(p*.075-far*blow*.12)+.4*noise(p*.21+k*9.)-.12);
 col=mix(col,vec4(light?vec3(.80,.85,.89):vec3(.66,.72,.75),1.),sat(steam)*.8);
 float room=smoothstep(-36.,-26.,p.x)*smoothstep(156.,140.,p.x)*smoothstep(-11.,-1.,p.y)*smoothstep(181.,171.,p.y);
 col*=mix(1.,room,smoothstep(0.,.1,k));
 return mix(col,live,smoothstep(.95,1.,k));
}
`
// The same door without WebGL.
const gear=new Path2D();for(let i=0;i<24;i++){const r=i%2?83:92;for(const a of [i-.42,i+.42])gear.lineTo(r*cos(a*PI/12),r*sin(a*PI/12))}gear.closePath()
export function enter2d(ctx,from,to,k,light){
 const w=ctx.canvas.width,z=(k-.2)/.13,size=z>0?.92+.63*exp(-5.5*z)*cos(4.5*z):1.55,h=clamp((k-.38)/.58),way=182*h*h*(1.6-.6*h),lamp=S(k,0,.2)
 if(k>.2)ctx.drawImage(to,0,0,w,w)
 ctx.scale(w/192,w/192);ctx.translate(96+way,96);ctx.rotate(way/79);ctx.scale(size,size)
 const disc=(r,col,line)=>{ctx.beginPath();ctx.arc(0,0,r,0,2*PI);if(line){ctx.lineWidth=line;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}}
 const [rim,plate,dark,pale]=light?['#8d9ca6','#a9b7c0','#5f6e78','#c9d4da']:['#33414a','#3c4a52','#18232a','#5d6f79']
 ctx.save()
 if(k<.2){ctx.beginPath();ctx.arc(0,0,74*lamp,0,2*PI);ctx.clip()}
 ctx.fillStyle=rim;ctx.fill(gear);disc(82,dark,1.4);disc(65,dark,1.6);disc(64,plate);disc(67.6,light?'#dcb64f':'#9a7a2c',2.4);disc(60.5,dark,1)
 for(let i=0;i<24;i++){const a=i*PI/12;ctx.beginPath();ctx.arc(73.5*cos(a),73.5*sin(a),2.3,0,2*PI);ctx.fillStyle=pale;ctx.fill()}
 ctx.restore()
 if(k>.2)ctx.clip(gear)
 ctx.drawImage(from,-96/1.55,-96/1.55,192/1.55,192/1.55)
}
