// The rabbit hides in its own name: the O of SORA is its helmet, the four
// stripes are its ears. Everything here is made of the same four lanes.
export const notes={
 idea:'兔子躲在自己的名字里。SORA 的 O 就是它的头盔，青、绿、黄、红四条色带是两只长耳。无人机的红光扫过来，耳朵一下缩进字里、眼睛熄灭，画面上只剩一个名字；光走了，它再探头。旧标志像磁带一样被吸进一道口子，用这四种颜色重新印过、拉长，出来的那一束色带就是左耳。',
 research:'主视觉的四色斜带约 28 度，青条外侧带深蓝的光，红条外缘干净；标题是奶油色的粗几何字，两行靠左、贴得很紧。游戏里 ARC 机器的扫描灯有三种颜色：蓝色巡逻、黄色警觉、红色锁定，所以躲的是红光。',
 sources:['https://arcraiders.com','https://store.steampowered.com/app/1808500/','https://arcraiders.wiki/wiki/ARC','https://news.abstractfonts.com/fontsinuse/arc-raiders-video-game']}
export const overlap=.222
export const legibleAt=.54
const cream='#ece1ce',tape='#1d0f36',red='#f9101a',yellow='#f9cf05',green='#27ef84',cyan='#74f3f2'
const lane=[cyan,green,yellow,red]
// All diagonals of the lockup share one angle, 28 degrees off the vertical.
const {PI,sin,exp,min,max}=Math,ANG=28*PI/180,TAN=Math.tan(ANG),COS=Math.cos(ANG),SIN=Math.sin(ANG)
const G=6,W=26,PITCH=W+G,HW=W/2/COS
// Letters on a grid of 132 units cap height, stem 33, bar 28, gap 5.
const capS='M95 43C94 14 76 -2 51 -2C25 -2 5 14 5 39C5 63 22 71 45 77C60 81 67 84 67 92.500C67 101 60 105.500 50 105.500C40 105.500 34 99 34 88H1C1 117 21 134 50 134C80 134 101 118 101 92C101 68 83 58 59 52C44 48.500 38 46 38 38.500C38 31 43 26.500 51 26.500C58 26.500 63 32 63 43Z'
const capR='M0 0H55A47 47 0 0 1 77 88.500L100 132H64L33 74V132H0ZM33 29V65H51A18 18 0 0 0 51 29Z'
const capA='M0 132L70 0H110V132H75V112H46L35.500 132ZM75 45L54 84H75Z'
const lowT='M10 0H43V26H53V52H43V132H10V52H0V26H10Z'
const lowU='M0 26H33V90A12 13 0 0 0 57 90V26H90V132H57V129C52 132 46 134 40 134C15 134 0 118 0 92Z'
const lowD='M77 0H110V132H77V129.400A55 55 0 1 1 77 28.600ZM54 54A25 25 0 0 0 54 104A25 25 0 0 0 54 54Z'
const lowI='M0 0H33V20H0ZM0 26H33V132H0Z'
const lowO='M55 24A55 55 0 0 1 55 134A55 55 0 0 1 55 24ZM55 54A25 25 0 0 0 55 104A25 25 0 0 0 55 54Z'
const X0=158,CAP1=478,CAP2=616
const under=[];{let x=X0;for(const [d,w] of [[capS,105],[lowT,58],[lowU,94],[lowD,116],[lowI,38],[lowO,110]]){under.push([d,x]);x+=w}}
const R=98,CX=X0+105+R,CY=484,E=20
// Right ear: a straight run, one arc, a hanging end.
const RUN=262/COS,RC=86,TURN=PI-ANG,OX=CX+E+262*TAN+RC*COS,OY=CY-262+RC*SIN,BEND=RUN+RC*TURN
const tops=[150,84,44,96],lens=[420,452,440,404].map(y=>BEND+y-OY)
const order=[.026,.012,0,.02]
// Hiding: ears first, then the helmet drops into the line and the letters close up.
const HEAR=[.532,.596],SNAP=.724,DROP=[.750,.778],RISE=[.866,.894],LEFT=.886,RIGHT=.910
const clamp=x=>x<0?0:x>1?1:x,ramp=(t,a,b)=>clamp((t-a)/(b-a))
const back=(x,k=1.3)=>1+(k+1)*(x-1)**3+k*(x-1)**2
const hex=v=>Math.round(v).toString(16).padStart(2,'0')
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>{const p=parseInt(a.slice(i,i+2),16);return hex(p+(parseInt(b.slice(i,i+2),16)-p)*k)}).join('')
// A stripe burns out on its way to cream, like the title card of the trailer.
const burn=(c,k)=>k<=0?c:k<.5?mix(c,'#ffe27a',k*2):mix('#ffe27a',cream,k*2-1)
const visor=(w,h)=>`M${-(w-h)} ${-h}H${w-h}A${h} ${h} 0 0 1 ${w-h} ${h}H${-(w-h)}A${h} ${h} 0 0 1 ${-(w-h)} ${-h}Z`
// At rest it goes on listening, now with one ear, now with the other, and looks where the sound came from.
// Once in a round the machine comes back and it hides again. The round begins with the listening.
export const rest=.7
// Hiding takes longer here than on arrival.
const ROUND=2.45,SKIP=.7,FIRST=1.08,EACH=.42
const turnOf=now=>{const q=(now-rest+SKIP)%ROUND;return q<.6?rest+q*.26/.6:.96+q-.6}
const heard=t=>{const z=(t-FIRST)/EACH,n=Math.floor(z),f=z-n;return z<0||n>3?[0,0]:[n%2,clamp((f-.02)/.14)**2*(3-2*clamp((f-.02)/.14))-clamp((f-.6)/.25)**2*(3-2*clamp((f-.6)/.25))]}
export function paint({c,at,fill,stroke,cut,oval,arc,s,crop},t,now=t){
 const u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0)
 c.lineCap='butt';c.lineJoin='miter'
 if(t<.2)return
 const bye=s(t,.79,.84)*(1-s(t,.93,.99))
 if(now>=rest)t=turnOf(now)
 const late=t>.82,[side,loudly]=heard(t)
 const duck=s(t,...DROP)-s(t,...RISE)
 const r=R-30*duck,cx=CX-30*duck,cy=CY+60*duck
 // ---- ears
 const meter=(k,i)=>{const x=now*8+k*.37+i*.618,f=x-Math.floor(x);return (f<.16?f/.16:exp(-2.600*(f-.16)))*15-6}
 const loud=k=>(.6+1.1*(s(t,HEAR[k]-.02,HEAR[k])-s(t,HEAR[k]+.05,HEAR[k]+.075)+(side===k?loudly:0)+bye))*s(t,.46,.52)*(1-s(t,.704,.716)+s(t,.97,1.03))
 const alert=s(t,.703,.716)*(1-s(t,.72,.728))
 const gone=(a,i)=>{const x=ramp(t,a+order[i]*.5,a+.032+order[i]*.5);return x*x}
 const again=(a,i)=>{const x=ramp(t,a+order[i],a+.052+order[i]);return x&&back(x,1.200)}
 const left=[],right=[]
 for(let i=0;i<4;i++){
  const d=order[i]
  const l=late?again(LEFT,i):1-gone(SNAP,i),g=ramp(t,.286+d,.406+d)
  const q=late?again(RIGHT,i):(g&&back(1-(1-g)**1.500,1.100))*(1-gone(SNAP+.003,i))
  left.push(CY-60-(CY-60-tops[i])*l-(meter(0,i)*loud(0)+16*alert)*COS)
  right.push(60+(lens[i]-60)*q+meter(5,i)*loud(1)+16*alert)
 }
 const x=(i,y)=>CX-E-(CY-y)*TAN+(i-1.5)*PITCH/COS
 const drop=i=>CY+20+330*(1-s(t,.223+order[i]*.8,.284+order[i]*.8))
 const bar=(i,o)=>{const a=left[i]-o,b=drop(i)+o,h=HW+o/COS;return `M${x(i,a)-h} ${a}H${x(i,a)+h}L${x(i,b)+h} ${b}H${x(i,b)-h}Z`}
 const bow=(i,o)=>{
  const n=(1.5-i)*PITCH,len=right[i]+o,q=new Path2D(),px=CX+E+n*COS,py=CY+n*SIN
  const run=min(len,RUN);q.moveTo(px,py);q.lineTo(px+run*SIN,py-run*COS)
  if(len>RUN)q.arc(OX,OY,RC-n,PI+ANG,PI+ANG+min(len-RUN,RC*TURN)/RC)
  if(len>BEND)q.lineTo(OX+RC-n,OY+len-BEND)
  return q
 }
 crop(0,0,800,t<.32?800:CAP1-G,()=>{
  const L=left.map(y=>y<CY-61||t<.32),Q=right.map(v=>v>61)
  // The ears stay seated in the helmet while it drops.
  at(-46.5*duck,60*duck,0,()=>{
   for(let i=0;i<4;i++)if(L[i])fill(bar(i,G),tape)
   for(let i=0;i<4;i++)if(L[i])fill(bar(i,0),lane[i])
  })
  at(-13.5*duck,60*duck,0,()=>{
   for(let i=0;i<4;i++)if(Q[i])stroke(bow(i,G),tape,W+2*G)
   for(let i=0;i<4;i++)if(Q[i])stroke(bow(i,0),lane[i],W)
  })
 })
 // ---- helmet: four turns of the same stripes, then plain enamel
 const wind=s(t,.229,.242),burnO=s(t,.360,.428)
 if(wind>0){
  cut(()=>oval(cx,cy,(r+G)*wind,(r+G)*wind))
  if(burnO<1)for(let i=0;i<4;i++){
   const g=ramp(t,.232+order[i],.338+order[i]);if(!g)continue
   arc(cx,cy,r-28+i*8,-2.2,-2.2+2*PI*(1-(1-g)**2),burn(lane[i],burnO),7+1.200*burnO)
  }
 }
 const open=s(t,.384,.452)*(1-duck),lit=s(t,.402,.434)*(1-s(t,.754,.766))+s(t,.858,.868)
 if(burnO>=1){
  const vw=(66+10*open)*(1-duck)+37*duck,vh=(66-12*open)*(1-duck)+37*duck
  at(cx,cy,0,()=>fill(`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r} ${r} 0 0 1 0 ${-r}Z`+visor(vw,vh),cream))
 }
 // ---- eyes: two tape reels. They turn while the tape runs and lock as an X.
 if(lit>0&&burnO>.5){
  const k=1-.5*duck,z=k*lit
  const turn=-3*PI*(1-back(ramp(t,.384,.525),.8))+1.500*PI*(late?again(.892,1)-1:t>.7?gone(SNAP,1):0)
  const look=7*(s(t,.644,.658)-s(t,.678,.692))-7*(s(t,.584,.598)-s(t,.644,.658))+7*(s(t,.704,.716)-s(t,.75,.76))-10*(s(t,.8,.81)-s(t,.9,.93))+(side?7:-7)*loudly
  for(const d of [-1,1])at(cx+(d*35+look)*k,cy,turn,()=>{
   oval(0,0,29,29,cream)
   cut(()=>stroke('M-13 -13L13 13M13 -13L-13 13',cream,10))
  },z,z)
 }
 // ---- letters, printed by four horizontal bars and burnt to cream
 const shut=(a,b)=>s(t,DROP[0]+a,DROP[1]+a)-s(t,RISE[0]-b,RISE[1]-b)
 const line=[[capS,X0,CAP1],[capR,CX+R+5-60*shut(.004,0),CAP1],[capA,CX+R+109-60*shut(.010,.003),CAP1]]
 const second=under.map(([d,x])=>[d,x,CAP2])
 const draw=(set,col)=>{for(const [d,x,y] of set)at(x,y,0,()=>fill(d,col))}
 const rows=(set,top,a,mid)=>{
  const hot=ramp(t,a+.115,a+.19)
  if(hot>=1){draw(set,cream);return}
  for(let j=0;j<4;j++){
   const g=ramp(t,a+order[3-j],a+.095+order[3-j]);if(!g)continue
   const w=370*(1-(1-g)**2.200),close=s(hot,.2,.8),h=[34,33,33,35][j]
   crop(mid-w,top-3+33*j,2*w,h-G*(1-close)+(j===3?3:0),()=>draw(set,burn(lane[3-j],s(hot,j*.1,.7+j*.1))))
  }
 }
 if(t>.306)rows(line,CAP1,.306,CX)
 if(t>.333)rows(second,CAP2,.333,CX)
 // ---- bow: play, record, rewind
 const tie=late?t>.9&&back(ramp(t,.9,.945),2):t>.445&&back(ramp(t,.445,.503),2)*(1-s(t,.738,.754))
 if(tie>0)at(CX,CY+122,0,()=>{
  fill('M-9 0L-49 -27V27ZM9 0L49 -27V27Z',cream)
  oval(0,0,12/max(tie,.2),12,red)
 },tie,1)
 // ---- the machine: only its eye
 const eye=s(t,.701,.716)*(1-s(t,.858,.874))
 if(eye>0){
  const a=s(t,.728,.782),b=ramp(t,.782,.824),d=s(t,.820,.870)
  at(668-87*a-20*b-250*d,72+6*sin(PI*a)+14*d,0,()=>{
   const col=t<.846?'#ff2a1c':'#3b8dff'
   oval(0,0,21,21,col,8);oval(0,0,7.500,7.500,col)
   for(const d of [-1,1]){fill(`M${d*29} -4L${d*52} -12V-5L${d*29} 5Z`,col);fill(`M${d*34} -19H${d*70}V-15H${d*34}Z`,col)}
  },eye,eye)
 }
}
export const shader=`
const vec3 arcInk=vec3(.114,.059,.212);
const vec2 arcD=vec2(.46947,.88295);
float arcDuck(float t){return smoothstep(${DROP[0]},${DROP[1]},t)-smoothstep(${RISE[0]},${RISE[1]},t);}
vec3 arcLane(float j){return j<.5?vec3(.455,.953,.949):j<1.5?vec3(.153,.937,.518):j<2.5?vec3(.976,.812,.020):vec3(.976,.063,.102);}
// The same lane with light behind it: it heats up, as film does in front of a lamp.
vec3 arcHot(float j){return j<.5?vec3(.90,1.,1.):j<1.5?vec3(.70,1.,.36):j<2.5?vec3(1.,.95,.58):vec3(1.,.50,.10);}
// Position on an ear: distance along the tape, and across it (red side positive).
vec2 arcTape(vec2 q,float duck){
 q.y-=60.*duck;
 if(q.x<361.-30.*duck){vec2 v=q-vec2(341.-46.5*duck,484.);return vec2(-dot(v,arcD),dot(v,vec2(arcD.y,-arcD.x)));}
 q.x+=13.5*duck;
 vec2 v=q-vec2(381.,484.),o=q-vec2(${OX.toFixed(3)},${OY.toFixed(3)});
 if(o.y>0.&&o.x>0.)return vec2(${BEND.toFixed(3)}+o.y,o.x-86.);
 float l=dot(v,vec2(arcD.x,-arcD.y));
 if(l<296.733)return vec2(l,-dot(v,vec2(arcD.y,arcD.x)));
 return vec2(296.733+86.*(atan(o.y,o.x)+2.65290),length(o)-86.);
}
float arcSeg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*sat(dot(p-a,v)/dot(v,v)));}
float arcOut(float t,float a,float w){return sat((t-a)/w);}
float arcOver(float x){float y=x-1.;return x<=0.?0.:1.+2.2*y*y*y+1.2*y*y;}
// Only the outermost lane throws light: a deep blue that falls away from the ears.
float arcGlow(vec2 q,float t,float duck){
 bool late=t>.82;
 float L=late?arcOver(arcOut(t,${(LEFT+order[0]).toFixed(4)},.052)):1.-sq(arcOut(t,${(SNAP+order[0]*.5).toFixed(4)},.032));
 float g=1.-pow(1.-arcOut(t,${(.286+order[0]).toFixed(4)},.12),1.5);
 float M=late?arcOver(arcOut(t,${(RIGHT+order[0]).toFixed(4)},.052)):g*(1.-sq(arcOut(t,${(SNAP+.003+order[0]*.5).toFixed(4)},.032)));
 vec2 a=q-vec2(-46.5,60.)*duck,b=q-vec2(-13.5,60.)*duck;
 float far=${lens[0].toFixed(2)}*M,v=0.;
 if(L>.12){float d=arcSeg(a,vec2(298.6,506.5),vec2(298.6,506.5)-arcD*404.*L)-13.;v=max(v,(.62*exp(-max(d,0.)/11.)+.38*exp(-max(d,0.)/38.))*smoothstep(.12,.4,L));}
 if(far>60.){float d=arcSeg(b,vec2(423.4,506.5),vec2(423.4,506.5)+vec2(arcD.x,-arcD.y)*min(far,296.7))-13.;
  vec2 o=b-vec2(${OX.toFixed(3)},${OY.toFixed(3)});
  if(far>296.7){float w=clamp(atan(o.y,o.x)+2.6529,0.,min((far-296.733)/86.,2.6529))-2.6529;d=min(d,length(o-38.*vec2(cos(w),sin(w)))-13.);}
  if(far>${BEND.toFixed(1)})d=min(d,arcSeg(o,vec2(38.,0.),vec2(38.,far-${BEND.toFixed(2)}))-13.);
  v=max(v,(.62*exp(-max(d,0.)/11.)+.38*exp(-max(d,0.)/38.))*smoothstep(60.,180.,far));}
 return max(v-.035,0.)*1.036*(1.-.85*smoothstep(400.,500.,q.y))*smoothstep(0.,56.,q.x);
}
// Colour that bleeds from one lane into the gap below it.
vec3 arcGap(float n){
 vec3 c=arcInk;
 c=mix(c,vec3(.42,.015,.03),smoothstep(27.5,29.,n)*(1.-smoothstep(35.,36.5,n)));
 c=mix(c,mix(vec3(.03,.19,.06),vec3(.42,.07,.01),smoothstep(-3.,1.5,n)),smoothstep(-4.5,-3.,n)*(1.-smoothstep(3.,4.5,n)));
 c=mix(c,vec3(.015,.21,.10),smoothstep(-36.5,-35.,n)*(1.-smoothstep(-29.,-27.5,n)));
 return mix(c,vec3(.05,.15,.62),1.-smoothstep(-61.5,-60.,n));
}
// The search light: x = light on this spot, y = its brighter heart. It ends in a
// pool on the ground and shuts from both sides when the machine gives up.
vec2 arcBeam(vec2 q,float t){
 float a=smoothstep(.728,.782,t),b=sat((t-.782)/.042),d=smoothstep(.820,.870,t);
 float on=smoothstep(.714,.730,t)*(1.-smoothstep(.842,.864,t));
 if(on<=.002)return vec2(0.);
 vec2 e=vec2(668.-87.*a-20.*b-250.*d,72.+6.*sin(3.14159*a)+14.*d);
 float floorY=712.,aim=634.-303.*a-30.*b-125.*d;
 float l=(q.y-e.y)/(floorY-e.y),mid=mix(e.x,aim,l),h=on*(9.+146.*l);
 float n=abs(q.x-mid);
 float cone=(1.-smoothstep(h-1.5,h+1.5,n))*step(l,1.),core=(1.-smoothstep(h*.5-1.5,h*.5+1.5,n))*step(l,1.);
 vec2 g=vec2(q.x-aim,(q.y-floorY)*2.7);
 float pool=length(g),r=155.*on;
 cone=max(cone,(1.-smoothstep(r-2.,r+2.,pool))*step(1.,l));
 core=max(core,(1.-smoothstep(r*.5-2.,r*.5+2.,pool))*step(1.,l));
 return vec2(cone,core)*smoothstep(25.,33.,length(q-e))*step(e.y,q.y)*smoothstep(0.,.25,on);
}
vec4 arcLayer(sampler2D tex,vec2 uv,float t){
 if(now>=${rest}){t=mod(now-${rest}+${SKIP},${ROUND});t=t<.6?${rest}+t*.43333:.36+t;}
 float zz=(t-${FIRST})/${EACH},nn=floor(zz),part=zz-nn,side=mod(nn,2.),on=step(0.,zz)*step(nn,3.),loud=on*(smoothstep(.02,.16,part)-smoothstep(.6,.85,part));
 vec2 q=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
 float gel=smoothstep(.34,.5,hi-lo),pale=smoothstep(.5,.76,lo);
 float duck=arcDuck(t),or=98.-30.*duck;
 vec2 oc=q-vec2(361.-30.*duck,484.+60.*duck);
 vec2 beam=arcBeam(q,t);
 float dark=smoothstep(.722,.752,t)*(1.-smoothstep(.846,.876,t));
 if(a.a>0.&&q.y<473.&&length(oc)>or+3.){
  vec2 m=arcTape(q,duck);
  c=mix(arcGap(m.y)*(light?.8:1.),c,max(gel,pale));
  // What an ear hears runs down its lanes into the helmet: a long block and a short one.
  float i=clamp(floor(m.y/32.+2.),0.,3.),ear=step(361.,q.x);
  float f=(t-mix(${HEAR[0]},${HEAR[1]},ear)-(i<.5?.0156:i<1.5?.0072:i<2.5?0.:.012))/.054;
  if(on>.5&&abs(ear-side)<.5)f=(part-(i<.5?.10:i<1.5?.05:i<2.5?0.:.08))/.42;
  float top=ear<.5?(i<.5?378.:i<1.5?453.:i<2.5?498.:439.):(i<.5?${lens[0].toFixed(1)}:i<1.5?${lens[1].toFixed(1)}:i<2.5?${lens[2].toFixed(1)}:${lens[3].toFixed(1)});
  float w=m.x-mix(top+40.,20.,f);
  float sig=(step(abs(w),30.)+step(abs(w-62.),11.))*step(0.,f)*step(f,1.);
  c=mix(c,arcHot(i),sig*.9*gel);
 }
 if(light)c=mix(c,arcInk,pale);
 c=mix(c,c*vec3(1.,.24,.15)*1.08,beam.x*pale*(light?0.:1.));
 if(light)c=mix(c,vec3(.83,.06,.11),beam.x*pale);
 else c*=1.-.46*dark*pale*(1.-beam.x);
 vec4 o=vec4(c*a.a,a.a);
 // The window of the helmet: dark glass with two slanted reflections.
 float glass=(1.-smoothstep(or-9.,or-7.,length(oc)))*smoothstep(.41,.45,t)*(1.-smoothstep(.3,1.,duck));
 if(glass>0.){
  float sl=oc.x-oc.y*.53;
  float gz=7.*(smoothstep(.644,.658,t)-smoothstep(.678,.692,t))-7.*(smoothstep(.584,.598,t)-smoothstep(.644,.658,t))+7.*smoothstep(.704,.716,t)*step(t,.79)-10.*step(.79,t)*(1.-smoothstep(.9,.93,t))+(side*14.-7.)*loud;
  float eye=smoothstep(27.,28.5,length(vec2(abs(oc.x-gz)-35.,oc.y)));
  float sh=smoothstep(8.,9.5,sl)*(1.-smoothstep(47.,48.5,sl))+smoothstep(56.,57.5,sl)*(1.-smoothstep(68.,69.5,sl));
  sh*=eye;
  vec3 g=light?mix(vec3(.985,.965,.925),vec3(.90,.87,.93),sh):mix(arcInk,vec3(.215,.135,.40),sh);
  o+=vec4(g,1.)*glass*(1.-o.a);
 }
 // Light in the air, then a little halation around the stripes.
 vec3 air=light?vec3(.96,.17,.15):vec3(1.,.09,.06);
 float haze=beam.x*(light?.20:.26)+beam.y*(light?.12:.20);
 o+=vec4(air,1.)*haze*(1.-o.a);
 float blue=arcGlow(q,t,duck)*mix(1.,smoothstep(or-1.,or+3.,length(oc)),smoothstep(.229,.242,t));
 o+=(light?vec4(.36,.55,1.,1.)*blue*.30:vec4(.03,.17,.86,.86)*blue*.92)*(1.-o.a);
 return o;
}
// The tape takes the old picture: it is drawn into a gate, turned into four
// lanes and pulled long, until only the lanes are left.
vec4 arcCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.,d=q-vec2(341.,484.);
 float l=-dot(d,arcD),n=dot(d,vec2(arcD.y,-arcD.x));
 float H=360.,F=-860.+230.*smoothstep(0.,.03,t)+760.*pow(sat(t/.165),1.08)+430.*sq(smoothstep(.140,.205,t));
 float x=(l-F)/H,g=smoothstep(0.,1.,x);
 float S=5.4,wide=mix(1.,S,g*g),v=(n-101.*g)/wide;
 float j=clamp(floor(v/32.+2.),0.,3.),f=v-(j-1.5)*32.;
 // where this spot of the tape comes from in the old picture
 float a=.10,u=max(x,0.);
 float ls=x>1.?l:F+H-H*(a*(1.-x)+(1.-a)*(1.-u*u*u)/3.);
 vec2 src=(vec2(341.,484.)-arcD*ls+vec2(arcD.y,-arcD.x)*(101.+v*S))/800.;
 vec4 old=textureLod(prevMap,src,mix(1.2,0.,g));
 vec3 oc=old.rgb/max(old.a,.001);
 // Reprinted with one ink per lane: dark, half, full.
 float lum=dot(oc,vec3(.3,.55,.15));if(light)lum=1.-lum;
 float tone=.52*smoothstep(.13,.19,lum)+.48*smoothstep(.36,.43,lum);
 vec3 ink=arcLane(j);
 float ofs=j<.5?0.:j<1.5?70.:j<2.5?120.:40.;
 float front=F+H*.86+ofs,print=1.-smoothstep(front-1.5,front+1.5,l);
 float edge=mix(13.,16.6,smoothstep(.5,1.,g)),inLane=1.-smoothstep(edge-.9/wide,edge+.9/wide,abs(f));
 vec3 oldc=mix(oc,mix(arcInk*1.25,ink,tone),print);
 float oa=old.a*mix(1.,inLane,print);
 // the finished lane behind the gate
 float tip=j<.5?150.:j<1.5?84.:j<2.5?44.:96.;
 float y=max(tip,484.-(F+H*.12+ofs)*arcD.y);
 float solid=inLane*smoothstep(y-1.,y+1.,q.y);
 float under=(1.-smoothstep(69.,71.,abs(v)))*smoothstep(y-7.,y-5.,q.y);
 float here=smoothstep(.02,.2,textureLod(prevMap,src,5.).a)*(1.-smoothstep(.13,.18,t));
 vec4 col=vec4(arcGap(v)*(light?.8:1.),1.)*under;
 col=mix(col,vec4(oldc,1.),oa);
 col=mix(col,vec4(mix(arcInk,ink,mix(1.,.45+.55*old.a*max(tone,.4),here*.8)),1.),solid);
 float out0=max(-v-61.,0.)*wide,blue=max(.62*exp(-out0/11.)+.38*exp(-out0/38.)-.035,0.)*1.036*step(v,-61.)*smoothstep(y-40.,y+40.,q.y);
 col+=(light?vec4(.36,.55,1.,1.)*blue*.30:vec4(.03,.17,.86,.86)*blue*.92)*(1.-col.a);
 return mix(col,arcLayer(liveMap,uv,t),smoothstep(.92,1.,k));
}
`
// The same gate on a plain canvas, built from slices across the tape: one picture is
// drawn in from above it, and if there is a second one, it is let out below.
function feed(c,F,H,lead,above,below,span){
 const w=c.canvas.width,u=w/800,S=5.4
 const bend=(l,d)=>{const x=(l-F)/H*d,g=x<0?0:x>1?1:x*x*(3-2*x);return [x,1+(S-1)*g*g,101*g]}
 const pose=()=>c.setTransform(u*COS,-u*SIN,-u*SIN,-u*COS,u*341,u*484)
 const side=(img,d)=>{
  const cuts=[];for(let i=0;i<=60;i++)cuts.push(F+d*i*H/60)
  cuts.push(F+d*2400);if(!below)cuts.unshift(F-d*2400)
  for(let i=1;i<cuts.length;i++){
   const l=max(min(cuts[i-1],cuts[i]),-620),step=min(max(cuts[i-1],cuts[i]),700)-l,m=l+step/2;if(step<=0)continue
   const [x,wide,mid]=bend(m,d),v=max(x,0),rate=x>1?1:.1+.9*v*v
   const ls=x>1?m:F+d*(H-H*(.1*(1-x)+.3*(1-v**3)))
   c.save();pose();c.beginPath();c.rect(-900,l,1800,step+.6);c.clip()
   c.translate(mid,m);c.scale(wide/S,1/rate);c.translate(-101,-ls)
   c.transform(COS,-SIN,-SIN,-COS,0,0);c.translate(-341,-484);c.scale(800/w,800/w)
   c.drawImage(img,0,0);c.restore()
   c.save();pose();c.globalCompositeOperation='source-atop'
   for(let j=0;j<4;j++)if(x<.86+lead[j]/H){
    c.fillStyle=lane[j];const a=mid+(j===0?-700:(j-2)*32*wide),b=mid+(j===3?700:(j-1)*32*wide);c.fillRect(a,l,b-a,step+.6)
   }
   c.restore()
  }
 }
 side(above,1);if(below)side(below,-1)
 for(const o of [G,0])for(let j=0;j<4;j++){
  const [top,end]=span(j,lead[j]),A=[],B=[]
  if(top>800||end<=top)continue
  for(let i=0;i<=28;i++){
   const y=top-o+(end-top+2*o)*i/28,l=(484-y)/COS,[,wide,mid]=bend(l,l<F?-1:1)
   const bent=below||l>F,n=(bent?mid:0)*COS*COS+(j-1.5)*32*(bent?wide:1),h=(13+o)*(bent?1+(wide-1)*.6:1),X=341-(484-y)*TAN+n/COS
   A.push([X-h/COS,y]);B.unshift([X+h/COS,y])
  }
  c.setTransform(u,0,0,u,0,0);c.beginPath()
  A.concat(B).forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.closePath();c.fillStyle=o?tape:lane[j];c.fill()
 }
 c.setTransform(1,0,0,1,0,0)
}
const soft=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
export function enter2d(c,from,to,k){
 const w=c.canvas.width,t=k*overlap
 c.clearRect(0,0,w,w)
 if(k>.94){c.drawImage(to,0,0);return}
 const F=-860+230*soft(t,0,.03)+760*min(1,t/.165)**1.080+430*soft(t,.140,.205)**2
 feed(c,F,360,[0,70,120,40],from,null,(j,lead)=>[max(tops[j],484-(F+43+lead)*COS),820])
}
