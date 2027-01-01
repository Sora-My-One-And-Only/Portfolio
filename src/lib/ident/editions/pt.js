// P.T., second version: a double door in the shape of a rabbit's head, at the end of a corridor that leads to itself.
// Modelled in Blender: paint/pt_set.py; carved forms paint/pt_relief.py; paint and wear laid on in coats: paint/pt_coat.py; put together: paint/pt_pack.py.
// The corridor is not a film: its four sides are pictures, and the shader finds for every pixel where the look through the door meets them.
import {TAU,lerp,clamp,ramp,S,sprites} from '../kit.js'
import {table,rim} from '../tables/pt.js'
import {strokes} from '../tables/pt-strokes.js'
export const maps={sheet:new URL('../../../assets/marks/pt.webp',import.meta.url).href}
export const notes={
 idea:'一扇兔子头形状的双开门。两只长耳朵是门洞的两个拱，圆窗里的十字木条就是 ✕ 眼睛，门把手之间系着红绸带。门后是一条走廊，尽头又是同一扇门：绸带被人从门缝里抽走，门自己打开，走过去，还是这扇门。SORA 是在台阶上用宽刷子刷的白漆。',
 research:'P.T. 只有一条 L 形走廊，走到尽头又回到开头，每走一圈就有一点不一样：灯变红、灯灭了、有人在门后。这里取的是“同一条走廊走不完”和“门自己会开”，没有用原作的走廊、画像、人物和标题。墙上的相框里是长耳朵的一家，钟停在 23:59。',
 sources:['https://en.wikipedia.org/wiki/P.T._(video_game)','https://gamedeveloper.com/design/p-t-silent-hills-teaser-game-analysis','https://press-start.gla.ac.uk/press-start/article/view/121','https://www.hardcoregaming101.net/p-t/','https://killscreen.com/pt-turns-corner-horror']
}
export const overlap=.32
export const legibleAt=.56
export const rest=.68
export const fine=true
const {sin,cos,min,max,floor,round,abs,PI}=Math
// ---- what happens when. One lap: somebody goes by behind the door, the ribbon is drawn in through the gap, the door opens, we walk to the end, and there is the door
const LAP=3.95,WALK=1200,AJAR=30/90,WIDE=88/90,HOME=3.24
const walk=k=>k*k*k*(k*(k*6-15)+10)
const lapAt=w=>{
 const n=floor(w/LAP),v=w-n*LAP,kind=n%3,home=v>=HOME,open=home?0:S(v,1.16,2.04)
 return {v,who:v>.24&&v<.88?ramp(v,.24,.88):-1,pull:home?0:ramp(v,.96,1.26),a:lerp(AJAR,WIDE,open),open:open*(1-S(v,2.56,HOME-.02)),cam:home?0:WALK*walk(ramp(v,1.52,HOME)),
  red:kind===1?S(v,.10,.60)*(1-S(v,3.28,3.82)):0,f:kind===2?1-S(v,.14,.26)*(1-S(v,.80,.98)):1}
}
// The arrival is written on a longer clock, in which the cut ends at .36 and everything stands at .66. It is played a little faster, so that the whole name can be read before the lamp goes out.
const beat=t=>t<overlap?t*.36/overlap:lerp(.36,.66,ramp(t,overlap,.565))
const state=(t,now,day=false)=>{
 const q={f:1,cl:1,red:0,a:AJAR,open:0,cam:0,pull:0,who:-1,wide:0,solid:1,eyeL:1,eyeR:1,glow:1,ink:1,sway:.5+.36*sin((now-rest)*TAU/1.36+.6)}
 if(t<rest){                                                       // arrival: down the corridor, into the dark, and the lamp comes on
  // on a light page a dark room would be a grey cloud: there the corridor fades away first, and then the door goes dark
  const d=day?.075:0,b=beat(t)
  q.cam=b<.36?lerp(430,WALK,1-(1-ramp(b,.02,day?.285:.36))**2.2):0
  q.wide=day?1-S(b,.205,.295):1-S(b,.235,.345);q.f=b<.36?1-S(b,.20+d,.32+d*.5):S(b,.375,.50);q.cl=b<.40?1-S(b,.205+d,.325+d*.45):S(b,.43,.60);q.ink=ramp(b,.375,.620)
  return q
 }
 const w=max(0,now-rest),gone=ramp(t,rest,1)
 if(gone<=0){const l=lapAt(w);return Object.assign(q,{red:l.red,a:l.a,open:l.open,cam:l.cam,pull:l.pull,who:l.who,f:l.f})}
 // departure: the lamp goes, the light behind goes, the gap closes; the two eyes shut one after the other
 const was=lapAt(max(0,now-t)),busy=was.v>.62&&was.v<HOME,dark=busy&&gone<.38?1-S(gone,.0,.30):1
 if(busy&&gone<.38){const l=lapAt(w);Object.assign(q,{red:l.red,a:l.a,open:l.open,cam:l.cam,pull:l.pull,who:l.who,f:l.f*dark,cl:dark,glow:dark});return q}
 const l=busy?{red:0,f:0,who:-1}:lapAt(w);q.red=l.red;q.who=l.who
 q.f=l.f*(1-S(gone,.04,.34));q.cl=busy?0:1-S(gone,.14,.44);q.a=busy?0:AJAR*(1-S(gone,.10,.42));q.solid=1-S(gone,.34,.58);q.glow=busy?S(gone,.40,.50):1
 q.eyeL=1-S(gone,.55,.71);q.eyeR=1-S(gone,.73,.89)
 return q
}
// ---- places. The stage is 960 pixels wide where it counts; the ribbon keeps its pixels when it moves to the second sheet
const RIB=[336,414,289,164],RIBTO=[577,780],PANE=[[858,300],[858,398]],SMALL=[858,234],LAMP=[858,0],CELL=[876,800]
const KNOT=[400,398.4],GAP=[400,372]
let base=null,from=null,redG=null,redFrom=null,pad=null
const atlas=(img,n)=>{
 const o=new OffscreenCanvas(n,n),x=o.getContext('2d'),k=n/960,lay=(key,X,Y,W,H)=>{const q=table[key];x.drawImage(img,q[0],q[1],q[2],q[3],X*k,Y*k,(W||q[2])*k,(H||q[3])*k)}
 lay('hl',0,0);lay('hr',0,322);lay('fl',0,644);lay('ce',577,644);lay('lamp',...LAMP);lay('bow',...SMALL);return o
}
// the ribbon: tied, or on its way through the gap
const ribbon=(c,spr,p)=>{
 const A=k=>S(p,...k),turn=(x,y,r,sx,sy,k)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);c.translate(-x,-y);spr(k);c.restore()}
 if(p<=0){for(const k of ['tieL','tieR','tailL','tailR','loopL','loopR','knot'])spr(k);return}
 if(p>=1)return
 const loops=1-.94*A([0,.42]),tie=1-A([.30,.62]),go=A([.40,1]),slim=1-.62*A([.22,.60]),tail=1+.22*A([.05,.40])-.95*A([.52,.98])
 c.save();c.beginPath();c.rect(lerp(270,GAP[0]-9,A([.34,.66])),300,2*(400-lerp(270,GAP[0]-9,A([.34,.66]))),260);c.clip()
 c.translate(lerp(0,GAP[0]-KNOT[0],go),lerp(0,GAP[1]-KNOT[1],go));c.translate(...KNOT);c.scale(1-.55*go,1-.45*go);c.translate(-KNOT[0],-KNOT[1])
 if(tie>.02)for(const k of ['tieL','tieR'])turn(...KNOT,0,tie,lerp(.7,1,tie),k)
 turn(...KNOT,.10*A([.1,.5]),slim,max(.02,tail),'tailL');turn(...KNOT,-.10*A([.1,.5]),slim,max(.02,tail),'tailR')
 if(loops>.07){turn(...KNOT,-.30*(1-loops),loops,lerp(.55,1,loops),'loopL');turn(...KNOT,.30*(1-loops),loops,lerp(.55,1,loops),'loopR')}
 turn(...KNOT,0,slim,slim,'knot');c.restore()
}
const LIDS=(q,i)=>i?q.eyeR:q.eyeL,WHO=q=>lerp(400-168,400+168,q.who)
// a second sheet for the shader: the four sides of the corridor, what changes from frame to frame, and the state in little squares of colour
export function relief(T,t,now){
 const {c,maps}=T,n=c.canvas.width,k=n/960,img=maps?.sheet,q=state(t,now);c.save();c.setTransform(1,0,0,1,0,0)
 if(img){
  if(from!==img||base.width!==n){base=atlas(img,n);from=img}
  c.drawImage(base,0,0);c.setTransform(k,0,0,k,0,0)
  // the glow in the two windows; behind it somebody goes by
  ;['gL','gR'].forEach((key,i)=>{
   const g=table[key],[X,Y]=PANE[i],lid=LIDS(q,i),e=q.glow*(.35+.65*q.cl);if(lid<=.01||q.glow<=.003)return
   c.save();c.beginPath();lid>=1?c.rect(X-1,Y-1,g[2]+2,g[3]+2):c.ellipse(X+g[2]/2,Y+g[3]/2,g[2]*.56,g[3]*.56*lid,0,0,TAU);c.clip();c.globalAlpha=(q.cl<1&&t<rest||t>rest?max(e,q.glow*.92):e)*min(1,lid*1.6);c.drawImage(img,g[0],g[1],g[2],g[3],X,Y,g[2],g[3])
   if(q.f<1){c.globalCompositeOperation='lighter';c.globalAlpha=.42*(1-q.f)*q.glow*lid;c.drawImage(img,g[0],g[1],g[2],g[3],X,Y,g[2],g[3]);c.globalCompositeOperation='source-over';c.globalAlpha=q.glow}
   if(q.who>=0){const w=table.who;c.globalCompositeOperation='source-atop';c.globalAlpha=.90;c.drawImage(img,w[0],w[1],w[2],w[3],X+(WHO(q)*.94+24-g[4])*1.2-w[2]*.56,Y+8-w[3]*.24,w[2]*1.12,w[3]*1.12)}
   c.restore()
  })
  // the ribbon in the light of the lamp in front
  const far=q.cam>400;c.save();c.beginPath();c.rect(...RIBTO,RIB[2],RIB[3]);c.clip();c.translate(RIBTO[0]-RIB[0],RIBTO[1]-RIB[1]);c.scale(1.2,1.2);const spr=sprites(c,img,table);ribbon(c,spr,far?0:q.pull)
  c.restore()
 }
 c.setTransform(1,0,0,1,0,0)
 // how far one walks in a sixtieth of a second: so much the floor and the walls are smeared, as in any camera; without it the parquet would shimmer
 const step=1/150,past=(s,day)=>{const v=state(t<rest?min(t+step,rest-1e-4):t,now+step,day).cam-s.cam;return v>0&&v<60?v/40:0}
 const cells=[q,state(t,now,true)].flatMap((s,i)=>[s.a,s.cam/1300,s.cl,s.red,s.who<0?0:.86*(1-S(abs(WHO(s)-400)/36,.25,1)),s.wide,s.solid,min(1,s.f),past(s,i>0)])
 cells.forEach((v,i)=>{const m=round(clamp(v)*65535),X=CELL[0]+16*(i%3),Y=CELL[1]+16*floor(i/3),a=round(X*k),b=round(Y*k);c.fillStyle=`rgb(${m>>8},${m&255},0)`;c.fillRect(a,b,round((X+16)*k)-a,round((Y+16)*k)-b)})
 c.restore()
}
// ---- the letters: brushed one stroke after the other
const place=(x,y)=>[x*.94+24,y*.94+30],RUNS=[[330,651,47],[352,648,17],[196,655,20]]
const brushed=(x,k)=>{
 x.lineCap='round';x.lineJoin='round';x.strokeStyle='#000'
 for(const [,P,[a,b]] of strokes){
  const m=clamp((k-a)/(b-a))*(P.length-1);if(m<=0)continue
  for(let i=0;i<m;i++){const h=min(1,m-i),[p,q]=[P[i],P[i+1]],A=place(p[0],p[1]),B=place(lerp(p[0],q[0],h),lerp(p[1],q[1],h));x.lineWidth=(max(p[2],q[2])*2.7+3)*(i?1:min(1,.12+m*1.5));x.beginPath();x.moveTo(...A);x.lineTo(...B);x.stroke()}
 }
}
const letters=(T,t,q,day)=>{
 const {c}=T,n=c.canvas.width,u=n/800,img=T.maps.sheet;if(!pad||pad.width!==n)pad=new OffscreenCanvas(n,n)
 const x=pad.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.setTransform(u,0,0,u,0,0);x.save()
 const run=clamp((beat(t)-.585)/.075),wipe=S(beat(t),.555,.652)
 if(q.ink<1||run<1||wipe<1){
  brushed(x,q.ink);x.fillStyle='#000';RUNS.forEach(([X,Y,l],i)=>{const r=S(run,.12*i,.62+.12*i);if(r>0&&q.ink>=1){const [a,b]=place(X,Y);x.fillRect(a-6,b-8,12,8+(l*r+2)*.94)}})
  if(wipe>0)x.fillRect(226,704,8+(584-226)*wipe,60)
  x.globalCompositeOperation='source-in'
  // both lamps in one go: first one is laid into the mask, the other over it
  const s=sprites(x,img,table);s('WA');x.globalCompositeOperation='source-atop';s('WB',q.sway)
 }else{const s=sprites(x,img,table);s('WA');x.globalCompositeOperation='source-atop';s('WB',q.sway)}
 if(day){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(38,20,14,.86)';x.fillRect(100,480,600,300)}
 x.restore();return pad
}
// the wood round the windows in their own light, each half with its eye
const ember=(c,img,q)=>{
 const g=table.E,e=q.glow*(1-q.f)*(q.a>AJAR?0:1);if(e<=.004)return
 const was=c.globalAlpha;c.globalCompositeOperation='lighter';[0,1].forEach(i=>{const a=e*LIDS(q,i);if(a>.004){c.globalAlpha=was*a;c.drawImage(img,g[0]+i*g[2]/2,g[1],g[2]/2,g[3],g[4]+i*g[6]/2,g[5],g[6]/2,g[7])}});c.globalAlpha=was;c.globalCompositeOperation='source-over'
}
const RIMS=typeof Path2D==='undefined'?null:new Path2D(rim+'M202 495.5L598 495.5L594 471.6L588 469.2L212 469.2L206 471.6Z')
// the light that falls from the corridor on the reveal and the step, in red as well
const spill=(c,img,q)=>{
 if(redFrom!==img){redG={};for(const k of ['G','O']){const g=table[k],o=new OffscreenCanvas(g[2],g[3]),x=o.getContext('2d');x.drawImage(img,g[0],g[1],g[2],g[3],0,0,g[2],g[3]);x.globalCompositeOperation='source-atop';x.fillStyle='#ff2c12';x.fillRect(0,0,g[2],g[3]);redG[k]=o}redFrom=img}
 const was=c.globalAlpha;c.globalCompositeOperation='lighter'
 for(const [k,e] of [['G',(1-q.open)*min(1,q.a/AJAR)],['O',q.open]]){const g=table[k],a=e*q.cl;if(a<=.004)continue;if(q.red<1){c.globalAlpha=was*a*(1-q.red);c.drawImage(img,...g)}if(q.red>0){c.globalAlpha=was*a*q.red;c.drawImage(redG[k],...g.slice(4))}}
 c.globalAlpha=was;c.globalCompositeOperation='source-over'
}
export function paint(T,t,now){
 const {c,maps,light:day,shaded}=T,u=c.canvas.width/800,img=maps?.sheet;if(!img)return
 const q=state(t,now,day);c.save();c.setTransform(u,0,0,u,0,0);const spr=sprites(c,img,table)
 if(day){
  const gone=ramp(t,rest,1),there=t<rest?1:q.solid,f=.16+.84*q.f
  if(there>.003){
   c.save();c.clip(RIMS);c.globalAlpha=there;spr('A',1);c.globalCompositeOperation='destination-over';c.fillStyle='#2b190d';c.fillRect(190,471,420,30);c.fillStyle='#120a05';c.fillRect(180,20,440,452);c.globalCompositeOperation='source-atop';spr('B',q.sway);c.globalCompositeOperation='source-over';spill(c,img,q)
   if(f<1){c.globalCompositeOperation='source-atop';c.globalAlpha=1;c.fillStyle=`rgba(9,5,3,${1-f})`;c.fillRect(180,20,440,500);c.globalAlpha=there;ember(c,img,q)}
   c.restore()
  }
  const a=t<rest?1:1-S(gone,.10,.42);if(a>.003){const l=letters(T,t,q,true);c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.drawImage(l,0,0);c.globalAlpha=1;c.setTransform(u,0,0,u,0,0)}
 }else{
  // wall, casing and leaves in the light of a lamp that swings in front of them: two pictures, added up
  if(q.f>.003){spr('A',(1-q.sway)*q.f,'lighter');spr('B',q.sway*q.f,'lighter')}
  spill(c,img,q);ember(c,img,q)
  const e=t<rest?q.f:max(q.f,t>rest?0:.30);if(e>.003){const l=letters(T,t,q,false);c.setTransform(1,0,0,1,0,0);c.globalAlpha=e;c.drawImage(l,0,0);c.globalAlpha=1;c.setTransform(u,0,0,u,0,0)}
 }
 // without a shader: the door as it stands, with the light behind it
 if(!shaded){
  const a=q.solid*(t<rest?1-q.wide:1);if(a>.003){c.clip(RIMS);c.globalAlpha=a;c.globalCompositeOperation='destination-over';c.fillStyle=q.cl>.5?'#c98f3e':'#1a0f06';c.fillRect(384,190,32,282);c.fillStyle='#120a05';c.fillRect(262,60,276,412);c.globalCompositeOperation='source-over';spr('gL',q.eyeL*q.glow);spr('gR',q.eyeR*q.glow);ribbon(c,spr,q.cam>400?0:q.pull);c.globalAlpha=1}
 }
 c.restore()
}
const f=v=>Number.isInteger(+v)?v+'.':''+(+(+v).toFixed(4)),vec=a=>`vec4(${a.map(f).join()})`
const G=k=>vec(table[k].slice(4)),AT=(x,y,k)=>vec([x,y,table[k][2],table[k][3]])
export const shader=`
uniform sampler2D heightMap;
const vec2 EYE=vec2(400.,304.),OFF=vec2(24.,30.);
const vec4 HL=vec4(0.,0.,851.,320.),HR=vec4(0.,322.,851.,320.),FL=vec4(0.,644.,575.,200.),CE=vec4(577.,644.,383.,133.);
const vec3 WARM=vec3(.96,.80,.52);
float pcell(float i){i+=light?9.:0.;vec2 q=vec2(${CELL[0]+8}.+16.*mod(i,3.),${CELL[1]+8}.+16.*floor(i/3.))/960.;vec3 c=floor(textureLod(heightMap,q,0.).rgb*255.+.5);return (c.r*256.+c.g)/65535.;}
float pA,pCam,pCl,pRed,pDim,pWide,pSolid,pF,pV;
void pread(){pA=pcell(0.)*1.5707963;pCam=pcell(1.)*1300.;pCl=pcell(2.);pRed=pcell(3.);pDim=pcell(4.);pWide=pcell(5.);pSolid=pcell(6.);pF=pcell(7.);pV=pcell(8.)*40./1150.;}
vec4 psheet(vec4 r,vec2 a,float lod){return textureLod(heightMap,(r.xy+a*r.zw)/960.,lod);}
bool pin(vec2 a){return all(greaterThan(a,vec2(0.)))&&all(lessThan(a,vec2(1.)));}
vec3 pred(vec3 c){float l=dot(c,vec3(.42,.46,.12));return mix(c,vec3(1.28,.15,.055)*l,pRed);}
// the outline of the door: below zero inside
float pell(vec2 p,vec2 r,float n){vec2 a=pow(abs(p/r)+1e-5,vec2(n));return (pow(a.x+a.y,1./n)-1.)*min(r.x,r.y);}
float pdoor(vec2 p){
 float X=abs(p.x-400.),v=p.y-346.,h=pell(vec2(X,v),vec2(146.,v<0.?138.:280.),2.15);
 vec2 d=vec2(X-74.,p.y-158.);float ca=.992546,sa=.121869,w=-d.x*sa+d.y*ca,u=d.x*ca+d.y*sa;
 float e=pell(vec2(u/(1.+.10*clamp(w/110.,-1.,1.)),w),vec2(36.,110.),2.1),k=clamp(.5+.5*(e-h)/26.,0.,1.);
 return max(mix(e,h,k)-26.*k*(1.-k),p.y-470.);
}
// where a look meets a leaf that hangs at depth D and stands open by a: how much of the leaf is there, and which place of the resting picture that is
float pleaf(vec2 r,float a,float D,float wide,out vec2 m,out float turn){
 float X=abs(r.x),c=cos(a),s=sin(a),q=c+X*s,d=(146.-X*D)/q,z=D+d*s,y=r.y*z,g=r.x<0.?-1.:1.;m=EYE;turn=d;
 if(z<40.||d<-3.||d>150.)return 0.;
 float px=.001773*wide,k=clamp(.5+(146.-d)/(px*(D*c+146.*s)/(q*q)),0.,1.);
 k*=clamp(.5-pdoor(vec2(400.+g*(146.-d),304.+y))/(px*z),0.,1.);
 float e=clamp(d,.5,144.6),z0=536.+e*.5;m=vec2(400.+g*(146.-e*.8660254)*500./z0,304.+y*500./z0);return k;
}
vec4 ppane(vec2 m,float lod){
 vec2 s=m*.94+OFF;vec4 l=${G('gL')},r=${G('gR')};vec2 a=(s-l.xy)/l.zw,b=(s-r.xy)/r.zw;vec4 c=vec4(0.);
 if(pin(a))c=psheet(${AT(...PANE[0],'gL')},a,lod);else if(pin(b))c=psheet(${AT(...PANE[1],'gR')},b,lod);
 return vec4(pred(c.rgb),c.a);
}
vec4 pbow(vec2 m,float lod,bool near){
 vec2 s=m*.94+OFF;
 if(near){vec2 a=(s*1.2-vec2(${RIB[0]}.,${RIB[1]}.))/vec2(${RIB[2]}.,${RIB[3]}.);return pin(a)?psheet(vec4(${RIBTO[0]}.,${RIBTO[1]}.,${RIB[2]}.,${RIB[3]}.),a,lod)*vec4(vec3(max(pF,light?.2:.05)),1.):vec4(0.);}
 vec4 l=${G('bow')};vec2 a=(s-l.xy)/l.zw;return pin(a)?psheet(${AT(...SMALL,'bow')},a,max(0.,lod-1.)):vec4(0.);
}
// the door at the far end, z away, ajar and tied; gap: where one looks through between its leaves
vec3 pend(vec2 r,float z,out float gap){
 float k=z/500.,lod=clamp(log2(k),0.,3.),t;vec2 m=EYE+r*z,w,n=(m-EYE)/500.;
 vec2 h=(m*.94+OFF)/800.,j=r*(.94/800.)*pV*287.5;vec3 c=textureLod(liveMap,h,lod).rgb;
 if(pV>.0004)c=.25*(textureLod(liveMap,h-j*1.5,lod).rgb+textureLod(liveMap,h-j*.5,lod).rgb+textureLod(liveMap,h+j*.5,lod).rgb+textureLod(liveMap,h+j*1.5,lod).rgb);
 float into=clamp(.5-pdoor(EYE+(m-EYE)/.9308)*1.05/k,0.,1.);
 gap=into>0.?into*(1.-pleaf(n,.5235988,536.,k,w,t)):0.;
 float away=smoothstep(520.,1250.,z);
 c*=mix(vec3(1.),mix(vec3(.80,.62,.40),vec3(.85,.16,.09),pRed),away);
 vec4 g=ppane(m,lod);c=c*mix(1.,pCl,pF)+g.rgb*(1.-.3*away);
 vec4 b=pbow(m,lod,pCam>400.);b.rgb*=pCl*mix(vec3(1.),vec3(.8,.62,.5),away);
 c=c*(1.-b.a)+b.rgb;gap*=1.-b.a;return c;
}
// walls, floor and ceiling at the place z away; go: how far we have come
vec3 pskin(vec2 r,float z,float a,float b,float go){
 float along=(z+go-550.)/1150.,px=.001773,du,v,h;vec4 q;
 if(a<b){v=(r.y*z+290.)/456.;q=r.x<0.?HL:HR;du=z*z*px/200./1150.;h=456.;}
 else{v=(r.x*z+200.)/400.;q=r.y>0.?FL:CE;du=z*z*px/(r.y>0.?166.:290.)/1150.;h=400.;}
 du+=pV;float lod=clamp(log2(max(du*q.z*.25,z*px*q.w/h)),0.,3.);v=clamp(v,.006,.994);
 vec3 c=psheet(q,vec2(clamp(along-.375*du,.002,.998),v),lod).rgb+psheet(q,vec2(clamp(along-.125*du,.002,.998),v),lod).rgb+psheet(q,vec2(clamp(along+.125*du,.002,.998),v),lod).rgb+psheet(q,vec2(clamp(along+.375*du,.002,.998),v),lod).rgb;
 return pred(c*.25)*mix(.45,1.,smoothstep(0.,.035,abs(a-b)/(a+b)))*smoothstep(-.10,.05,along);
}
vec4 plamp(vec2 r,float z){
 if(z<70.)return vec4(0.);
 vec4 l=${G('lamp')};vec2 s=EYE+r*z,a=(s-l.xy)/l.zw,d=(s-vec2(400.,157.))/vec2(74.);
 vec4 c=pin(a)?psheet(${AT(...LAMP,'lamp')},a,clamp(log2(z/500.)+.68,0.,3.)):vec4(0.);float h=.42*exp(-dot(d,d)*2.2);
 c.rgb=pred(c.rgb)+pred(vec3(1.,.66,.30))*h*(1.-.5*c.a);return c*smoothstep(70.,150.,z);
}
float phit(vec2 r,out float a,out float b){a=200./max(abs(r.x),1e-4);b=(r.y>0.?166.:290.)/max(abs(r.y),1e-4);return min(a,b);}
vec3 pnext(vec2 r,float go){
 float a,b,z=phit(r,a,b),e=1700.-go,g;vec3 c;
 if(z<e)c=pskin(r,z,a,b,go)*pCl;else{c=pend(r,e,g);c=mix(c,pred(WARM)*pCl,g);}
 vec4 l=plamp(r,1140.-go)*pCl;return c*(1.-l.a)+l.rgb;
}
vec3 pinside(vec2 r,float go){
 float a,b,z=phit(r,a,b),e=1700.-go,g;vec3 c;
 if(z<e)c=pskin(r,z,a,b,go)*pCl;
 else{c=pend(r,e,g);if(g>.002){vec3 n=pred(WARM)*pCl;if(e<1500.)n=mix(n,pnext(r,go-1200.),smoothstep(1500.,700.,e));c=mix(c,n,g);}}
 vec4 l=plamp(r,1140.-go)*pCl;return c*(1.-l.a)+l.rgb;
}
vec4 ptBase(sampler2D tex,vec2 uv,float shown){
 vec4 live=textureLod(tex,uv,0.);pread();
 vec2 m=(uv*800.-OFF)/.94,r=(m-EYE)/500.;
 float hole=clamp(.5-pdoor(EYE+(m-EYE)/.9308)*1.05,0.,1.),soft=smoothstep(.50,.27,length((uv-vec2(.5,.47))*vec2(1.,1.04)));
 float cover=(pWide*soft+(1.-pWide)*hole)*shown;live*=(1.-pWide)*(1.-hole)*shown;
 if(cover>.002){
  vec2 w;float d,k=pCam<400.?pleaf(r,pA,536.-pCam,1.,w,d):0.,solid=1.;vec3 c=vec3(0.),l=vec3(0.);vec4 g=vec4(0.);
  if(k<.998)c=pinside(r,pCam)*(1.-pDim);
  if(k>.002){
   float o=clamp((pA-.5235988)/1.01,0.,1.);
   l=textureLod(tex,(w*.94+OFF)/800.,o*1.1).rgb*(1.-.45*o)*mix(1.,.5,o*smoothstep(139.,146.,d));g=ppane(w,o)*(1.-.35*o);
  }
  if(pSolid<1.){if(light)l*=pSolid;c*=pSolid;solid=max(pSolid,max(g.a,light?0.:max(l.r,max(l.g,l.b))));}
  live+=vec4(mix(c,l+g.rgb,k),solid)*cover;
 }
 if(pCam<400.){vec4 b=pbow(m,0.,true);live=live*(1.-b.a)+b*pSolid;}
 return live;
}
vec4 ptLayer(sampler2D tex,vec2 uv,float t){return ptBase(tex,uv,1.);}
// the old logo is a double door as well: a line of light, then its halves swing in, and we go through between them
vec4 ptCut(vec2 uv,float t,vec2 p,float k){
 t*=1.125;float a=1.44*smoothstep(.040,.270,t),n=clamp((t-.10)/.20,0.,1.),D=500.-452.*n*n,H=358.;
 vec2 r=(uv*800.-400.)/500.;float X=abs(r.x),ca=cos(a),sa=sin(a),q=ca+X*sa,d=(H-X*D)/q,z=D+d*sa,y=r.y*z,gd=r.x<0.?-1.:1.;
 float edge=(H-H*ca)/(D+H*sa),gap=smoothstep(edge+.0012,edge-.0012,X)*step(.0005,edge);
 vec4 old=vec4(0.);
 if(d>=0.&&d<=H&&z>20.){
  vec2 st=vec2(400.+gd*(H-d),400.+y)/800.;
  if(all(greaterThan(st,vec2(0.)))&&all(lessThan(st,vec2(1.)))){old=textureLod(prevMap,st,clamp(a*.9,0.,1.6));old.rgb*=1.-.62*smoothstep(.0,1.2,a);old.rgb+=vec3(1.,.74,.40)*old.a*exp(-(H-d)*.030)*.55*smoothstep(.02,.09,t)*smoothstep(1.3,.6,a);}
  old*=1.-smoothstep(.215,.300,t);
 }
 vec4 c=ptBase(liveMap,uv,gap);
 float high=smoothstep(.0,.055,t),line=exp(-abs(X-edge)*mix(900.,170.,smoothstep(.0,.10,t)))*smoothstep(high*.62+.02,high*.30,abs(r.y))*high*(1.-smoothstep(.13,.24,t))*.92;
 c=c*(1.-old.a)+old;vec4 l=vec4(vec3(1.,.78,.44)*line,line);c=c*(1.-l.a)+l;
 return c;
}
`
