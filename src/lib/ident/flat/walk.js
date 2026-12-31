// The long ears are the legs: they carry the old logo off, and every step leaves a disc.
export const notes={
 idea:'兔子的长耳朵就是腿。两只耳朵从上一个标志头顶竖起来，弯下去踩住地面，把旧标志拎起来走，每踩一步留下一个圆：蓝、红、黄。走到最后一步，脑袋从两耳之间鼓出来，把旧标志压扁、系成领结；字母从远处排队走进来，最后一个 o 迟到，滚着赶上；兔子单耳站稳，用另一只耳朵挥手告别。',
 research:'官方标题实测：以大写字高为 1，竖笔约 0.2，衬线厚约 0.125，两行间距约 1.07；三个圆的直径约 1.8（红）、1.3（黄）、1.6（蓝），黄在最后，边缘是剪出来的短直段，竖笔里有几道细长的磨损。预告片里大家成队走远、越来越小，有人喊“等等我”，结尾一起挥手说再见，然后才出标题。官方资料写明说话声会随距离变弱，说不了话时靠伸手、指和挥手。所以只取三样：踩出来的圆、当四肢用的耳朵、排队走来和迟到的同伴。字形是自己画的，没有描原标题，也没有画原作角色。',
 sources:['https://bigwalk.game/presskit/','https://kotaku.com/the-creators-of-big-walk-break-down-the-goty-contenders-development-puzzles-and-stunning-ending-2000725133','https://www.nintendolife.com/reviews/nintendo-switch-2/big-walk']
}
export const overlap=.4
export const legibleAt=.61
export const fit=.94
const RED='#bb3102',YELLOW='#f5cc47',BLUE='#4b74b4',WHITE='#ffffff',PALE='#fff8ea',INK='#201d1d'
const {sin,cos,PI,abs,min,max,hypot,atan2}=Math
const pick=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}

// ---- outlines ---------------------------------------------------------------
// Drawn on a grid with cap height 100, baseline 0. Stems widen into their slabs.
const GLYPH={
 S:'M50 -101L60 -102C59 -90 60 -78 62 -66L49 -64C47 -77 42 -87 32 -87C25 -87 21 -83 21 -77C21 -68 30 -65 40 -60C57 -52 67 -43 67 -27C67 -9 53 2 34 2C26 2 19 -1 13 -6L10 1L0 2C1 -10 0 -24 -2 -37L11 -38C14 -23 22 -11 33 -11C41 -11 45 -15 45 -22C45 -31 36 -35 26 -40C9 -48 0 -56 0 -73C0 -91 14 -103 31 -103C39 -103 45 -100 49 -96Z',
 o:'M32 -69C50 -69 63 -55 63 -33C63 -12 50 2 32 2C13 2 0 -12 0 -34C0 -55 14 -69 32 -69ZM30 -56C38 -56 42 -46 42 -32C42 -18 39 -11 33 -11C25 -11 21 -21 21 -34C21 -48 23 -56 30 -56Z',
 r:'M-3 -67C7 -65 17 -67 27 -70L28 -56C31 -64 38 -70 46 -70C54 -70 58 -64 58 -57C58 -49 53 -43 46 -43C41 -43 38 -46 35 -49C31 -47 29 -41 28 -33C27 -26 28 -19 30 -14C34 -13 37 -13 40 -13L40 1C27 -1 13 0 -3 1L-2 -12C2 -12 5 -13 8 -15C10 -26 10 -40 8 -52C5 -54 0 -54 -4 -53Z',
 a:'M2 -47C3 -61 15 -70 32 -70C48 -70 57 -61 57 -45C56 -36 56 -26 57 -17C58 -12 62 -12 68 -13L69 -1C62 3 56 3 51 3C44 3 39 -1 37 -6C32 0 25 3 18 3C6 3 -2 -5 -2 -16C-2 -31 11 -40 36 -43L36 -47C36 -54 33 -57 28 -57C24 -57 22 -54 22 -50C21 -44 17 -39 11 -39C5 -39 2 -43 2 -47ZM37 -32C25 -30 18 -25 18 -18C18 -12 21 -10 25 -10C31 -10 37 -15 37 -21Z',
 t:'M11 -67C12 -73 12 -78 10 -83L28 -96C28 -86 28 -76 29 -67C34 -67 39 -67 44 -69L45 -54C39 -54 34 -54 29 -54C28 -42 28 -30 29 -20C29 -13 32 -11 36 -11C40 -11 43 -13 46 -16L50 -5C44 1 37 4 29 4C16 4 9 -4 10 -17C11 -30 11 -43 10 -54C6 -54 2 -54 -3 -53L-3 -67C2 -66 7 -66 11 -67Z',
 u:'M-3 -67C8 -66 17 -67 28 -69C26 -52 26 -37 27 -23C27 -14 30 -11 34 -11C38 -11 41 -15 41 -22C42 -33 42 -43 41 -52C38 -54 35 -54 31 -53L31 -67C41 -66 50 -67 61 -69C59 -50 59 -32 60 -14C64 -12 67 -12 71 -13L71 1C62 -1 53 0 43 2L42 -8C38 -1 32 4 25 4C13 4 7 -5 8 -19C9 -30 9 -42 8 -52C4 -54 0 -54 -3 -53Z',
 d:'M27 -101C38 -99 49 -100 60 -103C59 -72 58 -42 60 -14C64 -12 67 -12 71 -13L71 1C62 -1 53 0 43 2L42 -8C38 -1 32 3 25 3C9 3 0 -12 0 -33C0 -55 10 -70 26 -70C33 -70 38 -67 41 -61C42 -69 42 -77 41 -85C37 -87 32 -87 27 -86ZM41 -45C38 -53 35 -57 31 -57C23 -57 20 -47 20 -33C20 -19 23 -11 30 -11C35 -11 38 -14 41 -20Z',
 i:'M-1 -67C8 -65 18 -67 29 -70C27 -50 27 -32 29 -14C32 -13 35 -12 39 -13L39 1C26 -1 13 0 -1 1L-1 -12C3 -12 6 -13 9 -15C11 -28 11 -40 9 -52C6 -54 2 -54 -1 -53Z',
 dot:'M19 -100C27 -101 34 -95 34 -87C34 -80 27 -75 19 -75C10 -75 4 -80 4 -88C4 -95 10 -99 19 -100Z'
}
// Worn spots of the wood block: x, y (top), length, width, lean.
const WEAR={ // per letter of the two lines
 2:[[12,-45,29,1.9,.015],[15.2,-27,11,1.1,.02]],4:[[6.5,-86,20,1.7,-.03]],5:[[13.5,-40,24,1.9,.02],[16.6,-27,9,1.1,.04]],
 7:[[56,-77,31,1.9,-.01],[53.2,-58,14,1.1,0]],8:[[25.4,-55,23,2,-.02],[22.8,-40,9,1.1,0]]
}
function trace(d){
 const all=[];let now,x=0,y=0
 for(const [,k,a] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)){
  const n=a.trim().split(/[\s,]+/).filter(Boolean).map(Number)
  if(k==='M'){now=[[x,y]=n];all.push(now)}
  else if(k==='L')for(let j=0;j<n.length;j+=2)now.push([x,y]=[n[j],n[j+1]])
  else if(k==='C')for(let j=0;j<n.length;j+=6){const [a1,b1,a2,b2,X,Y]=n.slice(j,j+6);for(let q=1;q<=14;q++){const v=q/14,w=1-v;now.push([w*w*w*x+3*w*w*v*a1+3*w*v*v*a2+v*v*v*X,w*w*w*y+3*w*w*v*b1+3*w*v*v*b2+v*v*v*Y])}x=X;y=Y}
 }
 return all
}
// Even steps along a closed outline.
function walkRound(pts,step){
 const n=pts.length,len=[0];for(let j=1;j<=n;j++)len.push(len[j-1]+hypot(pts[j%n][0]-pts[j-1][0],pts[j%n][1]-pts[j-1][1]))
 const m=Math.round(len[n]/step),out=[];let j=0
 for(let i=0;i<m;i++){const at=len[n]*i/m;while(len[j+1]<at)j++;const a=pts[j%n],b=pts[(j+1)%n],f=(at-len[j])/max(1e-6,len[j+1]-len[j]);out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}
 return out
}
// Smooth noise on a ring of n cells.
const ring=(v,n,seed)=>{const x=v*n,i=Math.floor(x),f=x-i,g=f*f*(3-2*f);return (pick(seed,i%n)*(1-g)+pick(seed,(i+1)%n)*g)*2-1}
// A cut in soft wood: blunt corners, a slow hand, a few chips.
function carve(pts,seed,{step=1.1,soft=3,wave=.95,slow=17,fine=.34,quick=3.4,chip=1.5,every=34}={}){
 let q=walkRound(pts,step);const n=q.length,total=n*step
 for(let k=0;k<soft;k++)q=q.map((b,i)=>{const a=q[(i+n-1)%n],d=q[(i+1)%n];return [(a[0]+2*b[0]+d[0])/4,(a[1]+2*b[1]+d[1])/4]})
 const slowCells=max(3,Math.round(total/slow)),quickCells=max(6,Math.round(total/quick)),bites=[]
 for(let k=0;k<Math.round(total/every);k++)bites.push([pick(seed+3,k),chip*(.35+.65*pick(seed+4,k)),1.3+2*pick(seed+5,k),pick(seed+6,k)<.22?-.5:1])
 return q.map((b,i)=>{
  const a=q[(i+n-1)%n],d=q[(i+1)%n],dx=d[0]-a[0],dy=d[1]-a[1],l=hypot(dx,dy)||1,v=i/n
  let o=wave*ring(v,slowCells,seed)+fine*ring(v,quickCells,seed+1)
  for(const [at,deep,wide,way] of bites){let e=abs(v-at);e=min(e,1-e)*total;if(e<wide)o-=way*deep*(1-e/wide)}
  return [b[0]+dy/l*o,b[1]-dx/l*o]
 })
}
const line=pts=>'M'+pts.map(q=>q[0].toFixed(2)+' '+q[1].toFixed(2)).join('L')+'Z'
const sliver=([x,y,l,w,lean],seed)=>{const L=[],R=[],n=Math.ceil(l/2.2);for(let j=0;j<=n;j++){const v=j/n,h=w*sin(PI*min(1,.06+.94*v))**.6/2;L.push([x+lean*l*v-h*(.5+pick(seed,j)),y+l*v]);R.unshift([x+lean*l*v+h*(.5+pick(seed+1,j)),y+l*v])}return line([...L,...R])}
const letter=(g,seed,worn=[])=>trace(GLYPH[g]).map((q,j)=>line(carve(q,seed+j*17))).join('')+worn.map((w,j)=>sliver(w,seed+j*5)).join('')
// Discs cut with scissors: long straight snips and a few slips, drawn at radius r.
function disc(r,seed,cuts=30){
 const q=[];let a=0
 for(let i=0;a<2*PI-.05;i++){const o=r*(1+.011*(pick(seed,i)*2-1));q.push([o*cos(a),o*sin(a)]);a+=2*PI/cuts*(.5+pick(seed+.4,i))}
 return line(carve(q,seed,{step:.42,soft:1,wave:.1,slow:5,fine:.13,quick:1.3,chip:.55,every:15}))
}
const cache={}
const keep=(key,make)=>cache[key]||(cache[key]=new Path2D(make()))

const CAP=.365
const WORD=[ // glyph, x, half width, line, lift, turn
 ['S',0,33,0,0,-.01],['o',70,32,0,.5,.02],['r',139,27,0,-.6,-.012],['a',201,33,0,.4,.012],
 ['S',4,33,1,0,.012],['t',75,23,1,-.5,-.01],['u',130,34,1,.5,.008],['d',204,35,1,0,-.008],['i',281,19,1,-.5,.012],['o',325,32,1,.4,-.02]]
const LEFT=-12,BASE=[119,160]

// ---- timing ------------------------------------------------------------------
const clamp=x=>x<0?0:x>1?1:x,S=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k
const shiver=(u,rate,calm)=>u<=0?0:sin(u*rate)*Math.exp(-u*calm)
// Something springs up and overshoots.
const pop=(u,rate=52,calm=30)=>u<=0?0:1-Math.exp(-u*calm)*cos(u*rate)
// Keys [time, values…]; passes through every key, never overshoots, rests where two keys agree.
function track(t,keys){
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
 const p=keys[i],q=keys[i+1],o=keys[i-1],r=keys[i+2],h=q[0]-p[0],u=clamp((t-p[0])/h),out=[]
 for(let j=1;j<p.length;j++){
  const d=(q[j]-p[j])/h,e=o?(p[j]-o[j])/(p[0]-o[0]):0,g=r?(r[j]-q[j])/(r[0]-q[0]):0,m=o&&d*e>0?2*d*e/(d+e):0,n=r&&d*g>0?2*d*g/(d+g):0
  out.push(p[j]*(1+2*u)*(1-u)*(1-u)+m*h*u*(1-u)*(1-u)+q[j]*u*u*(3-2*u)-n*h*u*u*(1-u))
 }
 return out
}
// What hangs between the ears: first the old logo, later the head. The drawing reads these
// tables, and the shader below is written from them, so picture and pixels always agree.
// keys [time, value], arcs [from, to, height], shakes [time, size, rate, calm], sways [from, to, size, rate]
const BODY={
 x:{keys:[[0,60],[.205,60],[.305,61]],arcs:[[.205,.305,-10]],sways:[[.44,.6,1.3,15]]},
 y:{keys:[[0,85],[.045,100],[.088,100],[.155,68],[.205,68],[.305,49]],arcs:[[.205,.305,-8]],shakes:[[.105,3,34,20],[.3,4,40,17]],sways:[[.44,.6,.5,30]]},
 size:{keys:[[0,1],[.045,.8],[.088,.8],[.155,.59],[.205,.59],[.305,.36]]},
 turn:{keys:[[0,0]],arcs:[[.205,.305,-.09]],shakes:[[.1,-.07,42,16],[.147,.06,42,16],[.3,.05,40,17]],sways:[[.44,.6,.035,15]]},
 fold:{keys:[[.306,0],[.364,1]]}
}
const SWELL=[.306,33,24],HEAD=24,DROP=28.6 // the head swells: start, rate, calm; its radius; the bow below its centre
// Everything has arrived. From now on it stands there, taps its foot, waves every five seconds and once more when it leaves.
export const rest=.69
const SPAN=2.05,round=now=>now<rest?now:rest+(now-rest)%SPAN
const waving=(t,T)=>max(S(T,.74,.80)*(1-S(T,1.16,1.24)),S(t,.79,.84)*(1-S(t,.93,.985)))
const read=({keys,arcs=[],shakes=[],sways=[]},t,now=t)=>{
 let v=keys[0][1]
 for(let i=1;i<keys.length;i++)v+=(keys[i][1]-keys[i-1][1])*S(t,keys[i-1][0],keys[i][0])
 for(const [a,b,k] of arcs)v+=k*sin(PI*S(t,a,b))
 for(const [a,k,r,c] of shakes)v+=k*shiver(t-a,r,c)
 for(const [a,b,k,r] of sways)v+=k*S(t,a,b)*sin((now-a)*r)
 return v
}
const num=v=>{const q=String(+v.toFixed(5));return /[.e]/.test(q)?q:q+'.'}
const glsl=({keys,arcs=[],shakes=[],sways=[]})=>num(keys[0][1])
 +keys.slice(1).map(([b,y],i)=>y===keys[i][1]?'':`+(${num(y-keys[i][1])})*smoothstep(${num(keys[i][0])},${num(b)},t)`).join('')
 +arcs.map(([a,b,k])=>`+(${num(k)})*sin(3.14159*smoothstep(${num(a)},${num(b)},t))`).join('')
 +shakes.map(([a,k,r,c])=>`+(${num(k)})*walkShiver(t-${num(a)},${num(r)},${num(c)})`).join('')
 +sways.map(([a,b,k,r])=>`+(${num(k)})*smoothstep(${num(a)},${num(b)},t)*sin((now-${num(a)})*${num(r)})`).join('')

// ---- limbs -------------------------------------------------------------------
// One ear: a soft tube from the root to the wrist (a cubic) and a tip that is foot or hand.
const nap=(v,n,seed)=>{const x=v*n,i=Math.floor(x),f=x-i,g=f*f*(3-2*f);return (pick(seed,i)*(1-g)+pick(seed,i+1)*g)*2-1}
function tube(q,width,seed,z,n){ // rough outline around a centre line
 const m=q.length-1,L=[],R=[]
 for(let i=0;i<=m;i++){
  const p=q[max(0,i-1)],r=q[min(m,i+1)],dx=r[0]-p[0],dy=r[1]-p[1],l=hypot(dx,dy)||1,v=i/m,w=width(v)/2
  const e=z*(.3*nap(v,n,seed)+.13*nap(v,n*2.7,seed+2)),h=z*(.3*nap(v,n,seed+5)+.13*nap(v,n*2.7,seed+7))
  L.push([q[i][0]+dy/l*(w+e),q[i][1]-dx/l*(w+e)]);R.unshift([q[i][0]-dy/l*(w+h),q[i][1]+dx/l*(w+h)])
 }
 const cap=(at,to,w,k)=>{const a=atan2(at[1]-to[1],at[0]-to[0]),o=[];for(let j=1;j<10;j++){const b=a-PI/2+j*PI/10,r=w/2+z*.22*(pick(seed+k,j)-.5);o.push([at[0]+r*cos(b),at[1]+r*sin(b)])}return o}
 return line([...L,...cap(q[m],q[m-1],width(1),11),...R,...cap(q[0],q[1],width(0),12)])
}
const profile=stops=>v=>{let i=0;while(i<stops.length-2&&v>stops[i+1][0])i++;const [a,w]=stops[i],[b,x]=stops[i+1];return mix(w,x,S(v,a,b))}
// pose: handle at the root (2), handle at the wrist (2), wrist (2), kink of the tip, bend of the tip, its length, leaf.
// leaf 1 is a rabbit's ear, widest near the end; leaf 0 is a leg with a foot.
function ear(fill,R,[ax,ay,bx,by,fx,fy,kink,bend,len,leaf],z,seed,belly){
 if(z<.02)return
 const q=[],n=34,X=[R[0],R[0]+ax,fx+bx,fx],Y=[R[1],R[1]+ay,fy+by,fy],wrist=mix(11.4,14.6,leaf)
 for(let i=0;i<=n;i++){const u=i/n,w=1-u,a=w*w*w,b=3*w*w*u,c=3*w*u*u,d=u*u*u;q.push([a*X[0]+b*X[1]+c*X[2]+d*X[3],a*Y[0]+b*Y[1]+c*Y[2]+d*Y[3]])}
 fill(tube(q,profile([[0,8.6*z],[.48,mix(belly,12.4,leaf)*z],[.86,mix(11.8,14.4,leaf)*z],[1,wrist*z]]),seed,z,24),CREAM)
 const tip=[[fx,fy]],aim=atan2(-by,-bx)+kink;let x=fx,y=fy
 for(let i=1;i<=12;i++){const a=aim+bend*i/12;x+=len*z*1.21*cos(a);y+=len*z*1.21*sin(a);tip.push([x,y])}
 fill(tube(tip,profile([[0,wrist*z],[.5,mix(12,13.2,leaf)*z],[1,mix(11,8.4,leaf)*z]]),seed+30,z,7),CREAM)
}

// ---- picture -----------------------------------------------------------------
const CREAM='#efe6d8'
const EYE='M8.9 0C8.9 5 5 8.9 0 8.9C-5 8.9 -8.9 5 -8.9 0C-8.9 -5 -5 -8.9 0 -8.9C5 -8.9 8.9 -5 8.9 0Z'
const CROSS='M-4.9 -3.1L-3.2 -4.9L0 -1.9L3.1 -5L4.9 -3.2L1.9 0L4.9 3.1L3.1 4.9L0 1.9L-3.1 4.9L-4.9 3L-1.9 0Z'
const BOW='M0 -2.6C-5 -7 -10 -9.6 -16.6 -9.2C-18.6 -3.4 -18.6 4 -16.8 10C-10 10 -5 7 0 2.8C5 7 10 10 16.8 9.6C18.6 4 18.6 -3.4 16.4 -9.4C10 -9.6 5 -7 0 -2.6Z'
const rough=(d,seed,o)=>trace(d).map((q,j)=>line(carve(q,seed+j,o))).join('')
const small={step:.45,soft:2,wave:.22,slow:7,fine:.09,quick:1.4,chip:.35,every:16}

// Ears in time: the poses of ear() with the moment in front.
const LEG=[ // stands up, flops over, treads on blue, takes the big step to yellow
 [.012, 0,-1, 0,1, 60,11, 0,0,.2,1],[.04, 2,-9, -2,9, 74,15, 0,.12,1.1,1],[.064, 3,-9, -2,9, 75,15.5, 0,.2,1.1,1],
 [.08, 8,-20, -13,-1, 98,15, 0,.5,1.1,.7],[.091, 26,-28, -7,-26, 120,54, 0,.1,1.05,.25],[.099, 40,-27, 20,-62, 113,127, -2.3,-.2,1,0],
 [.107, 42,-26, 25,-70, 111,139, -1.86,0,1,0],[.205, 42,-26, 25,-70, 111,139, -1.86,0,1,0],[.232, 40,-24, 20,-54, 127,114, -.99,-.2,1,0],
 [.27, 29,-31, 17,-48, 121,71, -1.6,-.5,1,0],[.291, 14,-40, 26,-50, 95,78, -2.35,-.2,1,0],[.3, 12,-42, 27,-50, 93,80.6, -2.05,0,1,0],[1, 12,-42, 27,-50, 93,80.6, -2.05,0,1,0]]
const ARM=[ // treads on red, then swings up and stays in the air
 [.017, 0,-1, 0,1, 58,11, 0,0,.2,1],[.047, -2,-9, 2,9, 46,14, 0,-.12,1.15,1],[.08, -3,-9, 2,9, 45,17, 0,-.2,1.1,1],
 [.1, -8,-20, 13,-1, 22,15, 0,-.5,1.1,.7],[.118, -26,-28, 7,-26, 0,54, 0,-.1,1.05,.25],[.138, -40,-27, -19,-62, 6,117, 2.3,.2,1,0],
 [.149, -42,-26, -24,-70, 8,128, 1.85,0,1,0],[.296, -42,-26, -24,-70, 8,128, 1.85,0,1,0],[.322, -34,-24, -14,-50, -6,102, .8,.3,1,0],
 [.348, -20,-24, 0,-32, -10,56, .2,.3,1.1,.1],[.373, -8,-24, 12,-16, 4,17, .1,.2,1.2,.3],[.4, -4,-21, 14,-5, 21,3, .1,-.5,1.3,.35],[.44, -3,-20, 14,-7, 25,3.5, .27,-.75,1.32,.35],[1, -3,-20, 14,-7, 25,3.5, .27,-.75,1.32,.35]]
const HELLO=[-7,-19, 17,-1, 22,19, 0,1.7,1.95,.2] // the ear is raised like a hand

// The letters walk in from far away, one behind the other. Where on the path is somebody who still has to go s?
const PATH=[[75,46],[124,37]],FAR=[152,106]
const soft=x=>5*Math.log(1+Math.exp(x/5))
function spot(row,end,s){
 const [bend,k]=PATH[row],e=soft(end+s-bend)-soft(end-bend),q=Math.exp(-e/k)
 return [end+s-e-(FAR[0]-bend)*(q-1),FAR[1]+(BASE[row]-FAR[1])*q,q]
}
const MARCH=[[.23,.166,250],[.384,.152,255]],LATE=[.5,.1,96] // start, time needed, distance

export function paint({c,at,fill:tool},t,now=t){
 // Browsers without WebGL get the day colours here: white turns to ink, the eyes stay.
 tool('M0 0Z',WHITE);const day=c.fillStyle!==WHITE
 const fill=(p,col)=>{c.fillStyle=day&&(col===WHITE||col===CREAM)?INK:col;c.fill(typeof p==='string'?new Path2D(p):p,'evenodd')}
 const T=round(now),wave=waving(t,T),b={};for(const k in BODY)b[k]=read(BODY[k],t,now)
 b.y-=1.4*wave;b.turn-=.07*wave
 // the foot on yellow taps; the disc gives way under it
 const beat=max(0,now-rest)/.62%1,live=S(t,.60,rest),tap=live*(1-wave)*sin(PI*min(1,beat/.32)),dent=live*(1-wave)*(beat>.32?Math.exp(-(beat-.32)*11)*cos((beat-.32)*24):0)
 const z=track(t,[[.012,0],[.02,.62],[.042,1.02],[.066,1.02],[.1,1.75],[.205,1.75],[.305,1],[1,1]])[0]
 const swing=sin(now*38),sway=S(t,.44,.6)*sin((now-.44)*15)
 // three footprints, the farthest at the back
 for(const [key,x,y,r,seed,col,t0,fx,fy] of [['y',84,108.6,24.4,3,YELLOW,.297,97,86],['r',10.5,136,33,5,RED,.146,4,132],['b',106.5,147,29,8,BLUE,.103,117,143]]){
  const g=pop(t-t0);if(g>0)at(mix(fx,x,min(1,g)),mix(fy,y,min(1,g)),0,()=>fill(keep(key,()=>disc(r,seed)),col),key==='y'?g*(1-.055*dent):g)
 }
 const bump=t-LATE[0]-LATE[1]
 for(const j of [3,2,1,0,9,8,7,6,5,4]){
  const [g,x,half,row,up,turn]=WORD[j],late=j===9,[t0,span,far]=late?LATE:MARCH[row],u=clamp((t-t0)/span)
  if(t<=t0)continue
  const left=far*(1-u)**1.7,go=left+(late?0:(row?j-4:j)*7*S(left,0,60)),end=LEFT+(x+half)*CAP,[X,Y,q]=spot(row,end,go),size=q*S(t,t0,t0+.02)
  let lean=turn,w=half*CAP
  if(late)lean+=go/11.6-.16*shiver(bump,46,20)
  else lean+=(row?.12:.15)*S(u,0,.1)*(1-S(u,.86,1))*sin((t-t0)*105+j*2.1)-.1*shiver(t-t0-span*.93-.004*(j%4),58,24)-(j===8?.12:j===7?.04:0)*shiver(bump,40,18)
  // every round the letters take a step on the spot, one behind the other
  const hop=sin(PI*clamp((T-1.34-.032*(row*4+(row?j-4:j)))/.13));lean+=.07*hop*(j%2?1:-1)
  const foot=late?0:lean>turn?w:-w,lift=late?-33*CAP:0
  at(X+foot*size,Y+(up*CAP+lift+(row?2.6*S(go,0,16):0)-2.4*hop)*size,lean,()=>at(-w-foot,-lift,0,()=>{
   fill(keep('g'+j,()=>letter(g,11+j*3,WEAR[j])),WHITE)
   if(j===8)at(0,-34*max(0,shiver(bump,26,9)),0,()=>fill(keep('dot',()=>letter('dot',91)),WHITE))
  },CAP),size)
 }
 const place=(x,y)=>{const o=cos(b.turn),i=sin(b.turn);return [b.x+x*o-y*i,b.y+x*i+y*o]}
 const top=mix(77*b.size,17,S(t,.31,.385)),side=8*z
 const draw=(pose,dir,seed,belly)=>ear(fill,place(dir*side,-top),pose,z,seed,belly)
 const grow=pop(t-SWELL[0],SWELL[1],SWELL[2])
 if(grow>0){
  const tie=S(t,.342,.372)
  at(b.x,b.y,b.turn,()=>at(0,DROP,-.06+.25*shiver(t-.372,40,14),()=>{
   fill(keep('bow',()=>rough(BOW,40,small)),BLUE)
   const k=pop(t-.4,60,34);if(k>0)at(0,0,0,()=>fill(keep('knot',()=>disc(3.9,44,16)),YELLOW),k)
  },.86*tie))
 }
 if(t>.012){const pose=track(t,LEG);pose[5]-=5.5*tap;pose[6]-=.34*tap;pose[2]+=2*tap;draw(pose,1,4,15.5)}
 if(t>.017){
  const pose=track(t,ARM).map((v,i)=>mix(v,HELLO[i],wave))
  pose[4]+=1.3*sway+1.5*wave*swing;pose[5]+=.8*sway;pose[6]+=.06*sway;pose[7]+=.62*wave*swing
  draw(pose,-1,9,17)
 }
 if(grow<=0)return
 at(b.x,b.y,b.turn,()=>at(0,HEAD*(grow-1),0,()=>{
  fill(keep('head',()=>disc(HEAD,21,34)),RED)
  const watch=S(t,.41,.44)*(1-S(t,.64,.67)),look=[2*watch-.9*wave,.6+1.5*watch-1.3*wave]
  for(const e of [-1,1]){
   const k=pop(t-(e<0?.354:.374),62,40);if(k<=0)continue
   at(e*10.6,-1.2,0,()=>{
    fill(keep('eye'+e,()=>rough(EYE,31+e,small)),PALE)
    at(look[0],look[1],e*.06,()=>fill(keep('x'+e,()=>rough(CROSS,51+e,{...small,wave:.16,chip:.2})),INK),1.12)
   },mix(.86,1,min(1,k))*(e<0?1.1:1.01),mix(.07,1,k)*(e<0?1.1:1.01))
  }
 },grow))
}
export const shader=`
// Flat ink. Only the letters and the ears leave a soft shadow on what lies below them.
float walkShiver(float u,float r,float c){return u<=0.?0.:sin(u*r)*exp(-u*c);}
float walkWave(float t){float T=now<${num(rest)}?now:${num(rest)}+mod(now-${num(rest)},${num(SPAN)});return max(smoothstep(.74,.80,T)*(1.-smoothstep(1.16,1.24,T)),smoothstep(.79,.84,t)*(1.-smoothstep(.93,.985,t)));}
vec2 walkHead(float t){return vec2(${glsl(BODY.x)},${glsl(BODY.y)}-1.4*walkWave(t));}
float walkTurn(float t){return ${glsl(BODY.turn)}-.07*walkWave(t);}
float walkSwell(float t){return t<=${num(SWELL[0])}?0.:1.-exp(-(t-${num(SWELL[0])})*${num(SWELL[2])})*cos((t-${num(SWELL[0])})*${num(SWELL[1])});}
float walkFace(vec2 p,float t,float wide){
 float g=walkSwell(t);vec2 q=p-walkHead(t);float a=walkTurn(t);q=vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));
 return g<=.01?0.:smoothstep(.6,-.6,length(q-vec2(0.,${num(HEAD)}*(g-1.)))-wide*g);
}
float walkPale(vec4 c){return sat((min(c.r,min(c.g,c.b))-.3*c.a)/.55);}
vec4 walkLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 p=uv*192.-vec2(36.,11.);
 float s=0.;
 for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.55:.55,(i&1)==0?-1.9:-.7)/192.;s+=walkPale(textureLod(tex,uv+o,2.7));}
 float pale=walkPale(a),face=walkFace(p,t,21.9);
 a.rgb*=1.-.42*smoothstep(.0,1.2,s*.25)*(1.-smoothstep(.2,.8,pale/max(a.a,.001)));
 if(light){
  // only the letters are white: where two colours meet the mixture is pale as well, and would turn into a dark line
  float own=min(a.r,min(a.g,a.b))/max(a.a,.01),by=smoothstep(.55,.75,own),under=.5;
  for(int i=0;i<8;i++){float r=float(i)*.7854;vec4 s=textureLod(tex,uv+vec2(cos(r),sin(r))*1.7/res,0.);float v=min(s.r,min(s.g,s.b))/max(s.a,.01);under=min(under,v);by=max(by,s.a*smoothstep(.76,.88,v));}
  float ink=mix(0.,max(pale,sat((own-under)/(1.-under))*a.a*step(.5,by)),by)*(1.-face);
  a.rgb=mix(max(a.rgb-ink*vec3(.84,.8,.75),0.),vec3(.125,.114,.114)*a.a,smoothstep(.35,.95,ink/max(a.a,.001)));
  // dark letters lie on the red disc by day: it is printed a little brighter then
  a.rgb=mix(a.rgb,vec3(.83,.27,.075)*a.a,smoothstep(.3,.5,(a.r-a.g)/max(a.a,.001)));
 }
 return a;
}
// The old logo hangs from the ears. Then the head swells above it and presses it flat, into a bow.
vec4 walkOld(vec2 p,float t){
 float size=${glsl(BODY.size)},f=${glsl(BODY.fold)},a=walkTurn(t);
 vec2 q=p-walkHead(t);q=vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));
 float low=mix(76.*size,${num(DROP+8.6)},f),grow=walkSwell(t),high=grow>0.?max(mix(-76.*size,${num(DROP-8.6)},f),min(${num(HEAD)}*(2.*grow-1.)-4.,${num(DROP-8.6)})):-76.*size;
 float wide=mix(62.*size,14.6,f)+3.*sin(3.14159*f),v=abs(q.x)/wide,tall=.5*(low-high)*mix(1.,mix(.26,1.,smoothstep(0.,.9,v)),smoothstep(.45,1.,f));
 vec2 from=vec2(q.x/wide*62.,(q.y-.5*(low+high))/tall*76.)+vec2(96.);
 if(any(lessThan(from,vec2(0.)))||any(greaterThan(from,vec2(192.))))return vec4(0.);
 return textureLod(prevMap,from/192.,max(0.,log2(62./wide)))*(1.-smoothstep(.35,.382,t));
}
vec4 walkCut(vec2 uv,float t,vec2 p,float k){
 vec4 n=walkLayer(liveMap,uv,t),raw=textureLod(liveMap,uv,0.),old=walkOld(p,t);
 float over=max(smoothstep(.35,.8,walkPale(raw)/max(raw.a,.001)),walkFace(p,t,${num(HEAD)}));
 return mix(old+(1.-old.a)*n,n+(1.-n.a)*old,over);
}
`
export function enter2d(ctx,oldCanvas,liveCanvas,k,light){
 const t=k*overlap,w=ctx.canvas.width,u=w/192,b={};for(const q in BODY)b[q]=read(BODY[q],t)
 ctx.drawImage(liveCanvas,0,0,w,w)
 const g=pop(t-SWELL[0],SWELL[1],SWELL[2]),o=1-S(t,.35,.382),f=b.fold;if(o<=0)return
 ctx.globalAlpha=o
 ctx.translate(36*u,11*u);ctx.scale(u,u);ctx.translate(b.x,b.y);ctx.rotate(b.turn)
 if(g>0){const hole=new Path2D();hole.rect(-400,-400,800,800);hole.arc(0,HEAD*(g-1),HEAD*g,0,PI*2);ctx.clip(hole,'evenodd')}
 const low=mix(76*b.size,DROP+8.6,f),high=g>0?max(mix(-76*b.size,DROP-8.6,f),min(HEAD*(2*g-1)-4,DROP-8.6)):-76*b.size,wide=mix(62*b.size,14.6,f)+3*sin(PI*f),n=48,step=192/n
 for(let j=0;j<n;j++){
  const x=(j*step-96)/62*wide,v=abs(x+step/124*wide)/wide,tall=(low-high)/2*mix(1,mix(.26,1,S(v,0,.9)),S(f,.45,1))
  ctx.drawImage(oldCanvas,j/n*oldCanvas.width,0,oldCanvas.width/n,oldCanvas.height,x,(low+high)/2-96/76*tall,step/62*wide*1.02,192/76*tall)
 }
}
