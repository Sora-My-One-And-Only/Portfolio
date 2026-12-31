// One line, two readings. The upward stroke starts in R and breaks out
// in the torn ear. The thin extremities are negatives cut in the ink.
export const notes={
 idea:'从走线开裂到纽扣特写，镜头后退，占满画面的红叉缩成兔子的右眼。红色 R 先落印，两旁的字晚一步咬合。负形里的黑枝倒长，退场时红墨和白墨分离。',
 research:'取重制版主视觉的枯林剪影、标题的窄长字面和局部红色。按 SORA 四个字的重心重新切字，画面只保留兔子、领结和字标。',
 sources:['https://www.capcom.co.jp/ir/english/news/pdf/e220603.pdf#page=2','https://www.playstation.com/en-us/games/resident-evil-4-remake/','https://blog.playstation.com/2023/03/22/ps5-creators-how-resident-evil-4-harnesses-ps5s-power/','https://store.steampowered.com/app/2050650/']
}
const chalk='#e2e6e2', red='#d3191a', umber='#891017'
const crown='M-152-62Q-138-127-61-147L-12-155L7-144L40-146Q119-130 155-57Q181 26 141 83L138 72L119 97L125 96Q83 143 7 146L-22 142L-43 146Q-116 128-148 71L-156 45L-149 52Q-175 9-152-62Z'
const split='M-177 -11L-102-38L-70-36L-23-78L-13-108L-73-139L-100-186L-66-147L-50-141L-66-173L-12-119L10-178L8-203L26-150L-6-87L44-112L66-139L56-117L105-131L54-103L32-81L-3-75L-56-31L-104-27Z'
const letters=[
 'M139 792V740L189 736V781L195 786H217L224 779V739L215 728L159 700L140 677V623L161 601H251L274 621V660L227 663V639L220 633H197L190 642V666L199 675L255 703L273 724V794L251 820H164Z',
 'M305 647L310 620L332 602H428L450 626V785L438 809L415 820H338L317 809L305 788ZM356 643V777L364 786H390L398 777V644L391 636H366Z',
 'M480 601H600L623 628V707L603 730L637 819H578L551 737H533V819H480ZM533 635V701H561L571 692V643L562 635Z',
 'M649 819L697 600H779L820 819H758L752 777H715L707 819ZM720 743H748L735 637Z'
]
// A branching fracture separates the two printed halves. There is then a
// dedicated close shot of the stitch. The camera pulls back from it, and the
// red cross that filled the frame turns out to be the right eye.
export const overlap=.163
export const legibleAt=.578
export const rest=.75
export function enter2d(c,prior,next,k){
 const w=c.canvas.width
 const seam=new Path2D('M632 0L574 184L601 260L477 397L442 530L491 562L420 792L313 960')
 const pull=Math.pow(Math.max(0,(k-.26)/.74),2)
 c.globalAlpha=Math.min(1,k*2.4)
 c.drawImage(next,0,0)
 c.scale(w/960,w/960)
 for(const side of [-1,1]){
   c.save()
   c.globalAlpha=1-pull
   c.translate(side*383*pull,side*103*pull)
   const part=new Path2D(seam)
   part.lineTo(side<0?0:960,960);part.lineTo(side<0?0:960,0);part.closePath()
   c.clip(part);c.drawImage(prior,0,0,960,960)
   c.strokeStyle='#b91b13';c.lineWidth=21*(1-pull);c.stroke(seam)
   c.restore()
 }
}
const buttonX='M-31 -23L-22-28L-3-9L22-31L31-24L9 0L30 22L23 29L0 8L-31 32L-27 20L-10 0Z'
export function paint({c,at,fill,stroke,seg,oval,clip,cut,fade,s,fract,type,crop,dash},t,now){
 const scale=c.canvas.width/960
 c.setTransform(scale,0,0,scale,0,0)
 c.lineJoin='miter';c.miterLimit=3
 const {sin,cos}=Math,mix=(x,y,k)=>x+(y-x)*k
 const hit=s(t,.158,.272),cutBack=1-hit
 // At rest the second jolt comes back after every pause, and the crack goes on breathing.
 // The shader keeps the same count.
 const idle=now-t,jolt=t+Math.min(.25,Math.max(0,2.4*(idle%1.7)-2.6))
 const second=(s(jolt,.766,.797)-s(jolt,.802,.858))*(idle?.6:1)
 const splitOpen=s(t,.34,.48)-.47*s(t,.51,.8)+.24*sin(4.6*idle)
 const recoil=s(t,.239,.271)-s(t,.271,.346)
 const tilt=-.145-.054*splitOpen+.21*recoil+.064*second
 const release=s(t,.862,.991)
 // The close shot shares its centre, turn and scale with the right eye.
 const close=1-s(t,.108,.236),settle=s(hit,.6,1)
 const eye=[487+72*cos(tilt)-3*sin(tilt),309+72*sin(tilt)+3*cos(tilt)]
 const zoom=1+cutBack*(2.5+.93*close)
 const stitch=()=>at(eye[0]-75*close,eye[1]+145*close,mix(-.16-.13*(1-close),tilt-.17,settle),()=>{
   // Ragged emulsion fills only the broken outer ring, preserving a
   // transparent negative between it and the red cross.
   fade(1-settle,()=>{
     fill('M-64-32Q-37-84 25-71L39-67L54-74L49-63Q86-44 84 1L81 18L98 3Q94 23 59 43L51 58L61 54Q32 80-17 70L-21 64L-35 76L-32 68Q-86 45-80-14L-69-33ZM-49-9C-53 25-19 59 15 48C62 33 58-23 30-41Q-22-69-49-9Z',chalk)
     cut(()=>fill('M-84 40L-66 29L-62-7L-76-24L-63-15L-59-26L-60 0L-50-2L-55-10L-42-16L-59 15L-60 39ZM40-86L35-57L13-41L14-50L-17-58L4-58L-4-67L21-56L29-65L19-77L31-72Z'))
     for(let n=0;n<12;n++){
       const f=fract(n*.175),a=fract(n*.384)*6.28
       const r=56+f*16
       const P=new Path2D()
       P.arc(0,0,r,a,a+.23+1.18*fract(n*.47))
       fade(.38+.6*f,()=>stroke(P,n%6?chalk:umber,.75+3.2*f))
       const x=cos(a)*r,y=sin(a)*r
       seg(x,y,x*1.31+y*.24,y*1.3-x*.21,chalk,.78)
     }
   })
   at(0,0,.09,()=>fill(buttonX,red),1.34-.34*settle)
   fade(1-settle,()=>{
     fade(.71,()=>stroke('M-41-31Q-55-2 -12 16Q11 24 43 77L77 84M-47-26Q-61-3-16 18M34-36Q55-73 82-72L101-91',red,1.22))
     stroke('M-38 38Q-11 31-4 46T38 42M-39-26Q-50-37-56-29',chalk,.89)
     at(.5,-.3,.008,()=>stroke('M-38-33L32 31M38-35L-31 37M-26-38L33 21',umber,1.3))
   })
 },zoom)
 if(t<.158){stitch();return}
 const snap=1-s(t,.217,.314)
 c.translate(484+6*second,372+7*second)
 c.scale(1-.042*recoil,1)
 c.translate(-484,-372)
 const thorn=s(t,.392,.704),whip=s(t,.302,.417)-s(t,.417,.57)
 // The broken perimeter has the weight of two scratches, never scenery.
 const rim='M130 515L94 436L103 378L87 328L104 260L116 248L95 209L121 238L161 160L155 128L170 144L208 120L251 73L239 100L339 69L357 50L351 65L431 47L340 75L276 99L259 113L223 124L205 145L178 156L180 185L173 169L128 246L156 229L118 260L101 333L114 390L109 444Z'
 crop(0,0,488,550*thorn,()=>fade(.66,()=>fill(rim,chalk)))
 crop(532,564-297*s(t,.296,.481),440,300,()=>{
 fill('M573 559L682 534L744 492L811 390L826 313L829 383L851 356L823 403L798 429L777 469L714 520L743 510L678 545Z',red)
 })
 // Broken branch tips shed splinters with the second jolt, never a particle halo.
 const debris=s(t,.31,.49)+s(jolt,.784,.944)
 for(let i=0;i<43;i++){
   const z=i<25?debris:debris-1
   if(z<=0||z>=1) continue
   const f=fract(i*.6389),a=5.56+1.7*fract(i*.393)
   const x=700+z*181*cos(a)*f,y=137+z*202*sin(a)*f+52*z*z
   fade((1-z)*.89,()=>at(x,y,a+z*4,()=>fill('M-17-1L-6-4L13 1L8 4Z',i%7?red:chalk),.22+.95*f))
 }
 // The paper around the eye is printed outwards from the ring while the camera backs off.
 const spread=s(t,.158,.262)
 const bare=()=>at(eye[0],eye[1],0,()=>{
   c.translate(-eye[0],-eye[1])
   head()
 },zoom)
 if(spread<1){
   const torn=new Path2D()
   for(let j=0;j<64;j++){
     const a=j*.0981748,r=(66*zoom+760*spread*spread)*(1+.13*sin(j*2.4)*sin(j*.71+3)-(j%7===3?.09:0))
     torn[j?'lineTo':'moveTo'](eye[0]-75*close+r*cos(a),eye[1]+145*close+r*sin(a)*.9)
   }
   torn.closePath()
   clip(torn,bare)
   stitch()
 }else{
   bare()
   if(cutBack>0)stitch()
 }
 // Left descender. Its lower edge is torn into a handful of fibres.
 function head(){at(487,309,tilt,()=>{
   at(-96,-65,-.057*splitOpen+.045*sin(5.2*idle)+.51*snap-.177*whip-.12*second,()=>{
     const drop='M11-34C-21-142-105-170-161-103L-171-84L-169-99C-224-31-183 109-237 206L-215 187L-218 213L-175 170L-188 198L-150 163L-152 183Q-103 147-96 39C-95 14-83-28-40-1Z'
     fill(drop,chalk)
     cut(()=>fill('M-203 205L-162 113L-162 55L-178 21L-175-28L-167 17L-150 30L-128-62L-147 74L-141 66L-139 33L-136 58L-110 17L-134 78L-168 151Z'))
     stroke('M-174 136L-179 62L-172 11M-225 166L-202 91',chalk,2.6)
   })
   at(94,-72,.114*splitOpen+.075*sin(3.7*idle)-.10+.77*(1-s(t,.214,.356))-.21*whip+.06*second+.16*release,()=>{
     const lash='M7 2Q46-91 121-87C197-83 234-78 287-136L264-91L281-100C264-28 216-1 164 3L198 9L97 19Q56 24 22 59Z'
     fill(lash,red)
     cut(()=>fill('M35 20L87-31L114 -33L164 -57L131-34L201-36L257-68L203-28L164-23L182-12L139-23L104-18L84-19Z'))
     fill('M87 -93L203-99L237-115L215-97L234-99L207-92Z',umber)
     seg(193,-93,240,-112,red,2)
   })
   cut(()=>stroke(crown,chalk,41));fill(crown,chalk)
   clip(crown,()=>{
     cut(()=>{
       crop(-187,-231,334*s(t,.267,.388),317,()=>at(0,-2,0,()=>fill(split),1,.91+splitOpen*.12))
       fill('M147 31L111 82L82 98L66 96L42 117L0 123L-12 142L-2 124L-36 121L-93 85L-67 110L-140 91L-78 119L-50 138L-53 174L20 169L74 133L122 90Z')
       fill('M-25-16L-11 32L-1 39L-11 54L-11 80L-26 109L-16 77L-18 48L-32 66L-19 41Z')
     })
     fade(splitOpen,()=>stroke('M-13-86L-2-113L10-127L21-154M-4-85L44-104L81-122',red,3))
   })
   for(const j of [-1,1])at(j*72,3,-.08*j,()=>{
     cut(()=>{oval(0,0,48,48);oval(0,0,55,55,chalk,3.4)})
     const color=j===1?red:chalk
     // The close shot supplies the right cross until it has come to rest here.
     at(0,0,j>0?.43*second:0,()=>fill(buttonX,color),j===1?(cutBack>0?0:1+.41*second):s(t,.225,.29))
   })
   // Bow turns into a ripped ribbon with two wisps coming unstuck.
   at(-25,188,.105-.4*whip,()=>{
     fill('M-19 -6L-130 -51L-116-23L-120 28L-93 19L-106 33L-54 16ZM19-8L126-41L111-25L125 40L75 17L97 33L22 7Z',chalk)
     fill('M-22-19L-1-23L17-14L17 14L-8 22L-22 9Z',red)
     fill('M-15 17L-69 78L-36 59L-39 72L-2 24Z',umber)
   })
 })}
 // Individually cut capitals leave three cold gaps in the word.
 letters.forEach((d,i)=>{
   const delay=[.311,.321,.217,.331][i]
   if(t<delay)return
   const z=1-s(t,delay,delay+.093)
   const register=second*(i===2?-22:3)
   const rise=s(t,delay+.053,delay+.267)
   fade(s(t,delay,delay+.032),()=>at((i-1.73)*24*z+register,[-52,45,-68,54][i]*z,0,()=>{
   if(z>0){
     fade(.42*z,()=>at(5*z,-30*z,0,()=>fill(d,umber)))
   }
   fill(d,i===2?red:chalk)
   if(i===3){
     clip(d,()=>cut(()=>crop(699,834-171*rise,140,209,()=>fill('M802 855L771 772L782 747L784 681L786 719L803 702L787 730L778 771L831 744L786 779L805 815Z'))))
     return
   }
   clip(d,()=>cut(()=>crop(72,826-272*rise,794,317,()=>at([184,392,522,753][i],818,[-.06,.17,-.105,.1][i],()=>{
     fill('M-22 42L-17-37L-39-61L-54-62L-74-101L-52-68L-34-63L-17-48L-17-77L-3-100L-26-132L-27-171L-16-136L1-113L12-169L3-180L-5-218L14-180L19-203L62-256L26-191L24-162L44-181L68-186L35-166L15-139L12-106L0-78L-4-39L26-79L57-90L78-130L62-84L34-70L8-22L31-33L-1-2L1 49Z')
   },i===2?1.14:i===0?-.54:.63,[.39,.77,1.06,.46][i]))))
   }))
 })
 crop(480-218*s(t,.442,.595),842,436*s(t,.442,.595),77,()=>type('S T U D I O',480,898,'bold 44px Arial',chalk,416,15.7))
 // These hairline forks start from the counters of O and R, then sink
 // into the gaps between the letters.
 const intrusion=s(t,.308,.481)*(1-s(t,.5,.666))+.61*second
 fade(intrusion,()=>{
   const reach=s(t,.303,.479)
   dash('M510 786L512 693L478 654L483 610L403 570L369 539M479 608L449 536L452 502M482 654L423 630L384 624',507,reach,umber,7)
   dash('M382 768L390 679L459 626L452 562L477 527L461 439M449 645L419 585L376 559',386,reach,chalk,3.5)
   seg(381,624,321,559,umber,1.6)
 })
 for(let i=0;i<51;i++){
   const v=fract(i*.179-now*.15),y=81+728*v,x=102+750*fract(i*.693)+15*sin(2*now+i)
   if(x>199&&x<777&&y>520)continue
   fade((.11+.27*fract(i*.754))*Math.min(1,14*v,14*(1-v)),()=>seg(x,y,x+cos(i)*2,y-2.3,i%5?chalk:red,1.5))
 }
}
export const shader=`
vec4 rescueLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*960.;
 vec4 a=textureLod(tex,uv,0.);
 float r=a.r/max(.001,a.a);
 float blood=smoothstep(.12,.45,r-a.g/max(.001,a.a));
 float grain=hash(floor(p*1.33));
 float salt=noise(p*.31);
 float lichen=noise(p*.064+salt*.45);
 float split=noise(p*vec2(.46,.028)+lichen*.63);
 float tear=smoothstep(.69,.88,.34*salt+.24*grain+.28*lichen+.14*split);
 float paper=.83+.16*noise(p*.019)+.11*salt+.09*grain-.19*lichen;
 vec3 white=light?vec3(.072,.105,.121):vec3(.9,.942,.947);
 vec3 carmine=vec3(.73,.036,.025)*(.78+.34*salt+.27*lichen+.23*sin(now*4.));
 vec3 ink=mix(white,carmine,blood)*paper;
 // Silver emulsion blisters on impact. It burns back at the end leaving
 // a second carmine impression wherever the inks have separated.
 float jolt=t+clamp(2.4*mod(now-t,1.7)-2.6,0.,.25);
 float bite=streak(t-.253,28.)+.2*streak(jolt-.803,58.);
 float bleach=smoothstep(.85,1.,t);
 float rev=smoothstep(.115,.18,t)*(1.-smoothstep(.205,.269,t));
 ink=mix(ink,mix(vec3(.31,.035,.018),vec3(1.,.029,.009),blood),.59*rev);
 float soot=smoothstep(.35,.85,lichen*.78+.15*grain+split*.30);
 a.a*=1.-tear*(p.y>850.?.26:.98);
 a.a*=1.-soot*(.58*bite+.74*bleach)*(1.-blood);
 vec2 skew=vec2(11.+23.*split,-9.-17.*lichen)/960.;
 float ghost=textureLod(tex,uv+skew*(bite-1.52*bleach),1.4).a;
 float ghostInk=ghost*(bite*.67+.62*bleach)*(1.-a.a);
 float gust=noise(p*vec2(.011,.032)+vec2(-now*3.97,1.7*now));
 float mist=textureLod(tex,uv,5.1).a*(.055+.32*gust+.45*bite)*(1.-a.a-ghostInk);
 vec3 hue=light?vec3(.18,.23,.25):vec3(.32,.42,.47);
 return vec4(ink*a.a+mist*hue+ghostInk*vec3(.61,.018,.005),a.a+mist+ghostInk);
}
float rupture(vec2 q){
 float bark=noise(q*vec2(29.,14.))*.073+noise(q*vec2(86.,192.))*.013;
 return q.x-.63+.29*q.y + bark-.042-.072*abs(fract(q.y*3.8)-.5)+.105*streak(q.y-.43,15.);
}
vec4 rescueCut(vec2 uv,float t,vec2 p,float k){
 float seed=hash(floor(uv*920.));
 float seam=rupture(uv);
 float side=sign(seam);
 float tine=abs(seam)+.2*noise(uv*9.)+.047*seed;
 float split=smoothstep(.303,1.,k);
 vec2 frag=uv-side*vec2(.32,.092)*split;
 float edge=rupture(frag)*side;
 vec4 plate=textureLod(prevMap,frag,0.);
 float grey=dot(plate.rgb,vec3(.26,.59,.15));
 plate.rgb=mix(plate.rgb,vec3(grey)*vec3(.53,.62,.64),smoothstep(.01,.34,k));
 float ribs=abs(fract(4.3*(uv.y+seam*.82)+.18*noise(uv*17.))-.53);
 float fault=streak(ribs,34.)*smoothstep(.54,.83,1.-tine);
 float gap=smoothstep(.13,.47,k);
 float printEdge=min(abs(edge),.17*ribs+.036*abs(seam));
 vec4 eye=rescueLayer(liveMap,uv,t);
 float chip=smoothstep(-.005,.003,edge-(.045+.041*seed)*gap+.1*(1.-gap));
 float dying=(1.-smoothstep(.51,.942,k))*(1.-fault*gap)*chip;
 plate*=dying;
 float torn=streak(printEdge,126.)*smoothstep(.014,.24,k)*(1.-smoothstep(.49,.89,k));
 torn*=smoothstep(.0,.11,uv.y)*(1.-smoothstep(.89,.98,uv.y))*(.37+.68*seed)*(.38+.58*plate.a+.42*eye.a);
 vec4 image=plate+eye*(1.-plate.a)*smoothstep(.245,.623,k);
 return energy(image,vec3(1.,.019,.012),torn);
}
`
