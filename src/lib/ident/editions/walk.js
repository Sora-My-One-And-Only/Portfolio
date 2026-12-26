// Big Walk, second version: two friends make the rabbit. One looks into the picture, the one behind him holds up two mittens as ears; the bow is a pair of binoculars.
// The letters are things to play on. Everything is modelled in Blender, paint/walk_set.py; put together in paint/walk_pack.py.
import {TAU,lerp,clamp,rad,S,ramp,out,back,since,fract,sprites,put,through,sample} from '../kit.js'
import {table} from '../tables/walk.js'
export const maps={sheet:new URL('../../../assets/marks/walk.webp',import.meta.url).href}
export const notes={
 idea:'兔子是两个朋友凑出来的：前面那个瞪着大眼睛看你，后面那个举起两只毛线手套，在他头上比了一对兔耳朵。挂在胸前的望远镜就是领结。旧标志被两个小人扛起来，沿着海滩越走越远，我们举起望远镜目送；放下望远镜，一张大脸已经贴到面前。字母是四样可以玩的东西：蓝色滑梯管 S，绿色滚轮 O，红瓷砖小屋 R，黄色吊架 A，都摆在两块花岗岩架起来的木栈道上。停住以后滚轮里的小人一直走，后面的朋友从左边右边探头，滑梯口和小屋窗口也有人出来打招呼。离场时六个小人钻到栈道底下，喊着号子把整座标志扛走，绕到大石头后面去；总有一个人慢半拍，追到一半才发现走丢了，只好爬上石头朝远处挥手。',
 research:'Big Walk 是一群朋友一起走路的游戏：四肢细长、圆脑袋、尖嘴巴、大眼睛的小人，在有花岗岩巨石和灌木山丘的海岸上散步，靠手势和对讲机沟通，路上有颜色很纯的大型装置：红砖厅、黄吊架、蓝轨道、绿色圆楼。望远镜是随身的东西。标题原本是压在三个圆上的粗衬线字，这里一个都没用，字换成了能玩的装置。',
 sources:['https://bigwalk.game/','https://store.steampowered.com/app/3107890/Big_Walk/']
}
export const overlap=.262
export const legibleAt=.480
export const rest=.62
const {sin,cos,PI,abs,exp,max,min,floor,sqrt,round}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
// ---- the old logo on its way: the shader knows the same numbers
const GRAB=.050,LIFT=.075,FAR=17.65,GO=.095,STEP=.11
const sizeOf=t=>t<LIFT?lerp(1,.86,S(t,GRAB,LIFT)):.86/(1+FAR*(t-LIFT)),footOf=r=>367+423*r,xOf=t=>400+460*clamp((t-GO)/.167)**1.25
const RISE=[.085,.055],offOf=t=>640*(1-clamp((t-RISE[0])/RISE[1]))**3
// ---- the wheel
const SPIN=2.455,CYCLE=.36,STOP=.412,WX=312,WY=541
const rim=(c,off,a)=>{for(const x of [265,535]){c.save();c.beginPath();if(x<400)c.rect(0,0,400,900);else c.rect(400,0,400,900);c.clip();c.fillStyle=rad(c,x,400+off,218,[0,'rgba(6,12,28,0)'],[.58,'rgba(6,12,28,0)'],[.80,`rgba(6,12,28,${.34*a})`],[1,`rgba(6,12,28,${.86*a})`]);c.fillRect(x-218,182+off,436,436);c.restore()}}
const wheelAt=(t,now)=>{const roll=t<STOP?1-out(ramp(t,.325,STOP),2):0;return{x:-430*roll+(t<rest?5*hit(t,STOP,.022,70):0),a:SPIN*(now-STOP)-4.30*roll,p:t<STOP?(t-STOP)/.17:(now-STOP)/CYCLE}}
let SLIDE
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),day=T.light
 const b=(f,p)=>(first?0:sin(w*f+p)-sin(p))*calm,left=now-(L>0?t-rest:0),event=(a,every)=>{const q=first||left<rest+a?-1:since(left,rest+a,every);return q<0?[-1,0]:[q+(now-left),floor((left-rest-a)/every)]}
 const stage=()=>c.setTransform(u,0,0,u,0,0),K=.92,v=u*K,inner=()=>c.setTransform(v,0,0,v,round(32*u),round(20*u))
 const chip=(k,x,y,s=1,r=0,a=1)=>{c.save();c.translate(x,y);if(r)c.rotate(r);Array.isArray(s)?c.scale(...s):c.scale(s,s);spr(k,a);c.restore()}
 const walker=(k,n,p,x,y,s)=>chip(k+floor(fract(p)*n)%n,x,y,s)
 stage()
 // ==== two friends pick the old logo up and carry it off
 const carriers=()=>{
  const s=sizeOf(t),r=t<LIFT?1:s/.86,y=footOf(r),p=(t-.06)/STEP,x=xOf(t),bob=t>LIFT?abs(sin(TAU*p))*9*r:0
  for(const q of [-1,1]){
   const run=out(ramp(t,.012,GRAB),2),X=t<GRAB?lerp(400+q*500,400+q*176,run):x+q*190*s,k=1.15*r,face=t<GRAB?-q:1
   chip((q<0?'carryA':'carryB')+floor(fract(t<GRAB?t/.075+q*.2:p+(q>0?.5:0))*10)%10,X,y-bob*.4,[k*face,k*(t<GRAB?.92:1)])
  }
 }
 if(first&&t>.012&&t<.264){
  const off=offOf(t),hole=()=>{c.beginPath();c.arc(265,400+off,217,0,TAU);c.closePath();c.moveTo(752,400+off);c.arc(535,400+off,217,0,TAU)}
  
  if(t<=RISE[0])carriers()
  else{
   // what is not in the glasses
   if(off>.5){c.save();c.beginPath();c.rect(0,0,800,800);c.clip();carriers();c.restore()}
   c.save();hole();c.clip();c.save();c.translate(0,off);spr('beach');c.restore()
   c.save();c.beginPath();c.moveTo(0,0);c.lineTo(800,0);c.lineTo(800,346);c.lineTo(690,346);for(let i=0;i<=10;i++){const X=690-10*i;c.lineTo(X,346+150*(i/10)**1.6)}c.lineTo(590,800);c.lineTo(0,800);c.closePath();c.clip();carriers();c.restore();rim(c,off,1);c.restore()
   c.save();c.translate(3*sin(t*40),off+2*sin(t*33));spr('binB');c.restore()
  }
  if(t<.264)return
 }
 if(first&&t<=.012)return
 inner()
 // ==== leaving: the whole thing is carried away; the stones stay
 const LF=.215,march=ramp(L,.27,.86),zoom=1/(1+6.2*march**1.45),far=L>.90
 const heave=L>0?34*back(ramp(L,LF-.015,LF+.035),2.2)*(1-.42*S(L,.25,.30)):0,steps=L>.27?(L-.27)/.19:0,sway=S(L,.27,.33)
 const fx=lerp(400,700,march**1.25),fy=lerp(738,788,zoom)-(5*sin(PI*steps)**2*sway)*zoom,tilt=.020*sin(L*16)*sway+.010*hit(L,LF,.04,30)
 const float=f=>{if(L<=0)return f();c.save();c.translate(fx,fy-heave*zoom);c.rotate(tilt);c.scale(zoom,zoom);c.translate(-400,-788);f();c.restore()}
 const stones=()=>{for(const q of [-1,1]){const k=q<0?'rockL':'rockR',at=.288+.012*(q>0),m=first?out(ramp(t,at,at+.055),2):1,x=q<0?112:690;if(m<=0)continue;c.save();c.translate(x+q*330*(1-m),722-(first?14*abs(hit(t,at+.045,.016,75)):0));c.rotate(q*2.4*(1-m));c.translate(-x,-722);spr(k);c.restore()}}
 function rabbit(){
  const [q,n]=event(.14,2.35),side=n%2?-1:1,peek=first?bump(t,.505,.612)**.7:q<0?0:S(q,0,.13)*(1-S(q,.68,.82)),ps=first?1:side
  // the friend behind: his head when he looks round the corner, and his arms
  if(peek>0){c.save();c.translate(400+ps*(20+96*peek),262+6*(1-peek)-2*b(5,0));c.rotate(ps*(.10*peek+(first?0:.05*sin(q*9)*peek)));if(ps<0)c.scale(-1,1);c.translate(-400,-262);spr('pal');c.restore()}
  const up=i=>first?back(ramp(t,.388+.014*i,.436+.014*i),2.0):1,lean=ps*7*peek
  for(const i of [0,1]){
   const k=i?'earR':'earL',g=i?1:-1,m=up(i);if(m<=0)continue
   const bend=(first?g*16*exp(-max(0,t-.43)/.04)*sin((t-.43)*62)*(t>.43):0)+7.5*b(2.5,i*1.9)+4*b(4.1,i*2.3+1)+lean,dy=(1-m)*210
   if(L>.10){c.save();c.translate(0,dy);spr(k);c.restore();continue}
   const [sx,sy,sw,sh,x,y,W,H]=table[k];c.save();c.beginPath();c.rect(x-60,0,W+120,262);c.clip()
   for(let Y=floor((y+dy)*v);Y<(y+dy+H)*v;Y+=2){const p=max(y+dy,Y/v),e=min(y+dy+H,(Y+2)/v),d=max(0,(236-(p-dy))/196);if(e>p)c.drawImage(img,sx,sy+(p-y-dy)/H*sh,sw,(e-p)/H*sh,x+bend*d**1.5*1.6,p,W,e-p)}
   c.restore()
  }
  spr('torso')
  const nod=(first?0:1.6*b(2.1,.6))+(peek>0&&!first?1.5*sin(q*8)*peek:0),hx=lean*.5
  c.save();c.translate(hx,nod);spr('head')
  const wink=first?bump(t,.402,.424)+bump(t,.452,.470):(z=>z<0?0:bump(z,0,.06)+bump(z,.09,.15))(event(.52,1.9)[0]),open=max(.05,1-1.02*wink)
  // the eyes go to where somebody has just been
  const sx=first?0:ps*12*(q<0?0:S(q,.20,.27)*(1-S(q,.98,1.06))),px=sx+4.5*b(1.35,.4)*(1-abs(sx)/12)-11*S(L,.03,.10)*(1-S(L,.17,.2)),py=3.5*b(1.8,1)+7*S(L,.03,.10)
  for(const g of [-1,1]){const x=400+g*36;if(open<.16){c.strokeStyle='#6b2408';c.lineWidth=4.2;c.lineCap='round';c.beginPath();c.moveTo(x-27,246);c.quadraticCurveTo(x,257,x+27,246);c.stroke();continue}c.save();c.translate(x,247);c.scale(.86,.86*open);spr('eye');c.restore();c.save();c.translate(x+px-g*2.5,247+py*open);c.scale(.88,.88*open);spr('pupil');c.restore()}
  const talk=.05*sin(now*31)*bump(q,.98,1.35);put(c,spr,'beak',{y:-1,s:[1,1+(first?0:talk)],o:[400,284]})
  c.restore()
 }
 const glasses=(x,y,s,sx=1)=>{
  c.save();c.translate(x,y);c.scale(s*sx,s);c.translate(-400,-396)
  spr('binF')
  for(const g of [-1,1]){c.save();c.beginPath();c.arc(400+g*47.5,398,29,0,TAU);c.clip();c.globalAlpha*=.62;c.translate(400+g*47.5-62+(first?0:9*b(1.1,g)),398-50);c.scale(.168,.168);c.translate(0,-120);spr('beach');c.restore();c.save();c.translate(400+g*47.5-9,398-11);c.fillStyle=rad(c,0,0,13,[0,'rgba(255,255,255,.85)'],[.45,'rgba(255,255,255,.28)'],[1,'rgba(255,255,255,0)']);c.fillRect(-13,-13,26,26);c.restore()}
  c.restore()
 }
 // his arms go from the shoulders over the elbows to the glasses; the hand is a picture
 const arm=(g,X,Y,W_,up)=>{const draw=(k,col,o)=>{c.strokeStyle=col;c.lineWidth=W_*k;c.beginPath();c.moveTo(400+g*40+o*W_,392+o*W_);c.quadraticCurveTo(400+g*lerp(124,max(150,abs(X-400)*1.24),up)+o*W_,lerp(486,436,up)+o*W_,X+o*W_,Y+o*W_);c.stroke()};c.lineCap='round';draw(1,'#8f8f92',0);draw(.78,'#cfc9be',-.07);draw(.5,'#f3ede0',-.15);draw(.2,'#fffaf0',-.23)}
 const hands=(dy,s,sx)=>{
  const up=clamp((s-1)/.55),q=max(.4,sx)
  for(const k of ['armL','armR']){const g=k==='armL'?-1:1,X=400+g*107*s*sx;if(first&&t<.46)arm(g,X,430+dy+(s-1)*34,26,up);c.save();c.beginPath();c.rect(180,0,440,452);c.clip();c.translate(X,396+dy);c.scale(s*q,s);c.translate(-400-g*107,-396);if(first&&t<.46){c.beginPath();c.rect(240,340,320,98);c.clip()}spr(k);c.restore()}
 }
 const shade=(x0,x1,a)=>{if(a<=.01)return;c.save();c.beginPath();c.rect(x0,560,x1-x0,140);c.clip();spr('shade',a);c.restore()}
 const deck=()=>{
  if(!first||t>.364){spr('deck');return}
  const q=table.deck,[sx,sy,sw,sh,x,y,W,H]=q
  for(let X=floor(x*v);X<(x+W)*v;X+=2){const p=max(x,X/v),e=min(x+W,(X+2)/v),i=floor((p-x)/33),a=.305+.0014*i,m=ramp(t,a,a+.024);if(m<=0||e<=p)continue;const d=-330*(1-m*m)+(m>=1?5*abs(hit(t,a+.024,.010,150))*-1:0);c.drawImage(img,sx+(p-x)/W*sw,sy,(e-p)/W*sw,sh,p,y+d,e-p,H)}
 }
 const letters=()=>{
  // the wheel, with somebody in it who never gets anywhere
  const o=wheelAt(t,now),deg=((o.a*180/PI)%30+30)%30,f=floor(deg/3.75)%8,res=(deg-f*3.75-1.875)*PI/180
  const land=first?S(t,.398,.414):1
  shade(214,425,land);shade(30,214,first?S(t,.35,.42):1);shade(425,592,first?S(t,.415,.434):1);shade(592,780,first?S(t,.385,.40):1)
  // the slide grows from its lower mouth to the upper one
  if(!first||t>.342){
   const m=first?ramp(t,.342,.422):1;if(m>=1)spr('S');else{if(!SLIDE){SLIDE=new Path2D();sample([[76,598],[86,600],[100,612],[131,618],[163,609],[177,581],[163,553],[131,537],[101,522],[86,496],[97,466],[131,455],[166,462],[178,484],[168,502]],8).forEach((q,i)=>i?SLIDE.lineTo(q[0],q[1]):SLIDE.moveTo(q[0],q[1]))}
    const len=470*m*(2-m);through(c,x=>{x.strokeStyle='#fff';x.lineWidth=66;x.lineCap='butt';x.lineJoin='round';x.setLineDash([len,2000]);x.stroke(SLIDE);x.setLineDash([]);if(m>.02){x.beginPath();x.arc(79,597,30,0,TAU);x.fill()}if(m>.93){x.beginPath();x.arc(168,500,34,0,TAU);x.fill()}},x=>{x.drawImage(img,...table.S)})}
   const [q,n]=event(.62,2.7),P=n%2?[79,597,-1]:[168,500,1];if(!first&&q>=0&&q<.86){const z=S(q,0,.12)*(1-S(q,.70,.84)),hop=2.5*sin(q*16)*bump(q,.12,.70);if(z>0){c.save();c.beginPath();c.rect(P[0]-70,P[1]-120,140,120+3);c.moveTo(P[0]+16,P[1]+3);c.ellipse(P[0],P[1]+2,16,16,0,0,TAU);c.clip();chip('peep0',P[0]-3*z,P[1]+lerp(96,78,z)+hop,lerp(.74,1.06,z),.10*sin(q*8)*z);c.restore()}}
  }
  // the wheel stands on two rollers
  if(!first||t>.325){
   if(!first||t>.36){const m=first?back(ramp(t,.362,.392),1.6):1;c.save();c.translate(0,620);c.scale(1,max(.02,m));c.translate(0,-620);spr('cradle');c.restore()}
   c.save();c.translate(o.x,first?-5*abs(hit(t,STOP,.016,70)):0);c.save();c.translate(WX,WY);c.rotate(res);c.translate(-WX,-WY);spr('wheel'+f);c.restore();walker('wheeler',16,o.p,314,610,1.13);c.restore()
  }
  // the house is brought by two friends; one of them stays in it
  if(!first||t>.356){
   const m=first?out(ramp(t,.356,.412),1.6):1,d=first?1-ramp(t,.414,.432)**2:0,x=330*(1-m),y=-116*d,thud=first?4*abs(hit(t,.432,.014,80)):0
   if(first&&t<.434){const z=1-ramp(t,.416,.434);for(const g of [-1,1])chip((g<0?'carryB':'carryA')+floor(fract(t/.080+g*.25)*10)%10,512+g*48+x,636,[-1,z*(m<1?1-.03*abs(sin(t*57)):1)])}
   c.save();c.translate(x,y-thud);if(first&&m<1)c.rotate(.025*sin(t*57));spr('R')
   const [q]=event(1.15,2.9);if(!first&&q>=0&&q<1.05){const z=S(q,0,.13)*(1-S(q,.88,1.02)),i=round(2+2*sin(max(0,q-.16)*17)*bump(q,.14,.92)**.4);c.save();c.beginPath();c.roundRect(488,484.5,45,33.5,[2,11,11,2]);c.clip();chip('room'+i,509,lerp(590,551,z),.70);c.restore()}
   c.restore()
  }
  // the crane comes up folded, with somebody on top
  if(!first||t>.345){
   const m=first?ramp(t,.345,.385):1,hop=first?bump(t,.385,.412):0,y=first?250*(1-out(m,2.4))-30*hop:0,fold=first?.27*(1-back(ramp(t,.398,.436),2.4)):0
   c.save();if(first&&t<.385){c.beginPath();c.rect(0,-200,800,802);c.clip()}c.translate(0,y)
   if(abs(fold)<.001)spr('A');else{for(const g of [-1,1]){c.save();c.translate(664,446);c.rotate(g*fold);c.translate(-664,-446);c.beginPath();c.rect(g<0?540:664,448,124,230);c.clip();spr('A');c.restore()}c.save();c.beginPath();c.rect(560,400,210,50);c.clip();spr('A');c.restore()}
   const a=first?sin(t*30)*.8:sin(rest*30+w*4.4)*.8,i=max(0,min(6,round(3+3*a)));chip('sit'+i,662,432-(first?14*bump(t,.412,.446)+3*abs(hit(t,.446,.02,60)):0),1.02,.03*b(2.2,.5));c.restore()
  }
 }
 const signs=()=>{for(let i=0;i<6;i++){const a=.425+.011*i,z=t-a;if(first&&z<=0)continue;const fi=first?PI/2*exp(-z/.020)*cos(z*88):0,sy=cos(fi),x=175+90*i;c.save();c.translate(x,656+[0,1.5,-.5,1,0,-1][i]);c.rotate([-.02,.015,.01,-.018,.02,-.012][i]+.030*b(2.3+.17*i,i*1.4)+(L>0?.09*sin(L*17+i)*S(L,.18,.26):0));c.scale(1.04,sy*1.04);c.translate(0,22);spr('sign'+i);c.restore()}}
 // ==== all of it, from the back to the front
 const crowd=()=>{if(L<=.02||L>.93)return;for(let i=0;i<6;i++){const g=i<3?-1:1,x1=232+68*i,j=g<0?2-i:i-3,m=ramp(L,.005+.012*j,.175+.012*j);if(m<=0)continue;const x=lerp(g<0?120:680,x1,m*(2-m)),p=m<1?abs(x-x1)/150+i*.37:steps+i*.37,up=S(L,LF-.03,LF+.01),sy=lerp(.82,1,up)+.06*bump(L,LF-.01,LF+.05);chip((i%2?'carryB':'carryA')+floor(fract(m<1?-p:p)*10+10)%10,x,788-14*bump(L,LF,LF+.06),[m<1&&g>0?-1:1,sy])}}
 if(L<LF+.02)stones()
 if(!far)float(()=>{
  c.save();if(first&&t<.317){c.save();c.translate(0,46*(1-S(t,.268,.300)));rabbit();c.restore()}else rabbit()
  // the glasses: he takes them from his eyes; until then they were ours
  const turn=first?ramp(t,.264,.317):1,g2=first?S(t,.352,.392):1,ring=first?hit(t,.392,.022,64):0,s=first?lerp(lerp(2.75,1.55,S(t,.300,.336)),1,g2)*(1+.05*ring):1,y=lerp(247,396,g2)+7*ring+1.2*b(2.1,.9),x=400
  if(first&&t<.317){c.save();const k=lerp(1,.40,S(t,.264,.317))/K,cx=400,cy=lerp((400-20)/K,247,S(t,.264,.317)),kx=k*max(.02,cos(turn*PI/2));for(const g of [-1,1])arm(g,cx+g*432*kx,cy+250*k,64*k,1);c.translate(cx,cy);c.scale(kx,k);c.translate(-400,-400)
   c.save();c.beginPath();c.arc(265,400,217,0,TAU);c.moveTo(752,400);c.arc(535,400,217,0,TAU);c.clip();spr('beach');rim(c,0,1);c.fillStyle='#0a1a3a';c.globalAlpha*=min(1,turn*1.5)*.70;c.fillRect(0,100,800,600);c.restore();spr('binB');c.restore()}
  const open_=first?max(.02,sin(ramp(t,.317,.338)*PI/2)):1,back_=()=>{if(first&&t<.317)return;hands(y-396,s,open_)}
  deck();if(L>0)crowd();
  c.save();c.beginPath();c.rect(-100,-200,1000,652+(first&&t<.44?200:0));c.clip();if(first&&t<.46)back_();c.restore()
  letters();if(!first||t>=.46)back_()
  if(!first||t>=.317)glasses(x,y,s,open_)
  signs();c.restore()
 })
 if(L>=LF+.02)stones()
 // ==== one is always late
 if(L>.30){
  const m=ramp(L,.30,.80),x=lerp(112,566,m),j=ramp(L,.80,.90);c.save();if(m<1&&x<190){c.beginPath();c.rect(150,500,700,300);c.clip()}
  if(m<1)walker('late',16,x/128,x,788,1)
  else{const X=lerp(566,684,j),Y=lerp(788,657,j)-66*sin(PI*j)*.9;j<1?chip('late6',X,Y,1):chip('bye'+max(0,min(5,round(2.5+2.5*sin((L-.90)*62)))),684,657,1)}
  c.restore()
 }
}
export const shader=`
vec4 walkLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: two friends carry the old logo along the beach; we look after it through the glasses. The same numbers as in paint().
vec4 walkCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=walkLayer(liveMap,uv,t);vec2 q=uv*800.;
 float z=t<${LIFT}?mix(1.,.86,smoothstep(${GRAB.toFixed(3)},${LIFT},t)):.86/(1.+${FAR}*(t-${LIFT})),r=t<${LIFT}?1.:z/.86;
 float hold=smoothstep(${GRAB.toFixed(3)},${LIFT},t),ph=(t-.06)/${STEP}*6.28318,by=t>${LIFT}?abs(sin(ph))*9.*r:0.,foot=367.+423.*r;
 vec2 c=vec2(400.+460.*pow(clamp((t-${GO})/.167,0.,1.),1.25),mix(400.,foot-140.3*r-352.*z,hold)-by);
 float a=.032*sin(ph)*hold;vec2 d=(q-c)/z;d=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);vec2 g=.5+d/800.;
 vec4 o=textureLod(prevMap,clamp(g,0.,1.),0.)*step(0.,min(min(g.x,g.y),min(1.-g.x,1.-g.y)));
 float off=640.*pow(1.-clamp((t-${RISE[0]})/${RISE[1]},0.,1.),3.),h=t<${RISE[0]}?0.:1.-smoothstep(213.,216.,min(distance(q,vec2(265.,400.+off)),distance(q,vec2(535.,400.+off))));
 // behind the big stone on the right
 float top=346.+150.*pow(clamp((690.-q.x)/100.,0.,1.),1.6),seen=q.x<590.?1.:1.-smoothstep(top-1.5,top+1.5,q.y);
 vec4 in_=o*seen;in_=in_+s*(1.-in_.a);vec4 out_=s+o*(1.-s.a);
 return mix(out_,in_,h);
}`
