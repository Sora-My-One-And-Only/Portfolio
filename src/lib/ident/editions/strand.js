// Death Stranding, second version: a pod of amber fluid with a small plush rabbit in it, sensor arms for ears, two hands of golden crystal for a bow, letters stacked out of cargo cases on a hovering carrier.
// Modelled in Blender: paint/strand2_print.py (stickers), paint/strand2_set.py, paint/strand2_pack.py; the shell and the carbon weave were painted by GPT (paint/gpt). The sea of tar, its mirror image and the falling rust are done in the shader below.
import {clamp,lerp,ramp,S,out,back,since,rnd,rad,lin,sprites,put,chip,through,inside,disc,fill,line} from '../kit.js'
import {table} from '../tables/strand.js'
export const maps={sheet:new URL('../../../assets/marks/strand.webp',import.meta.url).href}
export const notes={
 idea:'装着小兔子的 BB 舱。两只耳朵是收拢的感应臂，平时像花苞，有动静就“啪”地张开成五瓣，一格一格地转；领结是两只金色开罗尔晶的手，手腕相对，从下面托着舱；SORA 是一箱箱码起来的货，贴着条码、防潮和易碎标签，STUDIO 印在悬浮货运车上。看不见的东西走过来时，货箱上会一个接一个印出黑手印，舱里的小兔子竖个大拇指，手印就散了。进场时焦油漫上来，几只黑手把上一个标志拖进去，舱再从焦油里升起，感应臂扫描一圈，货箱按扫描线一层层打印出来；离场时下起时间雨，箱子生锈、剥落，舱沉回焦油，只剩一枚金箔手印。',
 research:'这款游戏讲的是把断掉的东西重新连起来：主角背着一箱箱货走过没有人的山野，胸前的舱里泡着一个能感应到亡者的孩子，肩上的机械臂靠近亡者时会张开、旋转。雨会让碰到的一切飞快变老；看不见的亡者只留下手印，脚下涌出焦油；开罗尔晶是金色的手的形状。没有用标题的字，也没有画人物。',
 sources:['https://www.kojimaproductions.jp/en/games/death-stranding','https://store.steampowered.com/app/1850570/DEATH_STRANDING_DIRECTORS_CUT/']
}
export const overlap=.186
export const legibleAt=.520
export const rest=.630
const {sin,cos,PI,abs,min,max,exp,pow,floor,round,hypot,atan2}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
// ================================================ places
const PC=[400,314],HUB=[[326,172,-.157],[474,172,.122]],SH=[[348,216],[452,216]],ALERT=[514,152],WR=[400,486]
const WIN=(()=>{const p=new Path2D();for(let i=0;i<72;i++){const a=i/72*TAU,x=cos(a),y=sin(a),e=2/2.7;p[i?'lineTo':'moveTo'](PC[0]+90*Math.sign(x)*pow(abs(x),e),PC[1]+116*Math.sign(y)*pow(abs(y),e))}p.closePath();return p})()
const LET=[['S',74,246],['O',230,404],['R',388,568],['A',540,738]],SEEN=[.402,.390,.384,.396],PRINT=[.418,.432,.446,.460]
// the hands that crawl over the cargo: letter, place, turn, left or right
const HANDS=[[0,112,664,-.22,1],[0,178,535,.16,-1],[1,267,634,-.12,1],[1,365,560,.20,-1],[2,424,646,-.16,1],[2,426,560,.14,-1],[3,601,596,.12,1],[3,668,566,-.10,-1]]
const UNDER=new Path2D('M0 499.5H259V514.5H541V499.5H800V900H0Z')
const EVERY=3.2,FROM=.16,STEP=.085,TOUCH=.24
const CLICK=[.12,.27,.41,.54,.67,.80,.93]
const spinOf=e=>e<0?0:CLICK.reduce((s,a)=>s+S(e,a,a+.075),0)*TAU/5
// ================================================ the level of the tar; the same numbers stand in the shader
const level=t=>t<.4?742-92*S(t,.018,.075)+92*S(t,.275,.352):700
const pull=t=>9*S(t,.090,.100)+780*pow(ramp(t,.110,.176),2.1)
const ARMS=[[136,452,-.10,.92,1],[262,318,.07,1.06,-1],[396,382,-.05,.98,1],[534,296,.10,1.10,1],[668,430,-.04,.94,-1]]
let old                                                   // the cargo as it looks after a hundred years of rain, drawn once
const rusted=(img,u)=>{
 if(old&&old.u===u&&old.img===img)return old.c
 const c=new OffscreenCanvas(800*u,800*u),x=c.getContext('2d');x.setTransform(u,0,0,u,0,0);x.imageSmoothingQuality='high';const spr=sprites(x,img,table);spr('sledr');for(const [k] of LET)spr(k+'r');old={u,img,c};return c
}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);c.imageSmoothingQuality='medium'
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.14),left=now-(L>0?t-rest:0),day=T.light
 const sway=(f,p=0)=>(sin(w*f+p)-sin(p))*calm
 const glow=(x,y,r,k,a)=>{if(a<=.004)return;c.save();c.globalCompositeOperation=day?'source-over':'lighter';c.globalAlpha=min(1,a*(day?.6:1));fill(c,disc(x,y,r),rad(c,x,y,r,[0,k+'1)'],[.35,k+'.42)'],[1,k+'0)']));c.restore()}
 // ---- the hands of tar that come for the old logo
 if(t<.186){
  const D=pull(t);for(let i=0;i<5;i++){const [x,y,r,s,f]=ARMS[i],a=.040+.0052*((i*3)%5),k=out(ramp(t,a,a+.040)),g=t>a+.044;if(t<a)continue
   const Y=lerp(y+520,y,back(ramp(t,a,a+.046),.9))+D,q=.05*sin((t-a)*58+i)*(1-S(t,.088,.1));put(c,spr,g?'grab1':'grab0',{x,y:Y,r:r+q,s:[s*f,s*1.06],o:[0,0]})}
  return
 }
 // ================================================ the clock of the event
 const e=first?-1:since(left,rest+FROM,EVERY),out_=1-S(L,.02,.20)
 const A=(first?S(t,.350,.392)*(1-S(t,.468,.506)):e<0?0:S(e,0,.10)*(1-S(e,1.17,1.29)))*out_,like=(e<0?0:S(e,.88,.96)*(1-S(e,1.42,1.58)))*out_,fear=(e<0?0:S(e,.06,.18)*(1-S(e,.86,.94)))*out_
 // ================================================ the cargo
 const hy=2.1*sway(2.5,.9),sunk=L>=.625,wash=S(t,.300,.372)
 if(t>.262&&!sunk){
  const k=S(L,.03,.40)
  c.save();c.translate(0,hy)
  if(L<.44){
   if(L>=.33)c.clip(UNDER)
   spr('sled')
   if(!day)glow(400,741,300,'rgba(70,190,255,',.10*(1+.25*sway(3.1)));
   if(wash<1){c.save();const p=new Path2D();p.moveTo(30,790);for(let x=30;x<=770;x+=10)p.lineTo(x,652+110*wash+9*sin(x*.071+2)+6*sin(x*.031)+13*pow(max(0,sin(x*.052+1.3)),6)*(1-wash));p.lineTo(770,790);p.closePath();c.clip(p);spr('sledt');c.restore()}
   LET.forEach(([n,x0,x1],i)=>{
    const p=first?ramp(t,PRINT[i],PRINT[i]+.074):1,h=first?S(t,SEEN[i],SEEN[i]+.022):0;if(p<=0&&h<=0)return
    let dx=0,dy=first?-3.4*hit(t,PRINT[i]+.074,.016,120):0;if(e>=0)HANDS.forEach(([j,,,r],q)=>{if(j===i){const a=TOUCH+STEP*q;dy+=3.2*hit(e,a,.055,34);dx+=(r>0?1.4:-1.4)*hit(e,a,.055,34)}})
    dx*=out_;dy*=out_;c.save();c.translate(dx,dy)
    if(p>=1)spr(n);else{const y=712-222*p
     if(p>0){c.save();c.beginPath();c.rect(x0,y,x1-x0,800);c.clip();spr(n);c.restore()}
     c.save();c.beginPath();c.rect(x0,480,x1-x0,max(0,y-480));c.clip();spr(n+'h',h*(day?.95:.95),day?'source-over':'lighter');if(day)spr(n+'r',h*.10);c.restore()
     if(p>0){const b=min(1,p*8,(1-p)*8+.2),m=(x0+x1)/2,r=(x1-x0)/2;c.save();c.globalCompositeOperation=day?'source-over':'lighter';c.globalAlpha=b;c.fillStyle=lin(c,0,y-16,0,y+16,[0,'rgba(255,120,30,0)'],[.5,'rgba(255,138,40,.50)'],[1,'rgba(255,120,30,0)']);c.fillRect(x0+4,y-16,2*r-8,32);c.fillStyle=lin(c,x0,0,x1,0,[0,'rgba(255,214,150,0)'],[.12,'rgba(255,222,170,.95)'],[.88,'rgba(255,222,170,.95)'],[1,'rgba(255,214,150,0)']);c.fillRect(x0,y-1.3,2*r,2.6);c.restore();glow(m+r*.8*sin(t*260+i*2),y,30,'rgba(255,190,110,',.8*b)}
    }
    c.restore()
   })
   // the prints of something that nobody can see
   if(e>0&&e<1.4)HANDS.forEach(([,x,y,r,f],i)=>{const a=TOUCH+STEP*i,k=S(e,a-.010,a+.026),g=S(e,1.02+.018*i,1.18+.018*i);if(k<=0||g>=1)return;const s=.45*(1.22-.22*k)*(1-.10*g),y1=y+3.2*hit(e,a,.055,34);c.save();c.translate(x,y1);c.rotate(r);c.scale(s*f,s);spr('print',k*(1-g)*out_);c.restore();if(g>0)glow(x,y,34,'rgba(255,190,80,',.55*bump(g,0,1)*out_)})
  }
  // the rain ages it: rust spreads from many places at once
  if(k>0){const R=rusted(img,u);if(L>=.33)c.clip(UNDER)
   if(L>=.44){c.save();c.setTransform(1,0,0,1,0,hy*u);c.drawImage(R,0,0);c.restore()}
   else through(c,x=>{for(let i=0;i<30;i++){const X=70+rnd(i,3)*670,Y=505+rnd(i,7)*235,q=S(L,.03+.13*rnd(i,5),.30+.13*rnd(i,5)),r=q*(95+50*rnd(i,9));if(r<1)continue;x.fillStyle=rad(x,X,Y,r,[0,'rgba(0,0,0,1)'],[.62,'rgba(0,0,0,.92)'],[1,'rgba(0,0,0,0)']);x.fill(disc(X,Y,r))}},x=>{x.setTransform(1,0,0,1,0,hy*u);x.drawImage(R,0,0)})}
  c.restore()
 }
 // ================================================ the pod with everything that belongs to it
 const rise=ramp(t,.188,.302),P=first?(rise<1?540*(1-back(rise*rise*(3-2*rise),.75)):0):600*pow(ramp(L,.575,.84),1.7),py=2.8*sway(2.2)+(first?-4*hit(t,.300,.030,72):0),pr=.0085*sway(1.7,.8)
 const black=first?1-S(t,.300,.322):S(L,.40,.60),gild=first?ramp(t,.304,.352):1-S(L,.30,.52)
 if(P<560){
  c.save();c.translate(PC[0],PC[1]+P+py);c.rotate(pr);c.translate(-PC[0],-PC[1])
  const lamp=(first?S(t,.296,.350):1-S(L,.42,.66))*(1-.38*fear),E=first?[back(ramp(t,.306,.352),1.3),back(ramp(t,.312,.358),1.3)]:[1-S(L,.24,.42),1-S(L,.20,.38)]
  if(!day)glow(PC[0],PC[1],250,'rgba(255,140,40,',.17*lamp*(1+.10*sway(2.7,.4)))
  // ---- ears: a rod slides out from behind the pod, the head sits at its end
  const nod=[.040*sway(2.3,.5)+(first?-.16*hit(t,.352,.03,70):0),.050*sway(2.0,1.9)+(first?.20*hit(t,.506,.035,62):0)+(e<0?0:.10*hit(e,1.29,.10,24)*out_)],al=S(A,0,.75),flower=()=>{
   const f=round(A*6),x=lerp(SH[1][0],lerp(HUB[1][0],ALERT[0],al),E[1]),y=lerp(SH[1][1],lerp(HUB[1][1],ALERT[1],al),E[1]),r=first?TAU/5*(S(t,.396,.420)+S(t,.430,.452)):spinOf(e),s=.88
   return {f,x,y,r:(HUB[1][2]+nod[1])*(1-al)+r*(f>4?1:0),s}
  },F=flower()
  for(let i=0;i<2;i++){
   const q=E[i];if(q<=.02)continue
   const [x,y,r]=i?[F.x,F.y,HUB[1][2]+nod[1]]:[lerp(SH[0][0],HUB[0][0],q),lerp(SH[0][1],HUB[0][1],q),HUB[0][2]+nod[0]],n=atan2(x-SH[i][0],SH[i][1]-y),s=.35+.65*q
   chip(c,spr,'neck',x,y,1,n+(i?0:0));if(i&&F.f>0)continue
   const g=(first?S(t,.35,.37):1)*(.55+.45*(i?1:1)*clamp(.6+.9*sway(3.0+i,1+i),0,1))*out_
   chip(c,spr,i?'budR':'budL',x,y,s,r);c.save();c.globalCompositeOperation='lighter';chip(c,spr,i?'budRx':'budLx',x,y,s,r,.8*g);c.restore()
  }
  // ---- the bay, the small one in it, the fluid
  const wet=first?S(t,.246,.340):1
  if(lamp>.004||wet>0){
   spr('bay');inside(c,WIN,()=>{
    const swim=e<0?0:S(e,1.86,2.86)*out_,turn=TAU*swim+.10*sway(1.9,.3)-.10*fear,wake=first?S(t,.398,.412):1,shut=L>.30||wake<.5||(like>.5&&e>1.0&&e<1.44)||(e<0?false:e>1.70&&e<1.80),q=.84*(1-.07*bump(swim,0,1)),kick=since(left,rest+.05,1.7),kk=first?hit(t,.420,.05,60)*.7:kick<0?0:(hit(kick,0,.16,17)+.7*hit(kick,.24,.14,19))*calm*(1-like)*(1-fear)
    const bx=PC[0]+3.0*sway(1.6,.2)-7*fear*cos((e-.3)*4.2),by=PC[1]+4+4.2*sway(2.4,1.1)-py*.8+(first?26*S(t,.19,.23)*(1-S(t,.262,.33))-9*hit(t,.300,.05,46):0)+12*S(L,.55,.75)
    const part=(k,x,y,r,f=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(f,1);spr(k);c.restore()},up=S(fear,0,1)
    // light of the fluid behind it
    c.fillStyle=rad(c,400,350,170,[0,`rgba(255,176,74,${.55*lamp})`],[.6,`rgba(255,140,40,${.22*lamp})`],[1,'rgba(255,120,20,0)']);c.fillRect(280,180,240,270)
    c.save();c.translate(bx,by);c.rotate(turn);c.scale(q,q)
    const es=.10*sway(2.5,.4)+(first?.30*S(t,.19,.24)*(1-S(t,.30,.36)):0)+.22*up
    part('b_ear',-23,-52,-.28-es*.8+.05*sway(3.1));part('b_ear',23,-52,.40+es-.06*sway(2.7,1),-1)
    part('b_leg',-20,72,.38+.30*kk+.10*sway(2.2,2)-.25*up);part('b_leg',25,70,-.34+.34*kk-.10*sway(2.6,1)+.25*up,-1)
    part('b_body',2,44,.03*sway(2.0))
    part('b_arm',-31,28,.66+.24*sway(2.8,.7)+1.75*up);if(like<.02)part('b_arm',34,28,-.90-.22*sway(2.5,1.6)-1.55*up,-1)
    part('b_bow',2,28,.05*sway(2.3));part(shut?'head0':'head1',1.8*sway(2.1,1)+4*fear*cos((e-.3)*4.2)*-1,-16+1.4*sway(2.7),-.05*sway(1.9,.3)+.10*like)
    if(like>=.02){const s=.62+.38*back(like,2.2);c.save();c.translate(44,34);c.rotate(.30-.12*hit(e,.96,.10,26));c.scale(-s*1.12,s*1.12);spr('b_like');c.restore()}
    c.restore()
    // the fluid in front of it
    c.fillStyle=rad(c,400,300,150,[0,'rgba(255,150,40,.02)'],[.55,'rgba(236,120,22,.16)'],[1,'rgba(120,44,4,.72)']);c.fillRect(280,180,240,270)
    c.fillStyle=lin(c,0,196,0,300,[0,`rgba(255,214,130,${.34*lamp})`],[1,'rgba(255,190,90,0)']);c.fillRect(280,180,240,130)
    c.fillStyle='rgba(255,226,160,.75)';for(let i=0;i<9;i++){const x=400+70*sin(i*2.4+.5*sin(w*.7+i))*(.5+.5*rnd(i,2)),y=314+88*sin(i*1.7+w*.30*calm+.4*sin(w*.5+i*3));c.globalAlpha=.22+.20*sin(i*2+w*1.1);c.fill(disc(x,y,1+1.1*rnd(i,4)))}c.globalAlpha=1
    if(lamp<1){c.fillStyle=`rgba(16,6,2,${.90*(1-lamp)})`;c.fillRect(280,180,240,270)}
    spr('dome',.95,'lighter')
   })
  }
  spr('pod')
  // ---- the tar runs down and off it
  if(wet<1){c.save();const p=new Path2D();p.moveTo(255,560);for(let x=255;x<=545;x+=6)p.lineTo(x,132+400*wet+15*sin(x*.045+1)+9*sin(x*.102+t*18)-46*pow(max(0,sin(x*.066+.6)),7)*bump(wet,0,1));p.lineTo(545,560);p.closePath();c.clip(p);spr('podt');c.restore()}
  // ---- the hands
  const hold=.020*sway(2.2,.6)+(first?-.05*hit(t,.352,.03,70):0)
  for(const [s,k] of [[1,'L'],[-1,'R']]){
   c.save();c.translate(WR[0],WR[1]);c.rotate(s*hold);c.translate(-WR[0],-WR[1])
   if(gild<1)spr('tar'+k);if(gild>=1)spr('gold'+k);else if(gild>0)through(c,x=>{const r=gild*190;x.fillStyle=rad(x,WR[0],WR[1],r,[0,'rgba(0,0,0,1)'],[.86,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']);x.fill(disc(WR[0],WR[1],r))},x=>{const q=table['gold'+k];x.drawImage(img,...q)})
   c.restore()
  }
  if(gild>0&&gild<1&&first)glow(WR[0],WR[1],150*gild+30,'rgba(255,190,80,',.55*bump(gild,0,1))
  spr('knot',first?S(t,.306,.318):1-S(L,.44,.52))
  // ---- the open sensor lies in front of everything
  if(F.f>0){const a=first?S(t,.36,.38):1,click=e<0?0:max(0,...CLICK.map(q=>e<q?0:exp(-(e-q)/.045)*S(e,q,q+.012)));chip(c,spr,'open'+F.f,F.x,F.y,F.s,F.r);if(F.f===6){c.save();c.globalCompositeOperation='lighter';chip(c,spr,'openx',F.x,F.y,F.s,F.r,first?.75:.42+.58*click);c.restore();glow(F.x,F.y,62,'rgba(255,130,40,',(first?.25:.16+.34*click)*out_)}}
  c.restore()
 }
 // ---- threads of tar still tie the pod to the sea
 if(first&&t>.196&&t<.338){const y0=WR[1]+16+P,Y=level(t),k=S(t,.286,.332),a=y0+(Y-y0)*k;if(a<Y-2){const q=table.col,W=30*(1-.55*bump(ramp(t,.21,.33),0,1))*(1-.5*k);c.save();c.drawImage(img,q[0],q[1],q[2],q[3],400-W/2,a,W,Y+6-a);c.restore()}}
 if(first&&t>.252&&t<.40)for(let i=0;i<11;i++){const a=.256+.010*i+.006*rnd(i,1),v=t-a,x=[352,468,300,498,382,430,322,480,408,150,640][i],y0=i>8?742:[486,470,392,398,500,502,440,436,508][i]+P;if(v<0)continue;const y=y0+9+ (i>8?16000:22000)*v*v,Y=max(level(t),y0+60);if(y>Y)continue;const r=2.6+1.4*rnd(i,6);c.save();c.translate(x,y);c.scale(1,1+min(1.6,v*40));fill(c,disc(0,0,r),'#0b0c10');fill(c,disc(-r*.3,-r*.35,r*.30),'rgba(200,214,230,.75)');c.restore()}
 // ================================================ light that goes round: the scan, the like
 const wavefront=(x,y,r,a,k,mid,half,n,step,crest=1)=>{ // an arc that fades toward both ends, with a train of fainter ones behind it
  if(a<=.004||r<6)return;c.save();c.globalCompositeOperation=day?'source-over':'lighter';c.lineCap='butt';const g=c.createConicGradient(mid-PI,x,y),h=half/TAU;for(const [o,q] of [[0,0],[.5-h,0],[.5-h*.55,.45],[.5,1],[.5+h*.55,.45],[.5+h,0],[1,0]])g.addColorStop(o,k+q+')');c.strokeStyle=g
  for(let i=0;i<n;i++){const R=r-i*step;if(R<4)break;c.globalAlpha=a*(i?.30*pow(1-i/n,1.8)*(crest?1:S(i,0,7)*1.5):crest);if(!i&&!crest)continue;c.lineWidth=i?step:2.2;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke()}
  c.restore()}
 if(first&&t>.368&&t<.47){const m=ramp(t,.370,.455);wavefront(ALERT[0],ALERT[1],26+640*m,.80*S(m,0,.10)*(1-S(m,.62,1)),day?'rgba(30,120,185,':'rgba(120,205,255,',PI*.66,1.15,24,4)}
 if(e>.95&&e<1.45){const m=ramp(e,.96,1.36);for(const q of [.08,.92])wavefront(PC[0],PC[1],120+190*out(m),.62*S(m,0,.10)*(1-S(m,.30,1))*out_,day?'rgba(220,130,10,':'rgba(255,186,84,',PI*q,1.5,30,3.4,0);glow(PC[0],PC[1],300,day?'rgba(255,170,60,':'rgba(255,160,60,',.26*S(m,0,.14)*(1-S(m,.2,1))*out_)}
 // ================================================ timefall: it only ever falls
 if(L>0&&L<.72){
  const a=S(L,0,.07)*(1-S(L,.46,.68));c.save();c.lineCap='round';for(let g=0;g<3;g++){c.strokeStyle=day?`rgba(58,78,104,${a*(.24+.14*g)})`:`rgba(176,206,232,${a*(.22+.15*g)})`;c.lineWidth=1.0+.45*g;c.beginPath();for(let i=0;i<26;i++){const j=i+g*40,x=54+rnd(j,1)*692,v=1.5+.35*g+.4*rnd(j,2),y=((rnd(j,3)+L*v)%1)*700+34,l=(26+14*g)*min(1,(y-34)/60,(740-y)/60);if(l<3)continue;c.moveTo(x,y);c.lineTo(x-2.2,y+l)}c.stroke()}c.restore()
  // small rings of wet light on top of the cases
  if(L<.42){c.save();c.globalCompositeOperation=day?'source-over':'lighter';for(let i=0;i<14;i++){const p=(L*7+rnd(i,8))%1,x=80+rnd(i+floor(L*7+rnd(i,8))*31,4)*650,b=a*(1-p)*.5;c.globalAlpha=b;c.fillStyle=day?'rgba(60,80,110,1)':'rgba(190,220,245,1)';c.fillRect(x-7*p-2,509,4+14*p,1.4)}c.restore()}
 }
 // ================================================ what stays: one print, black, with gold leaf on it
 if(L>.83){const k=S(L,.835,.925),g=S(L,.90,.985),y=lerp(700,628,S(L,.84,.94)),s=.55+.45*k;c.save();c.translate(400,y);c.scale(s*(1+.12*(1-k)),s*(.35+.65*k));spr('leaf0',S(L,.835,.87));c.restore();if(g>0){c.save();c.translate(400,y);c.scale(s,s);if(g>=1)spr('leaf');else{const q=table.leaf,e=72-186*g;through(c,x=>{x.fillStyle=lin(x,0,e-16,0,e+16,[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,1)']);x.fillRect(-90,e-16,180,300)},x=>x.drawImage(img,...q))}c.restore();if(g<1)glow(400,y,90*s,'rgba(255,196,90,',.5*bump(g,0,1))}}
}
const f3=v=>{const s=v.toFixed(4);return s}
export const shader=`
// the sea of tar: level, half its width, half its depth
vec3 strandSea(float t,float L){
 if(t<.4)return vec3(742.-92.*smoothstep(.018,.075,t)+92.*smoothstep(.275,.352,t),395.*(1.-pow(1.-clamp((t-.012)/.050,0.,1.),3.))*(1.-.45*smoothstep(.300,.362,t)),96.*smoothstep(.012,.070,t)*(1.-.90*smoothstep(.285,.356,t)));
 return vec3(700.,365.*smoothstep(.26,.46,L)*(1.-.92*smoothstep(.80,.93,L)),66.*smoothstep(.26,.46,L)*(1.-.80*smoothstep(.80,.93,L)));}
float strandFlake(vec2 q){vec2 g=q/vec2(15.,11.)+.62*vec2(sin(q.y*.137+1.7*sin(q.x*.061)),sin(q.x*.113+1.9*sin(q.y*.083)))+.30*vec2(sin(q.y*.41+q.x*.09),sin(q.x*.37-q.y*.11));return floor(7.*clamp(.66*hash(floor(g))+.36*(q.y-505.)/215.,0.,.999));}
vec4 strandOne(sampler2D tex,vec2 q,float L,float m){
 float a=max(0.,L-(.330+.026*m));vec2 p=q-vec2((hash(vec2(m,3.))-.5)*160.*a,5200.*a*a);
 if(p.y<(abs(p.x-400.)<140.?513.:498.)||(a>.004&&q.y>704.+34.*(hash(vec2(m,8.))-.35))||strandFlake(p)!=m)return vec4(0.);return textureLod(tex,p/800.,0.);}
// what stands on the sea; the rusted cargo comes down in flakes
vec4 strandStand(sampler2D tex,vec2 q,float L){
 if(L<.330||L>.625||q.y<(abs(q.x-400.)<140.?513.:498.))return textureLod(tex,q/800.,0.);
 vec4 s=vec4(0.),b;${[6,5,4,3,2,1,0].map(m=>`b=strandOne(tex,q,L,${m}.);s+=b*(1.-s.a);`).join('')}return s;}
// s stands at q, m is seen upside down in the sea
vec4 strandWade(vec4 s,vec4 m,vec2 q,vec3 P,float wave,float t,float L){
 if(P.y<2.)return s;
 vec2 d=vec2((q.x-400.)/P.y,(q.y-P.x)/max(P.z*(q.y<P.x?.52:1.),1.));float r=pow(pow(abs(d.x),2.7)+pow(abs(d.y),2.7),1./2.7)+.030*noise(vec2(q.x*.018,q.y*.040+now*.5));
 float a=smoothstep(1.,.985,r)*(1.-smoothstep(.340,.364,t)*(1.-step(.4,t)))*(1.-smoothstep(.90,.945,L)),y=q.y-P.x-wave,far=clamp(-y/max(P.z*.52,1.),0.,1.),near=clamp(y/max(P.z,1.),0.,1.);
 vec3 c=vec3(.010,.011,.014);float n=noise(vec2(q.x*.012+now*.25,q.y*.10-now*.35))+.5*noise(vec2(q.x*.030,q.y*.21+now*.6));
 c+=vec3(.070,.090,.115)*(smoothstep(.15,1.,n)*(.55+.9*far))+vec3(.055,.070,.090)*far*far;
 c+=m.rgb*.50*(1.-.75*near)*step(0.,y);
 float amber=t<.4?smoothstep(.186,.222,t)*(1.-smoothstep(.285,.330,t)):smoothstep(.60,.72,L)*(1.-smoothstep(.76,.86,L));vec2 g=(q-vec2(400.,P.x+10.))/vec2(150.,46.);c+=vec3(1.,.50,.12)*amber*exp(-dot(g,g))*(.55+.35*n);
 float lip=smoothstep(.915,.965,r)*(1.-smoothstep(.972,.992,r)),sun=pow(clamp(.5+.5*noise(vec2(q.x*.011+3.,now*.35)),0.,1.),1.6)*(.45+.55*smoothstep(500.,120.,q.x));c=mix(c,vec3(.004,.004,.006),smoothstep(.86,.93,r)*.75);c+=vec3(.46,.55,.64)*lip*(q.y>P.x?1.25*sun:.10+.30*sun);
 float line=exp(-sq(y/1.7))*smoothstep(.98,.8,abs(d.x));c+=vec3(.30,.35,.40)*line*.5;
 if(y<0.)return vec4(s.rgb+c*a*(1.-s.a),s.a+a*(1.-s.a));
 return vec4(c*a+s.rgb*(1.-a),a+s.a*(1.-a));}
float strandRipple(vec2 q,float Y){float d=max(q.y-Y,0.);return (sin(d*.42-now*9.+q.x*.018)+.6*sin(d*.19+now*6.-q.x*.031))*(1.2+d*.045);}
vec4 strandLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv),q=uv*800.;float edge=mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t)),L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.);
 if((t>.366&&L<.24)||L>.95)return textureLod(tex,uv,0.)*edge;
 vec3 P=strandSea(t,L);float wave=1.4*sin(q.x*.045+now*8.)+.8*sin(q.x*.083-now*11.),k=t<.4?1.:smoothstep(.56,.60,L);
 vec4 s=strandStand(tex,q,L);if(abs(q.x-400.)<P.y||t<.4)s*=1.-smoothstep(P.x-.9,P.x+.9,q.y-wave)*k;
 float o=strandRipple(q,P.x);vec2 h=vec2(q.x+o,P.x-(q.y-P.x)*2.7+o*1.5);vec4 m=h.y<0.||h.y>P.x?vec4(0.):textureLod(tex,h/800.,1.2)*(t<.4?1.:1.-.8*smoothstep(.36,.5,L)*(1.-smoothstep(.58,.64,L)));
 return strandWade(s,m,q,P,wave,t,L)*edge;}
vec4 strandCut(vec2 uv,float t,vec2 p,float k){
 if(t>${f3(overlap)})return strandLayer(liveMap,uv,t);
 if(t<.012)return textureLod(prevMap,uv,0.);
 vec2 q=uv*800.;vec3 P=strandSea(t,0.);float D=9.*smoothstep(.090,.100,t)+780.*pow(clamp((t-.110)/.066,0.,1.),2.1),wave=1.4*sin(q.x*.045+now*8.)+.8*sin(q.x*.083-now*11.),cutoff=1.-smoothstep(P.x-.9,P.x+.9,q.y-wave)*smoothstep(0.,9.,D);
 vec2 a=vec2(q.x+3.*sin(q.y*.03+t*60.)*smoothstep(0.,60.,D),q.y-D)/800.;vec4 b=a.y<0.?vec4(0.):textureLod(prevMap,a,0.)*cutoff,s=textureLod(liveMap,uv,0.)*(1.-smoothstep(P.x-.9,P.x+.9,q.y-wave));s=s+b*(1.-s.a);
 float o=strandRipple(q,P.x);vec2 h=vec2(q.x+o,P.x-(q.y-P.x)*2.7+o*1.5),i=vec2(h.x,h.y-D)/800.;vec4 m=h.y<0.?vec4(0.):textureLod(liveMap,h/800.,1.2),z=i.y<0.?vec4(0.):textureLod(prevMap,i,1.2);m=m+z*(1.-m.a);
 return strandWade(s,m,q,P,wave,t,0.);}`
