// One interpretation for VII. The two streamers ARE the ears.
// The metal print, wisps and drifting quill have different clocks.
export const notes={
 idea:'两束青绿光流逆风拖长，凝成兔耳。银色字面从细线中抽出。一片黑羽沿外缘飘落，短暂映红金属边缘，光点沿折返的线流走。',
 research:'初版插画的笔触、重制版的金属光泽、《重生》主视觉里透进标题的暗红，在这里分配给耳形、字面和羽缘。保留一枚 SORA 标志，避免照搬陨石图案或游戏字标。',
 sources:['https://www.square-enix-games.com/en_US/news/final-fantasy-vii-remake-opening-movie','https://eu.finalfantasy.com/news/763','https://sites.google.com/view/ffviir-ultimania/ultimania/interviews','https://www.farolsantander.com.br/assets/sites/2/20240415152309/Yoshitaka_Amano_Alem_da_Fantasia_VS-FINAL.pdf#page=52']
}
export const overlap=.374
export const legibleAt=.618
export const returnSpan=.69
export const rest=.82
const moon='#daeaeb',deep='#0b5a71',tide='#21edc0',pale='#baffef',steel='#92b1bc',night='#142334',fire='#ef5841'
const em=[
  'M119 7L123 85H117C109 43 92 12 66 12C48 12 39 27 39 49C39 81 53 91 86 121C115 146 132 167 132 206C132 254 104 284 67 284C43 284 28 268 21 268Q16 268 9 281H5L0 185H7C16 239 36 272 65 272C82 272 95 256 95 230C95 201 75 179 53 159C19 129 5 104 5 71C5 29 29 0 64 0C86 0 100 14 105 14Q111 14 115 7Z',
  'M79 0C26 0 0 66 0 143C0 223 27 284 79 284C132 284 158 225 158 143C158 61 132 0 79 0ZM79 11C110 11 108 92 108 143C108 206 110 273 79 273C48 273 50 198 50 143C50 88 48 11 79 11Z',
  'M0 5H76C125 5 151 32 151 78Q151 132 101 143Q132 153 139 200L145 243Q150 275 167 275V280H110Q103 267 98 239L89 185Q83 147 66 147H60V249Q60 272 78 274V280H0V274Q17 272 17 251V35Q17 13 0 11ZM60 16V136H69Q102 136 102 78Q102 15 72 16Z',
  'M-3 280V274Q10 268 17 235L74 0H84L145 249Q151 273 163 274V280H80V274Q105 272 99 245L89 202H38L29 243Q22 271 45 274V280ZM41 190H86L64 88Z'
]
// A fallen bead takes the six corners of the studio emblem. Fine light
// rising from each printed stem follows it, then settles into the signature.
const vertices=[[500,646],[745,505],[745,232],[500,94],[255,232],[255,505],[500,646]]
function trace(f){
 const n=Math.max(0,Math.min(5.99999,f*6))
 const j=Math.floor(n),u=n-j
 return [0,1].map(i=>vertices[j][i]*(1-u)+vertices[j+1][i]*u)
}
export function returnToStudio(c,from,home,k,day){
 const unit=c.canvas.width/1000
 c.scale(unit,unit)
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const teal=day?'#036c6a':tide
 const blend=smooth((k-.056)/.559)
 c.globalAlpha=1-blend
 c.drawImage(from,0,0,1000,1000)
 const flight=smooth((k-.132)/.747),lag=smooth((k-.411)/.589)
 const path=new Path2D()
 const h=trace(flight)
 path.moveTo(...trace(lag))
 for(let j=0;j<=6;j++)if(j/6>lag&&j/6<flight)path.lineTo(...vertices[j])
 path.lineTo(...h)
 c.strokeStyle=teal;c.globalAlpha=Math.sin(k*Math.PI)
 c.lineWidth=5;c.shadowBlur=19*unit;c.shadowColor=teal;c.stroke(path)
 c.lineWidth=2;c.strokeStyle=day?deep:pale;c.stroke(path);c.shadowBlur=0
 const ash=new Path2D()
 for(let j=0;j<184;j++){
   const z=(j*.61803)%1
   const phase=(k-.165*z)/.765
   if(phase<=0||phase>=1)continue
   const u=smooth(phase)
   const a=Math.sin(j*6.1+k*6.2),t=trace(Math.max(0,flight-z*.31))
   const x=183+(j%4)*164+132*((j*.7242)%1)
   const y=592+260*((j*.5294)%1)
   const r=(1.86+4*((j*.917)%1))*Math.sin(u*Math.PI)
   const px=x+(t[0]-x)*u+Math.sin(phase*Math.PI)*a*112
   const py=y+(t[1]-y)*u-Math.sin(phase*Math.PI)*(67+91*z)
   ash.moveTo(px+r,py);ash.ellipse(px,py,r*.73,r,0,0,2*Math.PI)
 }
 c.fillStyle=teal;c.fill(ash)
 const drift=smooth(k/.16)
 const x=494+6*drift+(h[0]-500),y=457+189*drift+(h[1]-646)
 const R=81*Math.sin(Math.PI*k)
 if(R>.02){
   const glow=c.createRadialGradient(x,y,0,x,y,R)
   glow.addColorStop(0,day?deep:pale);glow.addColorStop(.34,teal)
   glow.addColorStop(1,'rgba(1,205,181,0)')
   c.globalAlpha=Math.min(1,3*Math.sin(k*Math.PI));c.fillStyle=glow
   c.fillRect(x-R,y-R,2*R,2*R)
 }
 c.globalAlpha=smooth((k-.389)/.58)
 c.drawImage(home,0,0,1000,1000)
}
// Current peels the previous ink into independently adrift fibres.
export function enter2d(c,old,live,k){
 const w=c.canvas.width
 c.globalAlpha=(1-k)**1.74
 c.drawImage(old,0,0)
 // Lift tiny pieces of the actual silhouette into the stream.
 const n=39,size=w/n
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const offset=(i*51+j*19)%63/63
   const u=Math.min(1,Math.max(0,(k-offset*.33)*1.8))
   if(!u||u===1)continue
   const x=i*size,y=j*size,dx=(x*.76+.19*w-x)*u
   c.globalAlpha=.75*(1-u)
   c.drawImage(old,x,y,size,size,x+dx-.21*w*Math.sin(u*4+j*.1)*u,y+(w*(.53-i/n*.45)-y)*u,size*(1-u),size*(1-u))
 }
 c.globalAlpha=1
 c.drawImage(live,0,0)
}
export function paint({c,at,oval,fill,stroke,seg,cut,clip,fade,dash,shine,s,fract,type,lap},t,now){
 const unit=c.canvas.width/1000
 c.setTransform(unit,0,0,unit,0,0)
 const {sin,cos,PI}=Math
 const breathe=sin(now*6.28)
 const bank=s(t,.033,.251),rise=s(t,.173,.485),opening=1-s(t,.226,.512)
 const updraft=s(t,.832,1.),lift=39*opening-13*breathe-32*updraft
 const charge=sin(PI*s(t,.125,.351)),ember=sin(PI*s(lap(now,0,1.9),.532,.848))
 // A moving curl follows a cubic from the old caption into the right
 // socket. Velocity and spread vary along the curve, including its turn.
 const process=s(t,.016,.539)
 if(process>0 && process<1){
   const curl=(a,e)=>{
     const f=1-a
     const drift=sin(PI*a)*(6+14*sin(7*a+e))
     return [609*f*f*f+3*48*f*f*a+3*62*f*a*a+608*a*a*a+drift,871*f*f*f+3*807*f*f*a+3*129*f*a*a+369*a*a*a+sin(e)*44*sin(PI*a)+drift]
   }
   const head=process*1.39
   for(let i=0;i<29;i++){
     const flow=new Path2D()
     for(let j=0;j<=33;j++){
       const a=Math.min(1,Math.max(0,head-j*.013-.038*sin(i*4.619)))
       const P=curl(a,i*.781)
       if(j)flow.lineTo(...P);else flow.moveTo(...P)
     }
     fade(.68*sin(PI*process),()=>stroke(flow,i%5?tide:pale,1.2+3.9*fract(i*.37)))
   }
   for(let i=0;i<201;i++){
     const u=fract(i*.3479),a=head-.56*u
     if(a<=0 || a>=1)continue
     const [x,y]=curl(a,i*.7)
     const r=1.2+6.4*fract(i*.635)**2
     const f=.8*sin(PI*a)
     fade(f,()=>oval(x+u*92*sin(i*.91+10*t),y+u*132*cos(i+12*t),r,r,i%3?pale:tide))
   }
 }
 // First movement. Each flute is drawn tip-first with an independently
 // travelling pulse. The lower envelope also describes the bow's fold.
 const lights=[
  'M43 338C151 644 729 666 942 94',
  'M83 386C179 535 590 721 932 124',
  'M162 508C384 640 710 494 926 152',
  'M85 326C228 631 762 462 887 196'
 ]
 at(0,lift*.4,0,()=>{
   lights.forEach((d,j)=>{
     const v=s(t,.01+j*.036,.28+.035*j)
     fade(.66+.18*sin(j+9*now),()=>dash(d,1261,v,j%2?tide:steel,j%2?2.3:1.7))
     const u=fract(now*.93+j*.281)
     if(t>.087)dash(d,1310,.097,j===1?moon:tide,2.9+.8*cos(now*13+j),u*1460-130)
   })
   for(let i=1;i<107;i++){
     const u=fract(i*.618+now*(.67+.38*fract(i*.447)))
     const x=92+837*u
     const y=517-961*(u-.381)**2+32*sin(i*1.38+u*9)+39*sin(3*u+i)
     const f=sin(PI*u)*bank*(.21+.74*fract(i*.88))
     fade(f,()=>oval(x,y,1.8+5*charge,1.1+2*fract(.342*i),i%4?tide:pale,0,-1.27*(u-.27)))
   }
 })
 // A single quill, edged with the reflected red of a passing ember.
 // It finishes its fall on the living clock, then hangs in the air.
 const settle=s(now,.149,.965)
 const ax=793+67*sin(12*now+1)*(1-settle)+73*settle-31*updraft
 const ay=109+353*settle-21*updraft+15*cos(now*7.8)
 if(t>.047)at(ax,ay,.99+.67*sin(now*9.66)-.84*updraft,()=>{
   const feather='M-6 138Q-61 72-59 18L-39 34L-61 2L-61-22L-46-13L-61-36Q-54-89-8-158Q28-128 33-53L25-28L40-49L42-21L17 21L41-6Q46 81-6 138Z'
   stroke(feather,steel,3.6);fill(feather,night)
   clip(feather,()=>{
     fill('M-14-172Q10-28-4 83Q34 46 40-82L42-120Z',deep)
     for(let j=0;j<21;j++){
       const y=-97+j*11
       fade(.42,()=>seg(-5,y+40,-64,y-17+j*1.8,steel,1.2))
     }
     fade(.23+ember*.72,()=>stroke('M-2 149Q65 61 40-56Q34-115-11-163',fire,11))
   })
   stroke('M-10 180Q4 59-16-100',ember>.36?fire:moon,3.1)
 },(.32+.27*sin(PI*settle))*s(t,.047,.166)*(1-.77*updraft))
 at(546+31*opening,342+lift,.17+.15*opening-.11*updraft,()=>{
   // One broad folding brush, one narrow wind-torn blade. Both flatten
   // into green filaments before reaching the left edge.
   at(-64,-55,-.09*breathe-.33*opening,()=>{
     const ribbon='M31-17C-95-107-164-6-294 10Q-363 26-414-11L-379 26L-409 20Q-324 115-201 79C-89 41-53 8-5 49Z'
     fill(ribbon,deep)
     clip(ribbon,()=>{
       fill('M-413-4Q-348 49-221 18C-110-2-93-59 61-23L49 4C-120-42-234 149-413 33Z',tide)
       fill('M-371 28Q-273 76-149 10Q-302 89-371 28Z',pale)
       fill('M-353 100L-219 57L-232 67L-112 8L-183 93Z',steel)
       stroke('M-332 74C-195 102-127-40-16-8',moon,6.2)
     })
     stroke('M-396-28Q-318 45-183-16L-234-3Q-105-73-52-47',tide,2.6)
     stroke('M-396 58Q-317 142-193 90',tide,2)
   },s(t,.112,.428),.16+.84*rise)
   at(29,-101,.09+.06*breathe+.63*opening,()=>{
     const crest='M-48 39Q-76-37-171-67L-147-65Q-235-94-258-154L-218-137L-226-168Q-155-103-74-119C23-128 89-41 74 38Z'
     fill(crest,moon)
     clip(crest,()=>{
       fill('M-269-186Q-169-53-65-95Q30-102 43 21L-71 26L-279-112Z',deep)
       fill('M-214-143Q-150-84-59-92Q28-86 26-7Q12-63-88-66Q-193-69-214-143Z',tide)
       stroke('M-250-151C-189-87-149-93-81-103Q18-116 58-44',pale,4)
       fill('M-107-104L-48-99L-66-90L17-79L38-10L31-3L-54-21Z',steel)
       for(let j=0;j<2;j++){oval(-44+43*j,-65+17*j,13,13,night);oval(-44+43*j,-65+17*j,7.3,7.3,tide)}
     })
     stroke('M-204-167C-129-113-18-173 34-92',tide,2.9)
   },s(t,.166,.46))
   // The eye sockets are punched through the plate, with the glow kept
   // inside the stitch. Scratches end at the raised lip of the enamel.
   at(0,0,-.18*opening,()=>{
     const face='M-148 11C-155-79-75-133 18-132C112-132 169-69 151 19C140 96 51 138-26 130C-100 121-140 77-148 11Z'
     cut(()=>{fill(face);stroke(face,steel,20)})
     fill(face,moon)
     clip(face,()=>{
       fill('M-181-27Q-79 137 72 86L88 75L86 63L152-19L159 50L98 151L-95 175Z',deep)
       fill('M-152 31Q-82 141 59 104Q28 159-117 136Z',steel)
       fill('M-130-48L-63-120L7-131L-78-80Z',pale)
       stroke('M-101 100Q-14 149 79 89L91 65L162-5',tide,3.4)
       stroke('M-32-141L-30-88L-3-48L-16 5L-6 47L-17 119',steel,2.7)
       for(let j=0;j<4;j++)seg(-30,48+13*j,4,43+13*j,deep,2.6)
     })
     for(const i of [-1,1])at(64*i,-8,.16*i,()=>{
       cut(()=>oval(0,0,49,49))
       oval(0,0,52.8,52.8,steel,3.4)
       oval(0,0,43,43,night)
       oval(0,0,42,42,tide,3)
       stroke('M-22-23L22 23M21-22L-22 22',deep,15)
       stroke('M-22-23L22 23M21-22L-22 22',pale,8)
       shine(0,0,9+9*sin(now*7+i),moon)
     })
   },rise)
   at(-15,153,0,()=>{
     const bow='M-16 1L-101-32L-84-3L-102 36ZM16 1L82-44L81-7L98 20Z'
     cut(()=>stroke(bow,night,13))
     fill(bow,moon);fill('M-23 0L-95-11L-90 9ZM27 0L80-28L68-15Z',deep)
     cut(()=>oval(0,0,26,26));oval(0,0,21,21,tide)
     oval(-4,-5,9,9,pale);oval(-7,-8,3,3,moon)
   },s(t,.306,.486))
 })
 // A single baseline, then tall stems drawn out of it. The counters of
 // O and R widen last, while the hairline along the foot stays anchored.
 const baseline=s(t,.191,.372)
 const y=848
 seg(500-333*baseline,y+9,500+333*baseline,y+9,steel,5)
 seg(500-314*baseline,y+18,500+314*baseline,y+18,tide,1.72)
 const h=s(t,.259,.557)
 if(h>0)for(let i=0;i<4;i++){
    const spring=(1-h)*44*(.9*cos(7*h+i*.7))
    at([181,327,494,671][i],y,0,()=>{
      c.translate(0,-284)
      at(73,0,0,()=>{
         c.transform(1,0,-spring/620,1,-73,0)
         fill(em[i],moon)
         fade(1-h,()=>stroke(em[i],tide,5))
      },.71+.29*h,1)
    },.99,h)
 }
 fade(s(t,.491,.662),()=>type('S T U D I O',500,929,'600 51px Georgia,serif',moon,536,13))
 const ms=s(t,.453,.785)
 const x=127+741*ms
 fade(sin(PI*ms),()=>{shine(x,854,36,tide);shine(x,854,16,pale)})
 // The free end loosens on the way out.
 if(updraft>0){
   for(let j=0;j<19;j++){
     const u=fract(j*.448)
     fade(sin(updraft*PI)*.77,()=>seg(158+671*u,859,189+671*u+57*updraft,859-154*updraft*fract(j*.621),tide,2))
   }
 }
}
export const shader=`
vec4 rebirthLayer(sampler2D tex,vec2 uv,float t){
  vec2 p=uv*1000.;
  vec4 a=textureLod(tex,uv,0.);
  vec3 src=a.rgb/max(.001,a.a);
  float green=smoothstep(.068,.18,src.g-src.r);
  float red=smoothstep(.12,.45,src.r-src.g);
  float flake=hash(floor(p*1.09));
  float score=noise(p*vec2(.055,.91));
  float scar=step(.77,noise(vec2((p.x+.53*p.y)*1.53,p.y*.03)))*step(.53,flake);
  vec2 edge=slope(tex,uv,1.69)+.38*slope(tex,uv,3.6);
  float lip=smoothstep(.05,.67,length(edge));
  float bevel=dot(normalize(edge+.0001),vec2(-.42,-.91));
  float horizon=(p.y>556.)?(p.y-563.)/285.:.61+.56*sin(p.y*.016+now*.97);
  float mica=streak(horizon-.487+.1*sin(now*6.28)+p.x*.000083,15.);
  float v=.39+.44*cos(horizon*4.82)-.28*mica+.11*score+.13*flake-.12*scar;
  v=mix(v,.48+.49*bevel,lip);
  vec3 chrome=mix(vec3(.174,.258,.31),vec3(.99,1.,1.),sat(v+.12));
  chrome+=vec3(.32,.41,.45)*streak(horizon-.39+.1*sin(now*6.28)+p.x*.000083,21.);
  if(p.y>872.)chrome=vec3(.85,.93,.96);
  vec2 current=p*.024+vec2(now*4.19,now*.54);
  float swirls=noise(current+3.*noise(current*.6-vec2(7.*now,1.)));
  float ion=streak(sin(7.*swirls+.02*p.x+now*6.1),3.4);
  vec3 aura=mix(vec3(.014,.205,.31),vec3(.094,1.,.716),smoothstep(.22,.94,src.g));
  aura*=.51+.51*swirls+.45*ion;
  aura+=vec3(.46,.81,.71)*lip*src.g;
  if(src.g<.23)aura=vec3(.04,.067,.114)+.18*ion;
  float round_=lap(0.,1.9);
  float hot=sin(3.14159*smoothstep(.532,.848,round_));
  vec3 reflect=vec3(.99,.17,.038)*hot*streak(p.x-.36*p.y-870.+460.*round_,.027);
  vec3 ink=mix(chrome,aura,green);
  if(src.g<.23&&src.r<.16)ink=vec3(.043,.062,.093)+vec3(.067,.084,.141)*swirls+.22*lip;
  ink=mix(ink,vec3(1.,.143,.046),red)+reflect*(lip+.15);
  if(light){
    ink=mix(ink*vec3(.21,.313,.358),ink*vec3(.21,.62,.72),green)+.54*reflect;
    if(red>.4)ink=vec3(.82,.102,.04);
  }
  vec3 diffuse=textureLod(tex,uv,4.97).rgb;
  float glow=max(0.,diffuse.g-diffuse.r)*(.64+swirls*.96+ion*.52)*(1.-a.a);
  float halo=max(0.,diffuse.r-diffuse.g)*(1.-a.a);
  return energy(energy(vec4(a.a*ink,a.a),vec3(.0,1.,.76),glow),vec3(1.,.157,.037),halo);
}
vec4 rebirthCut(vec2 uv,float t,vec2 p,float k){
  vec4 drawing=rebirthLayer(liveMap,uv,t);
  float pull=smoothstep(.025,.826,k);
  vec2 cell=floor(uv*147.);
  float dust=hash(cell);
  float seed=noise(uv*13.)*.62+.38*dust;
  vec2 v=uv-vec2(.51,.457);
  float r=length(v);
  float a=pull*(.2+2.3*r+seed*.19);
  vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*v*(1.+.62*pull)+vec2(.51,.457);
  vec4 ink=textureLod(prevMap,q,0.);
  float lum=dot(ink.rgb,vec3(.21,.73,.06));
  float grain=length(fract(uv*147.)-.5-vec2(dust-.5,hash(cell.yx)-.5)*.55);
  float dotmask=1.-smoothstep(.085,.143+.27*dust,grain);
  float mask=1.-smoothstep(seed-.08,seed+.12,k*1.39-.165);
  vec3 tint=vec3(.22,1.,.82)*lum*(1.8+1.4*dust);
  ink.rgb=mix(ink.rgb,tint,smoothstep(.0,.36,k));
  ink*=mask*mix(1.,dotmask,smoothstep(.021,.368,k));
  float mist=textureLod(prevMap,q,4.4).a*pull*mask;
  ink=energy(ink,vec3(.04,.81,.64),mist);
  return drawing+ink*(1.-drawing.a);
}
`
