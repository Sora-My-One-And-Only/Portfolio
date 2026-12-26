// Astro Bot, second version. Nobody notices it is only a game controller, until it turns upside down: then the grips are ears and the sticks are button eyes.
// Modelled and rendered in Blender (paint/astro_set.py): shell of moulded toy plastic, soft-touch rubber, a cable tied into a bow. Flown, tossed and played with here.
import {TAU,lerp,clamp,rgba,rad,fill,at,S,ramp,out,back,since,disc,sprites,put,chip} from '../kit.js'
import {table} from '../tables/astro.js'
export const maps={sheet:new URL('../../../assets/marks/astro.webp',import.meta.url).href}
export const notes={
 idea:'一只手柄倒过来就是兔子：握把是耳朵，摇杆是纽扣眼，触摸板是门牙，充电线打成蝴蝶结。旧标志变成一缸塑料球哗啦啦倒下去，手柄从远处飞来，到面前翻了个跟头，眼睛才亮。字像积木一个个蹦出来，剩下的一颗橙色小球在字上来回跳，兔子的眼睛跟着它看，它踩到哪个字，脸上对应的按键就亮一下。离场时它又翻回手柄的样子，带着小球喷气飞走，积木一块块掉下去。',
 research:'原作里机器人开着手柄形状的飞船旅行，世界里到处是成堆的小零件；字按官方标题的等粗几何骨架和细缝重新画。',
 sources:['https://www.playstation.com/games/astro-bot/']
}
export const overlap=.37
export const legibleAt=.62
export const rest=.74
const {sin,cos,PI,abs,exp,max,min,floor,hypot}=Math
const box=k=>table[k].slice(4),MID=[400,300],EYES=[['eyeL','xL',345,274],['eyeR','xR',455,274]]
const NAME=['S','O','R','A'].map((k,i)=>{const [x,y,w,h]=box(k);return {k,x:x+w/2-6,top:y+13,base:y+h,a:.475+.03*i}})
const SMALL=[0,1,2,3,4,5].map(i=>{const [x,y,w,h]=box('s'+i);return {k:'s'+i,x:x+w/2,base:y+h,a:.60+.013*i}})
// ---- the ball hops over the letters and back again: S O R A R O S
const HOP=.205,T0=.665,WAY=[0,1,2,3,2,1],KEY=['key_cross','key_circ','key_sq','key_tri'],R=15
const ballAt=n=>{const u=(n-T0)/HOP,i=floor(u),f=u-i
 if(u<0){const q=clamp(1+u/.88),A=NAME[0];return {x:A.x,y:A.top-R-230*4*q*(1-q),f:q,i:-1,air:1}}
 const a=NAME[WAY[i%6]],b=NAME[WAY[(i+1)%6]];return {x:lerp(a.x,b.x,f),y:lerp(a.top,b.top,f)-R-92*4*f*(1-f),f,i,on:WAY[i%6]}}
// ---- the flight in and the flight out: place, size and turn of the controller at any moment
const bez=(P,k)=>{const q=1-k;return [0,1].map(i=>P[0][i]*q*q*q+3*P[1][i]*q*q*k+3*P[2][i]*q*k*k+P[3][i]*k*k*k)}
const flight=(t,L)=>{
 if(L>0){const k=ramp(L,.26,.86),e=k*k*(1.6-.6*k),[x,y]=bez([[400,300],[330,330],[470,60],[676,122]],e),turn=PI*(S(L,.10,.33)+.10*sin(PI*ramp(L,.10,.42)));return {x,y:y+26*sin(PI*ramp(L,0,.16)),s:lerp(1,.05,e**.72),r:turn+.5*S(L,.3,.7),go:S(L,.2,.34)*(1-S(L,.8,.9))}}
 const k=ramp(t,.15,.40),e=out(k),[x,y]=bez([[706,96],[640,420],[150,420],[400,300]],e),f=S(t,.369,.488),flip=back(f,1.5)
 return {x,y:y+34*4*f*(1-f),s:lerp(.05,1,e**1.5)*(1-.16*sin(PI*f)+.04*sin(PI*ramp(t,.46,.56))),r:PI*(1-flip)-.55*(1-S(e,.2,.95)),go:S(t,.15,.19)*(1-S(t,.33,.385))}
}
const tip=(m,s)=>{const X=s*122*m.s,Y=-196*m.s,a=cos(m.r),b=sin(m.r);return [m.x+X*a-Y*b,m.y+X*b+Y*a]}

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);c.translate(400,400);c.scale(1.055,1.055);c.translate(-400,-381)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,day=T.light?'d':'',live=first?0:now-rest
 const b=ballAt(now),m=flight(t,L)
 // ---- the name: blocks that jump up out of nowhere, and give a little under the ball
 const drop=(o,a,turn,tall)=>{const q=ramp(L,a,a+.46);if(q<=0)return null;const y=760*q*q-40*q;return {y,r:turn*q,al:1-S(o.base+y,748-tall,748)}}
 NAME.forEach((n,i)=>{const q=ramp(t,n.a,n.a+.085);if(q<=0)return
  const pop=back(q,2.4),land=t-n.a-.085,push=land>0&&first?exp(-land/.03)*sin(land*110)*.05:0,hit=now>T0&&b.on===i?exp(-b.f*HOP/.045)*sin(b.f*HOP*52)*.055:0,d=drop(n,.20+.055*i,[-.7,.5,-.45,.8][i],104),k=1-push-hit
  put(c,spr,n.k+day,{y:-74*4*q*(1-q)*(1-.4*q)+(d?d.y:0),r:(1-q)*(i%2?.5:-.5)+(d?d.r:0),s:[pop*(1+(push+hit)*.6),pop*k],o:[n.x,n.base],a:d?d.al:1})})
 SMALL.forEach((n,i)=>{const q=ramp(t,n.a,n.a+.06);if(q<=0)return;const pop=back(q,2.6),d=drop(n,.12+.035*((i*5)%6),(i%2?1:-1)*1.1,34)
  put(c,spr,n.k+day,{y:-26*4*q*(1-q)+(d?d.y:0),r:(1-q)*(i%2?-.7:.7)+(d?d.r:0),s:pop,o:[n.x,n.base],a:d?d.al:1})})
 // ---- two lines of light behind the ears while it flies
 if(m.go>.01){c.save();c.globalCompositeOperation=T.light?'source-over':'lighter';c.lineCap='round';for(const s of [-1,1]){let p=tip(m,s);for(let i=1;i<30;i++){const w=i*.0034,g=flight(t-(L>0?0:w),L>0?max(1e-4,L-w/.26):0),q=tip(g,s),f=1-i/30;c.globalAlpha=m.go*f*f*.7;c.strokeStyle=i<5?'#bff0ff':'#1a9dff';c.lineWidth=(1+16*f*f)*(.2+.8*m.s);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();p=q}}c.restore()}
 // ---- the controller
 if(t>.15&&m.s>.055){const hover=first?S(t,.52,rest):1-S(L,0,.12),y=5.5*sin(live*2.4)*hover,r=.017*sin(live*1.7+.0)*hover,sq=t>.475&&first?exp(-(t-.475)/.035)*sin((t-.475)*70)*.05:0
  // the eyes run after the ball; at the very end they look at us
  const lx=(b.x-400)/330,ly=(b.y-300)/330,ln=max(1,hypot(lx,ly)*1.1),see=S(t,.52,.60)*(1-S(L,.0,.12)),ex=see*lx/ln,ey=see*ly/ln
  const on=t>=.47?clamp((t-.47)/.012):0,wide=back(ramp(t,.478,.52),2.2),w=since(now,rest+.62,1.87),lid=w<0?0:S(w,0,.025)-S(w,.045,.085),blink=1-.92*lid
  c.save();c.translate(m.x,m.y+y);c.rotate(m.r+r);c.scale(m.s*(1+sq),m.s*(1-sq));c.translate(-MID[0],-MID[1])
  // the cable is tied while it turns over
  const tie=back(ramp(t,.43,.51),2.1),loose=L>0?1-S(L,.12,.3)*.45:1,sway=.035*sin(live*2.4-.9)*hover
  if(tie>0){put(c,spr,'tail',{o:[404,434],r:.09*sin(live*2.4-1.5)*hover+(1-tie)*1.4,s:max(0,tie)});for(const [k,s] of [['bowL',-1],['bowR',1]])put(c,spr,k,{o:[400,427],r:s*(sway+.10*(1-tie)),s:[tie*loose,.4+.6*tie]});put(c,spr,'knot',{o:[400,427],s:.5+.5*tie})}
  spr('body')
  const glow=S(t,.44,.49)*(.86+.14*sin(now*7.3)),keep=T.light?1:1;spr('line',(first&&t<.44?.55:glow)*keep,'lighter')
  if(now>T0-.001)KEY.forEach((k,i)=>{if(b.on===i)spr(k,exp(-b.f*HOP/.075)*(1-S(L,.1,.3)),'lighter')})
  for(const [cap,x,X,Y] of EYES){const dx=ex*9,dy=ey*8;put(c,spr,cap,{x:dx,y:dy});if(on>0)put(c,spr,x,{x:dx*1.35,y:dy*1.35,o:[X,Y],s:[1+.35*(1-wide)+.12*lid,max(.04,wide*blink)],a:on,mode:'lighter'})}
  c.restore()}
 // ---- far away it is a star
 if(L>.8){const q=ramp(L,.80,.99),a=sin(PI*q);c.save();c.globalCompositeOperation=T.light?'source-over':'lighter';c.translate(676,122);c.rotate(.5*q);c.fillStyle='#4fc4ff';c.globalAlpha=a;for(let i=0;i<4;i++){c.rotate(PI/2);c.beginPath();c.moveTo(0,-3);c.lineTo((i%2?26:44)*a,0);c.lineTo(0,3);c.fill()}c.restore()}
 // ---- the last ball of the old logo
 if(now>T0-HOP*.88){const q=S(L,.10,.40),x=lerp(b.x,m.x,q),y=lerp(b.y,m.y,q)-60*sin(PI*q),near=min(b.f,1-b.f),flat=b.air?0:exp(-near*HOP/.012)*.2;if(q<.995){c.save();c.translate(x,y+R*flat);c.scale((1+flat)*(1-q*.7),(1-flat)*(1-q*.7));chip(c,spr,'ball3',0,0,1,now*4.5);c.restore()}}
}
export const shader=`
vec4 astroLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 // a window goes by and is seen in the plastic
 float hi=max(a.r,max(a.g,a.b)),run=q.x*.94+.5*q.y-(-160.+1420.*lap(.55,2.1)/2.1);
 a.rgb+=a.rgb*(.20*streak(run,.030)+.11*streak(run-58.,.05))*smoothstep(.25,.7,hi/max(.001,a.a))*step(.745,t);
 return vec4(min(a.rgb,vec3(a.a)),a.a);
}
// The old logo turns out to be a tub of plastic balls, and somebody pours it out.
vec4 astroCut(vec2 uv,float t,vec2 p,float k){
 const float R=14.5;const float H=25.1;vec2 q=uv*800.;float m=smoothstep(.0,.075,t);
 vec4 best0=vec4(9.,0.,0.,0.),best1=vec4(9.,0.,0.,0.);
 for(int j=0;j<33;j++){
  float odd=float(j&1),x=(floor((q.x-odd*R)/(2.*R))+.5)*2.*R+odd*R,y0=(float(j)+.5)*H;
  float wait=.042+.098*(1.-y0/800.)+.046*hash(vec2(x,3.)),s=max(0.,t-wait),y=y0-620.*s+25500.*s*s;
  float d=length(q-vec2(x,y))/R;vec4 c=vec4(d,x,y0,y);
  if(odd<.5){if(d<best0.x)best0=c;}else{if(d<best1.x)best1=c;}
 }
 vec4 flatOld=textureLod(prevMap,uv,0.),sum=vec4(0.);
 vec4 o0=textureLod(prevMap,best0.yz/800.,4.2),o1=textureLod(prevMap,best1.yz/800.,4.2);
 for(int i=0;i<2;i++){
  vec4 b=i==0?best0:best1;vec4 o=i==0?o0:o1;float d=b.x;if(d>=1.)continue;
  float h=hash(b.yz*.37),z=sqrt(1.-d*d),lane=smoothstep(.02,.16,t-.042-.098*(1.-b.z/800.));
  vec3 toy=h<.34?vec3(.93,.95,1.):h<.62?vec3(.05,.30,.98):h<.84?vec3(.10,.72,.98):vec3(1.,.46,.10);
  vec3 was=o.rgb/max(o.a,.02),c0=mix(was,toy,lane);
  vec2 n=(q-b.yw)/R;
  float lit=clamp(-.42*n.x-.62*n.y+.66*z,0.,1.),spec=pow(clamp(-.38*n.x-.55*n.y+.74*z,0.,1.),34.);
  vec3 ball=c0*(.30+.82*lit)+vec3(.85)*spec+c0*vec3(.04,.09,.2)*pow(1.-z,2.);
  float a=smoothstep(.10,.34,o.a)*smoothstep(1.,.90,d);ball=mix(flatOld.rgb/max(flatOld.a,.02),ball,m);
  float fade=1.-smoothstep(700.,770.,q.y);vec4 s=vec4(min(ball,vec3(1.)),1.)*a*mix(flatOld.a,1.,m)*mix(1.,fade,smoothstep(0.,.1,t));
  sum=s+sum*(1.-s.a);
 }
 sum=mix(flatOld,sum,m)*(1.-smoothstep(.350,.369,t));
 vec4 next=astroLayer(liveMap,uv,t);
 return vec4(next.rgb+sum.rgb*(1.-next.a),next.a+sum.a*(1.-next.a));
}`
