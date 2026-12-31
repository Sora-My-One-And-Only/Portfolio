// Splatoon 3, second version: a wall somewhere in Splatsville. A toy gun sprays everything violet, four weapons paint four letters, and out of the wet ink jumps a rabbit made of ink.
// Modelled in Blender: paint/splat_set.py (ink as distance fields); put together in paint/splat_pack.py. The ink runs, swims and melts in the shader.
import {clamp,lerp,ramp,S,out,back,since,fract,rnd,sprites,put,chip,through,disc,poly} from '../kit.js'
import {table} from '../tables/splat.js'
export const maps={sheet:new URL('../../../assets/marks/splat.webp',import.meta.url).href}
export const notes={
 idea:'墙上一摊湿漉漉的墨。蓝紫色的底是水枪喷出来的，黄色的兔子是从墨里跳出来的那一下：耳朵、脸和四周飞溅的手臂全是墨，内耳灌着对面颜色的墨，眼睛周围是鱿鱼小子那种黑眼罩。四个字母各用一种武器涂：S 是连射枪一发一发叠出来的，O 是爆破枪一炮炸开的，R 是滚筒刷滚出来的宽条，A 是大毛笔甩出来的三笔。STUDIO 铸在那把玩具水枪的枪身上，领结是一根白鞋带。',
 research:'《喷射战士 3》看重的是墨：又厚又亮，边缘鼓起来，溅出去的地方拖着圆头的手臂；黄对蓝紫是第三作的主色。人能潜进自己颜色的墨里游，水面只鼓起一道包。玩具一样的武器、球鞋和鞋带、黑眼罩和一颗虎牙，都是一眼认得出的东西。没有用标题的字，也没有画鱿鱼。',
 sources:['https://www.nintendo.com/jp/switch/av5ja/index.html','https://splatoon.nintendo.com/']
}
export const overlap=.232
export const legibleAt=.435
export const rest=.605
const {sin,cos,PI,abs,min,max,exp,pow,floor,atan2,hypot}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
// ---- the toy gun: it turns about its grip; five shots in a sweep, then a big one
const PIV=[220,735],MUZ=[428,-58],MA=atan2(MUZ[1],MUZ[0]),MR=hypot(...MUZ)
const SHOT=[.056,.074,.092,.110,.128],AT=[[212,206],[410,172],[612,236],[664,446],[610,640]],BIG=.150,BANG=.166
const aim=([x,y])=>atan2(y-PIV[1],x-PIV[0])-MA,AIM=AT.map(aim),AIMC=aim([400,400])
const swing=t=>{
 if(t<SHOT[0])return AIM[0]-.30*(1-S(t,.018,.050))
 for(let i=0;i<4;i++)if(t<SHOT[i+1])return lerp(AIM[i],AIM[i+1],S(t,SHOT[i]+.004,SHOT[i+1]-.003))
 return t<BIG?lerp(AIM[4],AIMC,S(t,.131,.147)):lerp(AIMC,0,back(ramp(t,BANG+.006,.214),1.1))
}
const kick=t=>SHOT.reduce((k,a)=>t<a?k:k+15*exp(-(t-a)/.009),0)+(t<BIG?0:46*exp(-(t-BIG)/.016))
// ---- the letters: a place, how they lean, and the way each weapon goes (in tenths of a letter, z up)
const LET={S:[150,548,-7],O:[318,536,-2],R:[488,538,3],A:[654,550,7]},K=92
const on=(k,x,z)=>{const [X,Y,d]=LET[k],a=d*PI/180;return [X+K*(x*cos(a)+z*sin(a)),Y+K*(x*sin(a)-z*cos(a))]}
const WAYS=[[.52,.64],[.28,.84],[-.12,.86],[-.46,.66],[-.46,.32],[-.10,.08],[.34,-.14],[.52,-.46],[.28,-.76],[-.16,-.82],[-.54,-.60]].map(p=>on('S',...p)),S0=.238,SD=.0056
const BOOM=.284
const LANES=[[-.48,.95,-.48,-.98],[-.72,.66,.56,.66],[.42,.92,.42,-.06],[.62,0,-.56,0],[-.20,.14,.64,-1.02]].map(([a,b,x,y])=>[...on('R',a,b),...on('R',x,y)]),R0=.272,RD=.026
const STROKES=[[.10,1.04,-.80,-1.02],[-.10,1.04,.86,-1.04],[-.52,-.31,.92,-.23]].map(([a,b,x,y])=>[...on('A',a,b),...on('A',x,y)]),B0=.336,BD=.030
// ---- the rabbit
const LEAP=.408,POOL=[400,712],EVERY=2.5,SWIM=.34,DRIP=1.25
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);const spr=sprites(c,img,table)
 const L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.09),left=now-(L>0?t-rest:0)
 const sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const lay=(k,o={},far=1)=>{if(table['_'+k]&&far>0){c.save();c.globalCompositeOperation='source-atop';put(c,spr,'_'+k,{...o,x:(o.x||0)+4.5*far,y:(o.y||0)+7*far,a:min(1,1.2-.2*far)*(o.a??1)});c.restore()}put(c,spr,k,o)}
 // drops flung out of a hit: they fly, fall, and shrink away
 const spray=(k,x,y,a,n,v,life,seed,up=0)=>{const m=t-a;if(m<=0||m>=life)return;for(let i=0;i<n;i++){const q=rnd(seed,i),A=TAU*(i+q*.8)/n,V=v*(.55+.75*rnd(seed+1,i)),X=cos(A)*V,Y=sin(A)*V*.86-up,vy=Y+15000*m,s=(.34+.34*rnd(seed+2,i))*(1-S(m,life*.55,life));chip(c,spr,k,x+X*m,y+Y*m+7500*m*m,s,k[0]==='d'?atan2(vy,X)-PI/2:0)}}
 if(L>=.60){puddle(L);return}
 c.save();if(L>.17){c.beginPath();c.rect(0,0,800,661);c.clip()}
 // ================================================ the sweep: everything goes violet
 if(first&&t<.212)for(let i=0;i<5;i++){
  const a=SHOT[i]+.013,k=ramp(t,a,a+.024);if(k<=0)continue;const m=S(t,.178+.002*i,.206);if(m>=1)continue
  const x=lerp(AT[i][0],400,m*.7),y=lerp(AT[i][1],400,m*.7),s=1.62*back(k,2)*(1-m*.72);c.save();c.translate(x,y);c.rotate(i*1.3);c.scale(i%2?-s:s,s);spr('blotV');c.restore()
  spray('ballV',AT[i][0],AT[i][1],a,9,3300,.052,i*7+3)
 }
 if(first&&t<BANG){
  const a=[...SHOT,BIG].findLastIndex(q=>t>=q);if(a>=0){const g=a<5?swing(SHOT[a]):AIMC,mx=PIV[0]+cos(g+MA)*MR,my=PIV[1]+sin(g+MA)*MR,[X,Y]=a<5?AT[a]:[400,400],k=ramp(t,a<5?SHOT[a]:BIG,a<5?SHOT[a]+.014:BANG);if(k<1)chip(c,spr,'ballV',lerp(mx,X,k),lerp(my,Y,k),a<5?.9+1.2*k:1.6+4.4*k*k,0)}
 }
 // ---- the burst
 if(t>BANG){
  const k=first?.12+.88*back(ramp(t,BANG,.206),1.35):1,z=.010*hit(t,.206,.014,150);put(c,spr,'burst',{s:[k+z,k-z],o:[400,410]});if(first)spray('ballV',400,410,BANG+.004,16,5200,.060,41)
  // it hangs down in threads that grow, thin out and let a drop go
  if(!first)for(let i=0;i<4;i++){const q=since(left,rest+.10+i*.62,EVERY);if(q<0)continue;const [x,y]=[[172,628],[256,612],[562,630],[648,642]][i],g=S(q,0,.62)*(1-S(q,.74,1.05)),f=q-.72;if(g>.01)put(c,spr,'runV',{x,y:y-16,o:[0,0],s:[.62-.20*g,.05+.36*g]});if(f>0&&f<.24)chip(c,spr,'dropV',x,y+60+1500*f*f,.42,0,1-S(f,.17,.24))}
 }
 // ================================================ yellow: four weapons, four letters
 const swim=(()=>{const q=since(left,rest+SWIM,EVERY);return q<0?-1:q})()
 const bob=(x)=>{if(swim<0)return 0;const q=ramp(swim,.62,1.20),X=770-760*q;return q<=0||q>=1?0:exp(-(((x-X)/70)**2))*calm}
 const pose=k=>{const [x,y]=LET[k],i='SORA'.indexOf(k),b=bob(x);return {r:.0065*sway(1.7+.2*i,i*1.9),y:-6.5*b,s:1+.018*b,o:[x,y+20]}}
 const letter=(k,o={})=>lay(k,{...pose(k),...o},1),masked=(k,m)=>through(c,m,x=>put(x,sprites(x,img,table),k,pose(k)))
 // S: shot after shot
 if(t>S0){const n=(t-S0)/SD;if(n<14)masked('S',x=>{for(let i=0;i<11&&i<n;i++){const k=out(min(1,(n-i)/3));x.fill(disc(...WAYS[i],K*.46*k))}});else letter('S')}
 if(first&&t>S0-.012&&t<S0+.075)for(let i=0;i<11;i++){const a=S0+i*SD,k=ramp(t,a-.013,a),m=ramp(t,a,a+.018),[X,Y]=WAYS[i];if(k>0&&k<1)chip(c,spr,'ballY',lerp(-40,X,k),lerp(500+i*9,Y,k)-60*k*(1-k),.62+.35*k,0);if(m>0&&m<1)chip(c,spr,'blotY',X,Y,.20+.16*m,i*2.1,1-m*m)}
 // O: one bang
 if(first&&t>BOOM-.020&&t<BOOM){const k=ramp(t,BOOM-.020,BOOM);chip(c,spr,'ballY',lerp(-40,LET.O[0],k),lerp(330,LET.O[1],k)-70*k*(1-k),1.0+1.5*k,0)}
 if(t>BOOM){const k=first?.16+.84*back(ramp(t,BOOM,BOOM+.034),2.4):1;first&&t<BOOM+.05?letter('O',{s:k,r:(1-ramp(t,BOOM,BOOM+.034))*.5}):letter('O');if(first)spray('ballY',LET.O[0],LET.O[1],BOOM+.003,14,3400,.055,77)}
 // R: a roller, lane after lane
 if(t>R0){const n=(t-R0)/RD;if(n<5)masked('R',x=>{x.lineCap='butt';x.lineWidth=K*.56;for(let i=0;i<5&&i<n;i++){const [a,b,X,Y]=LANES[i],k=S(n-i,.0,.80);x.beginPath();x.moveTo(a,b);x.lineTo(lerp(a,X,k)+.1,lerp(b,Y,k)+.1);x.stroke()}});else letter('R')
  if(n<5.7){const i=min(4,floor(n)),[a,b,X,Y]=LANES[i],k=S(n-i,0,.80),A=atan2(Y-b,X-a)-PI/2,nx=LANES[min(4,i+1)],h=i<4?S(n-i,.80,1):0,N=atan2(nx[3]-nx[1],nx[2]-nx[0])-PI/2,e=ramp(n,5,5.7);chip(c,spr,'roller',lerp(lerp(a,X,k),nx[0],h)+90*e*e,lerp(lerp(b,Y,k),nx[1],h)-24*bump(n-i,.80,1)+260*e*e,.56,i<4?lerp(A,A+((N-A+PI*3)%TAU-PI),h):A-.6*e,1-S(e,.6,1))}}
 // A: three strokes of a brush
 if(t>B0){const n=(t-B0)/BD;if(n<3)masked('A',x=>{x.lineCap='round';x.lineWidth=K*.62;for(let i=0;i<3&&i<n;i++){const [a,b,X,Y]=STROKES[i],k=S(n-i,.0,.82);if(k<=0)continue;x.beginPath();x.moveTo(a,b);x.lineTo(lerp(a,X,k)+.1,lerp(b,Y,k)+.1);x.stroke()}});else letter('A')
  if(n<3.7){const i=min(2,floor(n)),[a,b,X,Y]=STROKES[i],k=S(n-i,0,.82),nx=STROKES[min(2,i+1)],h=i<2?S(n-i,.82,1):0,e=ramp(n,3,3.7);chip(c,spr,'brush',lerp(lerp(a,X,k),nx[0],h)+60*e,lerp(lerp(b,Y,k),nx[1],h)-34*bump(n-i,.82,1)-150*e*e,.80,.55-.5*k*(i===1?1:0)+.15*sin(n*5)+.8*e,1-S(e,.55,1))}}
 // ================================================ the rabbit jumps out of the ink
 if(t>LEAP)rabbit()
 // ---- the gun comes to rest underneath, and becomes the sign
 if(t>.016&&L<.20){
  const g=first?swing(t):0,k=first?kick(t):0,d=g+MA,f=max(0,L-.02),e=first?1-out(ramp(t,.016,.048)):0
  lay('gun',{o:PIV,r:g+.004*sway(1.5,.7)+f*f*16+.010*hit(L,.0,.03,30),x:-cos(d)*k-120*e-60*f,y:-sin(d)*k+330*e+f*f*7600+1.6*sway(2.0,.2)-(first?0:3*bump(L,0,.05))},first&&t<.2?0:.8)
 }
 c.restore()
 if(L>.10)puddle(L)
 // ----
 function rabbit(){
  const k=ramp(t,LEAP,LEAP+.040),sq=.10*hit(t,LEAP+.038,.024,115),sx=first?lerp(.30,1,out(k))+sq:1,sy=first?back(k,1.5)-sq:1
  if(first&&t<LEAP+.066){const b=back(ramp(t,LEAP-.004,LEAP+.026),1.6)*(1-S(t,LEAP+.034,LEAP+.064));if(b>.01)chip(c,spr,'blotY',400,338,1.50*b,.3)}
  const fq=since(left,rest+1.16,EVERY),flick=fq<0?0:hit(fq,0,.13,22)*calm,look=eyes(),hy=1.8*sway(2.3,.4)-3*bump(L,0,.06),hr=.008*sway(1.5,1.1)+.012*look[0]/9
  c.save();c.translate(400,392+hy);c.rotate(hr);c.scale(sx,sy);c.translate(-400,-392)
  const whip=first?.42*hit(t,LEAP+.020,.030,95):0
  c.save();c.globalCompositeOperation='source-atop';put(c,spr,'_head',{x:5,y:8,a:first?S(t,LEAP+.02,LEAP+.05):1});c.restore()
  put(c,spr,'earL',{r:-whip+.014*sway(1.8,.9)-.075*flick,o:[348,232]});put(c,spr,'earR',{r:whip*.8-.012*sway(1.6,2.0)+.035*flick,o:[452,232]});spr('face')
  const m=first?back(ramp(t,.450,.474),2.0):1
  if(m>0){const f={s:m,o:[400,296]};put(c,spr,'mask',f)
   const lid=first?1-S(t,.484,.496):max(look[2],S(L,.02,.055));eyeballs(m,look,lid)
   put(c,spr,'nose',{s:m,o:[400,321],x:look[0]*.3,y:look[1]*.3})
   const g=first?back(ramp(t,.466,.488),2.2):1+.05*sway(2.1,.3);if(g>0)put(c,spr,'mouth',{s:[g,g],o:[408,343],x:look[0]*.25,y:look[1]*.2})}
  c.restore()
  // the shoe lace
  const b=first?ramp(t,.484,.516):1;if(b>0){const f=max(0,L-.03),y=hy*.8+f*f*5200,r=f*2.2,o=[400,416],q=back(b,2.0),e=back(ramp(t,.496,.526),1.8);c.save();if(L>.12){c.beginPath();c.rect(0,0,800,POOL[1]);c.clip()}c.translate(400,416+y);c.rotate(r);c.translate(-400,-416)
   if(e>0)lay('ends',{s:[1,first?e:1],r:.022*sway(1.9,.5),o},.8);lay('bowL',{s:[q,1],r:.030*sway(2.2,.1)+.05*flick,o},.8);lay('bowR',{s:[q,1],r:-.030*sway(2.0,1.3)-.05*flick,o},.8);spr('knot',1);c.restore()}
  // a drop gathers at the tip of the bent ear, lets go and falls back into the violet
  if(!first){const q=since(left,rest+.10,DRIP);if(q>=0){const g=S(q,0,.70)*(1-S(q,.70,.74)),X=595,Y=204;if(g>.01)chip(c,spr,'dropY',X,Y+13*g,.30+.22*g,0);const f=q-.70;if(f>0){const y=Y+20+1750*f*f;if(y<336)chip(c,spr,'dropY',X,y,.52,0);else{const m=ramp(f,.255,.50);if(m<1)chip(c,spr,'blotY',X,338,.10+.09*out(m),1.2,1-m*m)}}}}
  if(first)spray('ballY',400,330,LEAP+.004,15,4300,.075,19,900)
 }
 // where it looks (x, y) and how far the lids are down
 function eyes(){
  if(first)return [0,0,0];let x=0,y=0,l=0
  if(swim>=0){const q=ramp(swim,0,.72),k=S(swim,-.10,.06)*(1-S(swim,.80,.95));x=k*lerp(-9,9,S(q,.10,.90));y=k*(3-6*bump(q,0,1))}
  const b=since(left,rest+1.62,EVERY);if(b>=0)l=max(bump(b,0,.085),bump(b,.13,.215));return [x*calm,y*calm,l]
 }
 function eyeballs(m,look,lid){
  c.save();c.translate(400,296);c.scale(m,m);c.translate(-400,-296)
  spr('white');through(c,x=>sprites(x,img,table)('white'),x=>{x.globalCompositeOperation='source-atop';const s=sprites(x,img,table);x.save();x.translate(look[0],look[1]);s('irisL');s('irisR');x.restore();if(lid>0){x.save();x.translate(0,268);x.scale(1,lid*1.02);x.translate(0,-268);s('lid');x.restore()}});c.restore()
 }
 function puddle(L){
  const g=back(ramp(L,.165,.50),1.2)*(1-.66*S(L,.84,.955)),z=1.18*g*(1+.05*hit(L,.66,.05,26)+.06*hit(L,.85,.05,30));if(z<=.02)return
  c.save();c.translate(...POOL);c.scale(z,z*lerp(.82,1,S(L,.13,.5)));spr('pool');c.restore()
  // it looks once more over the edge
  const up=back(ramp(L,.60,.685),1.7)*(1-S(L,.80,.855));if(up>.01){c.save();c.beginPath();c.moveTo(0,0);c.lineTo(800,0);c.lineTo(800,POOL[1]-2);c.lineTo(505,POOL[1]-2);c.quadraticCurveTo(400,POOL[1]+16,295,POOL[1]-2);c.lineTo(0,POOL[1]-2);c.closePath();c.clip()
   const q=.46;c.translate(400,POOL[1]+(1-up)*140);c.scale(q,q);c.translate(-400,-318);const e=S(L,.695,.712)*(1-S(L,.735,.752))*-9+S(L,.742,.760)*9,l=bump(L,.775,.800);put(c,spr,'earL',{r:-.10*hit(L,.66,.05,28),o:[348,232]});put(c,spr,'earR',{r:.10*hit(L,.66,.05,28),o:[452,232]});spr('face');spr('mask');eyeballs(1,[e,2,0],l);c.restore()}
 }
}

export const shader=`
const float splatRest=${rest.toFixed(3)};
// the middle line of an ear, all its parts weighed by how near they are: m = (place * weight, how far along * weight, weight)
void splatNear(vec2 q,vec2 a,vec2 b,float s,inout vec4 m){vec2 d=b-a;float l=length(d),h=clamp(dot(q-a,d)/(l*l),0.,1.);vec2 c=a+d*h;float r=dot(q-c,q-c)+30.,k=1e8/(r*r*r*r);m+=vec4(c,s+h*l,1.)*k;}
// something swims under the ink: a hump with two ears trailing behind; x, y slope, z height
vec3 splatHump(vec2 q,vec2 o,vec2 d,float a){vec2 r=q-o,w=vec2(dot(r,d),dot(r,vec2(-d.y,d.x)));float A=w.x>0.?760.:1900.,h=exp(-w.x*w.x/A-w.y*w.y/520.),v=abs(w.y)-13.,e=.50*exp(-(w.x+58.)*(w.x+58.)/900.-v*v/80.);
 vec2 g=vec2(-2.*w.x/A*h-2.*(w.x+58.)/900.*e,-2.*w.y/520.*h-2.*v*sign(w.y)/80.*e);return a*vec3(d*g.x+vec2(-d.y,d.x)*g.y,h+e);}
vec4 splatLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv),q=uv*800.,o=q;float edge=mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t)),L=(t-splatRest)/(1.-splatRest),left=now-max(0.,t-splatRest),calm=1.-smoothstep(0.,.09,L);
 if(L>=.60)return textureLod(tex,uv,0.)*edge;
 // ---- the ink lets go and runs down the wall: every strip at its own pace, the lower part faster than the upper
 float melt=max(0.,L-.05),ridge=0.,film=1.,low=0.;vec4 near=vec4(0.);
 if(melt>0.){
  float f=smoothstep(470.,706.,q.y)*smoothstep(.02,.22,melt);o.x=400.+(q.x-400.)*(1.+.42*f);
  // all of it sinks, and the lower a place lies, the more the strips differ: the upper rim stays smooth, below it runs out into fingers
  float g=4300.*melt*melt*(1.+1.2*smoothstep(0.,.1,melt)),a=.10+1.35*noise(vec2(o.x/43.,3.1))+.95*noise(vec2(o.x/15.,8.4)),b=.10+1.35*noise(vec2((o.x+2.5)/43.,3.1))+.95*noise(vec2((o.x+2.5)/15.,8.4)),d=g*(.17+.13*noise(vec2(o.x/84.,5.)));
  float y=(q.y-d)/(1.+a*g/800.);ridge=(a-b)*g*max(y,0.)/800.;o.y=y;film=1./(1.+a*g/800.);
  float n=noise(vec2(o.x/8.5,o.y/70.))*.5+noise(vec2(o.x/23.,2.+o.y/150.))*.5;film=smoothstep(-.09,.09,film*1.7+.5*(1.-y/800.)-n-1.55*smoothstep(.20,.55,melt));
  low=smoothstep(.09,.12,melt);near=textureLod(tex,uv,0.)*smoothstep(662.,668.,q.y)*low;float W=255.*smoothstep(.06,.40,melt);film*=mix(1.,1.-smoothstep(702.,712.,q.y),low*smoothstep(W+16.,W-16.,abs(q.x-400.)))*step(0.,o.y)*(1.-low*smoothstep(700.,764.,q.y));
 }
 // ---- thick ink creeps along the ears, always downwards
 float live=smoothstep(.47,.56,t)*(1.-smoothstep(0.,.05,L)),wet=0.,far=0.;vec2 was=o;
 if(live>0.&&o.y<250.&&o.x>240.&&o.x<650.){
  vec4 m=vec4(0.);float s,w;
  if(o.x<400.){splatNear(o,vec2(350.00,238.00),vec2(340.00,194.00),0.00,m);splatNear(o,vec2(340.00,194.00),vec2(327.00,148.00),45.12,m);splatNear(o,vec2(327.00,148.00),vec2(316.00,106.00),92.92,m);splatNear(o,vec2(316.00,106.00),vec2(308.00,70.00),136.34,m);splatNear(o,vec2(308.00,70.00),vec2(305.50,58.00),173.22,m);m.xyz/=m.w;s=m.z;w=sin(6.2832*(s/84.+now*1.15))*smoothstep(0.,46.,s)*smoothstep(185.48,151.48,s);}
  else{splatNear(o,vec2(450.00,238.00),vec2(453.50,217.88),0.00,m);splatNear(o,vec2(453.50,217.88),vec2(460.00,192.00),20.43,m);splatNear(o,vec2(460.00,192.00),vec2(470.12,167.75),47.11,m);splatNear(o,vec2(470.12,167.75),vec2(484.00,146.00),73.38,m);splatNear(o,vec2(484.00,146.00),vec2(503.12,129.25),99.18,m);splatNear(o,vec2(503.12,129.25),vec2(524.00,120.00),124.61,m);splatNear(o,vec2(524.00,120.00),vec2(544.00,123.38),147.44,m);splatNear(o,vec2(544.00,123.38),vec2(562.00,134.00),167.72,m);splatNear(o,vec2(562.00,134.00),vec2(575.81,149.00),188.62,m);splatNear(o,vec2(575.81,149.00),vec2(586.00,166.00),209.01,m);splatNear(o,vec2(586.00,166.00),vec2(592.00,183.00),228.83,m);splatNear(o,vec2(592.00,183.00),vec2(595.00,196.00),246.86,m);m.xyz/=m.w;s=abs(m.z-148.32);w=sin(6.2832*(s/76.-now*1.15))*smoothstep(4.,34.,s)*smoothstep(0.,46.,m.z)*smoothstep(260.20,238.20,m.z);}
  s=length(o-m.xy);far=smoothstep(27.,31.,s)*smoothstep(80.,70.,s);w*=live*smoothstep(48.,38.,s);o=m.xy+(o-m.xy)/(1.+.21*w);wet=.09*w;
 }
 // ---- the rim of the violet is never quite still
 {float k=smoothstep(200.,330.,abs(o.x-400.))*smoothstep(690.,560.,o.y)*smoothstep(.24,.40,t);o+=k*4.2*(vec2(noise(o/58.+vec2(now*.62,0.)),noise(o/58.+vec2(9.,now*.62)))-.5);}
 // ---- the swimmer, and rings where a drop fell in
 vec3 h=vec3(0.);
 if(t<splatRest){float k=(t-.322)/.086;if(k>0.&&k<1.25){float z=min(k,1.);vec2 a=mix(vec2(742.,470.),vec2(400.,330.),z)+vec2(0.,-62.*sin(z*3.1416)),b=normalize(vec2(-342.,-140.-195.*cos(z*3.1416)));h+=splatHump(q,a,b,smoothstep(0.,.12,k)*(1.-smoothstep(1.,1.25,k)));}}
 float s=mod(left-splatRest-${SWIM.toFixed(3)},${EVERY.toFixed(3)});if(left>splatRest+${SWIM.toFixed(3)}&&s<.74&&calm>0.){float z=s/.74,a=mix(3.24,-.14,z);h+=splatHump(q,vec2(400.+238.*cos(a),416.-128.*sin(a)),normalize(vec2(238.*sin(a),128.*cos(a))),smoothstep(0.,.10,z)*smoothstep(1.,.88,z)*calm);}
 s=mod(left-splatRest-.10,${DRIP.toFixed(3)})-.955;if(left>splatRest+.10&&s>0.&&calm>0.){vec2 r=(q-vec2(595.,338.))*vec2(1.,1.25);float l=length(r)+.01,k=l-150.*s;h.xy+=r/l*.050*cos(k*.30)*exp(-k*k/260.)*(1.-smoothstep(.12,.30,s))*calm;}
 vec4 c=textureLod(tex,o/800.,0.);if(far>0.){vec4 d=textureLod(tex,was/800.,0.);c=mix(c,d,far*smoothstep(.0,.15,d.b-d.r)*smoothstep(.0,.15,c.b-c.r));}
 float v=smoothstep(.10,.34,c.b-c.r)*smoothstep(.2,.6,c.a);if(v>0.&&dot(h.xy,h.xy)>1e-7){vec4 d=textureLod(tex,(o-h.xy*120.)/800.,0.);c=mix(c,d,v*smoothstep(.05,.3,d.b-d.r));float n=dot(h.xy,vec2(-.55,-.83));c.rgb+=c.a*v*(n*vec3(4.2,4.0,7.5)+vec3(.80,.80,1.)*smoothstep(.034,.052,n)*smoothstep(.96,1.,min(c.a,d.a)));}
 c.rgb*=1.+wet;if(melt>0.){c.rgb*=1.+clamp(ridge*.010,-.32,.45)*smoothstep(0.,.10,melt);c*=film;c=near+c*(1.-near.a);}
 c.rgb=clamp(c.rgb,vec3(0.),vec3(c.a));return c*edge;
}
// Arriving: five shots stain the old logo and shove it about, the sixth one blows what is left of it off the wall.
const vec3 splatAt[5]=vec3[5](${SHOT.map((a,i)=>`vec3(${[...AT[i],a+.013].map(v=>v.toFixed(3)).join(',')})`).join(',')});
vec4 splatCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=splatLayer(liveMap,uv,t);if(t>.222)return s;
 vec2 q=uv*800.,o=q;float B=max(0.,t-${BANG.toFixed(3)})/.030,z=0.;
 {vec2 d=q-vec2(400.,408.);o=vec2(400.,408.)+d/(1.+1.5*B+2.4*B*B);}
 for(int i=0;i<5;i++){float a=t-splatAt[i].z;if(a<0.)continue;vec2 d=o-splatAt[i].xy;float l=length(d)+.01;o-=d/l*24.*exp(-a/.020)*smoothstep(330.,120.,l)*min(1.,a/.003);z=max(z,smoothstep(265.,205.,l+46.*(noise(d/26.+float(i)*7.)-.5))*min(1.,a/.006));}
 vec2 w=min(o,800.-o);vec4 a=textureLod(prevMap,o/800.,0.)*step(0.,min(w.x,w.y))*(1.-smoothstep(.190,.214,t));
 a.rgb=mix(a.rgb,a.a*mix(vec3(.16,.07,.62),vec3(.42,.27,1.),dot(a.rgb,vec3(.3,.59,.11))/max(a.a,.02)),z*.92);
 return s+a*(1.-s.a);
}`
