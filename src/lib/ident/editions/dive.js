// HELLDIVERS 2, second version: a drop pod comes down from orbit, straight through the old logo. Its hatch swings up in two halves, and those are the ears.
// Worn armour plate, cut corners like the letters of the title, a cape, a banner, a beacon: Blender, paint/dive_set.py. The fire and the dust are real volumes, paint/boom.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put,chip} from '../kit.js'
import {table} from '../tables/dive.js'
export const maps={sheet:new URL('../../../assets/marks/dive.webp',import.meta.url).href}
export const notes={
 idea:'空降舱从轨道上带着火砸下来，正中旧标志，把它连土一起炸飞。尘土散开，两扇舱门一前一后翻上去，就是兔子的耳朵；舷窗亮起，十字护条是 ✕ 眼；披风在脖子上系成领结，战旗像标枪一样扎进土里。SORA 是四块装甲板，一块接一块砸在前面，STUDIO 用镂空板喷上去。停住以后：左边的信标投出按键 ↑↓→←↑，一个个输完，光柱亮起，一只小号的兔子空降舱落下来，竖起耳朵，待一会儿又钻回地里。离场时轨道光束从天而降，从中间向两边烧干净。',
 research:'这款游戏的味道是「又大又硬的军用铁皮」加一本正经的宣传画：黄黑警示条、掉漆的钢板、披风和旗。标题字是很宽、很重、45° 切角的大写字，所以整只空降舱都按同一种切角来造，字也做成同样切角的厚钢板，但没有照抄标题的骷髅和翅膀。增援指令 ↑↓→←↑ 是游戏里真正的按法。',
 sources:['https://store.steampowered.com/app/553850/HELLDIVERS_2/','https://helldivers.wiki.gg/wiki/Stratagems']
}
export const overlap=.24
export const legibleAt=.60
export const rest=.72
const {sin,cos,PI,abs,exp,max,min,floor,round,sqrt}=Math
const HIT=.082,FALL=.058,NAME=[['S',.300],['O',.340],['R',.380],['A',.420]],HINGE={L:[357,227],R:[443,227]},ANGLE=[0,38,72,104,134,160,180],CODE=[0,2,1,3,0]
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))**2
// what is thrown up where a pod strikes: fire first, then earth. [angle, way, size, turn, delay, behind?]
const PUFF=Array.from({length:30},(_,i)=>{const a=-PI*(.04+.92*((i*.618+.11)%1));return {a,d:120+230*rnd(i,1)*(.55+.45*abs(cos(a))),s:.62+.85*rnd(i,2),r:(rnd(i,3)-.5)*2.4,w:.018*rnd(i,4),back:i%3===0,k:'d'+i%3,x:(rnd(i,5)-.5)*150}})
const CLOD=Array.from({length:26},(_,i)=>{const a=-PI*(.10+.80*((i*.618)%1));return {vx:cos(a)*(260+330*rnd(i,1)),vy:sin(a)*(420+420*rnd(i,2)),s:.35+.9*rnd(i,3)**2,r:(rnd(i,4)-.5)*14,k:'c'+i%6,w:.010*rnd(i,5)}})
let F=null
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,day=T.light,calm=1-S(L,0,.12)
 const add=f=>{c.save();if(!day)c.globalCompositeOperation='lighter';f();c.restore()}
 const glow=(x,y,r,a,rgb,rgbDay=rgb)=>{if(a<=.004)return;c.globalAlpha=min(1,a);const k=day?rgbDay:rgb;c.fillStyle=rad(c,x,y,r,[0,`rgba(${k},1)`],[.35,`rgba(${k},.42)`],[1,`rgba(${k},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1}
 // one burst of fire and earth: age 0..1, its place, its size
 const burst=(age,x,y,s,back)=>{if(age<=0||age>=1)return
  for(let i=0;i<PUFF.length;i++){const p=PUFF[i];if(p.back!==back)continue;const k=ramp(age,p.w*2,.62+.38*rnd(i,6));if(k<=0||k>=1)continue
   const e=1-(1-k)**3.2,X=x+(p.x*(.4+.6*e)+cos(p.a)*p.d*e)*s,Y=y+(sin(p.a)*p.d*(e-.30*k*k))*s,q=s*p.s*(.42+1.25*e),r=p.r*e
   const hot=1-S(k,.03,.20),a=(1-S(k,.42,1))*S(k,0,.02)*(s<1?S(X-150*q,0,40):1),h=k<.09?'f0':k<.17?'f1':'f2';chip(c,spr,p.k,X,Y,q,r,a*(1-.85*hot));if(hot>0)chip(c,spr,h,X,Y,q,r,a*hot)}}
 const clods=(age,x,y,s)=>{if(age<=0||age>=1)return;for(const p of CLOD){const k=max(0,age-p.w*3)*1.55;if(k<=0)continue;const X=x+p.vx*k*s,Y=y+(p.vy*k+1080*k*k)*s;chip(c,spr,p.k,X,Y,p.s*s,p.r*k,S(age,.02,.06)*(1-S(age,.55,.85))*(s<1?S(X,16,60)*(1-S(Y,690,750)):1))}}
 // ---- where the pod is, and how the ground shakes
 const q=ramp(t,HIT-FALL,HIT),down=t<HIT?-820*(1-q**1.75):0,blow=first?(t-HIT)/.32:1,knock=NAME.reduce((s,[,a])=>s+2.6*hit(t,a,.012,170),0)
 // the small supply pod: once in 4.4 units it is called, comes, looks around, digs itself in; then a new beacon is thrown
 const m=since(now,rest+.12,4.4),on=!first&&m>=0,far=on?(m-1.0)/.34:-1,thud=on?5.5*hit(m,1.0,.026,95):0
 const shake=t>HIT&&first?[7*hit(t,HIT,.030,210),11*hit(t,HIT,.028,150)]:[0,0]
 c.save();c.translate(shake[0],shake[1])
 // ---- behind
 const land=out(ramp(t,.128,.172)),earth=k=>{if(land>0)put(c,spr,k,{o:[400,650],s:[lerp(.45,1,land),lerp(.10,1,land)]})};earth('rear')
 // the banner: thrown like a lance, then the cloth runs out
 {const a=.352,k=ramp(t,a-.030,a);if(k>0){const y=lerp(-640,0,k*k),r=.075*hit(t,a,.034,120)+.004*sin(w*1.9)*calm;c.save();c.translate(612,600+y);c.rotate(r);c.translate(-612,-600);if(k<1)for(let j=3;j;j--)put(c,spr,'pole',{y:-34*j,a:.13});spr('pole')
   const o=out(ramp(t,a+.012,a+.082));if(o>.01){const [sx,sy,sw,sh,x,y0,W,H]=table.flag,fx=x-8,fy=y0-24,FW=W+26,FH=H+48,n=round(FW*u),h=round(FH*u);F=F||document.createElement('canvas');if(F.width!==n||F.height!==h){F.width=n;F.height=h}
    const g=F.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,n,h);g.setTransform(u,0,0,u,-fx*u,-fy*u)
    const N=46,wide=W*(o*.985),wind=now*8.2,f=(p,k=0)=>(9.5*sin(p*7.2-wind+k)+3.4*sin(p*13.1-wind*1.37+1+k))*p**.75*(.5+.5*o)+(1-o)*30*p,slope=p=>cos(p*7.2-wind+1.05)*.72*p**.5+cos(p*13.1-wind*1.37+1.9)*.28*p
    for(let i=0;i<N;i++){const p=i/N,e=(i+1)/N;g.drawImage(img,sx+p*sw,sy,sw/N,sh,x+p*wide,y0+f((p+e)/2),wide/N+.6/u,H)}
    g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(x,y0,x+wide,y0+7);for(let i=0;i<=22;i++){const v=slope(i/22);G.addColorStop(i/22,v>0?`rgba(255,246,222,${(.34*v).toFixed(3)})`:`rgba(0,0,0,${(-.56*v).toFixed(3)})`)}g.fillStyle=G;g.fillRect(fx,fy,FW,FH);c.drawImage(F,fx,fy,FW,FH)}
   c.restore()}}
 // the cape is blown out by the blast and never quite comes to rest
 {const k=ramp(t,.245,.335);if(k>0){const e=back(k,1.4),[sx,sy,sw,sh,x,y,W,H]=table.cape,N=40;c.save();c.translate(400,405);c.scale(lerp(.30,1,e),lerp(.55,1,e));c.translate(-400,-405);for(let i=0;i<N;i++){const p=i/N,X=x+p*W,d=(X+W/N/2-400)/250,b=d*d*(3.6*sin(w*3.1-abs(d)*3.4+(d>0?0:1.3))-3.6*sin(-abs(d)*3.4+(d>0?0:1.3)))*calm,s=1+b/H*1.6;c.drawImage(img,sx+p*sw,sy,sw/N,sh,X,y,W/N+.5/u,H*s)}c.restore()}}
 burst(blow,400,590,1,true)
 // ---- the pod
 const open=k=>{const a=k==='L'?.262:.283;return first?ramp(t,a,a+.062):1},y=down+(first?9*hit(t,HIT,.022,130):0)+knock
 c.save();c.beginPath();c.rect(-100,-900,1000,first&&t<HIT+.02?1560:1482);c.clip();c.translate(400,560);c.rotate(first?.020*hit(t,HIT,.03,100):0);c.translate(-400,-560+y)
 if(t<HIT-FALL*.98){}
 else if(open('L')<=0){
  if(t<HIT){                                     // the air burns round it
   const f=now*30;for(let i=11;i>=0;i--){const k=i/11,z=fract(f*.21+i*.37);chip(c,spr,i<3?'f0':i<7?'f1':'f2',400+(rnd(i,floor(f*.21+i*.37))-.5)*120*(1+k),230-k*430-z*38,(1.05+1.1*k)*(1-.1*z),i*1.7+z,(1-k)**.6*.95)}}
  spr('shut');add(()=>{const h=t<HIT?.95:.95*exp(-(t-HIT)/.050);spr('shut_f',h);if(t<HIT){glow(400,655,175,.70,'255,150,60');glow(400,640,80,.9,'255,230,180')}})}
 else{
  spr('pod');const lit=S(t,.392,.404)*(1-.75*bump(t,.408,.424)),blink=first?0:.86*bump(since(now,rest+1.62,3.7),0,.085)*calm;spr('dkE',1-lit*(1-blink))
  add(()=>{const b=lit*(1-blink)*(.30+.12*sin(now*2.1));spr('glE',b*(day?.5:1));if(!day)for(const x of [354.5,445.5])glow(x,310,62,b*.55,'90,180,255')})
  for(const k of ['L','R']){const o=open(k),a=180*(o<1?1-(1-o)**2.1:1),z=k==='L'?-1:1,A=k==='L'?.324:.345;let i=0;for(let j=1;j<7;j++)if(abs(ANGLE[j]-a)<abs(ANGLE[i]-a))i=j
   const n=since(now,rest+2.35,4.4),tip=first?0:.055*(bump(n,k==='L'?0:.10,k==='L'?.22:.32))*calm,r=z*(.13*hit(t,A-.004,.020,130)-tip+.010*(sin(w*1.5+z)-sin(z))*calm);put(c,spr,'e'+k+i,{o:HINGE[k],r})}
  // steam where the doors open, and from the vents in the cheeks
  for(const [a,x,yy,dx] of [[.262,330,240,-1],[.283,470,240,1],[.300,268,345,-1],[.306,532,345,1]]){const k=ramp(t,a,a+.13);if(k>0&&k<1)for(let i=0;i<3;i++){const e=out(k)*(1+.35*i);chip(c,spr,'w'+i%2,x+dx*(26+58*e),yy-18*e-20*e*e,.16+.34*e,dx*(i+k),(1-k)**1.5*.8)}}
  if(!first){const n=since(now,rest+1.95,2.6);if(n>=0&&n<.62)for(const [x,z] of [[266,-1],[534,1]])for(let i=0;i<5;i++){const k=ramp(n,i*.045,.40+i*.05);if(k>0&&k<1)chip(c,spr,'w'+i%2,x+z*(12+66*out(k)),340-10*k-34*k*k,.10+.27*k,z*(i+k*1.4),S(k,0,.12)*(1-k)**1.3*.62*(1-L))}}
  {const k=ramp(t,.352,.412);if(k>0){const e=back(k,2.2);put(c,spr,'bow',{o:[400,432],s:[lerp(.2,1,e),lerp(.5,1,e)],r:(1-min(1,e))*-.4+.016*(sin(w*2.2+.4)-sin(.4))*calm,a:min(1,k*6)})}}}
 c.restore()
 // ---- the heap, and what still flies
 earth('heap');clods(blow*1.05,400,590,1);burst(blow,400,590,1,false)
 if(first&&t>HIT)add(()=>glow(400,560,360,.42*exp(-(t-HIT)/.022),'255,170,90'))
 // ---- the name comes down plate by plate
 // the small sign slides out from below the plates; the letters are sprayed on
 {const k=ramp(t,.448,.478);if(k>0){const Y=lerp(-36,0,out(k))+3*hit(t,.478,.010,170);c.save();c.beginPath();c.rect(220,706,360,60);c.clip();put(c,spr,'sign',{y:Y});const g=ramp(t,.492,.600);if(g>0){const X=lerp(286,516,g);if(g<1){c.save();c.beginPath();c.rect(220,706,X-220,60);c.clip()}spr('stu');if(g<1)c.restore()}c.restore();const g2=ramp(t,.488,.612);if(g2>0&&g2<1){const X=lerp(280,522,ramp(t,.492,.600));glow(X,731,46,.55*sin(PI*g2)**.4,'255,196,40','240,176,20');glow(X-14,728,24,.45*sin(PI*g2)**.4,'255,214,110','244,190,60')}}}
 {for(const [k,a] of NAME){const p=ramp(t,a-.032,a);if(p<=0)continue;const Y=lerp(-700,0,p**1.6),z=NAME.reduce((s,[,b])=>b>a?s+2.2*hit(t,b,.012,170):s,0);if(p<1)for(let j=3;j;j--)put(c,spr,k,{y:Y-44*j,a:.12});put(c,spr,k,{y:Y+z+(p>=1?5*hit(t,a,.012,170):0)})}}
 for(const [k,a] of NAME){const n=ramp(t,a,a+.105);if(n<=0||n>=1)continue;const [, , , ,x,yy,W,H]=table[k];for(let i=0;i<7;i++){const z=i%2?1:-1,e=1-(1-n)**2.6,X=x+W/2+z*(W*.34+e*(24+46*rnd(i,a*99))),Y=yy+H-6-e*(6+34*rnd(i,a*77));chip(c,spr,'d'+i%3,X,Y,(.14+.36*e)*(.7+.6*rnd(i,3)),z*(i+e*1.2),(1-n)**1.2*.92)}}
 c.restore()
 // ---- the beacon: tossed over from behind the pod
 {const a=first?ramp(t,.470,.560):on&&m>3.05?ramp(m,3.10,3.40):m<1.0||!on?1:0;if(a>0){const p=min(1,a/.72),k=ramp(a,.72,1),x=lerp(300,158,p),y=lerp(470,552,p)-150*4*p*(1-p)*.55-9*sin(PI*k)*(1-k),r=(1-out(a))*5.2;put(c,spr,'ball',{o:[158,552],x:x-158,y:y-552,r,a:S(a,.0,.08)});const g=S(a,.8,1);add(()=>{const b=g*(.45+.30*sin(now*2.6));put(c,spr,'glB',{o:[158,552],a:b*(day?.4:.8)});glow(158,522,26,b*.8,'120,205,255','40,140,220')})}}
 if(on)supply()
 function supply(){
  // the code in the air, key by key, then the light that calls it down
  const p=S(m,0,.10)*(1-S(m,.60,.70)),X=158,Y=446,W=186,H=44,z=8
  if(p>.01){c.save();c.globalAlpha=p;c.fillStyle=lin(c,0,518,0,Y+H/2,[0,day?'rgba(30,130,210,.60)':'rgba(120,205,255,.62)'],[1,day?'rgba(30,130,210,.10)':'rgba(120,205,255,.08)']);c.beginPath();c.moveTo(X-3,518);c.lineTo(X+3,518);c.lineTo(X+W/2*p,Y+H/2);c.lineTo(X-W/2*p,Y+H/2);c.closePath();c.fill()
   c.translate(X,Y);c.scale(p,lerp(.2,1,p));c.beginPath();c.moveTo(-W/2+z,-H/2);c.lineTo(W/2-z,-H/2);c.lineTo(W/2,-H/2+z);c.lineTo(W/2,H/2-z);c.lineTo(W/2-z,H/2);c.lineTo(-W/2+z,H/2);c.lineTo(-W/2,H/2-z);c.lineTo(-W/2,-H/2+z);c.closePath();c.fillStyle='rgba(12,18,26,.86)';c.fill();c.lineWidth=1.6;c.strokeStyle='rgba(130,205,255,.75)';c.stroke()
   for(let i=0;i<5;i++){const k=ramp(m,.12+.078*i,.145+.078*i),f=bump(m,.50,.60),e=1+.30*bump(m,.12+.078*i,.20+.078*i);c.save();c.translate((i-2)*34.5,0);c.rotate(CODE[i]*PI/2);c.scale(e*1.06,e*1.06);if(k>0){c.fillStyle=rad(c,0,0,21,[0,`rgba(255,205,30,${.42*k*(1+f)})`],[1,'rgba(255,190,20,0)']);c.fillRect(-21,-21,42,42)}c.beginPath();c.moveTo(0,-12.5);c.lineTo(11,-.5);c.lineTo(4.6,-.5);c.lineTo(4.6,11.5);c.lineTo(-4.6,11.5);c.lineTo(-4.6,-.5);c.lineTo(-11,-.5);c.closePath();c.fillStyle=k>0?`rgb(${round(lerp(150,255,k))},${round(lerp(160,212+30*f,k))},${round(lerp(172,40+120*f,k))})`:'rgb(150,160,172)';c.fill();c.restore()}c.restore()}
  const b=S(m,.60,.72)*(1-S(m,1.0,1.10));if(b>.01)add(()=>{for(const [hw,al] of [[26,.20],[9,.55],[3,1]]){c.globalAlpha=b*al*(.92+.08*sin(now*9));const x=158,G=day?['rgba(20,120,210,0)','rgba(20,120,210,1)']:['rgba(90,190,255,0)',hw<4?'rgba(228,246,255,1)':'rgba(90,190,255,1)'];c.save();c.beginPath();c.rect(x-hw,64,2*hw,470);c.clip();c.fillStyle=lin(c,x-hw,0,x+hw,0,[0,G[0]],[.5,G[1]],[1,G[0]]);const yy=lerp(530,64,S(m,.60,.74));c.fillRect(x-hw,yy,2*hw,530-yy);c.restore()}});
  // it falls, strikes, looks out, waits, digs itself in
  const f=ramp(m,.90,1.0);if(m>=.90&&m<3.0){const near=f<1?f**2.3:1,Y=f<1?lerp(-470,0,near):4*hit(m,1.0,.03,90),o=ramp(m,1.16,1.27),back_=ramp(m,2.42,2.52),dig=S(m,2.56,2.98),i=o<=0||back_>=1?0:o<1||back_>0?1:2,hop=9*bump(m,1.36,1.48)+9*bump(m,1.52,1.64)+5*bump(m,2.05,2.15),A=f<1?S(f,.0,.12):1,z=lerp(.035,.30,near);if(f>0&&f<1)add(()=>glow(158,571+Y-30*z/.3,46+20*near,.55*S(f,0,.1)*(1-.6*near),'255,190,110','255,140,40'));c.save();c.beginPath();c.rect(60,40,200,531);c.clip();c.translate(158,571);if(f<1)c.translate(0,Y);c.scale(z,z);c.translate(-400,-600)
    if(f<1)for(let j=7;j>=0;j--){const k=j/7,n=fract(m*22+j*.4);chip(c,spr,j<3?'f0':'f1',400+(rnd(j,2)-.5)*110,300-k*(520-150*near)-n*50,1.15+.9*k,j*1.9+n,(1-k)**.7*A)}
    put(c,spr,'mini'+i,{o:[400,560],y:(f<1?0:Y/.30)-hop/.30+dig*560,r:.022*sin(m*70)*S(m,2.56,2.62)*(1-S(m,2.9,2.98))+.05*bump(m,1.75,2.2),a:A});c.restore()
    if(dig>0&&dig<1)for(let i=0;i<8;i++){const n=fract(m*3.1+i/8),z=i%2?1:-1;chip(c,spr,'d'+i%3,158+z*(14+44*n),566-14*n,.08+.20*n,z*(i+n),sin(PI*n)*.75*S(m,2.56,2.64)*(1-S(m,2.90,3.0)))}}
  {const e=S(m,1.05,1.12)*(1-S(m,3.0,3.10));if(e>0)put(c,spr,'heap',{o:[400,600],x:-243,y:-23,s:[.27*lerp(.6,1,e),.27*e]})}
  burst(far,158,566,.33,true);clods(far*.95,158,566,.36);burst(far,158,566,.33,false)
  if(m>=1.0&&m<1.6){const h=exp(-(m-1.0)/.115)*S(m,1.0,1.02);add(()=>{spr('all_f',h*(day?.5:.8));glow(158,552,150,h*.5,'255,170,80')})}}
}
export const shader=`
const vec2 DIVEI=vec2(400.,575.);
float diveJag(float r,float a){return .30*(noise(vec2(r*.018,a*2.2+7.))-.5)+.07*(noise(vec2(r*.09,a*9.))-.5);}
// Leaving: a beam from orbit comes down on it, widens, and burns it from the middle outward.
vec4 diveLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);if(t<=.7201)return s;
 vec2 b=min(uv,1.-uv);float in_=smoothstep(.004,.085,min(b.x,b.y));
 float L=(t-.72)/.28;vec2 q=uv*800.;float dx=abs(q.x-400.);
 float w=300.*smoothstep(.16,.56,L)+16.*smoothstep(.02,.12,L),thin=1.-smoothstep(.58,.92,L),h=w*mix(.12,1.,thin);
 float n=noise(q*.021+vec2(0.,L*9.))*.6+noise(q*.06+vec2(3.,L*16.))*.4;
 float burn=dx-370.*smoothstep(.20,.60,L)*1.12+90.*(n-.5)-(1.-step(.18,L))*-60.;
 float gone=smoothstep(-6.,-20.,burn),hot=(1.-gone)*smoothstep(46.,-4.,burn)*step(.18,L),soot=(1.-gone)*smoothstep(120.,10.,burn)*step(.18,L);
 vec4 c=s*(1.-gone);c.rgb*=1.-.72*soot;c.rgb+=c.a*hot*mix(vec3(1.,.22,.02),vec3(1.,.80,.36),hot);
 // the beam itself: a white core, orange outside, streaks that run down; it ends on the ground
 float r=dx/max(h,.001),ground=632.+26.*sqrt(max(0.,1.-r*r*.8)),low=smoothstep(ground+10.,ground-6.,q.y);
 float str=.72+.42*noise(vec2(q.x*.075,q.y*.006-L*26.))+.16*noise(vec2(q.x*.21,q.y*.011-L*40.));
 float a=exp(-pow(r,2.6)*1.5)*low*smoothstep(.02,.07,L)*(1.-smoothstep(.86,.97,L))*mix(.55,.92,smoothstep(.14,.30,L))*sat(str),core=exp(-pow(r*2.1,2.))*thin;
 vec3 k=light?mix(vec3(.96,.32,.04),vec3(1.,.74,.26),core):mix(vec3(1.,.30,.05),vec3(1.,.86,.58),core);
 // where it meets the ground
 vec2 g=(q-vec2(400.,634.))/vec2(max(h*1.25,20.),max(h*.26,8.));float pool=exp(-dot(g,g)*1.4)*smoothstep(.05,.14,L)*(1.-smoothstep(.80,.95,L));
 // ash that goes up
 vec2 e=vec2(q.x*.045+sin(q.y*.02+L*4.)*.3,q.y*.045+L*17.),id=floor(e),f=fract(e)-.5-.32*(vec2(hash(id),hash(id+9.))-.5);float ash=smoothstep(.08+.12*hash(id+5.),.02,length(f))*step(.80,hash(id+3.))*step(dx,370.*smoothstep(.20,.60,L))*smoothstep(.26,.40,L)*(1.-smoothstep(.72,.97,L))*smoothstep(90.,240.,q.y)*step(q.y,640.);
 a=max(a,pool*.85)*in_;c=vec4(k*a,a)+c*(1.-a);c+=vec4(vec3(1.,.52,.16)*ash,ash)*(1.-c.a*.6);
 return c*mix(1.,in_,sat((t-.72)/.03));
}
// Arriving: the old logo is lit from above for a moment, then it is struck and goes to pieces. Eighteen of them, each with its own way.
vec4 diveCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 next=diveLayer(liveMap,uv,t),old=vec4(0.);
 if(t<${HIT}){
  float y=sat((t-${(HIT-FALL).toFixed(3)})/${FALL.toFixed(3)}),front=655.-820.*(1.-pow(y,1.75));old=textureLod(prevMap,uv,0.);
  vec2 d=(q-vec2(400.,front))/vec2(230.,300.);old.rgb+=old.a*vec3(1.,.46,.14)*exp(-dot(d,d))*.95*smoothstep(0.,.12,y);
 }else{
  float s=(t-${HIT})/${(.215-HIT).toFixed(3)},o=1.-pow(1.-sat(s),2.4),best=-1.,edge=0.;vec2 from=q;
  for(int i=0;i<18;i++){
   float n=float(i),ring=mod(n,2.),sec=floor(n*.5),h=hash(vec2(n,3.)),g=hash(vec2(n,7.)),am=(sec+.5)/9.*6.28318-3.14159,rm=ring<.5?120.:330.;
   vec2 dir=vec2(cos(am),sin(am)),at=DIVEI+dir*rm,m=dir*(ring<.5?640.:760.)*(.75+.5*h)*o+vec2(0.,-150.*o+620.*s*s);
   float rot=(g-.5)*3.6*s,sc=1.+.55*s*h,co=cos(rot),si=sin(rot);vec2 r=(q-at-m)/sc;r=vec2(co*r.x+si*r.y,-si*r.x+co*r.y);vec2 w=at+r,e=w-DIVEI;
   float rr=length(e),aa=atan(e.y,e.x),j=(aa+3.14159)/6.28318*9.+diveJag(rr,aa),mine=fract(j/9.)*9.,rim=215.+44.*(noise(vec2(aa*3.,2.))-.5);
   float d=min(min(mine-sec,sec+1.-mine)*rr*.698,ring<.5?rim-rr:rr-rim);
   if(d>0.&&h>best){best=h;from=w;edge=d;}
  }
  if(best>=0.){vec2 has=step(vec2(0.),from)*step(from,vec2(800.));old=textureLod(prevMap,from/800.,0.)*has.x*has.y;float burnt=smoothstep(16.,0.,edge);old.rgb*=1.-.55*burnt;old.rgb+=old.a*vec3(1.,.42,.10)*smoothstep(5.,0.,edge)*(1.-s)*1.3;old*=1.-smoothstep(.62,.96,s);}
 }
 return next+old*(1.-next.a);
}`
