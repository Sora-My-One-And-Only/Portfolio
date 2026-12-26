// Monster Hunter Wilds, second version: a hunter's helmet made of the skull of a monster, and something looks out of it.
// Skull, horns, fur, feathers, letters: Blender, paint/wilds_set.py; the bank of sand: paint/wilds_sand.py; the storm: paint/wilds_storm.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put,chip} from '../kit.js'
import {table} from '../tables/wilds.js'
export const maps={sheet:new URL('../../../assets/marks/wilds.webp',import.meta.url).href}
export const notes={
 idea:'猎人拿怪物身上的材料拼出来的兔子头盔：兽骨脸、两颗磨旧的门牙，耳朵是一对掏空染红的兽角，右边那只断过，用铁片和皮绳接了回去；肩上是带刺的鳞甲和毛领，领结是两把骑乘鸟的羽毛，中间扣一颗獠牙。字是大剑一样打出来的铁字，磨亮的刃口，里面嵌一圈金线。旧标志先被风刮走，沙暴从左边压过来盖住整个画面；里面一片昏黑，雷光一闪，照出一个长角的影子，两只眼睛先亮起来。沙暴过去，四个字像大剑一样一把把插进沙里。停住以后风一阵阵吹着毛和羽毛，它眼珠会转、会眨；每隔一阵，雷在两只角之间接上，顺着字里的金线烧过去。离场是它像沙漠里的怪物一样钻进沙里，只露两只耳朵尖划着沙跑掉。',
 research:'荒野讲的是一片天气说变就变的禁地：沙暴里带着雷，暴风里出来的怪物最大。猎人的武器和防具都是把打到的怪物拆了再拼的，骨头、鳞、毛、皮绳、铁钉一眼看得出来。标题是带刺的老式罗马字，一层旧铁一层旧金。会在沙里钻的怪物、角之间接雷的飞龙，都是这片沙漠里最让人记得住的场面。',
 sources:['https://www.monsterhunter.com/wilds/','https://store.steampowered.com/app/2246340/Monster_Hunter_Wilds/']
}
export const overlap=.232
export const legibleAt=.47
export const rest=.68
const {sin,cos,PI,abs,exp,max,min,pow}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
const [EX,EY]=(q=>[q[4]+q[6]/2,q[5]+q[7]/2])(table.eye)
const FRONT=t=>lerp(-90,1010,pow(ramp(t,.012,.158),1.25)),TAIL=t=>lerp(-330,1180,pow(ramp(t,.292,.432),1.15)),LAND=[.372,.398,.424,.450],KEYS='SORA',FOOT=[156,299,461,618]
// ---- a flash between two places: a broken line that finds its way anew
const bolt=(c,x0,y0,x1,y1,seed,a,w=1,day=false,sag=.10)=>{
 if(a<=.01)return;const l=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/l,ny=(x1-x0)/l
 const split=(p,q,k,s)=>{let P=[p,q];for(let v=0,m=k;v<5;v++,m*=.54){const N=[P[0]];for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],d=(rnd(s+v*7,i)-.5)*2*m;N.push([(A[0]+B[0])/2+nx*d,(A[1]+B[1])/2+ny*d],B)}P=N}return P}
 const mid=[(x0+x1)/2-nx*sag*l,(y0+y1)/2-ny*sag*l],P=[...split([x0,y0],mid,l*.075,seed),...split(mid,[x1,y1],l*.075,seed+3).slice(1)],f=9+((seed*5)%7|0),g=34+((seed*3)%9|0)
 const arm=(p,dx,dy,s)=>split(p,[p[0]+dx,p[1]+dy],7,s),ways=[[P,1],[arm(P[f],30,34,seed+20),.55],[arm(P[g],-14,40,seed+31),.5]]
 c.save();c.lineJoin='round';c.lineCap='round';if(!day)c.globalCompositeOperation='lighter'
 for(const [W,A,C] of day?[[9,.10,'#e88a10'],[4.2,.35,'#f0a020'],[1.5,1,'#ffb52e']]:[[20,.045,'#ff9a30'],[11,.075,'#ff9a30'],[5.2,.17,'#ffb04a'],[2.4,.5,'#ffd690'],[1.05,1,'#fffbe8']])for(const [Q,k] of ways){c.globalAlpha=a*A*(k<1?.7:1);c.strokeStyle=C;c.lineWidth=W*w*k;c.beginPath();Q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
 c.restore()
}
let mane // the fur, bent row by row on a canvas of its own: turned with the head afterwards, no row shows
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.09),day=T.light,go=S(w,0,.7)
 const glow=(x,y,r,a,rgb,add=!day)=>{if(a<=.004)return;c.save();if(add)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.35)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const b=(f,p)=>first?0:sin(w*f+p)-sin(p)
 // ==== wind: strong while the storm leaves, then in gusts
 const q0=since(now,rest+.10,2.35),gust=first?1.9*S(t,.30,.36)*(1-S(t,.43,.66)):(q0<0?0:S(q0,0,.35)*(1-S(q0,.65,1.45)))*calm,air=now*7.3,flap=(k,p)=>gust*(.55*sin(air*k+p)+.45*sin(air*k*1.9+p*2.1))
 // ==== thunder: over the horns, then through the gold
 const P=3.3,q1=first?t-.545:since(now,rest+.92,P),arcs=q1>0&&q1<.26,on=(first||L<.02)?1:1-S(L,.0,.10)
 const flash=(q1<0?0:exp(-max(0,q1-.03)/.050)*S(q1,0,.034)+.7*exp(-max(0,q1-.160)/.06)*S(q1,.130,.164))*on
 // ==== the pose of the helmet; what lies in the sand
 let hy=0,hx=0,hr=0,low=0,bank=0,look=[0,0],lid=1,wide=1,alight=1
 if(first){
  hy=-2.5*LAND.reduce((a,p)=>a+hit(t,p,.016,150),0)
  bank=S(t,.255,.29)*(1-S(t,.505,.585))
  alight=S(t,.262,.276);lid=t<.262?0:out(ramp(t,.262,.280),2)*(1-.96*bump(t,.340,.362))*(1-.96*bump(t,.600,.624));look=[lerp(-1,.9,S(t,.29,.40))+lerp(0,-.9,S(t,.47,.50)),.35*S(t,.35,.38)*(1-S(t,.46,.49))]
 }else{
  hy=2.6*b(1.55,.4)*calm*.6;hr=.0045*b(1.15,1.1)*calm
  const m=(now-rest)%6.6,step=(a,e)=>S(m,a,a+.05)*(1-S(m,e,e+.05));look=[(-1*step(.42,1.0)+.95*step(1.0,1.62)-.5*step(3.0,3.7)+.8*step(4.4,5.1))*calm,(.25*step(1.0,1.62)-.7*step(3.0,3.7))*calm]
  lid=1-.97*max(bump(m,.40,.475),bump(m,2.42,2.50),bump(m,2.54,2.61),bump(m,4.36,4.44));wide=1-.42*flash
  if(L>0){bank=S(L,0,.13)*(1-S(L,.62,.80));look=[0,.8*S(L,.02,.08)]}
 }
 // digging: the letters first, then the helmet, which works its way down
 const dig=S(L,.06,.14)*(1-S(L,.55,.62)),sink=[0,1,2,3].map(i=>{const k=ramp(L,.075+.035*[1,0,2,3][i],.335+.035*[1,0,2,3][i]);return 250*k*k*(1.5-.5*k)}),d=ramp(L,.20,.58),dive=560*(d*d*(3-2*d))*(.92+.08*d),run=ramp(L,.615,.945),RX=640*run*run*(1.25-.25*run)
 hx+=dig*7.5*sin(L*46);hr+=dig*.020*sin(L*46+1.1)
 const crest=x=>692-13*sin((x-90)/620*PI)*1.2-6*sin(x*.017+.8)
 // ==== the helmet
 const helmet=()=>{
  c.save();c.translate(hx,hy);c.translate(400,540);c.rotate(hr);c.translate(-400,-540)
  const ear=(k,x,y,r,f)=>{c.save();c.translate(x,y);c.rotate(r);c.translate(-x,-y);f?f():0;spr(k);c.restore()}
  ear('earL',345,262,.011*b(1.3,.7)*calm+.010*gust+.004*flap(1.1,0))
  ear('earR',462,262,.011*b(1.45,2.0)*calm+.012*gust,()=>put(c,spr,'tipR',{r:.028*b(2.1,.6)*calm-.045*gust+.035*flap(1.5,1.2)-.16*dig,o:[508,112]}))
  c.save();c.translate(462,262);c.rotate(.011*b(1.45,2.0)*calm+.012*gust);c.translate(-462,-262);put(c,spr,'loose',{r:.085*b(1.9,.2)*calm-.50*gust+.13*flap(2.3,.4)-.3*S(L,.2,.4),o:[509,130]});c.restore()
  // the fur, row by row: the ends give way to the wind
  {const [sx,sy,sw,sh,x,y,fw,h]=table.fur,m=46,W=Math.ceil((fw+2*m)*u),H=Math.ceil(h*u);if(!mane||mane.width!==W||mane.height!==H)mane=new OffscreenCanvas(W,H);const g=mane.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)
   for(let Y=0;Y<H;Y+=2){const e=min(2,H-Y),q=Y/H,f=pow(max(0,q-.28)/.72,1.7),X=(m+f*(11*gust+5*flap(1.15,-q*4.2)+2.2*b(1.7,-q*2.4)*calm))*u;g.drawImage(img,sx,sy+Y/H*sh,sw,e/H*sh,X,Y,fw*u,e)}
   c.drawImage(mane,x-m,y,W/u,H/u)}
  put(c,spr,'padL',{y:.9*b(1.55,1.3)*calm,r:.008*b(1.55,.9)*calm,o:[224,440]});put(c,spr,'padR',{y:.9*b(1.55,1.9)*calm,r:-.008*b(1.55,.9)*calm,o:[576,440]})
  spr('skull')
  put(c,spr,'charm',{r:.075*b(2.6,.9)*calm-.30*gust+.10*flap(1.7,2)+.10*hit(t,.545,.05,60),o:[251,256]})
  // what looks out of it
  if(lid>.02&&alight>.01)for(const s of [-1,1]){const X=398+s*62.5,Y=349;c.save();c.beginPath();c.ellipse(X,Y,27.5,22,s*-.33,0,TAU);c.clip()
   glow(X+look[0]*7,Y+look[1]*4,44,.34*alight*lid,'255,110,20',true);c.translate(X+look[0]*8,Y+look[1]*5);c.scale(.94*(.5+.5*lid),.94*lid);c.translate(-EX,-EY);c.save();c.globalCompositeOperation='lighter';spr('eye',.95*alight);c.restore();c.restore()
   if(alight){c.save();c.beginPath();c.ellipse(X,Y,27.5,22,s*-.33,0,TAU);c.clip();c.globalAlpha=.8;c.fillStyle=lin(c,0,Y-22,0,Y-3,[0,'rgba(12,6,3,1)'],[1,'rgba(12,6,3,0)']);c.fillRect(X-30,Y-26,60,28);c.restore()}
   glow(X+look[0]*8,Y+look[1]*5,70,.13*alight*lid*(1+.5*flash),'255,120,30')}
  // the bow
  const f=(k,s,i)=>put(c,spr,k,{r:s*((.017*b(1.9+.23*i,i*1.3+(s>0?.6:0)))*calm+(s>0?-.045:.02)*gust*(1+.25*i)+.040*flap(1.6+.2*i,i*1.9+s))+s*(first?.13*(1-back(ramp(t,.40,.47),2.2))*0:0),o:[400,517]})
  for(const i of [3,2,1,0]){f('fL'+'abcd'[i],-1,i);f('fR'+'abcd'[i],1,i)}
  put(c,spr,'knot',{r:.03*b(2.2,.3)*calm+.03*flap(1.3,.8),o:[400,512]})
  c.restore()
 }
 // ==== everything that stands in the sand is cut off below its crest
 const buried=first?t<.60&&bank>0:L>0
 c.save();if(buried&&(L>0)){c.beginPath();c.moveTo(-60,-80);c.lineTo(-60,730);for(let x=0;x<=800;x+=40)c.lineTo(x,min(752,crest(x)+24+60*(1-bank)*(L<.4?1:.0)));c.lineTo(860,730);c.lineTo(860,-80);c.closePath();c.clip()}
 const seen=first?t>.285:run<=0
 if(seen){c.save();c.translate(0,L>0?dive:0);helmet();c.restore()}
 // ==== letters: driven in like great swords
 const word=[]
 for(let i=0;i<4;i++){
  let y=0,r=0,a=1;if(first){const q=t-LAND[i];if(q<-.075)continue;y=q<0?-560*pow(-q/.075,1.55):5.5*hit(t,LAND[i],.013,165);r=q<0?(i%2?-.10:.12)*(-q/.075):.006*hit(t,LAND[i],.02,150);a=S(q,-.075,-.05)}
  y+=sink[i]+(first?0:0);const x=dig*4*sin(L*50+i*1.7)*S(L,.07,.12);if(y<240)word.push(i);put(c,spr,'w'+KEYS[i],{x,y,r:r+S(sink[i],0,200)*(i%2?.10:-.12),o:[FOOT[i],700],a})
 }
 // gold that carries the thunder: it runs from the first letter to the last
 if(q1>.05&&on>0&&t>.47){const [sx,sy,sw,sh,x,y,bw,h]=table.burn,n=44;c.save();if(!day)c.globalCompositeOperation='lighter';const head=lerp(60,860,ramp(q1,.05,.42)),A=c.globalAlpha;for(let i=0;i<n;i++){const X=x+(i+.5)*bw/n,e=head-X,a=S(e,-20,26)*exp(-max(0,e)/210)*(1-S(q1,.55,1.05))+.0;const all=.34*S(e,0,60)*(1-S(q1,.45,1.15)),k=min(1,max(a,all))*on;if(k<.01)continue;c.globalAlpha=A*k*(day?.75:.9);c.drawImage(img,sx+i*sw/n,sy,sw/n,sh,x+i*bw/n,y,bw/n+.02,h)}c.restore()}
 // ==== the strap with the name
 {const k=first?out(ramp(t,.532,.580),2.4):1,a=first?S(t,.532,.538):1,o=first?hit(t,.574,.018,130):0,sy=L>0?250*pow(ramp(L,.05,.26),1.8):0
  if(a>.01&&sy<200){c.save();c.translate(0,sy+1.2*o);const half=178*k;c.save();c.beginPath();c.rect(398-half,690,2*half,90);c.clip();spr('strap',a);c.restore();const g=172*(1-k);put(c,spr,'capL',{x:g+2*o,a});put(c,spr,'capR',{x:-g-2*o,a});c.restore()}}
 // light of the flash on everything
 if(flash>.02&&L<.05&&t>.47)spr('flash',min(.9,flash*(day?.28:.46)),day?undefined:'lighter')
 c.restore()
 if(arcs&&on>0){const k=q1/.26,A=[293,60],B=[524,96];for(let j=0;j<6;j++){const s=j*.044,e=q1-s;if(e<0||e>.060)continue;bolt(c,A[0]+hx,A[1]+hy,B[0]+hx,B[1]+hy,j*13+3,S(e,0,.010)*(1-S(e,.026,.060))*on,1.1-.3*k,day,-.10-.05*rnd(j,5))}glow(293,60,95,.42*flash,'255,190,90');glow(524,98,95,.42*flash,'255,190,90')}
 // ==== sand
 const puff=(x,y,age,life,s,k=0,dx=0)=>{if(age<=0||age>=life)return;const q=age/life;chip(c,spr,k%2?'d2':'d1',x+dx*out(q,2),y-26*s*q,s*(.35+.85*out(q,2)),k*1.7+q*.7,.92*S(q,0,.08)*pow(1-q,1.4))}
 const spray=(x,y,age,life,n,seed,v)=>{if(age<=0||age>=life)return;const q=age/life;c.save();c.fillStyle=day?'#b57f42':'#e2b273';for(let i=0;i<n;i++){const a=-PI/2+(rnd(seed,i)-.5)*2.3,s=v*(.4+.8*rnd(i,seed+2)),X=x+cos(a)*s*q*1.1,Y=y+sin(a)*s*q+v*1.15*q*q;c.globalAlpha=(1-q*q)*.9;const r=1+1.9*rnd(i,seed+5);c.fillRect(X-r/2,Y-r/2,r,r)}c.restore()}
 if(bank>.01&&(first||L>0)){c.save();c.translate(0,752);c.scale(1,bank*(L>0?1.04:1));c.translate(0,-752);spr('bank',S(bank,.04,.3));c.restore()}
 if(first)LAND.forEach((a,i)=>{const e=t-a;puff(FOOT[i]-30,694,e,.085,.42,i,-70);puff(FOOT[i]+34,694,e,.085,.42,i+1,70);spray(FOOT[i],688,e,.075,16,i+3,150)})
 if(first&&t>.495&&t<.62){c.save();c.strokeStyle=day?'#b98a50':'#ecc896';c.lineCap='round';for(let i=0;i<46;i++){const a=.497+.075*rnd(i,3),q=(t-a)/.055;if(q<=0||q>=1)continue;const X=60+620*rnd(i,5)+210*q*q+40*q,Y=lerp(676,724,rnd(i,7))+30*S(t,.50,.58)-14*sin(q*3)*rnd(i,8);c.globalAlpha=.85*sin(PI*q);c.lineWidth=1+1.6*rnd(i,9);c.beginPath();c.moveTo(X-10-26*q,Y+1);c.lineTo(X,Y);c.stroke()}c.restore()}
 if(L>0){
  // it boils where something goes down
  for(let i=0;i<16;i++){const a=.05+.032*i,x=[262,560,400,330,480,220,600,400,350,452,380,424,400,372,430,400][i],e=L-a;puff(x+hx,690,e,.20,.55-.012*i,i,(i%2?60:-60));spray(x+hx*2,684,e,.17,9,i+30,170)}
  // two ears cut through the sand and away
  if(L>.44&&run<1){const x=RX,up=S(L,.50,.60)*(1-S(L,.86,.945)),y=664-118*up;c.save();c.translate(x,0)
   if(run>0){c.save();c.beginPath();c.rect(100,-60,620,752);c.clip();c.translate(400,y);c.rotate(-.10*S(run,0,.3)+.03*sin(L*60));c.translate(-400,-60);put(c,spr,'tipR',{r:-.25*S(run,0,.4),o:[508,112]});spr('earL');spr('earR');c.restore()}
   const hs=S(L,.52,.64)*(1-S(L,.90,.965));if(hs>.01){c.save();c.translate(400,752);c.scale(.64,hs*1.06);c.translate(-397,-752);spr('bank',S(hs,0,.25));c.restore()}
   c.restore()
   for(let i=0;i<24;i++){const a=.625+.0093*i,e=L-a,r0=ramp(a,.615,.945),X=400+640*r0*r0*(1.25-.25*r0)-40-70*rnd(i,4);puff(X,700-22*rnd(i,9),e,.10+.05*rnd(i,2),.40+.24*rnd(i,6),i,-60);i%2&&spray(X+60,682,e,.11,8,i+60,130)}
  }
 }
 // grains that run with the wind
 if(!first||t>.36){const a0=first?S(t,.36,.42):1;c.save();c.strokeStyle=day?'#b07a3c':'#e6bb80';c.lineCap='round';for(let i=0;i<22;i++){const T0=.34+.30*rnd(i,3),f=fract(now/T0+rnd(i,8)),X=70+680*f,y0=i<13?600+120*rnd(i,5):200+380*rnd(i,5),Y=y0+10*sin(f*7+i*2),a=bump(f,0,1)*min(1,.10+gust*.75)*a0*(1-S(L,.5,.8));if(a<.02)continue;const l=8+20*rnd(i,6);c.globalAlpha=a*.75;c.lineWidth=.8+1.1*rnd(i,7);c.beginPath();c.moveTo(X-l,Y-1.2);c.lineTo(X,Y);c.stroke()}c.restore()}
 // ==== the storm on top of it all
 if(first&&t<.44){
  const fx=FRONT(t),tx=TAIL(t),dark=S(t,.10,.205)*(1-S(t,.285,.35)),MW=897,tile=(k,sp,oy,a,fl)=>{const X=((t*sp)%1+1)%1*MW;for(const o of [X-MW,X]){c.save();if(fl){c.translate(MW,0);c.scale(-1,1);spr2(k,MW-o-MW,oy,a)}else spr2(k,o,oy,a);c.restore()}},spr2=(k,x,y,a)=>{c.save();c.translate(x,y);spr(k,a);c.restore()}
  if(fx>-60){
   c.save();c.beginPath();const l=t>.29?tx+200:-60,all=S(t,.140,.185),r=all>0?860:min(860,fx-430);if(r>l){c.rect(l,-60,r-l,920);c.clip();if(all>0&&all<1){c.save();c.beginPath();c.rect(-60,-60,max(0,fx-370),920);c.clip();tile('mass',.9,-40,1);tile('mass',1.9,-62,.45,true);c.restore();c.globalAlpha=all;tile('mass',.9,-40,1);tile('mass',1.9,-62,.45,true);c.globalAlpha=1}else{tile('mass',.9,-40,1);tile('mass',1.9,-62,.45,true)}}c.restore()
   if(fx-640<800)spr2('wall',fx-640,-30,1-S(t,.165,.215))
   // the end of the storm: the same wall, seen from behind
   if(t>.29&&tx<900){c.save();c.beginPath();c.rect(-60,-60,920,920);c.clip();c.translate(tx+640,850);c.scale(-1,-1);spr('wall');c.restore()}
   c.save();c.globalAlpha=.74*dark;c.fillStyle='#160a05';c.fillRect(-60,-60,920,920);c.restore()
   // far lightning, then the one behind it
   const f1=S(t,.150,.158)*exp(-max(0,t-.158)/.016),f2=S(t,.246,.253)*exp(-max(0,t-.255)/.020),gone=1-S(t,.300,.345)
   glow(130,170,330,.36*f1,'255,190,110',true)
   if(f2>.01){glow(400,330,560,.62*f2,'255,196,120',true);glow(430,250,260,.40*f2,'255,236,190',true)}
   const sil=S(t,.244,.250)*(1-S(t,.262,.290));if(sil>.01){c.save();c.translate(0,0);spr('sil',.94*sil);c.restore()}
   if(alight>.01&&gone>.01)for(const s of [-1,1]){const X=398+s*62.5+look[0]*8,Y=349+look[1]*5;c.save();c.globalCompositeOperation='lighter';c.translate(X,Y);c.scale(.94,.94*lid);c.translate(-EX,-EY);spr('eye',.9*alight*gone);c.restore();glow(X,Y,86,.30*alight*gone*lid,'255,120,30',true)}
  }
 }
}
export const shader=`
// The storm may touch the border, what stays may not.
vec4 wildsLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the wind runs ahead of the storm and carries the old logo off, grain by grain.
vec4 wildsCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=wildsLayer(liveMap,uv,t);if(s.a>.997)return s;
 vec2 q=uv*800.;float on=smoothstep(.010,.040,t),fx=-90.+1100.*pow(sat((t-.012)/.146),1.25),n1=noise(vec2(q.x*.013-t*26.,q.y*.050)),n2=noise(vec2(q.x*.05-t*90.,q.y*.19+7.)),n3=noise(q*.42+3.);
 float ahead=q.x-fx-70.+150.*(n1-.5)-.12*(q.y-400.),w=on*smoothstep(260.,-20.,ahead);
 float push=w*w*(26.+230.*n1*n2);vec4 a=textureLod(prevMap,uv-vec2(push,-push*.10*(n1-.3))/800.,0.);
 float lost=smoothstep(.0,.16,w*1.35-(.55*n3+.45*n2)-.10);a*=1.-lost;
 a.rgb=mix(a.rgb,vec3(.80,.60,.37)*a.a*(.55+.7*n3),w*w*.75);
 return s+a*(1.-s.a);
}`
