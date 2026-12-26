// Sifu, second version: a wooden training dummy as a rabbit. It meditates, takes the blows, and says goodbye the way a master does.
// Post, arms, boards, coins: Blender, paint/sifu_set.py; letters, brows, coin relief and the chalked palm: painted by a brush of many hairs, paint/sifu_ink.py.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,sprites,put,chip,wave} from '../kit.js'
import {table} from '../tables/sifu.js'
export const maps={sheet:new URL('../../../assets/marks/sifu.webp',import.meta.url).href}
export const notes={
 idea:'练功房里的木人桩就是这只兔子：上面那根直的手桩和那条弯的脚桩当耳朵，额头绑红布，白漆刷的眉毛，两颗门牙是锁桩用的木楔，闭着眼打坐。中间那根手桩朝着人伸出来，上面架一根棍，红绳打成蝴蝶结绑住，串着五枚铜钱；棍上挂四块红漆木板，字是拿宽刷子蘸白漆刷上去的，刷毛的纹路和刷到头的飞白都在。旧标志先被一块块松木板接住，印在木头上，然后一记寸拳从后面打穿，木板从中间断成两半。棍转着落下来架好，木板掉下来被绳子拉住，四掌连着拍上去，拍出四个字。停住以后它照常挨打：两边耳朵、两边脸各挨一掌，留下白粉手印，最后一下打在胸口，五枚铜钱里有一枚裂开、发亮，它睁眼看一会儿，又闭上。离场时两只耳朵合起来抱拳行礼，木板一块块落下，它舞着棍子一跃而起，只剩一枚铜钱掉在地上，转了几圈，碎了。',
 research:'师父讲的是一个人为了报仇反复练、反复输，每倒下一次就老几岁，护身符上的铜钱跟着碎。标题是很重的白色刷字压在红色书法上，颜色只有红、黑、白。游戏里回到武馆练功，面前就是木人桩；主角最常用的兵器是一根棍。',
 sources:['https://www.sifugame.com/','https://store.steampowered.com/app/2138710/Sifu/']
}
export const overlap=.236
export const legibleAt=.475
export const rest=.64
const {sin,cos,PI,abs,exp,max,min,pow,floor}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
const BR=.142,LAND=[.335,.351,.367,.383],PALM=[.402,.424,.446,.472],BX=[148,316,484,652],KEYS='SORA',C5=[[266.5,515.5,22.7],[311,538,21.2],[410.5,519.5,32],[506,538,21.2],[550,513,22.7]]
let cloth // the tails of the sash, bent slice by slice on a canvas of their own: turned afterwards, no slice shows
const fan=i=>300+900*abs(sin(i*2.1+.6)),HX=u=>2500*u+42000*u*u,HY=u=>-1100*u+26000*u*u
const socket=(c,s)=>{c.beginPath();c.save();c.translate(s<0?345:450,326.5);c.rotate(s*-.157);c.roundRect(-33,-26,66,52,9);c.restore()}
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.08),day=T.light
 const b=(f,p)=>(first?0:sin(w*f+p)-sin(p))*calm
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.35)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const puff=(x,y,age,life,s,k=0,dx=0,dy=-20)=>{if(age<=0||age>=life)return;const q=age/life;chip(c,spr,k%2?'d2':'d1',x+dx*out(q,2),y+dy*q,s*(.30+.90*out(q,2)),k*1.7+q*.8,.90*S(q,0,.06)*pow(1-q,1.5))}
 const grit=(x,y,age,life,n,seed,v,col=day?'#a99f8c':'#f1ece0')=>{if(age<=0||age>=life)return;const q=age/life;c.save();c.fillStyle=col;for(let i=0;i<n;i++){const a=rnd(seed,i)*TAU,s=v*(.35+.75*rnd(i,seed+2)),r=.8+1.7*rnd(i,seed+5);c.globalAlpha=(1-q*q)*.85;c.fillRect(x+cos(a)*s*out(q,2)-r/2,y+sin(a)*s*out(q,2)+60*q*q-r/2,r,r)}c.restore()}
 // ==== the blows of the training: ear, ear, cheek, cheek, chest
 const P=3.4,q1=first?-1:since(now,rest+.95,P),round=first?0:floor(max(0,now-rest-.95)/P),kick=(a,d,f)=>q1<a?0:exp(-(q1-a)/d)*sin((q1-a)*f)*calm,H=[0,.17,.34,.50,.76]
 const shake=.55*kick(H[0],.07,38)-.55*kick(H[1],.07,38)+.8*kick(H[2],.08,34)-.8*kick(H[3],.08,34)
 // ==== where everything stands
 let hx=2.2*shake,hy=0,hr=.0035*shake+.0016*b(1.1,.4),eL=.055*kick(H[0],.09,40)+.006*b(1.3,.5)-.012*kick(H[4],.09,36),eR=-.055*kick(H[1],.09,40)+.006*b(1.45,2)+.012*kick(H[4],.09,36),chest=kick(H[4],.10,32),open=0,beam=.0045*b(1.25,.2)+.014*kick(H[4],.22,17)+.003*shake,push=1+.020*chest
 if(first){
  open=S(t,.502,.514);const k=hit(t,BR,.040,105);eL=.13*k;eR=-.10*k;hx=5*hit(t,BR,.022,120)
  push=t<BR-.006?0:lerp(.72,1,back(ramp(t,BR-.006,BR+.018),3.2));hy=2.2*hit(t,.275,.014,150)+1.6*LAND.reduce((a,p)=>a+hit(t,p,.012,150),0);beam=.022*hit(t,.275,.030,95)+LAND.reduce((a,p,i)=>a+(i<2?-1:1)*.011*hit(t,p,.030,90),0)
  const s=PALM.reduce((a,p,i)=>a+(i<2?-1:1)*hit(t,p,.016,140),0);beam+=.005*s;hx+=1.5*s;hr+=.002*s
 }else open=(q1<0?1-S(w,.35,.62):S(q1,-.0,.03)*(1-S(q1,1.75,2.1)))*(1-S(L,0,.07))
 // ==== goodbye
 const jump=ramp(L,.52,.74),bow_=L>0?bump(L,.19,.39):0,salute=L>0?(1-pow(1-ramp(L,.05,.185),2.4))*(1-S(L,.40,.50)):0,crouch=S(L,.41,.505)*(1-S(L,.505,.54))
 const up=-1500*jump*jump*(.75+.25*jump);if(L>0){eL+=.655*salute+.10*hit(L,.185,.03,34);eR-=.425*salute+.08*hit(L,.185,.03,34);hy+=11*bow_+22*crouch+up}
 const spin=L>0?TAU*2.75*pow(ramp(L,.42,.78),1.5):0
 const seen=!first||t>=BR-.006
 if(seen){
  const body=()=>{c.translate(hx,hy);c.translate(400,740);c.rotate(hr);c.translate(-400,-740)},ear=(k,x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);c.translate(-x,-y);spr(k);c.restore()}
  c.save();body()
  spr('trunk');const has=first?S(t,.340,.372):1-S(L,.30,.42);spr('shade',.85*has)
  ear('earL',335,218,eL);ear('earR',462,218,eR);c.save();c.beginPath();c.rect(290,212,212,40);c.clip();spr('trunk');c.restore()
  // ends of the sash in the wind
  {const wd=now*7.2,lag=L>0?-.0009*up:0,f=(A,k,p,x0)=>x=>{const e=clamp((x-x0)/150);return e*A*(.6*sin(wd-e*k+p)+.4*sin(wd*1.63-e*k*1.6+p*2))};for(const [k,A,kk,p,r] of [['tailB',9,4.4,1.2,.02*b(1.2,1)],['tailA',11,5.0,.2,.03*b(.9,.3)]]){c.save();c.translate(492,246);c.rotate(r+min(.95,lag*.9));c.translate(-492,-246);{const [,,,,x,y,W,H]=table[k],m=24,w_=Math.ceil(W*u),h_=Math.ceil((H+2*m)*u);if(!cloth)cloth={};let q=cloth[k];if(!q||q.width!==w_||q.height!==h_)q=cloth[k]=new OffscreenCanvas(w_,h_);const g=q.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w_,h_);g.setTransform(u,0,0,u,-x*u,(m-y)*u);wave(g,img,{q:[...table[k].slice(0,4),x,y,W,H]},'q',u,f(A,kk,p,496),1);c.drawImage(q,x,y-m,w_/u,h_/u)}c.restore()}spr('knot')}
  // eyes: a wooden lid that rolls up behind the brow
  const spr2=s=>{c.save();c.beginPath();c.rect(s<0?280:400,300,118,84);c.clip();spr('under');c.restore()}
  for(const s of [-1,1]){c.save();socket(c,s);c.clip();if(open>.01){spr(s<0?'eyeL':'eyeR');const lx=first?0:(q1<0?0:1.0*S(q1,.55,.62)*(1-S(q1,1.2,1.3))-0);const [,,,,px,py,pw,ph]=table.pupil;put(c,spr,'pupil',{x:(s<0?344:450.5)-(px+pw/2),y:326.5-(py+ph/2)+2*lx,o:[px+pw/2,py+ph/2],s:.98})}c.restore();spr2(s);c.save();socket(c,s);c.clip()
   const y=-23*open*(1-.05*chest);put(c,spr,s<0?'lidL':'lidR',{y});c.restore()}
  // the chalk of the palms stays for a while
  if(q1>0)for(const [i,x,y,r,m] of [[2,322,410,-.42,1],[3,474,414,.42,-1]]){const e=q1-H[i];if(e<=0)continue;const a=.92*(1-S(q1,1.7,2.7))*calm;if(a>.01){c.save();c.beginPath();c.rect(281,276,226,230);c.clip();c.translate(x,y);c.rotate(r);c.scale(.66*m,.66);spr('palm',a);c.restore()}}
  // the arm that hits
  c.save();c.translate(400,486);c.scale(push,push);c.translate(-400,-486);spr('peg');c.restore()
  c.restore()
  // ---- the staff and all that hangs from it
  const ST=ramp(t,.200,.275),staff=(x,y,r,a=1)=>{c.save();c.translate(400+x,461.5+y);c.rotate(r);c.translate(-400,-461.5);spr('staff',a);c.restore()},follow=1
  if(first&&ST>0&&ST<1){const k=1-pow(1-ST,1.7),x=lerp(560,0,k),y=lerp(-560,0,k*k*(1.6-.6*k)),th=q=>-TAU*2.25*pow(1-q,1.35);for(const [d,a] of [[.052,.16],[.034,.26],[.017,.45],[0,1]])staff(x,y,th(max(0,ST-d)),a*S(ST,0,.12))}
  else if(!first||ST>=1){const y=hy*follow+(first?0:0);if(spin>0){for(const [d,a] of [[.55,.14],[.36,.22],[.18,.40]])staff(hx,y,spin-d*S(L,.46,.56),a*S(L,.44,.52));staff(hx,y,spin)}else staff(hx,hy,beam)}
  const hang=i=>{
   let y=0,r=0,s=1;const x=BX[i],e0=(x-400)*beam
   if(first){const q=(t-LAND[i])/.052;if(q<-1)return null;y=q<0?-700*(1-pow(1+q,1.8)):6.5*hit(t,LAND[i],.015,150);r=q<0?0:.030*(i%2?-1:1)*hit(t,LAND[i],.055,62)+.028*hit(t,PALM[i],.040,80)*(i%2?1:-1);s=1-.055*(t<PALM[i]?0:exp(-(t-PALM[i])/.012))}
   else{r=.011*b(1.7+.13*i,i*.9)+.034*kick(H[4]+.012*i,.30,16+i*.7)*(i%2?1:-1)+.012*shake;s=1-.012*kick(H[4]+.01*i,.05,40)}
   if(L>0){const k=ramp(L,.30+.040*[1,0,2,3][i],.56+.040*[1,0,2,3][i]);y+=880*k*k;r+=(i%2?.55:-.5)*k*k}
   return {x,y:y+e0+hy*(L>0?1-S(L,.29,.31):1),r,s}
  }
  for(let i=0;i<4;i++){const h=hang(i);if(!h||h.y>420)continue;const lettered=!first||t>=PALM[i],ch=KEYS[i];c.save();c.translate(h.x+hx*.6,461+h.y);c.rotate(h.r);c.translate(-h.x,-461);spr('c'+ch);c.save();if(h.s!==1){c.translate(h.x,620);c.scale(h.s,h.s);c.translate(-h.x,-620)}const grow=first?ramp(t,PALM[i]+.006,PALM[i]+.036):1;if(grow<1)spr('b'+ch);if(grow>0){c.save();if(grow<1){c.beginPath();for(let j=0;j<=26;j++){const a=j/26*TAU,z=10+118*out(grow,1.6)*(.84+.32*rnd(j%26,i+3));c.lineTo(h.x+cos(a)*z,622+sin(a)*z)}c.closePath();c.clip()}spr('l'+ch);c.restore()}c.restore();spr('c'+ch)
   // the print of the hand is there first, then only the letter
   if(first&&lettered){const e=t-PALM[i];if(e<.052){c.save();c.translate(h.x,622);c.rotate(i%2?.12:-.12);c.scale(1.55*(i%2?1:-1),1.55);spr('palm',min(1,1.25*pow(1-e/.052,1.1)));c.restore()}}
   c.restore()}
  // ---- the bow with its coins
  {const k=first?back(ramp(t,.268,.312),2.4):1,a=first?S(t,.268,.276):1,k2=L>0?ramp(L,.33,.60):0,drop=860*k2*k2;if(a>.01&&drop<360)for(const s of [-1,1])put(c,spr,s<0?'bowL':'bowR',{a,x:hx+s*30*k2,y:hy*(1-S(L,.32,.34))+drop,r:s*(.020*b(1.55,.4)+.10*chest+.020*shake*s+(first?.12*hit(t,.312,.030,80)+.05*LAND.reduce((q,p)=>q+hit(t,p,.025,90),0):0)-.75*k2),s:[max(.05,k),max(.3,k)],o:[410,520]})}
  // the coin at its fist falls off and is the last to go
  const fall=ramp(L,.50,.62),off=L>.50
  if(!off){c.save();body();c.translate(400,486);c.scale(push,push);c.rotate(.03*chest);c.translate(-400,-486);c.fillStyle='#2b0906';c.fillRect(400,509,21,21);spr('disc');c.restore()}
  // STUDIO: the crosspiece is driven through from the left
  {const k=first?ramp(t,.446,.484):1,x=first?-800*(1-k)+(t>.484?5*hit(t,.484,.014,150):0):860*pow(ramp(L,.33,.56),2);if(k>0&&x<600)put(c,spr,'slat',{x:x+hx*.4,y:hy*(1-S(L,.31,.33))})}
  // ---- a coin of the charm cracks: it takes the blow
  if(q1>H[4]&&calm>.01){const e=q1-H[4],[x,y,r]=C5[[2,1,3,0,4][round%5]],a=S(e,0,.05)*(1-S(e,.95,1.5))*(.82+.18*cos(e*9))*calm;chip(c,spr,'crack',x+hx,y+hy,r/30,round*1.3,min(1,a*1.1));if(!day){c.save();c.globalCompositeOperation='lighter';chip(c,spr,'crack',x+hx,y+hy,r/30,round*1.3,a*.6);c.restore()}glow(x+hx,y+hy,r*2.6,.30*a,'255,110,30')}
  if(off&&L<.985){
   // dropped, one bounce, a spin on its edge; then the crack, and it is gone
   const x=lerp(410,404,S(L,.5,.7)),f1=ramp(L,.50,.60),f2=ramp(L,.60,.715),floor_=692,y=L<.60?lerp(519.5,floor_,f1*f1):floor_-78*4*f2*(1-f2),turn=L<.60?1:cos(PI*4*(1-pow(1-ramp(L,.60,.815),1.7))),cr=S(L,.80,.855),br=ramp(L,.858,.975),[sx,sy,sw,sh,X,Y,W,HH]=table.disc,oy=519.5
   if(br<=0){c.save();c.translate(x,y);c.scale(turn,1);c.translate(-410.5,-oy);spr('disc');c.restore();chip(c,spr,'crack',x,y,32/30,0,cr);glow(x,y,80,.45*cr,'255,110,30')}
   else{const A=[-1.95,-.75,.35,1.75,2.8,-1.95+TAU];for(let i=0;i<5;i++){const m=(A[i]+A[i+1])/2,e=out(br,1.8),px=x+cos(m)*(8+74*e),py=y+sin(m)*(6+58*e)+90*br*br;c.save();c.translate(px,py);c.rotate((rnd(i,3)-.5)*5*br);const z=1-.55*br;c.scale(z,z);c.beginPath();c.moveTo(0,0);for(let j=0;j<=5;j++){const g=lerp(A[i],A[i+1],j/5);c.lineTo(44*cos(g),44*sin(g))}c.closePath();c.translate(-cos(m)*8,-sin(m)*6);c.clip();c.translate(-410.5,-oy);spr('disc',1-S(br,.45,1));c.translate(410.5,oy);spr('crack',(1-S(br,.1,.8)));c.restore()}
    glow(x,y,130,.55*pow(1-br,2),'255,120,40');c.save();if(!day)c.globalCompositeOperation='lighter';c.fillStyle=day?'#d8600f':'#ffb45a';for(let i=0;i<26;i++){const a=rnd(i,7)*TAU,s=40+130*rnd(i,8),q=out(br,1.6);c.globalAlpha=pow(1-br,1.4)*.9;const r=1+1.9*rnd(i,9);c.fillRect(x+cos(a)*s*q,y+sin(a)*s*q*.8-26*br+70*br*br,r,r)}c.restore()}
  }
  // ---- chalk
  if(q1>=0&&calm>.01)for(const [i,x,y,d] of [[0,292,140,-52],[1,566,128,52],[2,316,408,-44],[3,480,412,44]]){const e=q1-H[i];puff(x,y,e,.52,.62,i,d,-26);puff(x+d*.2,y+16,e-.015,.44,.44,i+1,d*.6,8);grit(x,y,e,.40,16,i*7+round,84)}
  if(q1>=0&&calm>.01){const e=q1-H[4];puff(376,520,e,.55,.52,1,-84);puff(446,520,e,.55,.52,2,84);grit(410,520,e,.42,18,round+50,120)}
  if(first){puff(400,452,t-.275,.055,.40,1,0);for(let i=0;i<4;i++){puff(BX[i]-26,616,t-PALM[i],.075,.80,i,-52);puff(BX[i]+26,610,t-PALM[i],.075,.80,i+1,52);grit(BX[i],618,t-PALM[i],.070,26,i*5+3,120)}puff(250,730,t-.484,.05,.34,2,-40);puff(552,730,t-.484,.05,.34,1,40)}
  if(L>0){puff(402,86,L-.186,.17,.42,1,-34);puff(414,86,L-.186,.17,.42,2,34);grit(408,90,L-.186,.16,18,81,90);for(let i=0;i<11;i++){const x=rnd(i,21);puff(296+214*x,722+14*rnd(i,22),L-.512-.012*rnd(i,23),.20+.12*rnd(i,24),.34+.42*rnd(i,25),i,(x-.5)*330*(.5+rnd(i,26)),-6-30*rnd(i,27))};puff(404,712,L-.60,.12,.26,1,-26);puff(404,712,L-.60,.12,.26,2,26)}
 }
 // ==== pine boards take the old picture and are broken from behind
 if(first&&t<BR+.10){
  const k=max(0,t-BR)
  if(k>0)for(let i=0;i<9;i++)puff(410,500,k-.001*i,.085,.75+.25*rnd(i,2),i,(rnd(i,4)-.5)*330,(rnd(i,6)-.6)*300)
  for(const s of [-1,1]){
   c.save();if(k>0){c.translate(400+s*170+s*HX(k),400+HY(k));c.rotate(s*9*k);const z=1+3.2*k;c.scale(z,z);c.translate(-400-s*170,-400)}
   for(let i=0;i<6;i++){const a=.008+.0095*(5-i),q=ramp(t,a,a+.030);if(q<=0)continue;const from=(i%2?-1:1)*840*pow(1-q,1.25),y=400+(i-2.5)*(118+180*k)-59.4;c.save();c.translate(from+s*fan(i)*k,y);spr((s<0?'pl':'pr')+i);c.restore()}
   c.restore()
  }
  if(k<=0)for(let i=0;i<6;i++){const a=.008+.0095*(5-i),q=ramp(t,a,a+.030);if(q>0)put(c,spr,'pm'+i,{x:(i%2?-1:1)*840*pow(1-q,1.25),y:400+(i-2.5)*118-59.4,o:[0,0]})}
  if(k>0)for(let i=0;i<22;i++){const a=rnd(i,1)*TAU,v=2200+4600*rnd(i,2),x=410+cos(a)*v*k,y=500+sin(a)*v*k*.8-900*k+30000*k*k,z=1-ramp(k,.05,.095);if(z>0)chip(c,spr,'chip'+i%4,x,y,(.55+.8*rnd(i,3))*z,a+(rnd(i,4)-.5)*120*k,1)}
  if(t>=BR-.006){c.save();c.translate(hx,hy);c.translate(400,486);c.scale(push,push);c.translate(-400,-486);const a=1-S(t,BR+.02,BR+.05);if(a>.01){spr('peg',1);spr('disc',1)}c.restore()}
 }
}
export const shader=`
vec4 sifuLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the old logo is caught by a stack of pine boards, sinks into the wood, and breaks with it.
// The place on the unbroken stack that is seen at q, for the left (h=-1) or the right (h=1) half; gives how much paint is there.
float sifuHalf(vec2 q,float u,float h,out vec2 o){
 float a=h*9.*u,c=cos(a),n=sin(a),z=1.+3.2*u;vec2 m=vec2(400.+h*170.,400.),d=q-m-vec2(h*(2500.*u+42000.*u*u),-1100.*u+26000.*u*u);
 vec2 l=vec2(d.x*c+d.y*n,-d.x*n+d.y*c)/z+m;float pitch=118.+180.*u,i=floor((l.y-400.)/pitch+3.),y=l.y-400.-(i-2.5)*pitch;
 float x=l.x-h*(300.+900.*abs(sin(i*2.1+.6)))*u;o=vec2(x,400.+(i-2.5)*118.+y);
 return step(-.5,i)*step(i,5.5)*step(abs(y),58.)*(u>0.?smoothstep(2.,20.,h*(x-400.)):step(0.,h*(x-400.)));
}
vec4 sifuCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=sifuLayer(liveMap,uv,t);vec2 q=uv*800.;float u=max(0.,t-${BR.toFixed(3)}),pr=smoothstep(.086,.108,t);
 if(pr<=0.)return textureLod(prevMap,uv,0.)+s*(1.-textureLod(prevMap,uv,0.).a);
 vec2 o1,o2;float m1=sifuHalf(q,u,1.,o1),m2=sifuHalf(q,u,-1.,o2);vec2 o=m1>.001?o1:o2;float m=m1>.001?m1:m2;
 vec4 a=textureLod(prevMap,o/800.,0.);float g=dot(s.rgb,vec3(.3,.59,.11))/max(s.a,.02)/.74,n=noise(vec2(o.x*.030,o.y*.62)),v=noise(vec2(o.x*.10+9.,o.y*1.7)),r=.62*n+.38*v,worn=mix(1.,smoothstep(.20,.42,r),.80)*mix(1.,.90,v);
 vec3 paint=a.rgb*(.20+.80*g)*(.90+.12*n);vec3 wood=s.rgb*(1.-a.a*worn*m)+paint*worn*m*s.a;
 vec4 over=textureLod(prevMap,uv,0.);over=over+s*(1.-over.a);if(u>0.)return vec4(wood,s.a);
 return mix(over,vec4(wood,s.a),pr);
}`
