// Metal Gear Solid V, second version: a cardboard box drops on the old logo, gets up on two boots, is found out, and jumps on four sea containers. Everything leaves by balloon.
// Board, leather, duct tape, containers, label tape: Blender, paint/mgs_set.py.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,sprites,put,chip,wave} from '../kit.js'
import {table} from '../tables/mgs.js'
export const maps={sheet:new URL('../../../assets/marks/mgs.webp',import.meta.url).href}
let flag=null
export const notes={
 idea:'一只倒扣的瓦楞纸箱。它从上面砸下来，把旧标志压扁盖住；里面还拱了两下。安静一会儿，箱底露出两只军靴，偷偷往旁边挪——头顶「！」一响，两只从箱盖上裁出来的耳朵弹了起来。它蹲下、跳起来，在空中系上红头巾、戴好皮眼罩、贴上胶带 ✕，四个集装箱从两边咣地撞到一起，正好接住它。卡带从提手孔里吐出来，抽出的磁带成了领结；STUDIO 是压字标签机一个字一个字打出来的。停住以后头巾一直在飘，卡带在转；过一会儿它又站起来挪，被发现就蹲下装箱子，孔里两只眼睛左右看。离场是富尔顿回收：气球一个个鼓起来，货被一个个拽上天，最后一个是它自己。',
 research:'合金装备里最有名的道具不是枪，是纸箱：罩在头上走路，被看见就停下来装成箱子，靠头顶的「！」知道自己露馅了。V 代又加了卡带、海上基地的橙色集装箱、皮眼罩，和用气球把人和货整个拽走的回收装置。字借的是军用模板：每个笔画都留着断口；标签是八十年代那种压字胶带。',
 sources:['https://www.konami.com/mg/mgs5/','https://store.steampowered.com/app/287700/METAL_GEAR_SOLID_V_THE_PHANTOM_PAIN/']
}
export const overlap=.112
export const legibleAt=.60
export const rest=.70
const {sin,cos,PI,abs,exp,max,min,floor}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
const LAND=.088,FALL=.074,SEEN=.232,LEAP=.262,TOP=.392
const TOPS={S:162,O:319,R:475,A:636}
// a box that sneaks: how far it has got, how high it has got up, which boot is in the air
const steps=(m,a,n,d,far)=>{const k=clamp((m-a)/(n*d))*n,i=min(n-1,floor(k)),f=k-i;return [k<=0?0:far*(i+S(f,.15,.85))/n,k<=0||k>=n?0:sin(PI*f),i%2]}
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,day=T.light
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.35)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const shade=(x,y,rx,ry,a)=>{if(a<=.01)return;c.save();c.globalAlpha=a;c.translate(x,y);c.scale(1,ry/rx);c.fillStyle=rad(c,0,0,rx,[0,'rgba(4,5,8,1)'],[.55,'rgba(4,5,8,.55)'],[1,'rgba(4,5,8,0)']);c.fillRect(-rx,-rx,2*rx,2*rx);c.restore()}
 const LIFT={S:[.02,.24],A:[.09,.31],O:[.17,.38],R:[.24,.45]},go=k=>{const [a,b]=LIFT[k],e=ramp(L,b,b+.36);return -9*S(L,b-.06,b)+4*hit(L,b-.02,.03,60)-1190*e**2.5},big=k=>back(ramp(L,LIFT[k][0],LIFT[k][0]+.13),1.6)
 // ==== where the box is, how it feels
 let x=0,y=0,r=0,sx=1,sy=1,up=0,foot=0,which=0,ears=1,alert=0,ax=0,peek=0,look=0,wide=1
 if(first){
  const f=ramp(t,LAND-FALL,LAND);y=t<LAND?-760+968*f*f:208
  const sq=hit(t,LAND,.018,150);sy=1-.11*max(0,sq)+.05*max(0,-sq);sx=1+.05*max(0,sq)
  // somebody in there does not want to be
  const a=bump(t,.106,.128),b=bump(t,.131,.150);y-=13*a+9*b;r+=.055*a-.045*b;x+=5*a-4*b
  // up, two steps to the right, caught
  const rise=S(t,.160,.174)*(1-S(t,SEEN+.002,SEEN+.016)),[far,lift,odd]=steps(t,.176,4,.0135,62);up=24*rise;x+=far;foot=lift;which=odd;r+=(odd?-1:1)*.03*lift;y-=4*lift
  sy*=1-.06*max(0,hit(t,SEEN+.014,.014,160))
  // the leap
  const k=ramp(t,LEAP,TOP),duck=bump(t,LEAP-.020,LEAP+.004);sy*=1-.10*duck;if(k>0){const fly=4*k*(1-k);x=lerp(62,0,S(k,0,1));y=lerp(208,0,k)-122*fly*(1-.25*k);r+=.16*sin(PI*k)*(1-k)-.05*sin(PI*k)*k;sy*=1+.035*sin(PI*k)}
  const h=hit(t,TOP,.020,140);sy*=1-.09*max(0,h)+.03*max(0,-h);sx*=1+.035*max(0,h)
  ears=t<SEEN?0:back(ramp(t,SEEN,SEEN+.030),2.2);alert=t<SEEN?0:back(ramp(t,SEEN,SEEN+.016),3)*(1-S(t,LEAP+.028,LEAP+.05));ax=x
 }else{
  const m=since(now,rest+.45,5.6),q=m<0?-1:m,home=1-S(L,0,.30)
  if(q>=0&&q<2.5){const [go,l1,o1]=steps(q,.13,4,.135,56),[bk,l2,o2]=steps(q,1.72,4,.115,56);x=(bk-go)*home;foot=max(l1,l2)*home;which=l1>0?o1:o2
   up=20*(S(q,0,.10)*(1-S(q,.70,.735))+S(q,1.58,1.68)*(1-S(q,2.22,2.27)))*home;r=(which?1:-1)*.026*foot;y=-4*foot;const h=hit(q,.735,.05,44)+hit(q,2.27,.05,44);sy=1-.055*max(0,h)*home
   alert=back(ramp(q,.655,.700),3)*(1-S(q,1.02,1.12))*home;ax=x;peek=S(q,.80,.90)*(1-S(q,1.60,1.70))*home;look=S(q,.98,1.05)-2*S(q,1.22,1.29)+S(q,1.46,1.53);wide=1+.25*(1-S(q,.90,1.0));ears=1+.05*hit(q,.66,.10,30)-.05*S(q,0,.10)*(1-S(q,.62,.66))}
  const p=q-3.5;if(p>0&&p<1.3)peek=max(peek,S(p,0,.10)*(1-S(p,1.15,1.28))*(1-S(L,0,.1))),look+=.9*(S(p,.35,.42)-S(p,.80,.87))
 }
 // ==== leaving: every load gets its own balloon
 
 let own=0,boxup=0;if(!first){const e=ramp(L,.66,.985);own=back(ramp(L,.465,.60),1.5);const drop=S(L,.42,.50)*(1-S(L,.60,.66));boxup=-1010*e**2.4;y+=9*drop+boxup;r+=.032*sin((L-.42)*17)*drop*(1-e);up=max(up,24*S(L,.42,.47));foot=max(foot,S(L,.45,.50)*abs(sin(L*25)));which=sin(L*25)>0?1:0
  if(L>.26&&L<.47){alert=max(alert,back(ramp(L,.26,.30),3)*(1-S(L,.42,.465)));ax=x}ears+=.05*S(L,.66,.74);peek=max(peek,S(L,.30,.36));if(L>.30)look=lerp(look,L<.62?1.1*sin((L-.30)*19):-.2,S(L,.30,.36))}
 const sway=k=>.055*(sin(L*13+k)-sin(k))*S(L,0,.2),balloonAt=(X,Y,s,k,a=1)=>{if(s<=.02)return;c.save();c.translate(X,Y);c.rotate(sway(k));c.scale(s*(.75+.25*min(1,s)),s);spr('balloon',a);c.restore()}
 // ==== dust
 const puff=(X,Y,age,life,s,vx,vy,a0,i)=>{const a=age/life;if(a<=0||a>=1)return;const e=1-(1-a)**2.4,f=S(a,.25,.8),al=a0*S(a,0,.08)*(1-S(a,.35,1));c.save();c.translate(X+vx*e,Y+vy*e);c.scale(1.5,.8);chip(c,spr,'d1',0,0,s*(.5+.8*e),i+a,al*(1-f));chip(c,spr,'d2',0,0,s*(.5+.8*e),i+a,al*f);c.restore()}
 if(first){for(let i=0;i<4;i++){const s=i%2?1:-1;puff(400+s*160,736,t-LAND,.115,.40+.08*(i>1),s*(56+22*(i>1)),-6-14*(i>1),.62,i)}}
 // ==== the containers
 if(!first)for(const k of 'SORA')puff(TOPS[k],692,L-LIFT[k][1]-.005,.28,.36,(rnd(k.charCodeAt(0),1)-.5)*50,-6,.5,k.charCodeAt(0))
 if(first)for(const [X,a] of [[166,.356],[322,.340],[478,.344],[632,.362]])for(const d of [-1,1])puff(X+d*30,694,t-a,.10,.26,d*46,-5,.55,X+d)
 const dip=first?5*max(0,hit(t,TOP,.018,130)):0,SLIDE={O:[-1,.268,.334],R:[1,.274,.340],S:[-1,.286,.352],A:[1,.292,.358]}
 for(const k of 'SORA'){
  let X=0,Y=dip,R=0
  if(first){const [d,a,b]=SLIDE[k],e=ramp(t,a,b);if(e<=0)continue;X=d*620*(1-out(e,1.7));if(k==='O')X+=4*hit(t,.352,.010,170);if(k==='R')X-=4*hit(t,.358,.010,170);R=-d*.012*bump(t,b,b+.03);Y+=2*sin(t*900+k.charCodeAt(0))*(e<1?1:0)*(1-e)}
  else if(L>0)Y+=go(k)
  if(!first&&L>0){const s=big(k);if(s>.02){const Yb=530+Y;c.strokeStyle='#e8dcc0';c.lineWidth=2.2;c.beginPath();c.moveTo(TOPS[k],552+Y);c.lineTo(TOPS[k],Yb);c.stroke();balloonAt(TOPS[k],Yb,s*.92,k.charCodeAt(0))}R=.03*sin((L-LIFT[k][1])*15)*S(L,LIFT[k][1],LIFT[k][1]+.05)}
  put(c,spr,k,{x:X,y:Y,r:R,o:[TOPS[k],548]})
 }
 // ==== the label: pressed letter by letter; it leaves on the tail of the first load
 {let a=0,X=0,Y=0;if(!first){const h=go('S');a=1.50*S(-h,40,460);X=0;Y=min(0,h+9)*1}
  const n=6,at=i=>.470+.0165*i,press=first?ramp(t,.452,.470+.0165*6.6):1,right=lerp(250,590,first?min(1,(floor(press*8)+S(press*8%1,0,.55))/8):1),fall=S(L,.02,.10)
  if(!first||t>.452){c.save();c.translate(228,712+Y);c.rotate(a);c.translate(-228,-712);if(first&&press<1){c.beginPath();c.rect(200,690,right-200,80);c.clip()}
   c.translate(X,first&&press<1?1.5*sin(t*620)*(press<1?1:0):0);spr('label')
   if(first&&t<.60){const [qx,qy,qw,qh,lx,ly,lw,lh]=table.stu,z=qw/lw,CUT=[288,327,363.5,403,441.5,466,512];for(let i=0;i<n;i++){const e=ramp(t,at(i),at(i)+.012);if(e<=0)continue;const x0=CUT[i],W=CUT[i+1]-x0,mid=x0+W/2,s=1+.35*(1-e);c.save();c.globalAlpha=e;c.translate(mid,731);c.scale(s,s);c.translate(-mid,-731);c.drawImage(img,qx+(x0-lx)*z,qy,W*z,qh,x0,ly,W,lh);c.restore()}}else spr('stu')
   c.restore()}}
 // ==== its shadow on what it stands on
 if(first&&t<LEAP+.02)shade(400+x,744,190,16,.55*S(t,LAND-.03,LAND)*(1-S(t,LEAP,LEAP+.02)))
 // ==== box
 const bx=400+x,by=543,base=y+by,X=(X0,Y0)=>[bx+(X0-400)*sx*cos(r)-(Y0-by)*sy*sin(r),base-up+(X0-400)*sx*sin(r)+(Y0-by)*sy*cos(r)]
 if(own>.02){const [hx,hy]=X(404,214);c.strokeStyle='#e8dcc0';c.lineWidth=2.4;c.beginPath();c.moveTo(hx,hy+8);c.lineTo(hx,hy-6);c.stroke();balloonAt(hx,hy-6,own*.80,3)}
 if(up>.3)for(const [k,o] of [['bootL',0],['bootR',1]]){const lift=which===o?foot:0,hang=first?0:S(L,.45,.52);put(c,spr,k,{x:x+(which===o?5*foot:0)+(k==='bootL'?22:18),y:y-(first?-0:0)-7*lift*(1-hang)-8+(1-up/24)*-6,r:hang*.35*sin(L*25+o*2.6),o:[o?448:348,520]})}
 c.save();c.translate(bx,base-up);c.rotate(r);c.scale(sx,sy);c.translate(-400,-by)
 const ear=(k,ox,rot)=>{if(ears<=.02)return;c.save();c.translate(ox,223);c.rotate(rot);c.scale(1,ears);c.translate(-ox,-223);spr(k);if(ears<.9){c.globalCompositeOperation='source-atop'}c.restore()}
 const breeze=(f,p)=>first?0:sin(w*f+p)-sin(p),flick=first?0:bump(since(now,rest+2.9,5.6),0,.16)-.6*bump(since(now,rest+2.9,5.6),.16,.30)
 const jump=first?.10*bump(t,LEAP+.02,TOP)-.12*hit(t,TOP,.030,90):0
 ear('earL',300,-.010*breeze(3.1,.4)-.05*flick+jump*.5+(first?.10*hit(t,SEEN+.026,.022,110):0))
 ear('earR',472,.018*breeze(2.6,1.2)+.07*flick+jump+(first?.16*hit(t,SEEN+.026,.024,100):0))
 // dressed in the air, one thing after the other
 const dressed=first?S(t,.485,.545):1,TIE=ramp(t,.286,.330),PATCH=ramp(t,.318,.342),A=ramp(t,.340,.354),B=ramp(t,.352,.366),eject=ramp(t,.404,.436),spill=ramp(t,.434,.470)
 if(dressed<1)spr('box')
 // ---- in the hole
 const eyes=(a)=>{if(a<=.02)return;c.save();c.beginPath();c.roundRect(337,424,92,28,14);c.clip();for(const s of [-1,1]){const X0=382+s*17+look*9,Y0=438+(1-a)*22;c.fillStyle=rad(c,X0-2.5,Y0-3,11*wide,[0,'#fffdf4'],[.6,'#e4dcc6'],[1,'#7f735e']);c.beginPath();c.ellipse(X0,Y0,8.6*wide,8.2*wide*a,0,0,TAU);c.fill();c.fillStyle='#1c120c';c.beginPath();c.arc(X0+look*3.4,Y0,3.5,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(X0+look*3.4-1.3,Y0-1.5,1.15,0,TAU);c.fill()}c.restore()}
 // ---- tails of the headband
 const flap=(f0,k,x0,amp,p)=>{const len=170,blow=first?1+1.6*bump(t,LEAP+.02,TOP+.03):1+.5*S(L,.62,.8);wave(f0,img,table,k,u,X0=>{const f=clamp((X0-x0)/len);return amp*blow*f*(sin(now*15.5-f*4.2+p)+.42*sin(now*24-f*7+p*2.1))-26*f*f*(first?bump(t,LEAP+.05,TOP):0)+90*f*S(L,.66,.9)},first?S(TIE,.72,1):1)}
 if(TIE>.7||!first){
  const W=Math.ceil(262*u),H=Math.ceil(230*u),px=Math.round(532*u),py=Math.round(170*u);if(!flag)flag=document.createElement('canvas');if(flag.width!==W||flag.height!==H){flag.width=W;flag.height=H}
  const f=flag.getContext('2d');f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,W,H);f.setTransform(u,0,0,u,-px,-py);flap(f,'tb1',566,8.5,1.9);flap(f,'ta1',566,10,0);c.drawImage(flag,px/u,py/u,W/u,H/u)
 }
 if(dressed>0)spr('boxf',dressed)
 if(first&&dressed<1){
  if(PATCH>0){const e=back(PATCH,1.4);put(c,spr,'patch',{y:-46*(1-e),r:.25*(1-e),o:[310,300],a:S(PATCH,0,.35)})}
  if(TIE>0){c.save();c.beginPath();c.rect(180,200,440*out(TIE,1.6),140);c.clip();spr('band');c.restore()}
  if(A>0)put(c,spr,'ta',{o:[452,356],s:lerp(1.7,1,out(A,2)),r:-.3*(1-A),a:S(A,0,.4)});if(B>0)put(c,spr,'tb',{o:[452,356],s:lerp(1.7,1,out(B,2)),r:.3*(1-B),a:S(B,0,.4)})
  if(spill>0)put(c,spr,'film',{o:[382,512],s:[max(.02,back(spill,2)),max(.02,back(S(spill,.1,1),1.6))]})
  if(eject>0){const e=eject,Y0=lerp(438,512,e<1?1-(1-e)**1.4:1)-34*sin(PI*e),s=lerp(.26,1,S(e,.05,.75));c.save();if(e<.18){c.beginPath();c.roundRect(337,424,92,28,14);c.clip()}c.translate(382,Y0);c.rotate((1-e)*-.7);c.scale(s,s);c.translate(-382,-512);spr('cas');c.restore()}
 }
 // the reels turn; now and then they wind back
 if(!first||eject>=1){const q=first?-1:since(now,rest+2.75,5.6),a=(first?-(t-.436):-(rest-.436)-w)*7+(q>0?26*S(q,0,.75):0),v=first?1:1;for(const s of [-1,1]){chip(c,spr,'reel',378.5+s*20+(s>0?.6:0),511.5,1,a+s,v)}}
 eyes(peek)
 c.restore()
 // ==== seen!
 if(alert>.02){const Y=y-up*.6,X0=392+ax;glow(X0,122+Y,92,(day?.16:.34)*min(1,alert),'255,36,20');put(c,spr,'alert',{x:X0-393,y:Y+6*(1-min(1,alert)),o:[393,182],s:[.6+.4*alert,alert],a:min(1,alert*1.4)})}
}
export const shader=`
// What leaves or arrives thins out at the very border.
vec4 mgsLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*smoothstep(.002,.030,min(e.x,e.y));}
// Arriving: the box comes down on the old logo. What is under its rim is pressed flat and pushed in from the sides.
vec4 mgsCut(vec2 uv,float t,vec2 p,float k){
 vec4 next=mgsLayer(liveMap,uv,t);if(t>=${LAND.toFixed(3)})return next;
 vec2 q=uv*800.;float f=sat((t-${(LAND-FALL).toFixed(3)})/${FALL.toFixed(3)}),rim=-217.+968.*f*f,press=sat((rim-44.)/706.),c=max(.004,1.-press);
 vec2 o=vec2(400.+(q.x-400.)/mix(1.,.44,press*press),760.-(760.-q.y)/c);
 vec4 old=o.y<0.||o.x<0.||o.x>800.?vec4(0.):textureLod(prevMap,o/800.,max(0.,log2(1./c)-.6)*step(.02,press));
 old.rgb*=1.-.45*press*exp(-max(0.,q.y-rim)/40.);
 return next+old*(1.-next.a)*(1.-smoothstep(.93,1.,press));
}`
