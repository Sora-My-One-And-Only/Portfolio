// The last logo goes into the alchemy kettle, a summer cloud comes out, and a black ribbon makes it a rabbit.
export const notes={
 idea:'上一枚标志被当作材料，收进一格一格连起来的材料环，再逐个掉进炼金釜。釜里升起一朵夏天的积雨云，黑缎带绕上来打结，两截带尾立成兔子的长耳。釜口摊平成海平线，字从水里升起来，先是清水，再自上而下染进颜料。',
 research:'标题是笔触衬线字，竖向由玫瑰褐、紫、黑蓝到钴蓝，下部一道水光，奶油色内边加淡紫外线；背后是两色平涂的高云、奶油色大弧线和白色花瓣，副标题两侧有赤褐色卷草。角色设计者在采访里说，普通缎带不够可爱，所以做成一眼能认出的兔耳形状；制作人说这一作以夏天为主题。官方说明书写明，材料环放够材料后会打开相连的环，本版的环、连线和属性颜色由此而来。没有描摹原标题，也没有画主角。',
 sources:['https://www.4gamer.net/games/461/G046147/20190726026/index_2.html','https://www.koeitecmoamerica.com/manual/ryza/en/4100.html','https://koeitecmoeurope.com/ryza/synthesis.html','https://store.steampowered.com/app/1121560/']
}
export const overlap=.39
export const legibleAt=.62
export const fit=.9
const {sin,cos,PI,max,min,abs,floor,round,pow,hypot,atan2,sqrt,exp}=Math,TAU=PI*2
const hash=i=>{const x=sin(i*127.1+11.7)*43758.5453;return x-floor(x)}
const mix=(a,b,k)=>a+(b-a)*k,sat=x=>x<0?0:x>1?1:x
const ramp=(t,a,b)=>sat((t-a)/(b-a))
const soft=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)}
const land=(t,a,b)=>1-pow(1-ramp(t,a,b),3)
const pop=(t,a,b,o=1.6)=>{const k=ramp(t,a,b)-1;return 1+(o+1)*k*k*k+o*k*k}
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('')
const cream='#fbf6de',lilac='#8d9bc9'

// ---- the recipe: seven material loops, the order in which they are linked, the moment they let go ----
const gap=200,size=62,zoom=1.6
const nodes=[0,1,2,3,4,5,6].map(i=>i>5?[400,300]:[400+gap*cos(PI/2+i*PI/3),300+gap*sin(PI/2+i*PI/3)])
const elements=['#46b365','#e8662f','#d9452f','#3fae72','#e6b43a','#4fb4ea','#66d6b4']
const lets=[.17,.188,.236,.272,.254,.206,.222]
const lit=i=>.05+.016*i
const span=i=>.0047*sqrt(600-nodes[i][1])
const fallen=i=>lets[i]+span(i)
// centre, radius, share of the fall and turn of loop i
function loop(i,t){
 const [X,Y]=nodes[i],H=600-Y,u=max(0,(t-lets[i])/span(i)),v=min(1,u),R=size*(1-.3*v)
 const y=Y+H*(1.2*v*v-.2*v)+(u>1?R*1.3*(1-exp(-(u-1)*1.1*H/(1.3*R))):0)
 return [mix(X,400+(X-400)*.3,pow(v,1.5)),y,R,u,(i%2?2.6:-2.6)*v*v]
}
// ---- the mouth of the kettle: a line that opens, and closes again to the horizon under the word ----
function mouth(t){
 const q=soft(t,.43,.525),o=max(0,pop(t,.085,.155,1.5))
 return {q,o,fold:o*(1-q),y:mix(600,634,q),pot:mix(176,150,q),x:mix(176*land(t,.02,.085),324,land(t,.425,.49)),r:max(1.5,mix(46*o,2.3,q))}
}

// Letters on a 200 unit cap height. L is R's leg, which runs on into the thin stroke of A.
const glyphs=[
 [70,.466,['M150 -3 C132 7 114 4 88 1 C42 -3 7 20 7 57 C7 90 34 106 68 124 C93 137 108 149 108 166 C108 187 84 201 55 201 C22 201 -2 183 -13 157 C-17 147 -26 139 -39 137 C-35 143 -35 152 -32 160 C-22 197 10 217 54 217 C106 217 141 189 141 151 C141 118 110 101 80 85 C53 70 36 61 36 43 C36 22 60 12 88 12 C110 13 122 32 128 62 C132 39 142 19 150 -3 Z']],
 [228,.478,['M44 50 C52 50 58 46 66 41 C108 44 142 80 140 130 C139 174 112 204 79 213 C34 209 3 178 4 137 C5 100 22 72 48 57 Z M60 60 C42 76 34 98 34 122 C35 160 58 190 84 196 C100 190 110 170 109 142 C108 104 86 72 60 60 Z']],
 [392,.492,['M-11 13 C3 11 12 3 19 -11 C25 2 36 8 48 7 C70 -4 96 -8 112 2 C127 12 135 38 131 59 C127 84 101 102 70 109 C51 113 40 109 33 112 L33 209 L6 185 L6 33 C6 22 1 16 -11 13 Z M33 32 L33 99 C46 100 52 99 62 96 C86 88 100 76 102 58 C103 40 95 24 82 18 C64 12 46 18 33 32 Z',
  'M36 98 C24 101 14 103 4 107 C-4 111 -10 117 -14 126 C-2 126 6 118 22 114 L36 112 Z']],
 [552,.51,['M37 50 C56 49 69 39 78 20 L139 178 C144 192 153 198 169 194 C157 211 128 215 117 192 L64 72 C59 59 51 52 37 50 Z','M2 150 C22 125 48 129 72 135 C91 139 106 134 116 122 C114 146 94 152 72 147 C48 141 24 138 2 150 Z']],
 [392,.501,['M62 98 C92 98 110 126 121 158 C130 184 146 198 163 197 C190 194 214 142 227 66 L239 88 C224 154 200 213 160 213 C128 213 108 192 98 164 C86 132 80 110 52 108 Z']]
]
// The second line: a narrow brown serif on 100 units.
const small=[
 [58,'M50 3 L53 33 H47 C43 16 37 7 27 7 C19 7 14 12 14 20 C14 30 24 35 34 40 C48 47 58 55 58 72 C58 90 46 102 30 102 C22 102 16 99 12 96 L8 101 H3 L0 67 H6 C10 84 18 95 29 95 C38 95 43 89 43 81 C43 71 34 66 23 61 C10 55 0 47 0 30 C0 12 12 -2 28 -2 C35 -2 40 0 43 3 L46 -1 H50 Z'],
 [66,'M1 0 H65 L67 29 H61 C59 14 53 7 41 7 V88 C41 92 44 94 52 94 V100 H14 V94 C22 94 25 92 25 88 V7 C13 7 7 14 5 29 H-1 Z'],
 [70,'M0 0 H33 V6 C26 6 24 8 24 12 V70 C24 84 29 92 40 92 C51 92 55 84 55 70 V12 C55 8 52 6 46 6 V0 H71 V6 C65 6 63 8 63 12 V70 C63 91 53 102 36 102 C17 102 8 92 8 71 V12 C8 8 6 6 0 6 Z'],
 [68,'M0 0 H34 C57 0 68 18 68 49 C68 82 56 100 33 100 H0 V94 C7 94 9 92 9 88 V12 C9 8 7 6 0 6 Z M25 7 V93 H31 C46 93 51 80 51 49 C51 20 46 7 32 7 Z'],
 [34,'M0 0 H34 V6 C27 6 25 8 25 12 V88 C25 92 27 94 34 94 V100 H0 V94 C7 94 9 92 9 88 V12 C9 8 7 6 0 6 Z'],
 [68,'M34 -2 C56 -2 67 18 67 50 C67 82 56 102 34 102 C12 102 1 82 1 50 C1 18 12 -2 34 -2 Z M34 6 C23 6 18 22 18 50 C18 78 23 94 34 94 C45 94 50 78 50 50 C50 22 45 6 34 6 Z']
]

// ---- cloud: banks of big billows (x, y, radius, birth, sunny side from/to). Small buds roll out along the sunny side ----
const shade='#a4c1e4'
function bankOf(seed,...list){
 return list.map(([x,y,r,b,from,to],i)=>{
  const buds=[]
  const add=(n,size,spread,out,key,late)=>{for(let j=0;j<n;j++){
   const e=i*17+j+seed*101+key
   buds.push([from+(to-from)*(j+.12+.76*hash(e))/n,size+spread*hash(e+.3),out,late+.045*hash(e+.7),hash(e+.9)])
  }}
  if(from!==undefined){add(max(1,round((to-from)*r/58)),.3,.17,.62,0,.02);add(max(2,round((to-from)*r/30)),.11,.12,.35,50,.045)}
  return {x,y,r,b,buds}
 })
}
const tower=[
 bankOf(1,[326,168,76,.35,-3,-.1],[264,212,56,.345,-3.2,-1.9],[388,210,54,.345,-1.2,.5]),
 bankOf(2,[430,250,54,.335,-1.9,.9],[388,300,86,.32]),
 bankOf(4,[472,332,40,.33,-2.2,.8],[416,356,72,.315]),
 bankOf(3,[212,262,64,.33,-3.3,-.6],[254,318,86,.315],[182,332,52,.325,-3.7,-2])
]
// the two wide banks spread only when the water does
const skirt=[
 bankOf(6,[592,474,70,.45,-2.5,-.2],[530,438,44,.445,-2.9,-.9],[656,502,50,.46,-1.8,0],[704,566,46,.47,-1.7,.3],[600,580,96,.445],[694,620,52,.455],[484,480,54,.44],[500,612,74,.44]),
 bankOf(5,[152,472,56,.45,-3.2,-.5],[98,536,44,.46,-3.5,-1.1],[216,506,82,.44],[140,590,80,.445],[82,606,38,.465]),
 bankOf(7,[330,524,114,.295,-2.3,-.9],[250,470,58,.305,-3,-1.2],[412,470,62,.305,-1.9,.2],[490,556,62,.3],[330,600,150,.44],[500,520,60,.44])
]
const crown=bankOf(8,[284,228,42,.385,-2.8,-1.4],[332,214,52,.385,-2.6,-.4],[382,230,40,.385,-1.8,-.2])
const tufts=[bankOf(9,[212,312,24,.4,-3.8,-.9]),bankOf(10,[442,312,24,.4,-2.2,.7])]
// foam on the water, in front of the rising steam
const foam=bankOf(11,[256,600,20,.29],[292,607,25,.295],[340,612,30,.285],[396,613,34,.28],[452,611,30,.29],[504,606,25,.295],[546,600,19,.3])
// Loose shreds of light inside the shade: place, size, turn
const shreds=[[164,268,.9,-.1],[232,292,.7,.2],[446,262,.8,.15],[588,486,1,.1],[540,470,.7,-.2],[646,520,.8,.2],[146,504,.9,-.1],[104,556,.7,.1]]
const headShape='M222 296 C212 318 206 346 219 367 C234 394 276 411 326 411 C376 411 418 394 433 367 C446 346 440 318 430 296 C404 266 372 256 326 256 C280 256 248 266 222 296 Z'

// ---- strokes: x, y, normal, half width on both sides ----
function band(pts){
 const d=new Path2D(),n=pts.length
 pts.forEach(([x,y,nx,ny,a],i)=>i?d.lineTo(x+nx*a,y+ny*a):d.moveTo(x+nx*a,y+ny*a))
 for(let i=n-1;i>=0;i--){const [x,y,nx,ny,,b]=pts[i];d.lineTo(x-nx*b,y-ny*b)}
 d.closePath();return d
}
// A line that starts at x,y in direction a and keeps turning.
function run(x,y,a,length,turn,left,right=left,n=26){
 const pts=[],h=length/n
 for(let i=0;i<=n;i++){
  const u=i/n,b=a+turn(u)
  if(i){x+=cos(b)*h;y+=sin(b)*h}
  pts.push([x,y,-sin(b),cos(b),left(u),right(u)])
 }
 return pts
}
// Smooth curve through points.
function through(k,m=8){
 const p=[],q=i=>k[max(0,min(k.length-1,i))]
 for(let i=0;i<k.length-1;i++)for(let j=0;j<m;j++){
  const u=j/m
  p.push([0,1].map(d=>{const a=q(i-1)[d],b=q(i)[d],e=q(i+1)[d],f=q(i+2)[d];return .5*(2*b+(e-a)*u+(2*a-5*b+4*e-f)*u*u+(3*b-a-3*e+f)*u*u*u)}))
 }
 p.push(k[k.length-1])
 return p.map(([x,y],i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],h=hypot(b[0]-a[0],b[1]-a[1]);return [x,y,(b[1]-a[1])/h,(a[0]-b[0])/h,1,1]})
}
const on=(p,s)=>{const f=sat(s)*(p.length-1),i=min(p.length-2,floor(f)),k=f-i;return p[i].map((v,j)=>mix(v,p[i+1][j],k))}
// The stretch a..b of a stroke, w(v,u) scales its width.
const piece=(p,a,b,n,w)=>{const q=[];for(let i=0;i<=n;i++){const v=i/n,u=mix(a,b,v),e=on(p,u),h=w(v,u);q.push([e[0],e[1],e[2],e[3],e[4]*h,e[5]*h])}return q}

// The cream sweep: strands along one centre line, closed in the middle, open at both ends.
const way=through([[196,404],[146,388],[94,408],[66,468],[84,540],[158,592],[272,606],[398,584],[500,518],[584,436],[656,372],[716,344],[756,360],[776,404]])
// offset at the left end, in the middle, at the right end; width; first and last point; colours left, middle, right
const strands=[
 [-22,-40,-40,6,.05,.78,'#dfeadd','#f4cf9d','#c4dfdf'],
 [-6,-27,-20,14,0,.86,'#eef3e0','#f7d8a6','#b9dbe2'],
 [0,-11,-3,16,.01,.93,'#f6f3da','#fbe6b0','#a9d2e0'],
 [5,6,10,15,.03,1,'#fbf4d6','#fdefc2','#9ccbe0'],
 [9,23,22,12,.05,.97,'#eef1dd','#fcf4d8','#b9dbe4'],
 [12,38,33,7,.13,.9,'#e6eedd','#f3f3dc','#8fc2dc']
]
function strand([l,m,r,w,from,to],a,b,wave){
 const pts=[],A=mix(.46,from,a),B=mix(.46,to,b),n=44
 if(B-A<.01)return pts
 for(let i=0;i<=n;i++){
  const v=i/n,u=mix(A,B,v),[x,y,nx,ny]=on(way,u)
  const o=(u<.5?mix(l,m,sat((u-.08)/.3)):mix(m,r,pow(sat((u-.5)/.35),1.4)))+3*sin(u*8-wave)*sat(u*2-.3)
  const h=w*pow(sin(PI*pow(min(v,.999),.85)),.7)*(1-.35*v)*(.75+.5*sin(PI*sat((u-.1)/.7)))
  pts.push([x+nx*o,y+ny*o,nx,ny,h,h])
 }
 return pts
}
// Wave crests that peel off the end of the sweep: place on it, offset, length, curvature, width
const peels=[[.70,-20,170,2.5,4.5,.53],[.755,-10,128,2.7,4,.55],[.80,6,104,2.2,3.4,.565]]

// Scrolls: x is the distance from the middle of the logo. A stem and curls that leave it tangentially.
function stem(a,b,d,e,w0,w1,n=22){
 const p=[]
 for(let i=0;i<=n;i++){
  const u=i/n,v=1-u,q=k=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*d[k]+u*u*u*e[k],r=k=>3*v*v*(b[k]-a[k])+6*v*u*(d[k]-b[k])+3*u*u*(e[k]-d[k])
  const dx=r(0),dy=r(1),h=hypot(dx,dy)||1,w=mix(w0,w1,sin(PI*min(1,u*1.02)))
  p.push([q(0),q(1),dy/h,-dx/h,w,w])
 }
 return p
}
function sprout(from,at,side,L,a,b,w,drop){
 const [x,y,nx,ny]=from[floor(at*(from.length-1))]
 return run(x,y,atan2(nx,-ny),L,u=>side*(a*u+b*u*u*u),u=>w*(.3+.7*sin(PI*min(.5,u*1.2)))+(u>.74?drop*sin(PI*pow((u-.74)/.26,.8)*.93):0),undefined,40)
}
// stroke, start and end of its growth
const vines=(()=>{
 const m=stem([164,690],[222,750],[372,748],[351,628],1,4.4,44),tip=sprout(m,1,-1,52,-.9,-3.4,3.2,2.4)
 return [[m,0,.7],[tip,.66,1],[sprout(m,.3,-1,112,1.5,6.6,3,4.4),.2,.8],[sprout(m,.56,-1,142,1.2,7,3.4,5.2),.4,.95],[sprout(m,.8,1,46,.2,1.5,2.6,2.2),.55,.9],[sprout(m,.13,1,44,.4,4.6,2.2,3),.1,.6]]
})()
// The ribbon on its way: out of the kettle, round the cloud from the right, across the forehead.
const flight=through([[430,596],[520,540],[596,450],[592,350],[520,296],[438,300],[414,277],[374,259],[327,252],[280,259],[240,277],[216,300]])
const petals=[[566,276,-.95,18,.5],[612,206,.6,15,.515],[652,262,-.3,19,.505],[694,214,-1.1,16,.52],[736,262,1.0,13,.53],[668,150,.8,13,.535],[742,184,-.35,15,.54],[508,330,.35,13,.495],[604,330,-.6,12,.51]]

// At rest the wind goes on: silk, cloud, water light, petals that leave one by one and are born again at the cloud.
// Every five seconds one petal sits down on the ear and is flicked off; later the eyes follow the others.
// Leaving, both ends of the ribbon spread once more.
export const rest=.7
const ROUND=2.1
export function paint(tools,t,now=t){
 const T=now<rest?t:rest+(now-rest)%ROUND,sit=T<1.4?T:T-ROUND,live=soft(t,.58,rest),bye=soft(t,.79,.85)*(1-soft(t,.91,.985))
 let petalSeat=null
 const {c}=tools
 const unit=c.canvas.width/800;c.setTransform(unit,0,0,unit,0,0)
 c.lineJoin=c.lineCap='round'
 const lin=(x,y,X,Y,stops)=>{const g=c.createLinearGradient(x,y,X,Y);for(const [k,v] of stops)g.addColorStop(k,v);return g}
 const rad=(x,y,r,R,stops)=>{const g=c.createRadialGradient(x,y,r,x,y,R);for(const [k,v] of stops)g.addColorStop(k,v);return g}
 const put=(d,col)=>{c.fillStyle=col;c.fill(typeof d==='string'?new Path2D(d):d)}
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(typeof d==='string'?new Path2D(d):d)}
 const edge=(d,w=0)=>{line(d,lilac,10+w);line(d,cream,7+w)}
 const local=(x,y,fn,sx=1,sy=sx,a=0)=>{c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy);fn();c.restore()}
 const ring=(x,y,rx,ry=rx,a=0,b=TAU)=>{const d=new Path2D();d.ellipse(x,y,max(0,rx),max(0,ry),0,a,b);return d}
 const m=mouth(t),wind=now*TAU

 // ---- 1. the recipe ----
 if(t<.42){
  const beam=(i,j,k,gone)=>{
   if(k<=0||gone<=0)return
   const [x,y]=nodes[i],[X,Y]=nodes[j],h=hypot(X-x,Y-y),a=71/h,b=mix(a,1-a,k),d=new Path2D()
   d.moveTo(mix(x,X,a),mix(y,Y,a));d.lineTo(mix(x,X,b),mix(y,Y,b))
   c.save();c.globalAlpha=gone;line(d,'#3fe0f055',17);line(d,'#62ecf5',7.5);line(d,'#dffff2',3);c.restore()
  }
  for(let i=1;i<7;i++)beam(i-1,i,ramp(t,lit(i)-.018,lit(i)),1-ramp(t,min(lets[i],lets[i-1])-.012,min(lets[i],lets[i-1])))
  beam(0,5,ramp(t,.132,.15),1-ramp(t,lets[0]-.012,lets[0]))
  beam(2,6,ramp(t,.14,.158),1-ramp(t,lets[6]-.012,lets[6]))
  beam(4,6,ramp(t,.14,.158),1-ramp(t,lets[6]-.012,lets[6]))
 }
 const drawLoop=i=>{
  const [x,y,R,u,spin]=loop(i,t),a=land(t,.004+.01*i,.05+.012*i),on=land(t,lit(i),lit(i)+.04),z=R/78
  if(a<=0||u>1&&y>600+R)return
  c.save()
  if(u>0){const d=new Path2D();d.rect(x-140,-50,280,650);d.ellipse(x,600,R*1.1,6,0,0,PI);c.clip(d)}
  c.translate(x,y);c.scale(z,z)
  const el=elements[i],disc=ring(0,0,76)
  if(u>0){c.globalCompositeOperation='destination-out';put(ring(0,0,80),'#000000');c.globalCompositeOperation='source-over'}
  if(on>0){
   c.save();c.clip(disc);put(ring(0,0,78*on),rad(0,0,10,78,[[0,el+'30'],[.62,el+'66'],[.9,el+'cc'],[1,blend(el,'#ffffff',.4)]]))
   put('M-66 -8 C-62 -44 -34 -66 4 -66 C-26 -56 -46 -36 -52 -4 C-54 8 -66 6 -66 -8 Z','#ffffff66');c.restore()
  }
  c.rotate(spin)
  // rim: dark bronze, a gold vine wound round it
  const arc=(r,w,col)=>line(ring(0,0,r,r,-PI/2,-PI/2+TAU*a),col,w)
  arc(80,11,'#4a2a22');arc(80,6.5,'#c98f3f');arc(77.6,1.8,'#fff0b4');arc(88,1.8,'#e9bf6a')
  if(a>.98)for(let j=0;j<3;j++)local(0,0,()=>{put('M80 -17 C93 -12 97 -5 97 0 C97 5 93 12 80 17 C87 7 87 -7 80 -17 Z','#e9bf6a')},1,1,PI/2+j*TAU/3)
  // sockets fill one by one
  for(let j=0;j<4;j++){
   const g=pop(t,lit(i)+.012*j,lit(i)+.012*j+.03,2.4),A=-1.2+j*.62,X=cos(A)*80,Y=sin(A)*80
   if(a<.9)continue
   if(g>0){line(ring(X,Y,15*g),el+'aa',4);put(ring(X,Y,10*g),el);put(ring(X-2,Y-2,4.5*g),'#ffffff')}else{put(ring(X,Y,9),'#2b1a1c');line(ring(X,Y,9),'#c98f3f',3)}
  }
  c.restore()
 }
 const waiting=[],diving=[]
 if(t<.42)for(let i=0;i<7;i++)(t>lets[i]?diving:waiting).push(i)
 waiting.forEach(drawLoop)

 // ---- 2. the kettle, back ----
 const open=m.fold
 if(t>.02){
  if(open>.02){const d=ring(400,m.y+2,m.pot+24*open,m.r+12*open);edge(d,-2);put(d,lin(200,0,600,0,[[0,'#3a2028'],[.3,'#a8694c'],[.55,'#6b3f38'],[1,'#2a1722']]))}
  const deep=t<overlap?.55+.45*soft(t,.35,.39):1,hue=(a,b)=>blend(a,b,m.q)
  c.save();c.globalAlpha=t<.085?1:mix(1,deep,ramp(t,.085,.12));c.translate(400,m.y);c.scale(m.x,m.r)
  put(ring(0,0,1),rad(0,0,0,1,[[0,hue('#d8fff2','#ffffff')],[.35,hue('#58d3cf','#d9f0ff')],[.75,hue('#1787a8','#4f96d8')],[1,hue('#0b3f6e','#00429c')]]));c.restore()
  // what was stirred in: the colours of the elements, wound into the water
  if(t<.56&&open>.1){
   c.save();c.clip(ring(400,m.y,m.x,m.r));c.translate(400,m.y);c.scale(m.x,m.r)
   for(let i=0;i<7;i++){
    const k=ramp(t,fallen(i),fallen(i)+.05)*(1-ramp(t,.46,.52));if(k<=0)continue
    const r=.92-.12*i,A=t*(30+6*i)+i*2.1,d=new Path2D()
    for(let j=0;j<=16;j++){const s=j/16,b=A+s*2.6*k,q=r*(1-.16*s);j?d.lineTo(cos(b)*q,sin(b)*q):d.moveTo(cos(b)*q,sin(b)*q)}
    c.globalAlpha=k*.85;line(d,i%3==2?'#f4fff4':elements[i],.085)
   }
   c.restore()
  }
 }
 diving.sort((a,b)=>loop(a,t)[1]-loop(b,t)[1]).forEach(drawLoop)
 if(t<.46)for(let i=0;i<7;i++){
  const s=(t-fallen(i))/.075;if(s<=0||s>=1)continue
  const x=400+(nodes[i][0]-400)*.3
  c.save();c.globalAlpha=1-s;line(ring(x,600,20+130*land(s,0,1),5+34*land(s,0,1)),'#eafff6',4*(1-s)+1);c.restore()
  for(let j=0;j<7;j++){
   const v=(j-3)*34+16*hash(i*9+j)-8,h=(90+110*hash(i*7+j+.5))*(1-.12*abs(j-3)),X=x+v*s*1.6,Y=598-4*h*s*(1-s),r=(11-1.8*abs(j-3))*(1-.65*s)
   put(ring(X,Y,r,r*1.3),j%2?elements[i]:'#bdf4ec')
  }
 }

 // ---- 3. the cloud ----
 const billow=(d,x,y,r)=>{d.moveTo(x+r,y);d.arc(x,y,r,0,TAU)}
 function bank(list,{rim=30,home=false}={}){
  const all=new Path2D(),now=[]
  list.forEach((l,i)=>{
   const k=ramp(t,l.b,l.b+.15);if(k<=0)return
   const e=home?1:land(k,0,1),r=max(.1,l.r*mix(.25,1,pop(k,0,1,1.1))*(1+(.012+.006*live)*sin(wind*(1.2-.5*live)+i*1.7))),x=mix(400+(l.x-400)*.3,l.x,e),y=mix(600,l.y,e)
   now.push([x,y,r]);billow(all,x,y,r)
   for(const [a,s,o,d,h] of l.buds){
    const q=r*s*pop(t,l.b+d,l.b+d+.15,1.2)*(1+.14*soft(t,.6,1)*h+.07*live*h*sin(now*2.6+i*2+a*3))
    if(q>.5)billow(all,x+cos(a)*(r-q*o),y+sin(a)*(r-q*o),q)
   }
  })
  if(!now.length)return
  put(all,'#ffffff');c.save();c.clip(all)
  for(const [x,y,r] of now){
   const q=min(rim,r*.42),X=x-.38*q,Y=y+.93*q,R=r+.24*q
   put(ring(X,Y,R+q*.8),rad(X,Y,max(0,R-q*.95),R+q*.8,[[0,shade],[1,shade+'00']]))
  }
  c.restore()
 }
 // it stands behind the horizon: the line under the word cuts it off
 c.save();c.beginPath();c.rect(0,0,800,m.y);c.clip()
 tower.forEach(b=>bank(b))
 skirt.forEach(b=>bank(b))
 shreds.forEach(([x,y,k,a],i)=>{const e=pop(t,.47+.008*i,.53+.008*i);if(e>0)local(x+5*sin(wind*.5+i),y,()=>put(i%2?'M-30 3 C-20 -2 -12 -7 -2 -6 C8 -8 20 -4 32 2 C24 1 14 2 6 4 C2 5 -2 8 -5 13 C-6 8 -8 5 -13 4 C-19 2 -24 2 -30 3 Z':'M-34 4 C-22 -1 -14 -3 -6 -3 C4 -7 14 -6 22 -1 C18 0 15 3 14 8 C10 4 4 3 -4 4 C-14 3 -24 3 -34 4 Z','#ffffff'),k*e,k*e,a)})
 c.restore()

 if(open>.05){c.save();c.beginPath();c.ellipse(400,m.y,m.pot,m.r,0,0,PI);c.lineTo(224,440);c.lineTo(576,440);c.clip();c.translate(400,m.y);c.scale(1,open);c.translate(-400,-600);bank(foam,{rim:12});c.restore()}
 // ---- 4. the head ----
 const birth=pop(t,.39,.465,1.3)
 if(birth>0){
  const pinch=t>.478?exp(-(t-.478)/.03)*sin((t-.478)*95)*.09:0
  c.save();c.translate(326,412);c.scale(birth*(1+pinch),birth*(1-pinch));c.translate(-326,-412)
  bank(crown,{rim:18,home:true})
  const head=new Path2D(headShape)
  local(-3,10,()=>put(head,shade));put(head,shade)
  c.save();c.clip(head);local(10,-13,()=>put(head,'#ffffff'));c.restore()
  // the ribbon flies in, its end is what stays on the forehead
  const fly=ramp(t,.4,.478)
  if(fly>0){
   const a=mix(0,.4545,pow(fly,1.6)),b=land(fly,0,1),q=piece(flight,a,b,40,(v,u)=>12*(fly<1?mix(.25+.75*sin(PI*sat(v*.94+.03)),1,sat((u-.6)*6)*fly):1)),d=band(q)
   if(fly<1)edge(d,-4)
   put(d,lin(220,0,440,0,[[0,'#04041a'],[.3,'#0f1538'],[.55,'#080b26'],[.78,'#1c2858'],[1,'#04041a']]))
   put(band(q.map(([x,y,nx,ny])=>[x-nx*5,y-ny*5,nx,ny,.9,.9])),'#5469a6')
  }
  // ears: the two loose ends. The turn at the knot reaches the tip later
  const silk=(x,y,X,Y,k)=>lin(x,y,X,Y,k?[[0,'#05071c'],[.35,'#1a2556'],[.62,'#18204e'],[.84,'#6d4459'],[1,'#cf957b']]:[[0,'#020209'],[.3,'#070a22'],[.6,'#0e1440'],[.8,'#3a2148'],[1,'#a9705f']])
  const leaf=w=>u=>w*pow(sin(PI*pow(u,.78)),.86)+4*(1-u)
  const twitch=x=>x<=0?0:sin(x*TAU/.05)*exp(-x/.026)
  const swing=(x,rest,from)=>{const k=max(0,(x-.472)/.1);return rest+(from-rest)*exp(-3.2*k)*cos(k*5.4)}
  for(const e of [{x:320,y:250,rest:-1.74,from:-3.3,L:214,W:28,bend:u=>-.12*sin(u*5)+.6*u*u,p:0,own:.17},{x:338,y:250,rest:-1.06,from:.6,L:276,W:28,bend:u=>.98*u*u+.13*sin(u*6),p:1.3,own:.045}]){
   const g=pop(t,.472,.56,1.2);if(g<=.03)continue
   const flap=.55*exp(-max(0,t-.48)/.05)+.075
   const turn=u=>swing(t-.035*u,e.rest,e.from)-e.rest+e.bend(u)+flap*u*sin(u*5.5-wind*(2.6+7*(1-soft(t,.48,.64)))+e.p)+e.own*(twitch(sit-.806-.012*u)*u*1.5+.8*u*u*u*(soft(sit,.735,.76)-soft(sit,.803,.812)))+(e.p?.3:-.34)*bye*u
   const w=leaf(e.W),pts=run(e.x,e.y,e.rest,e.L*g,turn,w,w),d=band(pts),tip=pts[pts.length-1]
   e.tip=tip;if(!e.p)petalSeat=tip
   const thread=(o,k,from,to)=>{const q=pts.slice(floor(from*26),floor(to*26)+1);return band(q.map(([X,Y,nx,ny,h],i)=>{const v=sin(PI*(i/(q.length-1)));return [X+nx*h*o,Y+ny*h*o,nx,ny,k*v,k*v]}))}
   edge(d);put(d,silk(e.x,e.y,tip[0],tip[1],0))
   c.save();c.clip(d);put(band(pts.map(([X,Y,nx,ny,h])=>[X,Y,nx,ny,h,0])),silk(e.x,e.y,tip[0],tip[1],1))
   put(thread(.1,2.6,.08,.8),'#7389c9');put(thread(.78,1,.12,.92),'#7e92cf');put(thread(-.8,1,.12,.92),'#3a4a86')
   put(thread(-.3,2.4,0,.5),'#02020e');put(thread(.5,2.2,0,.36),'#060a30');c.restore()
  }
  const tie=pop(t,.466,.505,2.6)
  if(tie>0)local(331,253,()=>{
   const knot=new Path2D('M-31 -15 C-17 -27 19 -27 31 -14 C39 -3 36 13 25 19 C9 26 -11 26 -25 19 C-36 12 -38 -4 -31 -15 Z')
   edge(knot,-3);put(knot,lin(-31,-21,29,23,[[0,'#222e60'],[.45,'#0d1234'],[1,'#030312']]))
   put('M-25 -7 C-11 -15 9 -16 23 -10 C9 -11 -9 -9 -25 -1 Z M-27 7 C-11 2 13 2 29 6 C11 7 -9 9 -26 13 Z','#5f78c8')
  },tie)
  tufts.forEach(b=>bank(b,{rim:12,home:true}))
  // eyes: buttons, the cross opens like a four petalled flower
  const look=soft(sit,.62,.68)-soft(sit,.815,.85)+bye,far=soft(T,1.5,1.58)-soft(T,2.02,2.1),shut=[1.27,2.24].reduce((q,b)=>q+soft(T,b,b+.02)*(1-soft(T,b+.03,b+.06)),0)
  ;[-47,47].forEach((x,j)=>{
   const k=pop(t,.442+.01*j,.482+.01*j,2.2);if(k<=0)return
   local(326+x-1.5*look+5*far,334-6*look-2*far,()=>{
    put(ring(0,0,26),lin(0,-26,0,26,[[0,'#07072f'],[.45,'#00225a'],[.8,'#004099'],[1,'#1a8ad6']]));line(ring(0,0,21.5),cream,2)
    for(let i=0;i<4;i++){const q=pop(t,.468+.008*i+.01*j,.498+.008*i+.01*j,2);if(q>0)local(0,0,()=>put('M-1 -2.2 C5 -3.6 12 -5.2 17 0 C12 5.2 5 3.6 -1 2.2 Z',cream),q,q,PI/4+i*PI/2)}
   },k,k*(1-.86*shut))
  })
  // bow at the chin
  const b=pop(t,.515,.575,2.4),flutter=.05*sin(wind*2.4)
  if(b>0)local(326,421,()=>{
   for(const e of [1,-1])local(0,0,()=>{
    const loopy=new Path2D('M5 -4 C14 -17 34 -24 52 -19 C59 -16 60 -9 57 -3 C54 3 56 9 54 14 C50 20 40 18 32 14 C22 9 12 6 5 5 Z')
    edge(loopy,-2);put(loopy,lin(6,0,56,0,[[0,'#dcae3c'],[.5,'#f6df76'],[1,'#fbeb9a']]));put('M8 -1 C20 -10 34 -13 48 -11 C36 -5 22 0 8 1 Z M8 3 C20 4 34 8 46 13 C32 13 18 9 8 3 Z','#c08f2c')
   },e*b,.7+.3*b,-.05+e*flutter)
   const drop=new Path2D('M0 -15 C5 -8 11 -3 11 4 C11 11 6 15 0 15 C-6 15 -11 11 -11 4 C-11 -3 -5 -8 0 -15 Z');edge(drop,-3);put(drop,lin(-8,-8,8,14,[[0,'#e0644a'],[1,'#a82c22']]));put('M-5 0 C-7 5 -5 9 -2 11 C-3 7 -4 4 -5 0 Z','#ffd9c2')
  })
  c.restore()
 }

 // ---- 5. the kettle, front ----
 if(open>.02){
  local(400,m.y,()=>{
   const belly=new Path2D('M-198 4 A198 57 0 0 0 198 4 C214 44 206 92 164 126 C128 152 62 160 0 160 C-62 160 -128 152 -164 126 C-206 92 -214 44 -198 4 Z')
   for(const e of [1,-1])local(0,0,()=>{const h=band(run(192,30,.2,104,u=>-4.6*u,u=>5-1.5*u));edge(h,-4);put(h,'#8f5a3e')},e,1)
   edge(belly,-2)
   put(belly,lin(-206,0,206,0,[[0,'#170f20'],[.14,'#3d2430'],[.34,'#8a5546'],[.5,'#5e3839'],[.8,'#2f1b2a'],[1,'#120b1a']]))
   c.save();c.clip(belly)
   line('M-214 58 C-140 98 140 98 214 58','#e0a866',4);line('M-214 74 C-140 114 140 114 214 74','#a8694c',2.5)
   put('M-160 40 C-150 86 -128 116 -98 136 C-124 128 -152 104 -166 66 Z','#c98a5e')
   for(const e of [1,-1])local(0,118,()=>{line(band(run(4,14,0,120,u=>-1.2*u-5.4*u*u*u,u=>.6)),'#e0a866',3)},e,1)
   c.restore()
  },m.pot/176,open)
  const d=new Path2D(),X=m.pot+24*open,Y=m.r+12*open
  d.ellipse(400,m.y+2,X,Y,0,0,PI);d.ellipse(400,m.y,m.pot,m.r,0,PI,0,true);d.closePath()
  line(d,lilac,2);put(d,lin(200,0,600,0,[[0,'#4a2a2c'],[.22,'#e6b274'],[.36,'#c98a5e'],[.62,'#7d4a3e'],[1,'#33202a']]))
  line(ring(400,m.y,m.pot,m.r,0,PI),'#ffe6b0',2.5)
 }

 // ---- 6. the sweep: the stirred water leaves the kettle on both sides ----
 if(t>.47){
  const g=i=>[land(t,.472+.006*i,.575+.006*i),land(t,.476+.007*i,.61+.007*i)],tint=q=>lin(20,0,780,0,[[0,q[6]],[.16,q[6]],[.42,q[7]],[.62,q[7]],[.8,q[8]],[1,q[8]]])
  strands.forEach((q,i)=>{const p=strand(q,...g(i),wind*1.3);if(p.length)put(band(p),tint(q))})
  for(let i=0;i<13;i++){
   const [a,b]=g(i%5+1),v=.05+.62*hash(i+40)+.26*(now-.7),u=((v%.8)+.8)%.8,q=strand([mix(-14,14,hash(i)),mix(-28,28,hash(i)),mix(-26,22,hash(i)),(1.1+1.6*hash(i+9))*soft(u,0,.07)*(1-soft(u,.7,.8)),u,min(.95,u+.16+.2*hash(i+3))],a,b,wind*1.3)
   if(q.length)put(band(q),['#ffffff','#f1c48d','#cfe0cf','#f6d79c'][i%4])
  }
  for(const [u,o,L,k,w,b] of peels){
   const [x,y,nx,ny]=on(way,u),e=land(t,b,b+.09);if(e>0)put(band(run(x+nx*o,y+ny*o,atan2(nx,-ny)-.12+.03*sin(wind*1.3-u*8),L*e,v=>k*v*v,v=>w*sin(PI*pow(v,.7)))),lin(620,0,780,0,[[0,'#cfe4e2'],[1,'#8fc6de']]))
  }
 }
 if(m.q>.3){c.save();c.globalAlpha=soft(m.q,.3,.9);c.translate(400,m.y);c.scale(m.x,m.r);put(ring(0,0,1),rad(0,0,0,1,[[0,'#ffffff'],[.3,'#d6ecff'],[.62,'#3f86d4'],[1,'#00429c']]));c.restore()}
 // ---- 7. scrolls uncurl from the handles ----
 const grow=ramp(t,.525,.66)
 if(grow>0)for(const side of [1,-1])local(400,0,()=>{
  c.translate(240,690);c.rotate(.012*sin(wind*1.6));c.translate(-240,-690)
  const col=lin(0,572,0,726,[[0,'#23246a'],[.2,'#5b2340'],[.45,'#9a4734'],[1,'#c07a5c']]),all=[]
  for(const [v,a,b] of vines){const k=soft(grow,a,b);if(k>.02)all.push(band(k<1?piece(v,0,k,36,(s,u)=>min(1,(1-s)*5+.15)):v))}
  all.forEach(d=>line(d,cream,4));all.forEach(d=>put(d,col))
 },side,1)

 // ---- 8. the word rises out of the water, clear at first, then the pigment runs down ----
 if(t>.45){
  const w=new Map(),each=fn=>glyphs.forEach(([x,b,list],i)=>{
   const k=ramp(t,b,b+.085);if(k<=0)return
   if(!w.has(i))w.set(i,list.map(d=>new Path2D(d)))
   c.save();c.translate(x,236*(1-pop(k,0,1,1.1)));w.get(i).forEach(d=>fn(d,b));c.restore()
  })
  c.save();c.beginPath();c.rect(0,0,800,m.y+1);c.clip();c.translate(32,410);c.scale(.97,.97)
  each(d=>line(d,lilac,11));each(d=>line(d,cream,8))
  const ink=lin(0,0,0,200,[[0,'#a9705f'],[.1,'#7a4c62'],[.2,'#3c1f5e'],[.28,'#07072f'],[.4,'#02071c'],[.52,'#00225a'],[.64,'#004099'],[1,'#004099']])
  const clear=lin(0,0,0,212,[[0,'#f4fffb'],[.3,'#a4dfec'],[.6,'#58add6'],[.78,'#d4f8f6'],[1,'#4a9bd0']])
  each((d,b)=>{
   const f=ramp(t,b+.04,b+.115)
   if(f<1){c.fillStyle=clear;c.fill(d,'evenodd')}
   if(f<=0)return
   c.save()
   if(f<1){
    const y=mix(-20,232,f),q=new Path2D();q.moveTo(-60,-40);q.lineTo(260,-40)
    for(let i=0;i<=16;i++)q.lineTo(260-20*i,y+9*sin(i*1.9+b*300)+6*sin(i*.8+t*60))
    q.closePath();c.clip(q)
   }
   c.fillStyle=ink;c.fill(d,'evenodd');c.restore()
  })
  c.restore()
 }
 // ---- 9. the second word drips from the line ----
 if(t>.515){
  const k=.49,gap=21;let x=400-(small.reduce((q,[a])=>q+a*k+gap,-gap))/2
  const all=small.map(([a,d],i)=>{
   const e=pop(t,.52+.011*i,.575+.011*i,1.8),p=[x,mix(638,664,min(1,e)),max(0,e),new Path2D(d)];x+=a*k+gap;return p
  }).filter(p=>p[2]>.01)
  const brown=lin(0,0,0,100,[[0,'#280807'],[.4,'#4a120c'],[1,'#b06a50']])
  for(const [x,y,e,d] of all)local(x,y,()=>line(d,cream,9/k),k,k*e)
  for(const [x,y,e,d] of all)local(x,y,()=>{c.fillStyle=brown;c.fill(d,'evenodd')},k,k*e)
 }
 // ---- 10. petals ----
 const petal=(x,y,a,r,flat=1)=>local(x,y,()=>{
  const d=new Path2D('M-20 7 C-15 -9 13 -13 20 6 C10 -1 -6 0 -20 7 Z')
  c.shadowColor='#ffb65a';c.shadowBlur=9*unit;line(d,'#ffd79a',4.5);c.shadowBlur=0;put(d,'#fffdf0')
 },r/20,r/20*flat,a)
 // one of them comes round the cloud, sits down on an ear and is flicked off
 if(petalSeat&&t>.6){
  const [X,Y]=petalSeat,seat=sit>.745&&sit<=.806,k=ramp(sit,now<1.4?.6:.2,.745),f=ramp(sit,.806,1.06)
  const come=through([[150,392],[88,300],[104,170],[186,74],[270,24],[X-6,Y-7]]),go=through([[X-6,Y-7],[X+66,Y+4],[X+180,Y+26],[X+262,Y+74],[X+286,Y+112]])
  const [x,y]=sit>.806?on(go,1-pow(1-f,2.2)):on(come,1-pow(1-k,1.7))
  if(k>0&&sit<1.38)petal(x+90*max(0,sit-.9)**1.5,y,sit>.806?-.5+9*(1-pow(1-f,2.6)):seat?-.42+.12*sin((sit-.745)*110)*exp(-(sit-.745)/.02):-3.4*(1-k)*(1-k)-.42,17*sat(k*6)*(1-soft(sit,1.1,1.37)),seat?1:mix(1,.45+.55*abs(cos(sit*(now<1.4?46:24))),sit>.806?1-f:1-k))
 }
 petals.forEach(([x,y,a,r,b],i)=>{
  const k=ramp(t,b,b+.17);if(k<=0)return
  // each has its own span: born beside the cloud, gone before the edge
  const e=land(k,0,1),C=2.7,o=C-min(C-.42,max(.42,(738-x)/62)),v=(((now-.7+o)%C)+C)%C,go=v-o
  petal(mix(440,x,e)+62*go+4*sin(wind*1.1+i*2),mix(350,y,e)-70*sin(PI*e)*(1-e)-20*go+5*sin(wind*1.4+i),a+2.4*(1-e)+.8*go*(i%2?1:-1)+.2*sin(wind*1.3+i),r*sat(k*3)*max(.001,soft(v,0,.4)*(1-soft(v,C-.4,C))),1-.35*abs(sin(wind*.9+i*1.1)))
 })
}
export const shader=`
float ryzaLum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// Cel tones of the cloud: the drawing holds a smooth amount of light, the brush decides where it breaks.
vec4 ryzaLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 vec2 p=uv*800.;
 vec3 c=a.rgb/max(.001,a.a);
 const vec3 shade=vec3(.643,.757,.894);
 float lit=(c.r-shade.r)/(1.-shade.r);
 float cloud=step(-.06,lit)*(1.-smoothstep(.03,.07,length(c-mix(shade,vec3(1.),lit))));
 // The lit rim is torn into tongues that point to the heart of their billow.
 #define RYZA(o) (textureLod(tex,uv+(o)/800.,3.6))
 vec4 l=RYZA(vec2(-10.,0.)),r=RYZA(vec2(10.,0.)),u=RYZA(vec2(0.,-10.)),o=RYZA(vec2(0.,10.));
 vec2 dir=vec2(r.r/max(r.a,.05)-l.r/max(l.a,.05),o.r/max(o.a,.05)-u.r/max(u.a,.05));
 float sure=length(dir);dir/=max(sure,.001);
 float big=noise(p*.011+vec2(now*.4,4.));
 float n=(.62-abs(2.*noise(dir*2.7+p*.011+vec2(20.,20.-now*.9))-1.))*(.3+1.15*big)*smoothstep(.05,.2,sure)+(noise(p*.085+vec2(-now*1.6,now*.8))-.5)*.3;
 float L=lit+n*smoothstep(0.,.22,lit)*smoothstep(1.,.78,lit),w=max(fwidth(L)*.7,.01);
 float y=sat((p.y-90.)/500.);
 vec3 deep=mix(vec3(.545,.690,.858),vec3(.775,.855,.915),y)*(1.-.08*smoothstep(0.,.5,lit));
 vec3 sun=mix(vec3(.915,.955,.925),vec3(.988,.966,.872),smoothstep(60.,330.,p.x));
 c=mix(c,mix(deep,sun,smoothstep(.5-w,.5+w,L)),cloud);
 // wash in letters and silk: dark tide marks along the edges, a lighter pool inside
 float ink=(1.-smoothstep(.30,.44,ryzaLum(c)))*(1.-cloud);
 vec3 near=textureLod(tex,uv,2.6).rgb;
 float rim=sat((ryzaLum(near)-ryzaLum(c))*2.6);
 float pool=noise(p*.021+vec2(noise(p*.05)*1.6,0.));
 vec3 wet=c*(1.12-.42*rim)+vec3(.012,.055,.13)*smoothstep(.42,.72,pool)*(1.-rim)*smoothstep(.02,.3,c.b);
 // the light of the water plays through the lower third of the letters
 float tide=p.y-(556.+7.*sin(p.x*.021+now*6.5)+5.*sin(p.x*.053-now*4.6));
 float glint=exp(-sq(tide/(9.+7.*noise(vec2(p.x*.013-now*1.4,3.)))))*smoothstep(.35,.55,c.b)*(1.-.7*rim);
 wet=mix(wet,vec3(.13,.62,.93),.86*glint);
 c=mix(c,wet,ink);
 // on a light page the cream parts are held by a thin line of evening blue
 if(light){
  float line=0.;for(int i=0;i<8;i++){float g=float(i)*.7854;vec4 s=textureLod(tex,uv+vec2(cos(g),sin(g))*.0036,0.);line=max(line,s.a*smoothstep(.5,.7,ryzaLum(s.rgb/max(s.a,.01))));}
  c=mix(c,vec3(.50,.60,.80),(1.-smoothstep(.55,.95,textureLod(tex,uv,2.2).a))*smoothstep(.6,.8,ryzaLum(c))*.6);
  return vec4(c*a.a,a.a)+vec4(.42,.52,.74,1.)*line*(1.-a.a)*.95;
 }
 return vec4(c*a.a,a.a);
}
const float ryzaGo[7]=float[7](.17,.188,.236,.272,.254,.206,.222);
vec2 ryzaNode(int i){float a=1.5708+1.0472*float(i);return i>5?vec2(400.,300.):vec2(400.,300.)+200.*vec2(cos(a),sin(a));}
vec4 ryzaPast(vec2 q,float lod){vec2 u=q/800.;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec4(0.):textureLod(prevMap,u,lod);}
vec4 ryzaOver(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 ryzaCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 vec4 live=ryzaLayer(liveMap,uv,t),old=vec4(0.);
 // The recipe is read under water: green light with slow shafts.
 float deep=smoothstep(.01,.1,t)*(1.-smoothstep(.2,.37,t));
 vec2 v=(q-vec2(400.,300.))/vec2(395.,345.);
 float ang=atan(q.x-250.,q.y+420.),ray=.5+.5*sin(ang*31.+t*7.)*sin(ang*13.-t*4.+1.);
 float pool=smoothstep(1.,.2,length(v))*deep*(.5+.28*ray);
 vec4 ground=vec4(light?vec3(.42,.80,.72):vec3(.02,.36,.33)+vec3(.05,.22,.18)*ray*smoothstep(.9,-.9,v.y),1.)*pool;
 // The old word runs together into the line that opens as the water.
 float fold=smoothstep(.015,.095,t);
 if(fold<1.){
  vec2 w=vec2(400.+(q.x-400.+16.*fold*sin(q.y*.07+t*120.))/(1.-.3*fold),600.+(q.y-600.)/(1.-fold));
  if(w.y>=552.)old=ryzaPast(w,0.);
 }
 // Every part of the old emblem is drawn into the nearest loop.
 int m=0;float best=1e9;
 for(int i=0;i<7;i++){float d=length(q-ryzaNode(i))+34.*(noise(q*.021+vec2(float(i)*9.,t*14.))-.5);if(d<best){best=d;m=i;}}
 best=length(q-ryzaNode(m));
 if(t<ryzaGo[m]){
  float g=smoothstep(.045+.016*float(m),.115+.016*float(m),t);
  vec2 n=ryzaNode(m),w=n+(q-n)*(1.+.6*g)*(best<62.?1.+.16*g*sq(sq(best/62.)):1.);
  float z=atan(q.y-n.y,q.x-n.x),front=62.+(1.-g)*(1.-g)*(150.+500.*(1.-g))+9.*g*(1.-g)*4.*sin(z*6.+t*90.+float(m))*noise(vec2(z*3.,t*30.));
  if(w.y<552.)old=ryzaOver(old,ryzaPast(w,.6*g)*(best<62.?1.:1.-smoothstep(front-2.5,front+2.5,best)));
 }
 // Then the loops drop, one after the other.
 for(int i=0;i<7;i++){
  if(t<ryzaGo[i])continue;
  vec2 n=ryzaNode(i);
  float H=600.-n.y,u=(t-ryzaGo[i])/(.0047*sqrt(H)),h=min(u,1.),R=62.*(1.-.3*h);
  vec2 c=vec2(mix(n.x,400.+(n.x-400.)*.3,pow(h,1.5)),n.y+H*(1.2*h*h-.2*h)+(u>1.?R*1.3*(1.-exp(-(u-1.)*1.1*H/(1.3*R))):0.)),e=q-c;
  float d=length(e);
  if(d<R&&q.y<600.+6.*sqrt(max(0.,1.-sq(e.x/R)))){
   float a=(i%2==1?-2.6:2.6)*h*h;
   vec2 w=n+vec2(e.x*cos(a)-e.y*sin(a),e.x*sin(a)+e.y*cos(a))*62./R*1.6*(1.+.16*sq(sq(d/R)));
   if(w.y<552.)old=ryzaOver(ryzaPast(w,1.),old);
  }
 }
 // What has sunk is wound up in the stirred water.
 float b=sat((t-.085)/.07)-1.,rise=max(0.,1.+2.5*b*b*b+1.5*b*b);
 vec2 e=(q-vec2(400.,600.))/vec2(176.*(1.-pow(1.-sat((t-.02)/.065),3.)),max(1.5,46.*rise));
 float r=length(e);
 if(t>.085&&r<1.){
  float a=atan(e.y,e.x)+(1.-r)*(2.5+15.*(t-.085))+t*24.;
  vec2 way=vec2(cos(a),sin(a))*pow(r,.8);
  vec4 w=mix(ryzaPast(vec2(400.,650.)+vec2(250.,84.)*way,1.5),ryzaPast(vec2(400.,300.)+240.*way,2.),smoothstep(.17,.25,t));
  vec3 sea=mix(vec3(.30,.80,.80),vec3(.04,.20,.40),r*r);
  vec4 bed=vec4(mix(sea,w.rgb/max(.001,w.a),.85*w.a),1.)*(1.-smoothstep(.345,.388,t));
  ground=ryzaOver(bed,ground);
 }
 return ryzaOver(live,ryzaOver(old,ground));
}
`
// The same without WebGL.
export function enter2d(c,from,to,k){
 const t=k*overlap,z=c.canvas.width/800;c.setTransform(z,0,0,z,0,0)
 const old=()=>c.drawImage(from,0,0,800,800)
 const inside=(path,fn)=>{c.save();c.clip(path,'evenodd');fn();c.restore()}
 const box=(x,y,w,h)=>{const d=new Path2D();d.rect(x,y,w,h);return d}
 const fold=soft(t,.015,.095),m=mouth(t)
 if(fold<1){c.save();c.translate(0,600);c.scale(1,1-fold);c.translate(0,-600);inside(box(0,552,800,248),old);c.restore()}
 if(t>.085){
  c.save();c.translate(400,600);c.scale(m.x/240,m.r/240)
  const d=new Path2D();d.arc(0,0,240,0,TAU);c.fillStyle='#12688c';c.globalAlpha=1-soft(t,.345,.388);c.fill(d);c.clip(d);c.rotate(t*24);c.drawImage(from,-400,-300,800,800);c.restore()
 }
 const rings=box(0,0,800,552),holes=soft(t,.05,.16)
 nodes.forEach(([x,y])=>{rings.moveTo(x+size,y);rings.arc(x,y,size,0,TAU)})
 if(holes<1){c.save();c.globalAlpha=1-holes;inside(rings,old);c.restore()}
 nodes.forEach(([X,Y],i)=>{
  const [x,y,R,u,turn]=loop(i,t);if(u>1&&y>600+R)return
  const g=1+(zoom-1)*soft(t,lit(i)-.005,lit(i)+.065),d=new Path2D();d.arc(0,0,R,0,TAU)
  c.save();if(u>0)c.clip(box(0,0,800,602));else c.clip(box(0,0,800,Y+size>552&&g===1?552:800))
  c.translate(x,y);c.clip(d);c.rotate(turn);c.scale(R/size/g,R/size/g);c.translate(-X,-Y);old();c.restore()
 })
 c.drawImage(to,0,0,800,800)
}
