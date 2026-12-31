// ANIMAL WELL | Phosphor pool. The positive space of a stitch is one
// cell wide. Water reflections are drawn by the fragment stage, not a
// mirrored duplicate of a flattening animation.
export const notes = {
  idea:'井顶滴下来的水先击中长耳，再落入池子。水里折断的是兔子的真实倒影。荧光气泡经过时，缝在暗紫眼窝里的金线才亮起来。',
  research:'发售日预告 22.5 秒的暗室、40.5 秒的砌块和 64.5 秒的水面。Billy Basso 介绍过逐层照明、流体和扫描线。这里为标志单独写了像素采样、气泡折射和水纹。',
  sources:['https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/','https://store.steampowered.com/app/813230/'],
}
const wall='#5152aa', body='#af6aff', moss='#39ecc7',flame='#ffda5e',berry='#ff587e',dew='#e1faff'
const pins=[
 '0111110 0111110 1111110 0011100',
 '1100011 1100011 1100011 0110110',
 '1100000 1100011 1100011 1100011',
 '0111100 1100011 1111110 1100011',
 '0000110 1100011 1111000 1111111',
 '0000011 1100011 1101100 1100011',
 '1100011 1100011 1100110 1100011',
 '0111110 0111110 1100011 1100011'
]
// The second line, five cells high.
const small=[
 '0111 11111 1001 1110 1 0110',
 '1000 00100 1001 1001 1 1001',
 '0110 00100 1001 1001 1 1001',
 '0001 00100 1001 1001 1 1001',
 '1110 00100 0110 1110 1 0110'
].map(row=>row.replaceAll(' ','000'))
export const rest=.5
export function paint({c,at,cut,fade,oval,seg,fract,s,fill,stroke,arc},t,now){
  const cell=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const {sin,cos,floor,PI}=Math
  // Steps, not a glide. At rest the clock is slow, so it is cut into finer steps.
  const time=floor(t*18)/18+floor((now-t)*48)/48, bob=Math.round(sin(time*7.6)*3)
  const reed=(x,y,h,dir)=>{
    for(let j=0;j<h;j++){
      let dx=Math.floor(dir*(1-Math.cos(j*.094+time*3))*j*.15)
      cell(x+dx,y-j,1.6,1.3,j>h-3?moss:wall)
      if(j%5===1)cell(x+dx-2,y-j,5,1.6,moss)
    }
    const end=x+Math.floor(dir*(1-Math.cos(h*.094+time*3))*h*.15)
    cell(end-1,y-h-1,4,3,berry);cell(end,y-h-3,2,2,flame)
  }
  for(let j=0;j<2;j++)at(j*120,0,0,()=>{
    // Edge stones and the two broken lintels; lit moss hangs below.
    const stones=[[0,24,6,8],[0,33,11,4],[2,38,4,11],[1,51,5,5],[0,59,7,11],[8,15,5,13],[15,14,9,6],[25,15,11,4],[37,12,7,5],[46,14,6,4]]
    for(const [x,y,w,h] of stones)cell(x,y,w,h,wall)
    for(let i=0;i<10;i++){
      const x=4+5*i,y=i===0?29:i===1?19:14+floor(fract(i*.7)*5),v=fract(i*.36+j*.17)
      cell(x,y,5,2,moss)
      const n=4+floor(v*14)
      for(let k=0;k<n;k++){
        const dx=floor(.075*k*sin(time*6+i))
        cell(x+dx,y+k,k%4?1:2,1,k===n-1?dew:moss)
      }
      if(i===4||i===7)cell(x-1,y+n,3,3,berry)
    }
    cell(-6,103,25,3,moss);cell(-2,106,16,5,wall)
    reed(3,103,28+j*6,-1);reed(9,103,14+j*5,1);reed(15,103,8,-1)
  },j===0?1:-1,1)
  for(let i=0;i<44;i++){
    let z=fract(i*.681-now*.17)
    let x=floor(-9+137*fract(i*.25343)+2*sin(now*5+i))
    let y=12+floor(z*89)
    fade((.4+.45*sin(i*13+now*8))*Math.min(1,12*z,12*(1-z)),()=>cell(x,y,1.28,1.27,i%5?moss:berry))
  }
  // Tailored ear outlines: hooked up on the right, curled under on the left.
  at(59,62+bob,0,()=>{
    const shift=floor(3*sin(8*time))
    at(0,shift,0,()=>{
      const droop='M-10-14H-15V-21H-21V-25H-33V-22H-39V-15H-42V-6H-44V11H-41V18H-36V21H-29V17H-26V12H-31V4H-29V-6H-24V-10H-13Z'
      cut(()=>stroke(droop,wall,5))
      fill(droop,body)
      cell(-36,-16,4,22,wall);cell(-33,-19,7,3,moss)
      cell(-41,9,11,3,berry);cell(-39,13,5,2,dew)
    })
    at(1,-shift,0,()=>{
      const hook='M9-12H16V-22H23V-27H31V-32H44V-28H48V-21H46V-13H38V-9H29V-4H24V4H16Z'
      cut(()=>stroke(hook,wall,5))
      fill(hook,body)
      cell(26,-18,13,4,wall);cell(35,-24,4,6,wall);cell(33,-27,6,2,moss)
      cell(18,-23,4,8,berry)
    })
    const head='M-15-20H13V-17H18V-14H22V-8H25V9H22V15H16V19H-15V16H-21V11H-24V-6H-21V-13H-16Z'
    cut(()=>{fill(head,wall);stroke(head,wall,6)})
    fill(head,body)
    cell(-13,-17,16,2,'#dfadff')
    cell(-19,12,33,3,wall);cell(-11,15,21,2,moss)
    for(let i of [-1,1])at(i*10,0,0,()=>{
      fill('M-5-8H5V-5H8V5H5V8H-5V5H-8V-5H-5Z',wall)
      cell(-6,-4,12,8,'#101635');cell(-4,-6,8,12,'#101635')
      for(let n=-2;n<=2;n++){
        cell(2*n-1,2*n-1,2.3,2.3,flame);cell(2*n-1,-2*n-1,2.3,2.3,flame)
      }
    })
    at(0,27,0,()=>{
      for(let j of [-1,1])at(0,0,0,()=>{
        fill('M-4-2H-8V-5H-13V-7H-17V7H-12V5H-8V2H-4Z',berry)
        cell(-15,-4,3,3,dew)
      },j,1)
      cell(-3,-3,6,6,flame)
    })
  })
  for(let i=0;i<6;i++){
    const u=fract(.383*i+now*.71),x=(i%2?103:12)+7*sin(u*6+i),y=104-u*74
    const r=(2+(i%3)*1.93)*Math.min(1,.3+u*7)
    arc(x,y,r,-2.45,3.17,moss,1.34)
    arc(x,y,r-1,-2.3,-1.33,dew,1.5)
  }
  // After contact the bead reforms at the next overhang.
  const q=fract(now*1.46+.18)
  oval(103,21+80*q*q,.87,1+3*q,moss)
  for(let i=0;i<3;i++){
    const u=fract(q+.1*i)
    fade(1-u,()=>oval(103,102,19*u,3*u,moss,.74))
  }
  seg(4,105,116,105,moss,1.32)
  for(const [i,row] of pins.entries())for(let j=0;j<row.length;j++){
    if(row[j]!=='1')continue
    cell(13.5+3*j,125+3*i,3.07,3.08,(j*4+i+floor(time*24))%35?moss:dew)
  }
  for(const [i,row] of small.entries())for(let j=0;j<row.length;j++)
    if(row[j]==='1')cell(60+1.3*(j-row.length/2),154.9+1.3*i,1.34,1.34,berry)
  for(let j=0;j<3;j++){cell(15+4*j,157,2,2,j===1?flame:body);cell(95+4*j,157,2,2,j===1?flame:body)}
}

export const shader=`
 vec4 wellLayer(sampler2D tex,vec2 uv,float t){
   vec2 orig=uv*192.-vec2(36.,11.);
   vec2 p=orig.y>152.?orig:floor(orig)+.5;
   float still=step(105.,p.y)*step(p.y,122.);
   float x=p.x;
   float drop=fract(now*1.46+.18);
   float wave=sin(.31*abs(x-103.)-10.*drop)*exp(-abs(abs(x-103.)-drop*61.)*.05);
   float h=p.y-105.;
   if(still>.5){
     float distort=sin(.72*h+now*9.)+sin(h*2.1-now*6.);
     p.x+=floor((distort+2.*wave)*(1.+h*.22));
     p.y=105.-floor(h*2.6+1.6*distort+1.45*wave);
   }
   vec2 q=(p+vec2(36.,11.))/192.;
   vec4 col=textureLod(tex,q,0.);
   vec3 dye=col.rgb/max(.001,col.a);
   vec3 ambient=textureLod(tex,q,5.).rgb;
   vec3 glow=textureLod(tex,q,3.6).rgb;
   vec3 fill=vec3(0.);
   float t1=fract(.65+now*.64);
   vec2 lamp=vec2(43.+5.*sin(t1*6.+1.),105.-t1*84.);
   float neon=exp(-.059*length((p-lamp)*vec2(1.,1.1)))*smoothstep(0.,.16,t1)*(1.-smoothstep(.84,1.,t1));
   float c=sin(.21*x+.32*p.y+9.*now+noise(p*.22+vec2(now,0.))*3.);
   if(col.a>.005){
     vec2 n=slope(tex,q,2.5);
     float lit=sat(length(n)*1.6);
     float under=1.-smoothstep(0.,65.,abs(105.-p.y));
     if(dye.b<.3&&dye.r<.18){
       fill=vec3(.015,.021,.09);
     }else if(dye.b>dye.r+.16 && dye.r>dye.g+.1){
       float edge=sat(.42-n.y+.31*sin(p.x*.12+now*6.));
       fill=mix(vec3(.22,.04,.49),vec3(.92,.35,1.),edge+.35*neon);
       fill+=vec3(.3,.85,.99)*(lit*max(0.,n.y)*1.72+under*.25+.16*max(c,0.));
       fill*=.84+.2*step(.5,hash(p));
     }else if(dye.b>dye.r+.13&&dye.g<.49){
       fill=mix(vec3(.1,.065,.24),vec3(.21,.24,.69),lit+.46*neon);
     }else if(dye.r>.73&&dye.g<.58) fill=vec3(1.,.15,.48)+.2*lit;
     else if(dye.r>.72&&dye.b<.54) fill=vec3(1.,.78,.08)+.37*lit;
     else fill=mix(vec3(.02,.58,.64),vec3(.5,1.,.8),sat(.42+.52*c+.26*lit));
     if(light&&!(dye.r>.72&&dye.g>.53&&dye.b<.54))fill*=vec3(.67,.59,.8);
   }
   // The pool has a different phase and attenuation than the dry rock.
   float opacity=still>.5?.93*(1.-smoothstep(6.,17.,h)):1.;
   vec3 halo=glow*glow*.64+ambient*ambient*.78;
   halo+=vec3(.0,.52,.31)*neon*.47;
   halo*=smoothstep(0.,12.,p.y)*(1.-smoothstep(115.,126.,p.y))+.36*step(124.,p.y);
   if(light)halo*=.26;
   float scan=.94+.06*sin(6.283*orig.y);
   float haze=max(halo.r,max(halo.g,halo.b));
   vec3 rgb=(fill*col.a+halo*(1.-col.a))*scan;
   if(still>.5)rgb*=vec3(.34,.88,.97);
   return vec4(rgb,clamp(col.a+haze*(1.-col.a),0.,1.))*opacity;
 }
 vec4 wellCut(vec2 uv,float t,vec2 p,float k){
   float pulse=4.*k*(1.-k);
   vec2 q=floor(p*.66)/.66;
   float d=1.e3;
   for(int i=0;i<7;i++){
     float seed=float(i);
     vec2 center=vec2(-18.+26.*seed+7.*sin(k*4.+seed),194.-k*(138.+41.*sin(seed*3.7)));
     float radius=k*k*(113.+24.*sin(seed*1.2));
     d=min(d,length(q-center)-radius);
   }
   float edge=streak(d,.36)*pulse;
   vec4 a=layer(prevMap,uv+vec2(.028*sin(p.y*.53+k*16.),.054)*edge,before,1.);
   vec4 b=wellLayer(liveMap,uv-vec2(0.,.024)*edge,t);
   vec4 col=mix(b,a,smoothstep(-.4,.4,d));
   return energy(col,mix(vec3(.3,1.,.74),vec3(.67,.32,1.),.5+.5*sin(p.x*.09)),edge);
 }
`
