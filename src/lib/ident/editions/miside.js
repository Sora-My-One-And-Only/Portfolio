// MiSide, second version: a window for a face. It wears a rabbit-ear headband, its curtains are tied back like Mita's hair, and something outside looks in.
// Modelled in Blender (paint/miside_set.py); the eyes, the breath and the lit window are painted in paint/miside_pack.py.
import {clamp,lerp,ramp,S,out,back,since,fract,rnd,sample,sprites,put,chip,through} from '../kit.js'
import {table} from '../tables/miside.js'
export const maps={sheet:new URL('../../../assets/marks/miside.webp',import.meta.url).href}
export const notes={
 idea:'一扇会看人的窗。窗上戴着兔耳发箍，粉色印花窗帘从中间分开，用蓝花扎起来，像米塔的两条低马尾；窗把手是一颗红心，正好当鼻子；窗外贴着一双大眼睛，嘴是有人用手指在起雾的玻璃上画的。窗台上坐着四个用她的衣服缝成的字母抱枕，下面挂着一串字母珠子。隔一会儿灯自己暗下来，眼睛变红，珠子一颗颗翻面，STUDIO 变成 BEHIND，然后又像什么都没发生过。',
 research:'《MiSide》把人关进一间甜得过分的小屋：粉色窗帘、小花、爱心和手缝的东西，背后是一个红着眼睛、不肯让你走的“她”。所以这里不画人，只画这间屋子的窗：白天看是可爱的兔子，灯一暗就知道外面有谁。',
 sources:['https://store.steampowered.com/app/2527500/MiSide/']
}
export const overlap=.153
export const legibleAt=.505
export const rest=.640
const {sin,cos,PI,abs,min,max,exp,pow,floor,round,log,hypot}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
// ================================================ the eye: two lids that meet
const LX=[...Array(22)].map((_,i)=>-44+4*i),lid=P=>{const s=sample(P,30);return LX.map(x=>{let i=0;while(i<s.length-2&&s[i+1][0]<x)i++;const a=s[i],b=s[i+1];return lerp(a[1],b[1],clamp((x-a[0])/((b[0]-a[0])||1)))})}
const UP=lid([[-44,8],[-40,-12],[-29,-31],[-9,-42],[13,-41],[30,-28],[38,-6],[40,10]]),LO=lid([[-44,8],[-37,25],[-19,38],[4,42],[25,36],[36,23],[40,10]]),SH=lid([[-44,10],[-30,22],[-4,29],[20,25],[40,11]])
const OPEN=[[1,'100'],[.78,'78'],[.5,'50'],[.24,'24'],[0,'0']]
const gap=OPEN.map(([k])=>{const p=new Path2D();LX.forEach((x,i)=>{const y=lerp(SH[i],UP[i],k);i?p.lineTo(x,y):p.moveTo(x,y)});for(let i=LX.length-1;i>=0;i--)p.lineTo(LX[i],lerp(SH[i],LO[i],.12+.88*k));p.closePath();return p})
const EYES=[[343,273],[457,273]]
// ================================================ places and times
const ZOOM=2.5,OUT=.205,HOME=.335,FALL=[.200,.236],PART=[.238,.322],TIE=[.316,.324],LAND=[.388,.414,.440,.466],BASE=[[163,632],[320,630],[478,631],[640,633]],MID=[[148,551],[315,550],[481,551],[645,552]]
const ROW=[['rose',22],['S',58],['sky',22],['T',58],['rose',22],['U',58],['hrt',34],['D',58],['rose',22],['I',58],['sky',22],['O',58],['rose',22]],LEN=ROW.reduce((s,q)=>s+q[1],0)
const BEAD=(()=>{let x=400-LEN/2;return ROW.map(([k,w])=>{x+=w;return [k,x-w/2]})})(),OTHER={S:'B',T:'E',U:'H',D:'I',I:'N',O:'D'},hang=x=>691+25*(1-((x-400)/298)**2)
const SLIDE=i=>.468+.0062*i
const DARK=.45,EVERY=3.4,LOOK=[[0,0,3],[.15,-8,9],[.38,0,1],[1.68,7,8],[2.02,-8,5],[2.42,-1,-6],[2.82,8,4],[3.22,0,3]],BLINK=[.12,1.64,2.38,2.78]
const GRAB=i=>.050+.052*i,CHAIN=j=>.250+.0075*j
let mist,veils=[]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.08),left=now-(L>0?t-rest:0)
 const sway=(f,p)=>(sin(w*f+p)-sin(p))*calm*(1-.8*evil)
 if(t<=.020)return
 // the lamp goes out now and then: q is the time since it began to
 const q=since(left,rest+DARK,EVERY),ev=q<0?0:S(q,0,.10)*(1-S(q,1.02,1.15)),dim=max(ev,S(L,0,.045)),evil=max(q<0?0:S(q,.04,.15)*(1-S(q,.97,1.10)),S(L,.02,.09))*(1-S(L,.395,.450))
 // the camera: close to the shut curtain, then back; at the end far away
 const z1=S(t,OUT,HOME),z2=S(L,.49,.82),sc=first?exp(lerp(log(ZOOM),log(.93),z1)):exp(lerp(log(.93),log(.30),z2)),yc=first?lerp(330,375,(1/sc-1/ZOOM)/(1/.93-1/ZOOM)):lerp(375,322,(sc-.93)/(.30-.93))
 const cam=x=>{x.setTransform(u,0,0,u,0,0);x.translate(400,400);x.scale(sc,sc);x.translate(-400,-yc)};cam(c);if(sc<.7)c.imageSmoothingQuality='medium'
 // cloth in rows that lie on whole device pixels; f(y) -> [moved by, how wide, about which x]
 const rows=(x,k,f,a=1,mode)=>{const e=table[k],m=x.getTransform(),[sx,sy,sw,sh,X,Y,W,H]=e;x.save();x.globalAlpha*=a;if(mode)x.globalCompositeOperation=mode;for(let y=max(0,floor(m.d*Y+m.f)),end=min(c.canvas.height,m.d*(Y+H)+m.f);y<end;y+=3){const p=max(Y,(y-m.f)/m.d),r=min(Y+H,(y+3-m.f)/m.d);if(r<=p)continue;const [d,g=1,o=X]=f((p+r)/2);x.drawImage(img,sx,sy+(p-Y)/H*sh,sw,(r-p)/H*sh,o+(X-o)*g+d,p,W*g,r-p)}x.restore()}
 const both=(x,f)=>{f(x,0);x.save();x.translate(800,0);x.scale(-1,1);f(x,1);x.restore()}
 // ================================================ arriving: two curtains run together in front of the old logo
 const drop=first?-200*(1-ramp(t,...FALL)**2)+5*hit(t,FALL[1],.016,150):0
 if(first&&t<FALL[1]){
  const pull=y=>{const m=ramp(t-.020*clamp((y-160)/330),.022,.118),e=m*m*(3-2*m);return [-44*(1-S(m,0,.30))+10*hit(t-.020*clamp((y-160)/330),.116,.0115,100),lerp(.12,1,e),241]}
  both(c,(x)=>{const m=ramp(t,.022,.118);if(m<1)for(const e of [3,6,9,13,17,22,28]){x.fillStyle=T.light?'rgba(24,8,30,.045)':'rgba(24,8,30,.07)';x.beginPath();x.moveTo(150,140);for(let y=140;y<=520;y+=20){const [d,g]=pull(y);x.lineTo(241+162*g+d+e,y+4)}x.lineTo(150,520);x.closePath();x.fill()}
   if(t>FALL[0]){x.save();x.beginPath();x.moveTo(228,560);x.lineTo(228,276+drop);for(let i=0;i<=24;i++){const a=(i/24-1)*1.483;x.lineTo(400+163*sin(a),290-163*cos(a)+drop)}x.lineTo(420,130+drop);x.lineTo(420,560);x.closePath();x.clip();rows(x,'drape',pull);x.restore()}else rows(x,'drape',pull)})
  dusk(c)
  if(t>FALL[0]){const spr=sprites(c,img,table);put(c,spr,'earL',{y:drop,r:-.3*(1-ramp(t,...FALL)),o:[322,140]});put(c,spr,'earR',{y:drop,r:.3*(1-ramp(t,...FALL)),o:[478,140]});spr2(c,'band',drop)}
  return
 }
 // it is dim behind a shut curtain
 function dusk(x){const k=1-S(t,.224,.300);if(!first||k<=0)return;x.save();x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(400,318,40,400,330,235);g.addColorStop(0,`rgba(40,8,46,${.04*k})`);g.addColorStop(1,`rgba(40,8,46,${.50*k})`);x.fillStyle=g;x.fillRect(180,60,440,520);x.restore()}
 function spr2(x,k,y){x.save();x.translate(0,y);sprites(x,img,table)(k);x.restore()}
 // ================================================ what is outside
 const gaze=()=>{const g=since(left,rest,EVERY);let i=0;while(i<LOOK.length-1&&LOOK[i+1][0]<=g)i++;const a=LOOK[(i+LOOK.length-1)%LOOK.length],b=LOOK[i],k=S(g-b[0],0,.040);return [lerp(a[1],b[1],k),lerp(a[2],b[2],k)]}
 const look=(()=>{if(first){const k=S(t,.366,.384),d=S(t,.600,.632);return [lerp(lerp(-6*sin(t*19),0,d),0,0)+5*sin((t-.38)*24)*k*(1-d),lerp(lerp(2,-7,k),3,S(t,.476,.500))]}const g=gaze(),e=S(L,.03,.10);return [lerp(g[0],0,e),lerp(g[1],5,e)]})()
 const wide=(()=>{if(first)return t<.336?0:t<.372?.24*S(t,.336,.346)*(1-bump(t,.352,.368)):lerp(.24,1,S(t,.372,.386))*(1-bump(t,.486,.508))
  const g=since(left,rest,EVERY);return (1-BLINK.reduce((m,a)=>max(m,bump(g,a,a+.075)),0)*calm)*(1-S(L,.400,.445))})()
 const pane=x=>{
  const spr=sprites(x,img,table);x.globalCompositeOperation='source-atop';spr('night')
  if(evil>0){x.fillStyle=`rgba(70,0,26,${.42*evil})`;x.fillRect(270,160,260,280)}
  for(let i=0;i<13;i++){const v=fract(rnd(i,2)+now*(.13+.09*rnd(i,3))),X=286+228*rnd(i,1)+7*sin(now*2.1+i*2.3),a=.75*(1-evil);chip(x,spr,'flake',X,158+285*v,.5+.8*rnd(i,4),0,a)}
  const k=OPEN.reduce((m,o,i)=>abs(o[0]-wide)<abs(OPEN[m][0]-wide)?i:m,0),glow=S(wide,0,.8)
  EYES.forEach(([X,Y],i)=>{x.save();x.translate(X,Y);const s=1+.05*evil;x.scale(s,s);spr('halo',.50*glow*(1-evil));spr('halor',(.80+.08*sin(now*5))*glow*evil);if(i)x.scale(-1,1)
   if(k<4){spr('eye'+OPEN[k][1]);x.save();x.clip(gap[k]);if(evil>0){x.fillStyle=`rgba(96,4,26,${.62*evil})`;x.fillRect(-50,-50,100,100)}if(i)x.scale(-1,1);x.translate(1+look[0],-1+look[1]);spr('iris');spr('irisr',evil);x.restore()
    x.save();x.clip(gap[k]);const y=lerp(29,-42,OPEN[k][0]),g=x.createLinearGradient(0,y,0,y+30);g.addColorStop(0,'rgba(14,6,40,.66)');g.addColorStop(1,'rgba(14,6,40,0)');x.fillStyle=g;x.fillRect(-50,-50,100,100);x.restore()}
   spr('lid'+OPEN[k][1]);x.restore()})
  // breath on the glass, and what the finger drew in it
  const f=(first?S(t,.420,.530):1)*(1-S(L,.10,.34)),breath=.86+.14*sin(now*2.6+.7);if(f>0){
   const [sx,sy,sw,sh,X,Y,W,H]=table.fog,b=table.wipe;if(!mist)mist=new OffscreenCanvas(sw,sh);const m=mist.getContext('2d'),r=sw/W,o=first?ramp(t,.532,.606):1
   m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='copy';m.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);m.setTransform(r,0,0,r,-X*r,-Y*r);m.globalCompositeOperation='destination-out'
   const to=lerp(b[4]-2,b[4]+b[6]+2,o),cut=x=>{x.beginPath();x.rect(b[4]-4,330,to-b[4]+4,110);x.clip()};if(o>0){m.save();cut(m);m.drawImage(img,...b);m.restore()}
   // a drop runs down from the drawing
   const e=since(left,rest+.26,1.7),d=e<0?-1:e/1.25,D=[[331,391],[469,391]][e<0?0:floor((left-rest-.26)/1.7)%2],y=D[1]+44*(d<0?0:.18*S(d,0,.30)+.22*S(d,.34,.50)+.60*S(d,.58,.95));if(d>=0&&d<1.36){m.globalAlpha=.85*(1-S(d,1.02,1.36));m.lineWidth=3;m.lineCap='round';m.beginPath();m.moveTo(D[0],D[1]);m.lineTo(D[0],y);m.stroke()}
   x.globalAlpha=f*breath*(1-.62*evil);x.drawImage(mist,X,Y,W,H);x.globalAlpha=1;if(o>0){x.save();cut(x);spr('rim',f*.9*(1-.62*evil));x.restore()}if(d>=0&&d<1)chip(x,spr,'drop',D[0],y,.82*S(d,0,.10),0,f)}
  // cushions that are already outside
  if(L>0){for(let i=0;i<4;i++)letter(x,i,true);beads(x,true)}
  spr('shine',1-.6*evil)
 }
 through(c,x=>sprites(x,img,table)('pane'),pane)
 // ================================================ the room; with the lamp out it is drawn on a sheet of its own and darkened there
 const layer=(i,f,shine)=>{if(dim<=0){f(c);return}const n=c.canvas.width;if(!veils[i]||veils[i].width!==n)veils[i]=new OffscreenCanvas(n,n);const x=veils[i].getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,n,n);cam(x);x.imageSmoothingQuality=c.imageSmoothingQuality;f(x)
  x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,640,0,700);g.addColorStop(0,`rgba(10,5,32,${.70*dim})`);g.addColorStop(1,i?`rgba(44,4,34,${.52*dim})`:`rgba(10,5,32,${.70*dim})`);x.fillStyle=g;x.fillRect(-1200,-1200,3200,3200)
  if(evil>0){x.globalCompositeOperation='lighter';x.globalAlpha=evil*(.93+.07*sin(now*5));shine(x);x.globalAlpha=1}
  x.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(veils[i],0,0);c.restore()}
 const shock=first?LAND.reduce((s,a)=>s+hit(t,a,.018,120),0):0,up=first?out(ramp(t,.298,.352)):1,seatY=(1-up)*420+3.2*shock-150*S(L,.48,.66)
 layer(0,things,x=>{if(L<.48)sprites(x,img,table)('roomx')});dusk(c)
 layer(1,x=>{if(up>0)beads(x,false,seatY,shock);for(let i=0;i<4;i++)letter(x,i,false)},x=>{for(let i=0;i<4;i++)letter(x,i,false,'x')})
 // far away the lamp goes on again behind the curtain
 if(L>.80){const k=S(L,.825,.875),spr=sprites(c,img,table);spr('lit',k);c.save();c.globalCompositeOperation=T.light?'source-over':'lighter';chip(c,spr,'warm',400,320,2.6,0,(T.light?.30:.55)*k);c.restore()}
 c.imageSmoothingQuality='low'
 // ---- everything in the room but the cushions and the beads
 function things(x){
  const spr=sprites(x,img,table),lay=(k,o)=>put(x,spr,k,o)
  // curtains; while they are shut the ends of the sill stay behind them
  const part=first?ramp(t,...PART):1,k=first?part*part*(3-2*part):1-S(L,.440,.545),blow=first?hit(t,TIE[0]+.01,.040,70):0
  x.save();if(k<1){const e=lerp(166,186,k);x.beginPath();x.rect(400-e,60,2*e,500);x.clip()}spr('frame');x.restore();lay('nose',{s:1+.10*bump(fract(now*1.15),0,.22)+.06*bump(fract(now*1.15),.24,.42),o:[400.5,334]})
  if(k<1){const i=min(6,floor(k*7)),n=.012*hit(L,.545,.03,60);both(x,y=>put(y,sprites(y,img,table),'flip'+i,{s:[1+n,1],o:[241,300]}))}
  else for(const [n,s] of [['curL',1],['curR',-1]])rows(x,n,y=>{const a=clamp((y-352)/165),b=y<352?sin(PI*clamp((y-150)/202)):0;return [s*(a**1.4*(6.5*sway(2.6,s>0?.4:1.5)+2.2*sway(5.3,s)+9*blow)+b*(2.4*sway(2.6,s>0?0:1.1)+4*blow))]})
  // flowers
  TIE.forEach((a,i)=>{const s=first?back(ramp(t,a,a+.034),2.6):1-S(L,.420,.495),e=ramp(L,.410,.495),o=i?[598,351]:[204,351];if(s>0)lay(i?'tieR':'tieL',{s,r:(i?1:-1)*(1.6*e*e+.05*sway(2.6,i+.6)+.2*(first?hit(t,a+.03,.02,110):0)),x:(i?1:-1)*(70*e-0),y:-60*e+150*e*e,o})})
  // headband and ears
  const flick=(a,e)=>{const m=since(left,rest+a,e);return (m<0?0:hit(m,0,.055,36))*calm},j=first?hit(t,FALL[1],.030,80)+.8*hit(t,HOME,.035,60):hit(L,.02,.05,30)+1.4*hit(L,.545,.04,34)
  put(x,spr,'earL',{y:drop,r:.020*sway(2.2,.3)-.13*j-.10*flick(1.15,2.5)+.012*shock,o:[322,140]});put(x,spr,'earR',{y:drop,r:.026*sway(2.5,1.7)+.15*j+.16*flick(.30,1.9)-.014*shock,o:[478,140]})
  spr2(x,'band',drop)
  // the bow
  const b=first?back(ramp(t,.330,.366),1.9):1,B=[401,456];if(b>0){put(x,spr,'ends',{s:[1,b],o:B,r:.02*sway(2.4,.8)});lay('bowL',{s:[b,b],o:B,r:.018*sway(2.7,.2)});lay('bowR',{s:[b,b],o:B,r:-.018*sway(2.5,1.2)});lay('knot',{s:b,o:B})}
  // the window seat, and the shadow of every cushion on it
  if(up>0){const Y=seatY;put(x,spr,'seat',{y:Y,s:[lerp(1,.60,S(L,.48,.66)),1],o:[400,640]})
   for(let i=0;i<4;i++){const X=[50,241,400,562,750],on=(first?S(t,LAND[i]-.012,LAND[i]):1)*(1-S(L,GRAB(i),GRAB(i)+.05));if(on>0){x.save();x.beginPath();x.rect(X[i],600+Y,X[i+1]-X[i],80);x.clip();put(x,spr,'seats',{y:Y,a:on});x.restore()}}}
 }
 // cushions: they fall on the seat; at the end somebody takes them
 function letter(x,i,outside,g=''){
  const k='SORA'[i],spr=sprites(x,img,table),[X,Y]=BASE[i],a=LAND[i],e=ramp(L,GRAB(i),GRAB(i)+.145)
  if(first){const m=ramp(t,a-.050,a);if(m<=0||outside)return;const f=1-m*m,h=hit(t,a,.024,110),n=LAND.reduce((s,b,j)=>s+(j>i?hit(t,b,.018,120):0),0);put(x,spr,k,{y:-700*f-3*max(0,n),r:[-.5,.42,-.36,.55][i]*f+.03*h,s:[1+.10*h,1-.17*h],o:[X,Y]});return}
  if(e>=1||outside!==(e>.62))return
  // now and then somebody pokes one of them from behind
  const n=since(left,rest+1.72,1.03),j=[2,0,3,1][floor((left-rest-1.72)/1.03)%4],p=n>=0&&i===j?n:-1,hop=(p<0?0:bump(p,0,.17))*calm,lnd=(p<0?0:hit(p,.17,.055,34))*calm,br=.007*sway(2.9,i*1.3)
  if(L<=0||e<=0){put(x,spr,k+g,{y:-15*hop,r:(i%2?-1:1)*(.045*hop+.012*lnd),s:[1-.02*hop+.035*lnd-br*.6,1+.03*hop-.055*lnd+br],o:[X,Y]});return}
  const m=ramp(e,0,.62),v=m*m*(2.1-1.1*m),n2=ramp(e,.62,1),[mx,my]=MID[i],[tx,ty]=[[334,385],[348,383],[452,383],[466,385]][i],s=lerp(1,.36,pow(v,.75))*lerp(1,.18,n2),r=[-1.1,.9,-.9,1.2][i]*v+[-1,1,-1,1][i]*.8*n2
  x.save();if(outside)x.globalAlpha*=.5*(1-S(e,.86,1));x.translate(lerp(mx,tx,v),lerp(my,ty,v)-34*sin(PI*v)-16*n2);x.rotate(r);x.scale(s*(1-.18*bump(e,0,.5)),s*(1+.22*bump(e,0,.5)));x.translate(-mx,-my);spr(k+g);x.restore()
 }
 // the string: beads run down on it, and turn over when the lamp goes out
 function beads(x,outside,Y=0,shock=0){
  const spr=sprites(x,img,table),P=[],s0=5*sway(2.05,.9)
  BEAD.forEach(([k,X],i)=>{
   const m=first?ramp(t,SLIDE(i),SLIDE(i)+.066):1,e=ramp(L,CHAIN(i),CHAIN(i)+.115);if(m<=0||e>=1)return
   const h=ramp(e,0,.62),v=h*h*(2.1-1.1*h),n2=ramp(e,.62,1),d=1-out(m),bx=lerp(X,694,d)+s0*(1-((X-400)/298)**2),by=hang(bx)+Y+(first?2.6*hit(t,.545,.025,90):0)+1.6*sway(4.1,X*.012)+2*shock,r=atan((-50*(bx-400))/298/298)+.02*sway(3.1,X*.02)
   P.push({k,i,x:lerp(bx,400+(i%2?52:-52),v),y:lerp(by,386,v)-70*sin(PI*v),s:lerp(1,.40,pow(v,.8))*lerp(1,.2,n2)*(first?S(m,0,.18):1),r:r+3*v,spin:first?1080*d*d:0,e})})
  if(!outside&&L<CHAIN(12)){const line=(w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(102,690+Y);const on=P.filter(p=>p.e<=0);for(let X=130;X<=670;X+=30)if(L<CHAIN(0)||X>(on[0]?on[0].x:800))x.lineTo(X+s0*(1-((X-400)/298)**2)*.5,hang(X)+Y+(first?2.6*hit(t,.545,.025,90):0)+1.6*sway(4.1,X*.012)+2*shock);else x.moveTo(X,hang(X)+Y);x.lineTo(698,690+Y);x.stroke()};line(4,'#6d2f4c');line(2.3,'#ffe3ee')}
  for(const p of P){if(outside!==(p.e>.62))continue;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(p.s,p.s);if(outside)x.globalAlpha*=.5*(1-S(p.e,.86,1))
   if(p.k.length>1){const [,,,,a,b,W,H]=table[p.k];x.translate(-(a+W/2),-(b+H/2));spr(p.k)}
   else {const j=floor(p.i/2),f=q<0?0:S(q,.12+.030*j,.25+.030*j)+S(q,.80+.030*j,.93+.030*j);cube(x,spr,p.k,p.spin+90*f)}
   x.restore()}
 }
 function cube(x,spr,k,deg){
  const n=floor(deg/90+1e-6),a=min(11,floor((deg-n*90)/7.5+.5)),b=a*7.5*PI/180,A=n%2?OTHER[k]:k,B=n%2?k:OTHER[k],z=.88,put1=(ch,off,sy)=>{if(sy<=.03)return;x.save();x.translate(0,off-1.2*sy);x.scale(z*.86,z*.86*sy);spr('m'+ch,.55+.45*min(1,sy));x.restore()}
  x.save();x.scale(z,z);x.translate(-400,-733);spr('cube'+a);x.restore()
  const f=1.05*31*z;put1(A,f*(sin(b)+.302*cos(b)),cos(b)-.302*sin(b));put1(B,-f*(cos(b)-.302*sin(b)),sin(b)+.302*cos(b))
 }
}
const {atan}=Math
export const shader=`
// something presses its face into the shut curtain: a round head, two ears, two hollows for the eyes, a nose
float misideRod(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}
float misideFace(vec2 q){
 float h=1.-smoothstep(.50,1.22,length((q-vec2(400.,478.))/vec2(168.,150.)));
 float e=1.-smoothstep(10.,78.,misideRod(q,vec2(338.,372.),vec2(300.,176.))),j=misideRod(q,vec2(462.,372.),vec2(484.,246.)),k=misideRod(q,vec2(500.,232.),vec2(572.,262.)),g=clamp(.5+.5*(j-k)/44.,0.,1.),f=1.-smoothstep(10.,78.,mix(j,k,g)-44.*g*(1.-g));
 h=1.-(1.-h)*(1.-e)*(1.-f);vec2 a=(vec2(abs(q.x-400.),q.y)-vec2(62.,452.))/vec2(25.,31.),n=(q-vec2(400.,508.))/vec2(21.,17.);vec2 v=q-vec2(400.,440.);float l=length(v/vec2(1.,1.15)),w=atan(v.y,v.x);return h-.26*exp(-dot(a,a))+.15*exp(-dot(n,n))+.028*sin(w*17.+sin(w*5.)*1.6)*smoothstep(130.,215.,l)*(1.-smoothstep(215.,380.,l));}
vec4 misideLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv);float edge=mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));
 if(t>.146&&t<.222){
  float m=smoothstep(.155,.176,t)*(1.-smoothstep(.198,.214,t)),v=t-.150;vec2 q=uv*800.,o=vec2(26.*sin(v*92.),10.-150.*(1.-smoothstep(.154,.178,t))*-1.)*1.;float r=.10*sin(v*92.+.6),z=1.+.05*m;
  vec2 p=q-vec2(400.,470.)-o*vec2(1.,.6);p=mat2(cos(r),sin(r),-sin(r),cos(r))*p/z+vec2(400.,470.);
  float a=misideFace(p),b=misideFace(p+vec2(5.,0.)),d=misideFace(p+vec2(0.,5.));vec2 g=vec2(b-a,d-a)/5.*50.*m;
  vec4 c=textureLod(tex,(q-g*7.-(q-vec2(400.,470.))*.07*a*m)/800.,0.);vec3 n=normalize(vec3(-g,1.));float s=dot(n,normalize(vec3(-.52,-.62,.60)))-.60/length(vec3(.52,.62,.60));
  c.rgb*=1.+(s>0.?.70:.82)*s+.05*a*m;return vec4(clamp(c.rgb,vec3(0.),vec3(c.a)),c.a)*edge;
 }
 return textureLod(tex,uv,0.)*edge;
}
vec4 misideCut(vec2 uv,float t,vec2 p,float k){vec4 s=misideLayer(liveMap,uv,t);if(t>${overlap.toFixed(3)})return s;vec4 a=textureLod(prevMap,uv,0.)*(1.-smoothstep(.122,.146,t));return s+a*(1.-s.a);}`
