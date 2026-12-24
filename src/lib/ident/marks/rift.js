// Two lengths of beaten gold, joined where the ear turns over. The open
// silhouette holds a blue eddy. No imported type or game emblems.
export const notes={
 idea:'蓝色菱晶收拢上一枚标志，两片金耳沿着火迹翻入，面甲在中间扣紧。菱晶下落成为领结，金字由中心向外铸成，边框的刻线最后亮起。',
 research:'对照 Pentagram 的十周年品牌设计和 Riot 美术师 T.J. Geisen 的金属绘制过程。字面采用厚几何结构，削薄内角，给 S 和 A 留出向外的尖端。魔法集中在兔耳围成的空隙里。',
 sources:['https://www.pentagram.com/work/league-of-legends','https://geistrock.artstation.com/projects/EVdoBK','https://www.riotgames.com/en/news/animation-league-legends-client']
}
const gold='#dea74d', shade='#94511e', white='#ffe6a0', azure='#11ccee', sea='#084c68'
const title=[
 'M-66 51Q-34 76 9 76C89 76 94-5 20-21C-3-27-18-28-18-38C-18-52 12-57 55-31L55-66Q25-82-3-80C-79-79-82 1-15 14C12 20 22 21 22 31C22 46-11 53-57 19Z',
 'M0-80C-104-80-105 78 0 78C104 78 104-80 0-80M0-44C46-44 46 42 0 42C-46 42-46-44 0-44Z',
 'M-66 76V-66L-74-78H-3C69-78 77-6 33 16L77 76H24L-16 19H-22V76ZM-22-44V-10H-5C19-10 18-44-5-44Z',
 'M-83 76L-22-68L-27-78H18L83 76H36L26 49H-30L-40 76ZM-18 16H14L-2-27Z'
]
// Six panes of the inked impression fold into the knot. This is also
// the entry for browsers with Canvas only.
export const overlap=.281
export const legibleAt=.6
// The etched perimeter already occupies the six vertices of the studio
// mark. Let the centre jewel open the final cut without moving that rim.
export function returnToStudio(c,outgoing,original,k,day){
 const scale=c.canvas.width/800
 c.scale(scale,scale)
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 const u=ease((k-.025)/.745),r=397*u,y=398
 const b=day?'#14385b':'#86eaff'
 c.save()
 c.beginPath();c.rect(0,0,800,542);c.clip()
 c.drawImage(outgoing,0,0,800,800)
 const diamond=new Path2D()
 diamond.moveTo(400,y-r*1.41);diamond.lineTo(400+r,y)
 diamond.lineTo(400,y+r);diamond.lineTo(400-r,y);diamond.closePath()
 c.save();c.clip(diamond)
 c.clearRect(0,0,800,550)
 c.drawImage(original,0,0,800,800)
 c.restore()
 c.clip(new Path2D('M400 75L596 186V406L400 517L204 406V186Z'))
 const gleam=Math.sin(u*Math.PI)
 c.globalAlpha=gleam;c.lineWidth=6*gleam;c.strokeStyle=b
 c.shadowColor=azure;c.shadowBlur=15*scale;c.stroke(diamond)
 c.restore()
 // Letter faces close to a hairline, then open at the cap height
 // of the unadorned signature.
 const fold=ease((k-.185)/.726),cut=fold<.5
 const base=655+11*fold
 c.save()
 c.translate(400,base)
 c.scale(1+.08*Math.sin(fold*Math.PI),Math.abs(1-2*fold)**.59)
 c.translate(-400,-base)
 c.beginPath();c.rect(0,542,800,258);c.clip()
 c.drawImage(cut?outgoing:original,0,0,800,800)
 c.restore()
 const lit=Math.sin(fold*Math.PI)**4
 c.globalAlpha=lit;c.fillStyle=b
 c.beginPath();c.moveTo(166,base);c.lineTo(400,base-6);c.lineTo(634,base)
 c.lineTo(400,base+6);c.closePath();c.fill()
}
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
export function paint({c,fill,stroke,seg,at,cut,oval,arc,clip,fade,shine,fract,s,type,dash},t){
 const unit=c.canvas.width/800
 c.setTransform(unit,0,0,unit,0,0)
 c.lineJoin='miter';c.miterLimit=3.5
 const {sin,cos,PI,sqrt}=Math
 const swing=s(t,.112,.367)
 const bounce=sin(PI*s(t,.35,.486))
 const strike=sin(PI*s(t,.381,.619))
 const release=s(t,.823,1.)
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
 // The last engraving returns the studio hexagon to its own coordinates.
 if(release>0)for(const side of [-1,1])at(400,296,0,()=>{
   const seal='M0 221L196 110V-110L0-221'
   dash(seal,676,release,gold,7)
   dash(seal,676,release*release,azure,3.2)
   fade(release,()=>fill('M187-109L196-134L204-109L196-84Z',white))
 },side,1)
 c.save()
 c.translate(400,241+55*release)
 c.scale(1-.306*release,1-.306*release)
 c.translate(-400,-241)
 // Blue currents keep flowing through negative space after the
 // metal has seated. Torsion stops first at the tip and then at the base.
 if(t>.15)at(400,241,-.53*t+1.29*(1-swing)-.81*release,()=>{
   for(let j=0;j<3;j++)at(0,0,2.094*j,()=>{
     at(0,0,.11*sin(t*11+j*2.094),()=>{
       const tail='M40-189Q189-157 191-6Q179-120 64-143L85-153Q14-169-50-144Q-15-177 76-173Z'
       fill(tail,sea)
       fill('M56-175Q151-157 175-73Q146-129 104-135L122-134Z',azure)
       stroke('M-23-171Q99-207 168-102',azure,2.6)
       arc(0,0,196,-1.17,-.47,sea,2.3)
       stroke('M-55-144Q6-186 64-169L38-162Q102-169 153-106',azure,1.8)
     },.91+.11*sin(16*t+j)+.35*bounce,.93+.04*cos(11*t+j))
   })
 },.12+.88*s(t,.15,.391)-.32*release)
 // Build the two large gold plates along different arcs.
 at(399,241+9*bounce-6*release,.027*sin(4.4*t),()=>{
   if(t>.097){
   const left=s(t,.097,.346),right=s(t,.152,.384)
   at(-56-151*(1-left),-64+92*(1-left),-2.67*(1-left)+.23*bounce-.13*release,()=>{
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
   at(78+115*(1-right),-56+59*(1-right),2.265*(1-right)-.17*bounce+.164*release,()=>{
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
 const knotY=282+109*gemFall+9*bounce-6*release
 if(arrival>0){
   at(400,knotY,0,()=>{
     const setting='M0-20L16 0L0 30L-16 0Z'
     cut(()=>stroke(setting,gold,18));stroke(setting,gold,7);fill(setting,azure)
     fill('M-15 0L0 4V30Z',sea)
     fill('M-3-18L-12-1L1 2Z','#90f5ff')
     fade(charge,()=>stroke('M-23 1L0-33L23 1L0 44Z',white,1.3))
   },arrival*(1+2.528*charge+.44*release))
 }
 // Hand-drawn frame segments appear along the arc, one crease at a time.
 const crest=s(t,.422,.68)*(1-s(t,.822,.973))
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
 c.restore()
 // The word is one lockup. A full-size inlay catches the current,
 // then the lower register rises to strike the four upper letters.
 const cast=s(t,.384,.592)
 const lift=1-s(t,.401,.545)
 const stamp=sin(PI*s(t,.522,.647))
 const rise=s(t,.467,.572)
 if(t>.289){
   at(400,599+34*release,0,()=>{
     c.translate(-400,-599)
     const flare=s(t,.306,.43)
     const glint=1-s(t,.56,.661)
     title.forEach((d,i)=>{
       const pos=[145,305,469,634][i]
       at(pos,558-61*lift+5*stamp,0,()=>{
         fade(.93*flare*glint,()=>{
           stroke(d,sea,8)
           stroke(d,azure,3.3)
         })
         if(cast<=0)return
         if(cast<1){
           const front=new Path2D()
           front.moveTo(-112,109)
           for(let x=-112;x<=112;x+=4){
             const lower=96-219*cast+.075*Math.abs(pos+x-400)+2.7*sin(.052*(pos+x)+t*19)
             front.lineTo(x,lower)
           }
           front.lineTo(112,109)
           clip(front,()=>fill(d,gold))
           clip(d,()=>stroke(front,white,8))
         }else fill(d,gold)
       },.949,1)
     })
     at(400,718+46*(1-rise)-5*stamp,0,()=>{
       fade(rise,()=>type('STUDIO',0,6,'900 84px Arial',gold,627,18))
     })
     fade(stamp,()=>{
       const velocity=327*rise
       for(const side of [-1,1])at(400,646,0,()=>{
         at(velocity,0,0,()=>fill('M0 0L-95 -4L-253 0L-81 4Z',azure))
       },side,1)
     })
   },1-.18*lift+.027*stamp-.396*release)
 }
 const f=s(t,.48,.84)*PI*2
 fade(flash,()=>{arc(305,558,36,f-.43,f+.28,azure,4.2);shine(305+36*cos(f),558+39*sin(f),13,white)})
 // Escape velocity of the shards depends on their position on each plate.
 for(let i=0;i<76;i++){
   const side=i%2?-1:1
   const phase=(t-.34-.22*fract(.618*i))/.386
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
vec4 riftLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float magic=step(c.r+.14,c.b);
 vec2 edge=slope(tex,uv,1.73)+.7*slope(tex,uv,2.57);
 vec2 n=normalize(edge+vec2(.0003));
 float bevel=smoothstep(.12,.73,length(edge));
 float brushed=noise(p*vec2(.048,.84));
 float pit=noise(p*.34+vec2(brushed,0.))*.41+noise(p*.11)*.39+.2*hash(floor(p));
 float scratch=smoothstep(.72,.9,noise(vec2((p.x+p.y*.72)*1.32,p.y*.038)))*step(.61,pit);
 float localY=mod(p.y-480.,170.)/170.;
 if(p.y<475.)localY=clamp(p.y/414.,0.,1.);
 float swivel=atan(p.y-241.,p.x-400.);
 float focus=length(p-vec2(400.,391.));
 float impact=streak(t-.395,25.);
 float surge=streak(t-.935,17.);
 float chase=streak(focus-(t-.354)*1550.,.023)*smoothstep(.35,.55,t);
 float sheen=streak(sin(2.*swivel+18.*t-5.)+.0028*focus,7.)*(1.-smoothstep(406.,513.,p.y));
 float sweep=.63*sheen+.87*chase+impact*.6;
 float reflectance=.75-.59*localY+.24*sweep+.081*brushed+.13*(pit-.54);
 reflectance+=.18*(c.g-.65)+.13*step(.83,c.g);
 vec3 bronze=mix(vec3(.56,.29,.078),vec3(1.,.864,.52),sat(reflectance));
 float rake=dot(n,vec2(-.526,-.85));
 vec3 facet=mix(vec3(.22,.084,.022),vec3(1.,.93,.67),sat(.44+.69*rake+.19*sweep+.094*brushed));
 bronze=mix(bronze,facet,bevel*.95);
 bronze+=.18*sweep*(bevel+scratch)-.18*scratch-.16*smoothstep(.74,.86,pit);
 float flame=sin(atan(p.y-241.,p.x-400.)*5.+t*9.+4.*noise(p*.032));
 vec3 blue=mix(vec3(.006,.095,.23),vec3(.04,.87,1.),sat(c.g*1.15+.18*flame+.33*bevel));
 vec3 fire=textureLod(tex,uv,4.82).rgb;
 float rim=max(0.,fire.b-fire.r*.74);
 if(light){bronze*=vec3(.76,.61,.42);blue*=vec3(.28,.61,.79);}
 // Blue-white discharge hugs the cut edge of the metal instead of
 // passing a generic glare across the entire canvas.
 float line=streak(p.x-400.,.02)*streak(p.y-391.,.03);
 float pin=streak(p.x-400.,.05)*streak(p.y-386.,.007);
 float fumes=max(0.,fire.b-fire.r*.94)*(.72+.37*flame);
 float combustion=chase*(.24+1.28*bevel);
 vec3 plate=mix(bronze,blue,magic);
 float end=smoothstep(.88,1.,t);
 plate=mix(plate,light?vec3(.08,.16,.24):vec3(.86,.951,1.),end*.63);
 plate+=vec3(.38,.65,.83)*combustion;
 vec4 stamp=vec4(a.a*plate,a.a);
 stamp=energy(stamp,vec3(.016,.51,1.),(rim*.74+fumes*(.84+surge))*(1.-a.a));
 float splash=(.92*impact+.66*surge)*(line+.57*pin);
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
