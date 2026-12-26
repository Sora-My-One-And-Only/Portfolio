// Ori, second version: a gap in the thicket. Brambles close over the old logo and its light goes out; then they draw back, and what is left open has two ears, with the glowing forest behind it.
// Bark, leaves, four depths of trees: Blender, paint/ori_set.py; air, mist and the letters of light: paint/ori_pack.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put,wave,through,brush} from '../kit.js'
import {table} from '../tables/ori.js'
import {ways,gap,vines,rim} from '../tables/ori-ways.js'
export const maps={sheet:new URL('../../../assets/marks/ori.webp',import.meta.url).href}
export const notes={
 idea:'带刺的荆棘从四周爬过来，盖住旧标志，它的光一点点熄掉，这是「失明的森林」。黑暗后面透出光，荆棘退开，留下一个兔子形的缺口：里面是起雾的发光森林，远近好几层。小奥日跳进来坐在树根上，光球从窗里飞出去，用光把 SORA 写在水面上。停住后镜头轻轻左右移，垂柳在晃，奥日来回跳，光球绕着兔耳飞，叶子落到水里起涟漪。离场时所有的光收成一滴，落进水里，整个画面随波纹化开。',
 research:'原作最忘不了的是逆光、雾和一层层的远近，还有那个很小很亮的白色身影。第一版把字母 o 画成兔子，这一版改成「窗」：形状来自真树枝，光来自窗里。字保留毛笔的开叉。',
 sources:['https://store.steampowered.com/app/1057090/Ori_and_the_Will_of_the_Wisps/','https://www.orithegame.com/']
}
export const overlap=.225
export const legibleAt=.60
export const rest=.72
const {sin,cos,PI,abs,exp,max,min,floor,round,hypot,atan2}=Math
const LUX=[418,352],SINK=[400,376],WATER=628,WX=240,WY=62,WW=362,WH=386
const line=P=>{if(P.reduce((s,q,i)=>{const n=P[(i+1)%P.length];return s+q[0]*n[1]-n[0]*q[1]},0)<0)P=[...P].reverse();const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p},GAP=gap.map(line)
// ---- wood that grows: a mask along its middle line, pointed at the end; q goes from 0 to FULL
const way=P=>P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0],p[1],(b[0]-a[0])/l,(b[1]-a[1])/l]})
const VINE=vines.map(way),RIM=[way([...rim.slice(-4,-1),...rim.slice(0,34)]),way([...rim.slice(1,4).reverse(),...[...rim].reverse().slice(0,32)])]
const FULL=1.24
function grown(P,q,wide,p=new Path2D()){
 const n=P.length-1,L=[],R=[],e=min(1,q)*n,j=min(n-1,floor(e)),f=e-j,tip=[lerp(P[j][0],P[j+1][0],f),lerp(P[j][1],P[j+1][1],f)]
 for(let i=0;i<=n&&i/n<q;i++){const [x,y,a,b]=P[i],w=wide*min(1,(q-i/n)/.24)**1.9;L.push([x+b*w,y-a*w]);R.push([x-b*w,y+a*w])}
 if(!L.length)return p;p.moveTo(...L[0]);for(const a of L)p.lineTo(...a);if(q<1)p.lineTo(...tip);for(const a of R.reverse())p.lineTo(...a);p.closePath();return p
}
// where each bramble comes from: all round the picture, pointing at its middle
const THICKET=Array.from({length:30},(_,i)=>{const a=TAU*(i*.381966+.03*rnd(i,1)),r=448/max(abs(cos(a)),abs(sin(a))),far=r/448;return {k:i%5,x:400+cos(a)*r,y:400+sin(a)*r,r:a+PI+(rnd(i,2)-.5)*1.0,s:far*(.80+.34*rnd(i,3)),f:rnd(i,4)>.5?1:-1,a:.012+.062*rnd(i,5),d:.105+.045*rnd(i,6),z:.200+.050*rnd(i,7)}})
// ---- the strokes of the name, one after the other, each as long as it needs
const WRITE=(()=>{const L=[];for(const k of 'SORA')for(const P of ways[k])L.push({k,P,l:P.reduce((s,p,i)=>i?s+hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0)});const all=L.reduce((s,q)=>s+q.l+46,0);let t=.392;for(const q of L){q.a=t;q.b=t+q.l/all*.196;t=q.b+46/all*.196}return L})()
const END=Object.fromEntries([...'SORA'].map(k=>[k,WRITE.filter(q=>q.k===k).at(-1).b])),on=(P,f)=>{const e=clamp(f)*(P.length-1),i=min(P.length-2,floor(e));return [lerp(P[i][0],P[i+1][0],e-i),lerp(P[i][1],P[i+1][1],e-i)]}
// the small light: out of the window, along every stroke, then round and round the rabbit
const orbit=l=>[400+232*sin(l*1.02+1.15)+26*sin(l*2.3),268+128*sin(l*1.53+.4)-40*cos(l*1.02+1.15)]
const HOME=[356,352]
function light(τ){
 if(τ<WRITE[0].a){const q=S(τ,.352,WRITE[0].a),a=on(WRITE[0].P,0);return [lerp(HOME[0],a[0],q)-60*sin(PI*q),lerp(HOME[1],a[1],q)-30*sin(PI*q)]}
 for(let i=0;i<WRITE.length;i++){const q=WRITE[i],n=WRITE[i+1];if(τ<=q.b)return on(q.P,ramp(τ,q.a,q.b));if(n&&τ<n.a){const f=S(τ,q.b,n.a),a=on(q.P,1),b=on(n.P,0);return [lerp(a[0],b[0],f),lerp(a[1],b[1],f)-14*sin(PI*f)]}}
 const a=on(WRITE.at(-1).P,1),b=orbit(τ-rest),q=S(τ,WRITE.at(-1).b,.735);return [lerp(a[0],b[0],q)+46*sin(PI*q),lerp(a[1],b[1],q)]
}
const front=l=>cos(l*1.02+1.15)>0
const STUDIO=[268,305,350,396,441,470,514]
let W=null
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,day=T.light,suf=day?'_d':'',τ=first?t:rest+live
 const glow=(x,f)=>{x.save();x.globalCompositeOperation='lighter';f();x.restore()},add=f=>{c.save();if(!day)c.globalCompositeOperation='lighter';f();c.restore()}
 const orb=(x,p,r,a,k)=>{x.globalAlpha=a;x.fillStyle=rad(x,p[0],p[1],r,...k);x.fillRect(p[0]-r,p[1]-r,2*r,2*r)}
 const PALE=[[0,'rgba(255,255,255,1)'],[.16,'rgba(236,244,255,.95)'],[.30,'rgba(150,196,255,.40)'],[.60,'rgba(110,130,255,.12)'],[1,'rgba(100,110,255,0)']],DEEP=[[0,'rgba(255,255,255,1)'],[.16,'rgba(190,206,255,1)'],[.27,'rgba(110,104,240,.62)'],[.55,'rgba(120,96,240,.17)'],[1,'rgba(120,96,240,0)']],LAMP=day?DEEP:PALE
 // ---- what shines through before anything opens
 {const e=S(t,.145,.235)*(1-S(t,.285,.375));if(e>0)add(()=>{const r=330+60*sin(t*20);orb(c,[400,330],r,e*(day?.80:.75),[[0,'rgba(255,240,214,1)'],[.18,'rgba(255,196,170,.86)'],[.40,'rgba(222,130,214,.52)'],[.68,'rgba(98,87,216,.22)'],[1,'rgba(60,60,180,0)']])})}
 // ---- the forest behind the gap
 const open=(first?out(ramp(t,.255,.40)):1-S(L,.05,.30)),wide=560*open
 if(!day)spr('halo',(.80+.10*sin(now*1.3))*min(1,open*1.2))
 if(open>.002){
  const w=round(WW*u),h=round(WH*u);W=W||document.createElement('canvas');if(W.width!==w){W.width=w;W.height=h}
  const g=W.getContext('2d'),s=sprites(g,img,table),px=sin(now*1.06),py=sin(now*.71+1),pan=(k,f)=>{g.save();g.translate(px*k,py*k*.25);f();g.restore()}
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(u,0,0,u,-WX*u,-WY*u)
  s('air');glow(g,()=>orb(g,LUX,130,.12+.06*sin(now*1.7),[[0,'rgba(255,220,160,1)'],[.35,'rgba(255,160,130,.4)'],[1,'rgba(255,160,160,0)']]))
  pan(3.5,()=>s('far'));pan(8,()=>s('mid'))
  // rays that wander, and grains of light drifting up
  glow(g,()=>{for(let i=0;i<4;i++){const a=-.62+.40*i+.10*sin(now*.7+i*2),b=.10*(.55+.45*sin(now*1.1+i*1.9));g.save();g.translate(...LUX);g.rotate(a);const G=g.createLinearGradient(0,0,0,-250);G.addColorStop(0,`rgba(255,214,190,${b})`);G.addColorStop(1,'rgba(255,170,220,0)');g.globalAlpha=1;g.fillStyle=G;g.beginPath();g.moveTo(-3,0);g.lineTo(-24-6*i%9,-260);g.lineTo(20+5*i%11,-260);g.lineTo(3,0);g.fill();g.restore()}
   for(let i=0;i<26;i++){const d=.4+.6*rnd(i,1),p=fract(now*(.10+.09*rnd(i,2))+rnd(i,3)),a=sin(PI*p)**.7*(.45+.55*sin(now*4*rnd(i,4)+i*3)**2),x=262+320*rnd(i,5)+16*sin(p*7+i)+px*12*d,y=420-p*300*(.5+.5*rnd(i,6));orb(g,[x,y],2.0+5.2*d*d,a,i%3?[[0,'rgba(255,244,220,1)'],[.25,'rgba(255,190,170,.7)'],[1,'rgba(255,140,190,0)']]:[[0,'rgba(240,252,255,1)'],[.25,'rgba(150,210,255,.7)'],[1,'rgba(120,150,255,0)']])}})
  pan(10,()=>wave(g,img,table,'threads',u,x=>2.6*sin(now*1.9+x*.031)+1.5*sin(now*3.1+x*.09)))
  // ---- Ori: a leap in, then to and fro between two places on the root
  pan(15,()=>s('near',1))
  {const A=[348,399],B=[474,397],go=.36,every=2.3,n=live-.75,k=n<0?-1:floor(n/every),f=n<0?1:(n-k*every)/go,at=k<0?A:k%2?A:B,from=k<0?A:k%2?B:A;let x,y,dir,leap=false,r=0,sq=0
   if(first){const q=ramp(t,.330,.420);if(q<1){x=lerp(236,A[0],q);y=lerp(392,A[1],q)-92*sin(PI*q*.98)*(1-.12*q);r=lerp(-.62,.62,q);leap=q>.0}else{x=A[0];y=A[1];sq=exp(-(t-.420)/.018)*cos((t-.42)*120)}dir=1}
   else if(f<1){const q=f;x=lerp(from[0],at[0],q);y=lerp(from[1],at[1],q)-46*sin(PI*q);dir=at===B?1:-1;leap=true;r=lerp(-.5,.5,q)}
   else{x=at[0];y=at[1];const m=k<0?live+.6:n-k*every-go,rem=k<0?.75-live:every-go-m;dir=k<0?1:(at===B?1:-1);if(m>.62||k<0)dir=at===A?1:-1;sq=k<0?0:exp(-m/.045)*cos(m*46);if(rem<.10)sq+=.9*sin(PI*ramp(rem,.10,0)*.9)}
   const gone=S(L,.02,.16),a=(first?S(t,.330,.338):1)*(1-gone),bre=.018*sin(now*4.2)
   x+=px*15;y+=py*3.75;if(a>0){glow(g,()=>orb(g,[x,y-22],54,.34*a,[[0,'rgba(220,235,255,.9)'],[.35,'rgba(160,190,255,.45)'],[1,'rgba(140,160,255,0)']]));g.save();g.translate(x,y+(leap?-14:0));g.rotate(r*dir);g.scale(.44*dir*(1+.16*sq+bre*-.5),.44*(1-.20*sq+bre));g.translate(leap?0:-24,leap?-34:0);s(leap?'leap':'sit',a);g.restore()}}
  // ---- the eyes: two stars
  for(const [i,x] of [[0,352],[1,448]]){const q=back(ramp(t,.405+.022*i,.452+.022*i),2.4),b=since(now,rest+.95,3.1),n=since(now,rest+2.2,3.1),shut=m=>m<0||m>.17?0:sin(PI*m/.17)**.6,z=max(shut(b),i?0:shut(n)),k=q*(1-S(L,0,.11));if(k<=0)continue;const f=t<.72?exp(-max(0,t-.43-.022*i)/.03)*(t>.43+.022*i?1:0):0
   glow(g,()=>orb(g,[x,322],44,.38*k*(1+f),[[0,'rgba(230,242,255,.9)'],[.35,'rgba(130,170,255,.35)'],[1,'rgba(110,120,255,0)']]))
   put(g,s,'star',{o:[0,0],x,y:322,r:.05*sin(now*1.3+i*2),s:[k*(1+.05*sin(now*2.9+i)+.5*f),k*(1+.05*sin(now*2.9+i)+.5*f)*(1-.86*z)],a:1})}
  s('shade')
  // the way it opens, and closes: a circle of light
  if(open<.999){g.globalCompositeOperation='destination-in';const o=first?LUX:SINK;g.globalAlpha=1;g.fillStyle=rad(g,...o,max(1,wide),[0,'rgba(0,0,0,1)'],[.62,'rgba(0,0,0,.96)'],[1,'rgba(0,0,0,0)']);g.fillRect(WX,WY,WW,WH);g.globalCompositeOperation='source-over'}
  c.save();const p=new Path2D();for(const q of GAP)p.addPath(q);c.clip(p);c.drawImage(W,0,0,w,h,WX,WY,w/u,h/u);c.restore()
 }
 // ---- the small light while it is behind the wood
 const lamp=()=>{const a=S(τ,.352,.372)*(1-S(L,.12,.20));if(a<=0)return;const at=s=>{const p=light(s),q=S(L,0,.17);return [lerp(p[0],SINK[0],q),lerp(p[1],SINK[1],q)]}
  add(()=>{for(let i=14;i>0;i--){const p=at(τ-i*(first?.0042:.017)),f=1-i/15;orb(c,p,2+9*f,.50*f*a,LAMP)}const p=at(τ);orb(c,p,34+4*sin(now*9),a,LAMP)})
  if(day){const p=at(τ);c.save();c.globalAlpha=a;c.fillStyle='#fff';c.beginPath();c.arc(...p,4.6,0,TAU);c.fill();c.restore()}}
 const behind=!first&&!front(live)&&L<.02;if(behind)lamp()
 // ---- the ring of branches grows round the gap from the chin up
 {const q=FULL*S(t,.185,.345);if(q>0){const sway=.010*sin(live*1.45)*(1-S(L,0,.2));c.save();c.translate(400,470);c.rotate(sway);c.translate(-400,-470);if(q<FULL){const p=new Path2D();for(const P of RIM)grown(P,q,66,p);c.clip(p)}spr('frame',S(t,.200,.232));c.restore()}}
 {const q=back(ramp(t,.335,.405),1.9);if(q>0){const b=.03*sin(live*1.7);put(c,spr,'bow',{o:[401,450],s:[q*(1+b*.25),lerp(.25,1,q)*(1-b)],a:min(1,q*3)});add(()=>orb(c,[401,450],40,(.28+.12*sin(now*2.1))*min(1,q)*(1-S(L,.1,.3)),[[0,'rgba(255,190,110,.9)'],[.4,'rgba(255,130,50,.35)'],[1,'rgba(255,110,40,0)']]))}}
 // ---- the water: what the window and the name leave on it
 const wet=S(t,.40,.52)*(1-S(L,.10,.34)),drop=.235+.215,hitL=.445
 const rings=(x,y,m,k,wideR)=>{if(m<=0||m>=1)return;add(()=>{for(let j=0;j<3;j++){const q=m*1.25-j*.13;if(q<=0||q>=1)continue;const r=wideR*out(q);c.globalAlpha=k*(1-q)**1.4*(1-.25*j);c.strokeStyle=day?'#7d63e0':'#cfdcff';c.lineWidth=2.4*(1-q)+.5;c.beginPath();c.ellipse(x,y,r,r*.17,0,0,TAU);c.stroke()}})}
 if(wet>0)add(()=>{for(let i=0;i<8;i++){const d=(i+.5)/8,x=400+(rnd(i,3)-.5)*70+sin(now*1.7+i*1.9)*14,r=46+34*rnd(i,5)+10*sin(now*2.3+i);c.save();c.translate(x,633+58*d);c.scale(1,.085+.03*rnd(i,6));orb(c,[0,0],r,wet*(day?.16:.30)*(1-d)*(.6+.4*sin(now*2.9+i*2.4)),[[0,i<5?'rgba(255,186,170,1)':'rgba(200,150,255,1)'],[.5,i<5?'rgba(236,130,190,.4)':'rgba(150,110,240,.4)'],[1,'rgba(160,90,220,0)']]);c.restore()}})
 // reflections: rows of the mirrored name, each pushed aside by the waves
 const mirror=(x0,x1,a)=>{const [sx,sy,sw,sh,x,y,w,h]=table['rf'+suf];if(a<=.004)return;c.save();c.globalAlpha=a;const n=30;for(let j=0;j<n;j++){const Y=y+h*j/n,k=.35+j/n,d=k*(1.9*sin(j*.62-now*5.2)+1.3*sin(j*.27+now*3.1)),a0=max(x,x0),a1=min(x+w,x1);c.drawImage(img,sx+(a0-x)/w*sw,sy+sh*j/n,(a1-a0)/w*sw,sh/n,a0+d,Y,a1-a0,h/n)}c.restore()}
 const soft_=1-S(L,.04,.30)
 if(!first)mirror(0,800,1);else for(const [k,x0,x1] of [['S',90,215],['O',215,366],['R',366,512],['A',512,680]])mirror(x0,x1,S(t,END[k]-.02,END[k]+.05))
 // ---- the name, written with light
 const breathe=i=>.78+.22*sin(now*1.9-i*.9)
 ;[...'SORA'].forEach((k,i)=>{const mine=WRITE.filter(q=>q.k===k),a=mine[0].a,b=END[k];if(t<=a)return
  if(!day){const e=S(t,b-.012,b+.035);glow(c,()=>spr('g'+k,e*breathe(i)*(1+.5*exp(-max(0,t-b)/.03)*(t>b?1:0))*lerp(.35,1,soft_)))}
  if(t>=b+.012)return spr(k+suf)
  through(c,x=>{x.fillStyle='#000';for(const q of mine){const f=ramp(t,q.a,q.b);if(f<=0)continue;const n=q.P.length-1,e=f*n,Q=q.P.filter((_,j)=>j<e).map(p=>[p[0],p[1],p[2]*2.4]);const h=on(q.P,f),j=min(n,floor(e)+1);Q.push([...h,q.P[j][2]*2.4]);if(f>=1){const p=q.P[n],o=q.P[n-1],l=hypot(p[0]-o[0],p[1]-o[1]);Q.push([p[0]+(p[0]-o[0])/l*14,p[1]+(p[1]-o[1])/l*14,p[2]*2.6])}if(Q.length>1)x.fill(brush(Q,{n:4,round:true}))}},x=>sprites(x,img,table)(k+suf))
 })
 // light runs through the letters, the way it does on something that stands in water
 {const e=S(t,.60,.74)*(1-S(L,.06,.28));if(e>0)through(c,x=>{const s=sprites(x,img,table);for(const k of 'SORA')s(k+suf)},x=>{const G=x.createLinearGradient(70,620,730,500);for(let j=0;j<=24;j++){const X=j/24,b=(v,o,w)=>exp(-(((fract(now*v+o)*1.5-.25-X)/w)**2)),p=.95*b(.36,0,.085),q=.80*b(.27,.55,.06),a=min(.78,p+q)*e,m=q/(p+q+1e-4);G.addColorStop(X,day?`rgba(${round(lerp(206,255,m))},${round(lerp(110,150,m))},${round(lerp(255,214,m))},${a.toFixed(3)})`:`rgba(${round(lerp(104,196,m))},${round(lerp(108,116,m))},255,${a.toFixed(3)})`)}x.fillStyle=G;x.fillRect(0,400,800,260)})}
 // sparks off the brush
 if(first&&t>.385)add(()=>{for(let i=0;i<64;i++){const b=.392+.0032*i,m=(t-b)/.085;if(m<=0||m>=1)continue;const p=light(b),a=TAU*rnd(i,1),d=out(m)*(12+34*rnd(i,2));orb(c,[p[0]+cos(a)*d,p[1]+sin(a)*d*.8+40*m*m],5.5*(1-m)+1,(1-m)*.95,LAMP)}})
 // ---- STUDIO comes up out of the water, letter by letter
 {const [sx,sy,sw,sh,x,y,w,h]=table['st'+suf],G=table.gst;for(let i=0;i<6;i++){const q=S(t,.588+.013*i,.632+.013*i);if(q<=0)continue;const x0=max(x,STUDIO[i]),x1=min(x+w,STUDIO[i+1]),X=.9*sin(live*2-i*.8)-.9*sin(-i*.8);c.globalAlpha=q;c.drawImage(img,sx+(x0-x)/w*sw,sy,(x1-x0)/w*sw,sh,x0,y+(1-q)*13+X,x1-x0,h);if(!day){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=q*(.75+.25*sin(now*1.9-i*.5));const g0=max(G[4],STUDIO[i]),g1=min(G[4]+G[6],STUDIO[i+1]);c.drawImage(img,G[0]+(g0-G[4])/G[6]*G[2],G[1],(g1-g0)/G[6]*G[2],G[3],g0,G[5]+(1-q)*13+X,g1-g0,G[7]);c.restore()}c.globalAlpha=1}}
 // each letter touches the water as it is finished
 if(first)[['S',168],['O',300],['R',440],['A',592]].forEach(([k,x])=>rings(x,WATER+2,(t-END[k]+.004)/.15,.75,92))
 // ---- a leaf lets go, swings down and lies on the water
 {const m=since(now,rest+.55,3.7),a=(m<0?0:S(m,0,.08))*(1-S(L,0,.10));if(a>0){const n=floor((now-rest-.55)/3.7),side=n%2?-1:1,X0=side>0?624:176,q=ramp(m,0,1.42),y=lerp(side>0?196:232,646,q**1.15),x=X0+side*66*q+side*24*sin(m*5.4)*(1-.5*q),lie=S(q,.93,1),f=max(0,m-1.42),fade=1-S(m,2.0,2.5);if(fade>0){put(c,spr,'leaf',{o:[0,0],x:x+lie*5*sin(f*2.4),y,r:lerp(.9*cos(m*5.4)*side+.5,1.5,lie),s:[lerp(1,.42,lie)*lerp(1,.35+.65*abs(cos(m*3.7)),1-lie),1],a:a*fade})}rings(x,650,f/.95,.8*(1-S(L,0,.1)),64)}}
 if(!behind)lamp()
 // ---- it goes: every light becomes one drop, and the drop falls
 if(L>.08&&L<.60){const q=ramp(L,.215,hitL),y=lerp(SINK[1],WATER+6,q*q),a=S(L,.08,.20)*(1-S(L,hitL-.01,hitL+.03)),v=q*q>0?q:0
  add(()=>{orb(c,[SINK[0],y],lerp(90,44,S(L,.10,.24)),a,LAMP);if(v>0){c.globalAlpha=a;const G=c.createLinearGradient(0,y-150*v,0,y);G.addColorStop(0,'rgba(150,170,255,0)');G.addColorStop(1,day?'rgba(120,100,240,.8)':'rgba(236,244,255,.95)');c.fillStyle=G;c.beginPath();c.moveTo(SINK[0],y-150*v);c.quadraticCurveTo(SINK[0]+6,y-20,SINK[0]+5,y);c.arc(SINK[0],y,5,0,PI);c.quadraticCurveTo(SINK[0]-6,y-20,SINK[0],y-150*v);c.fill()}
   const f=ramp(L,hitL-.005,hitL+.13);if(f>0&&f<1){c.save();c.translate(SINK[0],WATER+6);c.scale(1,.24);orb(c,[0,0],60+230*out(f),(1-f)**1.4,[[0,'rgba(255,255,255,.9)'],[.4,'rgba(180,200,255,.4)'],[1,'rgba(120,130,255,0)']]);c.restore();for(let i=0;i<13;i++){const p=(rnd(i,1)-.5)*2.2,k=f*1.1,X=SINK[0]+p*60*k*(.6+rnd(i,2)),Y=WATER+4-(70+70*rnd(i,3))*k*(1-k)*2.2;orb(c,[X,Y],7*(1-f)+1,1-f,LAMP)}}})}
 // ---- the brambles, before everything
 if(t<.40)for(const v of THICKET){const q=FULL*min(ramp(t,v.a,v.a+v.d)**.8,1-ramp(t,v.z,v.z+.105)**1.5);if(q<=.01)continue;c.save();c.translate(v.x,v.y);c.rotate(v.r+.05*sin(now*7+v.x));c.scale(v.s,v.s*v.f);if(q<FULL)c.clip(grown(VINE[v.k],q,74));spr('vine'+v.k);c.restore()}
}
export const shader=`
// At rest the picture as it is. When the drop has fallen, everything was only seen in water: rings run through it and carry it off.
vec4 oriLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);if(t<=.7201)return s;
 float L=(t-.72)/.28,a=sat((L-.440)/.52);if(a<=0.)return s;
 vec2 q=uv*800.,o=q-vec2(400.,632.);float d=length(o*vec2(.86,1.));vec2 n=o/max(d,1.);
 float front=860.*pow(a,.86),b=d-front,near=exp(-pow(b/95.,2.));
 float w=sin(b*.115)*near*25.*smoothstep(0.,40.,d)*(1.-.4*a);
 vec2 e=min(uv,1.-uv);float in_=smoothstep(.0,.06,min(e.x,e.y));
 vec4 c=textureLod(tex,(q+n*w*in_)/800.,0.);
 float keep=smoothstep(-150.,-18.,b+34.*noise(q/46.)+16.*sin(b*.115));
 float shine=smoothstep(.55,1.,sin(b*.115+1.1))*near*(1.-a);
 c.rgb+=c.a*shine*(light?vec3(.10,.08,.16):vec3(.16,.19,.28));c.rgb=min(c.rgb,vec3(c.a));
 return c*keep;
}
// The old logo loses its light from the outside in, under the shadow of what grows over it.
vec4 oriCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 old=textureLod(prevMap,uv,0.),next=oriLayer(liveMap,uv,t);
 float shadow=max(textureLod(liveMap,uv-vec2(.010,.020),2.5).a,textureLod(liveMap,uv-vec2(.004,.008),1.5).a);
 float d=distance(q,vec2(400.))/470.+.20*noise(uv*6.)+.07*noise(uv*21.),e=mix(1.75,-.75,smoothstep(.08,.98,k));
 float dim=smoothstep(e-.10,e+.42,d),gone=smoothstep(e+.28,e+.72,d);
 vec3 night=light?vec3(.30,.26,.62):vec3(.09,.08,.26);float l=dot(old.rgb,vec3(.3,.6,.1));
 old.rgb*=1.-.62*shadow*step(.001,k);
 old.rgb=mix(old.rgb,night*(.35*old.a+.9*l),dim);old*=1.-gone;
 return next+old*(1.-next.a);
}`
