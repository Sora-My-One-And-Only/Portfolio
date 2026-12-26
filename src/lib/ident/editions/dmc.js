// Devil May Cry 5, second version: Nero's mechanical arm. An uppercut knocks the old logo out of the picture; the fist stays, and two fingers go up. That is a V, a five, and a pair of ears.
// Painted steel, a gunsmith's brass scrolls, a red leather strap, a name made of blades, the shop's neon: Blender, paint/dmc_set.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put} from '../kit.js'
import {table} from '../tables/dmc.js'
export const maps={sheet:new URL('../../../assets/marks/dmc.webp',import.meta.url).href}
export const notes={
 idea:'尼禄的机械义手从下面喷着火冲上来，一记上勾拳把旧标志整个打飞。拳头停住，弹出两根手指：是 V，是「5」，也是一对兔耳。手背的铁甲就是脸，四刀划出两只 ✕，红皮带在手腕上扣成领结；九把刀飞过来插成 SORA，下面挂上事务所的霓虹牌。停住后手指朝人勾两下（挑衅），电弧在两根手指之间往上爬，火光从刀面上扫过。离场时手指收成拳，喷火飞走，刀被气浪吹散。',
 research:'妮可做的机械义手、挑衅动作、霓虹招牌和红色皮衣都是这一作的标志。字不再描原标题，用真正有脊线的刀刃拼出来，保留它尖刺和直线切削的感觉。',
 sources:['https://store.steampowered.com/app/601150/Devil_May_Cry_5/','https://www.devilmaycry5.com/']
}
export const overlap=.205
export const legibleAt=.60
export const rest=.72
const {sin,cos,PI,abs,exp,max,min,floor,round,hypot,atan2}=Math
const CURL=[0,.07,.15,.25,.37,.52,.70,.88],ROOT={L:[353,238],R:[447,238]},WRIST=[400,478]
const mid=k=>{const [x,y,w,h]=table[k].slice(4);return [x+w/2,y+h/2]},hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))**2
// every stroke of the name is a blade; from where it comes
const BLADES=[['S0',-1,.12],['O0',-.35,-1],['O1',.30,-1],['R0',.05,-1],['R1',.6,-.9],['R2',-.8,-.8],['A0',-.10,-1],['A1',-.05,-1],['A2',-1,.02]].map(([k,x,y],i)=>{const n=hypot(x,y);return {k,x:x/n,y:y/n,a:.398+.0165*i,c:mid(k)}})
const E=x=>x*x*(1.9-.9*x)
// how far below its place the hand is while it strikes (the shader knows the same way for the old logo)
const low=t=>t<.03?640:t<.075?lerp(640,500,out((t-.03)/.045)):t<.098?500-6*(t-.075)/.023:t<.165?494-520*E((t-.098)/.067):-26*exp(-(t-.165)/.013)*cos((t-.165)*95)
let W=null
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,day=T.light,calm=1-S(L,0,.10)
 const glow=(f)=>{c.save();if(!day)c.globalCompositeOperation='lighter';f();c.restore()}
 const spark=(x,y,a,r0,r1,w,al,hot)=>{const g=c.createLinearGradient(x+cos(a)*r0,y+sin(a)*r0,x+cos(a)*r1,y+sin(a)*r1);g.addColorStop(0,hot[0]);g.addColorStop(1,hot[1]);c.globalAlpha=al;c.strokeStyle=g;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x+cos(a)*r0,y+sin(a)*r0);c.lineTo(x+cos(a)*r1,y+sin(a)*r1);c.stroke()}
 const FIRE=day?['rgba(255,120,20,0)','rgba(240,90,10,1)']:['rgba(255,120,30,0)','rgba(255,226,170,1)'],COLD=day?['rgba(0,150,190,0)','rgba(0,140,180,1)']:['rgba(60,200,255,0)','rgba(225,252,255,1)']
 // ---- where the hand is
 const go=ramp(L,.25,.66),sink=18*S(L,.08,.22),off=(first?low(t):0)+sink-960*go**2.1+(first?0:3.6*sin(live*1.7)*calm),tip=.010*sin(live*1.15)*calm+.05*hit(t,.075,.02,90)*(t<.12?1:0)
 const jet=(k,len,wide,a)=>{if(a<=.01)return;const f=fract(now*2.6)*6,i=floor(f),q=f-i,[sx,sy,sw,sh,,,w]=table['jet'+i],o=table['jet'+(i+1)%6];c.save();if(!day)c.globalCompositeOperation='lighter';c.translate(400,484);for(const [s,b] of [[table['jet'+i],1-q],[o,q]]){c.globalAlpha=a*b;c.drawImage(img,s[0],s[1],s[2],s[3],-65*wide+s[4]*wide,s[5]*len,s[6]*wide,s[7]*len)}c.restore()}
 const hand=()=>{
  c.save();c.translate(WRIST[0],WRIST[1]+off);c.rotate(tip);c.translate(-WRIST[0],-WRIST[1])
  // the jet: long while it flies, a pilot flame while it hovers
  {const fly=first?1-S(t,.150,.215):S(L,.14,.30),idle=.62+.10*sin(now*7.1)+.06*sin(now*11.3);jet(0,lerp(.36*idle/.62,1.55,fly),lerp(.62,1.25,fly),lerp(.62,1,fly)*(1-S(L,.86,.95)))}
  // ---- ears: closed in the fist, then up one after the other; now and then they beckon
  const m=since(now,rest+1.25,3.5),call=m<0?0:.36*bump(m,0,.17)+.37*bump(m,.18,.36)
  for(const k of ['L','R']){
   const s=k=='L'?-1:1,a=k=='L'?.222:.250,open=ramp(t,a,a+.046),v=first?1-out(open):L>0?S(L,k=='L'?.05:0,k=='L'?.19:.14):0,q=clamp(v+(k=='R'?call:m<0?0:.15*bump(m,.03,.21))*calm)
   if(q>.94)continue;let i=0;for(let j=1;j<8;j++)if(abs(CURL[j]-q)<abs(CURL[i]-q))i=j
   const o=ROOT[k],r=s*(.16*hit(t,a+.030,.018,120)+.026*(sin(live*1.35+(s>0?.9:0))-sin(s>0?.9:0))*calm);put(c,spr,'f'+k+i,{o,r})
   if(!i){const e=S(t,a+.03,a+.08)*(1-S(L,0,.05));if(e>0){c.save();c.translate(o[0],o[1]);c.rotate(r);c.translate(-o[0],-o[1]);const [,,,,x,y,w,h]=table['gl'+k];for(let j=0;j<3;j++){const z=[.655,.33,0][j],hh=[.36,.33,.33][j],b=.18+.82*max(0,sin(now*3.1-j*.95))**2;c.save();c.beginPath();c.rect(x-2,y+z*h-2,w+4,hh*h+2);c.clip();if(!day)c.globalCompositeOperation='lighter';spr('gl'+k,e*b*(day?.7:.62));c.restore()}c.restore()}}}
  spr('hand')
  // ---- the eyes: four cuts, and what burns behind the plate
  for(const [k,a,d] of [['xl0',.312,1],['xl1',.329,-1],['xr0',.352,1],['xr1',.369,-1]]){const q=ramp(t,a,a+.016);if(q<=0)continue;const [x,y]=mid(k),g=d>0?-52*PI/180:47*PI/180;c.save();c.translate(x,y);c.rotate(g);c.beginPath();c.rect(lerp(40,-40,q),-30,80,60);c.clip();c.rotate(-g);c.translate(-x,-y);spr(k);c.restore()
   const f=1-ramp(t,a+.008,a+.060);if(f>0)glow(()=>{c.translate(x,y);c.rotate(g);const l=190*out(q),w=(1.2+5*f)*f,G=lin(c,-l,0,l,0,[0,'rgba(60,200,255,0)'],[.5,day?'rgba(0,120,170,1)':'rgba(230,252,255,1)'],[1,'rgba(60,200,255,0)']);c.fillStyle=G;c.globalAlpha=f;c.beginPath();c.moveTo(l,0);c.quadraticCurveTo(0,-w,-l,0);c.quadraticCurveTo(0,w,l,0);c.fill()})}
  {const e=S(t,.375,.43),b=(.62+.20*sin(now*2.3)+.10*sin(now*5.1))*e;if(e>0)glow(()=>{spr('glE',b);for(const k of ['xl0','xr0']){const [x,y]=mid(k);c.globalAlpha=1;c.fillStyle=rad(c,x,y,46,[0,`rgba(40,210,255,${.34*b})`],[1,'rgba(40,210,255,0)']);c.fillRect(x-46,y-46,92,92)}})}
  // ---- the strap
  {const q=back(ramp(t,.385,.438),2.1);if(q>0)put(c,spr,'bow',{o:[400,452],s:[q,lerp(.55,1,q)],r:(1-min(1,q))*.5+.022*sin(live*1.7+.6)*calm-.022*sin(.6)*calm})}
  c.restore()}
 hand()
 // ---- a spark climbs between the two fingers, as between two rods
 {const m=since(now,rest+.38,2.15),p=m<0||m>.60?-1:m/.60;if(p>=0&&L<=.02&&!first){const a=S(p,0,.10)*(1-S(p,.84,1))*(1-S(L,0,.02)),h=lerp(.06,.80,p**.9),A=[lerp(379,331,h),lerp(212,66,h)+off],B=h<.45?[lerp(424,446,h/.45),lerp(212,150,h/.45)+off]:[lerp(446,494,(h-.45)/.55),lerp(150,80,(h-.45)/.55)+off],n=16,P=[]
   for(let i=0;i<=n;i++){const s=i/n,e=sin(PI*s),w=(sin(s*9+now*21)+.7*sin(s*17-now*33+2)+.5*sin(s*29+now*47))*4.6*e;P.push([lerp(A[0],B[0],s)+w*.25,lerp(A[1],B[1],s)-e*(12+34*h)+w])}
   glow(()=>{c.lineCap=c.lineJoin='round';for(const [w,al,k] of [[15,.13,day?'#00a7d8':'#2fc4ff'],[6,.42,day?'#0097c8':'#58d6ff'],[2.1,1,day?'#006f9c':'#f2feff']]){c.globalAlpha=al*a;c.strokeStyle=k;c.lineWidth=w;c.beginPath();P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()}for(const q of [A,B]){c.globalAlpha=a;c.fillStyle=rad(c,...q,17,[0,day?'rgba(0,150,200,.8)':'rgba(220,250,255,.95)'],[.3,'rgba(60,200,255,.5)'],[1,'rgba(60,200,255,0)']);c.fillRect(q[0]-17,q[1]-17,34,34)}})}}
 // ---- the name: nine blades
 const gone=i=>ramp(L,.29+.012*i,.95)
 BLADES.forEach((b,i)=>{const q=ramp(t,b.a,b.a+.040),o=b.c;if(q<=0)return
  if(L>0){const g=gone(i);if(g>=1)return;if(g<=0)return spr(b.k);const vx=(o[0]-400)*1.5+(rnd(i,3)-.5)*160,vy=-150-190*rnd(i,4),r=(rnd(i,5)-.5)*9*g*(1.3-.3*g),a=1-S(g,.62,.98),d=out(g);put(c,spr,b.k+'_x',{o,x:vx*d,y:vy*d+760*g*g,r,s:[1-.35*g,1-.35*g],a});return}
  if(q<1){const d=(1-out(q))*430;for(let j=3;j>=0;j--)put(c,spr,b.k+'_x',{o,x:b.x*(d+j*(1-q)*52),y:b.y*(d+j*(1-q)*52),a:(j?.16:1)*min(1,q*5)});return}
  const k=5.5*hit(t,b.a+.040,.014,150);put(c,spr,b.k,{o,x:b.x*k,y:b.y*k})})
 // light of a fire sweeps over the steel
 {const m=since(now,rest+.70,2.9),p=m<0||m>.86||L>.25?-1:m/.86,f=t<.72?ramp(t,.55,.68):-1,w=p>=0?p:f>0&&f<1?f:-1;if(w>=0){W=W||document.createElement('canvas');const X=40,Y=430,WW=720,H=290;if(W.width!==round(WW*u)){W.width=round(WW*u);W.height=round(H*u)}const g=W.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W.width,W.height);g.setTransform(u,0,0,u,-X*u,-Y*u);const s2=sprites(g,img,table);for(const b of BLADES)s2(b.k+'_f');g.globalCompositeOperation='destination-in';const x=lerp(930,-130,w),G=g.createLinearGradient(x-190,560,x+190,640);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(.42,'rgba(0,0,0,.95)');G.addColorStop(.58,'rgba(0,0,0,.95)');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(X,Y,WW,H);c.globalAlpha=1-S(L,.12,.25);c.drawImage(W,X,Y,WW,H);c.globalAlpha=1}}
 // ---- the shop's sign swings in on one screw, then the tubes light up
 {const q=ramp(t,.520,.60),h=[243,708];if(q>0&&L<.93){const fall=ramp(L,.34,.60),drop=ramp(L,.50,.93),r=first?(q<.55?-1.35*(1-(q/.55)**2):-.13*exp(-(q-.55)/.15)*abs(sin((q-.55)*17))):1.15*fall**2,a=S(t,.520,.535)*(1-S(drop,.6,1));put(c,spr,'signoff',{o:h,r,y:620*drop**2,a})
   const [sx,sy,sw,sh,x,y,w,hh]=table.signon,n=6,x0=262,x1=538;c.save();c.translate(h[0],h[1]+620*drop**2);c.rotate(r);c.translate(-h[0],-h[1])
   for(let i=0;i<n;i++){const b=S(t,.598+.013*i,.622+.013*i)*(1-S(L,.20+.012*(5-i),.25+.012*(5-i)))*(.93+.07*sin(now*3.3-i*.8));if(b<=.004)continue;const p=i?lerp(x0,x1,i/n):x,e=i<n-1?lerp(x0,x1,(i+1)/n):x+w;c.globalAlpha=a*b;c.drawImage(img,sx+(p-x)/w*sw,sy,(e-p)/w*sw,sh,p,y,e-p,hh);if(!day){c.globalCompositeOperation='lighter';const X=(p+e)/2;c.fillStyle=rad(c,lerp(x0,x1,(i+.5)/n),708,44,[0,'rgba(255,40,30,.16)'],[1,'rgba(255,40,30,0)']);c.fillRect(X-60,664,120,88);c.globalCompositeOperation='source-over'}}c.restore()}}
 // ---- sparks: where the fist lands, where a blade bites, and embers from the steel
 glow(()=>{
  const k=ramp(t,.075,.150);if(k>0&&k<1){for(let i=0;i<34;i++){const a=PI*(1+(i+.5+rnd(i,1)-.5)/34)+(rnd(i,2)-.5)*.2,d=out(k)*(120+330*rnd(i,3));spark(400+(rnd(i,4)-.5)*120,728,a,d*.72,d,1+3.4*rnd(i,5)*(1-k),(1-k)**.8,FIRE)}const r=60+400*out(k);c.globalAlpha=(1-k)**2*.9;c.save();c.translate(400,732);c.scale(1,.20);c.fillStyle=rad(c,0,0,r,[0,'rgba(255,200,120,0)'],[.80,'rgba(255,190,110,.05)'],[.93,day?'rgba(230,110,20,.75)':'rgba(255,236,200,.9)'],[1,'rgba(255,160,80,0)']);c.fillRect(-r,-r,2*r,2*r);c.restore()}
  BLADES.forEach((b,i)=>{const q=ramp(t,b.a+.038,b.a+.095);if(q<=0||q>=1)return;for(let j=0;j<6;j++){const a=atan2(b.y,b.x)+(rnd(i*7+j,1)-.5)*2.6,d=out(q)*(30+80*rnd(i*7+j,2));spark(b.c[0]-b.x*20,b.c[1]-b.y*20,a,d*.6,d,2.2*(1-q),1-q,FIRE)}})
  for(let i=0;i<15;i++){const p=fract(now*(.20+.10*rnd(i,1))+rnd(i,2)),e=S(t,.56,.70)*(1-S(L,.5,.8))*sin(PI*min(1,p*1.25))*(p<.8?1:0);if(e<.03)continue;const x=110+580*rnd(i,3)+26*sin(p*6+i*2),y=690-p*(230+150*rnd(i,4)),r=(day?.8:1)*(1.1+1.7*rnd(i,5));c.globalAlpha=e;c.fillStyle=rad(c,x,y,r*3.4,[0,day?'rgba(226,74,0,1)':'rgba(255,226,160,1)'],[.30,day?'rgba(236,92,0,.95)':'rgba(255,150,56,.95)'],[.42,day?'rgba(250,120,20,.25)':'rgba(255,120,30,.40)'],[1,'rgba(255,110,30,0)']);c.fillRect(x-r*3.4,y-r*3.4,r*6.8,r*6.8)}
  if(!first&&L>.2){for(let i=0;i<26;i++){const k=ramp(L,.27+.10*rnd(i,1),.62+.2*rnd(i,2));if(k<=0||k>=1)continue;const a=PI*(rnd(i,3)*1.2-.1),d=out(k)*(140+300*rnd(i,4));spark(400,500,a,d*.8,d,2.6*(1-k),1-k,FIRE)}}})
}
export const shader=`
// What flies off when it goes is not cut by the border: it is gone just before.
vec4 dmcLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);if(t<=.7201)return s;
 vec2 e=min(uv,1.-uv);return s*mix(1.,smoothstep(.004,.075,min(e.x,e.y)),sat((t-.72)/.04));
}
float dmcE(float x){return x*x*(1.9-.9*x);}
// The uppercut: the old logo rides on the fist, its sides hang behind, then it flies out at the top.
vec4 dmcOld(vec2 q){vec2 e=step(vec2(0.),q)*step(q,vec2(800.));return textureLod(prevMap,q/800.,0.)*e.x*e.y;}
vec4 dmcCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 float s=(t-.098)/.067,up=6.*sat((t-.075)/.023),v=0.;
 if(s>0.){up+=520.*(s<.8?dmcE(s):.755+1.64*(s-.8));v=s<.8?520.*(3.8*s-2.7*s*s):853.;}
 float side=pow(abs(q.x-400.)/360.,1.7),hang=26.*sat((t-.075)/.016)+150.*sat(s*1.5)*(1.-.5*sat((s-.55)*2.));
 float a=.20*max(0.,s-.35)*max(0.,s-.35)*1.3,co=cos(a),si=sin(a);
 vec2 r=q-vec2(400.,725.-up);r=vec2(co*r.x+si*r.y,-si*r.x+co*r.y);
 // squeezed for a moment above the knuckles
 float hold=sat((t-.075)/.010)*(1.-sat(s*3.));r.y=r.y<0.?r.y*(1.+.10*hold*exp(r.y/150.)):r.y;
 vec2 w=vec2(400.+r.x,725.+r.y-hang*side*step(.0001,t-.075));
 float b=v*.0135;
 vec4 old=dmcOld(w);
 if(v>30.)old=(old+dmcOld(w+vec2(0.,b*.33))+dmcOld(w+vec2(0.,b*.66))+dmcOld(w+vec2(0.,b))+dmcOld(w-vec2(0.,b*.33)))*.2;
 vec4 next=dmcLayer(liveMap,uv,t);
 return next+old*(1.-next.a);
}`
