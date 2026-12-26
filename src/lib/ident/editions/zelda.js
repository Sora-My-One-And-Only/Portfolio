// Breath of the Wild, second version. A mossy boulder in the shape of a rabbit: an ancient machine sleeps in it. It is pushed out of the meadow, light runs
// down its grooves from the ears to the lamp in its chest, and where the blue light passes the name comes out of the rock.
// The pieces are modelled in Blender (paint/zelda_*.py): stone, moss, earth and letters with textures of their own, brushed over like the game's own pictures.
import {TAU,lerp,clamp,rnd,rgba,rad,fill,at,S,ramp,out,back,since,disc,sprites} from '../kit.js'
import {table,ways} from '../tables/zelda.js'
export const maps={sheet:new URL('../../../assets/marks/zelda.webp',import.meta.url).href}
export const notes={
 idea:'长满青苔的兔子石像。旧标志化成蓝色光丝飞走，石像从草地里慢慢顶出来，橙光顺着沟槽从耳尖流到胸口的灯，变成蓝光传遍全身，光经过的地方，名字从石头里顶出来，花也开了。停住后草和花随风摇，光一直在流，每隔几秒从眼睛落下一滴。离场时整座石像化成光丝飞走。',
 research:'神庙和高塔从地里升起、橙转蓝的灯、传送时化成的光丝、静谧公主花、绳文陶器的盘绕纹路，都是游戏里的东西；没有用标题字、大师剑和三角标记。',
 sources:['https://www.nintendo.com/us/store/products/the-legend-of-zelda-breath-of-the-wild-switch/']
}
export const overlap=.36
export const legibleAt=.63
export const rest=.74
const {sin,cos,PI,max,min,hypot,exp,floor}=Math,LAMP=[397,467],GROUND=724
// ---- the grooves as lengths, so that light can run in them
const run=k=>{const P=ways[k],l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return {P,l,L:l[l.length-1]}}
const WAY=Object.fromEntries(Object.keys(ways).map(k=>[k,run(k)]))
const spotOn=({P,l,L},s)=>{s=clamp(s)*L;let i=1;while(i<l.length-1&&l[i]<s)i++;const k=(s-l[i-1])/(l[i]-l[i-1]||1);return [lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k)]}
const trail=(c,{P,l,L},s)=>{s=clamp(s)*L;if(s<=0)return;c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++){if(l[i]<=s){c.lineTo(P[i][0],P[i][1]);continue}const k=(s-l[i-1])/(l[i]-l[i-1]||1);c.lineTo(lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k));break}}
// a second canvas, kept: the light is drawn there where it has already come to
let veil
const through=(c,where,what)=>{const n=c.canvas.width;if(!veil||veil.width!==n)veil=new OffscreenCanvas(n,n);const x=veil.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.setTransform(c.getTransform());where(x);x.globalCompositeOperation='source-in';what(x);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';c.drawImage(veil,0,0);c.restore()}
const glow=(c,x,y,r,a,mid='#58deff',deep='#0f7fe0')=>{if(a<=.01)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);fill(c,disc(x,y,r),rad(c,x,y,r,[0,'#ffffff'],[.16,mid],[.42,rgba(deep,.42)],[1,rgba(deep,0)]));c.restore()}
const round=(t,now)=>{if(t<rest)return t<.5?-1:(t-.5)*.8;return since(now,rest+.75,2.4)}
const LETTERS=[['S',150,272,.527],['O',272,392,.545],['R',392,510,.563],['A',510,650,.581]],FRAMES=7
const TUFT=[[110,.075],[158,.13],[238,.17],[325,.19],[420,.18],[512,.17],[597,.15],[664,.12],[707,.07]]
const SHARD=[[478,88],[498,70],[519,62],[538,82],[547,104],[508,47],[484,60],[532,52],[556,78]]

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);c.translate(400,396);c.scale(.95,.95);c.translate(-400,-400)
 const spr=sprites(c,img,table),first=t<rest,b=round(t,now),wave=b<0?-1:first?ramp(b,.045,.18):ramp(b,.045,.42),R=wave<0?0:first?700*(1-(1-wave)**1.25):550*wave,awake=t>=.5+.18/.8
 // ---- wind: two slow swings and now and then a gust that crosses the meadow
 const gust=since(now,rest+.35,1.9),wind=x=>.32*sin(now*3.7-x*.011)+.2*sin(now*6.9-x*.021+1)+(gust<0?0:1.25*exp(-(((x+220-1500*gust)/170)**2)))
 // ---- the land comes up, and gives a little when the stone has come to its place
 const thud=t<.385?0:exp(-(t-.385)*26)*sin((t-.385)*62)*(first?1:0),land=150*(1-out(ramp(t,.02,.13)))+7*thud
 c.save();c.translate(0,land);spr('soil')
 const blade=(k,x,y,push,grow)=>{if(grow<=0)return;const s=push*wind(x);c.save();c.transform(1,0,s,grow,-s*y,y*(1-grow));if(k!=='back')c.translate(0,-7);spr(k);c.restore()}
 blade('back',400,718,.10,back(ramp(t,.07,.17),2))
 // ---- the boulder: heavy, it does not come at one go
 const lift=ramp(t,.09,.385),up=lift>=1?1:.5*S(lift,0,.46)+.3*S(lift,.40,.78)+.2*S(lift,.74,1),low=720*(1-up)
 if(lift>0){
  c.save();if(up<1){const p=new Path2D();p.moveTo(0,-400);p.lineTo(800,-400);for(let i=40;i>=0;i--)p.lineTo(i*20,GROUND+3*sin(i*1.9)+2*sin(i*4.3));p.closePath();c.clip(p)}
  c.translate(0,low);spr('shrine')
  // ---- the letters are pushed out of the rock, one after another, as the light passes
  for(const [ch,x0,x1,a] of LETTERS){const q=ramp(t,a,a+.075);if(q<=0)continue
   const e=1-(1-q)**1.7,shade=S(e,.52,1);if(shade>0){c.save();c.beginPath();c.rect(x0,500,x1-x0,200);c.clip();spr('cast',shade);c.restore()}
   if(q>=1)spr(ch);else spr(ch+'_'+min(FRAMES-1,floor(e*FRAMES)))}
  // ---- its light: amber while it wakes, blue where the ring has been
  const go=ramp(t,.27,.49),W=WAY,part=(a,b_)=>ramp(go,a,b_)
  const amber=x=>{x.lineCap='butt';x.lineJoin='round';x.lineWidth=46;x.strokeStyle='#000';x.beginPath()
   trail(x,W.earL,part(0,.5));trail(x,W.earR,part(.18,.5));trail(x,W.ringL,part(.5,.7));trail(x,W.ringR,part(.5,.7));trail(x,W.tearL,part(.7,.95));trail(x,W.tearR,part(.7,.95));x.stroke()
   if(go>.62){x.fillStyle='#000';const q=S(go,.62,.72);for(const X of [342,458])x.fill(disc(X,316,24*q))}
   if(go>.93)x.fill(disc(...LAMP,58*S(go,.93,1)))}
  const dye=(x,k,a=1,m)=>sprites(x,img,table)(k,a,m)
  if(go>0&&!awake){
   if(R<=0){if(go<1)through(c,amber,x=>dye(x,'amber'));else spr('amber',1,'lighter')
    if(go<1)for(const [k,a,b_] of [['earL',0,.5],['earR',.18,.5],['ringL',.5,.7],['ringR',.5,.7],['tearL',.7,.95],['tearR',.7,.95]])if(go>a&&go<b_)glow(c,...spotOn(W[k],part(a,b_)),30,1,'#ffc067','#f06a14')
    if(go>.93)glow(c,...LAMP,34+50*S(go,.93,1),S(go,.93,1),'#ffc067','#f06a14')}
   else{const o=disc(...LAMP,R),i=new Path2D();i.rect(-60,-60,920,920);i.addPath(o);c.save();c.clip(i,'evenodd');spr('amber',1,'lighter');c.restore();c.save();c.clip(o);spr('blue',1,'lighter');c.restore()}}
  else if(awake){
   // in the loop: the light breathes, the eyes close for a moment, a drop falls from each and a ring goes out
   const wink=first||b<0?1:1-.92*S(b,1.50,1.525)*(1-S(b,1.555,1.60)),breath=first?1:.90+.10*cos((now-rest)*2.6)
   if(wink>.995)spr('blue',breath,'lighter')
   else{const e=new Path2D();e.rect(-60,-60,920,920);const o=new Path2D();for(const X of [342,458]){o.moveTo(X+44,316);o.arc(X,316,44,0,TAU)}e.addPath(o);c.save();c.clip(e,'evenodd');spr('blue',breath,'lighter');c.restore();c.save();c.clip(o);spr('blue',breath*wink,'lighter');c.restore()}
   if(!first&&wave>0&&wave<1)through(c,x=>{const a=S(wave,0,.1)*(1-S(wave,.6,1)),r0=max(1,R-70),g=x.createRadialGradient(...LAMP,r0,...LAMP,R+50);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(-20,-20,840,840)},x=>dye(x,'blue'))
   if(!first)for(const [k,o,s,len] of [['earL',.10,1.9,.62],['earR',.42,1.9,.5],['wayL',.80,1.9,.8],['wayR',1.05,1.9,.8]]){const e=since(now,rest+o,s);if(e<0||e>len)continue;const q=e/len;for(let j=0;j<5;j++){const v=q-j*.022;if(v>0)glow(c,...spotOn(W[k],v),22-j*3,sin(PI*min(1,q*1.02))**.5*(1-j*.19))}}}
  {const s=ramp(t,.6,.665);if(s>0){if(s<1){c.save();c.beginPath();c.rect(270,660,20+246*s,70);c.clip();spr('name',1,'lighter');c.restore();glow(c,290+232*s,700,30,sin(PI*s))}else spr('name',first?1:.93+.07*sin((now-rest)*3.1),'lighter')}}
  // the lamp: it gathers the drops, and answers each with a ring
  if(b>=0){const q=first?0:ramp(b,.0,.045);if(q>0&&q<1)for(const k of ['tearL','tearR'])for(let j=0;j<4;j++)glow(c,...spotOn(WAY[k],q*q-j*.03),24-j*4,1-j*.22);const f=S(b,.036,.056)*(1-S(b,.07,.30));if(f>0)glow(c,...LAMP,90+30*f,.95*f)}
  // ---- the broken ear comes loose in cubes once the light has reached it
  SHARD.forEach(([x,y],i)=>{const q=ramp(t,.565+.008*(i%5),.70+.008*(i%4));if(q<=0)return;const e=back(q,1.5),X=lerp(505+(x-512)*.35,x,e),Y=lerp(112,y,e),f=first?0:1,o=now-rest
   at(c,X+f*4*sin(o*2.1+i*1.7)-f*4*sin(i*1.7),Y+f*7*(sin(o*2.7+i*2.3)-sin(i*2.3)),f*.34*(sin(o*1.6+i)-sin(i))+(1-q)*2.4*(i%2?1:-1),S(q,0,.35),()=>{c.translate(-x,-y);spr('shard'+i)})})
  if(t>.56)for(let i=0;i<16;i++){const v=.42+.3*rnd(i,6),q=(now*v+rnd(i,2))%1,s=(3+4.6*rnd(i,8))*sin(PI*q)**.7*S(t,.56,.66);if(s>.4){c.fillStyle=i%2?'#a6f0ff':'#58deff';c.fillRect(470+74*rnd(i,1)+8*sin(now*2+i*2)-s/2,lerp(108,18,q)-s/2,s,s)}}
  c.restore()
 }
 // ---- the flower opens when the light has passed
 {const g=S(t,.545,.635);if(g>0){const o=ramp(t,.625,.735),k=o>=1?7:min(8,floor(o*9.99)),w=.055*wind(158);c.save();c.translate(158,516);c.transform(lerp(.35,1,g),0,0,lerp(.12,1,back(g,1.3)),0,0);c.transform(1,0,w,1,0,0);c.rotate(-.35*w);c.translate(-158,-516);spr('flower'+k);c.restore()}}
 // ---- the earth gives way: dust along the edge, clods that roll off
 if(t>.09&&t<.52){for(let i=0;i<34;i++){const a=.095+.285*rnd(i,3),q=ramp(t,a,a+.13);if(q<=0||q>=1)continue;const wide=lerp(90,290,S(up,.1,.75)),x=400+(rnd(i,1)-.5)*2*wide,r=(16+30*rnd(i,5))*(.5+.8*q),A=.34*sin(PI*q)**1.2;c.save();c.translate(x+(x-400)*.10*q,GROUND-6-16*q);c.scale(1.5,.62);fill(c,disc(0,0,r),rad(c,0,0,r,[0,rgba('#c9b48c',A)],[.55,rgba('#a8926a',A*.55)],[1,rgba('#8b7856',0)]));c.restore()}
  for(let i=0;i<30;i++){const a=.10+.215*rnd(i,13),q=(t-a)/.12;if(q<=0||q>=1)continue;const wide=lerp(70,290,S(up,.1,.75)),x=400+(rnd(i,11)-.5)*2*wide+80*(rnd(i,14)-.5)*q,y=GROUND-4-(50+110*rnd(i,12))*4*q*(1-q);at(c,x,y,q*8*(rnd(i,16)-.5)+i,(.45+.75*rnd(i,15))*S(q,0,.1)*(1-S(q,.88,1)),()=>{c.translate(-400,-400);spr('crumb'+i%5)})}}
 // crumbs of rock from the letters
 if(t>.52&&t<.72)LETTERS.forEach(([ch,x0,x1,a],j)=>{for(let i=0;i<5;i++){const q=(t-a-.012*i)/.085;if(q<=0||q>=1)continue;at(c,lerp(x0+30,x1-20,rnd(i,j+3))+14*(rnd(i,j)-.5)*q,lerp(560+60*rnd(i,j+9),722,q*q),q*5*(rnd(i,j+5)-.5)+i,(.28+.34*rnd(i,j+7))*(1-S(q,.9,1)),()=>{c.translate(-400,-400);spr('crumb'+(3+i%2))})}})
 TUFT.forEach(([x,push],i)=>blade('tuft'+i,x,GROUND+10,push,back(ramp(t,.05+.012*Math.abs(i-4),.15+.012*Math.abs(i-4)),2.2)*(1+.10*thud*(i%2?1:-1))))
 c.restore()
 // fireflies, now one and now another
 {const on=S(t,.64,.74)*(1-S(t,rest,rest+.08));if(on>0)for(let i=0;i<7;i++){const a=on*max(0,sin((now-rest)*(1.5+.6*rnd(i,1))+i*2.1))**1.3;if(a<=.02)continue;const x=[112,214,560,612,706,330,640][i]+34*sin(now*(1.1+.4*rnd(i,2))+i*3),y=[450,684,696,450,540,706,300][i]+24*sin(now*(1.3+.4*rnd(i,3))+i);glow(c,x,y,15,a,'#e4ff8a','#8fd43a')}}
}
export const shader=`
// Travelling: column by column the picture goes up in threads of light, from the top down. keep = what still stands here.
vec4 zeldaThreads(sampler2D tex,vec2 uv,float k,float b,float fade,out float keep){
 vec2 q=uv*800.;const float W=7.;vec4 sum=vec4(0.);float base=floor(q.x/W);keep=1.;
 vec3 thread=light?vec3(.07,.55,.8):vec3(.5,.92,1.);
 for(int i=-1;i<=1;i++){
  float c=base+float(i),h=hash(vec2(c,11.)),h2=hash(vec2(c,4.)),v=b*(.25+.5*h),g=b*(1.+2.2*h2);
  float F=-70.+b*k+(130.*(h2-.5)+90.*(noise(vec2(c*.06,3.))-.5))*smoothstep(0.,.12,k),d=F-q.y;
  if(i==0){keep=smoothstep(-.8,.8,-d);}
  if(d<=-.8)continue;
  d=max(d,0.);float s=(-(b+v)+sqrt((b+v)*(b+v)+4.*g*d))/(2.*g),y0=F-b*s;
  float x0=(c+.5)*W,w=W*.5*mix(1.12,.2+.2*h,smoothstep(0.,.07,s)),x=x0+9.*sin(q.y*.018+h*6.3)*smoothstep(.03,.3,s);
  float in1=1.-smoothstep(w-.7,w+.7,abs(q.x-x));if(in1<=0.)continue;
  vec4 o=textureLod(tex,vec2(mix(i==0?q.x:x0,x0,smoothstep(0.,.02,s)),y0)/800.,2.*smoothstep(0.,.05,s));
  o.rgb=mix(o.rgb,mix(thread,vec3(light?.25:1.),.35*h)*o.a,smoothstep(0.,.03,s));
  o*=in1*(1.-smoothstep(fade*(.25+.4*h),fade*(.55+.45*h2),s))*mix(1.,smoothstep(6.,90.,q.y),smoothstep(0.,.03,s))*(1.-(i==0?keep:0.));
  sum+=(1.-sum.a)*o;
 }
 return sum;
}
vec4 zeldaLit(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 vec3 blue=light?vec3(.1,.62,.86):vec3(.16,.72,.95);
 // the ring of light that goes out over the stone from the lamp
 float b=t<.74?(t-.5)*.8:mod(now-1.49,2.4),k=sat((b-.045)/(t<.74?.135:.375)),r=t<.74?660.*(1.-pow(1.-k,1.25)):520.*k,d=length(q-vec2(397.,460.));
 if(b>.045&&k<1.&&(t<.74||now>=1.49))a.rgb+=a.a*blue*(t<.74?.75:.42)*exp(-sq((d-r)/30.))*smoothstep(0.,.14,k)*(1.-smoothstep(.45,1.,k));
 return a;
}
vec4 zeldaLayer(sampler2D tex,vec2 uv,float t){
 if(t<=.742)return zeldaLit(tex,uv,t);
 float keep,k=sat((t-.745)/.255);vec4 up=zeldaThreads(tex,uv,k,690.,.6,keep);
 vec4 a=keep>0.?zeldaLit(tex,uv,t):vec4(0.);
 return up+(1.-up.a)*a*keep;
}
vec4 zeldaCut(vec2 uv,float t,vec2 p,float k){
 float keep;vec4 up=zeldaThreads(prevMap,uv,k,1180.,.34,keep);vec4 old=up+(1.-up.a)*textureLod(prevMap,uv,0.)*keep;
 return old+(1.-old.a)*zeldaLit(liveMap,uv,t);
}`
