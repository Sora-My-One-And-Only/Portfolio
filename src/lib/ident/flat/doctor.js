// Rhythm Doctor | a heart monitor that is a rabbit. One line carries the name and leaves the case on beat seven.
export const notes={
 idea:'一台手提心电监护仪就是兔子的头。左耳像伸长的手臂，从机壳后面探头、站直、后仰，第七拍抽下来按住红键；右耳是这一下心跳，绿线冲出屏幕，把机壳顶边顶成一只长耳。SORA 由心电线的光点写出，STUDIO 每拍刷上一个红漆字母，听诊器胶管打成蝴蝶结，粉色的心当结。',
 research:'官方标题写在一台蓝紫色手提监护仪的屏幕上：第一个词是从左边跑进来、又从右边跑出去的细绿线，第二个词是粗红刷字，R 的腿交叉成处方符号，屏幕一角有裂纹，侧面挂着听诊器，机顶有红绿相叠的按键。玩法只用一个键：心跳沿绿线走，第七拍按下；红色大叉是不响的拍子；屏幕边会伸进一只很长的手去按键。这些分别交给了耳朵、眼睛和转场；字形重新画过，也不画游戏里的人物。',
 sources:['https://rhythmdr.com/','https://store.steampowered.com/app/774181/Rhythm_Doctor/','https://www.gamedeveloper.com/design/using-medical-stories-and-heart-conditions-to-create-musical-challenges-in-rhythm-doctor','https://rd-editor-docs.github.io/rows/classic-rows','https://en.wikipedia.org/wiki/Rhythm_Doctor']
}
export const overlap=.17
export const legibleAt=.56
const INK='#17124f',CL='#d9e1ff',CM='#b2c1ff',CB='#8ba0ff',CD='#6a80fa',JO='#2f45d6'
const HB='#3b63ee',HL='#7aa0ff',HD='#2238ac'
const SC='#05040f',GR='#141444',G='#1bff3c',GH='#0c3f1c',GL='#b9ffc4',WH='#f4fff6'
const RED='#ff0f49',RD='#b3063c',RL='#ff6a8a',PK='#ff62a6',YE='#ffe04a'
const GB='#19d83a',GT='#7dff7a',GM='#0f8a2c',PL='#ffd0e6'
const {sin,cos,exp,PI,abs,max,min,floor,round,hypot}=Math
const BASE=113                       // height of the line: run-in, crossbar of the A and run-out
const beat=n=>.265+.048*(n-1)         // seven, and seven again
const HANG=.136,OPEN=.2               // the line stays flat for a moment, then the case snaps open around it
const FIRST=t=>.236+(t-.25)*1.037,SECOND=t=>.236+(t-.612)*1.136   // the dot's own clock, once round and once more
const mix=(a,b,k)=>a+(b-a)*k
const lin=(t,a,b)=>max(0,min(1,(t-a)/(b-a)))
const ss=(t,a,b)=>{const k=lin(t,a,b);return k*k*(3-2*k)}
// Rises to 1, shoots past it and rings out.
const boing=(t,a,d,f=2.2,z=4.2)=>{const x=(t-a)/d;return x<=0?0:1-exp(-z*x)*cos(PI*f*x)}
const hit=(t,a,d)=>t<a?0:exp(-(t-a)/d)
function spine(pts,n){
 const q=[],m=pts.length-1
 for(let i=0;i<=n;i++){
  const u=i/n*m,k=min(m-1,floor(u)),f=u-k,p0=pts[max(0,k-1)],p1=pts[k],p2=pts[k+1],p3=pts[min(m,k+2)]
  q.push([0,1,2].map(j=>.5*(2*p1[j]+(p2[j]-p0[j])*f+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*f*f+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*f*f*f)))
 }
 return q
}
const along=(q,i,n)=>{const a=q[max(0,i-1)],b=q[min(n,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1;return[dx/l,dy/l]}
const polygon=list=>{const P=new Path2D();list.forEach(([x,y],i)=>i?P.lineTo(x,y):P.moveTo(x,y));P.closePath();return P}
// Outline of a limb along its spine. Points are x, y, half width; g widens it; the tip is round.
function limb(pts,g=0,n=28){
 const q=spine(pts,n),L=[],R=[]
 for(let i=0;i<=n;i++){const [dx,dy]=along(q,i,n),w=max(0,q[i][2]+g);L.push([q[i][0]+dy*w,q[i][1]-dx*w]);R.push([q[i][0]-dy*w,q[i][1]+dx*w])}
 const [dx,dy]=along(q,n,n),e=q[n],w=max(0,e[2]+g),cap=[]
 for(let j=1;j<8;j++){const a=PI*j/8;cap.push([e[0]+w*(dy*cos(a)+dx*sin(a)),e[1]+w*(-dx*cos(a)+dy*sin(a))])}
 return polygon([...L,...cap,...R.reverse()])
}
// A loaded brush: the stroke ends in bristles instead of a round cap.
const teeth=[[2.2,-.6,1.4,-1.2],[-.8,1.8,.2,2.4],[1.4,2.6,-.6,.8]]
function daub(pts,k,to=1){
 const n=20,all=spine(pts,n),m=max(1,round(n*to)),q=all.slice(0,m+1),L=[],R=[]
 for(let i=0;i<=m;i++){const [dx,dy]=along(q,i,m),h=q[i][2];L.push([q[i][0]+dy*h,q[i][1]-dx*h]);R.push([q[i][0]-dy*h,q[i][1]+dx*h])}
 const cap=(i,sg,set)=>{const [dx,dy]=along(q,i,m),h=q[i][2],o=[];for(let j=0;j<4;j++)for(const e of [j,j+1]){const l=sg*(1-e/2)*h,r=set[j];o.push([q[i][0]+dy*l+sg*dx*r,q[i][1]-dx*l+sg*dy*r])}return o}
 return polygon([...L,...cap(m,1,teeth[k%3]),...R.reverse(),...cap(0,-1,teeth[(k+1)%3])])
}
// The monitor writes with a square dot: every curve becomes a chain of cells without corners.
function cells(path){
 const o=[];let x=0,y=0
 const put=(a,b)=>{a=round(a);b=round(b);const e=o[o.length-1];if(e&&e[0]===a&&e[1]===b)return
  const d=o[o.length-2];if(d&&e&&abs(d[0]-a)===1&&abs(d[1]-b)===1)o.pop()
  o.push([a,b])}
 for(const s of path){
  if(s.length===2){const n=max(1,abs(s[0]-x),abs(s[1]-y));if(o.length)for(let i=1;i<=n;i++)put(x+(s[0]-x)*i/n,y+(s[1]-y)*i/n);else put(...s);[x,y]=s}
  else{for(let i=1;i<=60;i++){const f=i/60,g=1-f;put(g*g*g*x+3*g*g*f*s[0]+3*g*f*f*s[2]+f*f*f*s[4],g*g*g*y+3*g*g*f*s[1]+3*g*f*f*s[3]+f*f*f*s[5])}x=s[4];y=s[5]}
 }
 return o
}
// S, O, R (stem, bowl with leg), A, and its crossbar, which simply runs on: the pulse leaves the name.
const script=[
 [.236,.31,[[25,113],[30,113],[33,108],[38,121],[46,121],[54,121,56,113,50,110],[44,107],[37,104,39,96,47,96],[55,96]]],
 [.31,.355,[[69,96],[61,96,57,105,57,112],[57,119,59,121,62,121],[69,121,74,113,74,105],[74,98,72,96,69,96]]],
 [.355,.375,[[76,121],[84,96]]],
 [.375,.412,[[77,102],[83,95,98,92,98,99],[98,105,90,108,83,108],[95,122]]],
 [.412,.42,[[94,115],[87,122]]],
 [.42,.465,[[100,122],[111,96],[116,122]]],
 [.465,.5,[[105,113],[121,113]]],
].map(([a,b,p])=>[a,b,cells(p)])
// One red letter a beat.
const S6=6.2
const paintjob=[
  [[[16,-18,5],[9,-21],[3,-17],[5,-12],[11,-8.5],[12,-4],[6,0],[-3,-2,5]]],
  [[[18,-15],[27,-17],[37,-19]],[[29,-21],[27,-11],[25,1.5,4.4]]],
  [[[40,-19],[39,-7],[44,-1],[50,-2],[53,-9],[55,-20]]],
  [[[63,-21],[61,0]],[[58,-18],[68,-21],[78,-16],[77,-7],[68,-.5],[57,.5]]],
  [[[86,-20],[84,0]]],
  [[[102,-19],[94,-14],[92,-5],[98,0],[106,-3],[109,-11],[104,-19],[96,-18]]]
].map(l=>l.map(st=>st.map(([x,y,w])=>[31+x-y*.2,148+y-x*.022,(w||S6)/2])))
// The left ear is a chain: angle, length and half width of every link. Raised, wound up, on the button, lifted off it.
const EAR={
 up:[[90,29,11],[88,14,11.6],[92,12,10],[98,10,6.8],[104,6.2,3.2]],
 back:[[84,29,11],[70,15,11.6],[56,12.6,10],[39,10.3,7],[11,7.6,3.4]],
 on:[[91.7,34,11.3],[112.4,18.4,12.4],[150,15,11.4],[210.6,12.8,8.8],[252.3,11.5,5]],
 off:[[90,35,11.3],[111.3,19.3,12.4],[143.8,16.1,11.4],[173.9,14.1,8.8],[204.4,12.1,5]]
}
const crack=[
 [[33,79],[38,77],[42,81],[38,85],[33,84],[33,79]],
 [[33,79],[25,78]],[[33,79],[30,75],[31,71]],[[38,77],[41,71]],[[42,81],[48,79]],[[38,85],[41,92]],[[33,84],[25,89]]
].map(cells)
// The outgoing logo is read from left to right; two of its beats stay silent.
const SWEEP=[-8,1480],MARK=[64,103]
// From the eighth beat on the monitor keeps counting to seven, at 130 a minute; the hand comes down on every seventh.
export const rest=.601
const PACE=.26,BAR=.336
export function paint({c},t,now=t){
 const u=c.canvas.width/192;c.setTransform(u,0,0,u,0,0);c.lineJoin='round'
 const p2=p=>typeof p==='string'?new Path2D(p):p
 const F=(p,col)=>{c.fillStyle=col;c.fill(p2(p))}
 const S=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(p2(p))}
 const B=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const disc=(x,y,r,col,ry=r)=>{if(r<=0||ry<=0)return;c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,2*PI);c.fill()}
 const box=(x,y,w,h,r)=>new Path2D(`M${x+r} ${y}H${x+w-r}L${x+w} ${y+r}V${y+h-r}L${x+w-r} ${y+h}H${x+r}L${x} ${y+h-r}V${y+r}Z`)
 const inside=(p,fn)=>{c.save();c.clip(p2(p));fn();c.restore()}
 const move=(x,y,fn,sx=1,sy=1)=>{c.save();c.translate(x,y);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()}
 const dots=(list,w,col,a=0,b=list.length)=>{const p=new Path2D(),h=(w-1)/2;for(let i=max(0,a);i<min(b,list.length);i++){const [x,y]=list[i];p.rect(x-h+1,y-h,w-2,w);p.rect(x-h,y-h+1,w,w-2)}c.fillStyle=col;c.fill(p)}
 const cross=(x,y,r,w,col,k=1)=>{for(let i=-r;i<=r;i++){B(x+i-(w-1)/2,y+round(i*k),w,1,col);B(x+i-(w-1)/2,y-round(i*k),w,1,col)}}
 // ---- time
 const on7=now>=rest,T=on7?rest+(now-rest)*PACE%BAR:t,after=n=>(T-beat(n))/PACE   // `after`: real time since a beat of the running bar
 const T7=beat(7),U7=beat(14),u7=after(14),count=on7?8:1,bye=ss(t,.79,.86)*(1-ss(t,.94,.995))
 const open=t<OPEN?0:mix(.26,1,boing(t,OPEN,.07,2.1,3.4)),plain=open<.62
 const brace=ss(t,T7-.032,T7-.005)*(1-ss(t,T7,T7+.008))+.4*ss(T,U7-.05,U7-.012)*(1-ss(T,U7-.006,U7+.014))
 const jolt=t<T7?0:exp(-(now-T7)*24)*cos((now-T7)*62),again=u7<0?0:exp(-u7*30)*cos(u7*64)
 let tick=0;for(let n=1;n<7;n++)if(t>=beat(n)&&t<beat(n)+.018||on7&&after(n+7)>=0&&after(n+7)<.045)tick=1
 // ---- the case is squeezed about its foot, never tilted, and only by whole cells
 const FOOT=163,LONG=50,whole=(v,n)=>round(v*n)/n
 const sy=whole(open*(1-.07*brace+.055*jolt+.011*again),97),sx=whole(1+.07*(1-min(1.2,open))+.03*brace-.018*jolt-.006*again,68)
 const foot=mix(BASE+.5,FOOT,ss(t,OPEN+.008,OPEN+.06))
 const body=fn=>{c.save();c.translate(86,foot+tick);if(abs(sx-1)>.002||abs(sy-1)>.002)c.scale(sx,sy);c.translate(-86,-foot);fn();c.restore()}
 const place=(x,y)=>[round(86+(x-86)*sx),round(foot+tick+(y-foot)*sy)]
 // ---- ears: the right one is the rim itself, lifted by the pulse
 const swell=.045*ss(t,beat(4),beat(4)+.02)+.045*ss(t,beat(5),beat(5)+.02)+.04*ss(t,beat(6),beat(6)+.01)
 const rise=t<T7?swell-.1*brace:mix(.08,1,boing(now,T7,.075,2.2,4.1))+.06*again+.06*bye
 const lean=t<T7?0:4*exp(-(now-T7)*20)*sin((now-T7)*66)+2.5*(u7>0?exp(-u7*22)*sin(u7*64):0)+(on7?.9*sin((now-rest)*5.2):0)
 // The left one peeps out on four, stands on five, winds up on six and is on the button on seven.
 const hidden=66-33*boing(t,beat(4),.03,2,4.5)-33*boing(t,beat(5),.032,2,4.5),wind=boing(t,beat(6),.034,2,4.5)
 const pose=i=>{
  const late=.0026*(4-i),w=t+late,b=lin(w,T7-.036,T7)**1.5,v=now+late-T7,bounce=v>0?exp(-v*42)*sin(v*115)*.4:0
  const W=T+late*PACE,z=u7+late,lift=ss(W,U7-.125,U7-.038)*(1-lin(W,U7-.026,U7)**1.5),back=z>0?exp(-z*46)*sin(z*120)*.28:0
  return [0,1,2].map(j=>mix(mix(EAR.up[i][j],EAR.back[i][j],wind),mix(EAR.on[i][j],EAR.off[i][j],max(0,lift+bounce+back)),b))
 }
 const ear=()=>{const q=[[68,86,8.500]];let x=68,y=86+hidden;for(let i=0;i<5;i++){const [g,l,w]=pose(i);x+=cos(g*PI/180)*l;y-=sin(g*PI/180)*l;q.push([x,y,w])}return q}
 const press=max(ss(t,T7-.006,T7+.002)*(1-ss(T,U7-.115,U7-.07)),ss(T,U7-.005,U7))
 if(open)body(()=>{
  // ---- hose from the right side
  const hose='M156 88H160Q166 88 166 95V128Q166 146 150 162'
  S(hose,INK,11);S(hose,HB,5);S('M160 87.500Q165 88 165 95V126',HL,1.200)
  F(box(153,79,10,18,2),INK);B(155,81,6,14,HB);B(155,81,6,3,HL)
  // ---- the button and two keys on the top edge
  const low=round(5*press)
  F(box(14,50,37,15,3),INK);F(box(19,42+low,27,14,3),INK)
  B(22,45+low,21,11-low,RED);B(22,45+low,21,2,RL);B(22,54,21,2,RD);B(17,56,31,8,GB);B(17,56,31,2,GT)
  if(!plain)for(let i=0;i<2;i++){F(box(82+i*15,54,15,12,3),INK);F(box(84+i*15,56,11,12,2),CD);B(86+i*15,56,7,2,CM)}
  // ---- left ear
  if(t>=beat(4)){
   const left=ear(),skin=limb(left);F(limb(left,3),INK);F(skin,CD)
   inside(skin,()=>{move(-2,-2,()=>F(skin,CB));const rim=new Path2D('M0 0H192V192H0Z');rim.addPath(skin,new DOMMatrix([1,0,0,1,1.600,2]));c.fillStyle=CM;c.fill(rim,'evenodd')})
   F(limb(left.map(([x,y,w],i)=>[x,y,w*[.52,.57,.57,.53,.4,0][i]])),HB)
  }
  // ---- case and right ear
  const H=LONG*rise,E=(x,y)=>`${(x+lean*(y*y)).toFixed(2)} ${(67-H*y).toFixed(2)}`,fillet=67-4*min(1,rise*3)
  const EO=`M111 67Q115 ${fillet} ${E(115.500,.27)}C${E(115,.58)} ${E(121,.85)} ${E(127.500,.98)}Q${E(130.500,1.03)} ${E(133.500,.98)}C${E(140,.83)} ${E(143.600,.52)} ${E(143.200,.27)}Q143.200 ${fillet} 147 67V77H111Z`
  if(rise>.09)S(EO,INK,6)
  F(box(14,60,142,105,7),INK)
  if(rise>.09){F(EO,CB);inside(EO,()=>{
   F(`M111 67Q115 63 ${E(115.500,.27)}C${E(115,.58)} ${E(121,.85)} ${E(127.500,.98)}L${E(131,1.03)}L${E(131,.91)}C${E(124,.74)} ${E(119,.5)} ${E(119,.27)}V77H111Z`,CM)
   F(`M${E(140,.85)}C${E(146,.54)} ${E(143,.27)} 147 67H140L${E(139.500,.27)}C${E(140,.46)} ${E(138,.7)} ${E(133,.89)}Z`,CD)})}
  inside(box(17,63,136,99,5),()=>{
   B(17,63,136,99,CB)
   F('M17 63H112L104 71H25V107L17 115Z',CM);F('M17 63H88L80 71H25V83L17 91Z',CL)
   const glint=ss(t,OPEN+.05,OPEN+.1);if(glint)move(-44+44*glint,0,()=>F('M92 63H95L87 71H84Z M97 63H99L91 71H89Z',CL))
   F('M153 162H17V154H145V121L153 113Z',CD)
   if(!plain)F('M153 95V98L145 106V103Z M153 101V103L145 111V109Z',CM)
   B(31,63,3,8,CB);B(31,154,3,8,JO)
   if(!plain)for(let i=0;i<7;i++){const on=T>=beat(count+i)||(count===8&&i===6&&T<beat(8)+.02);B(46+i*8,157,i<6?3:4,3,on?i<6?CL:YE:JO)}
  })
  B(23,69,124,86,INK);B(25,71,120,82,SC)
  if(!plain)for(let y=77;y<153;y+=8)B(25,y,120,1,GR)
  // ---- the way out through the rim
  const EI=rise>.2?`M121 75V69L${E(121,.27)}C${E(121,.5)} ${E(125,.72)} ${E(130.500,.865)}C${E(135.500,.72)} ${E(137.500,.47)} ${E(137,.27)}L137 69V75Z`:''
  if(EI){F('M119 71V63H139V71Z',CB);B(119,63,2,8,CM);B(137,63,3,8,CD);F(EI,SC);inside(EI,()=>{for(let y=69;y>20;y-=8)B(118,y,24,1,GR)})
  }
  // The corner under the button has taken a few slaps.
  if(t>T7)crack.forEach((l,i)=>l.forEach(([x,y],j)=>{if(!i||j<l.length*lin(t,T7,T7+.02))B(x,y,1,1,CD)}))
 })
 // ---- the line. Ahead of the dot the name is a dark print; behind it the phosphor cools from white.
 const flat=1-ss(t,beat(1)-.006,beat(1)+.026)
 if(t>=HANG&&flat>0){const pull=ss(t,OPEN-.012,OPEN),[,y]=open?place(0,BASE):[0,BASE],l=open?place(25,0)[0]:round(mix(5,25,pull)),r=open?place(145,0)[0]:round(mix(187,145,pull))
  if(!open)B(l-2,y-3,r-l+4,7,INK)
  B(l,y-1,r-l,3,flat>.6?G:flat>.3?GM:GH)}
 // ---- eyes: two silent beats left on the line. It goes flat, they get up: a face out cold. The seventh opens them.
 const wake=t<T7?0:boing(now,T7,.05,2.2,4),blink=max(u7<0?0:hit(u7,0,.02)*.85,.8*bye)
 MARK.forEach((mx,j)=>{
  const born=(mx-SWEEP[0])/SWEEP[1]+.004;if(t<born)return
  const up=t<HANG?0:boing(t,HANG+.003*j,.03,2,4.500),stamp=t<born+.012
  const [x,y]=open?place(mx,83):[mx,BASE-round(17*up)],ry=max(0,10.600*wake*(1-blink)),wide=10.600+(1-min(1,wake))*3
  if(wake>.05){disc(x+.5,y+.5,wide,CL,max(1.500,ry));disc(x+.5,y+.5,wide-3,SC,max(0,ry-3))}
  const big=!open&&(stamp||up>.3),r=big?6:4,w=big?5:3,flat=wake>.05?min(1,ry/10.600):open?min(1,open*1.400):1
  if(!open)cross(x,y,r+1,w+4,INK)
  cross(x,y,r,w,RED,flat)
 })
 if(!open)return
 body(()=>{
  if(!flat)for(const [,,l] of script)dots(l,3,GH)
  const tipY=67-LONG*rise*.865+9,up=[[121,113],[123,118],[round(123+(118-tipY)/12),round(tipY)]]
  const top=up[2],down=[[...top],[top[0]+2,120],[top[0]+6,113],[144,113]]
  const pieces=[...script,[.5,.545,cells(up.slice(0,2))],[.545,.56,cells(up.slice(1))],[.56,.575,cells(down.slice(0,2))],[.575,.6,cells(down.slice(1))]]
  let head=null
  const w1=on7?.7:FIRST(t),runs=on7?[SECOND(T),SECOND(T+BAR)]:[w1],shock=!on7&&t>=T7&&t<T7+.013||u7>=0&&u7<.022
  pieces.forEach(([a,b,l])=>{if(w1>=a)dots(l,3,shock?GL:G,0,w1>=b?l.length:max(1,floor(l.length*(w1-a)/(b-a))))})
  // Hot part of the trace: the last cells before the dot, on the first and on the second pass.
  // While it writes, the dot is the fat square of the title; later only the trace itself runs hot, nothing covers the name.
  for(const w of runs)if(w>=.236)pieces.forEach(([a,b,l])=>{const n=l.length*(w-a)/(b-a);if(n<0||w>b+.05)return
   dots(l,3,GL,floor(n-14),floor(n))
   if(w<b){dots(l,3,WH,floor(n-4),floor(n)+1);if(w===w1)head=l[min(l.length-1,floor(n))]}})
  if(head)B(head[0]-2,head[1]-2,5,5,WH)
  // ---- red paint
  let k=0
  paintjob.forEach((strokes,i)=>{
   const go=lin(t,beat(i+1),beat(i+1)+.045);k++
   if(!go)return
   strokes.forEach((st,j)=>{const p=lin(go*strokes.length,j,j+1);if(p)S(daub(st,k+j,p),SC,2)})
   strokes.forEach((st,j)=>{const p=lin(go*strokes.length,j,j+1);if(!p)return;const d=daub(st,k+j,p);F(d,RD);inside(d,()=>move(-1,-1,()=>F(d,t<beat(i+1)+.07?RL:RED)))})
  })
 })
 // ---- the hose is tied into a bow; it hangs, so it comes late
 const late=t<OPEN+.03?0:.5+.5*boing(t,OPEN+.03,.07,2,3.4)
 if(late>.05){
  const sway=(t>T7?exp(-(now-T7)*13)*sin((now-T7)*48):0)+(u7>0?exp(-u7*15)*sin(u7*50):0)+(on7?.35*sin((now-rest)*5.2):0),g=1.1*sway
  move(148,161+tick-round(3*max(0,jolt)),()=>{
   const bow=`M0 0C-7 ${-3-g} -14 ${-7.500+3*g} -20 ${-7+4*g}C-27 ${-6+5*g} -28 ${4+5*g} -24 ${8+4*g}C-20 ${11+3*g} -9 8 0 0C6 ${-5-g} 13 ${-12+3*g} 19 ${-11+4*g}C26 ${-9+5*g} 27 ${0+5*g} 24 ${4+4*g}C20 ${9+3*g} 9 7 0 0`
   const tail=`M-1 2L-7 ${12-2*g}M1 2L9 ${11-2*g}`
   S(tail,INK,10);S(bow,INK,10.600);F(bow,INK);S(tail,HB,4.500);S(bow,HB,5)
   disc(-6.500,12.500-2*g,7.300,INK);disc(-6.500,12.500-2*g,4.800,HD);disc(-6.500,12.500-2*g,2.600,HL)
   disc(9.500,11.500-3*g,6.200,INK);disc(9.500,11.500-3*g,3.600,HD);B(8,8-3*g,3,2,HL)
   let thump=0;for(let n=1;n<15;n++)thump+=(n%7?.14:.4)*(n<8?hit(now,beat(n),.014):on7&&after(n)>=0?hit(after(n),0,.03):0)
   move(.5,-1,()=>{F('M0 11L-10.500 .5V-4.500L-6 -9H-2L0 -7.500L2 -9H6L10.500 -4.500V.5Z',INK);F('M0 7.500L-7.500 0V-3L-4.500 -6H-2L0 -4L2 -6H4.500L7.500 -3V0Z',PK);B(-5.500,-4,2,3,PL)},1+thump,1+thump)
  },late,late)
 }
 // ---- the slap on the button
 for(const e of [now-T7,u7]){const k=lin(e,0,.045);if(k>0&&k<1)for(const [x,y,X,Y] of [[14,43,9,39],[13,50,7,50],[21,36,18,29]]){const p=new Path2D();p.moveTo(mix(x,X,k*.7),mix(y,Y,k*.7));p.lineTo(X,Y);S(p,INK,6.500);S(p,YE,2.600)}}
}
export const shader=`
const float dN=192.,dBase=113.5;
const vec3 dInk=vec3(.090,.071,.310),dGreen=vec3(.106,1.,.235),dHot=vec3(.957,1.,.965);
// One flat colour per cell. Eight texels on a ring vote; the diagonals are left out, so an
// edge that runs through the cell cannot win and leave a half tone.
float doctorVotes(vec4 c,mat4 a,mat4 b){
 vec4 k=vec4(.8,1.1,.9,1.),v=k*c;
 return dot(step(abs(k*a-dot(v,vec4(1.))),vec4(.012)),vec4(1.))+dot(step(abs(k*b-dot(v,vec4(1.))),vec4(.012)),vec4(1.));
}
vec4 doctorCell(sampler2D tex,vec2 uv){
 vec2 g=(floor(uv*dN)+.5)/dN*res,o=vec2(.125,.375)*res/dN;
 mat4 a=mat4(texelFetch(tex,ivec2(g+o),0),texelFetch(tex,ivec2(g+vec2(-o.x,o.y)),0),texelFetch(tex,ivec2(g+vec2(o.x,-o.y)),0),texelFetch(tex,ivec2(g-o),0));
 mat4 b=mat4(texelFetch(tex,ivec2(g+o.yx),0),texelFetch(tex,ivec2(g+vec2(-o.y,o.x)),0),texelFetch(tex,ivec2(g+vec2(o.y,-o.x)),0),texelFetch(tex,ivec2(g-o.yx),0));
 vec4 pick=a[0];float best=0.,n;
 n=doctorVotes(a[0],a,b);if(n>best){best=n;pick=a[0];}
 n=doctorVotes(a[1],a,b);if(n>best){best=n;pick=a[1];}
 n=doctorVotes(a[2],a,b);if(n>best){best=n;pick=a[2];}
 n=doctorVotes(a[3],a,b);if(n>best){best=n;pick=a[3];}
 n=doctorVotes(b[0],a,b);if(n>best){best=n;pick=b[0];}
 n=doctorVotes(b[1],a,b);if(n>best){best=n;pick=b[1];}
 n=doctorVotes(b[2],a,b);if(n>best){best=n;pick=b[2];}
 n=doctorVotes(b[3],a,b);if(n>best){best=n;pick=b[3];}
 return pick.a<.5?vec4(0.):vec4(pick.rgb/pick.a,1.);
}
vec4 doctorLayer(sampler2D tex,vec2 uv,float t){
 return doctorCell(tex,uv);
}
// Upper contour of the outgoing drawing over one column, read from a soft copy of it.
float doctorTop(float x){
 float u=(x+.5)/dN,l=log2(res/38.),was=0.;
 for(int i=0;i<15;i++){
  float y=6.+7.5*float(i),a=textureLod(prevMap,vec2(u,y/dN),l).a;
  if(a>.2)return y-7.5*(a-.2)/max(a-was,.01);
  was=a;
 }
 return dBase;
}
// Its last beat: the contour is let go behind the dot, falls through the line and settles.
float doctorTrace(float x,float front,float calm){
 float d=max(0.,front-x),top=doctorTop(x),up=top<dBase-2.?9.*exp(-d*.16):0.;
 return floor(dBase+(max(21.,top-up)-dBase)*exp(-d*.021)*cos(d*.036)*calm)+.5;
}
vec4 doctorCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=doctorLayer(liveMap,uv,t);
 vec2 c=floor(uv*dN)+.5;
 float front=floor(${SWEEP[0]}.+${SWEEP[1]}.*t)+.5,d=front-c.x,calm=1.-smoothstep(${(HANG-.03).toFixed(3)},${HANG.toFixed(3)},t);
 vec4 col=vec4(0.);
 if(d<0.){
  // Still to be read. The beat arrives a little before the dot and lifts what it meets.
  float near=1.-smoothstep(8.,22.,-d),kick=(9.*exp(-sq(d+3.)*.03)-4.*exp(-sq(d+19.)*.02))*smoothstep(0.,.12,k);
  vec2 g=vec2(c.x,c.y+floor(kick+.5))/dN;
  col=near*k>.004?textureLod(prevMap,g,1.):textureLod(prevMap,uv+vec2(0.,floor(kick+.5)/dN),0.);
 }else{
  float squeeze=exp(-d*.021)*cos(d*.036);
  if(d<43.&&squeeze>.04){
   float up=9.*exp(-d*.16);
   float y=dBase+(c.y-dBase)/squeeze+up*step(c.y,dBase);
   if(y>0.&&y<dN)col=textureLod(prevMap,vec2(c.x,y)/dN,1.5);
   col.rgb=mix(col.rgb,dGreen*dot(col.rgb,vec3(.4,.6,.3)),.9*smoothstep(8.,34.,d));
  }
  float a=doctorTrace(c.x,front,calm),b=doctorTrace(c.x-1.,front,calm);
  float lo=min(a,b),hi=max(a,b),off=max(lo-c.y,c.y-hi);
  if(c.y<lo)col=vec4(0.);
  float run=step(5.,c.x)*step(c.x,187.)*step(t,${HANG.toFixed(3)});
  if(off<4.&&run>.5)col=vec4(off<2.?mix(dGreen,dHot,step(d,14.)*.7):dInk,1.);
 }
 // The square dot of the monitor.
 float dot0=doctorTrace(front,front,calm);
 vec2 s=abs(c-vec2(front,dot0));
 float m=max(s.x,s.y);
 if(m<6.&&front<188.&&front>6.)col=vec4(m<4.?dHot:dInk,1.);
 return live+col*(1.-live.a);
}
`
// Strips of a picture, squeezed towards the line. Whole pixels, so that no seams show.
function strip(c,from,x,w,q){
 const W=c.canvas.width,u=W/192,a=round(x*u),b=round((x+w)*u),y=(BASE+.5)*u
 if(b>a&&abs(q)>.02){if(q>.999&&q<1.001)c.drawImage(from,a,0,b-a,W,a,0,b-a,W);else c.drawImage(from,a,0,b-a,W,a,y-y*q,b-a,W*q)}
}
function trace2d(c,line,dot){
 c.lineJoin='round'
 c.strokeStyle=INK;c.lineWidth=8;c.stroke(line);c.strokeStyle=G;c.lineWidth=3;c.stroke(line)
 if(dot){c.fillStyle=INK;c.fillRect(dot[0]-6,dot[1]-6,12,12);c.fillStyle=WH;c.fillRect(dot[0]-3.500,dot[1]-3.500,7,7)}
}
// Without WebGL: the same last beat in strips.
export function enter2d(c,prior,next,k){
 const u=c.canvas.width/192,t=k*overlap,front=SWEEP[0]+SWEEP[1]*t,swing=d=>exp(-d*.021)*cos(d*.036)
 for(let x=0;x<192;x+=2){const d=front-x-1;if(d<43)strip(c,prior,x,2,d<0?1:swing(d))}
 if(t<HANG&&front>6){
  const calm=1-ss(t,HANG-.03,HANG),top=x=>86*calm*ss(x,18,40)*(1-ss(x,150,172)),line=new Path2D()
  for(let x=5;x<=min(187,front);x+=2)line.lineTo(x,BASE+.5-top(x)*swing(front-x))
  c.setTransform(u,0,0,u,0,0);trace2d(c,line,front<188&&[front,BASE+.5-top(front)]);c.setTransform(1,0,0,1,0,0)
 }
 c.drawImage(next,0,0)
}
// The way back. One more beat runs through the monitor: behind the dot it drops into the line, and the studio
// gets up out of the same line, green at first, until the glow has cooled.
export const returnSpan=.44
export function returnToStudio(c,outgoing,studio,k){
 const u=c.canvas.width/192,front=-10+296*k
 for(let x=0;x<192;x+=2){
  const d=front-x-1
  if(d<22){strip(c,outgoing,x,2,d<0?1:cos(d/22*PI/2));continue}
  const e=d-22,q=e>66?1:1-exp(-e*.055)*cos(e*.105)*(1-ss(e,50,66))
  strip(c,studio,x,2,q)
  const glow=1-ss(e,14,60);if(glow>0){const a=round(x*u);c.globalCompositeOperation='source-atop';c.globalAlpha=glow;c.fillStyle=G;c.fillRect(a,0,round((x+2)*u)-a,c.canvas.height);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 }
 const beatAt=x=>{const g=[[78,0],[83,5],[91,-78],[97,9],[102,0]];if(x<=78||x>=102)return 0;let i=0;while(g[i+1][0]<x)i++;return mix(g[i][1],g[i+1][1],(x-g[i][0])/(g[i+1][0]-g[i][0]))}
 const a=max(4,front-58),b=min(188,front)
 if(b>a+1){
  const line=new Path2D()
  for(let x=a;x<=b;x+=.500)line.lineTo(x,BASE+.5+beatAt(x)*max(0,1-(front-x)/40))
  c.setTransform(u,0,0,u,0,0);trace2d(c,line,front<188&&[front,BASE+.5+beatAt(front)]);c.setTransform(1,0,0,1,0,0)
 }
}
