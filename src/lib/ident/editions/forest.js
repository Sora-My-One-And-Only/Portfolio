// Animal Crossing: New Horizons, second version. The old logo is planted in a glowing hole; what comes up is a bag of bells, and it is a rabbit.
// Sackcloth (blown up by a cloth solver), cord, carved wood, bark, leaves and soil: Blender, paint/forest_set.py.
import {TAU,lerp,clamp,rad,S,ramp,out,back,since,sprites,put,chip} from '../kit.js'
import {table} from '../tables/forest.js'
export const maps={sheet:new URL('../../../assets/marks/forest.webp',import.meta.url).href}
export const notes={
 idea:'岛上发金光的那个坑：旧标志跳起来，掉进去，被种下了。冒出一棵小苗，苗尖上鼓出一袋铃钱，袋口一松，两角布甩下来就是兔子耳朵。木头字从土里一个个蹦出来，圆木片滚过来排成 STUDIO。停住后有只蓝蝴蝶在字和耳朵之间飞来飞去，停在耳朵上，耳朵会抖一下。离场时每样东西“噗”一声变成树叶，被风吹走。',
 research:'取的是这款游戏里人人都做过的事：在发光的坑里种铃钱、把东西变成叶子收起来、追蝴蝶。粗衬线、黄漆、木纹和削出来的厚度跟着原标题走，字形和布置是自己做的。',
 sources:['https://www.nintendo.com/us/store/products/animal-crossing-new-horizons-switch/']
}
export const overlap=.27
export const legibleAt=.62
export const rest=.78
const {sin,cos,PI,abs,exp,max,min,floor}=Math
const bez=(P,k)=>{const q=1-k;return [0,1].map(i=>P[0][i]*q*q*q+3*P[1][i]*q*q*k+3*P[2][i]*q*k*k+P[3][i]*k*k*k)}
const mid=k=>{const q=table[k];return [q[4]+q[6]/2,q[5]+q[7]/2]},SEAT=[400,424],NECK=[400,164],GROUND=668
const KEYS=['S','O','R','A'],UP=[.335,.375,.415,.455],PUFF={S:.02,O:.09,R:.16,A:.23,bag:.30}
export const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,calm=1-S(L,0,.10)
 const puff=(x,y,k,s=1)=>{if(k<=0||k>=1)return;for(let i=0;i<5;i++){const a=i/5*TAU+.6,d=out(k)*52*s;chip(c,spr,'puff',x+cos(a)*d,y+sin(a)*d*.75,s*(.50+.62*out(k*1.6))*(1-S(k,.38,1)),a+k*1.4)}}
 // ---- the hole with the glow, open while the old logo falls in, then a mound, then nothing
 const open=back(ramp(t,.0,.055),2)*(1-S(t,.205,.225)),hill=back(ramp(t,.205,.25),2.4)*(1-S(t,.50,.56)),E=[400,GROUND]
 if(open>.01){c.save();c.translate(400,GROUND);c.scale(open,open*.42);c.fillStyle=rad(c,0,20,150,[0,'#fff6c4'],[.45,'#ffd44d'],[.8,'#f09a16'],[1,'#8a4a0c']);c.beginPath();c.arc(0,0,150,0,TAU);c.fill();c.restore();put(c,spr,'holeB',{o:E,s:[open,open]})}
 // ---- letters come up out of the ground; when it is over each turns into a leaf
 const wind=(x,y,k,turn,s)=>{const X=lerp(x,690-24*turn,k*k)+36*sin(k*9+turn),Y=y-190*k+60*sin(k*8+turn*2)+130*k*k;chip(c,(q,a)=>spr('one',a),'',X,Y,s*(1-.35*k),turn+k*7+.5*sin(k*20),1-S(k,.55,.86))}
 KEYS.forEach((k,i)=>{const [x,y]=mid(k),B=618,q=back(ramp(t,UP[i],UP[i]+.065),2.6),gone=ramp(L,PUFF[k],PUFF[k]+.05),w=1.6+.2*i,f=i*1.7,rock=.010*(sin(live*w+f)-sin(f))*calm,j=hit(t,UP[i]+.06,.035,70),z=1-gone
  if(q>.01&&z>.02)put(c,spr,k,{o:[x,B],s:[(1+.08*j)*(z<1?1+.2*gone:1)*z,q*(1-.10*j)*z],r:rock+.05*j,y:-26*sin(PI*ramp(t,UP[i],UP[i]+.065))})
  if(gone>0)wind(x,y+10,ramp(L,PUFF[k]+.03,.98),i*1.1,.62)})
 // ---- the second word: slices of a log roll in from the left
 for(let i=0;i<6;i++){const a=.52+.018*(5-i),n='t'+i,[x,y]=mid(n),k=ramp(t,a,a+.13),d=1-(1-k)**2.2,go=ramp(L,.05+.03*(5-i),.62+.03*(5-i)),X=lerp(70-x,0,d)+go*go*(760-x+0),rock=(k>=1?-.10*hit(t,a+.13,.05,50):0)+.03*(sin(live*1.9+i)-sin(i))*calm,al=S(k,0,.10)*(1-S(X+x,640,735))
  if(k>0&&al>0)put(c,spr,n,{x:X,y:-10*abs(sin(d*9))*(1-d),o:[x,y],r:X/38+rock,a:al})}
 if(open>.01)put(c,spr,'holeF',{o:E,s:[open,open]});if(hill>.01)put(c,spr,'mound',{o:[400,690],s:[hill,hill*(1+.12*hit(t,.235,.03,80))]})
 // ---- the young tree carries the bag up, the bag gets heavy, jumps off and sits down on the word
 const grown=out(ramp(t,.225,.36)),sink=S(t,.475,.53),bend=.05*sin(t*44)*(1-S(t,.33,.42))+.16*S(t,.41,.46)*(1-S(t,.47,.485))
 const tipX=400+bend*210,tipY=lerp(690,350,grown)+40*S(t,.41,.465)-60*hit(t,.47,.03,60)
 if(grown>0&&sink<1){c.save();c.beginPath();c.rect(300,250,200,690-250);c.clip();const top=tipY+sink*340;c.translate(400,690);c.transform(1,0,-bend*.6,1,0,0);c.translate(-400,-690);c.drawImage(img,table.stem[0],table.stem[1],table.stem[2],table.stem[3],table.stem[4],top-14,table.stem[6],max(8,table.stem[7]*(700-top)/360));c.restore()
  const lf=back(ramp(t,.26,.33),2)*(1-sink);for(const s of [-1,1])chip(c,spr,'one',400+(tipX-400)*.7+s*34*lf,tipY+sink*340+58,.42*lf,s>0?-.45:PI+.45,1)}
 {const big=back(ramp(t,.335,.43),1.7),off=ramp(t,.47,.565),b=since(now,rest+.5,2.7),twitch=b<0?0:hit(b,2.02,.05,70)+hit(b,1.02,.04,60)*.5,gone=ramp(L,PUFF.bag,PUFF.bag+.05)
  if(big>.01&&gone<1){
   // seat of the bag: at the tip of the tree, then in a leap down to the letters
   const x0=tipX,y0=tipY+150*big,x=off>0?lerp(400+.02*210,SEAT[0],off):x0,y=off>0?lerp(tipY+150,SEAT[1],off)-150*4*off*(1-off)*.55:y0,land=hit(t,.565,.045,62),br=.012*(sin(live*2.2))*calm,s0=lerp(.78,1,S(off,0,1))*big*(1-gone),sx=s0*(1+.10*land-br*.6+.16*gone),sy=s0*(1-.12*land+br+.06*sin(PI*off)),r=off>0&&off<1?-.12*sin(off*PI*2):bend*(off>0?0:1)
   c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);c.translate(-SEAT[0],-SEAT[1])
   const loose=back(ramp(t,.415,.50),2.2),ear=(k,q)=>{const lift=(1-loose)*1.15+.30*sin(PI*off)-.20*land+.035*(sin(live*2.2-.8)-sin(-.8))*calm+(q>0?.16*twitch:0);c.save();c.translate(NECK[0]+q*16,NECK[1]);c.rotate(-q*lift);c.scale(lerp(.35,1,loose),lerp(.5,1,loose));c.translate(-NECK[0]-q*16,-NECK[1]);spr(k,S(t,.40,.42));c.restore()}
   spr('bag0');spr('bag',S(t,.47,.50));ear('earL',-1);ear('earR',1)
   const sew=(k,a)=>{const [ex,ey]=mid(k),e=back(ramp(t,a,a+.04),2.6),w=since(now,rest+.35,1.9),lid=w<0||w>.09?0:sin(PI*w/.09);put(c,spr,k,{o:[ex,ey],s:[e*(1+.06*lid),e*(1-.82*lid*calm)],r:(1-e)*2+.05*sin(live*1.1)*calm})};sew('eyeL',.425);sew('eyeR',.44)
   const tie=back(ramp(t,.455,.505),2.6);put(c,spr,'sprig',{o:[404,168],s:[tie,tie],r:.05*(sin(live*2.2-.4)-sin(-.4))*calm-.12*land});put(c,spr,'cord',{o:NECK,s:[tie,tie]})
   c.restore()
  }
  if(gone>0)wind(400,270,ramp(L,PUFF.bag+.03,.99),.4,1)
  if(L>0){for(const k of KEYS){const [x,y]=mid(k);puff(x,y,ramp(L,PUFF[k]-.01,PUFF[k]+.17),1)}puff(400,270,ramp(L,PUFF.bag-.01,PUFF.bag+.20),1.55)}
  puff(400,GROUND-6,ramp(t,.196,.285),1.15);puff(400,GROUND+4,ramp(t,.505,.58),.95)
  // ---- the butterfly: rests on the A, flies to the ear, back again
  const A=[694,516],EAR=[602,214],f=now*34,[P,flap,sit]=(()=>{
   if(first)return t<.66?[null]:[bez([[700,250],[640,150],[640,330],A],S(t,.66,.775)),1,0]
   if(b<0||b<.62)return [A,0,1]
   if(b<1.02)return [bez([A,[730,330],[560,120],EAR],S(b,.62,1.02)),1,0]
   if(b<2.02)return [[EAR[0]+4*(sin(live*2.2-.8)+.717)*0,EAR[1]],0,1]
   if(b<2.5)return [bez([EAR,[660,90],[730,330],A],S(b,2.02,2.5)),1,0]
   return [A,0,1]})()
  if(P&&L<.62){const q=ramp(L,.02,.6),e=q*q*.4+q*.6,[x,y]=L>0?bez([P,[P[0]-60,max(120,P[1]-190)],[P[0]+40,max(140,P[1]-150)],[680,150]],e):P,fl=flap||L>0?.18+.82*abs(cos(f)):.30+.70*(.5+.5*cos((b<0?live:b)*5))**1.5,a=(first?S(t,.66,.68):1)*(1-S(q,.8,1)),j=flap||L>0?5*sin(f*.5):0
   c.save();c.translate(x,y-14+j);c.rotate(sit&&L<=0?(P[1]>400?.42:.16):.35*sin(f*.21));c.scale(.92,.92);for(const s of [-1,1]){c.save();c.scale(s*fl,1);spr('wing',a);c.restore()}spr('fly',a);c.restore()}
 }
}
export const shader=`
vec4 forestLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 // light that comes through leaves moves over everything
 float w=noise(q*.011+vec2(now*.55,now*.18)),z=noise(q*.024-vec2(now*.35,now*.4)),d=smoothstep(.40,.66,.62*w+.38*z);
 a.rgb*=mix(1.,mix(.86,1.09,d),smoothstep(.70,.82,t));
 return vec4(min(a.rgb,vec3(a.a)),a.a);
}
// The old logo hops, shrinks and drops into the hole; behind the front rim nothing more is seen of it.
vec4 forestCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 float j=sat((t-.045)/.155),down=j*j,s=mix(1.,.20,smoothstep(0.,.82,j)),sq=.07*smoothstep(0.,.026,t)*(1.-smoothstep(.026,.052,t))-.16*sin(j*3.14159);
 vec2 C=vec2(400.,mix(400.,706.,down*(1.25-.25*down))-250.*j*(1.-j));
 float r=.34*sin(j*3.14159)*j,c=cos(r),z=sin(r);
 vec2 o=mat2(c,-z,z,c)*(q-C)/s;o.x/=1.+sq;o.y=mix((o.y-340.)/(1.-sq)+340.,o.y/(1.-sq),smoothstep(0.,.3,j));
 vec4 old=textureLod(prevMap,(o+400.)/800.,max(0.,log2(1./s)))*step(abs(o.x),400.)*step(abs(o.y),400.);
 // the mouth of the hole: inside it one sees it go down, below the front rim it is gone
 float x=(q.x-400.)/138.,rim=672.+34.*sqrt(max(0.,1.-x*x)),in_=mix(1.,1.-smoothstep(rim-3.,rim+3.,q.y),smoothstep(.35,.60,j));
 old*=in_*(1.-smoothstep(.93,1.,j));
 // the glow of the hole shines up on it
 vec4 next=forestLayer(liveMap,uv,t);
 float ray=smoothstep(.03,.09,t)*(1.-smoothstep(.17,.24,t)),h=(690.-q.y)/330.,w=1.-smoothstep(.55,1.05,abs(q.x-400.)/(118.+70.*max(h,0.))),g=ray*w*smoothstep(0.,.08,h)*(1.-smoothstep(.15,1.,h))*(.55+.45*noise(vec2(q.x*.03,t*22.)));
 old.rgb+=old.a*vec3(1.,.72,.18)*g*.35;old.rgb=min(old.rgb,vec3(old.a));
 vec4 beam=vec4(vec3(1.,.80,.30),1.)*g*.55;
 // it stands in front of the back rim all the way down
 vec4 r_=vec4(old.rgb+next.rgb*(1.-old.a),old.a+next.a*(1.-old.a));
 return r_+beam*(1.-r_.a);
}`
