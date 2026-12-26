// Red Dead Redemption 2, second version: an outlaw rabbit behind its own wanted poster.
// Hat, sack, neckerchief, gloves: Blender, paint/rdr2_set.py; the poster is printed by paint/rdr2_print.py.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,sprites,put,wave} from '../kit.js'
import {table} from '../tables/rdr2.js'
export const maps={sheet:new URL('../../../assets/marks/rdr2.webp',import.meta.url).href}
export const notes={
 idea:'一只蒙面的亡命兔子，举着自己的通缉令。脑袋是缝过的麻袋，两只耳朵从破皮帽的帽檐里穿出来，右耳吃过一枪，耷拉下来；眼睛是「死神之眼」点在它脸上的两个红 ✕，嘴上拉着印花领巾，领结是牛仔的皮绳领带。旧标志先被一张卷纸从上拉到下，印成一张老版画通缉令；时间慢下来，红 ✕ 一个个点上去，连开四枪；纸对折、再对折，兔子从后面冒出来，双手接住纸边，木活字一个字一个字把 SORA 压在上面。停住以后火光在它身上晃，纸边轻轻起伏；它会低一低帽檐打招呼，有只虻子落到耳朵上又被弹走。离场是它往纸后一躲，偷看一眼，把通缉令卷起来带走。',
 research:'荒野大镖客 2 是大红底、黑剪影、磨得斑驳的粗衬线字，讲的是一群被通缉的人最后的日子。最好认的几样东西是牛仔帽、蒙脸的领巾、贴在镇上的悬赏告示，还有「死神之眼」——时间变慢、画面发黄、目标身上落下一个个红 ✕。字借的是十九世纪的木活字：粗腿、带托的脚、腰上一根刺，红字压黑影，油墨吃不满木纹。',
 sources:['https://www.rockstargames.com/reddeadredemption2/','https://store.steampowered.com/app/1174180/Red_Dead_Redemption_2/']
}
export const overlap=.293
export const legibleAt=.62
export const rest=.70
const {sin,cos,PI,abs,exp,max,min,pow}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
// ---- the big sheet: four panels one above the other, folded twice. The shader prints on it and must agree with these numbers.
const UNROLL=[.008,.090],MARK=i=>.098+.016*i,SHOT=i=>.172+.022*i,F1=[.250,.288],F2=[.298,.332],POWER=1.7
const HOLES=[[318,180],[470,268],[286,452],[520,600]]
const PRESS=[.470,.498,.526,.554],LX=[186,314,454,599],LW=[[128,248],[246,384],[384,527],[524,672]],BRAYER=[.578,.618]
const rollAt=t=>lerp(-46,852,pow(ramp(t,...UNROLL),1.25))
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),day=T.light
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.35)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 // ==== the rabbit's pose
 let ry=0,ears=1,hatY=0,hatR=0,mask=1,kick=0,fore=true,hands=1,fling=0
 if(first){
  const rise=ramp(t,.286,.345);ry=t<.345?lerp(230,-20,out(rise,2.2)):lerp(-20,0,S(t,.345,.388));fore=t>=.345;fling=t<.345?1:1-S(t,.347,.372)
  ears=1-.10*bump(t,.31,.375)+.06*hit(t,.372,.03,95);mask=S(t,.392,.420)+.10*bump(t,.412,.436)
  kick=1.6*(hit(t,.430,.014,150)+hit(t,.452,.014,150));hands=back(ramp(t,.338,.358),1.6)
  const nod=S(t,.636,.655)*(1-S(t,.668,.694));hatY=15*nod;hatR=-.035*nod
 }else{
  const q=since(now,rest+.62,5.6);if(q>=0){const nod=S(q,0,.16)*(1-S(q,.72,.94)),tip=hit(q,.94,.10,24);hatY=(31*nod-2.5*tip)*calm;hatR=(-.075*nod+.008*tip)*calm;ears+=.03*tip*calm}
  if(L>0){
   const up=S(L,0,.085),down=ramp(L,.105,.29);fling=S(L,.035,.090)*(1-S(L,.12,.18));const peek=S(L,.325,.375)*(1-S(L,.425,.465));ry=L<.105?-20*up:lerp(-20,585,down*down)-(L>.29?1:0)*160*peek;ears*=1-.16*up*(1-S(L,.29,.31));fore=L<.095
  }
 }
 const sway=first?0:1,b=(f,p)=>sway*(sin(w*f+p)-sin(p))
 // ==== small pieces of paper, dust
 const crumbs=(X,Y,age,n,seed,v,col)=>{if(age<=0||age>.09)return;const k=age/.09;c.save();c.fillStyle=col;for(let i=0;i<n;i++){const a=rnd(seed,i)*TAU,s=v*(.35+rnd(i,seed+3)),e=1-(1-k)**2,x=X+cos(a)*s*e,y=Y+sin(a)*s*e*.8+90*k*k,r=(1.6+3.2*rnd(i+5,seed))*(1-.55*k);c.globalAlpha=1-k*k;c.save();c.translate(x,y);c.rotate(a+k*9);c.beginPath();c.moveTo(-r,-r*.5);c.lineTo(r*.7,-r*.8);c.lineTo(r,r*.5);c.lineTo(-r*.5,r*.7);c.fill();c.restore()}c.restore()}
 // ==== rabbit
 const tieOn=()=>{c.save();c.translate(0,ry);const g=first?hit(t,.372,.03,95):0
  put(c,spr,'tipL',{r:.050*b(2.7,.3)+.20*g+1.62*fling,o:[391,541]});put(c,spr,'tipR',{r:.044*b(2.35,1.4)+.16*g-1.62*fling,o:[397,541]});spr('bolo');c.restore()}
 const rabbit=()=>{
  if(ry>520&&L>.47)return
  c.save();c.beginPath();c.rect(-20,-60,840,768);c.clip();c.translate(0,ry+kick)
  spr('head')
  if(mask>=1&&mask<1.0001)spr('scarf');else{const m=mask;c.save();c.translate(400,346+94*(1-m));c.scale(1-.10*(1-min(1,m)),.55+.45*m);c.translate(-400,-346);spr('scarf');c.restore()}
  // marks of the dead eye
  for(const i of [0,1]){const a=first?.430+.022*i:0,k=first?ramp(t,a,a+.012):1;if(k<=0)continue;const pulse=first?hit(t,a+.010,.030,48):max(0,hit(since(now,rest+1.62,5.6)-.05*i,0,.16,9));const X=i?457:345,Y=307;glow(X,Y,44,.40*max(0,pulse)*calm,'255,20,16');put(c,spr,'mark'+i,{x:X,y:Y,o:[0,0],s:(1.14+.06*max(0,pulse))*lerp(1.9,1,out(k,2)),r:.02*(i?1:-1),a:S(k,0,.4)})}
  // hat with everything that goes through it
  c.save();c.translate(400,262+hatY);c.rotate(hatR);c.translate(-400,-262)
  const flick=first?0:.15*hit(since(now,rest+3.1,5.6),1.27,.09,30)*calm
  spr('hat')
  const ear=(k,x,r)=>{c.save();c.translate(x,240);c.rotate(r);c.scale(1,ears);c.translate(-x,-240);spr(k);c.restore()}
  ear('earL',262,.012*b(2.1,.5)-flick-(1-ears)*.5);ear('earR',540,.014*b(1.8,1.7)+.35*flick+(1-ears)*.4);spr('rims');c.restore()
  c.restore()
 }
 // ==== paper
 const PAPER=(top,k,s=1,shade=0,flip=false)=>{ // one panel, its upper edge at top, height k*196 (negative: hangs the other way)
  c.save();c.translate(400,top);c.scale(s,k*(flip?-1:1));c.translate(-400,flip?-752:-556);spr('blank');c.restore();if(shade>.01){c.save();c.globalAlpha=shade;c.fillStyle='#1c0d04';const y0=min(top,top+196*k),h=abs(196*k);c.fillRect(400-312*s,y0,624*s,h);c.restore()}}
 const press=()=>{ // which letters are on it already
  const y=first?lerp(596,800,S(t,...BRAYER)):900
  if(!first||y>768){ // it breathes a little
   const amp=first?.0:1;if(!amp){spr('print');return}
   wave(c,img,table,'print',u,X=>calm*(1.5*(sin(w*2.6-X*.016)-sin(-X*.016))*(.35+abs(X-400)/420)))
   return
  }
  spr('blank');for(let i=0;i<4;i++)if(t>PRESS[i]){c.save();c.beginPath();c.rect(LW[i][0],572,LW[i][1]-LW[i][0],134);c.clip();spr('print');c.restore()}
  if(t>BRAYER[0]){c.save();c.beginPath();c.rect(60,540,680,y-540);c.clip();spr('print');c.restore()}
 }
 if(first&&t<F1[0]){
  const y=rollAt(t);if(y>-32){c.save();c.beginPath();c.rect(85,-60,630,y+60);c.clip();for(let i=0;i<4;i++)PAPER(-36+196*i,1.075,1,0,i%2===1);c.restore()}
  if(y<850)put(c,spr,'roll',{y:y-401,o:[400,401]})
  HOLES.forEach(([X,Y],i)=>crumbs(X,Y,t-SHOT(i),9,i+2,96,'#e9c48f'))
  return
 }
 const jolt=first?3.2*PRESS.reduce((a,p)=>a+hit(t,p,.012,170),0)+4*hit(t,F2[1],.014,150):0
 // rolled up at the end
 const curl=S(L,.475,.735),RY=lerp(766,569,curl),fall=ramp(L,.775,.985),drop=330*fall*fall-10*bump(L,.735,.80)
 if(!fore||t<.345)tieOn&&(c.save(),c.beginPath(),c.rect(-20,-60,840,700),c.clip(),0)
 rabbit()
 if(!fore||(first&&t<.345)){c.restore();if(ry<505){c.save();c.beginPath();c.rect(-20,-60,840,690);c.clip();tieOn();c.restore()}}
 c.save();c.translate(0,jolt)
 if(first&&t<F2[1]+.001){
  const a1=PI*pow(ramp(t,...F1),POWER),a2=PI*pow(ramp(t,...F2),POWER),k1=cos(a1),k2=cos(a2)
  if(t<F2[0]){PAPER(556,1.02,1,0,true);PAPER(360,1.02);const s=1+.05*sin(a1);if(k1>0){PAPER(360-196*k1,k1*1.01,s,.30*sin(a1),true);PAPER(360-392*k1,k1*1.01,s,.30*sin(a1))}else{PAPER(360,-k1*1.01,s,.34*sin(a1));PAPER(360-196*k1,-k1*1.01,s,.34*sin(a1),true)}}
  else{PAPER(556,1.02,1,0,true);const s=1+.04*sin(a2);if(k2>0)PAPER(556-196*k2,k2*1.01,s,.30*sin(a2));else PAPER(556,-k2*1.0,s,.34*sin(a2))}
 }else if(curl<=0)press()
 else if(curl<1){c.save();c.beginPath();c.rect(60,530,680,RY-530);c.clip();spr('print');c.restore()}
 c.restore()
 if(fore&&!(first&&t<.345)){c.save();c.translate(0,jolt*.5);tieOn();c.restore()}
 // the brayer that inks the rest
 if(first&&t>BRAYER[0]-.004&&t<.66){const y=lerp(586,792,S(t,...BRAYER))+90*S(t,.612,.645),a=S(t,BRAYER[0]-.004,BRAYER[0]+.006);put(c,spr,'roll',{y:y-401,o:[400,401],a})}
 if(!first&&curl>0)put(c,spr,'roll',{y:RY-401+drop,o:[400,401],s:[1,lerp(.45,1.12,curl)],a:S(L,.475,.495)})
 // gloves
 if(hands>.02){c.save();c.translate(0,556+jolt+(first?0:drop));c.scale(1,hands);c.translate(0,-556);spr('handL');spr('handR');c.restore()}
 // wooden letters come down on the paper
 if(first)for(let i=0;i<4;i++){const a=PRESS[i],m=t-a;if(m<-.018||m>.034)continue;const inn=ramp(m,-.018,0),lift=ramp(m,.007,.034),s=(m<0?lerp(1.75,1,inn*inn):lerp(1,1.42,lift)),al=m<0?S(inn,0,.45):1-S(lift,.25,1),y=644+jolt-(m<0?70*(1-inn*inn):58*lift),W=(LW[i][1]-LW[i][0])/150;if(al>.01)put(c,spr,'block',{x:LX[i]-399.5,y:y-400.5,o:[399.5,400.5],s:[s*W,s*.92],a:al,r:(i%2?-.03:.025)*(s-1)*3})}
 // the light of a camp fire, and what flies up from it
 {const f=first?.10*S(t,.56,.70):.10+.09*(.5+.5*sin(w*11.3+1.2*sin(w*4.1)))*(sway)*S(w,0,.6)*(.6+.4*sin(w*3.3)),a=(first?f:max(0,f))*(1-S(L,0,.08))*(1-min(1,abs(hatY)/30)*.7);if(a>.004){c.save();if(!day)c.globalCompositeOperation='lighter';spr('fire',a*(day?.55:1.25));c.restore()}
  if(!first)for(let i=0;i<8;i++){const P=2.3+1.5*rnd(i,4),q=since(now,rest+.15+P*rnd(i,9),P);if(q<0||q>1.75)continue;const k=q/1.75,X=150+500*rnd(i,2)+18*sin(q*5+i*2)+(i%2?26:-26)*k,Y=738-300*k*(.7+.6*rnd(i,6)),a=S(k,0,.10)*(1-S(k,.55,1))*(1-S(L,.2,.6));glow(X,Y,9,.42*a,'255,120,30');c.save();c.globalAlpha=a;c.fillStyle=day?'#e2621a':'#ffc46a';c.beginPath();c.arc(X,Y,1.5+.7*rnd(i,7),0,TAU);c.fill();c.restore()}}
 // a horsefly
 if(!first&&L<.3){const q=since(now,rest+3.1,5.6);if(q>=0&&q<2.05){const inn=out(min(1,q/.95),1.6),off=ramp(q,1.29,2.05),X=lerp(640,247,inn)+44*sin(q*7.2)*(1-inn)-120*off,Y=lerp(420,62,inn)+38*sin(q*9.1+1)*(1-inn)-0+110*off*off-60*off,a=S(q,0,.2)*(1-S(off,.45,1))*calm,rest_=q>.95&&q<1.29;c.save();c.globalAlpha=a;c.translate(X,Y);c.rotate(rest_?.3:sin(q*7)*.5);c.fillStyle=day?'rgba(60,60,70,.35)':'rgba(220,225,235,.35)';const f=rest_?.35:1;c.beginPath();c.ellipse(-1,-3.6*f,5.2,2.4*f+.5,-.5,0,TAU);c.ellipse(-1,3.0*f,5.2,2.4*f+.5,.5,0,TAU);c.fill();c.fillStyle='#17120f';c.beginPath();c.ellipse(0,0,4.8,2.5,0,0,TAU);c.fill();c.beginPath();c.arc(4.4,0,1.9,0,TAU);c.fill();c.restore()}}
}
export const shader=`
// What leaves thins out at the very border.
vec4 rdr2Layer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),step(.40,t));}
// Arriving: a sheet unrolls over the old logo, which stays on it as an engraving. Marks, shots, folded twice.
float rdr2Ink(vec2 w){
 vec2 o=vec2(400.)+(w-vec2(400.,374.))/.86;if(o.x<4.||o.x>796.||o.y<4.||o.y>796.)return 0.;
 vec4 s=textureLod(prevMap,o/800.,0.);float up=textureLod(prevMap,(o+vec2(-2.2,-2.2))/800.,0.).a,dn=textureLod(prevMap,(o+vec2(2.2,2.2))/800.,0.).a;
 float lum=dot(s.rgb,vec3(.3,.59,.11))/max(s.a,.02),d=s.a*mix(.96,.30,smoothstep(.02,.85,lum)),l=abs(fract((o.y+2.2*sin(o.x*.045)+.35*o.x)/5.2)-.5)*2.;
 return max(smoothstep(1.-d-.20,1.-d+.20,l)*step(.03,d),smoothstep(.12,.7,abs(up-dn)));
}
vec4 rdr2Cut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float jx=0.,jy=0.;
 for(int i=0;i<4;i++){float a=t-(.172+.022*float(i));if(a>0.){float h=exp(-a/.012)*sin(a*150.);jy+=5.*h;jx+=(mod(float(i),2.)<.5?3.:-3.)*h;}}
 q-=vec2(jx,jy);uv=q/800.;vec4 s=rdr2Layer(liveMap,uv,t);
 float x=sat((t-.008)/.082),y0=-46.+898.*pow(x,1.25);
 vec4 old=q.y>y0?textureLod(prevMap,uv,0.)*(1.-.45*exp(-max(0.,q.y-y0-16.)/16.)*step(.0001,x)):vec4(0.);if(x<=0.)return s+textureLod(prevMap,uv,0.)*(1.-s.a);
 float th=3.14159*pow(sat((t-.250)/.038),1.7),c=cos(th),wide=1.+.05*sin(th);vec2 w=q;bool on;
 if(q.y<360.){w=vec2(400.+(q.x-400.)/wide,360.-(360.-q.y)/max(c,.001));on=c>.001;}else on=q.y>360.-392.*min(0.,c);
 on=on&&q.y<y0-14.&&w.y<750.&&abs(w.x-400.)<310.&&t<.2885;
 if(on){
  float g=noise(w*.9)*.55+noise(w*.23)*.45,ink=rdr2Ink(w)*smoothstep(.16,.36,g);
  vec2 b=vec2(296.-abs(w.x-400.),736.-w.y);float e=min(b.x,b.y);ink=max(ink,(smoothstep(-3.,-2.,e)-smoothstep(2.4,3.4,e)+smoothstep(6.4,7.,e)-smoothstep(8.,8.7,e))*smoothstep(.12,.4,g)*step(-4.,e));
  s.rgb=mix(s.rgb,vec3(.115,.062,.036)*s.a,ink*.90);
  // time runs slower
  float de=smoothstep(.086,.118,t)*(1.-smoothstep(.238,.286,t));s.rgb*=.92;vec2 m=(q-400.)/400.;s.rgb*=mix(vec3(1.),vec3(1.02,.80,.50)*(1.05-.55*dot(m,m)),de);
  vec2 M[4];M[0]=vec2(318.,180.);M[1]=vec2(470.,268.);M[2]=vec2(286.,452.);M[3]=vec2(520.,600.);
  for(int i=0;i<4;i++){
   float n=float(i),a=t-(.098+.016*n);if(a<0.)continue;vec2 d=w-M[i];float r=length(d);if(r>60.)continue;
   vec2 v=vec2(d.x+d.y,d.x-d.y)*.70711;float j=noise(w*.35+n*7.)-.5,l1=sat(a/.005),l2=sat((a-.005)/.005);
   float x1=smoothstep(5.8+3.*j,4.2+3.*j,abs(v.y))*step(-24.,v.x)*step(v.x,-24.+50.*l1),x2=smoothstep(5.4-3.*j,3.8-3.*j,abs(v.x))*step(-25.,v.y)*step(v.y,-25.+49.*l2);
   s.rgb=mix(s.rgb,vec3(.86,.025,.03)*s.a,max(x1,x2)*(.86+.3*j));
   float f=t-(.172+.022*n);if(f>0.){float an=atan(d.y,d.x),rag=r+5.*(noise(vec2(an*2.6+9.,n*5.))-.5)+3.*(noise(vec2(an*8.+20.,n))-.5);s.rgb=mix(s.rgb,vec3(1.,.90,.72)*s.a,smoothstep(22.,17.,rag)*.75);s.rgb*=mix(.25,1.,smoothstep(11.,15.,rag));s*=smoothstep(9.6,11.4,rag);}
  }
 }
 return s+old*(1.-s.a);
}`
