// Hi-Fi RUSH. Six beats per exposure. The pick's six contacts also drive the sound render.
import timing from '../timing.json' with { type: 'json' }
// Modelled in Blender and inked like a comic: paint/hifi_set.py and paint/toon.py, paint/ink.py and paint/hifi_pack.py.
import {clamp,lerp,ramp,S,out,back,since,fract,rnd,sprites,put,chip,through,inside,disc,fill,line} from '../kit.js'
import {table} from '../tables/hifi.js'
export const maps={sheet:new URL('../../../assets/marks/hifi.webp',import.meta.url).href}
export const notes={
 idea:'一台会打拍子的音箱兔子。耳朵是两只红号角喇叭，一只立着、一只被软管牵歪；眼睛是两只低音单元，跟着拍子一鼓一鼓；鼻子是一片红色的吉他拨片，嘴是一排跳动的电平灯，脖子上系着主角的红围巾。SORA 是漫画里那种用刀切出来的拟声大字，STUDIO 是节拍机上的六个打击垫，一拍亮一个，六拍正好走完一轮。',
 research:'《Hi-Fi RUSH》的世界整个踩在拍子上：灯、机器、敌人、脚步都跟着音乐动；画面是赛璐璐的平涂、硬边阴影、网点和粗细会变的墨线，过场像一页页翻动的漫画分格。主角胸口嵌着音乐播放器，围一条红围巾，武器是废铁吸成的吉他。没有用标题的字，也没有画人物和那只猫。',
 sources:['https://bethesda.net/en/game/hifirush','https://store.steampowered.com/app/1817230/HiFi_RUSH/']
}
export const overlap=.284
export const legibleAt=.520
const stroke=timing.downstroke
export const rest=stroke.rest
// The full-size mark folds into the strings *after* its resting pose.
// Let the sixth note ring until the pick lands in the last comic panel.
export const presentThrough = rest + (1 - rest) * .79
const {sin,cos,PI,abs,min,max,exp,pow,floor,round,hypot}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
const s16=1/24,BEAT=1/6
// a push on the beat: quick in, slow out; nothing left of it when the next one comes
const push=(p,e=.62)=>S(p,0,.10)*(1-S(p,.10,e))
// ================================================ the comic page: five lines cut it into four panels
const edge=(x,y,X,Y)=>{const l=hypot(X-x,Y-y),n=[-(Y-y)/l,(X-x)/l];return [...n,n[0]*x+n[1]*y]},turn=e=>e.map(v=>-v)
const TOP=edge(70,84,726,58),BOT=edge(732,716,78,742),LEF=edge(78,742,70,84),RIG=edge(726,58,732,716),VR=edge(356,740,430,60),VL=turn(VR),HL=edge(60,352,400,392),HR=edge(390,452,740,404)
const GUT=7,inn=e=>[e[0],e[1],e[2]+GUT]
const PANEL=[[TOP,inn(VL),inn(turn(HL)),LEF],[TOP,RIG,inn(turn(HR)),inn(VR)],[inn(HL),inn(VL),BOT,LEF],[inn(HR),RIG,BOT,inn(VR)]]
const meet=(a,b)=>{const d=a[0]*b[1]-a[1]*b[0];return [(a[2]*b[1]-b[2]*a[1])/d,(a[0]*b[2]-b[0]*a[2])/d]}
const corners=(E,o=0)=>{const q=E.map(e=>[e[0],e[1],e[2]-o]);return q.map((e,i)=>meet(q[(i+3)%4],e))}
const trace=P=>{const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}
const CARD=PANEL.map(E=>{const a=corners(E),b=corners(E,7.4),d=corners(E,10.6),m=[0,1].map(i=>a.reduce((s,q)=>s+q[i],0)/4),ring=P=>{const p=trace(P);p.addPath(trace(a));return p};return {in:trace(a),white:ring(b),black:ring(d),mid:m}})
const VLINE=[430,60,356,740],HLINE=[[70,353,386,390],[732,405,400,451]]
const FIRST=.030,SECOND=.066,SWAP=[3,4,5,6].map(i=>i*s16),APART=7*s16-.004
const PAPER='#fff6e2',INK='#0b0913'
// ================================================ the rabbit: places on the sheet
const EYE=[[306,263],[469.3,263]],NOSE=[388.4,311.8],LAND=8*s16,SLAM=[9,10,11,12].map(i=>i*s16),LETTERS=[['S',160,590],['O',318,590],['R',474,600],['A',628,608]],PAD=.5,PD=1/72
const Q=105.91,mx=x=>(x+3.665)*Q,my=z=>(3.6483-z)*Q,upper=x=>.52-.10*(1-(x/.92)**2)+.16*(abs(x)/.92)**3,lower=x=>.20-.13*(1-(x/.80)**2)
const COLS=13,ROWS=5,LED=['#26d9ee','#26d9ee','#ffd62a','#ff9a1f','#ff4136']
const TOSS=.375,EVERY=2
const STRING=['#ff4136','#ff8a1f','#ffd021','#fff4dc','#22cfe6','#ff5fa2'],SY=i=>258+56*i,STRUM=i=>stroke.first+stroke.step*i
let kept
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);const spr=sprites(c,img,table)
 const L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.09),left=now-(L>0?t-rest:0)
 const n6=now*6+1e-6,ph=fract(n6),step=floor(n6),half=fract(n6/2),kick=push(ph)*calm,nod=push(half,.55)*calm
 const sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const lay=(k,o={},far=1)=>{if(table['_'+k]&&far>0){c.save();c.globalCompositeOperation='source-atop';put(c,spr,'_'+k,{...o,x:(o.x||0)+5*far,y:(o.y||0)+7*far,a:min(1,1.25-.25*far)*(o.a??1)});c.restore()}put(c,spr,k,o)}
 // cloth in the wind: upright slices that lie on whole pixels
 const flutter=(k,f)=>{const q=table[k],m=c.getTransform(),[sx,sy,sw,sh,x,y,W,H]=q;for(let X=floor(m.a*x+m.e);X<m.a*(x+W)+m.e;X+=2){const p=max(x,(X-m.e)/m.a),e=min(x+W,(X+2-m.e)/m.a);if(e>p)c.drawImage(img,sx+(p-x)/W*sw,sy,(e-p)/W*sw,sh,p,y+f((p+e)/2),e-p,H)}}
 // ---- pieces of the rabbit
 const lids=(i,down)=>{const [x,y]=EYE[i];c.save();c.beginPath();c.arc(x,y,50.5,0,TAU);c.clip();put(c,spr,i?'lidR':'lidL',{y:down});c.restore()}
 const eye=(i,pump,look,down)=>{const [x,y]=EYE[i],s=1+.055*pump;put(c,spr,i?'coneR':'coneL',{s,o:[x,y]});put(c,spr,i?'capR':'capL',{x:look[0],y:look[1],s:1+.13*pump,o:[x+3,y+4]});lids(i,down)}
 const mouth=(power)=>{through(c,x=>{sprites(x,img,table)('mouth')},x=>{x.globalCompositeOperation='source-atop'
  for(let i=0;i<COLS;i++){const X=-.795+1.59*(i+.5)/COLS,zt=upper(X)-.050,zb=lower(X)+.052,m=abs(i-(COLS-1)/2)/((COLS-1)/2),n=.5+.5*sin(now*(9+2.3*rnd(i,3))+rnd(i,5)*9),e=push(fract(n6+(i%3)*.33),.9),v=ROWS*power*clamp(.20+.42*kick*(1-m*.45)+.30*e*(.35+.65*rnd(i,floor(n6+(i%3)*.33)))+.16*n)
   for(let j=0;j<ROWS;j++){const a=lerp(zb,zt,(j+.10)/ROWS),b=lerp(zb,zt,(j+.90)/ROWS),on=clamp(v-j+.35);x.fillStyle=on>.02?LED[j]:'#2b2750';x.globalAlpha=on>.02?.30+.70*on:.75;x.fillRect(mx(X-.049),my(b),Q*.098,(b-a)*Q)}}
  x.globalAlpha=1})}
 // arcs of sound that jump out of a horn
 const arcs=(x,y,r,q,z=1)=>{['arcA','arcB','arcC'].forEach((k,i)=>{const m=(q-.10*i)/.62;if(m>0&&m<1)chip(c,spr,k,x+sin(r)*(-14+22*m),y-cos(r)*(-14+22*m),z*(.90+.14*m),r,min(1,(1-m)*7))})}
 // ================================================ leaving, second half: the strings and the pick
 if(L>=.275){strings();return}
 // ================================================ the comic page
 if(first&&t<APART+.075){
  // the rabbit already stands behind the panels when they part
  if(t>APART-.012)band()
  page()
  return
 }
 band()
 if(L>0)squeeze()
 // ---- everything that belongs to the logo
 function band(){
  c.save();c.translate(400,404);c.scale(.96,.96);c.translate(-394,-400)
  const come=first?ramp(t,APART-.012,LAND):1,z=first?lerp(.62,1,out(come))+.050*hit(t,LAND,.030,110):1,jolt=SLAM.reduce((s,a)=>s+hit(t,a,.016,150),0)
  const side=(step%4<2?1:-1),lean=(first?S(t,LAND,LAND+.16):1)*calm*side*lerp(-1,1,S(fract(n6/2),0,.32)),q=since(left,rest+TOSS,EVERY),fly=q<0||q>=2*BEAT?-1:q/(2*BEAT),catchit=q<0?0:hit(q,2*BEAT,.045,46)*calm
  const pop=S(L,.0,.05),y=5.5*nod+2.2*jolt+3.5*catchit+7*hit(L,.035,.05,30),r=.0125*lean+.004*jolt,sq=[z*(1+.012*nod),z*(1-.016*nod)]
  // the cloth is behind everything but the ears
  const x0=400,body=()=>{c.translate(390,412);c.rotate(r);c.scale(...sq);c.translate(-390,-412+y)}
  c.save();if(first&&t<LAND+.02){c.translate(x0,360);c.scale(z,z);c.translate(-x0,-360)}c.translate(0,y*.6)
  const gale=first?.4+.6*S(t,LAND,.60):1
  flutter('tailA',x=>{const k=clamp((x-406)/307);return gale*(13*pow(k,1.15)*(sin(k*7.6-now*11)+.35*sin(k*15-now*19+1))-9*k*kick)-(1-calm)*0});flutter('tailB',x=>{const k=clamp((398-x)/220);return gale*(9*pow(k,1.15)*(sin(k*6.4-now*12.4+2)+.3*sin(k*13-now*21))-6*k*kick)})
  c.restore()
  c.save();body()
  const flap=first?hit(t,LAND,.040,80):0,eL=.022*lean+.030*kick*(step%2?0:1)+.16*flap+.10*hit(L,.03,.05,30),eR=.030*lean-.040*kick*(step%2?1:0)-.20*flap-.12*hit(L,.03,.05,30)
  // sound comes out of one horn, then out of the other
  if(!first&&calm>0||t>LAND){const p=ph/1;c.save();c.globalAlpha=calm;step%2?arcs(566,132,1.20,p):arcs(284,126,-1.18,p,.92);c.restore()}
  put(c,spr,'earL',{r:-eL,o:[322,222],s:1+.028*kick*(step%2?0:1)});put(c,spr,'earR',{r:-eR,o:[470,222],s:1+.032*kick*(step%2?1:0)})
  spr('cab');mouth(first?S(t,LAND-.02,LAND+.03):1-S(L,.02,.08))
  // the eyes: they follow the pick when it is thrown
  const fw=fly<0?0:4*fly*(1-fly),gl=(()=>{const g=since(left,rest+TOSS+.67,EVERY);return g<0?0:(S(g,0,.06)*(1-S(g,.30,.36))-S(g,.42,.48)*(1-S(g,.72,.80)))*calm})(),look=[8*gl,-13*pow(fw,.7)*(fly<0?0:1)+(1-calm)*0],bl=[.04,.09,1.21].reduce((m,a)=>{const b=since(left,rest+a,EVERY);return b<0?m:max(m,bump(b,0,.075))},0)
  const down=first?lerp(-50,-14,S(t,LAND+.05,LAND+.10)):-14-16*fw+86*bl-10*S(L,.01,.05)
  eye(0,kick,look,down);eye(1,kick,look,down)
  // the pick
  if(L<=.02){const f=fly<0?0:fly,h=-128*4*f*(1-f),s=1+.55*fw,k=cos(f*TAU*2);if(fly>=0){c.save();c.globalCompositeOperation='source-atop';put(c,spr,'_pick',{x:5+10*fw,y:7+24*fw,a:1-.6*fw,s:[s*max(.08,abs(k)),s],o:NOSE});c.restore()}if(fly<0)lay('pick',{y:-1.5*catchit,s:1+.05*kick,o:NOSE},.6)
   if(fly>=0)put(c,spr,'pick',{y:h,s:[s*(k<0?-1:1)*max(.08,abs(k)),s],r:.5*sin(f*TAU),o:NOSE})}
  c.restore()
  // the scarf's bow
  const by=y*.9,br=.03*lean,B=[397.7,416],g=first?back(ramp(t,LAND-.02,LAND+.03),2.0):1
  if(g>0){lay('bowL',{y:by,r:br+.05*kick+.03*sway(3.1,.3),s:[g,g],o:B},.9);lay('bowR',{y:by,r:br-.05*kick-.03*sway(2.8,1.1),s:[g,g],o:B},.9);lay('knot',{y:by,s:g,o:B},.6)}
  if(q>=0&&q>=2*BEAT&&q<2*BEAT+.12&&calm>.5){const k=ramp(q-2*BEAT,0,.12);chip(c,spr,'spark',NOSE[0]+34,NOSE[1]-30+y,.9*sin(k*PI),.6*k)}
  // ---- the drum machine
  const e=first?back(ramp(t,LAND+.012,LAND+.056),1.4):1;if(e>0){c.save();c.translate(0,(1-e)*240+1.6*jolt+1.5*kick);spr('box')
   // a row of lamps runs along above the pads, four to a beat
   const at=first?(t-LAND)*24:n6*4,cur=floor(at)%24;for(let i=0;i<24;i++){const d=(cur-i+24)%24,on=first&&t<PAD?0:d===0?1:d<5?.62-.12*d:0;c.fillStyle=on>.9?'#fff3c4':on>0?'#ff4136':'#3a3468';c.globalAlpha=on>0?.35+.65*on:.9;c.fillRect(176.5+i*17.42,654.5,12.6,5.6)}
   c.globalAlpha=1
   for(let i=0;i<6;i++){const a=PAD+i*PD,k=first?ramp(t,a-.012,a):1;if(k<=0)continue;const mine=!first||t>rest-.02?(step%6===i?push(ph,.95)*calm:0):0,p=max(mine,first?push(ramp(t,a-.004,a+.09)):0),cx=[204.7,276,346,417,493,565][i];put(c,spr,'pad'+i,{y:3.2*p-(1-out(k))*46,s:first?lerp(1.5,1,out(k)):1-.035*p,o:[cx,700],a:k>.12?1:0});if(p>.02)put(c,spr,'pad'+i,{y:3.2*p,s:1-.035*p,o:[cx,700],a:.55*p,mode:'lighter'})}
   c.restore()}
  // ---- four loud letters, one on every sixteenth
  for(const [i,[k,cx,cy]] of LETTERS.entries()){
   const a=SLAM[i],m=first?ramp(t,a-.026,a):1;if(m<=0)continue
   if(first&&t>=a&&t<a+.055){const v=ramp(t,a,a+.055);chip(c,spr,'pow',cx,cy-78,(.86+.32*out(v)),i*.7,1-S(v,.80,1))}
   const mine=step%6===i?1:0,h=mine*bump(ph,0,.72)*calm,land=((step+5)%6===i?hit(ph,0,.16,17):0)*calm+(mine?hit(ph,.72,.10,17)*S(ph,.72,.74):0)*calm*.6,f=1-m*m*(1.5-.5*m)
   const sz=1+1.15*f,sx=sz*(1+.030*land-.02*h),sy=sz*(1-.045*land+.03*h);lay(k,{x:[34,8,-8,-34][i]*f,y:-13*h-90*f+(first?1.4*jolt:0),r:(i%2?1:-1)*(.5*f+.05*hit(t,a,.020,150)+.010*sway(2.3+.2*i,i)+.022*h),s:[sx,sy],o:[cx,cy],a:min(1,m*4)},1+5*f)}
  c.restore()
 }
 // ---- the page: the old picture lies in the panels (shader), one new picture after the other covers it
 function page(){
  const slash=(x,y,X,Y,k)=>{if(k<=0)return;const p=new Path2D();p.moveTo(x,y);p.lineTo(lerp(x,X,k),lerp(y,Y,k));line(c,p,INK,21.4,'butt');line(c,p,PAPER,14.6,'butt')}
  if(t<SECOND+.0165){slash(...[430+7.4,-8,356-9,825],ramp(t,FIRST,FIRST+.0125));HLINE.forEach(l=>slash(...l,ramp(t,SECOND,SECOND+.0165)))
   const f=ramp(t,SECOND,SECOND+.0165);if(f>0){const z=lerp(1.34,1,out(f));c.save();c.translate(400,400);c.scale(z,z);c.translate(-400,-400);const p=trace([[70,84],[726,58],[732,716],[78,742]]);line(c,p,INK,21.4,'butt','miter');line(c,p,PAPER,14.6,'butt','miter');c.restore()}
   return}
  const away=ramp(t,APART,APART+.070),e=away*away*(1.7-.7*away),jump=SWAP.reduce((s,a)=>s+hit(t,a,.012,150),0)
  const place=i=>{const [x,y]=CARD[i].mid,X=x-400,Y=y-400;c.translate(x+X*e*2.7+1.6*jump*(i%2?1:-1),y+Y*e*2.7+1.2*jump);c.rotate((i===0||i===3?-1:1)*.42*e);const z=1-.18*e;c.scale(z,z);c.translate(-x,-y)}
  for(const [k,col] of [['black',INK],['white',PAPER]])for(let i=0;i<4;i++){c.save();place(i);fill(c,CARD[i][k],col,'evenodd');c.restore()}
  for(let i=0;i<4;i++){c.save();place(i);const a=SWAP[i]-.010,k=out(ramp(t,a,a+.020));if(k>0){c.save();c.clip(CARD[i].in);c.translate(...CARD[i].mid);const d=1-k;c.translate([-1,1,-1,1][i]*d*360,[0,0,0,0][i]);scene(i,t-SWAP[i]);if(k<1){c.fillStyle=INK;c.fillRect(i%2?-236:226,-240,10,480)}c.restore()}line(c,CARD[i].in,INK,4.4,'butt','miter');c.restore()}
 }
 // four close-ups; the middle of the panel is 0, 0
 function scene(i,m){
  const j=hit(m,.004,.016,150),g=1+.10*ramp(m,0,.17),beat=push(ramp(m,0,.09))+push(ramp(m,2*s16,2*s16+.09))
  spr('bg'+i)
  const near=(x,y,z)=>{c.scale(z*g,z*g);c.translate(-x,-y)}
  if(i===0){c.rotate(.10);near(292,128,1.62);arcs(286,126,-1.15,fract(m*12)*.9,1.02);arcs(292,126,1.25,fract(m*12)*.9,.96);put(c,spr,'earL',{r:.10*j,s:1+.10*beat,o:[322,200]})}
  if(i===1){c.rotate(-.09);near(316,258,1.95);spr('cab');eye(0,1.4*beat,[4*ramp(m,.02,.10),2],lerp(74,-30,back(ramp(m,.004,.040),1.4)));lay('pick',{o:NOSE},.6)}
  if(i===2){c.rotate(-.12);near(258,694,1.95);spr('box');for(let q=0;q<6;q++){const p=q===1?push(ramp(m,0,.10)):q===2?push(ramp(m,s16,s16+.10)):0,cx=[204.7,276,346,417,493,565][q];put(c,spr,'pad'+q,{y:4*p,s:1-.06*p,o:[cx,700]});if(p>.02)put(c,spr,'pad'+q,{y:4*p,s:1-.06*p,o:[cx,700],a:.6*p,mode:'lighter'})}}
  if(i===3){c.rotate(.07);near(412,408,1.70);const k=back(ramp(m,-.004,.036),2.2);flutter2('tailA',m,k);flutter2('tailB',m,k);lay('bowL',{r:.2*j,s:[k,k],o:[397.7,416]});lay('bowR',{r:-.2*j,s:[k,k],o:[397.7,416]});spr('knot')}
 }
 function flutter2(k,m,z){put(c,spr,k,{o:[397.7,416],s:[1,z],r:(k==='tailA'?-1:1)*.10*sin(m*46)})}
 // ================================================ leaving, first half: the picture is squeezed into six strings
 function squeeze(){
  const k=i=>{const v=ramp(L,.055+.016*i,.185+.016*i);return v*v*v*(v*(6*v-15)+10)};if(L<=.055)return pickup()
  const n=c.canvas.width;if(!kept||kept.width!==n)kept=new OffscreenCanvas(n,n);const x=kept.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(c.canvas,0,0)
  c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n);c.restore();c.imageSmoothingQuality='medium'
  for(let i=0;i<6;i++){const e=k(i),y=40+120*i,h=lerp(120,5,e),Y=lerp(y+60,SY(i),e);c.drawImage(kept,0,y*u,n,120*u,0,Y-h/2,800,h);string(i,S(L,.150+.016*i,.185+.016*i))}
  c.imageSmoothingQuality='low';pickup()
 }
 function string(i,a,swing=0,wide=0,thin=1){
  if(a<=.003)return;const y=SY(i),x0=lerp(400,92,1),x1=708,W=(8.2-.80*i)*thin,p=new Path2D(),curve=(p,A)=>{for(let j=0;j<=44;j++){const v=j/44,X=lerp(x0,x1,v),Y=y+A*sin(v*PI)+A*.22*sin(v*TAU+1);j?p.lineTo(X,Y):p.moveTo(X,Y)}}
  c.save();c.globalAlpha=a
  if(wide>1){for(const s of [-1,1]){const g=new Path2D();curve(g,wide*s);c.globalAlpha=a*.60*min(1,wide/6);line(c,g,STRING[i],2.4,'round')}c.globalAlpha=a}
  curve(p,swing);line(c,p,INK,W+5.4,'round');line(c,p,STRING[i],W,'round');line(c,p,'rgba(255,255,255,.55)',W*.28,'round');c.restore()
 }
 // the nose jumps off, grows, and becomes the plectrum it always was
 function pickup(){if(L>.02)pick()}
 function pick(){
  const G=(x,y)=>[400+.96*(x-394),404+.96*(y-400)],[ax,ay]=G(...NOSE),a=ramp(L,.02,.27),b=ramp(L,.300,.600),d=ramp(L,.600,.740),f=ramp(L,.740,.845);let x,y,s,r,k=1
  if(b<=0){const e=S(a,0,1);x=lerp(ax,486,e);y=lerp(ay,176,e)-96*4*e*(1-e);s=lerp(.96,3.0,back(ramp(a,0,.8),1.2));r=lerp(0,.62,e);k=cos(TAU*S(a,.05,.85))}
  else if(d<=0){const e=b*b*(3-2*b)*.5+b*.5,i=clamp((L-stroke.first)/stroke.step,-1,6);x=lerp(486,338,e);y=lerp(176,606,e);s=3.0;r=.62-.10*sin(clamp(i,0,5.5)*TAU)*(i>0?1:0)}
  else {const e=d;x=lerp(338,400,out(e));y=lerp(606,628,e*e)-46*4*e*(1-e)-13*4*f*(1-f);s=lerp(3.0,2.5,e);r=lerp(.62,TAU-.14,S(e,0,1))+.06*hit(L,.74,.04,30);k=cos(TAU*e)}
  const z=s*max(.10,abs(k))*(k<0?-1:1)
  if(d>0){c.save();c.globalAlpha=.55*S(d,.5,1)*(1-.35*4*f*(1-f));c.translate(x+6,628+9);c.rotate(-.14);c.scale(s,s);c.translate(-NOSE[0],-NOSE[1]);spr('_pick');c.restore()}
  c.save();c.translate(x,y);c.rotate(r);c.scale(z,s);c.translate(-NOSE[0],-NOSE[1]);spr('pick');c.restore()
  if(L>.735&&L<.86){const v=ramp(L,.738,.855);chip(c,spr,'pow',400,628,.52+.14*out(v),.4,1-S(v,.5,1))}
 }
 function strings(){
  for(let i=0;i<6;i++){const m=L-STRUM(i),a=1-S(m,.10,.25),A=m<0?0:34*exp(-m/.090);string(i,a,A*cos(max(0,m)*84),A,lerp(1,.35,S(m,.08,.25)))}
  pick()
 }
}
const v3=E=>`vec3(${E.map(v=>v.toFixed(4)).join(',')})`
export const shader=`
vec4 hifiLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the old picture is cut into a page of four panels and printed like a comic; the panels are then covered one after the other.
vec4 hifiCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=hifiLayer(liveMap,uv,t);if(t>${overlap.toFixed(3)})return s;
 vec2 q=uv*800.;const vec3 V=${v3(VR)},A=${v3(HL)},B=${v3(HR)},T=${v3(TOP)},U=${v3(BOT)},W=${v3(LEF)},X=${v3(RIG)};
 float v=dot(q,V.xy)-V.z,r=step(0.,v),h=mix(dot(q,A.xy)-A.z,dot(q,B.xy)-B.z,r),o=min(min(dot(q,T.xy)-T.z,dot(q,U.xy)-U.z),min(dot(q,W.xy)-W.z,dot(q,X.xy)-X.z)),d=step(0.,h);
 float c1=smoothstep(${(FIRST+.008).toFixed(4)},${(FIRST+.024).toFixed(4)},t),c2=smoothstep(${(SECOND+.004).toFixed(4)},${(SECOND+.022).toFixed(4)},t),x=t-${(SECOND+.018).toFixed(4)},j=exp(-max(x,0.)/.014)*sin(max(x,0.)*150.);
 float open=mix(1.,smoothstep(5.,7.,abs(v)),step(${FIRST.toFixed(3)},t))*mix(1.,smoothstep(5.,7.,abs(h)),step(${SECOND.toFixed(3)},t))*mix(1.,smoothstep(-1.,1.,o+300.*(1.-smoothstep(${SECOND.toFixed(3)},${(SECOND+.0165).toFixed(4)},t))),step(${SECOND.toFixed(3)},t));
 // every panel moves in on its own part of the picture
 vec2 m=mix(mix(vec2(240.,218.),vec2(222.,560.),d),mix(vec2(580.,245.),vec2(556.,582.),d),r),g=mix(vec2(-9.,10.),vec2(9.,-10.),r)*c1;
 float z=1.+.05*c1+(.30+.08*mix(1.-d,d,r))*c2+.05*j*c2+.9*max(0.,x);
 vec2 y=m+(q-m-g)/z-g*.4;vec2 w=min(y,800.-y);vec4 a=textureLod(prevMap,y/800.,0.)*step(0.,min(w.x,w.y));
 // printed: a dark violet ground, dots, and a pale light
 float l=dot(a.rgb,vec3(.3,.59,.11))/max(a.a,.02);vec2 n=mat2(.7071,.7071,-.7071,.7071)*q/8.5;n-=floor(n+.5);float dt=length(n)*1.414;
 vec3 tone=mix(mix(vec3(1.,.55,.10),vec3(.98,.25,.42),d),mix(vec3(.10,.72,.86),vec3(.98,.42,.14),d),r),ground=vec3(.115,.085,.27);
 vec3 f=mix(ground*.45,tone,smoothstep(dt-.10,dt+.10,(l-.10)*2.6));f=mix(f,vec3(1.,.965,.88),smoothstep(dt-.10,dt+.10,(l-.52)*2.8));
 float c3=smoothstep(${(SECOND+.004).toFixed(4)},${(SECOND+.030).toFixed(4)},t);vec4 paper=vec4(mix(ground,f,a.a),1.);a=mix(a,paper,c3)*open;
 return s+a*(1.-s.a);
}`
