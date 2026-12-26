// NieR:Automata, second version. Whose data was this? The old logo is deleted line by line, like the save at the end of the game; two lamps go on in the dark, and it is a small machine with ears.
// Rusty plates, 2B's band of cloth, the lunar tear, the white blocks of the copied city: Blender, paint/nier_set.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put,wave} from '../kit.js'
import {table} from '../tables/nier.js'
export const maps={sheet:new URL('../../../assets/marks/nier.webp',import.meta.url).href}
export const notes={
 idea:'旧标志被当成存档，一行一行选中、反白、删掉。黑暗里亮起两盏灯，是一台机械生命体的头：弯铁皮翻上来当耳朵，右边那片被砸折了；2B 的蒙眼布系成领结，结上别一朵月之泪；字用复制城市那种白方块一层层垒起来。停住后镜头一格一格地转，歪头打量人，布条在风里飘，偶尔眼睛变红，又变回来。离场时从右往左碎成方块消失。',
 research:'删除存档、机械生命体的圆头圆灯、蒙眼布、月之泪和复制城市，都是玩过就忘不了的东西。衬线字和右侧崩成方块的感觉跟着原标题走，改成了真正立体的方块。',
 sources:['https://store.steampowered.com/app/524220/NieRAutomata/','https://www.platinumgames.com/games/nier-automata']
}
export const overlap=.285
export const legibleAt=.60
export const rest=.72
const {sin,cos,PI,abs,exp,max,min,floor,round}=Math
const KEYS=['S','O','R','A'],NECK=[400,436],box=k=>table[k].slice(4),mid=k=>{const [x,y,w,h]=box(k);return [x+w/2,y+h/2]},hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)
const EYE=[mid('eyeL'),mid('eyeR')]
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,calm=1-S(L,0,.2),day=T.light
 // ---- moods: it tilts its head at whoever looks; now and then the lamps go red
 const m=since(now,rest+.75,2.7),tilt=m<0?0:.052*back(ramp(m,0,.09),2)+.040*back(ramp(m,.24,.33),2)-.092*back(ramp(m,1.35,1.52),1.6)
 const r=since(now,rest+2.75,8.1),red=r<0?0:S(r,0,.06)*(1-S(r,.62,.86)),up=r<0?0:back(ramp(r,0,.08),2.4)-back(ramp(r,.72,.90),1.4)
 const turn=(k)=>{const v=max(0,live-.3-k*.12)/.70,n=floor(v);return (n+back(min(1,(v-n)/.20),2.2))*PI/4-(live-.3-k*.12<=0?back(0,2.2)*PI/4:0)}
 const dark=1-S(t,.255,.345),there=S(t,.205,.219),clank=3*hit(t,.345,.02,160)+3*hit(t,.385,.02,160)
 // ---- the head: at first only what its own lamps show
 if(there>0){
  c.save();c.translate(NECK[0],NECK[1]+clank-4*abs(sin(live*1.6))*calm);c.rotate(tilt*calm+.013*sin(live*1.6)*calm);c.translate(-NECK[0],-NECK[1])
  const ear=(k,o,s,a)=>{const q=back(ramp(t,a,a+.085),1.9),lag=(m<0?0:.10*hit(m,.03,.09,34)-.09*hit(m,1.38,.10,34))+s*(-.07)*up+.036*(sin(live*2.4+s)-sin(s));put(c,spr,k,{o,r:-s*(1-q)*1.75*-1+lag*calm,s:[1,lerp(.55,1,min(1,q))],a:there*S(t,a,a+.01)})}
  ear('earL',[336,236],-1,.268);ear('earR',[464,236],1,.305)
  spr('head',there);for(const k of ['eyeL','eyeR'])spr(k,there)
  if(dark>0){c.save();c.globalCompositeOperation='source-atop';const e=lerp(-.35,1.05,S(t,.250,.345)),k=clamp(e),j=clamp(e+.32);c.fillStyle=lin(c,210,20,590,480,[k,'rgba(6,7,10,0)'],[max(k,j),'rgba(6,7,10,.97)'],[1,'rgba(6,7,10,.97)']);c.fillRect(150,0,500,500);c.restore()}
  const g=there*(.95+.05*sin(now*2.2));spr('glY',g*(1-red));spr('glR',g*red)
  EYE.forEach((o,i)=>put(c,spr,i?'barR':'barL',{o,r:(i?1:-1)*turn(i)+(i?-1:1)*(1-out(ramp(t,.24,.38)))*2.4,a:there*(1-.92*dark)}))
  c.restore()
 }
 // the lamps before anything else is there: two lids that open
 {const o=back(ramp(t,.155,.20),1.6),a=1-S(t,.225,.25);if(o>0&&a>0)for(const [x,y] of EYE){c.save();c.beginPath();c.ellipse(x,y,30,max(.1,30*o),0,0,TAU);c.clip();spr('glY',a);c.restore()}}
 // ---- the name: white blocks laid row on row (black ones by day); some of them always come loose at the right
 const suf=day?'_d':'',N=13
 for(let i=0;i<9;i++){const p=fract(now*(.20+.05*rnd(i,2))+rnd(i,3)),e=S(t,.60,.70)*(1-S(L,0,.2)),k=i%3,X=[628,601,585,573,612,489,476,640,560][i],Y=[652,598,560,528,622,590,540,664,506][i],s=sin(PI*min(1,p*4)/2)*(1-p)**.7*(1.0+.6*rnd(i,4))*e;if(s>.03){c.save();c.translate(X+p*(46+44*rnd(i,5)),Y-p*(16+34*rnd(i,6)));c.scale(s,s);spr((day?'d':'c')+k);c.restore()}}
 KEYS.forEach((k,i)=>{const [sx,sy,sw,sh,x,y,w,h]=table[k+suf],A=.360+.024*i,end=A+.0085*(N-1)+.05;if(t<=A)return
  if(t>=end){
   // now and then a row of blocks slides out and back
   const b=since(now,rest+.35+.62*i,2.48),n=round((now-rest)/2.48)+i*7,f=b<0||b>.5||L>0?0:back(ramp(b,0,.10),1.6)-back(ramp(b,.36,.46),1.4);if(!f)return spr(k+suf)
   const j=2+floor(rnd(n,3)*8),q=2+floor(rnd(n,4)*2),d=f*(rnd(n,5)>.5?12:-12);for(const [a,e,m] of [[0,j,0],[j,j+q,d],[j+q,N,0]])c.drawImage(img,sx,sy+a/N*sh,sw,sh*(e-a)/N,x+m,y+a/N*h,w,h*(e-a)/N);return}
  for(let j=N-1;j>=0;j--){const q=ramp(t,A+.0085*(N-1-j),A+.0085*(N-1-j)+.05);if(q<=0)continue;const y0=j/N,over=j<N-1?.6/h:0;c.globalAlpha=min(1,q*4);c.drawImage(img,sx,sy+y0*sh,sw,sh*(1/N+over),x,y+y0*h-(1-q)**2*64,w,h*(1/N+over))}
  c.globalAlpha=1})
 // ---- the plate below
 {const q=back(ramp(t,.52,.585),1.6);if(q>0)put(c,spr,'sign',{o:[400,706],s:[q,.4+.6*q],y:(1-q)*14})}
 // ---- the band: tied, then the ends fly out into the wind; the flower opens in the knot
 {const q=back(ramp(t,.415,.48),1.9),far=230*out(ramp(t,.445,.56)),wild=1+2.4*(1-S(t,.45,.66)),w=(x,s)=>{const d=abs(x-400);if(d>far)return null;const e=clamp((d-26)/165);return wild*(14*e*e+3*e)*(sin(now*4.6-d*.030+s)-(first?0:0))+4*e*sin(now*1.7+s*2)}
  if(far>2){wave(c,img,table,'tailL',u,x=>w(x,0));wave(c,img,table,'tailR',u,x=>w(x,1.3))}
  if(q>0)put(c,spr,'bow',{o:[400,446],s:[q,lerp(.4,1,q)],r:.012*sin(live*1.9)*calm})
  const f=back(ramp(t,.50,.585),2.2);if(f>0){const o=[396,444],a=(.10+.05*sin(now*1.7))*S(t,.54,.66);if(!day){c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,...o,70,[0,`rgba(190,214,255,${a*2.2})`],[.4,`rgba(150,190,255,${a*.7})`],[1,'rgba(150,190,255,0)']);c.fillRect(o[0]-70,o[1]-70,140,140);c.restore()}
   put(c,spr,'flower',{o,s:[f,f],r:(1-f)*1.6+.07*(sin(live*1.4))*calm})
   // what the lunar tear lets go: a few grains of light
   c.save();if(!day)c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const p=fract(now*(.24+.08*rnd(i,7))+rnd(i,8)),b=S(t,.56,.68)*(1-S(L,0,.3))*sin(PI*p);if(b<.03)continue;c.globalAlpha=.9*b;c.fillStyle=day?'#8fb0ea':'#d6e5ff';c.beginPath();c.arc(o[0]+(rnd(i,9)-.5)*70+12*sin(p*5+i),o[1]+8-p*(50+50*rnd(i,1)),1+1.5*rnd(i,2),0,TAU);c.fill()}c.restore()}}
}
export const shader=`
// At rest the picture as it is. When it goes, it comes apart in squares, the right side first.
vec4 nierLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);
 if(t<=.7201)return s;
 float k=(t-.72)/.28;vec2 q=uv*800.,c=floor(q/32.);float n=step(.42,hash(c+3.7)),z=mix(32.,16.,n);c=floor(q/z);
 float h=hash(c+n*11.+1.3),a=k*1.02-((1.-(c.x+.5)*z/800.)*.52+h*.30),jump=step(-.075,a)*step(.45,h)*z*(h>.8?2.:1.);
 s=textureLod(tex,(q-vec2(jump,0.))/800.,0.);
 float full=textureLod(tex,((c+.5)*z-vec2(jump,0.))/800.,3.).a;
 s.rgb=mix(s.rgb,s.a-s.rgb,step(-.040,a)*step(h,.62));
 s*=1.-step(0.,a);
 vec2 e=abs(q-(c+.5)*z);float line=step(z*.5-1.7,max(e.x,e.y))*step(0.,a)*(1.-smoothstep(.02,.085,a))*step(.3,full);
 vec3 frame=light?vec3(.27,.255,.22):vec3(.80,.78,.69);
 return max(s,vec4(frame,1.)*line*.8);
}
float nierHas(float x,float y){return textureLod(prevMap,vec2(x,y),6.).a;}
// The old logo is a save file: each line is chosen, shown the other way round, and deleted.
vec4 nierCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float n=25.,r=floor(q.y/n),y=q.y-r*n,a=t-.012-.0062*r,Y=(r+.5)*n/800.;
 vec4 old=textureLod(prevMap,uv,0.),next=nierLayer(liveMap,uv,t);
 float has=max(max(max(nierHas(.09,Y),nierHas(.2,Y)),max(nierHas(.32,Y),nierHas(.44,Y))),max(max(nierHas(.56,Y),nierHas(.68,Y)),max(nierHas(.8,Y),nierHas(.91,Y))));has=smoothstep(.012,.05,has);
 float i_=sat(a/.030),o_=sat((a-.042)/.030);i_=1.-(1.-i_)*(1.-i_);o_*=o_;
 float x0=mix(56.,744.,o_),x1=mix(56.,744.,i_),on=step(0.,a);
 float bar=on*has*step(x0,q.x)*step(q.x,x1)*step(1.2,y)*step(y,n-1.2)*step(o_,.999);
 vec3 paper=light?vec3(.27,.255,.22):vec3(.80,.78,.69),ink=light?vec3(.90,.88,.80):vec3(.21,.20,.17);
 float lum=dot(old.rgb,vec3(.3,.6,.1))/max(old.a,.004);
 vec3 col=mix(paper,mix(ink,paper,.55*(light?lum:1.-lum)),old.a);
 // the little square that shows which line is meant
 float mark=has*step(0.,a)*(1.-step(.062,a))*step(abs(q.x-46.),4.)*step(abs(y-n*.5),4.);
 vec4 left=old*mix(1.,step(x1,q.x),on);
 vec4 o=mix(left,vec4(col,1.),bar);o=mix(o,vec4(paper,1.),mark);
 return o+next*(1.-o.a);
}`
