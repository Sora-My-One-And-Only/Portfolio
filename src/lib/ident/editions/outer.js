// Outer Wilds | Night watch
// The ink is also a material ID. Red: hot coals. Orange: copper & sunlight.
// Green: conifers and oxidised metal. Blue: the fabric, lit by two sources.
// White: enamel and the distant stars. Nothing is sampled from the game.
export const notes = {
  idea:'先看夕阳缩成一个点，再看蓝白激波把上一枚标志推开。星光从上方掠过旧布，营火自下而上照亮纽扣。领结的两翼正好是两捆柴薪。',
  research:'揭晓预告 52.5 秒的座舱、94.5 秒的篝火和 97.5 秒的星空。开发者谈到在小卫星上烤棉花糖、看超新星的早期原型。把这两种尺度的光源放进 SORA 的标志里。',
  sources:['https://www.webbyawards.com/collaborate-monday/outer-wilds/','https://www.gameskinny.com/culture/interview-8-questions-with-creative-director-and-producer-of-mobius-games-developer-of-outer-wilds/','https://store.steampowered.com/app/753640/'],
}

const copper='#ff972e', spruce='#31b387', cloth='#5bb9f6', ember='#ff3515', star='#fffcef'
const {sin,cos,PI}=Math
const lettering=[
  'M21 2L20 8C17 3 8 2 7 6C6 10 24 8 22 17C21 23 10 25 2 22L1 15C6 21 16 21 16 17C16 13 0 15 1 7Q2-2 21 2Z',
  'M12 0C28 0 28 23 12 23C-4 23-4 0 12 0ZM11 3C2 4 5 22 13 20C22 18 19 2 11 3Z',
  'M0 1L12 0C25-1 27 11 17 13C22 18 23 22 32 23C22 26 18 22 12 15L8 14V21L11 23H0L2 20V4ZM8 4V12C20 13 20 1 8 4Z',
  'M0 20L11-1H14L25 20L28 23H16L18 20L16 16H7L5 21L8 23H-1ZM8 13H15L11 6Z',
]

export const rest=.6
export function paint(d,t,now) {
  const {at,fade,cut,clip,fill,stroke,seg,oval,arc,shine,dash,s,ease,fract,type}=d
  const settle=ease((t-.105)*3.4), lift=sin(now*PI), air=sin(5.7*now-1)
  const gust=1-s(t,.19,.57), breath=sin(now*9)
  const sky=cloth
  // Aim across the canvas. Half of this track will be behind the ears.
  const orbit='M-9 78C-16 45 118 2 130 39C141 74 4 112-9 78'
  fade(.65,()=>dash(orbit,358,settle,sky,.58))
  arc(59,61,53,-2.93,-2.93+settle*2.74,sky,1.15)
  arc(59,61,56,-2.44,-1.38,star,.42)
  arc(59,61,53,-.05,1.11,sky,.93)
  // A separate small satellite with moving terminator and broken rings.
  const phase=-1.69+.76*(now-.55)
  at(59+53*cos(phase),61+53*sin(phase),-.37,()=>{
    cut(()=>oval(0,0,10.4,10.4))
    oval(0,0,8.6,8.6,copper)
    clip('M-9-9H9V9H-9Z',()=>cut(()=>oval(3.3+2*t,1.8,7.9,7.9)))
    stroke('M-9-1C-29 4 9 6 16 1Q19-1 9-1.5',star,.87)
    oval(14,-5,1.45,1.45,sky)
  })
  // Small stars clustered in the open parts of the frame.
  for(let i=0;i<83;i++){
    const x=-12+144*fract(.6192*i+.11), y=1+107*fract(i*.39481+.5)
    const dist=Math.hypot(x-60,y-61)
    if(dist<37||dist>69||y>102||(y<15&&x>87))continue
    let tw=sin(13*now+i*3.81),size=.36+.4*fract(i*.728)
    fade(.71+tw*.28,()=>oval(x,y,size,size,i%4?star:sky))
    if(i%13===3)shine(x,y,2.4+tw*1.6,star)
  }
  at(19,20,-.28,()=>shine(0,0,3.2+lift*2,star))
  // The incomplete sixth edge curves away like a tiny planet.
  at(60,114,0,()=>{
    fill('M-65-9Q-43-8-35-12L-14-5Q2-3 18-7L48-16L64-17Q43-9 32-3Q0 11-29-1Z',spruce)
    stroke('M-39-10Q-24-9-13-6T21-8L35-12',copper,1.37)
    stroke('M-42-3Q-4 16 35 0',sky,.72)
    const pine='M0-29L-4-19L-2-19L-7-12L-4-13L-9-5L-4-6L-10-1L0-3L8-1L3-7L7-5L3-12L6-11L2-18L4-18Z'
    for(const [x,y,r,a] of [[-47,-7,.95,-.36],[-58,-8,.51,-.53],[-36,-10,.43,-.29],[45,-12,1.19,.36],[55,-15,.65,.51],[34,-9,.55,.22]]){
      at(x,y,a+.022*breath,()=>{
        cut(()=>stroke(pine,star,2.1));fill(pine,spruce)
        stroke('M0-21V0',cloth,1)
        stroke(x<0?'M0-18L4-12L1-13M1-9L6-5':'M0-21L-4-13L-1-13M-3-10L-7-6',copper,.65)
      },r)
    }
  })
  // Hand-cut asymmetric silhouette, looking up at the travelling planet.
  at(59-2*air,58+1.7*breath+8*gust,-.16-.085*air-.36*gust,()=>{
    const left='M-12-9C-24-46-50-38-46-3C-45 10-54 19-44 26C-34 31-27 21-27 10Q-27-9-19 2Z'
    const right='M11-10C30-47 50-35 60-50C64-28 51-23 37-18C23-12 23 1 18 6Z'
    at(-16,-9,.12*air+.29*gust,()=>at(16,9,0,()=>{
      cut(()=>stroke(left,star,5.1));fill(left,cloth)
      stroke('M-41 17Q-35 10-38-8T-29-26',spruce,1.45)
      stroke('M-47 12L-28 15',copper,4.8)
      stroke('M-47 10L-28 13M-47 14L-29 17',star,.65)
      oval(-35,14,1.48,1.5,ember)
      for(let i=0;i<4;i++)seg(-42+i*.49,-11+i*4,-39+i*.49,-12+i*4,star,.86)
    }))
    at(14,-9,.27+.15*sin(5*now+1)-.33*gust,()=>at(-14,9,0,()=>{
      cut(()=>stroke(right,star,5));fill(right,cloth)
      stroke('M23-15Q31-26 43-26Q54-28 57-36',star,1.6)
      fill('M35-31L39-33L43-20L39-19Z',copper)
      seg(36,-31,40,-20,star,.55)
      seg(39,-32,43,-21,star,.55)
    }))
    // Copper band, cloth seams and two recessed, stitched button eyes.
    const head='M-24-1C-23-16-11-22 3-21C20-20 26-9 24 5C21 20 5 23-8 20Q-27 16-24-1Z'
    cut(()=>{stroke(head,star,5.6);fill(head,star)})
    fill(head,cloth)
    clip(head,()=>{
      stroke('M-27-8C-14-19 4-19 20-12M-24 10Q-11 18-2 18M12 16L25 9',spruce,1.24)
      stroke('M-5-22L-2-15L4-12L2-8M3 12L6 16L5 23',spruce,.89)
      for(let i=0;i<4;i++)seg(-4+i*1.86,-15+i*1.1,-2+i*1.86,-18+i*1.1,star,.85)
      stroke('M-25 8L-21 13L-10 19L5 23L17 19L26 11',copper,3.8)
    })
    for(let j of [-1,1])at(10.25*j+.8,-.92,j*.19,()=>{
      cut(()=>oval(0,0,7.48,7.48))
      oval(0,0,6.76,6.76,spruce)
      oval(0,0,6.4,6.4,j>0?star:copper,.81)
      cut(()=>oval(0,0,5.68,5.68))
      stroke('M-3-3L3 3M-3 3L3-3',j>0?star:copper,2.22)
    })
    // Ribbon curls, knotted around the little campfire.
    at(0,31,.08+.04*air,()=>{
      cut(()=>oval(0,0,22,9))
      for(const j of [-1,1])at(0,0,0,()=>{
        fill('M-2 0Q-19-18-18-4L-16 6Q-14 10-2 2Z',copper)
        cut(()=>fill('M-7 0L-15-5L-13 3Z',copper))
        seg(-3,0,-16,4,copper,1.25)
      },j,1)
      cut(()=>oval(0,0,4.4,4.4))
      oval(0,0,3.36,3.36,star)
    })
  })
  // Flame tongues stretch independently. White is the exposed core.
  const x=63+2*air, y=108
  at(x,y,0,()=>{
    seg(-9,0,9,-4,ember,3.1);seg(-9,-4,9,0,copper,3.1)
    for(let j=-1;j<=1;j++)at(3.4*j,-3,j*.4+.1*sin(now*21+j),()=>{
      fill('M-3 0C-6-6 1-7-2-15C2-12 5-3 3-1L0 1Z',ember)
      fill('M-1 0Q-4-2 0-8L2-1Z',star)
    },.81,(j===0?1:.55)+.23*sin(now*22+j*13))
    for(let i=0;i<20;i++){
      const z=fract(now*(1+i%3*.43)+.411*i)
      const dx=sin(i*4.721)*z*28+4*cos(z*4+i)
      if(z>.56&&Math.abs(dx)<19)continue
      oval(dx,-4-z*33,.72*(1-z),1.48*(1-z),i%3?copper:star,0,.57*air)
    }
  })
  // Sign-painter lettering. The O carries a delayed orbit and the legs
  // of the R and A share one tail, distinct from the game's title.
  for(let j=0;j<4;j++){
    const u=ease((t-.17-.036*j)*5)
    at([5,32,62,89][j],125+(1-u)*7,-.025*(2-j),()=>fill(lettering[j],copper))
  }
  at(44,136,-.36,()=>{
    stroke('M-13-2C-29-1-12 6 5 4Q33 1 12-2',star,.85)
    const u=PI*2*now
    oval(17*cos(u),3.5*sin(u),1.39,1.39,star)
  })
  type('STUDIO',60,161,'bold 7.2px Arial',star,54,4.05)
  seg(13,158.4,25,158.4,copper,.85);seg(95,158.4,107,158.4,copper,.85)
  shine(26,158.4,2.4,copper);shine(94,158.4,2.4,copper)
}

// Ice-blue starlight and a smaller, moving orange light below. Derivatives
// of the vector plate's coverage are used for the torn edge of the cloth.
export const shader = `
 vec4 outerLayer(sampler2D plate, vec2 uv, float t){
   vec4 a=textureLod(plate,uv,0.);
   vec2 p=uv*192.-vec2(36.,11.);
   vec2 v=p-vec2(60.,59.);
   float r=length(v);
   float shimmer=.84+.11*sin(now*29.)+.05*sin(now*43.+.93);
   vec2 flamePos=vec2(63.+2.*sin(5.7*now-1.),104.);
   float fire=length((p-flamePos)*vec2(1.,1.07));
   vec4 nearB=textureLod(plate,uv,3.4);
   vec4 soft=textureLod(plate,uv,5.15);
   float ash=hash(floor(p*5.1));
   vec3 hot=vec3(1.,.27,.035);
   vec3 cool=vec3(.08,.72,1.);
   vec3 outCol=vec3(0.);
   if(a.a>.001){
     vec3 pigment=a.rgb/max(a.a,.0001);
     vec2 relief=slope(plate,uv,1.45)*1.35+slope(plate,uv,3.)*.8+slope(plate,uv,4.3)*.44;
     float rim=clamp(length(relief),0.,1.);
     vec3 n=normalize(vec3(relief+.12*v/24.,.83));
     vec3 key=normalize(vec3(.5+.32*sin(now*5.),-.9,.43));
     vec3 back=normalize(vec3(flamePos-p,8.));
     float top=dot(n,key);
     float lantern=pow(sat(dot(back,n)),1.3)*shimmer;
     float patina=noise(p*.52)+.51*noise(1.37*p)+.3*ash;
     float fabric=sin(p.x*6.9+.35*sin(p.y*4.))*cos(p.y*6.9)+.74*(ash-.5);
     float gleam=streak(top-.39+.18*sin(now*6.+v.x*.03),14.);
     float filigree=streak(p.x+.53*p.y-(-22.+221.*lap(-.2,1.8)),.23);
     if(pigment.r>.8&&pigment.g>.8){
       outCol=mix(vec3(.33,.76,.95),vec3(1.,.98,.78),sat(.62+top*.44+lantern*.5));
       outCol+=gleam*.39+filigree*.51;
       if(light)outCol*=vec3(.14,.25,.32);
     }else if(pigment.r>.78&&pigment.g>.39){
       // Roasted copper lettering and the orbiting sun. Night side
       // patina gives way to a traveling glancing reflection.
       float carve=noise(vec2(p.x*.28,p.y*1.65));
       float face=sat(.43+.24*top+.25*rim+.23*(patina-.8)+.15*carve);
       outCol=mix(vec3(.66,.14,.029),vec3(1.,.63,.17),face);
       outCol+=vec3(1.,.73,.31)*(.36*gleam+.48*filigree+.24*lantern+.29*max(top,0.));
       outCol+=.33*smoothstep(.87,1.,rim)*vec3(1.,.85,.48);
       if(light)outCol*=vec3(.77,.56,.38);
     }else if(pigment.r>.74){
       outCol=vec3(1.,.26+.22*shimmer+.28*ash,.032)+lantern*.21;
     }else if(pigment.g>pigment.b){
       // Pines on a curved horizon with only their edges in the light.
       float bark=noise(p*vec2(2.5,.27));
       outCol=vec3(.012,.082,.115)+cool*(.09+.08*bark+.36*rim*sat(top+.19));
       outCol+=vec3(1.,.42,.07)*lantern*rim;
       if(light)outCol*=.68;
     }else{
       // Sewn teal sailcloth. Warm and cold lights never share the
       // same direction, and a soft fold travels across each ear.
       float fold=noise(vec2(.051*p.x+.014*p.y,.17*p.y+.27*sin(now*6.)));
       float depth=sat(.62-.006*v.y+.36*top+.21*(fold-.4));
       outCol=mix(vec3(.008,.095,.137),vec3(.23,.83,.95),depth*depth);
       outCol*=.92+.13*fabric+.14*(patina-.63);
       outCol+=vec3(.53,.91,1.)*(.49*rim*sat(top)+.24*gleam+.17*filigree);
       float reach=1.-smoothstep(26.,85.,fire);
       outCol=mix(outCol,vec3(1.,.52,.15),sat(reach*lantern*1.62));
       outCol+=vec3(1.,.72,.33)*.49*rim*lantern;
       if(light)outCol*=vec3(.67,.71,.77);
     }
     outCol*=a.a;
   }
   // Constrain the bloom to individual hot flecks and their contact
   // patches. The space around the constellation remains transparent.
   float ember=max(0.,soft.r-soft.b)+.4*max(0.,nearB.r-nearB.b);
   float ice=max(0.,soft.b-soft.r)+.35*max(0.,nearB.b-nearB.r);
   vec3 halo=hot*(.44*ember+.87*exp(-fire*.11)*shimmer)+cool*(.16*ice);
   float band=noise(vec2(p.x*.05+p.y*.07,p.y*.09+.24*now));
   float dusk=(1.-smoothstep(41.,63.,r+band*8.))*(.26+.33*band);
   dusk*=smoothstep(1.,29.,p.y)*(1.-smoothstep(94.,115.,p.y));
   float skyAlpha=light?.09*dusk:dusk;
   if(light)halo*=.47;
   vec3 bg=mix(vec3(.012,.066,.097),vec3(.012,.26,.35),band*.83)*skyAlpha+halo;
   return vec4(outCol+(1.-a.a)*bg,a.a+(1.-a.a)*sat(skyAlpha+max(halo.r,halo.b)));
 }

 vec4 outerCut(vec2 uv, float t, vec2 p, float u){
   // An orange point collapses, rebounds in blue and launches an
   // irregular corona. Radial refraction travels with the shock front.
   vec2 q=p-vec2(45.,10.);
   float a=atan(q.y,q.x),r=length(q);
   float k=smoothstep(.115,1.,u);
   float flash=4.*u*(1.-u);
   float turb=noise(p*.134+vec2(0.,u*3.));
   float tongues=noise(vec2(a*11.,u*3.));
   float edge=r-(202.*pow(k,1.41))+(turb*4.+tongues*11.-7.)*flash;
   float tail=streak(edge,.072);
   vec2 dir=q/max(r,.001);
   vec2 src=uv-dir*(.082*tail*flash);
   vec4 prev=layer(prevMap,src,before,1.);
   vec4 live=outerLayer(liveMap,uv+dir*tail*flash*.022,t);
   vec4 col=mix(live,prev,smoothstep(-1.6,1.6,edge));
   vec3 c=mix(vec3(1.,.37,.064),vec3(.09,.55,1.),smoothstep(.09,.27,u));
   float rays=pow(hash(vec2(floor(a*73.),.43)),5.);
   float stream=tail*(.46+.27*turb+.59*rays);
   float lens=streak(q.y,1.2)*exp(-abs(q.x)*.034)*streak(u-.236,12.);
   float mask=1.-smoothstep(76.,103.,length(p-vec2(60.,76.)));
   col=energy(col,c,(stream+.43*streak(edge+7.,.21))*flash*mask);
   col=energy(col,vec3(.75,.94,1.),(1.33*streak(edge,.83)*mask+3.*lens)*flash);
   return col;
 }
`


