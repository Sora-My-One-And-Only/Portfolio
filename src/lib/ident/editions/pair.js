// A two-player toy. The two sewing hoops enter on opposite beats and
// pull the slack out of one shared thread. Wood sits under the knitting.
export const notes={
  idea:'一边是绕着蓝毛线的木头长耳，一边是捏弯的红陶。两半分屏各自跳进来，扯紧同一根线，在耳朵之间打出心形的结。',
  research:'Hazelight 的木偶、黏土偶设定，加上预告 46.5 秒的树洞和 148.5 秒的节奏机关。把双人配合做在两个耳朵不同步的起跳和落地里。',
  sources:['https://hazelight.se/games/it-takes-two','https://store.steampowered.com/app/1426210/']
}
const corn='#ffcc32',clay='#fc5237',ink='#3b2232',cotton='#fff3c9',denim='#2799e5',wood='#efa06a'
export const rest=.72
export function paint({c,at,fill,cut,clip,stroke,seg,oval,arc,fade,s,fract,type},t,now){
 // At rest one of the two gives the thread another tug, over and over.
 const turn=(now-t)%1.15
 const {sin,cos,PI}=Math, tug=s(t,.22,.49),spring=sin(t*13)*Math.exp(-5*(t-.23))+.62*sin(turn*15)*Math.exp(-5*turn),lift=3.6*spring
 const thread='M-4 60C-27 5 20 -2 60 15C111 -6 146 26 122 68Q109 107 61 115Q6 104 -4 60Z'
 at(60,64,0,()=>at(-60,-64,0,()=>{
   stroke(thread,clay,1.9)
   c.setLineDash([1.5,3.7]);c.lineDashOffset=14*now;stroke(thread,cotton,1);c.setLineDash([])
   oval(123,65,4.4,4.4,wood)
   fill('M126 63L133 51L137 56Z',corn)
 }),1+.03*spring,1-.03*spring)
 const heart='M0 7C-23 -6 -6 -15 0 -6C10 -18 19 -6 0 7Z'
 at(60,17+lift,-.13*spring,()=>{fill(heart,clay);stroke('M-8 -5Q-7 -9 -4 -7',cotton,1.6)},.67+.56*tug)
 const out=9*(1-tug)
 at(60,64+lift,-.094+sin(now*9)*.068,()=>{
   at(-14-out,-10,.37*spring+.12*cos(now*10),()=>{
     // A bent loop of twisted wool on a flat wood loom.
     const curve='M2 1 C-4 -25 -22 -38 -35 -27 C-49 -16 -47 4 -41 25'
     stroke(curve,wood,17);stroke(curve,denim,14)
     c.setLineDash([1.3,2.5]);stroke(curve,'#7ce6ff',14);c.setLineDash([])
     stroke(curve,denim,6)
     fill('M-51 11L-35 9L-32 18L-49 21Z',corn)
     seg(-40,10,-39,19,ink,1.35)
     for(let j=-1;j<=1;j++)seg(-42+j*4,27,-41+j*5,33+2*sin(now*13+j),denim,3.3)
   })
   at(12+out,-8,-.31*spring-.16*sin(now*8-4),()=>{
     const shape='M0 -5Q16 -35 33 -36Q47 -36 45 -22Q41 -5 23 6L10 12Z'
     fill(shape,clay)
     stroke('M12 -10Q20 -25 31 -26Q36 -26 32 -21L18 -7',wood,4)
     at(22,-18,.51,()=>{
       fill('M-5 -11H4L5 11H-6Z',corn)
       for(let j=-1;j<=1;j++)seg(-2,j*5,2,j*5,ink,1)
     })
     fill('M33 -33Q28 -45 44 -45Q41 -39 33 -33M33 -33Q28 -44 23 -40Q22 -35 33 -33','#87cd63')
   })
   const faces=['M0-23L4-14L-2-7L3 1L-1 10L4 19L0 23C-20 24 -28 15 -27 -2C-26 -16 -15 -24 0 -23Z',
    'M0-23L4-14L-2-7L3 1L-1 10L4 19L0 23C17 25 30 13 27 -3C24 -18 14 -23 0 -23Z']
   for(let j=0;j<2;j++){
     const dir=j?1:-1
     at(dir*out*.84,dir*out*.91,0,()=>{
       stroke(faces[j],ink,2.7);fill(faces[j],j?clay:corn)
       clip(faces[j],()=>{
         c.setLineDash([2,2]);stroke(faces[j],cotton,2.4);c.setLineDash([])
       })
       at(dir*11,-1,j?.2:-.07,()=>{
         oval(0,0,j?7.6:8.8,j?7.6:8.8,ink)
         oval(0,0,j?6:7,j?6:7,j?corn:denim,1.4)
         seg(-3.5,-3.2,3.2,3.5,cotton,2);seg(3.2,-3.5,-3.5,3.2,cotton,2)
       })
     })
   }
   for(let j=-2;j<=2;j++)seg(-2.3,j*8,3.4,j*8+2,cotton,1.25)
   at(0,30,-.1+spring*.23,()=>{
     fill('M-1 0L-16 -8Q-20 -3 -15 7Z',clay)
     fill('M2 0L16 -7Q19 -2 17 8Z',denim)
     oval(0,0,4.6,4.8,corn);seg(-1.7,-1.7,1.7,1.7,ink,1);seg(-1.7,1.7,1.7,-1.7,ink,1)
   })
 })
 for(let j=0;j<24;j++){
   const a=j*2.4+now*.4,r=66+9*sin(j*4+6*now),x=60+r*cos(a),y=60+.79*r*sin(a)
   fade(.55+.48*sin(12*now+j),()=>at(x,y,a+7*now,()=>fill('M-2 -1H1L3 1H-1Z',[denim,clay,corn,cotton][j%4])))
 }
 // Four little relief-printed blocks. The O is a loosely wound bobbin.
 const letters=['M10-9Q-4 -16 -10 -9C-16 1 -2 2 2 5Q2 9 -10 4L-12 10Q7 18 11 7Q14 0 0 -4Q-3 -8 8 -4Z',
 'M0-13C-17-13 -17 13 0 13C17 13 17-13 0-13M0-6C6-6 6 6 0 6C-6 6 -6-6 0-6Z',
 'M-11 12L-12-12Q10-17 11-6Q12 1 6 3L14 11L5 13L-3 4V12ZM-4-6V-1Q4-1 3-5Q2-7-4-6Z',
 'M-14 12L-4-13H6L14 12H5L4 7H-4L-6 12ZM-2 2H3L1-6Z']
 letters.forEach((d,j)=>at(18+27.4*j,136+(j%2)*2+2*sin(j+9*now),[-.13,.14,-.044,.13][j]+.066*sin(j+10*now),()=>{
   at(0,2.1,0,()=>fill(d,clay));fill(d,corn)
   if(j===1){arc(0,0,9,-2.6,-1.1,cotton,1.2);stroke('M7 -7Q11 -4 8 2',clay,1)}
 }))
 // A dark backing cut slightly larger than each letter, and thicker below, keeps the
 // small line readable on any cloth behind it.
 for(let j=0;j<12;j++)type('STUDIO',60+1.25*cos(j*PI/6),163.6+1.6*sin(j*PI/6),'900 9px Arial',ink,57,2.4)
 type('STUDIO',60,163,'900 9px Arial',cotton,57,2.4)
 for(let i=0;i<3;i++){seg(14+6*i,157,17+6*i,160,denim,1.9);seg(91+i*6,161,94+i*6,158,clay,1.9)}
}
export const shader=`
vec4 pairLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*192.-vec2(36.,11.);
 vec4 a=textureLod(tex,uv,0.);
 vec3 raw=a.rgb/max(a.a,.001);
 vec2 g=slope(tex,uv,1.65)*.92+.42*slope(tex,uv,3.);
 float cotton=step(.17,raw.b-raw.r)+step(.9,raw.g)*step(.68,raw.b);
 float clay=step(.36,raw.r-raw.g)*step(raw.g,.53);
 float n=noise(p*.83),fibre=hash(floor(p*6.));
 vec2 loop=p*vec2(.6,.49);
 float v=sin(6.283*(loop.y+.65*abs(fract(loop.x)-.5)));
 float finger=sin(8.*length((p-vec2(72.,58.))*vec2(.82,1.))+.95*n);
 float wear=.082*finger*clay+.22*v*cotton+.042*sin(p.y*3.8+4.*noise(p*.08))*(1.-cotton-clay);
 float sun=dot(vec2(-.59,-.72),g)+.31*sin(p.x*.045+now*4.);
 vec3 tint=raw*(.92+.22*(fibre-.5)+wear+.28*sun)+vec3(.14,.084,.05)*max(0.,sun);
 if(light&&raw.g>.65&&raw.r>.5&&p.y<152.&&(p.y>110.||raw.b<.65))tint=mix(tint,raw.b>.58?vec3(.23,.085,.12):vec3(.9,.34,.035),.71);
 vec4 under=textureLod(tex,uv-vec2(.002,.008),.75);
 float occlusion=under.a*(1.-a.a)*(p.y>153.?.5:.69);
 return vec4(tint*a.a+vec3(.37,.067,.08)*occlusion,a.a+occlusion);
}
vec4 pairCut(vec2 uv,float t,vec2 p,float k){
 // Each player pulls one ragged edge in an opposite direction.
 float side=step(60.+4.*abs(fract(p.y*.071)-.5),p.x);
 float beat=mix(smoothstep(.0,.9,k),smoothstep(.12,1.,k),side);
 float paper=mix(p.y,171.-p.y,side)+5.*noise(p*.44)+noise(p*2.)*3.;
 float d=paper+30.-245.*beat;
 vec2 drag=vec2(0.,(1.-beat)*(.13-.26*side));
 // The old halves start from where they rest and give way as the pull tightens.
 vec4 a=textureLod(prevMap,uv-beat*vec2(0.,.075-.15*side),0.);
 vec4 b=pairLayer(liveMap,uv+drag,t);
 vec4 torn=mix(b,a,smoothstep(-.32,.32,d));
 float strand=4.*k*(1.-k)*smoothstep(11.,25.,p.x+35.)*(1.-smoothstep(131.,153.,p.x));
 return mix(torn,vec4(mix(vec3(.12,.71,1.),vec3(.96,.25,.12),side),1.),strand*streak(d,.33));
}
`
