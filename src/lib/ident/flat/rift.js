// Two lengths of beaten gold, joined where the ear turns over. The open
// silhouette holds a blue eddy. No imported type or game emblems.
export const notes={
 idea:'蓝色菱晶收拢上一枚标志，两片金耳沿着火迹翻入，面甲在中间扣紧。菱晶下落成为领结，金字由中心向外铸成，边框的刻线最后亮起，一道反光从左到右扫过金字。',
 research:'对照 Pentagram 的十周年品牌设计和 Riot 美术师 T.J. Geisen 的金属绘制过程。字面采用几何结构，粗细均匀，S、R、A 各留一个凿出来的尖角。金属按抛光的金来画：天光、地平线的暗带和下方的反光，边上一道亮棱。魔法集中在兔耳围成的空隙里。',
 sources:['https://www.pentagram.com/work/league-of-legends','https://geistrock.artstation.com/projects/EVdoBK','https://www.riotgames.com/en/news/animation-league-legends-client']
}
const gold='#dea74d', shade='#94511e', side='#46210f', white='#ffe6a0', azure='#11ccee', sea='#084c68'
// Capitals on a height of 100. Even strokes, clean cut ends, and one drawn-out spur
// where the chisel left the corner of S, R and A.
const title=[
 'M36-28L33-55L14-52C-23-56-39-42-39-23C-39-3-23 4-6 10C8 15 14 18 14 25C14 32 7 34-3 34C-16 34-27 29-36 20L-45 47L-24 50C-17 52-10 53-1 53C27 53 40 40 40 21C40 2 27-6 8-13C-6-18-13-21-13-26C-13-32-6-34 3-34C15-34 26-33 36-28Z',
 'M0-53C34-53 53-31 53 0C53 31 34 53 0 53C-34 53-53 31-53 0C-53-31-34-53 0-53ZM0-31C-18-31-28-19-28 0C-28 19-18 31 0 31C18 31 28 19 28 0C28-19 18-31 0-31Z',
 'M-55-51H3C30-51 45-38 45-17C45-2 37 9 23 14L51 51H20L-3 18H-14V51H-39V-36ZM-14-30V-2H0C12-2 19-7 19-16C19-25 12-30 0-30Z',
 'M-28-51H15L56 51H28L20 31H-19L-26 51H-54L-14-36ZM1-22L-12 13H14Z'
]
// The second line: the same cut, with a waist in every stem.
const small=[
 'M32-27L25-49C15-52 6-53-1-53C-23-53-35-41-35-24C-35-6-21 1-5 7C9 12 16 16 16 24C16 32 8 36-2 36C-14 36-25 32-34 24L-37 44C-27 50-15 53-1 53C23 53 37 41 37 22C37 4 24-4 7-10C-7-15-14-19-14-26C-14-33-7-36 2-36C13-36 23-33 32-27Z',
 'M-42-51H42L38-28L29-34H11L9 0L12 51H-12L-9 0L-11-34H-29L-38-28Z',
 'M-43-51H-19L-21-5C-21 23-13 34 2 34C17 34 23 23 23-5L20-51H42L40-3C40 36 25 53-1 53C-28 53-41 37-41 6Z',
 'M-43-51H-5C28-51 46-31 46 0C46 31 28 51-5 51H-43L-40 0ZM-20-33V33H-6C14 33 24 21 24 0C24-21 14-33-6-33Z',
 'M-12-51H12L9 0L12 51H-12L-9 0Z',
 'M0-53C33-53 52-31 52 0C52 31 33 53 0 53C-33 53-52 31-52 0C-52-31-33-53 0-53ZM0-35C-20-35-30-21-30 0C-30 21-20 35 0 35C20 35 30 21 30 0C30-21 20-35 0-35Z'
]
// Six panes of the inked impression fold into the knot. This is also
// the entry for browsers with Canvas only.
export const overlap=.281
export const legibleAt=.6
export const rest=.85
export function enter2d(c,from,to,k){
 const w=c.canvas.width
 const fold=Math.pow(1-k,1.53)
 c.save()
 c.translate(w*.5,w*(.34+.065*k))
 for(let i=0;i<6;i++){
   c.save()
   const a=i*Math.PI/3
   c.rotate((i%2?1:-1)*k*1.26)
   c.scale(.13+.87*fold,fold)
   c.beginPath()
   c.moveTo(0,0);c.arc(0,0,w,a,a+1.052);c.closePath()
   c.clip()
   c.globalAlpha=1-k*k
   c.drawImage(from,-.5*w,-.34*w)
   c.restore()
 }
 c.restore()
 c.drawImage(to,0,0)
}
export function paint({c,fill,stroke,seg,at,cut,oval,arc,clip,fade,shine,fract,s,type,dash},t,now){
 const unit=c.canvas.width/800
 c.setTransform(unit,0,0,unit,0,0)
 c.lineJoin='miter';c.miterLimit=3.5
 const {sin,cos,PI,sqrt}=Math
 const swing=s(t,.112,.367)
 const bounce=sin(PI*s(t,.35,.486))
 const strike=sin(PI*s(t,.381,.619))
 const charge=s(t,.094,.25)*(1-s(t,.37,.52))
 const arrival=s(t,.042,.202)
 const flash=sin(PI*s(t,.482,.817))
 const blade='M0-37L20-2L0 38L-21-2Z'
 // Three distinct strands follow each moving ear. Sample the locus of
 // the outside tip, and taper the width to zero at both ends.
 function streamer(path,col,w){
   if(w<.15)return
   const front=new Path2D(),back=[]
   let a=path(0)
   for(let j=1;j<=38;j++){
     const v=j/38,b=path(v),dx=b[0]-a[0],dy=b[1]-a[1]
     const inv=w*Math.pow(sin(PI*v),.83)*(.34+.92*v)/Math.max(.01,sqrt(dx*dx+dy*dy))
     if(j===1)front.moveTo(...a)
     front.lineTo(b[0]-inv*dy,b[1]+inv*dx)
     back.push([b[0]+inv*dy,b[1]-inv*dx])
     a=b
   }
   for(const q of back.reverse())front.lineTo(...q)
   front.closePath();fill(front,col)
 }
 const ring=s(t,.045,.33)*(1-s(t,.339,.586))
 for(const dir of [-1,1]){
   for(let j=0;j<3;j++){
     streamer(v=>{
       const a=2.58-5.68*s(t-(1-v)*.154,.052,.41)+j*.095
       const r=132+165*v+14*sin(a*3+j*.72)+j*9
       return [400+dir*r*cos(a),278+.762*r*sin(a)+37*(1-v)]
     },[sea,azure,white][j],[29,11,3.4][j]*ring)
   }
 }
 // Blue currents keep flowing through negative space after the
 // metal has seated. Torsion stops first at the tip and then at the base.
 if(t>.15)at(400,241,-.53*now+1.29*(1-swing),()=>{
   for(let j=0;j<3;j++)at(0,0,2.094*j,()=>{
     at(0,0,.11*sin(now*11+j*2.094),()=>{
       const tail='M40-189Q189-157 191-6Q179-120 64-143L85-153Q14-169-50-144Q-15-177 76-173Z'
       fill(tail,sea)
       fill('M56-175Q151-157 175-73Q146-129 104-135L122-134Z',azure)
       stroke('M-23-171Q99-207 168-102',azure,2.6)
       arc(0,0,196,-1.17,-.47,sea,2.3)
       stroke('M-55-144Q6-186 64-169L38-162Q102-169 153-106',azure,1.8)
     },.91+.11*sin(16*now+j)+.35*bounce,.93+.04*cos(11*now+j))
   })
 },.12+.88*s(t,.15,.391))
 // Build the two large gold plates along different arcs.
 at(399,241+9*bounce,.027*sin(4.4*now),()=>{
   if(t>.097){
   const left=s(t,.097,.346),right=s(t,.152,.384)
   at(-56-151*(1-left),-64+92*(1-left),-2.67*(1-left)+.23*bounce,()=>{
     const ribbon='M31-36C-86-178-208-73-196 39Q-174 145-103 193Q-121 110-74 51Q-45 8-4 6Z'
     cut(()=>stroke(ribbon,gold,18))
     fill(ribbon,gold)
     clip(ribbon,()=>{
       fill('M-122 206Q-166 39-73-16L-95-3Q-72-39-31-42L14-26L17 70Z',shade)
       fill('M-115 169Q-186 66-112-16Q-158 64-115 169Z',white)
       fill('M-198 67Q-198-27-113-70L-141-44Q-190-1-168 102Z',white)
     })
     cut(()=>fill('M-115 147Q-153 35-67-12L-87 11L-66 0Q-118 69-115 147Z'))
   },left)
   at(78+115*(1-right),-56+59*(1-right),2.265*(1-right)-.17*bounce,()=>{
     const ear='M-45-19C41-150 164-130 177 3Q188 105 82 191L97 133Q105 89 66 43L23 4Z'
     cut(()=>stroke(ear,gold,18));fill(ear,gold)
     clip(ear,()=>{
       fill('M-28-20Q73-91 127 3L142 43L111 85L121 123L87 197L57 88Z',shade)
       fill('M-26-33C43-132 157-110 163 13Q126-128-26-33Z',white)
       fill('M87 177Q175 23 65-39L28-10L94 79L90 115Z',gold)
       cut(()=>fill('M17-26Q142-71 127 75L107 135L112 61Q87-1 17-26Z'))
     })
   },right)
   }
   if(t>.192){
   const head='M-124-24C-108-125 68-143 116-60C157 9 99 95 5 125C-91 103-136 47-124-24Z'
   // The face arrives as interlocking pieces, with the eye sockets
   // already hollow. The open angular cut becomes the small forehead inlay.
   const face=s(t,.192,.365)
   const enamel=()=>{
     cut(()=>{fill(head);stroke(head,gold,26)})
     fill(head,gold)
     clip(head,()=>{
       fill('M-121 21Q-86 79-21 88L5 105L16 83Q90 70 116 9Q110 105 0 149Z',shade)
       fill('M-116-38Q-56-129 59-89Q-58-106 -116-38Z',white)
       cut(()=>fill('M-25 -123L-4-87L-16-92L-2-54L18-94L6-89L29-119Z'))
       fill('M-2-69L-10-100H5Z',azure)
     })
   }
   const panel=dir=>{
     const boundary=dir<0?'M-172-157H18L-14-57L21 16L-13 64L18 154H-172Z':'M170-157H18L-14-57L21 16L-13 64L18 154H170Z'
     at(dir*113*(1-face),-27*(1-face),dir*(1-face)*.857,()=>clip(boundary,()=>{
       enamel()

       cut(()=>oval(dir*54,-2,43.4,43.4))
     }),.52+.48*face)
   }
   const rim=1+.049*bounce
   at(0,0,0,()=>{
     if(face<1){panel(-1);panel(1)}
     else{
       enamel()
     }
     if(face>.935){
       for(const j of [-1,1])at(54*j,-2,.13*j,()=>{
         cut(()=>oval(0,0,43.4,43.4))
         const index=s(t,.33,.49)
         arc(0,0,35.4,-2.6,-2.6+2.9*index,sea,3)
         at(0,0,(1-index)*j*1.57,()=>{
           fill('M-22-11L-11-22L0-11L11-22L22-11L10 0L22 11L11 22L0 10L-11 22L-22 11L-10 0Z',gold)
         },s(t,.338,.398)+.38*bounce)
       })
     }
   },rim)
   }
   // Bow folds out of the narrow side facets of the falling gem.
   if(t>.376){
     const snap=s(t,.376,.492)
     at(0,150,-.015,()=>{
     const folded='M-18 0L-102-33L-72 5L-82 33Z'
     at(0,0,0,()=>{cut(()=>stroke(folded,gold,15));fill(folded,gold)})
     at(0,0,0,()=>{cut(()=>stroke(folded,gold,15));fill(folded,gold)},-1,1)
     fill('M-24 0L-85-17L-72 5ZM24 0L85-17L72 5Z',white)
     },snap+.21*strike,snap)
   }
 })
 // Jewel catches the blue fire and drops into the notch.
 const gemFall=s(t,.204,.429)
 const knotY=282+109*gemFall+9*bounce
 if(arrival>0){
   at(400,knotY,0,()=>{
     const setting='M0-20L16 0L0 30L-16 0Z'
     cut(()=>stroke(setting,gold,18));stroke(setting,gold,7);fill(setting,azure)
     fill('M-15 0L0 4V30Z',sea)
     fill('M-3-18L-12-1L1 2Z','#90f5ff')
     fade(charge,()=>stroke('M-23 1L0-33L23 1L0 44Z',white,1.3))
   },arrival*(1+2.528*charge))
 }
 // Hand-drawn frame segments appear along the arc, one crease at a time.
 const crest=s(t,.422,.68)
 for(const sign of [-1,1])at(400,240,0,()=>{
   const path='M8-192L99-192L177-148L207-148L268-79L268 31L243 67L243 83L196 128L154 137L124 162'
   fade(.99*crest,()=>{
     dash(path,684,crest,gold,4.2)
     dash('M144-180L218-180L283-101V-66M269 61L213 136L176 146L145 169',312,crest,white,2.13)
     at(268,34,.07,()=>{fill(blade,gold);cut(()=>fill('M0-16L9 0L0 17L-9 0Z'));fill('M0-12L6 0L0 12L-6 0Z',azure)},.59*crest)
     fill('M254-90L264-82V-9L255-53Z',gold)
   })
 },sign,1)
 // Each side of the knot casts a blue metal shaving into the type.
 for(const sign of [-1,1]){
   const trace=s(t,.368,.594)
   streamer(v=>{
     const u=trace*v
     return [400+sign*(331*u-83*sin(4.28*u)*(1-u)),388+248*u+63*sin(3.85*u)]
   },azure,17*strike)
 }
 // The word is one lockup. A full-size inlay catches the current,
 // then the lower register rises to strike the four upper letters.
 const cast=s(t,.384,.592)
 const lift=1-s(t,.401,.545)
 const stamp=sin(PI*s(t,.522,.647))
 const rise=s(t,.467,.572)
 if(t>.289){
   at(400,599,0,()=>{
     c.translate(-400,-599)
     const flare=s(t,.306,.43)
     const glint=1-s(t,.56,.661)
     title.forEach((d,i)=>{
       const pos=[138,295,474,646][i]
       at(pos,558-61*lift+5*stamp,0,()=>{
         fade(.93*flare*glint,()=>{
           stroke(d,sea,5.4)
           stroke(d,azure,2.3)
         })
         if(cast<=0)return
         if(cast<1){
           const front=new Path2D()
           front.moveTo(-72,73)
           for(let x=-72;x<=72;x+=3){
             const lower=65-148*cast+.075*Math.abs(pos+x*1.44-400)+1.8*sin(.052*(pos+x*1.44)+t*19)
             front.lineTo(x,lower)
           }
           front.lineTo(72,73)
           clip(front,()=>fill(d,gold))
           clip(d,()=>stroke(front,white,5.5))
         }else{
           // The plate is thick: its lower side stays in shadow.
           at(1.2,3.4,0,()=>fill(d,side))
           fill(d,gold)
         }
       },1.44,1.5)
     })
     fade(rise,()=>small.forEach((d,i)=>{
       at([178,271,366,463,543,627][i],706+46*(1-rise)-5*stamp,0,()=>{
         at(1.6,8,0,()=>{fill(d,side);stroke(d,side,5)})
         fill(d,gold);stroke(d,gold,3.5)
       },.5)
     }))
     fade(stamp,()=>{
       const velocity=327*rise
       for(const side of [-1,1])at(400,646,0,()=>{
         at(velocity,0,0,()=>fill('M0 0L-95 -4L-253 0L-81 4Z',azure))
       },side,1)
     })
   },1-.18*lift+.027*stamp)
 }
 const f=s(t,.48,.84)*PI*2
 fade(flash,()=>{arc(295,558,36,f-.43,f+.28,azure,4.2);shine(295+36*cos(f),558+39*sin(f),13,white)})
 // Escape velocity of the shards depends on their position on each plate.
 for(let i=0;i<76;i++){
   const side=i%2?-1:1
   const phase=(now-.34-.22*fract(.618*i))/.386
   if(phase<=0||phase>=1)continue
   const a=-1.86+fract(i*.716)*3.59,r=(116+172*fract(i*.258))*(1-(1-phase)**3)
   const dx=cos(a)*r+76
   const dy=sin(a)*r*.84+phase*phase*42
   fade(1-phase,()=>at(400+side*dx,331+dy,a*side+phase*2,()=>fill('M-5-1L2 -14L4 3L0 13Z',i%3?azure:white),.35+.72*fract(.437*i)))
 }
 // Small seal above the arch remains the only high point at rest.
 if(crest>.02)at(400,48,0,()=>{
   fill('M0 -26L14 0L0 24L-14 0Z',gold)
   fill('M0 -14L7 0L0 14L-7 0Z',azure)
 },crest)
}
export const shader=`
// Polished gold from its darkest reflection to the glint.
vec3 gilt(float v){
 vec3 g=mix(vec3(.105,.036,.012),vec3(.46,.225,.062),smoothstep(0.,.3,v));
 g=mix(g,vec3(.83,.545,.2),smoothstep(.24,.56,v));
 g=mix(g,vec3(.99,.81,.44),smoothstep(.52,.78,v));
 return mix(g,vec3(1.,.975,.82),smoothstep(.78,1.05,v));
}
vec4 riftLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float magic=step(c.r+.14,c.b);
 float fit=log2(res/600.);
 float word=step(474.,p.y),low=step(660.,p.y);
 // The narrow chisel cut along every edge, and the slow swell of the plate behind it.
 vec2 edge=slope(tex,uv,1.2+fit)+.8*slope(tex,uv,2.1+fit);
 vec2 swell=slope(tex,uv,3.6+fit)*.22+slope(tex,uv,5.2+fit)*1.25;
 vec2 key=vec2(-.5,-.866);
 float bevel=smoothstep(.16,.62,length(edge));
 float rake=dot(edge/max(length(edge),.02),key);
 // Strokes of the brush run down to the right, wear gathers in patches.
 vec2 along=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6);
 float stroke=noise(along*vec2(.008,.041)+7.);
 float hair=noise(along*vec2(.026,.93));
 float wear=noise(p*.021+3.)*.6+.4*noise(p*.07);
 float nick=smoothstep(.84,.93,noise(along*vec2(.018,.74)))*smoothstep(.5,.72,wear);
 float focus=length(p-vec2(400.,391.));
 float impact=streak(t-.395,25.);
 float chase=streak(focus-(t-.354)*1550.,.023)*smoothstep(.35,.55,t);
 // After the word has set, one long reflection crosses the metal from the left.
 float line=p.x+.46*p.y;
 float round_=lap(0.,1.7),sweep=mix(60.,1330.,smoothstep(.6,.97,round_));
 float gleam=streak(line-sweep,.017)+.4*streak(line-90.-sweep,.035);
 gleam*=smoothstep(.6,.66,round_)*(1.-smoothstep(.93,.98,round_));
 // Lettering: open sky above, a dark horizon low in the letter, floor light under it.
 float v=mix((p.y-481.)/153.,(p.y-680.)/52.,low);
 float dusk=v+.09*(stroke-.5)-.035*sin(p.x*.012);
 float depth=word*(1.-smoothstep(.2,.36,c.g));
 float front=mix(.9,.5,smoothstep(.0,.7,dusk))-.17*smoothstep(.6,.7,dusk)+.3*smoothstep(.76,1.06,dusk);
 // Emblem: the painted planes set the tone, the swell bends the same horizon around them.
 float plane=smoothstep(.34,.86,c.g);
 float h=dot(swell,vec2(-.34,-1.))+.0011*(241.-p.y)+.1*(stroke-.5)+.035*sin(5.*now+p.x*.011);
 float body=.13+.62*plane+.24*smoothstep(-.1,.5,h)-.12*streak(h+.13,8.)+.12*smoothstep(-.3,-.62,h);
 float tone=mix(body,front,word);
 tone+=.13*(stroke-.5)+.05*(hair-.5)-.1*smoothstep(.6,.86,wear);
 tone+=mix(.27,.4,word)*gleam+.45*chase+.3*impact;
 tone=mix(tone,.07+.12*(stroke-.3)+.25*gleam,depth);
 vec3 metal=gilt(tone);
 vec3 facet=gilt(.46+.62*rake+.1*(hair-.5)+.35*gleam+.3*chase);
 metal=mix(metal,facet,bevel*(.94-.7*depth));
 metal=mix(metal,gilt(tone+.3),nick*(1.-bevel)*.55);
 float flame=sin(atan(p.y-241.,p.x-400.)*5.+now*9.+4.*noise(p*.032));
 vec3 blue=mix(vec3(.006,.095,.23),vec3(.04,.87,1.),sat(c.g*1.15+.18*flame+.33*bevel));
 blue+=vec3(.5,.42,.3)*smoothstep(.55,1.,rake)*bevel;
 vec3 fire=textureLod(tex,uv,4.82).rgb;
 float rim=max(0.,fire.b-fire.r*.74);
 if(light){metal*=vec3(.76,.61,.42);blue*=vec3(.28,.61,.79);}
 // Blue-white discharge hugs the cut edge of the metal instead of
 // passing a generic glare across the entire canvas.
 float beam=streak(p.x-400.,.02)*streak(p.y-391.,.03);
 float pin=streak(p.x-400.,.05)*streak(p.y-386.,.007);
 float fumes=max(0.,fire.b-fire.r*.94)*(.72+.37*flame);
 vec3 plate=mix(metal,blue,magic);
 plate+=vec3(.38,.65,.83)*chase*(.16+1.1*bevel);
 // Magic lights the gold beside it from below.
 plate+=vec3(.0,.3,.42)*rim*(1.-magic)*(.12+.8*bevel*max(0.,-rake));
 vec4 stamp=vec4(a.a*plate,a.a);
 stamp=energy(stamp,vec3(.016,.51,1.),(rim*.74+fumes*.84)*(1.-a.a));
 float splash=.92*impact*(beam+.57*pin);
 float fleck=streak(p.y-390.,.33)*streak(p.x-400.,.005);
 return energy(stamp,vec3(.44,.96,1.),(splash+fleck*impact)*smoothstep(0.,.16,min(uv.x,1.-uv.x)));
}
vec4 riftCut(vec2 uv,float t,vec2 p,float k){
 vec4 mark=riftLayer(liveMap,uv,t);
 vec2 pivot=vec2(.5,.3525);
 vec2 v=uv-pivot;
 float turn=atan(v.y,v.x);
 float f=3.14159265/3.;
 float radial=floor((turn+f*.5)/f);
 float dir=2.*mod(radial,2.)-1.;
 float coil=smoothstep(.001,.885,k);
 float a=dir*coil*.63;
 vec2 facet=mat2(cos(a),-sin(a),sin(a),cos(a))*v;
 vec2 q=facet/max(vec2(.025),vec2(1.-coil*.964,1.-coil*.95))+pivot;
 float cut=smoothstep(.004,.12,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));
 vec4 beforePlate=textureLod(prevMap,q,0.);
 float l=dot(beforePlate.rgb,vec3(.26,.62,.12));
 beforePlate.rgb=mix(beforePlate.rgb,l*vec3(.12,.68,1.25),coil);
 float chisel=streak((abs(fract(turn/f+.5)-.5)-.5)*length(v),179.);
 beforePlate=energy(beforePlate,vec3(.1,.78,1.),chisel*coil*4.*beforePlate.a);
 beforePlate*=mix(1.,cut,coil)*(1.-smoothstep(.59,.911,k));
 vec4 print=mark+(1.-mark.a)*beforePlate;
 float draw=1.-smoothstep(.62,.963,k);
 float focus=streak(v.x,.16*800.)*streak(v.y,.012*800.)+streak(v.x,10.)*streak(v.y,118.);
 return energy(print,vec3(.21,.81,1.),focus*coil*draw*smoothstep(.0,.145,uv.y));
}
`
