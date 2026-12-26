// Scarlet Nexus, second version: two red cables tie themselves into a rabbit. The way they take is fixed (paint/scarlet_way.py); a cable looks the same all along, so it runs along its way by growing at the tip.
// Cables, glass letters, plugs and the things from the street: Blender, paint/scarlet_set.py; put together in paint/scarlet_pack.py.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,sprites,put,chip} from '../kit.js'
import {table} from '../tables/scarlet.js'
import {INS,ALL,WAYS} from '../tables/scarlet-way.js'
export const maps={sheet:new URL('../../../assets/marks/scarlet.webp',import.meta.url).href}
export const notes={
 idea:'两根红色线缆从画面底下窜上来，沿着自己的走线绕，绕成领结、脸和两只耳朵，在额头上接到一起，卡扣一扣，就是一只兔子。门牙是插头的两片插脚，眼睛是两只红灯。旧标志先被四根飞来的插头扎住，往四个角扯，扯成四块拖走。字是边缘导光的紫色亚克力灯牌，从底座的缝里升起来，线尾插进底座才通电，电从底下亮到顶。停住以后电流一趟一趟沿着线往上跑，跑到额头，眼睛一亮，街上的路锥、凸面镜、井盖和贩卖机就被念力抓起来，左右互扔。离场是拔线：线尾先从底座抽出来，灯全灭，浮着的东西失去念力往下掉，耳朵和领结像鞋带一样被抽进结里，最后线从底下抽走。',
 research:'绯红结系讲的是一群能用念力搬东西的年轻人，他们彼此用一根根红色的线连接，借用对方的能力。街道上到处是路锥、井盖、贩卖机，主角随手抓起来就扔。画面是近未来的城市，黑白底色上压着大红，广告牌和全息影像都是冷的紫蓝色。标题是带尖角的几何体字，这里没有照着写，字的走线改成了和线缆一样拐弯的圆角线。',
 sources:['https://www.bandainamcoent.com/games/scarlet-nexus','https://store.steampowered.com/app/775500/SCARLET_NEXUS/']
}
export const overlap=.172
export const legibleAt=.475
export const rest=.62
const {sin,cos,PI,abs,exp,max,min,floor,hypot,atan2}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
// ---- the two cables: where their ways lead, and which piece lies where
const WAY=WAYS.map(v=>{const st=(v.b-v.a)/v.n;return s=>{const f=clamp((s-v.a)/st,0,v.n-1e-4),i=floor(f),k=f-i,g=q=>q[i]+(q[i+1]-q[i])*k;return[g(v.x),g(v.y),g(v.r),g(v.d)]}})
const A=WAYS[0].a,B=WAYS[0].b,DOOR=A+72,CUT=i=>i<INS?A-A*i/INS:B*(i-INS)/(ALL-INS)
// it passes the middle three times: into the bow, out of it, and over the forehead into the ear
const MID=[];for(let s=300;s<B-20;s+=2)if((WAY[0](s)[0]<400)!==(WAY[0](s+2)[0]<400))MID.push(s+1)
const [C1,C2,C3]=MID,group=s=>s<C1?0:s<C2?1:s<C3?2:3
const PIECES=[];for(const k of [0,1])for(let i=0;i<ALL;i++){const key='ab'[k]+String(i).padStart(2,'0');if(table[key]){const s0=CUT(i),s1=CUT(i+1),m=(s0+s1)/2;PIECES.push({key,sh:table[key+'s']?key+'s':null,k,s0,s1,m,d:WAY[k](m)[3],g:group(m)})}}
PIECES.sort((p,q)=>p.d-q.d)
const KNOT=[[0,0],[400,466],[400,462],[400,226]]
// ---- the word
const SZ=1.36,SPAN={S:92,O:96,R:94,A:96},X0={};{let x=400-(92+96+94+96+27)*SZ/2;for(const k of 'SORA'){X0[k]=x;x+=(SPAN[k]+9)*SZ}}
// ---- what floats around it
const SPOT=[[148,172],[652,196],[116,380],[694,392]],KIND=['cone','dish','lid','shop'],FROM=[[30,940],[780,940],[-130,720],[940,700]],COME=[.330,.345,.360,.375]
const EVERY=1.15,GRAB=.50,LAND=.75
// ---- the four plugs that tear the old logo apart: where they stab, and where they pull (the shader knows the same numbers)
const PLUG=[[250,246],[566,226],[236,590],[584,604]],PULL=[[-.72,-.69],[.70,-.71],[-.76,.65],[.74,.67]],STAB=i=>.034+.009*i,TEAR=.112
const drawn=(t,i)=>64*S(t,.066+.002*i,TEAR+.004),gone=t=>{const v=max(0,t-TEAR);return 1700*v+212000*v*v}
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1)*.85,first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),day=T.light,settled=first?0:S(w,0,.8)*calm
 const b=(f,p)=>(first?0:sin(w*f+p)-sin(p))*calm
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.36)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 // ==== what goes on: a current runs up the cables, the eyes light up, two things change places. Nothing new begins once it leaves
 const left=now-(L>0?t-rest:0),started=!first&&left>=rest+.06,e=started?floor((left-rest-.06)/EVERY):-1,q0=started?since(left,rest+.06,EVERY):-1,q=q0>GRAB-.02&&q0<1?q0+(now-left):q0
 const think=q<0?0:(S(q,.42,.50)*(1-S(q,.62,.86)))*calm
 // ==== power
 const lit=first?S(t,.418,.442):1-S(L,.085,.13),halo=first?S(t,.375,.43):1-S(L,.07,.15)
 if(!day){spr('haloR',.62*halo*(1+.25*think),'lighter')}
 const vio=first?S(t,.448,.49):1-S(L,.05,.12);spr('haloV',(day?.30:.72)*vio*(1+.10*settled*sin(w*3.1)),day?undefined:'lighter')
 // ==== the things from the street
 const things=KIND.map((k,i)=>{
  const pr=i>>1,sw=e<0?0:pr?(e>>1)%2:((e+1)>>1)%2,at=pr*2+((i&1)^sw),P=SPOT[at];let x=P[0]+5*b(1.9+.2*i,i),y=P[1]+8*b(2.5+.22*i,i*1.7),r=.10*b(1.7+.2*i,i*.8),f=0,front=true,hold=.9,trail=null
  if(first){const m=ramp(t,COME[i],COME[i]+.105);if(m<=0)return null;const z=out(m,2.6);x=lerp(FROM[i][0],P[0],z);y=lerp(FROM[i][1],P[1],z);r=(1-z)*(i%2?-2.6:2.6);f=floor((1-m)*20)%16;hold=.9*S(m,.4,1)+.5*bump(m,.55,1)}
  else if(e>=0&&pr===e%2){
   const Q=SPOT[at^1],m=ramp(q,GRAB,LAND),z=S(m,0,1),right=Q[0]>P[0],arc=right?(pr?-50:-56):(pr?112:36),wind=-13*bump(q,GRAB-.09,GRAB+.05)*calm,dir=right?1:-1,place=v=>[lerp(P[0],Q[0],v),lerp(P[1],Q[1],v)+arc*sin(PI*v)]
   const [px,py]=place(z);x+=px-P[0]+dir*(wind+17*hit(q,LAND-.015,.07,30));y+=py-P[1];f=m>0&&m<1?floor(z*16)%16:0;front=!right;hold=.9+1.1*think;if(m>0&&m<1)trail=[.05,.10,.16,.23].map(d=>[...place(S(max(0,m-d),0,1)),m-d>0?1:0])
  }
  const z0=.075+.028*[1,3,0,2][i],fall=max(0,L-z0);if(fall>0){y+=8200*fall*fall;x+=fall*(i%2?60:-60);r+=(i%2?-1:1)*(2.2*fall+9*fall*fall);f=floor(fall*40)%16}
  return y>890?null:{k,i,x,y,r,f,front,hold:hold*(1-S(L,.03,.085)),trail}
 })
 const things_=front=>{for(const o of things)if(o&&o.front===front){
  if(o.trail)o.trail.forEach(([x,y,a],n)=>glow(x,y,46-6*n,a*(day?.16:.30)*(1-n*.2),'140,84,255'))
  glow(o.x,o.y,o.i===3?88:74,(day?.26:.34)*o.hold,'132,78,255');chip(c,spr,o.k+o.f,o.x,o.y,1,o.r)
 }}
 things_(false)
 // ==== the rabbit moves: ears, bow, muzzle; when it is unplugged, the loops are drawn into their knots like a shoelace
 const kick=(a,d,f)=>first?hit(t,.412,.022,110)*a:hit(q,a>0?.52:.56,d,f)*a*calm,gone_=(a,z)=>{const m=ramp(L,a,a+z);return 1-m*m*(1.5-.5*m)}
 const lift=first?5*hit(t,.412,.018,120):2.6*b(2.3,.9)-5*think,earS=[gone_(.135,.15),gone_(.185,.15)],ringS=gone_(.315,.15),bowS=[gone_(.365,.12),gone_(.40,.12)]
 const top=things.find(o=>o&&o.front&&o.trail&&o.i<2),nudge=top?-.085*exp(-(((top.x-400)/120)**2)):0
 const earR=[.022*b(2.9,0)+kick(.07,.12,27)+nudge+.05*S(L,.03,.13),-.022*b(2.6,1.4)-kick(.07,.12,25)+nudge-.05*S(L,.05,.17)],bowR=[.026*b(3.3,.6)+kick(.06,.10,30),-.026*b(3.1,1.2)-kick(.06,.10,28)]
 const pose=(g,k)=>{ // g: 1 bow, 2 ring, 3 ear
  if(!g)return;c.translate(0,lift);const s=g===3?earS[k]:g===2?ringS:bowS[k],r=g===3?earR[k]:g===1?bowR[k]:0,[x,y]=KNOT[g];if(r||s<1){c.translate(x,y);if(r)c.rotate(r);if(s<1)c.scale(max(.001,s),max(.001,s));c.translate(-x,-y)}
 }
 // how far each cable has come, and where it ends below
 const run=k=>{const m=ramp(t,.124+.012*k,.392+.012*k);return lerp(DOOR,B,lerp(m,S(m,0,1),.62))},back_=ramp(L,.49,.80),to=[0,1].map(k=>first?run(k):L<.47?B:lerp(C1,A,back_*back_*(1.4-.4*back_))),from=first?lerp(A,0,ramp(t,.386,.418)**2):lerp(0,A,1-(1-ramp(L,.02,.10))**2)
 // the plates in the head and the ears switch on like a screen
 {const m=(first?S(t,.408,.436):1-S(L,.10,.17));if(m>0){for(const k of [0,1]){const n=k?'filmL':'filmR',h=table[n];c.save();pose(3,k);if(m<1){c.beginPath();c.rect(0,h[5]+h[7]*(1-m),800,h[7]*m);c.clip()}if(earS[k]>.03)spr(n);c.restore()}
  c.save();c.translate(0,lift);if(m<1){c.beginPath();c.rect(0,338-100*m,800,200*m);c.clip()}spr('disc');if(m<1){spr('disc',1-m,'lighter')}c.restore()}}
 const shade=first?S(t,.404,.426):1-S(L,.10,.16),sparks=[]
 if(first&&t>.42&&t<.505)sparks.push([B*ramp(t,.422,.50),1]);if(q>=0&&q<GRAB)sparks.push([B*min(1,q/.47),calm*S(q,0,.03)*(1-S(q,.44,GRAB))]);if(L>.03&&L<.34)for(let j=0;j<3;j++){const m=ramp(L,.04+.055*j,.20+.055*j);if(m>0&&m<1)sparks.push([lerp(B,A,m),.8])}
 const half=(p,sg)=>{c.translate(p[0],p[1]);c.rotate(p[2]);c.beginPath();c.rect(sg>0?-120:0,-44,120,88);c.clip();c.rotate(-p[2]);c.translate(-p[0],-p[1])}
 const heads=[0,1].map(k=>to[k]>A+1&&to[k]<B-1?WAY[k](to[k]):null),plug=k=>{const p=heads[k];heads[k]=null;c.save();c.translate(p[0],p[1]);c.rotate(p[2]+PI/2);c.translate(-400,-392);spr('tip');c.restore()}
 const tipped=[false,false]
 if(t>.122)for(const p of PIECES){
  for(const k of [0,1])if(heads[k]&&tipped[k]&&p.d>heads[k][3]+.004)plug(k)
  if(p.s0<=to[p.k]&&p.s1>=to[p.k])tipped[p.k]=true
  if(p.s1<=from||p.s0>=to[p.k])continue
  const s=p.g===3?earS[p.k]:p.g===2?ringS:p.g===1?bowS[p.k]:1;if(s<.03)continue
  c.save();pose(p.g,p.k);if(p.s0<from-.01)half(WAY[p.k](from),-1);if(p.s1>to[p.k]+.01)half(WAY[p.k](to[p.k]),1)
  if(p.sh&&shade>.99)spr(p.sh);else{spr(p.key);if(p.sh)spr(p.sh,shade)}
  let a=0;for(const [s,f] of sparks)a+=f*exp(-(((p.m-s)/50)**2));if(a>.02)spr(p.key,.85*min(1,a),'lighter')
  c.restore()
 }
 for(const k of [0,1])if(heads[k])plug(k)
 // the lower ends: the same coupling, turned round
 if(from>A+1&&from<-2)for(const k of [0,1]){const p=WAY[k](from);c.save();c.translate(p[0],p[1]);c.rotate(p[2]-PI/2);c.translate(-400,-392);spr('tip');c.restore()}
 // the head of the current: white, with a red tail
 if(sparks.length){c.save();if(!day)c.globalCompositeOperation='lighter';c.lineCap='round';for(const [s,f] of sparks)for(const k of [0,1]){const g=group(s);if((g===3?earS[k]:g===2?ringS:g===1?bowS[k]:1)<.6||s<from||s>to[k])continue;c.save();pose(g,k);for(let n=0;n<7;n++){const s1=s-n*9,s0=s1-9;if(s0<from)break;const p=WAY[k](s1),o=WAY[k](s0);for(const [wd,al,cl] of [[9,.20,'255,70,90'],[2.8,.95,'255,226,232']]){c.globalAlpha=f*al*(1-n/7);c.strokeStyle=`rgb(${cl})`;c.lineWidth=wd*(1-n/12);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(o[0],o[1]);c.stroke()}}c.restore()}c.restore()}
 // ==== the sign: glass letters come up out of the slot; when the cables are plugged in, light runs up in them
 const drop=max(0,L-.655),bx=drop*-40,by=(first?142*(1-back(ramp(t,.296,.358),1.1))+4*hit(t,.418,.012,150):5400*drop*drop),br=-drop*.5
 if((!first||t>.296)&&by<140){
  c.save();c.translate(400+bx,725+by);c.rotate(br);c.translate(-400,-725)
  for(let n=0;n<4;n++){
   const k='SORA'[n],h=table[k],m=first?ramp(t,.352+.011*n,.352+.011*n+.052):1-ramp(L,.20+.036*(3-n),.20+.036*(3-n)+.10),up=first?back(m,1.0):m*m*0+1-(1-m)**2;if(m<=0)continue
   const y=(1-up)*160,o=[0,2,3,1][n],p=first?S(t,.438+.006*(o>1?o-2:o)+.006*(n===1||n===2?1:0),.470+.006*(n===1||n===2?1:0)):1-S(L,.045+.012*n,.115+.012*n),Y=h[5]+h[7]*(1-p)
   c.save();c.beginPath();c.rect(0,300,800,402);c.clip();c.translate(0,y)
   if(p<1)spr('u'+k)
   if(p>0){if(p<1){c.beginPath();c.rect(0,Y,800,h[7]);c.clip()}spr(k);const a=.20*settled*max(0,sin(w*3.6-n*.95))+(first?.55*bump(t,.452+.006*n,.54):0)+.16*think;if(a>.01)spr(k,a,'lighter')}
   c.restore()
   if(p>0&&p<1){c.save();c.beginPath();c.rect(0,300,800,402);c.clip();c.beginPath();c.rect(0,Y+y-5,800,10);c.clip();c.translate(0,y);spr(k,1,'lighter');c.restore()}
  }
  spr('base0');if(lit>0){if(lit<1){c.save();c.beginPath();if(first){c.rect(0,640,400*lit,160);c.rect(800-400*lit,640,400*lit,160)}else{const h=400*lit;c.rect(0,640,h,160);c.rect(800-h,640,h,160)}c.clip();spr('base');c.restore()}else spr('base')}
  c.restore()
 }
 // ==== eyes, muzzle, clamp: all hang from the clamp, and fall with it
 {const f=max(0,L-.30),fy=6400*f*f,fr=.5*f+2.5*f*f
  if(fy<700&&(!first||t>.374)){
   c.save();c.translate(400,260+lift+fy);c.rotate(fr);c.translate(-400,-260)
   const look=top||things.find(o=>o&&o.front&&o.trail),lx=look?clamp((look.x-400)/260,-1,1)*4.5:0,ly=look?clamp((look.y-322)/200,-1,1)*3:0,ease=look?bump(q,GRAB,LAND):0
   for(const [d,E,X] of [[-1,'L',351],[1,'R',449]]){
    const m=first?back(ramp(t,.424+.006*(d+1),.456+.006*(d+1)),1.5):1;if(first&&m<=0)continue
    const sw=d*.020*b(2.7,.4+d)+.03*d*kick(1,.10,30)*.6,o=[400+d*18,250];c.save();c.translate(-d*44*(1-m),-74*(1-m));c.translate(...o);c.rotate(sw);c.scale(.5+.5*m,.5+.5*m);c.translate(-o[0],-o[1]);spr('eye'+E)
    const bl=q>.88&&q<.99?1-.92*bump(q,.88,.99):1,sy=(first?back(ramp(t,.496+.006*(d+1),.524+.006*(d+1)),1.2):1-S(L,.05,.095))*bl;if(sy>.02){c.save();c.translate(X+lx*ease,322+ly*ease);c.scale(1,sy);c.translate(-X,-322);spr('iris'+E);const a=.75*think+(first?.7*bump(t,.505,.575):0);if(a>.01)spr('iris'+E,a,'lighter');c.restore()}
    c.restore()
   }
   {const z=t-.414,m=first?(z<=0?0:1-exp(-z/.020)*cos(z*92)):1;if(m>0){c.save();c.beginPath();c.rect(280,244,240,300);c.clip();c.translate(400,243);c.rotate(.030*b(3.0,.3)+.05*kick(1,.14,24));c.scale(1,m>1?1+(m-1)*.5:1);c.translate(-400,-243-164*max(0,1-m));spr('muzzle');c.restore()}}
   {const m=first?ramp(t,.374,.412):1;put(c,spr,'clamp',{y:-300*(1-m*m)})}
   c.restore()
  }
 }
 // ---- the clip of the bow comes from the front
 {const m=first?ramp(t,.386,.414):1,f=max(0,L-.475),fy=6000*f*f;if(m>0&&fy<420)put(c,spr,'clip',{y:lift*(1-S(L,.3,.45))+fy,r:-5*f,s:1+1.7*(1-m)**2,o:[400,468],a:S(m,0,.35)})}
 things_(true)
 // ==== arriving: four plugs stab the old logo and tear it apart
 if(first&&t<.185)for(let i=0;i<4;i++){
  const at=STAB(i),m=ramp(t,at-.030,at);if(m<=0)continue
  const [px,py]=PLUG[i],[dx,dy]=PULL[i],an=atan2(-dy,-dx),far=drawn(t,i)+gone(t),fly=640*(1-m)**1.25,sh=.05*hit(t,at,.010,150)*(i%2?1:-1)
  if(far>900)continue
  c.save();c.translate(px+dx*far,py+dy*far);c.rotate(an+sh)
  if(m>=1&&t<TEAR+.03){c.save();c.scale(1,.42);c.fillStyle=rad(c,0,0,24,[0,'rgba(0,0,0,.65)'],[.5,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']);c.fillRect(-24,-24,48,48);c.restore()}
  c.beginPath();c.rect(-1500,-60,1500+(m<1?3:0),120);c.clip();c.translate(-438-fly,-400)
  c.save();c.translate(364,400);c.scale(9,1);c.translate(-446,-400);spr('rope');c.restore();spr('jack')
  c.restore()
  glow(px+dx*far,py+dy*far,72,.75*bump(t,at-.002,at+.020)+.35*bump(t,.066,.112),'255,60,70')
 }
 if(first){glow(400,414,190,(day?.24:.55)*bump(t,TEAR-.004,TEAR+.034),'255,66,84')}
}
const V=a=>a.map(([x,y])=>`vec2(${x.toFixed(3)},${y.toFixed(3)})`)
export const shader=`
vec4 scarletLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the old logo hangs on four plugs; it is drawn out towards them like rubber, then it tears into four.
vec2 scarletAt(int i){return i==0?${V(PLUG)[0]}:i==1?${V(PLUG)[1]}:i==2?${V(PLUG)[2]}:${V(PLUG)[3]};}
vec2 scarletTo(int i){return i==0?${V(PULL)[0]}:i==1?${V(PULL)[1]}:i==2?${V(PULL)[2]}:${V(PULL)[3]};}
vec2 scarletPull(vec2 o,float t){vec2 d=vec2(0.);for(int i=0;i<4;i++){vec2 r=o-scarletAt(i);d+=scarletTo(i)*exp(-dot(r,r)/27000.)*64.*smoothstep(.066+.002*float(i),${(TEAR+.004).toFixed(3)},t);}return d;}
vec4 scarletCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=scarletLayer(liveMap,uv,t);vec2 q=uv*800.;float v=max(0.,t-${TEAR.toFixed(3)}),far=1700.*v+212000.*v*v,slack=exp(-v/.022);
 vec2 best=vec2(-9999.);float edge=0.;
 for(int i=0;i<4;i++){
  float a=(i==0||i==3?1.:-1.)*3.6*v,c=cos(a),n=sin(a);vec2 y=q-scarletAt(i)-scarletTo(i)*(far+64.*(1.-slack)*step(.0001,v));y=vec2(c*y.x+n*y.y,-n*y.x+c*y.y)+scarletAt(i);
  vec2 o=y-scarletPull(y-scarletPull(y,t)*slack,t)*slack;
  vec2 g=o+(vec2(noise(o*.031),noise(o*.031+37.))-.5)*74.+(vec2(noise(o*.13+11.),noise(o*.13+71.))-.5)*20.;float mine=distance(g,scarletAt(i)),other=9999.;
  for(int j=0;j<4;j++)if(j!=i)other=min(other,distance(g,scarletAt(j)));
  if(other>=mine){best=o;edge=other-mine;}
 }
 vec2 b=best/800.;vec4 a=textureLod(prevMap,b,0.)*step(0.,min(min(b.x,b.y),min(1.-b.x,1.-b.y)));
 float open=smoothstep(${(TEAR-.012).toFixed(3)},${TEAR.toFixed(3)},t),rim=(1.-smoothstep(1.5,9.,edge))*open;a*=mix(1.,smoothstep(0.,3.,edge),open);a.rgb=mix(a.rgb,vec3(1.,.20,.22)*a.a,rim*.85*exp(-v/.02));
 return s+a*(1.-s.a);
}`
