// A red felt hat with two sewn button eyes and long ears. Whatever it lands on turns into the
// rabbit: first the old logo, then the globe that is the O of SORA.
export const notes={
  idea:'一顶缝着 X 纽扣眼睛的红毡帽，长耳朵就长在帽子上，飞起来当螺旋桨。它转着飞来，扣到旧标志头上；旧标志亮起金光，被它附身，蹦了两下，卷成一个球，变成地球，落进 SORA 里 O 的位置。这一震，别的字都弹了起来，红带从领结里抽出，STUDIO 从下面一个个顶出来。停住以后地球一直在转，帽子隔几秒用耳朵当螺旋桨，升起来悬停一圈，再压回去。',
  research:'官方动作页：帽子可以横着、朝上、朝下或转着圈扔，按住会悬在空中当踏板，落到敌人或物体头上就能附身。官方网站的两段短片每隔约 0.1 秒看过一遍：帽子带着金色弧光旋转飞出，落下后，人被拉成细长条从上方钻进帽子，留在原地的身体碎成小方块，被附身的东西亮起金光，再睁开新的眼睛。标题按官方标志量过比例和颜色：每个字母一种纯色，O 是带白圈的地球，字下一道红弧线，底下是前倾的青色方块字，背后拖着深灰厚块。访谈里开发者说，扔的动作来自挥动手柄，选帽子是因为大家都熟悉它。',
  sources:['https://www.nintendo.com/sg/switch/aaac/action/index.html','https://supermario.nintendo.com/','https://geekdad.com/2017/10/super-mario-odyssey-developer-interview/','https://gameinformer.com/b/news/archive/2017/06/17/marios-developers-on-hat-capture-and-peachs-love-for-mario','https://mariowiki.com/Capture']
}
export const overlap=.385
export const legibleAt=.6
export const rest=.76
export const fit=.9

const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot,atan2,exp}=Math
const mix=(a,b,k)=>a+(b-a)*k
const INK='#1c1b1e',PLATE='#26282e',RED='#f00a06',DEEP='#a80503',PINK='#ff9d8c',CREAM='#fff4e2'

// ---- Shapes ----------------------------------------------------------------
// Letters are drawn as polygons in a box of 100 × 100 and set into four hand-placed corners.
const set=(q,pts)=>pts.map(([x,y])=>{
  const u=x/100,v=y/100,[a,b,c,d]=q
  return [0,1].map(i=>(1-v)*((1-u)*a[i]+u*b[i])+v*((1-u)*d[i]+u*c[i]))
})
// A polygon with slightly softened corners.
function soft(pts,r){
  const p=new Path2D(),n=pts.length
  for(let i=0;i<n;i++){
    const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],da=hypot(a[0]-b[0],a[1]-b[1]),dc=hypot(c[0]-b[0],c[1]-b[1])
    const ka=min(r/da,.45),kc=min(r/dc,.45)
    const x=b[0]+(a[0]-b[0])*ka,y=b[1]+(a[1]-b[1])*ka
    if(i)p.lineTo(x,y);else p.moveTo(x,y)
    p.quadraticCurveTo(b[0],b[1],b[0]+(c[0]-b[0])*kc,b[1]+(c[1]-b[1])*kc)
  }
  p.closePath();return p
}
const GLYPH={
  S:[[[22,0],[97,-3],[94,26],[44,27],[37,31],[38,35],[86,43],[100,57],[97,86],[78,101],[1,100],[5,73],[56,73],[63,69],[62,65],[14,57],[0,43],[3,14]]],
  R:[[[0,0],[72,-2],[98,16],[95,47],[75,62],[101,100],[62,101],[38,67],[36,68],[35,101],[1,100]],[[36,25],[60,24],[65,29],[63,42],[57,47],[36,47]]],
  A:[[[29,0],[72,-2],[100,100],[66,101],[61,79],[38,79],[33,100],[-1,101]],[[47,27],[54,27],[58,57],[43,57]]],
  T:[[[0,0],[100,0],[97,28],[67,28],[67,100],[33,100],[33,28],[3,28]]],
  U:[[[0,0],[33,0],[33,64],[41,72],[59,72],[67,64],[67,0],[100,0],[100,74],[75,100],[25,100],[0,74]]],
  D:[[[0,0],[68,0],[100,28],[100,70],[70,100],[0,100]],[[33,27],[57,27],[67,37],[67,62],[57,73],[33,73]]],
  I:[[[0,0],[100,0],[100,100],[0,100]]],
  O:[[[27,0],[73,0],[100,28],[100,71],[72,100],[28,100],[0,71],[0,28]],[[42,29],[58,29],[66,38],[66,61],[57,71],[43,71],[34,61],[34,38]]]
}

function wall(c,pts,ex,ey,shade){
  // The sides of a slab whose depth runs along (ex,ey): only edges that face that way are seen.
  const n=pts.length;let area=0
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1]}
  const w=area>0?1:-1
  for(let i=0;i<n;i++){
    const a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,nx=dy/l*w,ny=-dx/l*w
    if(nx*ex+ny*ey<=.001)continue
    c.fillStyle=c.strokeStyle=shade(nx,ny);c.lineWidth=.18
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b[0]+ex,b[1]+ey);c.lineTo(a[0]+ex,a[1]+ey);c.closePath();c.fill();c.stroke()
  }
}

const BIG=[
  {q:[[-24,74],[8,71],[7,117],[-30,114]],g:'S',face:'#fb0a04',low:'#dc0400',right:'#b00301',down:'#7d0200',lit:'#ffb3a6'},
  {q:[[68,66],[102,61],[101.5,120],[68,120]],g:'R',face:'#ffe300',low:'#ffd000',right:'#dd9d00',down:'#b87800',lit:'#fffbd6'},
  {q:[[106,60],[146,53],[148,117],[106,120]],g:'A',face:'#25e400',low:'#1fd000',right:'#0d9606',down:'#096f05',lit:'#d9ffc4'}
].map(l=>{const rings=GLYPH[l.g].map(r=>set(l.q,r));return {...l,rings,path:join(rings,1.1)}})
function join(rings,r){const p=new Path2D();for(const g of rings)p.addPath(soft(g,r));return p}

const WORD=(()=>{
  const out=[]
  const wide={S:.84,T:.84,U:.86,D:.88,I:.36,O:.94}
  let x=1
  for(const [i,g] of [...'STUDIO'].entries()){
    const h=29.5-1.75*i,w=wide[g]*h,base=X=>172-.165*(X-1)
    const lean=.23
    const at=(X,k)=>[X+lean*h*k,base(X)-h*k]
    const q=[at(x,1),at(x+w,1),at(x+w,0),at(x,0)]
    const rings=GLYPH[g].map(r=>set(q,r))
    out.push({g,q,h,w,rings,path:join(rings,.8)})
    x+=w+3.6
  }
  return out
})()

// The globe: invented land on a turning sphere, [longitude, latitude].
const LAND=[
  [[-34,58],[6,70],[46,60],[64,40],[46,30],[42,10],[24,4],[16,-16],[5,-20],[-2,2],[-18,10],[-36,28],[-44,46]],
  [[86,46],[112,58],[142,50],[152,30],[134,22],[126,0],[110,6],[98,22],[84,30]],
  [[94,-14],[124,-9],[140,-26],[126,-44],[104,-38],[90,-26]],
  [[178,52],[214,60],[242,46],[234,30],[214,26],[206,6],[195,14],[184,34]],
  [[210,-4],[236,0],[250,-18],[238,-34],[228,-56],[217,-44],[212,-22]],
  [[60,-16],[72,-13],[75,-26],[64,-31]],[[163,-2],[173,3],[176,-8],[166,-12]],[[24,-34],[42,-29],[49,-40],[33,-48]],
  [[282,34],[300,40],[308,24],[296,14],[284,18]],[[286,-20],[306,-16],[312,-34],[296,-44],[282,-34]],[[150,-52],[172,-48],[184,-60],[160,-66]]
].map(g=>g.flatMap((a,i)=>{
  const b=g[(i+1)%g.length],n=max(1,Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/13))
  return Array.from({length:n},(_,j)=>[mix(a[0],b[0],j/n)*PI/180,mix(a[1],b[1],j/n)*PI/180])
}))

function globe(c,r,spin,lean=-.42,nod=.34){
  const ca=cos(nod),sa=sin(nod),cb=cos(lean),sb=sin(lean)
  const on=(lon,lat)=>{
    const X=cos(lat)*sin(lon+spin),Y=sin(lat),Z=cos(lat)*cos(lon+spin),y=Y*ca-Z*sa,z=Y*sa+Z*ca
    return [(X*cb-y*sb)*r,-(X*sb+y*cb)*r,z]
  }
  const disc=new Path2D();disc.arc(0,0,r,0,TAU)
  let g=c.createLinearGradient(-r*.5,-r,r*.5,r);g.addColorStop(0,'#0528c8');g.addColorStop(.55,'#0560ff');g.addColorStop(1,'#1c96ff')
  c.fillStyle=g;c.fill(disc)
  c.save();c.clip(disc)
  const land=new Path2D()
  for(const shape of LAND){
    const pts=shape.map(p=>on(p[0],p[1]))
    if(!pts.some(p=>p[2]>0))continue
    // Points on the far side are pushed to the rim, so a coast never folds back over the disc.
    pts.forEach(([x,y,z],i)=>{if(z<0){const l=hypot(x,y)||1;x*=r*1.02/l;y*=r*1.02/l}if(i)land.lineTo(x,y);else land.moveTo(x,y)})
    land.closePath()
  }
  c.save();c.translate(.55,.8);c.fillStyle='#0420a0';c.fill(land);c.restore()
  g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#6fdc16');g.addColorStop(1,'#a2f73a');c.fillStyle=g;c.fill(land)
  c.beginPath()
  const run=(f,n)=>{let pen=false;for(let i=0;i<=n;i++){const p=f(i/n);if(p[2]>.02){if(pen)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);pen=true}else pen=false}}
  for(let i=0;i<12;i++)run(u=>on(i*PI/6,mix(-1.31,1.31,u)),18)
  for(let i=-2;i<3;i++)run(u=>on(u*TAU,i*PI/6),48)
  c.strokeStyle='#d6e2f4';c.lineWidth=.42;c.stroke()
  c.restore()
}

// A closed shape along a curved spine: rows of [x, y, half width].
function along(rows){
  const p=new Path2D(),l=[],r=[],n=rows.length
  rows.forEach(([x,y,w],i)=>{
    const a=rows[max(0,i-1)],b=rows[min(n-1,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d
    l.push([x-nx*w,y-ny*w]);r.push([x+nx*w,y+ny*w])
  })
  const all=[...l,...r.reverse()],m=all.length
  p.moveTo((all[m-1][0]+all[0][0])/2,(all[m-1][1]+all[0][1])/2)
  for(let i=0;i<m;i++){const a=all[i],b=all[(i+1)%m];p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
  p.closePath();return p
}
// A long ear: grows from (x,y) in direction a (0 = up) and bends by b on the way.
function earRows(x,y,a,b,L,W,from=0,to=1,slim=1){
  const rows=[],n=16;let h=a,px=x,py=y
  for(let i=0;i<=n;i++){
    const u=i/n,w=(u<.52?mix(.5,1,sin(u/.52*PI/2)):Math.sqrt(max(0,1-((u-.52)/.48)**2.3)))*W
    if(u>=from-.001&&u<=to+.001)rows.push([px,py,w*slim])
    h+=b/n*(.45+1.1*u);px+=sin(h)*L/n;py-=cos(h)*L/n
  }
  return rows
}

const HAT={
  crown:new Path2D('M-28 5C-40 -2 -40 -24 -25 -33C-13 -40.5 9 -40 19 -31.500C28 -24 32 -14 29.500 -4.500C14 3 -10 9 -28 5Z'),
  visor:new Path2D('M-15 5.500C2 5 18 .5 29.500 -5.500C35 -8 42 -8.500 44.500 -5C46 -2 40 3.500 30 7C16 11.500 -6 13.500 -15 5.500Z'),
  under:new Path2D('M-15 5.500C-6 13.500 16 11.500 30 7C40 3.500 46 -2 44.500 -5C42 -1 34 2.500 25 5C12 8.500 -4 9 -15 5.500Z'),
  seam:new Path2D('M-15 5.500C2 5 18 .5 29.500 -5.500'),
  gloss:new Path2D('M-32 -10C-33 -20 -27 -28 -16 -32.500')
}
// A sewn button seen a little from the side: dark rim, white face, two threads in an X.
function button(c,x,y,rx,ry,shut=0){
  c.save();c.translate(x,y);c.scale(rx/10,ry/10*(1-shut))
  const o=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
  o(13.2,INK);o(10,'#ffffff')
  c.beginPath();c.arc(0,0,10,.15,PI-.15);c.bezierCurveTo(-7,7.2,7,7.2,9.88,1.49);c.fillStyle='#cfd6e0';c.fill()
  c.strokeStyle='#c3cad6';c.lineWidth=.9;c.beginPath();c.arc(0,0,7.7,0,TAU);c.stroke()
  c.strokeStyle=INK;c.lineWidth=3.3;c.beginPath();c.moveTo(-3.9,-3.9);c.lineTo(3.9,3.9);c.moveTo(3.9,-3.9);c.lineTo(-3.9,3.9);c.stroke()
  c.restore()
}

// ---- Time ------------------------------------------------------------------
const clamp=x=>max(0,min(1,x)),ramp=(t,a,b)=>clamp((t-a)/(b-a)),sm=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)}
const spring=(x,d,f)=>x<=0?0:1-exp(-d*x)*cos(f*x),stay=(q,a,b,x,y)=>sm(q,a,b)-sm(q,x,y)
const lapse=(now,from,span)=>{const q=(now-from)/span;return q<0?0:q-Math.floor(q)}
const OX=38,OY=91,LAND_AT=.085,DROP=.42,HOVER=66
// The old logo under the hat: pressed to two thirds, hopping twice, then a ball that is carried up,
// hovers for a moment and is dropped into the word. The shader works with the same numbers.
const BUMPS=[[LAND_AT,.30],[.185,.2],[.255,.24]]
const jump=t=>{const x=(t-.115)/.07,up=x>0&&x<2,z=1-.32*sm(t,LAND_AT,LAND_AT+.03);let q=0;for(const [b,a] of BUMPS)if(t>b)q+=a*exp(-(t-b)*38)*sin((t-b)*70);return{z,hop:up?17*abs(sin(PI*x)):0,lean:up?.085*sin(PI*x):0,wind:up?sin(TAU*(x%1)):0,q}}
const ball=t=>{const {z}=jump(t),up=sm(t,.285,.365),down=ramp(t,.397,DROP)**2;return{x:mix(60,OX,up),y:mix(mix(168-83*z,HOVER,up),OY,down),r:mix(104*z,28,sm(t,.25,.345))}}
const THROW=u=>[mix(-74,60,u)+30*sin(PI*u),mix(124,14,u)-34*sin(PI*u)]
const under=new Path2D('M-38 104C-20 116 10 123 45 124C90 125 125 120 160 108V190H-38Z'),DEEP_AT=62

// ---- Drawing ---------------------------------------------------------------
// Colours go straight to the context: the dark outlines carry the artwork on both pages.
export function paint({c},t,now=t){
  if(t<.004)return
  c.lineJoin='round';c.lineCap='round'
  const F=(p,col)=>{c.fillStyle=col;c.fill(p,'evenodd')},K=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
  const put=(x,y,a,sx,sy,f)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);f();c.restore()}
  const fall=(y0,y1,...st)=>{const g=c.createLinearGradient(0,y0,0,y1);st.forEach(([k,col])=>g.addColorStop(k,col));return g}

  // now and then the ears wind up, turn into a propeller, and the hat hovers for a moment
  const q=lapse(now,.86,1.9),bye=stay(t,.79,.86,.93,1)
  const coil=stay(q,.03,.10,.11,.15),fly=stay(q,.11,.17,.45,.52),dip=q>.52?exp(-(q-.52)*26)*sin((q-.52)*60):0,psi=q*62
  const after=t-DROP,shock=after>0?exp(-after*34)*sin(after*72)*.42:0
  const press=shock+.13*dip+.05*coil,blink=max(stay(q,.60,.615,.625,.645),stay(q,.67,.685,.69,.71),stay(t,.455,.47,.475,.49))

  // The keel: STUDIO is the front of a long dark block that comes out from under the ribbon.
  if(t>.455){
    const out=WORD.map((l,i)=>spring(t-.462-.014*i,19,26))
    c.save();c.clip(under)
    WORD.forEach((l,i)=>{const back=1-out[i],d=DEEP_AT*(1-max(0,back));if(d<2)return;put(-.55*DEEP_AT*back,-.83*DEEP_AT*back,0,1,1,()=>wall(c,l.rings[0],-.55*d,-.83*d,(nx,ny)=>nx<-.6?'#3d3f44':ny<-.8?'#171a22':'#282a30'))})
    const each=f=>WORD.forEach((l,i)=>{const back=1-out[i],hop=-1.7*max(0,sin(now*7.4-i*.55))**3*sm(t,.66,.76);put(-.55*DEEP_AT*back,-.83*DEEP_AT*back+hop,0,1,1,()=>f(l))})
    each(l=>K(l.path,'#8993a3',5.6));each(l=>K(l.path,INK,4.9))
    each(l=>{
      for(const r of l.rings)wall(c,r,-1.3,-1.9,nx=>nx<-.6?'#1586b8':'#1b9fd2')
      F(l.path,fall(l.q[0][1],l.q[2][1],[0,'#5cf8ff'],[.5,'#17ecff'],[1,'#05cfe8']))
      c.save();c.clip(l.path,'evenodd');c.translate(.75,.95);K(l.path,'#d9feff',.75);c.restore()
    })
    c.restore()
  }

  // SORA: dark plates, slabs that spring up from their feet, and the globe
  const pops=[.428,.446,.470].map(a=>spring(t-a,20,33)),foot=[116,120,119]
  const slab=f=>BIG.forEach((l,i)=>{if(pops[i]>.01){const s=pops[i],nod=.018*sin(now*5.2+i*1.7)*sm(t,.62,.74)+.06*(1-s)*(i?1:-1);put(OX+[-49,47,88][i],foot[i],nod,1+.35*(1-s)*(s<1?1:.6),max(.02,s),()=>{c.translate(-OX-[-49,47,88][i],-foot[i]);f(l)})}})
  const b=ball(t),wipe=ramp(t,.30,.368),ring=new Path2D(),bx=t<DROP?b.x:OX,by=t<DROP?b.y:OY,br=t<DROP?b.r:28
  ring.arc(0,0,28,0,TAU)
  const earth=f=>put(bx,by+28*press,0,br/28*(1+.7*press),br/28*(1-press),f)
  slab(l=>K(l.path,'#8993a3',6));if(t>.35)earth(()=>K(ring,'#8993a3',6*sm(t,.35,.375)))
  slab(l=>K(l.path,PLATE,5.3));if(t>.35)earth(()=>K(ring,PLATE,5.3*sm(t,.35,.375)))
  slab(l=>{
    for(const r of l.rings)wall(c,r,2.1,2.3,(nx,ny)=>ny>.6?l.down:l.right)
    F(l.path,fall(l.q[0][1],l.q[2][1],[0,l.face],[.6,l.face],[1,l.low]))
    c.save();c.clip(l.path,'evenodd');c.translate(1,1.15);K(l.path,l.lit,.95);c.restore()
  })
  if(wipe>0)earth(()=>{c.save();c.beginPath();c.rect(-40,-30,80,60*wipe);c.clip();F(ring,'#ffffff');globe(c,26.4,now*2.1+.5+7*(1-sm(t,.30,.46)));c.restore()
    if(wipe<1){c.strokeStyle='#ffe27a';c.lineWidth=1.6;c.beginPath();const y=-30+60*wipe,w=Math.sqrt(max(0,784-y*y));c.moveTo(-w,y);c.quadraticCurveTo(0,y+5,w,y);c.stroke()}})

  // The ribbon under the word is pulled out of the bow at the neck of the globe.
  const pull=min(1.02,spring(t-.432,15,14))
  if(pull>.02){
    const rib=([a,b,d,e],w,wave)=>{const rows=[],n=26
      for(let i=0;i<=n;i++){const u=i/n*min(1,pull),k=1-u,at=j=>k*k*k*a[j]+3*k*k*u*b[j]+3*k*u*u*d[j]+u*u*u*e[j];rows.push([at(0),at(1)+wave*u*u*sin(now*6.4-u*4),w*(1-(i/n)**2.4)+.15])}
      return along(rows)}
    const sides=[rib([[OX,123],[4,126],[-46,114],[-29,100]],3,1.5),rib([[OX,123],[90,128],[140,120],[149,104]],3,1.8)]
    for(const p of sides)K(p,INK,4.4)
    for(const p of sides)F(p,RED)
  }

  // --- where the hat is: thrown, on the head of the old logo, on the ball, on the globe
  let hx,hy,ha,hs=.86,mode=0,turn=0,wind=0,phase=now*40
  if(t<LAND_AT){
    const u=ramp(t,.004,LAND_AT);[hx,hy]=THROW(u);ha=mix(-.9,0,u);hs=mix(.6,1,u);mode=1;turn=(1-u)*TAU*2
    const trail=[];for(let i=0;i<=20;i++){const v=u-.42*(1-i/20);if(v>0)trail.push([...THROW(v),4.5*i/20*(1-u*.4)])}
    if(trail.length>3){const p=along(trail);K(p,'#e58a00',2.6);F(p,'#ffd43a')}
  }else{
    const j=jump(t),h=154*j.z*(1-j.q),k=sm(t,.245,.31)
    const ox=60+sin(j.lean)*h,oy=168-j.hop-cos(j.lean)*h
    hx=mix(ox,bx+1,k);hy=mix(oy,by-br*.9+40*press,k);ha=mix(j.lean,mix(.05*sin(t*150),-.17,sm(t,.40,.43)),k);hs=mix(1,.86,sm(t,LAND_AT,LAND_AT+.04))
    mode=max(1-sm(t,LAND_AT,LAND_AT+.035),stay(t,.25,.29,.41,.445));wind=j.wind
  }
  const lift=fly*(17+2.2*sin(now*17))+3*bye
  hy-=lift;ha+=-.10*coil+.10*fly*sin(now*9)-.30*bye;mode=max(mode,fly)
  const face=cos(turn),flick=sm(t,.60,.72)*(1-fly)
  put(hx,hy,ha,hs*(face<0?-1:1)*max(.42,abs(face)),hs*(1-.55*max(0,press)+.1*coil),()=>{
    const drop=t>LAND_AT?exp(-(t-LAND_AT)*22)*sin((t-LAND_AT)*62)*.7:0,land=after>0?exp(-after*17)*sin(after*50)*.6:0
    const ears=[[-15,-30,-.52,-.46,55,8.4,-1],[0,-34,.30,.50,51,8.4,1]]
    if(mode>.35){c.save();c.globalAlpha=.30*mode;c.fillStyle='#ff6a4a';c.beginPath();c.ellipse(-6,-40,58,9,0,0,TAU);c.fill();c.restore()}
    for(const [x,y,a,bend,L,W,d] of ears){
      // a blade that turns about the upright axis, seen from the side: its angle passes through upright, it never flips over
      const blade=cos(psi+phase*.35),side=d*blade,wag=.05*sin(now*5.6+d)*flick+d*(drop+land)+.35*d*dip-.55*coil*d+.42*d*wind
      const angle=mix(a+wag,Math.atan2(side*.993,.12),mode),row=[mix(x,-6,mode),mix(y,-39,mode),angle,mix(bend+1.4*wag+.10*sin(now*5.6-1+d)*flick-1.1*coil*d,side*.12,mode),mix(L,max(12,58*abs(blade)),mode)*(1+.05*coil),W]
      const outer=along(earRows(...row)),inner=along(earRows(...row,.2,1,.5))
      K(outer,INK,5.2);F(outer,RED);F(inner,CREAM)
    }
    K(HAT.crown,INK,5.2);if(face>-.15)K(HAT.visor,INK,5.2)
    F(HAT.crown,fall(-38,8,[0,'#ff2a1a'],[.45,RED],[1,'#cf0603']));if(face>-.15){F(HAT.visor,'#f31a10');F(HAT.under,'#a80503');K(HAT.seam,INK,2)}
    K(HAT.gloss,PINK,1.3)
    if(face>.1){button(c,17,-20,6.8,11.2,blink);button(c,1,-17,9,12.4,blink)}
  })

  // the bow of the globe
  const tie=spring(t-.422,30,44)
  if(tie>0)put(OX,OY+31+9*press,.05*sin(now*5.1)*sm(t,.62,.74),tie,tie,()=>{
    const loop=new Path2D('M0 0C-4 -9 -15 -11 -18 -6C-20 -1 -19 6 -15 8C-10 9 -4 5 0 0Z'),knot=new Path2D()
    for(const d of [-1,1])put(0,0,0,d,1,()=>{K(loop,INK,4.4);F(loop,RED);c.beginPath();c.moveTo(-5,-1.5);c.quadraticCurveTo(-10,-3.5,-14,-3);c.strokeStyle=DEEP;c.lineWidth=1.1;c.stroke()})
    knot.ellipse(0,0,4.2,4.8,0,0,TAU);K(knot,INK,3.6);F(knot,'#ffcf1c')
  })

  // what flies off when it lands: little cubes, and stars where the globe comes down
  const burst=(x,y,at,n,far,kind)=>{const k=(t-at)/.11;if(k<=0||k>=1)return
    for(let i=0;i<n;i++){const a=-PI*(.06+.88*(i+.5)/n),v=far*(.7+.45*((i*7)%5)/5),e=1-(1-k)**2.2,X=x+cos(a)*v*e*1.25,Y=y+sin(a)*v*e+34*k*k,r=(kind?5.2:4.2)*(1-k*k)
      put(X,Y,i+k*7,r/5,r/5,()=>{const p=new Path2D();if(kind)for(let j=0;j<10;j++){const z=j%2?2.6:6;p.lineTo(z*sin(j*PI/5),-z*cos(j*PI/5))}else p.rect(-3.4,-3.4,6.8,6.8);p.closePath();K(p,INK,2.4);F(p,i%3?(kind?'#ffd83a':'#ffb31c'):'#fff6cf')})}}
  burst(60,20,LAND_AT,9,62,0);burst(OX,OY+20,DROP,10,58,1)
}
// The same without WebGL: pressed, hopping, then turning on the spot as a ball under the hat.
export function enter2d(c,from,to,k,light){
  const t=k*overlap,w=c.canvas.width,j=jump(t),b=ball(t),r=sm(t,.25,.345)
  c.save();c.scale(w/192,w/192);c.translate(36,11);c.globalAlpha=1-sm(t,.36,.38)
  if(r>0){c.beginPath();c.arc(b.x,b.y,b.r*.98,0,TAU);c.clip();c.save();c.globalAlpha*=r;c.fillStyle=light?'#59636f':'#4a5260';c.fill();c.restore()}
  c.translate(b.x,b.y);c.scale(b.r/104,b.r/104);c.translate(-60,-85)
  c.translate(60,168-j.hop/j.z);c.rotate(j.lean);c.scale((1+.5*j.q)*cos(r*PI*4),1-j.q);c.translate(-60,-168)
  c.drawImage(from,-36,-11,192,192);c.restore();c.drawImage(to,0,0)
}
export const shader=`
vec4 marioLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*192.-vec2(36.,11.);
 vec3 c=a.rgb/max(a.a,.001);
 // enamelled blocks: a gloss runs over the faces of the letters, never over the felt
 float sat1=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
 float word=smoothstep(.55,.75,sat1)*smoothstep(64.,74.,q.y+.10*q.x)*smoothstep(.02,.10,length(q-vec2(38.,91.))-28.5);
 float run=mix(-70.,330.,lap(.80,1.45)),band=exp(-sq((q.x+.62*q.y-run)/9.))+.5*exp(-sq((q.x+.62*q.y-run-17.)/3.2));
 c+=word*band*.55*step(.62,t);
 // the felt hat and the globe are round
 vec2 g=slope(tex,uv,3.4);
 float felt=smoothstep(.55,.7,c.r-c.g)*(1.-smoothstep(62.,74.,q.y));
 c*=1.+felt*.16*dot(g,vec2(-.6,-.8));
 float d=length(q-vec2(38.,91.))/28.,ball1=step(.42,t)*(1.-smoothstep(.93,.95,d))*smoothstep(.3,.5,c.g);
 c+=ball1*.22*exp(-dot(q-vec2(29.,82.),q-vec2(29.,82.))/60.);
 return vec4(c*a.a,a.a);
}
vec4 marioCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=marioLayer(liveMap,uv,t);
 if(t>.38)return live;
 float x=(t-.115)/.07,air=step(0.,x)*step(x,2.),z=1.-.32*smoothstep(.085,.115,t),hop=air*17.*abs(sin(3.14159*x))/z,lean=air*.085*sin(3.14159*x),s=0.;
 s+=step(.085,t)*.30*exp(-(t-.085)*38.)*sin((t-.085)*70.);
 s+=step(.185,t)*.20*exp(-(t-.185)*38.)*sin((t-.185)*70.);
 s+=step(.255,t)*.24*exp(-(t-.255)*38.)*sin((t-.255)*70.);
 // the ball it curls into
 float r=smoothstep(.25,.345,t),m=smoothstep(.285,.365,t);
 vec2 mid=vec2(mix(60.,38.,m),mix(168.-83.*z,66.,m));
 vec2 v=(p-mid)/mix(104.*z,28.,r);
 float cap=length(v),lon=asin(clamp(v.x/sqrt(max(.02,1.-v.y*v.y)),-1.,1.))/1.5708;
 vec2 o=vec2(mix(v.x,lon,r)+2.6*r*r,mix(v.y,asin(clamp(v.y,-1.,1.))/1.5708,r*.7));
 if(r>0.)o.x=mod(o.x+1.,2.)-1.;
 o=vec2(60.,85.)+o*104.;
 vec2 f=o-vec2(60.,168.-hop);f=vec2(cos(lean)*f.x+sin(lean)*f.y,cos(lean)*f.y-sin(lean)*f.x)/vec2(1.+.5*s,1.-s);
 vec2 st=(f+vec2(60.,168.)+vec2(36.,11.))/192.;
 vec2 e=smoothstep(vec2(0.),vec2(.01),st)*smoothstep(vec2(1.),vec2(.99),st);
 vec4 old=textureLod(prevMap,st,1.4*r)*e.x*e.y;
 // possessed: gold runs along its edges
 float gold=smoothstep(.085,.10,t)*(1.-smoothstep(.13,.30,t));
 float rim=length(slope(prevMap,st,2.6));
 old=energy(old,vec3(1.,.72,.12),gold*(rim*1.5+.18*old.a)*e.x*e.y);
 if(r>0.){
  vec4 mean=textureLod(prevMap,vec2(.5),7.);vec3 base=mean.rgb/max(mean.a,.02);
  float full=smoothstep(.265,.335,t);
  old=vec4(old.rgb+base*.62*(1.-old.a)*full,mix(old.a,1.,full));
  old.rgb*=1.-.45*r*cap*cap;
  old*=1.-smoothstep(.975,1.,cap);
 }
 return live+old*(1.-live.a);
}
`
