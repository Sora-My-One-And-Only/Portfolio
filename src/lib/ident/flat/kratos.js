export const notes={
 idea:'掷出去的左耳沿弧线追过画面，回到耳根那一拍，另一侧的皮带还在向前甩。落霜从碰撞处结向铸铁字面。',
 research:'2018 年试玩把投、战、召回连成循环。《诸神黄昏》的试玩记录了召回沿途震动增强及落手的重击。把力度分给刀耳、系带和冰屑，冷色来自后者的冰面。',
 sources:['https://blog.playstation.com/2018/03/19/god-of-war-first-hands-on-report/','https://blog.playstation.com/2022/10/21/god-of-war-ragnarok-hands-on-gameplay-report/','https://store.steampowered.com/app/2322010/']
}
const rim='#d8ecf4',frost='#39caff',hide='#c4672c',braid='#fcbb60',red='#e1392c'
const foundry=[
 'M20 0V7L16 4H5L18 10L21 13V19L17 23H1V16L5 19H16L2 12L0 9V4L4 0Z',
 'M1 5L8 0H17L23 6V18L16 23H7L1 17ZM6 6V17L10 20L17 18V6L14 3L9 4Z',
 'M0 0H16L21 4V11L15 14L24 23H16L8 13L15 9V5L6 3V20L8 23H0L1 19V4Z',
 'M-1 23L8 2L6 0H16L15 3L24 23H15L17 21L15 16H6L5 20L6 23ZM7 13H14L11 5Z'
]
// The frost has to reach the last letter and the splinters have to land first.
export const rest=.84
export function paint({at,oval,seg,fill,stroke,arc,cut,clip,shine,fade,s,fract,type,lap},t,now){
 const {sin,cos,PI}=Math,idle=now-t
 const inFlight=1-s(t,.11,.405),recoil=s(t,.39,.42)*(1-s(t,.42,.74))*sin(41*(t-.4))
 const snow=s(t,.36,.74),bounce=sin(PI*lap(now,0,1.7))
 // At rest the blade keeps tugging at its pin, and the strap answers a little later.
 const pull=.05*sin(4*idle),answer=.05*sin(4*idle-1)+.05*sin(1)
 // Broken stave border. Each side carries an interwoven pair of straps.
 for(const j of [-1,1])at(60,58,j*(.021*recoil+.12*pull),()=>{
   fill('M3-49L32-42L53-22L58-1L54-5L49-22L30-38L8-45ZM58 3L54 25L37 42L17 52L21 46L35 39L51 23Z',rim)
   stroke('M7-53L35-45L57-23L61-9M59 16L55 29L37 46L21 54',frost,.78)
   stroke('M21-50L18-44L24-41L29-48L25-52L21-50L22-39M47 29L57 34L55 38L43 33L42 39L46 41L57 30',braid,.94)
   for(let i=0;i<5;i++)seg(52+i*.8,-16+i*3,54+i*.9,-17+i*3,frost,.9)
 },j,1)
 // The grip is pulled a few frames behind the impact.
 at(73,46,.11+.18*sin(8*now)+.36*recoil,()=>{
   const leather='M-8 3Q14-35 25-5L34 34L32 48L23 54L16 47L12 18L5 6Z'
   cut(()=>stroke(leather,rim,6));fill(leather,hide)
   clip(leather,()=>{
     stroke('M16-12L29 53M5-11L18 54',braid,.86)
     for(let i=0;i<6;i++){
       const y=-6+i*8
       cut(()=>seg(8,y+6,38,y-3,rim,2.3))
       seg(11,y+4,38,y-4,braid,.85)
     }
     fill('M10 41L37 33V43L14 49Z',rim)
     oval(26,41,1.45,1.45,braid)
   })
   fill('M22 53Q19 62 6 61Q17 67 26 56L32 66L30 53Z',red)
 })
 // The cutting edge is the ear itself and hinges on the same pin as the bow.
 const x=42-69*inFlight, y=53-24*sin(inFlight*PI)
 at(x,y,-.2+inFlight*5.7-.18*recoil+pull,()=>{
   const bit='M9 7L-2-14L-11-17L-34-30C-24-9-25 15-40 30L-28 30L-31 32C-9 34-16 9 3 9Z'
   cut(()=>stroke(bit,rim,5.5));fill(bit,rim)
   fill('M-34-30C-24-9-25 15-40 30L-28 25Q-12 3-29-24Z',frost)
   stroke('M-24-18Q-13 7-26 23L-18 18L-14 7L-22-4L-15-9L-8-2L-13 3L-18-3L-14-6',hide,1.32)
   stroke('M-32-24L-24-9L-28-3L-24 6L-32 17',frost,1.4)
   fill('M-10-16L-6-14L2 8L-2 10Z',braid)
   shine(-29,17-28*inFlight,7*bounce,rim)
 })
 at(60-4.4*recoil,60+2*recoil,.125-.27*inFlight+.082*recoil+.35*answer,()=>{
   const p='M-24 0Q-21-21-5-22L12-19L23-9L24 5Q23 15 8 21L-7 21Q-23 17-24 0'
   cut(()=>{stroke(p,rim,5);fill(p,rim)});fill(p,rim)
   clip(p,()=>{
     fill('M-24-6L-12-20H9L14-14L-2-12L-5-3L-9-15Z',hide)
     stroke('M-20 7L-12 13L-4 14L0 19L5 14L12 12L21 5',hide,1.75)
     stroke('M-6-19L-2-13L-5-9L1-4L-2 7L3 15',frost,.97)
     for(let i=0;i<4;i++)oval(-8+i*5,-16.7,1,1,braid)
   })
   for(let j of [-1,1])at(10.35*j,-.35,j*.09,()=>{
     cut(()=>oval(0,0,7.19,7.19));oval(0,0,5.93,5.93,j===1?hide:frost,1.1)
     stroke('M-3-3L3 3M3-3L-3 3',j===1?braid:frost,2.38)
   })
   at(1,30,-.08+.069*recoil-answer,()=>{
     cut(()=>oval(0,1,19,10))
     for(let j of [-1,1])at(0,0,0,()=>{
       fill('M3-2L15-8L20-6L14-1L18 8L7 5Z',hide)
       stroke('M4-2L17-7L12 1L15 6L6 3',braid,1.3)
       seg(4,3,11,10,red,2.55)
     },j,1)
     fill('M0-6L6 0L0 7L-6 0Z',rim);fill('M0-3L3 0L0 4L-3 0Z',frost)
   })
 })
 // Shards are ejected from the hinge and fall under gravity.
 const life=s(t,.38,.83)
 if(life>0)for(let i=0;i<51;i++){
   const angle=i*2.4,vel=25+57*fract(4.39*i)
   const x=39+life*vel*cos(angle),y=54+life*vel*sin(angle)+22*life*life
   if(x<-30||y<0||x>39&&y>35&&y<95)continue
   fade(1-life,()=>at(x,y,i-life*5,()=>fill('M0-3L1 1L-1 3Z',i%2?frost:rim),.43+fract(i*.35)))
 }
 for(let i=0;i<48;i++){
   const x=-13+145*fract(i*.618), v=fract(i*.31+now*(.2+.1*(i%3))),y=2+109*v,flake=Math.min(1,14*v,14*(1-v))
   if(Math.hypot(x-60,y-60)>48)oval(x,y,.4*flake,.67*flake,rim,0,.27)
 }
 for(let j=0;j<4;j++)at([6,33,61,89][j],125+3*recoil*sin(j*5),0,()=>{
   fill(foundry[j],rim)
   clip(foundry[j],()=>{
     stroke('M6 0L11 4L10 7L18 12M9 17L11 19L8 24',frost,.7)
     fade(snow,()=>stroke('M0 0H24',frost,2.4))
   })
 })
 type('STUDIO',60,161,'bold 7.3px Georgia',braid,56,3)
 for(let j of [-1,1])at(60,158,0,()=>fill('M32 0L46-1L52 0L46 1ZM37 0L40-3L43 0L40 3Z',frost),j,1)
}
export const shader=`
 vec4 kratosLayer(sampler2D tex,vec2 uv,float t){
   vec2 p=192.*uv-vec2(36.,11.);
   vec4 a=textureLod(tex,uv,0.);
   vec3 base=a.rgb/max(.001,a.a),rgb=vec3(0.);
   float r=length((p-vec2(39.,51.))*vec2(1.,.83));
   float grain=hash(floor(p*5.));
   float seed=noise(p*.43)+.31*grain;
   float front=r+11.*seed-134.*smoothstep(.32,.79,t);
   vec3 blue=vec3(.12,.71,1.);
   // At rest the cold sets out from the blade again and again.
   float chill=r+9.*seed-205.*mod(.62*(now-t),1.)+6.;
   if(a.a>.001){
     vec2 b=slope(tex,uv,2.)*1.45+slope(tex,uv,3.75)*.82;
     vec3 n=normalize(vec3(b,1.));
     float fac=dot(n,normalize(vec3(-.6,-.95,.33)))+.16*(seed-.55);
     float sheen=streak(fac-.31+.21*sin(.072*p.y+5.*now),13.);
     float hit=streak(t-.425,41.);
     if(base.r>base.b+.15){
       float hide=noise(vec2(.33*p.x,1.48*p.y))*.28+grain*.12;
       rgb=base*(.52+.42*fac+hide)+vec3(1.,.65,.2)*sheen*.36;
       if(base.g<.4)rgb.r+=.28;
     }else{
       float temper=.3+.36*sin(fac*7.5)+.45*sheen+.21*fac+grain*.14;
       vec3 iron=mix(vec3(.12,.21,.28),vec3(.96,.97,.92),sat(.31+temper));
       float frost=prism(p*.23)*.38+seed*.36+grain*.19;
       vec3 glaze=mix(vec3(.055,.32,.48),vec3(.68,1.,1.),sat(frost+.23*fac));
       if(base.r<.52)rgb=glaze+.44*sheen;
       else rgb=mix(iron,glaze,(1.-smoothstep(-7.,4.,front))*(.17+.63*sat(length(b))));
       rgb+=blue*(streak(front,1.)*.81+streak(chill,.3)*.42)+hit*vec3(.47,.69,.86)*exp(-r*.032);
       rgb+=streak(p.x+p.y*.64-240.*lap(-.2,1.9)+36.,.23)*.55;
     }
     if(light)rgb*=vec3(.51,.56,.61);
   }
   vec3 glow=textureLod(tex,uv,4.65).rgb;
   vec3 halo=blue*max(0.,glow.b-glow.r)*1.18;
   halo+=blue*streak(front,.32)*.18*glow;
   if(light)halo*=.28;
   return vec4(rgb*a.a+(1.-a.a)*halo,a.a+(1.-a.a)*halo.b);
 }
 vec4 kratosCut(vec2 uv,float t,vec2 p,float k){
   vec2 arm=p-vec2(33.,49.);
   float r=length(arm),swing=atan(arm.y,arm.x);
   float d=r-165.*k+noise(p*.08)*11.-5.;
   float wake=streak(d,.12);
   float flash=4.*k*(1.-k);
   vec2 trail=vec2(-arm.y,arm.x)*.002*wake*flash;
   vec4 old=layer(prevMap,uv+trail,before,1.);
   vec4 cur=kratosLayer(liveMap,uv-trail,t);
   float shard=step(.83,hash(vec2(floor(swing*44.),floor(r*.28-k*31.))));
   vec4 c=mix(cur,old,smoothstep(-1.,1.,d));
   return energy(c,vec3(.27,.86,1.),flash*(.8*streak(d,.69)+.37*streak(d+7.,.36)+shard*wake));
 }
`
