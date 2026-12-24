// A specimen print. The felt and the fungal shelves meet down a torn
// seam. Each shelf has a separate, rippled outer lip and growth rings.
export const notes={
 idea:'菌丝先沿着上一枚字标攀生。缝线绷断，右眼被顶开，橙色菌盖由内向外翻卷。孢子扬起时，字母的空白从几处接触点渗满。',
 research:'初代片头团队谈到他们拍摄菌落生长和墨迹的实验。这里用分支的生长时间安排每一层菌丝，把感染者头骨开裂的特征转移到布偶的缝口。',
 sources:['https://www.artofthetitle.com/title/the-last-of-us-2013/','https://blog.playstation.com/2023/01/24/blooming-terror-building-the-last-of-us-episode-2/','https://www.naughtydog.com/blog/the_last_of_us_part_I_hbo_tv_show_clickers','https://blog.playstation.com/?p=162506']
}
const spore='#f4e4c7', skin='#c7c4a5', print='#f1eee4', lichen='#798057', under='#382622', dark='#171c18'
// Branch junctions are recorded on a growth clock. Daughters start at
// the instant the parent reaches them. This drawing doubles as a cut
// between the old impression and the new one.
export const overlap=.327
export const legibleAt=.627
export function enter2d(c,from,to,k){
 if(k<.97){
   c.save()
   c.globalAlpha=(1-k*k)**1.46
   c.drawImage(from,0,0)
   c.restore()
 }
 c.drawImage(to,0,0)
}
const roots=[]
function tendril(x,y,theta,steps,width,ds,turn,birth,z){
 let length=birth
 const path=[]
 for(let j=0;j<steps;j++){
   const h=ds*(.85+.22*Math.cos(j*2.29+z))
   const curl=Math.sin(z+j*1.56)
   theta+=turn+.13*curl+.288*Math.sin(j*.54+z)
   const x1=x+Math.cos(theta)*h,y1=y+Math.sin(theta)*h
   if(x1<21||x1>618||y1<18||y1>613)break
   const radius=width*(1-.8*j/steps)*(.76+.22*Math.sin(j*1.49+z))
   path.push([x,y,x1,y1,length,h,radius])
   x=x1;y=y1;length+=h
   if((j%3===1||j%3===2&&width>3)&&radius>.86){
     const dir=j%2?1:-1
     tendril(x,y,theta+dir*(.59+.28*curl),Math.floor(steps*.74),radius*.52,ds*.69,-turn*1.4+.03*curl,length,z+j+9)
   }
 }
 if(path.length)roots.push(path)
}
for(const a of [
 [97,456,-.91,36,7.7,14,-.008,0,4.6],[97,456,-.93,31,5.3,13,.047,15,2.4],
 [517,110,2.6,32,6.4,14,-.032,52,7.1],[517,110,2.74,25,4.1,10,-.076,57,0],
 [97,456,.19,26,6.2,12,.023,32,9.31],[517,110,1.37,30,5,17,.041,23,10],
 [403,218,-2.16,19,3.7,14,-.083,105,11],[337,350,1.06,22,4.9,15,.019,197,1.46],
 [348,378,2.58,20,3.4,14,-.062,209,4.3],[315,385,.68,16,3,16,-.044,248,6.83],
 [381,245,4.23,18,3.3,14,.051,112,2.3]
])tendril(...a)
function grow({fill,oval,fade,s,stroke},t){
 if(t>=.57)return
 const trailing=s(t,.157,.37)
 const now=2350*t
 for(const path of roots){
   if(now<path[0][4])continue
   const value=path[0][1]>329?.57:.36
   const erasure=s(t,value-.16,value)
   const v=1-erasure
   if(!v)continue
   fade(v,()=>{
     const stalk=new Path2D(),rear=[],hair=new Path2D()
     let crown=0,x,y,r
     for(const [a,b,X,Y,age,h,w] of path){
       if(age>now)break
       const part=Math.min((now-age)/h,1)
       const dr=(1-.75*trailing)*w*(.48+.52*s(now-age,-18,108))
       const dx=(Y-b)*dr/h,dy=(a-X)*dr/h
       if(!rear.length)stalk.moveTo(a+dx,b+dy)
       else stalk.lineTo(a+dx,b+dy)
       const m=(age+X+Y)*.09
       const curl=dr*(1.3+1.1*Math.sin(m*2))
       hair.moveTo(a+dx,b+dy)
       hair.quadraticCurveTo(a-2*curl,b-3*curl,a+dx*2.3+(X-a)*part,b+dy*2.3+(Y-b)*part)
       hair.moveTo(a-dx,b-dy)
       hair.quadraticCurveTo(a+3*curl,b+curl,a-dx*3.4+(X-a)*part,b-dy*3.4+(Y-b)*part)
       if(age<now-6&&dr>.86&&Math.sin(m*.73)>.15){
         const spread=dr*(1.9+Math.sin(m))+1
         oval(a,b,spread*1.33,spread,'#bcae92',0,m)
         for(let i=0;i<7;i++){
           const f=m+i*2.399,h=spread*(.36+.28*i)
           oval(a+h*Math.cos(f),b+h*Math.sin(f),.75+.28*dr,.8+.42*dr,spore)
         }
       }
       rear.push([a-dx,b-dy])
       x=a+(X-a)*part;y=b+(Y-b)*part
       r=dr;crown=age+h
     }
     stalk.lineTo(x,y)
     for(let j=rear.length-1;j>=0;j--)stalk.lineTo(...rear[j])
     stalk.closePath()
     fill(stalk,path[0][6]>2?'#ded6bd':'#cacbb0')
     stroke(hair,'#e3d9bf',.75)
     if(crown>now-95)oval(x,y,r*1.96+1.29,r*1.43+.95,print)
   })
 }
}

export function paint({c,at,seg,stroke,fill,clip,cut,fade,oval,arc,s,fract,type},t){
 const unit=c.canvas.width/640
 c.setTransform(unit,0,0,unit,0,0)
 const {sin,cos,PI}=Math
 const tension=s(t,.231,.303)-s(t,.303,.43),flinch=s(t,.575,.609)-s(t,.617,.712)
 const pulse=1+.015*sin(8*t)+.04*tension
 // A real open edge, darker concentric growth bands and a fine pale rim.
 function bracket(x,y,angle,r,w,id,delay){
   const begin=.212+delay*.663
   if(t<begin)return
   const age=s(t,begin,begin+.138+.046*(id%3))
   const curl=1-s(t,begin+.01,begin+.213)
   const lift=.05+age*(.95+.14*sin(age*PI))
   const gill=1+.036*sin(t*12+id)+.074*flinch
   const rib=(a,k=1)=>{
     const fringe=1+.093*sin(7*a+id)+.048*sin(a*15.6+id*.6)+.016*sin(35*a+id)+.078*cos(3*a-id)
     return [r*w*sin(a*(1-.47*curl))*k*fringe*gill+curl*r*.23*k,-r*cos(a)*k*fringe+.12*r*(1-k)+r*curl*.225*sin(2*a+id)]
   }
   at(x,y,angle+curl*.42*sin(id*11)+.051*sin(10*t+id),()=>{
     const base=new Path2D()
     base.moveTo(0,3)
     const [ax,ay]=rib(-1.27)
     base.bezierCurveTo(-r*.24,0,ax*.82,3,ax,ay)
     const edge=new Path2D()
     edge.moveTo(ax,ay)
     for(let i=0;i<=48;i++){
       const q=rib(-1.27+2.55*i/48)
       base.lineTo(...q);edge.lineTo(...q)
     }
     const [bx]=rib(1.28)
     base.bezierCurveTo(bx*.84,1,r*.17,r*.08,0,3)
     stroke(base,under,Math.max(1.8,r*.074))
     fill(base,['#c25827','#b13e23','#de7132','#963d28'][id%4])
     clip(base,()=>{
       for(let j=0;j<27;j++){
         let a=-1.24+j*.092
         const [xx,yy]=rib(a,.91+.08*sin(j))
         let stripe=new Path2D()
         stripe.moveTo(xx*.14,0)
         stripe.quadraticCurveTo(xx*.33+r*.13,yy*.53,xx,yy)
         fade(.26+.14*sin(j*4),()=>stroke(stripe,j%2?'#5e2519':'#ffc15c',r*.032))
       }
       for(const [f,k,color] of [[.24,.204,'#5b271f'],[.47,.118,'#91331d'],[.71,.077,'#e69646'],[.83,.046,'#ffcc77']]){
         const q=new Path2D()
         for(let j=0;j<=42;j++){
           let a=-1.28+2.58*j/42
           const p=rib(a,f+.043*sin(6*a+f*2))
           if(!j)q.moveTo(...p);else q.lineTo(...p)
         }
         fade(.77,()=>stroke(q,color,k*r))
       }
     })
     stroke(edge,spore,Math.max(1.8,r*.066))
     for(let j=0;j<13;j++){
       const a=-1.13+2.28*fract(j*.632)
       const [dx,dy]=rib(a,.78+.22*fract(.318*j+id))
       oval(dx,dy,.77,.83,spore)
     }
   },lift*pulse,lift)
 }
 function fiber(x,y,a,n,seed,h){
   if(n<1)return
   const len=h*(1+.27*sin(20*seed))
   const x1=x+cos(a)*len,y1=y+sin(a)*len
   const u=seed*27
   const f=new Path2D();f.moveTo(x,y)
   f.quadraticCurveTo((x+x1)*.5+3*cos(u),(y+y1)*.5+4*sin(u),x1,y1)
   stroke(f,n>2?skin:lichen,.19+n*.27)
   fiber(x1,y1,a+.41*sin(seed*13),n-1,seed+.71,h*.82)
   if(n>1&&n%2===0)fiber(x1,y1,a+.74*cos(n+seed),n-1,seed+3.51,h*.69)
   if(n===1)oval(x1,y1,.85,.86,skin)
 }
 grow({fill,oval,fade,s,stroke},t)
 if(t<.134)return
 const emerging=s(t,.134,.237)
 fade(emerging,()=>{
 fade(.52*s(t,.336,.56),()=>{
   fiber(140,291,2.8,8,.85,20);fiber(486,109,-.31,7,2.6,20)
   fiber(405,308,.89,6,.41,17);fiber(195,164,3.46,7,.46,20)
 })
 at(311+10*tension,220+3*sin(t*6)-9*flinch,-.138+.187*flinch-.167*tension+.2*(1-emerging),()=>{
   const fan='M51-41Q123-174 177-60Q186-39 194-7L188-15L193 33L185 28Q174 70 215 91Q176 107 150 71L155 91Q125 70 130 14L120 25Q132-22 84-20Z'
   at(70,-36,-.414*tension+.12*flinch,()=>{
   c.translate(-70,36)
   fill(fan,lichen)
   fill('M137-74Q179-63 165 27L170 45Q154 37 155 14Q155-42 137-74Z',skin)
   })
   at(-73,-52,.19*tension-.24*flinch+.18*(1-emerging),()=>{
   c.translate(73,52)
   const droop='M-52-61Q-89-147-154-105C-218-65 -206 49 -252 101L-229 91L-236 107Q-157 110-136 30Q-119-49 -64-12Z'
   stroke(droop,dark,4.5);fill(droop,skin)
   cut(()=>fill('M-82-72Q-157-100-176 21L-198 78L-182 0Q-173-104-82-72Z'))
   })
   // A heavy blunt jaw below the burst seam.
   const head='M-101-36C-82-85 13-106 76-55L104-12Q112 63 36 81Q-37 109-97 44L-111 13Z'
   stroke(head,dark,12);fill(head,skin)
   clip(head,()=>{
     const unzip=s(t,.241,.394)
     at(8,-68,.04,()=>{
       c.translate(-8,68)
       fill('M-115-42L-19-118L115-102L116 63L57 89L26 65L7 66L19 47L-2 31L10 14L-23 -4L-22-30Z',under)
     },.03+.97*unzip,.19+.81*unzip)
     fade(1-unzip,()=>{
       stroke('M-13-109L-5-45L17-18L1 15L17 53',under,3)
       for(let i=0;i<6;i++)seg(-15+i*4,-72+i*20,6+i*4,-80+i*20,under,2.8)
     })
     fill('M-110 29L-96 24L-83 48L-78 40L-54 65L6 71L17 83L-75 101Z',lichen)
     stroke('M-95 47Q-57 36-44 53L-12 53L-31 69',under,2)
     for(let i=0;i<7;i++)seg(-67+i*7,41+i*1.25,-71+i*7,56+i*.96,under,2.3)
   })
   // The visible stitch is recessed, its twin is suspended by a loose thread.
   at(-55,-2,.19,()=>{
      oval(0,0,33,33,dark);oval(0,0,28,28,lichen,1.4)
      seg(-13,-14,14,14,print,6.8);seg(-14,14,14,-14,print,6.8)
   })
   // The right-hand button stays sewn on until the first shelf forces
   // open the seam. Both thread length and polar angle are animated.
   const yank=s(t,.287,.342),slip=s(t,.329,.426),hanging=s(t,.414,.532)
   const loose=s(t,.849,.902),fall=s(t,.887,1.)
   const theta=-1.46*yank+1.21*slip-.27*hanging+.22*Math.sin(43*(t-.443))*hanging*Math.exp(-6.7*Math.max(0,t-.442))-.56*flinch
   const len=13*yank+60*slip-7*hanging
   const dx=57+8*yank-len*sin(theta)+fall*63,dy=-7+12*yank+len*cos(theta)+fall*119
   if(t>.284){
     const thread=new Path2D()
     thread.moveTo(51,-21)
     thread.quadraticCurveTo(33+80*yank-44*slip,10+19*sin(42*t),dx+(63-dx)*loose,dy*(1-.6*loose))
     stroke(thread,skin,2.4)
     if(t<.355)stroke('M46-12L39-28L47-30L35-45M60-32L72-47L67-58',print,2)
   }
   at(dx,dy,-.1+theta*.71+2.16*slip+.44*sin(33*t)*hanging+2.8*fall,()=>{
      oval(0,0,22,22,dark);oval(0,0,21,21,skin,3)
      seg(-9,-9,9,9,skin,3.7);seg(9,-9,-9,9,skin,3.7)
      if(loose>0)stroke('M-2-18Q-23-30-9-41L-13-55',skin,1.7)
   },1.38-.38*slip)
   // Wide, wrinkled, overlapping shelves follow an irregular fault.
   bracket(-11,-68,-.82,71,1.03,4,.09)
   bracket(21,-60,.06,104,.82,3,.12)
   bracket(71,-46,.91,86,.91,6,.19)
   bracket(-11,-35,-.64,55,.96,2,.2)
   bracket(23,-32,-.18,84,.82,7,.26)
   bracket(52,-13,1.06,64,.81,0,.296)
   bracket(9,-8,.31,49,.89,4,.32)
   bracket(37,20,1.4,47,.88,5,.36)
   bracket(14,45,.5,35,.79,6,.41)
   bracket(-10,30,-.79,24,.78,3,.39)
   bracket(-154,36,-1.01,25,1,2,.27)
   bracket(-166,54,-1.72,17,1,1,.34)
   at(-26,117,-.061,()=>{
     fill('M-9-2L-84-27L-78-5L-86 22L-68 16L-64 23ZM8-2L57-25L65-17L81-22L72 5L80 26Z',skin)
     fill('M-15-5L-65-17L-59 5ZM18 0L64 13L59-6Z',lichen)
     oval(0,0,13,12,spore)
     fiber(-3,10,1.86,5,1.9,9)
   })
 })
 })
 // Swarms detach from the outer lip in two breaths. There are no
 // uniform flecks in the margins during the first half.
 for(const [start,side,n] of [[.384,-1,61],[.606,1,98],[.857,1,145]]){
   const ms=(t-start)*4.1
   if(ms<0||ms>1.18)continue
   for(let j=0;j<n;j++){
     const mass=fract(.592427*j+start),delay=fract(j*.893)*.19
     const u=ms-delay
     if(u<=0||u>1)continue
     const d=fract(j*.3532+.06)
     const a=(d-.5)*2.38
     const throwDist=(35+214*mass)*(1-(1-u)**2)
     const x=342+side*(48+throwDist*cos(a))+14*sin(7*mass+6*u)
     const y=153+39*sin(33*mass)+throwDist*sin(a)-55*u+71*mass*u*u
     const depth=fract(j*.6719)
     if(x<8||x>630||y<9)continue
     const r=.53+(depth**4)*3.6*(.6+u)
     fade(s(u,0,.06)*(1-s(u,.38,1))*(.83-.32*depth),()=>{
       oval(x,y,r*1.28,r,j%5?spore:'#e98139',0,a)
       if(depth>.861)fade(.22,()=>oval(x,y,r*2.2,r*2,spore))
     })
   }
 }
 // Condensed ink. The counters and chipped edge are kept deliberately
 // quiet against the fine texture above.
 const ink=['M0 0H82V39H49V24H34V53L82 75V150H0V105H33V125H49V93L0 70Z',
 'M0 5L6 0H78L84 5V142L78 150H5L0 145ZM34 24V124H50V24Z',
 'M0 0H81V73L65 83L85 150H49L32 86V150H0ZM32 23V61H48V23Z',
 'M0 150L19 0H73L92 150H56L54 121H36L33 150ZM37 97H53L45 36Z']
 // Capillary rise in the wordmark. Each stem wicks ink from the tips
 // that reach it, with rough light and dark bands on the unfinished edge.
 const wicking=s(t,.317,.621)
 ink.forEach((d,j)=>at(132+j*92,408,0,()=>{
   const pass=s(t,[.331,.373,.401,.418][j],[.506,.55,.596,.629][j])
   if(pass===0)return
   if(pass<1){
     const soak=new Path2D()
     soak.moveTo(-1,-3)
     for(let x=0;x<=95;x+=2){
       const edgeY=-51+pass*266-22*cos(x*.148+j)-13*sin(x*.718+j*4)-15*fract(x*.676+j)
       soak.lineTo(x,edgeY)
     }
     soak.lineTo(96,-3)
     clip(d,()=>{fill(soak,print);stroke(soak,skin,6)})
   }else fill(d,print)
 }))
 if(wicking>0){
   fade(.66*(1-s(t,.53,.708)),()=>{
     fiber(307,352,2.05,9,1.35,24*wicking)
     fiber(380,302,1.91,9,.3,30*wicking)
   })
   fade(s(t,.47,.61),()=>type('STUDIO',320,599,'900 26px Arial',skin,361,24))
 }
}
export const shader=`
vec4 lastLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*640.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 al=a.rgb/max(.001,a.a);
 float dust=hash(floor(p*2.));
 float velvet=noise(p*.36)*.44+.27*noise(p*.17)+.29*dust;
 float grain=noise(p*.81);
 float fungi=smoothstep(.16,.49,al.r-al.b);
 float mould=noise(p*.061+.32*velvet);
 vec3 c=al*(.55+.43*velvet+.19*dust+.24*mould);
 c=mix(c,c*vec3(1.12,.96,.91)+.085*vec3(1.,.43,.07)*smoothstep(.42,.77,grain),fungi);
 // A pale colony dries from within the felt and leaves black spores.
 float decay=smoothstep(.84,.997,t);
 float colony=velvet*.49+grain*.24+.27*noise(p*.05-vec2(3.9*t,t));
 float seed=smoothstep(.75-decay*.33,.83-decay*.31,colony-.57*(1.-decay));
 c*=.925+.14*fungi+.06*sin(t*11.)*grain;
 c=mix(c,c*vec3(.27,.21,.19),seed*.86);
 float cut=smoothstep(.75,.89,colony+.23*decay-.43*(1.-decay));
 a.a*=1.-cut*.94;
 if(p.y>406.){
   c=al*(.91+.11*dust);
   float dry=.31*grain+.28*dust+.27*velvet+.14*mould;
   a.a*=1.-smoothstep(.75,.865,dry+.07*noise(p*.061));
   if(light)c=vec3(.08,.096,.061)+.1*velvet;
 }else if(light&&length(p-vec2(310.,217.))>105.){
   c*=mix(vec3(1.),mix(vec3(.53,.57,.51),vec3(.86,.81,.71),fungi),smoothstep(105.,170.,length(p-vec2(310.,217.))));
 }
 vec3 glow=textureLod(tex,uv,4.1).rgb;
 float spores=max(glow.r-glow.g,0.)*(.38+.22*mould);
 return energy(vec4(a.a*c,a.a),vec3(.97,.42,.13),spores*(1.-a.a));
}
vec4 lastCut(vec2 uv,float t,vec2 p,float k){
 // The old print first loses its dye, then disintegrates in separated
 // dry colonies. The actual network of hyphae is drawn on the live layer.
 vec4 former=textureLod(prevMap,uv,0.);
 vec4 growth=lastLayer(liveMap,uv,t);
 float grain=hash(floor(uv*816.));
 float warp=noise(uv*32.)*.55+.45*noise(uv*8.);
 float mould=noise(uv*18.+warp*2.9)*.41+warp*.34+noise(uv*81.)*.17+grain*.08;
 float m=1.34*k-.25;
 float veil=smoothstep(.009,.47,k);
 float ghost=dot(former.rgb,vec3(.28,.63,.09));
 former.rgb=mix(former.rgb,vec3(.81,.75,.63)*ghost*.55,veil);
 former*=1.-smoothstep(mould-.22,mould+.078,m);
 float dry=streak(mould-m-.038,51.)*veil;
 former.rgb+=vec3(.51,.49,.36)*dry*former.a;
 if(t<.163||uv.y>.609&&t<.324){
   float l=dot(growth.rgb,vec3(.3,.5,.2));
   growth.rgb=vec3(1.,.961,.84)*l*(.72+.45*grain);
 }
 return growth+(1.-growth.a)*former;
}
`
