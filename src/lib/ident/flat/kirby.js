// A rabbit that has swallowed the name. One sheet of rubber is pulled over whatever is
// inside: first the outgoing logo, then the four letters of a street sign. It is too
// short to reach the ground, so the letters stick out below and become its feet.
// The ears are the spare skin: the more it has to cover, the shorter they get.
export const notes={
 idea:'一只橡皮兔子把上一枚标志整个裹住、抽紧，顶着那个可笑的形状蹦一下，咽下去缩成球。接着 S、O、R、A 从肚子里一个一个把皮顶出来，皮不够长，字脚露在外面，成了它的脚。耳朵是多余的皮，撑得越大就越短。',
 research:'开发访谈里谈到的是“不断变形、压扁又拉长”的幽默，以及吞下太大的东西却若无其事；场景是旧文明留下的城市。这里只取这套弹性和氛围，角色、配色、字形和画面都是另外设计的。',
 sources:['https://www.nintendo.com/sg/interview/arzg/03.html','https://www.nintendo.com/sg/interview/arzg/index.html','https://www.nintendolife.com/news/2022/07/kirby-and-the-forgotten-land-developer-shares-the-origins-of-mouthful-mode']
}
export const overlap=.41
export const legibleAt=.62
export const rest=.74
export const fit=.9
const {sin,cos,PI,abs,min,max,hypot,exp,atan2,floor}=Math,TAU=PI*2
// Codes for the shader: cream is raised, glint and petal are bleached, ink is darkened.
const coral='#ff8c98',cream='#ffe6cc',fold='#c63a5c',lining='#c2365a',glint='#ffd18b',petal='#fff58b',yolk='#ffc53a',ink='#6b1222'
const teal='#176673',far='#114c57',road='#124f59',grass='#59ad40',moss='#2f7f4d',enamel='#f3efe0',rust='#a89a80',chalk='#f3f1e4',W='#ffffff'
const mix=(a,b,k)=>a+(b-a)*k,ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a))),sm=(t,a,b)=>{const x=ramp(t,a,b);return x*x*(3-2*x)}
// Rubber: arrives, goes past, comes back.
const spring=(t,a,d)=>{const x=(t-a)/d;return x<=0?0:1-exp(-5*x)*(cos(7*x)+.5*sin(7*x))}

// Catmull-Rom through points of any size.
function spline(P,n=7){
 const out=[],m=P.length,get=i=>P[max(0,min(m-1,i))]
 for(let i=0;i<m-1;i++){
  const a=get(i-1),b=get(i),d=get(i+1),e=get(i+2)
  for(let j=0;j<n;j++){
   const u=j/n,v=u*u,w=v*u
   out.push(b.map((_,q)=>.5*(2*b[q]+(d[q]-a[q])*u+(2*a[q]-5*b[q]+4*d[q]-e[q])*v+(3*b[q]-a[q]-3*d[q]+e[q])*w)))
  }
 }
 out.push(P[m-1].slice())
 return out
}
function smooth(q,p=new Path2D()){
 const n=q.length
 p.moveTo((q[n-1][0]+q[0][0])/2,(q[n-1][1]+q[0][1])/2)
 for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
 p.closePath()
 return p
}
// Both sides of a centre line with a half-width at each point.
function sides(S,k=1){
 const n=S.length,one=[],two=[]
 for(let i=0;i<n;i++){
  const a=S[max(0,i-1)],b=S[min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,w=max(.2,S[i][2]*k)
  one.push([S[i][0]-dy/l*w,S[i][1]+dx/l*w]);two.unshift([S[i][0]+dy/l*w,S[i][1]-dx/l*w])
 }
 return [one,two]
}
// A tube with round ends.
function tube(S,k=1){
 const n=S.length,[one,two]=sides(S,k),dir=(a,b)=>atan2(b[1]-a[1],b[0]-a[0])
 const cap=(s,a)=>[1,2,3,4,5].map(j=>{const f=a+PI/2-j*PI/6,w=max(.2,s[2]*k);return[s[0]+cos(f)*w,s[1]+sin(f)*w]})
 return smooth([...one,...cap(S[n-1],dir(S[n-2],S[n-1])),...two,...cap(S[0],dir(S[0],S[1])+PI)])
}
// Resample an open line into n points of equal spacing.
function even(q,n){
 const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
 const out=[];let j=0
 for(let i=0;i<n;i++){const d=L[L.length-1]*i/n;while(j<L.length-2&&L[j+1]<d)j++
  const u=(d-L[j])/((L[j+1]-L[j])||1);out.push([mix(q[j][0],q[j+1][0],u),mix(q[j][1],q[j+1][1],u)])}
 return out
}

// The sign: four heavy letters round their own centre, 190 high.
const signs=(()=>{
 const [one,two]=sides(spline([[66,-36,22],[55,-59,22],[26,-72,21.5],[-10,-73,21.5],[-40,-61,24],[-49,-37,26],[-36,-15,25],[0,-1,25],[36,13,25],[50,37,26],[41,61,24],[11,73,21.5],[-24,72,21.5],[-55,59,22],[-68,35,22]],6))
 const S=new Path2D();[...one,...two].forEach((q,i)=>i?S.lineTo(...q):S.moveTo(...q));S.closePath()
 const O=new Path2D('M0 -98C58 -98 84 -60 84 0C84 60 58 98 0 98C-58 98 -84 60 -84 0C-84 -60 -58 -98 0 -98ZM0 -50C-23 -50 -32 -28 -32 0C-32 28 -23 50 0 50C23 50 32 28 32 0C32 -28 23 -50 0 -50Z')
 const R=new Path2D('M-74 95V-95H12C57 -95 75 -71 75 -37C75 -9 62 8 42 17L82 95H22L-10 28H-20V95ZM-20 -53V-10H2C17 -10 22 -19 22 -32C22 -45 16 -53 2 -53Z')
 const A=new Path2D('M-88 95L-31 -95H33L90 95H32L21 58H-19L-30 95ZM-13 24H16Q6 -18 2 -30Q-4 -16 -13 24Z')
 return [S,O,R,A]
})()
// Where each letter stands (centre, tilt, width, height) and when it pushes through.
const seats=[[134,512,-.05,.98,1.12],[303,509,.035,.96,1.12],[478,514,-.03,1,1.11],[650,511,.04,1,1.12]]
const punch=[.448,.479,.510,.541]

// The skin at rest: right and left half from the crown down to the middle of the lip.
const HALF=36
const right=even(spline([[400,198],[472,206],[544,230],[605,268],[651,314],[683,360],[710,402],[732,450],[748,502],[759,550],[758,578],[738,591],[664,585],[566,591],[484,583],[400,589]],8),HALF)
const left=even(spline([[400,198],[328,206],[256,230],[193,268],[145,314],[109,358],[74,396],[50,442],[39,494],[37,546],[43,577],[70,592],[138,587],[226,595],[310,587],[400,589]],8),HALF)
const round=[...right,[400,589],...left.slice(1).reverse()]
const slab='M88 632L150 624L236 629L330 623L402 628L490 622L574 629L650 623L714 632L730 654L748 694L738 720L690 726L640 720L566 728L487 721L400 729L311 722L236 729L160 722L104 727L58 716L52 690L74 658Z'
const paintword=['M34 0H10L0 10V20L10 29H22V34L0 33V46H26L36 37V26L27 18H14V13H34Z','M0 0H38V13H26V46H12V13H0Z','M0 0H14V33H23V0H37V37L28 46H9L0 37Z','M0 0H26L38 12V34L26 46H0ZM14 13V33H21L24 30V16L21 13Z','M0 0H14V46H0Z','M10 0H28L38 10V36L28 46H10L0 36V10ZM14 13V33H24V13Z']
const step6=[0,54,110,166,222,254]
// Ruins: broken tops, floor slabs sticking out of the torn side.
const blocks=[
 ['M58 530V246L72 238V218L104 212L108 226H128V240H116V258H128V272H116V530Z',0],
 ['M136 530V140L152 134L158 104L200 98V116H226V130H212V150H226V164H212V186H226V200H212V530Z',1],
 ['M588 530V178H574V164H588V144H574V130H588V110L628 104L636 128L648 132V530Z',1],
 ['M664 530V200L696 190V172L712 170V192L752 204V530Z',0]]
const ivy=['M58 248Q64 276 70 250Q77 292 84 246Q91 270 100 238L104 212L72 218V238Z','M136 142Q142 180 149 150Q156 200 164 144Q171 178 180 138L200 98L158 104L152 134Z','M588 126Q594 158 600 130Q607 176 614 128Q620 152 628 120L628 104L588 110Z','M664 202Q670 234 677 204Q684 254 692 200Q699 228 708 196L696 190Z']
const crowns=[[[62,206,13],[80,198,16]],[],[],[[690,166,17],[712,158,21],[733,170,16]]]
// Grass in the cracks: x, y, height, lean of every blade.
const blades=[]
for(const [x,y,n,h] of [[78,642,9,46],[218,632,6,26],[393,633,5,22],[566,633,6,26],[722,642,9,48],[58,720,6,24],[742,720,6,24]])
 for(let j=0;j<n;j++){const m=j-(n-1)/2;blades.push([x+m*7.6,y+abs(m)*1.2,h*(1-.15*abs(m))*(j%2?.76:1),m*.2,j%2])}

// The hop while something far too big is still inside. The shader has the same lines.
function hop(t){
 const squat=sm(t,.165,.195)-sm(t,.200,.222),air=sin(PI*ramp(t,.205,.272)),land=sm(t,.262,.280)-sm(t,.286,.320),w=max(0,t-.28),wob=sin(w*92)*exp(-w*30)
 return [1+.085*squat-.055*air+.115*land+.035*wob,1-.13*squat+.085*air-.165*land-.05*wob,-58*air]
}
const gulp=t=>sm(t,.322,.404)
const midY=t=>mix(352,474,sm(t,.30,.40))
// Where a point of the outgoing logo is now.
function ride(x,y,t){
 const [sx,sy,dy]=hop(t),z=1-.1*sm(t,.05,.15),f=1-gulp(t),m=midY(t)
 const X=400+(x-400)*sx*z,Y=650+(y-650)*sy*z+dy
 return [400+(X-400)*f,m+(Y-m)*f]
}

const known=new Map(),path=q=>{if(typeof q!=='string')return q;let p=known.get(q);if(!p)known.set(q,p=new Path2D(q));return p}

export function paint({c,at,cut,clip,fade},t,now=t){
 const unit=c.canvas.width/800
 c.setTransform(unit,0,0,unit,0,0)
 c.lineJoin='round'
 // It brings its own ground, so the colours are the same by day and by night.
 const fill=(q,col)=>{c.fillStyle=col;c.fill(path(q),'evenodd')}
 const stroke=(q,col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke(path(q))}
 const oval=(x,y,rx,ry,col,a=0)=>{if(rx<=0||ry<=0)return;const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);fill(p,col)}
 const seg=(x,y,X,Y,col,w)=>{const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,col,w)}
 const gap=(p,w)=>cut(()=>stroke(p,W,w))
 const e=punch.map(a=>spring(t,a,.082)),reachOf=k=>k>1?1+(k-1)*.45:k
 const out=min(1,(e[0]+e[1]+e[2]+e[3])/4),live=sm(t,.60,.66),bye=sm(t,.79,.87)-sm(t,.93,1)

 // ---- acting while it rests ----------------------------------------------
 // The skin slowly rides up, it notices, tugs it down again, and the air that was
 // in there blows through the grass.
 // This goes on for ever, once every five seconds, with quiet breathing in between.
 const q=now<.79?0:((now-.79)/1.95)%1,pull=(q-.40)*1.95
 const ridden=sm(q,.03,.36)*(1-sm(q,.40,.412)),tug=pull>0?sin(pull*74)*exp(-pull*24)*(1-sm(q,.8,.95)):0
 const breath=live*(sin((now-.6)*8.6)*(1-.7*ridden)+1.6*bye)
 const gust=pull>.016?sin((pull-.016)*40)*exp(-(pull-.016)*9)*(1-sm(q,.8,.95)):0
 const thud=punch.reduce((v,a)=>v+(t>a+.03?exp(-(t-a-.03)*34)*sin((t-a-.03)*80):0),0)

 // ---- the city that was here before ---------------------------------------
 blocks.forEach(([b,near],i)=>{
  const up=spring(t,[.50,.475,.49,.52][i],.10)
  if(up<=0)return
  at(0,530,0,()=>{
   c.translate(0,-530)
   fill(b,near?teal:far)
   clip(path(b),()=>cut(()=>{const [x,y,n]=[[70,284,2],[150,190,3],[600,186,2],[678,232,3]][i]
    for(let r=0;r<6;r++)if((r+i)%3)fill(`M${x} ${y+r*30}h${n*17-6}v9h-${n*17-6}Z`,W)}))
   fade(.55,()=>clip(path(b),()=>fill(['M112 200H140V540H112Z','M200 80H240V540H200Z','M634 90H660V540H634Z','M738 160H770V540H738Z'][i],near?'#1f8795':'#1b6370')))
   fill(ivy[i],moss)
   const leaf=sm(t,.54,.62)
   crowns[i].forEach(([x,y,r])=>oval(x+3*gust,y,r*leaf,r*.9*leaf,moss))
  },1,up)
 })

 // ---- the road unrolls under each letter as it lands ----------------------
 const reach=mix(20,790,sm(t,.462,.590))
 if(t>.462){
  const edge=new Path2D()
  ;[[0,590],[reach,590],[reach-14,628],[reach+10,652],[reach-9,684],[reach+7,712],[reach-8,760],[0,760]].forEach((q,i)=>i?edge.lineTo(...q):edge.moveTo(...q))
  edge.closePath()
  clip(edge,()=>fill(slab,road))
  const roll=(x,fn)=>{const k=sm(t,.470+x*.000155,.500+x*.000155);if(k>0){const q=new Path2D();q.rect(x-60,650,190,50*k);clip(q,fn)}}
  roll(160,()=>fill('M112 673L206 671L208 684L108 686Z',chalk))
  paintword.forEach((p,i)=>roll(252+step6[i],()=>at(252+step6[i],656,0,()=>fill(p,chalk))))
  roll(620,()=>fill('M594 671L688 673L692 686L592 684Z',chalk))
 }

 // ---- outline of the body: a ball that the letters push into shape --------
 const [,fy]=ride(400,318,t)
 const swallow=sm(t,.31,.405),shiver=(sm(t,.405,.42)-sm(t,.44,.455))*sin(t*190)*2
 const cy=mix(fy+14,474,swallow)-10*sin(PI*sm(t,.405,.46)),r=mix(60*spring(t,.004,.034),128,swallow)*(1+.05*sin(PI*ramp(t,.41,.452)))
 const local=x=>{const X=[134,303,478,650];let i=0;while(i<2&&x>X[i+1])i++;const u=max(0,min(1,(x-X[i])/(X[i+1]-X[i])));return mix(e[i],e[i+1],u*u*(3-2*u))}
 const n=round.length,squash=1-.045*tug-.02*thud+.013*breath
 const body=round.map(([x,y],j)=>{
  const a=-PI/2+TAU*j/n,k=local(x)
  const X=400+r*cos(a)*(1+.02*shiver)+shiver,Y=cy+r*sin(a)
  // Riding up: the lip rises, the crown gains a little.
  const lip=sm(y,470,590),hem=(-30*ridden+13*tug)*lip-7*ridden*(1-lip)
  const px=400+(x-400)*(1+.022*tug+.006*breath-.012*ridden),py=589+(y-589)*squash+hem
  return [mix(X,px,reachOf(k)),mix(Y,py,k)]
 })
 const hide=smooth(body)
 // A point of the outline, by index, and the same moved inwards.
 const from=j=>{const a=floor(j),u=j-a,p=body[(a+n)%n],q=body[(a+1+n)%n];return[mix(p[0],q[0],u),mix(p[1],q[1],u)]}
 const inward=(j,d)=>{const [x,y]=from(j),m=mix(cy,430,out),l=hypot(x-400,y-m)||1;return[x-(x-400)/l*d,y-(y-m)/l*d]}

 // ---- the sign, standing on the road --------------------------------------
 const put=(i,fn)=>{
  const [x,y,rot,w,h]=seats[i],k=e[i]
  if(k<=.02)return
  const z=(.22+.78*k)*(1+.012*live*sin((now-.6)*8.6-i*.9)),dir=[-1,.5,-.5,1][i]
  at(mix(400,x,reachOf(k))+shiver,mix(cy+6,618+(y-618)*squash,k)-2.5*tug,rot+dir*.5*(1-k),()=>{c.transform(w*z,0,-.08*z,h*z*squash,0,0);fn(signs[i])})
 }
 if(out>.05){
  signs.forEach((_,i)=>e[i]>.6&&put(i,p=>gap(p,20)))
  signs.forEach((_,i)=>put(i,p=>{at(-7,6,0,()=>{stroke(p,rust,5);fill(p,rust)});stroke(p,enamel,5);fill(p,enamel)}))
 }

 // ---- ears: whatever skin is left over ------------------------------------
 const spare=mix(.72,.34,sm(t,.045,.14))+.20*swallow-.045*(e[0]+e[1]+e[2]+e[3])+.66*spring(t,.578,.095)+.05*ridden-.10*tug
 const fall=max(-1,min(1,(ride(400,318,t+.008)[1]-ride(400,318,t-.008)[1])*.022))*(1-swallow)
 const grow=sm(t,.50,.62),sway=.085*live*sin((now-.6)*8.6-1.1)-.12*bye,root=mix(6,3.4,out)
 const ear=(j,a0,a1,L,kink)=>{
  const S=[],m=26,d=L*max(.05,spare)/m,wide=mix(24,35,grow)*(.55+.45*min(1.1,spare))*min(1,r/40)
  let [X,Y]=inward(j,mix(10,16,grow))
  for(let i=0;i<=m;i++){
   const v=i/m,a=mix(a0,a1,v)+kink*v*sin(PI*v*1.15)
   S.push([X,Y,wide*(.60+.5*(1-v)**8+.40*sin(PI*min(1,v*.80+.02))**1.5)*(v>.9?1-.10*((v-.9)/.1)**2:1)])
   X+=cos(a)*d;Y+=sin(a)*d
  }
  return S
 }
 const inner=S=>S.slice(6).map(([x,y,w],i,a)=>[x,y,w*.56*sin(PI*min(1,.04+.74*(i+1)/a.length))**.8])
 const flat=(sm(t,.05,.14)-sm(t,.33,.40))*.75
 const whip=.30*tug+.05*thud
 // Going up they trail down, coming down they fly up.
 const eL=ear(-root,mix(-2.02,-1.98,grow)-flat*.5,mix(-1.9,-1.66,grow)-flat+fall-sway-whip,mix(190,163,grow),mix(0,-.3,grow)-sway-whip)
 const eR=ear(root,mix(-1.12,-1.16,grow)+flat*.5,mix(-1.24,-.42,grow)+flat-fall+sway*.8+whip,mix(190,204,grow),mix(0,1.02,grow)+sway+whip)
 if(r>1){
  for(const q of [eL,eR])gap(tube(q),18)
  cut(()=>{c.beginPath();c.rect(0,0,800,mix(800,572-30*ridden,sm(out,.7,.95)));c.clip();stroke(hide,W,18)})
  // The shadow the lip throws on the letters.
  if(out>.05)signs.forEach((_,i)=>put(i,p=>clip(p,()=>{c.setTransform(unit,0,0,unit,0,0);at(-2,8,0,()=>fill(hide,rust))})))
  for(const q of [eL,eR])fill(tube(q),coral)
  // The broad volume is painted, so it stays smooth and travels with the body.
  fill(hide,coral)
  clip(hide,()=>{
   const lit=c.createRadialGradient(mix(430,520,out),mix(cy-50,300,out),10,mix(415,470,out),mix(cy,390,out),mix(r*1.5+40,420,out))
   lit.addColorStop(0,'#ffa49f');lit.addColorStop(.34,'#ff959b');lit.addColorStop(.66,'#ff8495');lit.addColorStop(1,'#ec6080')
   c.fillStyle=lit;c.fillRect(0,0,800,800)
  })
  for(const q of [eL,eR])fill(tube(inner(q)),lining)
  if(out>.02)clip(hide,()=>{
   signs.forEach((_,i)=>put(i,p=>fade(.4,()=>stroke(p,fold,13))))
   signs.forEach((_,i)=>put(i,p=>{stroke(p,cream,4);fill(p,cream)}))
  })
  // Where the light sits on something blown up tight.
  const shine=[];for(let j=11;j<=18;j++){const u=(j-11)/7;shine.push([...inward(j,mix(17,25,out)),mix(4,8,out)*min(1,r/70)*sin(PI*(.06+.9*u))+.4])}
  const show=max(1-sm(t,.05,.10),sm(t,.36,.42))
  fade(show,()=>{fill(tube(shine),glint);const [x,y]=inward(9,mix(16,23,out));oval(x,y,mix(4,6.4,out),mix(2.6,3.6,out),glint,.45)})
 }

 // ---- face -----------------------------------------------------------------
 const look=3.5*sm(q,.27,.33)*(1-sm(q,.44,.50)),squeeze=(sm(t,.13,.15)-sm(t,.285,.315))*.18+(sm(t,.41,.425)-sm(t,.452,.475))*.28+max(0,tug)*.5+.75*(sm(q,.70,.712)-sm(q,.724,.74)+sm(q,.755,.767)-sm(q,.779,.795))
 const faceY=mix(mix(fy,cy-22,swallow),310+(1-squash)*230,out)-6*ridden+look*2.2
 const big=min(1,r/52)*mix(mix(.80,.94,swallow),1,out)
 if(r>4)at(400+shiver,faceY,-.03,()=>{
  for(const d of [-1,1])oval(d*84,33,23,13.5,'#ff6c88',d*.1)
  for(const [x,y,q] of [[-40,0,-.1],[40,0,.12]])at(x,y,q,()=>{
   // Sewn on tightly: the skin is drawn in all round the button.
   fade(.5,()=>oval(-1.5,2,34,35,fold))
   oval(0,0,28,29,ink)
   seg(-10.8,-11.2,10.8,11.2,glint,8);seg(10.8,-11.2,-10.8,11.2,glint,8)
  },1+.12*squeeze,1-squeeze)
 },big)
 // The bow is a stem of grass tied round the spare skin of one ear, flower and all.
 const knot=eL[5]
 if(r>4)at(knot[0],knot[1],-.30-.10*sway-.5*whip,()=>{
  for(const d of [-1,1])at(0,0,d*(.10*gust+.12*thud),()=>{
   const loop='M4 0C10 -30 42 -46 64 -34C84 -22 58 8 4 0Z',tail='M2 2C14 12 26 20 30 42L19 40C14 24 6 16 -4 10Z'
   gap(loop,24);gap(tail,10);fill(tail,moss);stroke(loop,grass,11)
  },d,1)
  cut(()=>oval(0,0,24,24,W))
  for(let j=0;j<9;j++)at(0,0,j/9*TAU+.3*gust,()=>oval(0,-14.5,5.8,9.6,petal))
  oval(0,0,8.4,8.4,yolk)
 },min(1,r/52)*mix(.55,1,spring(t,.545,.09)))

 // ---- what grows back -------------------------------------------------------
 const breeze=.05*live*sin(now*7)
 const daisy=(x,y,h,a,k,when)=>{
  const g=spring(t,when,.09),dir=x<400?-1:1
  if(g>0)at(x,y,a+breeze+dir*.55*gust,()=>{
   stroke(`M0 0Q${-h*.10} ${-h*.5} 0 ${-h}`,moss,4)
   at(0,-h,-a*.6+dir*.5*gust,()=>{for(let j=0;j<8;j++)at(0,0,j/8*TAU,()=>oval(0,-11.5,5.4,8,petal));oval(0,0,6.6,6.6,yolk)},k)
  },g)
 }
 daisy(754,646,48,.16,1,.585);daisy(46,648,40,-.2,.82,.565)
 for(const [x,y,h,a,k] of blades){
  const g=spring(t,.515+x*.000085,.075)
  if(g>0)at(x,y,a+breeze*(1+.4*sin(x))+(x<400?-1:1)*.42*gust*sm(y,760,600),()=>fill(`M-4.6 0Q-3.6 ${-h*.55} ${a*16} ${-h}Q3.8 ${-h*.5} 4.6 0Z`,k?moss:grass),1,g)
 }
}
export const shader=`
float kirbySkin(vec4 c){return sat((1.2416*c.r-.7018*c.g+.6316*c.b-.1153*c.a)*2.3);}
// Painted light stays below the threshold, only cream counts as raised.
float kirbyRise(vec4 c){return sat((5.8*c.b+.137*c.r-1.137*c.a-2.65)*1.01);}
float kirbyGulp(float t){return smoothstep(.322,.404,t);}
vec3 kirbyHop(float t){
 float squat=smoothstep(.165,.195,t)-smoothstep(.200,.222,t),air=sin(3.14159265*sat((t-.205)/.067)),land=smoothstep(.262,.280,t)-smoothstep(.286,.320,t),w=max(0.,t-.28),wob=sin(w*92.)*exp(-w*30.);
 return vec3(1.+.085*squat-.055*air+.115*land+.035*wob,1.-.13*squat+.085*air-.165*land-.05*wob,-58.*air);
}
// Which point of the outgoing logo is under this point of the screen (units of 800).
vec2 kirbyBack(vec2 q,float t){
 float f=max(.04,1.-kirbyGulp(t)),m=mix(352.,474.,smoothstep(.30,.40,t));
 q=vec2(400.,m)+(q-vec2(400.,m))/f;
 vec3 h=kirbyHop(t);
 return vec2(400.,650.)+(q-vec2(400.,650.+h.z))/(h.xy*(1.-.1*smoothstep(.05,.15,t)));
}
// The edge of the skin runs outwards from the small rabbit in the middle.
float kirbyFront(vec2 q,float t){
 vec2 v=q-vec2(400.,326.);
 float a=atan(v.y,v.x),r=720.*pow(sat((t-.034)/.104),1.35);
 return r*(1.+.055*sin(a*5.+1.)+.035*sin(a*8.-t*20.))-length(v);
}
// Outside the outgoing picture there is nothing. Shrunk to a crumb it is read from a very blurred copy,
// whose border would otherwise be drawn out into large pink squares.
float kirbyWithin(vec2 b){vec2 e=min(b,1.-b);return smoothstep(-.05,.01,min(e.x,e.y));}
// Height of the outgoing logo under the skin: its shape, and its own light and dark.
float kirbyInside(vec4 o){return sat((o.a*.45+dot(o.rgb,vec3(.20,.29,.10)))*1.25-.12);}
vec3 kirbySlope(vec2 uv,float r,float lod,float body,float t,float grip){
 vec3 g=vec3(0.);
 float zoom=grip>0.?log2(1./max(.04,1.-kirbyGulp(t))):0.;
 for(int i=0;i<18;i++){
  float q=sqrt((float(i)+.5)/18.),a=float(i)*2.39996;
  vec2 d=vec2(cos(a),sin(a))*q,w=uv+d*r/800.;
  vec4 c=textureLod(liveMap,w,lod);
  float skin=kirbySkin(c),rise=kirbyRise(c);
  if(grip>0.){
   vec2 b=kirbyBack(w*800.,t)/800.;
   float on=smoothstep(-6.,14.,kirbyFront(w*800.,t));
   on*=kirbyWithin(b);
   vec4 o=textureLod(prevMap,b,lod+zoom);
   skin=max(skin,on*smoothstep(.06,.34,textureLod(prevMap,b,4.6+zoom).a));
   rise=max(rise,on*grip*kirbyInside(o));
  }
  g+=vec3(d*(skin*body+rise*.62),rise);
 }
 return vec3(g.xy*4./18.,g.z/18.);
}
// Everything made of rubber, with the outgoing logo inside it while grip is above zero.
vec4 kirbyBody(vec2 uv,float t,float grip){
 vec4 a=textureLod(liveMap,uv,0.);
 float hull=0.;
 if(grip>0.){
  float zoom=log2(1./max(.04,1.-kirbyGulp(t)));
  for(int i=0;i<14;i++){
   float q=sqrt((float(i)+.5)/14.),f=float(i)*2.39996;
   vec2 b=kirbyBack(uv*800.+vec2(cos(f),sin(f))*q*30.,t)/800.;
   hull+=textureLod(prevMap,b,3.+zoom).a*kirbyWithin(b);
  }
  float tight=mix(.10,.21,smoothstep(.125,.150,t))+.05*(smoothstep(.14,.155,t)-smoothstep(.155,.18,t));
  hull=smoothstep(tight-.022,tight+.022,hull/14.)*smoothstep(-1.4,1.4,kirbyFront(uv*800.,t))*step(.001,1.-kirbyGulp(t));
 }
 float all=a.a+(1.-a.a)*hull;
 if(all<.002)return vec4(0.);
 vec3 raw=a.a>.002?a.rgb/a.a:vec3(1.,.55,.60);
 float gb=raw.g-raw.b,red=smoothstep(.6,.8,raw.r);
 float white=red*smoothstep(.19,.25,gb)*(1.-smoothstep(.47,.54,gb)),petal=red*smoothstep(.32,.37,gb)*white;
 float skin=red*smoothstep(.08,.2,raw.r-raw.b)*(1.-smoothstep(.19,.25,gb));
 float button=(1.-red)*smoothstep(.12,.26,raw.r-raw.g);
 vec3 c=mix(raw,mix(vec3(1.,.985,.95),light?vec3(.66,.80,.90):vec3(.95,.98,1.),petal),white);
 c=mix(c,vec3(.17,.055,.11),button);
 vec3 under=vec3(0.);
 if(skin>.01||hull>.002){
  // blur in units of the drawing, so the light looks the same at every size
  float lod=log2(float(textureSize(liveMap,0).x)/800.);
  vec3 fine=kirbySlope(uv,7.,max(1.2,lod+1.75),.5,t,grip),mid=kirbySlope(uv,17.,lod+3.1,.7,t,grip),wide=kirbySlope(uv,56.,lod+4.75,.9,t,grip);
  float thin=smoothstep(.34,.62,fine.z),pit=(1.-thin)*smoothstep(.04,.26,mid.z);
  vec2 g=-(fine.xy*.9+mid.xy*.85+wide.xy*mix(.8,.22,thin));
  float h=dot(normalize(vec3(g,.80)),normalize(vec3(.46,-.80,.55)));
  float low=smoothstep(420.,606.,uv.y*800.);
  // Stretched thin the rubber turns pale, gathered it turns dark. Three clean tones.
  for(int j=0;j<2;j++){
   vec3 paint=j==0?raw:vec3(1.,.55,.60);
   float lined=1.-smoothstep(.30,.40,paint.g);
   vec3 tone=mix(paint,vec3(1.,.55,.60),smoothstep(.66,.8,paint.g));
   vec3 base=mix(tone,mix(vec3(1.,.93,.88),vec3(1.,.78,.76),low),thin);
   vec3 deep=mix(vec3(.80,.22,.40),vec3(1.,.62,.64),thin);
   vec3 high=mix(vec3(1.,.76,.76),vec3(1.,.985,.96),thin);
   base=mix(base,vec3(.84,.25,.42),pit*.9);
   base=mix(base,vec3(.88,.28,.45),lined);deep=mix(deep,vec3(.68,.14,.33),lined);high=mix(high,vec3(.96,.42,.55),lined);
   vec3 k=mix(deep,base,smoothstep(.06,.34,h));
   k=mix(k,high,smoothstep(.78,.93,h)*(1.-pit));
   if(j==0)c=mix(c,k,skin);else under=k;
  }
 }
 return vec4(c*a.a+under*hull*(1.-a.a),all);
}
vec4 kirbyLayer(sampler2D tex,vec2 uv,float t){return kirbyBody(uv,t,0.);}
vec4 kirbyCut(vec2 uv,float t,vec2 p,float k){
 // Slack at first, then all the air is sucked out from under the skin.
 float grip=(.45+.75*smoothstep(.12,.15,t)-.15*smoothstep(.155,.19,t))*(1.-smoothstep(.355,.402,t));
 vec4 body=kirbyBody(uv,t,max(grip,0.));
 vec2 b=kirbyBack(uv*800.,t)/800.;vec4 old=textureLod(prevMap,b,0.)*kirbyWithin(b);
 return body+(1.-body.a)*old*(1.-smoothstep(-1.4,1.4,kirbyFront(uv*800.,t)));
}
`
export function enter2d(c,from,to,k){
 const w=c.canvas.width,t=k*overlap,q=ride(0,0,t),z=ride(800,800,t)
 if(k<.96)c.drawImage(from,q[0]/800*w,q[1]/800*w,(z[0]-q[0])/800*w,(z[1]-q[1])/800*w)
 // The skin takes over from the middle outwards.
 c.save();c.globalCompositeOperation='source-atop'
 c.beginPath();c.arc(w*.5,w*.41,max(.1,ramp(t,.034,.138)*w*.95),0,TAU);c.clip()
 c.globalAlpha=.82;c.fillStyle=coral;c.fillRect(0,0,w,w)
 c.restore()
 c.drawImage(to,0,0)
}
