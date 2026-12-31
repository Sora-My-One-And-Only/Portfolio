import { editions } from './editions.js'
import { worlds } from './catalog.js'
import { picturesOf } from './pictures.js'
// The original five animated drawings use a 120-unit emblem over a two-line wordmark.
// Keep path state local to each player, including off-screen film previews.
// With `act` set to 'relief' the same tools draw the height of an edition instead of its colours.
export function makePlates(mask, act='paint') {
const c=mask.getContext('2d')
let flatLight=false,tar=false
const palette=new Map()
function color(value) {
  if(!flatLight&&!tar)return value
  if(tar&&value===ice)return '#142334'
  if(!flatLight)return value
  if(palette.has(value))return palette.get(value)
  const [r,g,b]=value.slice(1).match(/../g).map(v=>parseInt(v,16))
  const lo=Math.min(r,g,b)
  const pigment=Math.max(r,g,b)-lo<56 ? '#192738' :
    'rgb('+[r,g,b].map(v=>Math.max(8,Math.round((v-.52*lo)*.8))).join(',')+')'
  palette.set(value,pigment)
  return pigment
}
const W='#f4f7fb', ice='#d2e8f0', amber='#ffb245', Y='#ffed00', C='#00f0ff', B='#18afff', O='#ff8828', G='#edc372', GP='#ffebae', A='#67d4ff',D='#339ee9'
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,pow}=Math
const clamp=t=>max(0,min(t,1)),mix=(x,y,t)=>x+(y-x)*t,fract=n=>n-Math.floor(n)
const ramp=(t,a,b)=>clamp((t-a)/(b-a)),smooth=t=>clamp(t)**2*(3-2*clamp(t)),s=(t,a,b)=>smooth((t-a)/(b-a)),ease=t=>1-(1-clamp(t))**3
function withState(f){c.save();f();c.restore()}
function at(x,y,angle,fn,sx=1,sy=sx){withState(()=>{c.translate(x,y);if(angle)c.rotate(angle);if(sx!==1||sy!==1)c.scale(sx,sy);fn()})}
function fade(a,fn){if(a>0)withState(()=>{c.globalAlpha*=clamp(a);fn()})}
function cut(f){withState(()=>{c.globalCompositeOperation='destination-out';f()})}
function clip(p,fn){withState(()=>{c.clip(typeof p==='string'?new Path2D(p):p);fn()})}
function crop(x,y,w,h,fn){if(w>0&&h>0){let q=new Path2D();q.rect(x,y,w,h);clip(q,fn)}}
function stroke(q,col,w=1){if(w<=0)return;c.lineWidth=w;c.strokeStyle=color(col);c.stroke(typeof q==='string'?new Path2D(q):q)}
function fill(q,col=W){c.fillStyle=color(col);c.fill(typeof q==='string'?new Path2D(q):q,'evenodd')}
function seg(x,y,X,Y,col,w=1){let p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,col,w)}
function oval(x,y,rx,ry,col=W,w=0,r=0){if(rx<=0||ry<=0)return;let p=new Path2D();p.ellipse(x,y,rx,ry,r,0,TAU);if(w)stroke(p,col,w);else fill(p,col)}
function arc(x,y,r,a,b,col,w){if(b<=a||r<=0)return;let p=new Path2D();p.arc(x,y,r,a,b);stroke(p,col,w)}
function both(fn){fn(1);at(120,0,0,()=>fn(-1),-1,1)}
// Runs with the living clock, and starts over from `from` while its motion is out of sight.
const lap=(now,from,span)=>((now-from)%span+span)%span+from
function shine(x,y,r,col){if(r>0)at(x,y,0,()=>fill('M0 -1Q.1 -.12 .65 0Q.1 .1 0 1Q-.1 .1 -.65 0Q-.1 -.12 0 -1Z',col),r)}
function dash(path,l,k,col,w,offset=0){if(k<=0)return;withState(()=>{c.setLineDash([l*k,l*2]);c.lineDashOffset=-offset;stroke(path,col,w)})}
function type(text,x,y,font,col,width,tracking=0){
  c.font=font;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=color(col)
  let measures=Array.from(text,ch=>c.measureText(ch).width),len=measures.reduce((a,b)=>a+b)+tracking*(text.length-1),cursor=-len/2
  at(x,y,0,()=>{for(let j=0;j<text.length;j++){c.fillText(text[j],cursor+measures[j]/2,0);cursor+=measures[j]+tracking}},width/len,1)
}
const hex='M60 7L107 33.5V86.5L60 113L13 86.5V33.5Z'
const ear='M52 43C48 29 34 27 28 37C22 47 22 70 26 88C28 95 35.5 96 37 89C38 78 38.5 64 45 54C48 50 50 46.5 52 43Z'
const bow='M60 87L46.5 80.5V93.5Z M60 87L73.5 80.5V93.5Z'
function eyes(x=9.5,y=0,r=5.6,w=2.2,acc=[]){
  for(let j=0;j<2;j++)at((j?1:-1)*x,y,0,()=>{
    cut(()=>{oval(0,0,r,r,W,w);stroke('M-2.8 -2.8L2.8 2.8M2.8 -2.8L-2.8 2.8',W,w)})
    if(acc[j])stroke('M-2.8 -2.8L2.8 2.8M2.8 -2.8L-2.8 2.8',acc[j],w*.77)
  })
}
function face(col){cut(()=>oval(60,62,23.5,21.5));oval(60,62,20.5,18.5,col);at(60,60,0,()=>eyes())}
function tie(col){cut(()=>fill(bow));stroke(bow,col,2.2);oval(60,87,3.6,3.6,col)}
function standard(u,now,ending){
  const stir=.07*sin(5*(now-u))
  let k=ending?1:1-.18*sin(u*PI)
  at(60,60,0,()=>{
    c.translate(-60,-60)
    let a=ending?ease(u*3.6):1
    both(()=>dash('M60 7L107 33.5V86.5L60 113',163,a,W,3.2))
    if(ending&&u<.42)fade((1-u/.42)*.8,()=>at(60,60,0,()=>{c.translate(-60,-60);stroke(hex,W,1)},1+u*.48))
    both(()=>at(46,40,stir+(ending?.15*sin(u*15)*(1-s(u,0,.4)):.21*(1-k)),()=>{c.translate(-46,-40);fill(ear)}))
    face(W);tie(W)
  },.85+.15*k)
  let join=ending?ease(u*3):k
  type('SORA',60,146,'bold 21px Arial',W,89+(1-join)*19,2.6+(1-join)*6)
  type('STUDIO',60,158,'6.4px Arial',W,48,3.7)
  both(()=>seg(29-10*join,155.8,30,155.8,ice,.6))
}
// Strands. The top of the frame unspools into rain and the type continues the threads.
function strands(u,now){
  const idle=now-u
  let a=ease(u*3),f=s(u,.76,1),b=sin(u*PI),bob=2.1*sin(now*5-1)+4*sin(PI*s(u,.2,.9))
  for(let j=0;j<35;j++){
    const x=-9+138*fract(j*.618),y=-10+125*fract(.084*j*j+now*(1.7+.16*(j%4)))
    if(x>19&&x<101&&y>20&&y<100)continue
    fade(.65*s(y,-8,8)*s(y,116,99),()=>seg(x,y,x,y+4.5+(j%5)*1.9,ice,.34+(j%3)*.13))
  }
  both(sign=>{
    let ang=PI/2+.1
    arc(60,60,52.2,-PI/2,-PI/2+ang*a,ice,1.8)
    arc(60,60,56.3,-1.46+.6*u,-1.41+.82*u,ice,.65)
    for(let [x,y,l,d,w] of [[8,61,48,.08,1.4],[13,39,44,.16,.65],[19,28,78,.02,.65],[2,76,20,.21,.58]]){
      let k=ease((u-d-(sign<0?.05:0))*2.2)
      let yy=y+k*(l+(sign<0?-5:1))
      if(k>0){seg(x,y+f*(yy-y),x,yy,ice,w);oval(x,yy,.45+w/2,1.3+w*.5,ice)}
      let ripple=fract(now*1.6+d*7)
      if(x===8||x===27)fade((1-ripple)*a,()=>oval(x,y+l+5,12*ripple,2.2*ripple,ice,.62))
    }
  })
  // Each strand swells at the contact point, thins, then lets go. What is left of it runs down
  // after the drop: a thread that springs back would look like water flying up.
  function pull(x,y,length,w,offset){
    const v=fract(now*1.15+offset)
    const d=length*(.18+.82*s(v,0,.8)), neck=1-s(v,.59,.81), gone=s(v,.72,.97)
    const r=w*(.66+.53*neck)*s(v,0,.1)*(1-s(v,.95,1)), yy=y+d+(length+8)*s(v,.74,1)
    at(x,y,0,()=>{
      const top=d*gone,wide=3*(1-gone),thin=.25*(1-.6*gone)
      if(gone<1)fill('M'+(-wide-thin)+' '+top+'C'+(-thin-.09)+' '+(top+2)+' '+(-thin)+' '+(top+4)+' '+(-thin)+' '+d+'L'+thin+' '+d+'C'+thin+' '+(top+4)+' '+(thin+.09)+' '+(top+2)+' '+(wide+thin)+' '+top+'Z',ice)
    },w,1)
    if(yy<113)oval(x,yy,r,1.58*r,ice)
  }
  // Calm water under the emblem: it swells a little while the tar runs down into it.
  const water=109-3*sin(PI*s(u,.06,.82))
  const pool=ease(u*3.8)
  at(60,water,0,()=>{
    oval(0,0,56,4.1,ice)
    for(let j=0;j<8;j++){
      let x=46*sin(31*j),y=1.6*sin(8*j+now*17)
      oval(x,y,9+6*cos(j*14),1.8+.6*sin(j*83+now*25),ice)
    }
    // Water only ever falls here: a drop comes down, the surface gives way under it and closes again.
    for(let j=0;j<15;j++){
      const x=(j-7)*6.8,k=fract(now*.95+.618*j)
      if(abs(x)<16||x>25&&x<46)continue
      const fall=min(1,k/.4),grown=s(k,0,.08),land=s(k,.39,.5)*(1-s(k,.52,.94))
      at(x,-1,0,()=>{
        if(k<.42)oval(0,-42*(1-fall*fall),.8*grown,(1.3+1.2*fall)*grown,ice)
        if(land>0){
          const h=(1.8+2.6*fract(j*1.79))*land
          fill('M-4.5 1Q-1.4 .5 -1 '+(-h)+'H1Q1.4 .5 4.5 1Z',ice)
          oval(0,-h,1.2,.9,ice)
        }
      },.75+.7*fract(j*.86),1)
    }
    cut(()=>{for(let j=0;j<7;j++)seg(-45+j*13,sin(j+now*14),-40+j*13+3*sin(j*14+now*17),sin(j+now*14),W,.5)})
  },pool,pool)
  // Soft slumped profile, one ear catching the wind.
  crop(-10,0,140,water+1,()=>at(60,61+bob,-.18+.085*sin(now*6),()=>{
    cut(()=>oval(-2,3,39,32))
    fill('M-11 -14C-15 -30 -29 -32 -35 -17C-41 -3 -31 15 -40 35C-45 51 -25 45 -22 27C-18 8 -23 -3 -11 -14Z',ice)
    at(16,-13,.23*sin(now*6),()=>fill('M-5 0C8 -19 21 -11 21 2C21 25 28 31 37 35C29 48 9 38 7 21Q5 8 -5 0Z',ice))
    let p='M0 -17C16 -17 22 -7 23 6C24 26 -22 26 -23 8C-24 -6 -14 -17 0 -17Z'
    cut(()=>stroke(p,W,6));fill(p,ice)
    const angle=-.18+.085*sin(now*6)
    at(-7,17,-angle,()=>pull(0,0,11,.82,.07))
    at(15,15,-angle,()=>pull(0,0,16,.7,.22))
    at(1,26,-angle,()=>pull(0,0,17,1.22,.88))
    at(16,-13,.23*sin(now*6),()=>at(25,35,-angle-.23*sin(now*6),()=>{
      pull(0,-2,24,1.53,.94);pull(6,-1,17,.84,.12);pull(-7,-4,16,1.01,.77)
    }))
    eyes(10.3,3,5.3,2.1)
    at(1,26,.07,()=>{cut(()=>oval(0,0,14,6));stroke('M-2 -1L-13 -5L-11 5L0 1L12 6L14 -4L2 0',ice,2);oval(0,0,3,3,ice)})
  }))
  // A single ink hand climbs out of the tar under the windward ear.
  const grasp=lap(now,0,1.45),reach=s(grasp,.21,.56)*(1-s(grasp,.65,.98))
  crop(74,58,43,water-57,()=>at(93.5,water+15-21*reach,.21-.37*reach,()=>{
    fill('M-3 15L-3 2Q-3 0 -6 -3L-9 -7Q-9.5 -9 -8 -8L-4 -5Q-3 -5 -3.6 -7L-6 -14Q-6 -16 -4.7 -15L-1.6 -8L-2 -18Q-1.6 -19.8 -.6 -18L.5 -8.5L1.9 -17Q3 -18 3.1 -16L2.35 -7L5 -13Q6.5 -14 6.4 -12L4 -3Q3 0 2 2L3 15Z',ice)
    seg(-5,-12,-5,10,ice,.48);seg(5,-9,5,12,ice,.34)
  },1.11,1))
  // An amber articulated scan fan folds open at the arc break.
  at(100,28,-.5+.8*u+3.1*s(u,.28,.76)+.62*sin(1.3*idle),()=>{
    cut(()=>oval(0,0,14,14))
    for(let j=-2;j<=2;j++)at(0,0,j*1.19*(.28+.72*a-.24*f-.2*(1-cos(3*idle))),()=>{
      fill('M-1.5 -3L-2.6 -11L0 -14L2.6 -11L1.5 -3Z',amber)
    })
    oval(0,0,2,2,ice)
  },.65+.35*b)
  // Narrow hand-lettered capitals.
  let letter=[
    'M5.5 2C2 -1 -5.4 0 -5.4 4.4C-5.4 9 5.6 7.5 5.6 13C5.6 18 -2 18.6 -6 15',
    'M0 0C-9 0 -9 17.4 0 17.4C9 17.4 9 0 0 0Z',
    'M-5.3 17V.3H.5C8 .3 8 9 .5 9H-5M.1 9L6 17.2',
    'M-6.7 17L0 0L6.7 17M-4.2 11H4.2']
  let spacing=24+10*a+4*f
  for(let j=0;j<4;j++)at(60+(j-1.5)*spacing,126+5*(1-ease(4*u-.2*j)),0,()=>{
    stroke(letter[j],ice,1.35)
    let d=[-4,1,-5.3,6.7][j],drop=17+[25,8,5,18][j]*ease(u*2.5-j*.13)
    if(drop>17)seg(d,16.7,d,drop,ice,.51)
  })
  type('STUDIO',60,157,'6.1px Arial',ice,44,4.8)
}
// Hard cuts, split channels, and blade-shaped letterforms.
const blades=[
'M-7 1L30 -2L24 3L7 5L5 7L21 8L22 11L14 19L-13 22L-3 16L11 15L14 12L-3 11L-3 8L1 5Z',
'M29 3L50 0L53 4L43 17L21 20L20 15ZM32 7L27 14L40 12L45 5Z',
'M55 1L79 -1L78 4L68 10L73 20L60 12L55 12L49 18L42 23ZM59 5L57 8L66 6.8L70 4Z',
'M72 17L94 -4L99 -6L98 11L114 9L99 15L102 24L92 17L92 15L82 16L77 19L70 20ZM85 12L92 11L93 4Z']
function cyberArt(u,now,ghost){
  let a=ease(4*u),z=sin(PI*u),d=(1-a)*14,f=s(u,.78,1)
  let main=ghost?C:Y
  c.lineCap='butt';c.lineJoin='miter';c.miterLimit=3
  // Interlocking, staggered shell and animated vent slots.
  at(60,60,0,()=>{
    c.translate(-60,-60)
    both(sign=>at(0,0,sign<0?PI:0,()=>{
      if(sign<0)c.translate(-120,-120)
      if(sign<0){c.translate(120,0);c.scale(-1,1)}
      fill('M-4 62V32L13 15H45L51 20H15L1 34V56Z M-4 68L1 62V77L-4 82Z M-4 84L1 79V89L-4 94Z',main)
      stroke('M-9 54V31L11 11H28 M51 15H74L78 19H89',main,1.1)
      for(let j=0;j<4;j++)at(27+j*5,23,0,()=>fill('M-2 3L1 -1H4L1 3Z',j===Math.floor(now*9)%4?C:main))
      let t=fract(now*1.42)
      seg(-9,38+42*t,-9,44+42*t,C,2.5*min(1,9*t,9*(1-t)))
    }))},1+d/80+f*.06,1-d/70)
  // Separate right-side brackets to break the symmetry.
  fill('M97 15H119L123 19V37L118 33V21H103Z M-4 102H18L24 108H2Z',main)
  if(!ghost)for(let j=0;j<9;j++){
    let v=fract(.32*j+now*(j%2?1.6:-1.35)),x=-17+155*v,y=13+(j*37)%98
    if(x<16||x>99)seg(x,y,x+3+(j%4)*2,y,j%2?C:main,(.72+(j%3)*.5)*min(1,20*v,20*(1-v)))
  }
  at(60,61,-.08-.05*z,()=>{
    // One articulated ear kicks up. Slotted plating on the other ear.
    at(-13,-8,-.24+.24*a+.095*sin(now*10),()=>{
      fill('M6 -4L-11 -19L-36 -38L-25 -13L-31 -16L-24 -4L-11 2L-8 9Z',main)
      cut(()=>fill('M-36 -25L-15 -11L-31 -17Z'))
      fill('M-34 -34L-18 -17L-29 -24Z',C)
    },.86)
    fill('M10 -12L26 -28L38 -23L42 0L39 -3L40 24L29 35L22 27L23 4Z',main)
    cut(()=>fill('M18 18L47 6L45 10L19 22Z M22 24L44 14L42 18L21 28Z'))
    fill('M26 21L40 15L40 18L26 24Z',C)
    let p='M-23 1L-14 -15L13 -17L23 -4L22 11L9 19L-11 19L-24 9Z'
    cut(()=>stroke(p,W,5.5));fill(p,main)
    c.lineCap='round';eyes(10,0,5.55,2.45)
    cut(()=>stroke('M-24 5L-18 6L-12 12H-5M17 -2H24',W,1.5))
    stroke('M-16 -10L-6 -10L-3 -7H4L8 -11L16 -12M8 18L6 14L15 10H20','#433725',.65)
    fill('M-6 -15L0 -16L-4 -12L-10 -12Z M1 -16L6 -16L2 -12L-3 -12Z','#413c30')
    for(let [x,y] of [[-17,2],[18,-3],[1,14],[33,1],[30,-17]])oval(x,y,1,1,'#4b4542')
    if(!ghost)seg(-19,9,-14,14,C,1.7)
    fill('M-14 21L-3 25L-11 30L-20 32Z M3 25L16 20L14 30Z',main)
    fill('M-2 23H4L2 28L-4 29Z',C)
  })
  at(14-d,128,-.052,()=>{
    for(let j=0;j<4;j++)at((j-1.5)*(1-a)*5,0,0,()=>fill(blades[j],main))
    fill('M-12 24L14 20L8 23Z M53 21L89 18L68 21Z',main)
  })
  at(60,157,0,()=>{c.transform(1,0,-.27,1,0,0);type('STUDIO',0,0,'bold 8px Consolas,monospace',C,48,3)})
  seg(12,154,32,154,C,.82);seg(88,154,107,154,C,.82)
}
// Slices that slip while it holds: a stutter, a rest, then one hard tear.
const slips=[4,0,2,...Array(41).fill(0),3,9,5,1,0,0,2]
function cyber(u,now){
  let k=Math.floor(u*25),v=[11,6,9,2,0,0,0,0,1,4,0,0,0,0,0,0,0,0,3,0,0,0,3,8,14][k]||0
  if(now>u){
    // Counted in frames of its own, so that the slips stay sharp however slow the clock is.
    const beat=Math.floor((now-u)*100)-62
    if(beat>=0){k=25+beat;v=max(v,slips[beat%118]||0)}
  }
  if(!v){withState(()=>cyberArt(u,now,false));return}
  let slices=[-11,24,30,49,54,69,73,98,102,133,137,147,182]
  for(let j=1;j<slices.length;j++)crop(-36,slices[j-1],192,slices[j]-slices[j-1],()=>{
    let dx=v*sin(j*17+k*3)*(j%2?.17:1)
    c.translate(dx,0)
    if(j%2===0)at(-dx*.65-2,0,0,()=>cyberArt(u,now,true))
    cyberArt(u,now,false)
  })
}
// Portals. One continuous ear is clipped on entry, then translated into the exit.
function portals(u,now){
  let a=ease(u*4.4),b=s(u,.7,1),k=.53+.5*s(u,0,.4)-.45*b,hop=sin(now*PI)
  let col=[B,O]
  const gate=(x,y,hue,front)=>at(x,y,0,()=>{
    let rx=12*(.25+.75*a-.53*b),ry=42*(.64+.36*a-.35*b)
    if(!front){
      oval(0,0,rx,ry,hue,3.6)
      for(let j=0;j<12;j++){
        let f=fract(.618*j+now*1.85),t=j*2.4+now*1.3
        let X=cos(t)*(rx+4+f*6),Y=sin(t)*(ry+2+f*9)
        fade(min(1-f,f*7),()=>seg(X,Y,X+2.6*cos(t),Y+4*sin(t),hue,1.1))
      }
    }else{
      let p=new Path2D()
      p.ellipse(0,0,rx,ry,0,hue===B?PI/2:-PI/2,hue===B?PI*1.5:PI/2)
      stroke(p,hue,3.6)
    }
  })
  gate(7,63,B,false);gate(113,43,O,false)
  // Test-chamber trajectory and travelling block.
  const point=t=>[mix(7,113,t),85+34*sin(PI*t)-20*t]
  const trip=lap(now,0,1.32)
  let q=clamp((trip-.05)*1.14)
  // Once the block is through, its trail goes out behind it, from the first portal on.
  const spent=ramp(trip,.95,1.3)
  for(let j=0;j<=22;j++){
    let t=j/22,[x,y]=point(t)
    if(abs(t-q)>.078)oval(x,y,1.05,1.05,t<q&&t>=spent?(q<.5?B:O):ice)
  }
  let [x,y]=point(q)
  at(x,y,PI*q*1.5,()=>{
    cut(()=>fill('M-7 -7H7V7H-7Z'))
    fill('M-5 -6H5L6 -5V5L5 6H-5L-6 5V-5Z',W)
    cut(()=>oval(0,0,4,4))
    oval(0,0,2.4,2.4,q<.5?B:O)
  },(.4+.6*sin(q*PI))*s(trip,0,.07)*(1-s(trip,.93,1)))
  for(let j=0;j<3;j++)at(30+j*8,19-3*sin(j*PI/2),-.22,()=>{
    stroke('M-1.5 -3L1.5 0L-1.5 3',fract(2*now-j/3)<.45?B:W,1.8)
  })
  let flowing='M57 47C41 20 23 34 6 46C-5 54 -18 47 -26 39C-39 22 -44 43 -32 57C-15 78 12 70 29 57C38 50 44 54 46 60Z'
  const ribbon=()=>at(50,0,0,()=>{c.translate(-50,0);fill(flowing)},k,1)
  const entry=new Path2D()
  entry.moveTo(62,0);entry.lineTo(17,0);entry.bezierCurveTo(1,32,1,66,14,94);entry.lineTo(62,94);entry.closePath()
  clip(entry,ribbon)
  clip('M57 -10H105Q123 22 110 59H57Z',()=>at(106,-35,0,ribbon))
  at(60,62-hop*4,-.28+.13*cos(now*TAU),()=>{
    at(14,-10,.21*sin(now*TAU),()=>{
      let p='M-9 3C-3 -8 14 -6 18 7C23 22 15 36 5 29C-3 22 14 17 -9 3Z'
      cut(()=>stroke(p,W,5));fill(p)
    })
    cut(()=>oval(0,0,25,22))
    oval(0,0,22,19)
    clip('M-21 -1A21 18 0 1 0 21 -1A21 18 0 1 0 -21 -1',()=>{
      stroke('M-25 3Q0 18 25 3M0 10.5V22M-3 -20V-12L-9 -7M3 -20V-12L9 -7','#8c9ba6',.55)
    })
    eyes(10,-1,5.8,2.45,[B,O])
    at(0,26,.12,()=>{
      stroke('M0 0L-14 -6Q-17 0 -14 6L0 0L14 6Q17 0 14 -6Z',W,2)
      oval(0,0,3.6,3.6,W)
    })
  })
  gate(7,63,B,true);gate(113,43,O,true)
  // Stencil-weight signage off a test chamber wall, cut square. The O splits into a pair of linked portals.
  at(60,136.5,0,()=>{
    c.lineCap='butt'
    let spread=7*(1-a)
    at(-34-spread,0,0,()=>stroke('M7 -4.1C7 -7.3 4.9 -8.1 .2 -8.1C-4.9 -8.1 -6.9 -7 -6.9 -3.9C-6.9 -1.1 -4.7 -.6 0 0C4.9 .6 7.1 1.4 7.1 4.2C7.1 7.2 4.9 8.1 0 8.1C-5 8.1 -7.3 7 -7.3 3.8',W,6))
    at(-10.4,-3*sin(TAU*now)*(1-abs(hop)),now*PI,()=>{
      arc(0,0,8.1,.17,PI-.17,B,6)
      arc(0,0,8.1,PI+.17,TAU-.17,O,6)
    })
    fill('M5 -11H15C21.2 -11 24.2 -8.4 24.2 -4C24.2 -.8 22.6 1.3 19.7 2.2L25.2 11H18.4L13.7 2.9H11.2V11H5ZM11.2 -5.9V-1.9H14.4C16.7 -1.9 17.7 -2.6 17.7 -3.9C17.7 -5.3 16.7 -5.9 14.4 -5.9Z',W)
    at(spread,0,0,()=>fill('M33.8 -11H40.9L48.4 11H42L40.8 7H33.7L32.5 11H26.3ZM37.3 -4.6L35.1 2.3H39.4Z',W))
  })
  type('STUDIO',60,159.5,'900 6.9px Arial',W,54,4)
  both(sign=>{for(let j=0;j<4;j++)oval(15+j*4,157,.95,.95,sign>0?B:O)})
}
// An antique capital alphabet cut for the golden seal.
const roman=[
'M15 0L15.5 6H14.7C14 1 5 -1 4.9 3.8C4.8 7.8 16.6 7.7 16.1 14.2C15.6 19.6 10 20.2 4.3 18.6L2.1 19.2L1.4 12.4H2.2C4.4 19.6 13.1 19.5 13.2 15.4C13.2 10.7 1.8 11 2 5C2.1 1.3 6.1 -.8 11.7 .5L13.4 1Z',
'M10 -.25C23 -.25 23 19.25 10 19.25C-3 19.25 -3 -.25 10 -.25ZM9.2 .9C1.6 1.1 3.1 18.1 10.7 18.1C18.2 18.1 16.8 .9 9.2 .9Z',
'M0 .2H10C18 .2 19 8 11.5 9.5C14 13 16.4 18 20 18.5V19H16C12.6 19 10.2 12.6 8 10.1H6V16Q6 18.4 9.4 18.4V19H0V18.4Q2.7 18.4 2.7 16V3Q2.7 .8 0 .8ZM6 1.4V9C14.5 10.2 15.4 .3 6 1.4Z',
'M-1 19V18.4Q1.4 18.2 2.4 16L9.4 -.7H10.3L17.6 16Q18.6 18.4 21 18.4V19H11.4V18.4Q15 18.5 13.8 16L12 11.8H5.6L4 16Q3.1 18.3 6.3 18.4V19ZM6.1 10.6H11.5L8.7 4Z']
function ring(u,now){
  let a=ease(u*2.45),f=s(u,.76,1),t=TAU*now
  // Binding rings. The three moving endpoints flare, then shear apart.
  for(let [x,y,r,phi,dir] of [[60,48,43,-PI/2,1],[41,71,38,2.51,-1],[79,71,38,.63,1]]){
    let start=phi+dir*(now*.44+f*4),end=phi+dir*(now*.44+a*6.1)
    arc(x,y,r,min(start,end),max(start,end),G,1.57)
    arc(x,y,r+2.5,min(start,end),mix(min(start,end),max(start,end),.34),G,.52)
    shine(x+r*cos(end),y+r*sin(end),5.3*(1-f),GP)
  }
  // Negative space around the silhouette.
  cut(()=>oval(60,61,38.5,34))
  seg(60,-1,60,3+113*a,G,1.23)
  arc(60,-51,70,1.05,2.09,G,1.75)
  arc(60,8,100,1.19,1.95,G,1.15)
  for(let y of [7,18,108,115])fill('M60 '+(y-5)+'l2 5l-2 5l-2 -5Z',GP)
  at(60,61-2*sin(PI*now),0,()=>{
    bothLocal(sign=>at(-13,-9,-.19*(1-a)+.04*sin(t),()=>{
      let p='M5 -4C-11 -17 -13 -34 -25 -27C-37 -20 -35 3 -29 17C-24 31 -11 30 -13 17C-16 4 -18 -2 -7 4Z'
      cut(()=>stroke(p,W,4.4));fill(p,G)
      cut(()=>fill('M-22 -21C-35 -7 -26 13 -20 20C-25 3 -29 -5 -22 -21Z'))
    }))
    let h='M0 -19C14 -19 22 -10 22 1C22 12 10 17 0 22C-10 17 -22 12 -22 1C-22 -10 -14 -19 0 -19Z'
    cut(()=>stroke(h,W,5.5));fill(h,G)
    eyes(10.2,1,5.3,2)
    cut(()=>fill('M0 -18L2.1 -11L0 -7L-2.1 -11Z'))
    cut(()=>oval(0,27,14,6))
    bothLocal(()=>{fill('M-3 26Q-10 21 -17 20L-14 27L-17 31Q-8 31 -3 26Z',G)
      fill('M-4 28L-12 41L-8 39L-6 42L-2 28Z',G)})
    fill('M0 21L3 26L0 32L-3 26Z',GP)
  })
  for(let j=0;j<29;j++){
    let v=fract(j*.618+now*.76),w=fract(j*.792+now*.18),x=-16+151*w+sin(j+now*7)*6,y=118-119*v
    if(x>19&&x<101&&y>28&&y<97)continue
    let r=(.65+(j%6)*.31)*sin(v*PI)*min(1,14*w,14*(1-w))
    at(x,y,j+now*5,()=>fill('M0 -1Q1.2 0 0 1Q-1.2 0 0 -1Z',j%2?G:GP),r)
  }
  let spread=(1-a)*9
  for(let j=0;j<4;j++)at(11+j*25+(j-1.5)*spread,126,0,()=>fill(roman[j],G))
  const glint=lap(now,0,1.7)
  shine(11+94*glint,126,4.6*sin(PI*glint),GP)
  type('STUDIO',60,159,'8px Georgia,serif',GP,51,3.7)
  both(()=>{seg(12,156.3,29,156.3,G,.52);shine(24,156.3,2.8,G)})
}
function bothLocal(f){f(1);at(0,0,0,()=>f(-1),-1,1)}
// Book hand with a broad pen: upright, heavy on the slant, a thorn where the pen lifts.
const quill=[
'M30-31L25-53C17-46 8-55-8-53C-30-50-41-35-35-18C-29-2-6 1 9 9C23 17 20 35 4 40C-13 45-30 36-37 17L-42 21L-37 53C-29 45-16 54 2 52C29 49 45 32 39 11C32-7 10-11-6-19C-20-26-18-39-4-43C10-46 22-41 27-29Z',
'M5-54C33-47 47-24 47 2C47 30 27 50-5 54C-33 47-47 24-47-2C-47-30-27-50 5-54ZM-6-42C-21-35-25-18-25-3C-25 18-12 36 6 42C21 35 25 18 25 3C25-18 12-36-6-42Z',
'M-49-46L-40-51L-14-50C18-55 38-43 38-25C38-9 25 1 11 4C21 18 32 34 51 41L47 49C24 53 11 34-5 7L-9 7V34L2 45L-3 51L-20 46L-42 51L-46 46L-31 35V-37L-46-40ZM-9-42V-3C8-4 16-12 16-25C16-39 6-44-9-42Z',
'M-30-60C-20-49-12-55-4-55L11-51L41 34L54 43L50 50L29 46L7 51L4 46L17 38L10 19H-17L-24 37L-13 45L-17 51L-33 47L-51 51L-54 46L-39 38L-10-34C-14-46-26-44-30-60ZM-4-20L-14 10H7Z']
// Skies. A compass opens into a pair of wings and streams of wind.
function sky(u,now){
  let a=ease(u*3),f=s(u,.72,1),wave=sin(TAU*now),lift=sin(PI*now)
  let sail='M-20 0C-8 0 -7 -6 0 -4C5 -14 14 -10 17 -5Q21 -7 25 -3L40 -2L16 0Z'
  both(sign=>{
    at(60,61,.6*(1-a)+f*.42,()=>{
      arc(0,0,51,1.67,2.26+.44*a,A,1.4)
      arc(0,0,50,3.9,4.6,A,1.28)
      arc(0,0,54,1.78,2.45,A,.55)
      at(-40,16,-.1+.16*wave,()=>{
        for(let j=0;j<4;j++)at(0,j*4,-.38*(1-a)-.25*j,()=>{
          fill('M0 0Q-32 -6 -41 -29Q-39 0 -12 4Z',j===0?W:j===1?A:D)
        },(1-j*.14)*(.76+.24*a))
      })
    })
  })
  fill('M60 -2L63 9L73 11L63 14L60 26L57 14L47 11L57 9Z',W)
  fill('M60 3L62 11L60 18L58 11Z',A)
  fill('M60 100L64 111L60 118L56 111Z',A)
  for(let j=0;j<3;j++){
    let x=-36+192*fract(now+j*.37)
    fade(s(x,-36,-11)*s(x,146,110),()=>at(x,[34,102,113][j],-.11,()=>fill(sail,j===0?W:A),[.68,1,.54][j]))
  }
  // The head banks into the wind. Both ears climb with different delays.
  at(59+wave*3,63-4*lift,.19+.085*wave,()=>{
    cut(()=>oval(0,0,35,31))
    at(-13,-10,-.17+.32*sin(now*6-2),()=>{
      let p='M4 -1C-9 -19 -22 -5 -40 -15C-55 -22 -57 -5 -43 1C-24 10 -16 2 0 11Z'
      cut(()=>stroke(p,W,5.5));fill(p,A)
    })
    at(13,-11,-.22+.17*sin(now*6),()=>{
      let p='M-4 1C-2 -15 6 -17 13 -29C20 -47 36 -39 30 -24C24 -9 12 -10 8 5Z'
      cut(()=>stroke(p,W,5));fill(p,A)
    })
    cut(()=>oval(0,0,25,23))
    oval(0,0,22.7,20.7,A)
    eyes(10.9,0,5.9,2.35)
    at(0,26,.05,()=>{
      at(-4,0,.12*wave,()=>{
        let p='M0 0C-12 8 -26 0 -42 9L-34 10L-38 15C-19 4 -12 17 0 0Z'
        cut(()=>stroke(p,W,3));fill(p,A)
      })
      cut(()=>oval(0,0,15,6))
      fill('M-4 0Q-19 -14 -14 5Q-13 9 -4 0M4 0Q17 -14 15 4Q13 9 4 0',W)
      fill('M0 -5L4 0L0 6L-4 0Z',A)
    })
  })
  for(let j=0;j<11;j++){
    let v=fract(.38*j+now*.74),x=-30+181*v,y=11+(j*31)%104+5*sin(j+TAU*now)
    if(x<16||x>105)shine(x,y,(.5+.5*cos(10*now+j))*4.8*min(1,16*v,16*(1-v)),W)
  }
  for(let j=0;j<3;j++){
    let x=-36+192*fract(now*1.13+j*.4),y=101+j*3
    fade(s(x,-23,10)*s(x,145,110),()=>at(x,y,-.085,()=>fill('M-32 0Q-6 1 22 -5Q1 2 -32 0',W)))
  }
  // Tall initial, three smaller capitals on one line, the last with a drawn-out thorn.
  quill.forEach((d,j)=>at([25,49.5,73,96][j],[136,138,138,138][j],0,()=>fill(d,W),[.27,.225,.225,.225][j]))
  shine(108,125,4.4*lift,W)
  type('STUDIO',60,161,'bold 7.3px Georgia,serif',W,49,3.6)
  both(()=>fill('M12 158L31 157L23 159.4Z',W))
}

const specials=[(u,now)=>standard(u,now,false),strands,cyber,portals,ring,sky,(u,now)=>standard(u,now,true)]
const tools={c,at,fade,cut,clip,crop,withState,fill,stroke,seg,oval,arc,shine,dash,type,s,ease,fract,lap}
// `u` is the pose: how far the logo has formed (and, past its rest, come loose again).
// `now` is the living clock: the same as the pose, plus however long it has been resting.
// With `over` the picture goes on top of what is there already.
// `day` only tells an edition which page it is on (tools.light): its shader may do the rest.
return (index,u,flatDay=false,isFlat=false,now=u,over=false,day=flatDay,standIn=null)=>{
  const edition=editions[worlds[index].key]
  flatLight=flatDay;tar=isFlat&&index===1&&!edition
  c.resetTransform(); if(!over)c.clearRect(0,0,mask.width,mask.height)
  const scale=mask.width/192
  c.setTransform(scale,0,0,scale,36*scale,11*scale)
  c.lineCap=c.lineJoin='round'
  withState(()=>{
    if (!edition) specials[index](u,now)
    else {
      tools.maps=standIn||picturesOf(worlds[index].key).images;tools.light=day;tools.shaded=!isFlat
      edition[act](tools,u,now)
    }
  })
}
}
