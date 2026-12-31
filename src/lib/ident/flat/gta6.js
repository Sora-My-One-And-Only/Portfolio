export const notes={
 idea:'两只长耳朵先竖成一个 V，右耳撑不住自己的重量，翻下来垂成一根 I，耳朵自己拼出「VI」。耳朵里是一整片傍晚：蓝、紫、洋红、橙，棕榈的影子一棵棵滑过去，像开着车经过。停稳以后，墨镜滑到鼻尖，它从镜框上面看你一眼，眨一下，再把墨镜顶回去。',
 research:'官网首屏的动画逐帧看过：封面的十块画面先散开、偏暗，再以不同的快慢合拢，数字从透明的轮廓变亮，标题一行一行出现；把旧标志切成封面画格、再合成新标志，就是从这里来的。系列封面的画师 Stephen Bliss 说过，他当年把画面里不暴力的部分切出来，放进一个个方格，也很高兴第六部还在用这套格子。有人归纳过系列封面的规矩，其中一条是总有人戴墨镜，所以扣子眼放在墨镜后面。新版标志把内圈改成全白的线，又加了一圈外边，好放进拼贴里；数字里的棕榈剪影是向《罪恶都市》致意。这里只取这套「白线、紫边、深色外框」的画法，和棕榈的明暗关系（上面比天空深，下面比天空浅），数字和标题字都没有描。标题的比例是量出来的：竖画约为字高的 .28，字里、字间、行间的缝一样宽；R 的腿落进下一行的 d，是自己画的连字。',
 sources:['https://www.rockstargames.com/VI','https://www.backmarket.com/en-us/c/consoles-and-gaming/grand-theft-auto-stephen-bliss-interview','https://www.dazeddigital.com/art-photography/article/71352/1/stephen-bliss-gta-grand-theft-auto-vi-gaming-artwork-rockstar-games','https://kotaku.com/the-rules-of-grand-theft-auto-box-art-468242304','https://rockstarintel.com/new-gta-6-cover-art-wallpapers-logo-released/','https://www.designrush.com/best-designs/logo/gta-6-logo-design','https://fontsinuse.com/typefaces/26157/Pricedown'],
}
export const overlap=.4
export const legibleAt=.56
export const fit=.96
const {sin,cos,PI,min,max,pow,atan2,exp,abs}=Math,deg=PI/180
const clamp=v=>max(0,min(1,v)),smooth=(v,a,b)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k
// A push that rings out: nothing before `from`, then a decaying swing.
const ring=(t,from,rate,fade)=>t<from?0:exp((from-t)*fade)*sin((t-from)*rate)
const plum='#1d002e',white='#ffffff'

// ---- title. One cell is 190 x 290, stem 82, slit 26: every counter, every gap between
// letters and the gap between the two lines is the same dark slit.
const S='M46 0H146C176 0 190 14 190 44V84H82V110H146C176 110 190 124 190 154V246C190 276 176 290 146 290H44C14 290 0 276 0 246V206H108V180H44C14 180 0 166 0 136V46C0 14 14 0 46 0Z'
const O='M46 0H144C176 0 190 14 190 46V244C190 276 176 290 144 290H46C14 290 0 276 0 244V46C0 14 14 0 46 0ZM82 78V212H108V78Z'
const R='M0 0H136C174 0 190 16 190 52V112L167 138L190 164V290H108V182H82V290H0ZM82 74V114H108V74Z'
const A='M46 0H144C176 0 190 14 190 46V290H46C14 290 0 276 0 246V154C0 124 14 110 44 110H108V62H82V84H0V46C0 14 14 0 46 0ZM82 178V216H108V178Z'
const T='M0 0H82V34H190V110H82V214H108V136H190V244C190 276 176 290 144 290H46C14 290 0 276 0 244V110H-15V50L0 34Z'
const U='M0 0H82V214H108V0H190V290H46C14 290 0 276 0 244Z'
const D='M46 0H190V290H46C14 290 0 276 0 244V46C0 14 14 0 46 0ZM82 78V212H108V78Z'
const I='M0 0H82V54H0ZM0 80H82V290H0Z'
const block='M46 0H146C176 0 190 14 190 44V246C190 276 176 290 146 290H44C14 290 0 276 0 246V46C0 14 14 0 46 0Z'
const line=(letters,x,y)=>letters.map(([d,w])=>{const p={path:new Path2D(d),hull:new Path2D(d===S?block:d),x,y,w};x+=w+30;return p})
const sora=line([[S,190],[O,190],[R,190],[A,190]],220,0),studio=line([[S,190],[T,190],[U,190],[D,190],[I,82],[O,190]],0,318)

// ---- palms. A frond is a rib with a bare stem; long leaflets hang below it, short ones stand above.
function frond(p,a,L,drop,n=9){
 const dir=cos(a)>=0?1:-1,rib=j=>{const v=j/n;return [cos(a)*L*v,sin(a)*L*v+drop*L*v*v]}
 const size=v=>L*(.018+.165*pow(sin(PI*pow(clamp((v*.96-.1)/.9),.72)),.75))
 const turn=j=>{const [x,y]=rib(j),[X,Y]=rib(j+.1);return atan2(Y-y,X-x)},off=(x,y,h,r)=>[x+cos(h)*r,y+sin(h)*r]
 const leaf=(tip,cut,h,r)=>{const [x,y]=off((cut[0]+tip[0])/2,(cut[1]+tip[1])/2,h,r);return [x,y]}
 p.moveTo(0,0)
 for(let j=1;j<=n;j++){const h=turn(j),k=size(j/n)*.62,tip=off(...rib(j),h-dir*(.62-.3*j/n),k),cut=off(...rib(j-.35),h-dir*1.5,k*.22);p.lineTo(...cut);p.quadraticCurveTo(...leaf(tip,cut,h-dir*1.5,k*.12),...tip)}
 p.lineTo(...off(...rib(n),turn(n),L*.09))
 for(let j=n;j>=1;j--){const h=turn(j),k=size(j/n),tip=off(...rib(j),h+dir*(1.02-.55*j/n),k),cut=off(...rib(j-.55),h+dir*1.3,k*.18);p.lineTo(...tip);p.quadraticCurveTo(...leaf(tip,cut,h,-k*.1),...cut)}
 p.closePath()
}
const palm=(list,trunk)=>{const p=new Path2D(trunk);list.forEach(a=>frond(p,...a));return p}
const palms=[
 palm([[-3.62,190,.34],[-3.12,248,.42],[-2.62,250,.5],[-2.06,196,.5],[-1.42,170,.4],[-.86,226,.5],[-.36,258,.44],[.14,238,.36],[.6,170,.3]],'M-9 -4C2 180 -2 400 -58 700H-22C32 420 30 180 12 -4Z'),
 palm([[-3.42,220,.36],[-2.86,256,.46],[-2.3,216,.54],[-1.7,160,.4],[-1.1,206,.5],[-.6,250,.5],[-.1,250,.38],[.42,196,.32]],'M-11 -4C-28 180 -20 400 22 700H56C10 400 -2 180 9 -4Z'),
]

// ---- an ear is a ribbon: a spine that can bend, with its own width on either side.
function ear(x,y,length,heading,wide,v0){
 const a=[],b=[],vs=[-40/length];for(let j=0;j<=60;j++)vs.push(v0*j/60);for(let j=1;j<=16;j++)vs.push(v0+(1-v0)*sin(j/16*PI/2))
 const spine=new Path2D(),places=[];spine.moveTo(x,y)
 let last=0
 for(const v of vs){
  const m=heading((v+last)/2*length),d=(v-last)*length;x+=cos(m)*d;y+=sin(m)*d;last=v
  const h=heading(v*length),[l,r]=wide(v,v*length);a.push([x+sin(h)*l,y-cos(h)*l]);b.push([x-sin(h)*r,y+cos(h)*r])
  if(v<=v0){spine.lineTo(x,y);places.push([x,y,h,v*length,l,r])}
 }
 const all=[...a,...b.reverse()],p=new Path2D(),n=all.length,mid=i=>[(all[i%n][0]+all[(i+1)%n][0])/2,(all[i%n][1]+all[(i+1)%n][1])/2]
 p.moveTo(...mid(0));for(let i=1;i<=n;i++)p.quadraticCurveTo(...all[i%n],...mid(i));p.closePath()
 return {path:p,spine,at:s=>places.reduce((q,w)=>abs(w[3]-s)<abs(q[3]-s)?w:q)}
}
const cap=(v,v0,e)=>v<v0?1:pow(max(0,1-pow((v-v0)/(1-v0),e)),1/e)

const head='M340 336C286 336 254 346 255 382C258 452 320 540 418 540C516 540 578 452 581 382C582 346 550 336 496 336Z'
const disc='M41 0C41 23 23 41 0 41C-23 41 -41 23 -41 0C-41 -23 -23 -41 0 -41C23 -41 41 -23 41 0Z'
const cross=new Path2D('M-46 -8H46V8H-46Z')
const frame='M-166 -54C-170 -62 -164 -68 -154 -68H-28C-14 -68 -10 -60 0 -60C10 -60 14 -68 28 -68H154C164 -68 170 -62 166 -54L152 14C146 48 126 62 96 62H66C38 62 24 46 18 18L12 -12C10 -24 -10 -24 -12 -12L-18 18C-24 46 -38 62 -66 62H-96C-126 62 -146 48 -152 14Z'
const lens='M-146 -47H-36C-29 -47 -27 -43 -28 -35L-36 14C-40 36 -50 46 -70 46H-94C-118 46 -132 36 -137 10L-149 -39C-150 -45 -150 -47 -146 -47Z'
const lens2=new Path2D(lens);lens2.addPath(new Path2D(lens),new DOMMatrix([-1,0,0,1,0,0]))
const sunset=[[0,'#2f60d2'],[.09,'#4f4dc4'],[.18,'#7b3dc2'],[.27,'#b036c0'],[.36,'#dd38b8'],[.45,'#f54a9e'],[.54,'#ff5e8c'],[.63,'#ff6f74'],[.74,'#ff8350'],[.88,'#ffa645'],[1,'#ffc25a']]
// moments
const SHUT=.385,DROP=.448,LAND=.553

// At rest it goes on cruising: the palms drive past for ever, street lights slide over the shades, the head
// nods to the radio. Every five seconds the shades slip down and it winks. Leaving, it throws its chin up.
export const rest=.7
const ROUND=2.1
export function paint({c,at,fill,stroke,clip,fade},t,now=t){
 const T=now<rest?t:rest+(now-rest)%ROUND,live=smooth(t,.58,rest),bye=smooth(t,.79,.85)*(1-smooth(t,.91,.985))
 const u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0);c.translate(400,400);c.scale(.945,.945);c.translate(-404,-402)
 const grad=(x,y,X,Y,stops)=>{const g=c.createLinearGradient(x,y,X,Y);stops.forEach(s=>g.addColorStop(...s));return g}
 const sky=grad(0,34,0,620,sunset),rim=grad(0,34,0,620,[[0,'#350055'],[.5,'#3a0154'],[1,'#8a0588']])
 c.lineJoin='round'
 // ---- a palm for the skies of the collage; the transition picks it up from here
 if(t<.3){
  c.save();c.setTransform(u*.29,0,0,u*.29,u*718,u*292);c.fillStyle=white;c.fill(palms[0]);c.restore()
 }
 // ---- how far the right ear has fallen, and how long its weight has pulled it
 const fell=pow(clamp((t-DROP)/(LAND-DROP)),2.6),nod=7*ring(t,SHUT,40,18)+9*ring(t,LAND,36,14)+live*3*sin((now-.7)*8.4)-13*bye
 const droop=s=>{const q=t-DROP-.03*clamp((s-300)/536);return q<=0?0:154*pow(clamp(q/.1),2.2)+10*ring(q,.1,38,13)+live*(2.6*sin((now-.7)*5.2-s*.0035)+5*ring(T,1.36,20,6))}
 const curl=-12*smooth(t,.405,DROP)*(1-smooth(t,DROP,DROP+.05)),lean=5*ring(t,SHUT,34,16)-4*ring(t,LAND,30,12)+2.2*sin((now-.7)*5.2)+7*bye
 const pull=8*smooth(t,.462,.505)*(1-smooth(t,.53,.575))
 const sharp=smooth(droop(300),60,150),fold=s=>mix(smooth(s,100,420),.4156*smooth(s,240,288)+.5844*smooth(s,322,364),sharp)
 const turn=s=>(-64+pull+lean*.4+curl*smooth(s,80,330)+droop(s)*fold(s))*deg
 let L=0;const most=mix(332,836,fell)+24*ring(t,LAND,40,14)
 for(let x=466;L<most;L+=4){const h=turn(L);x+=cos(h)*4;if(x+57*sin(h)>770)break}
 L=min(L,most)
 c.translate(0,nod)
 const left=ear(370,342,334,s=>(-116-.006*s-lean*(.5+s/500))*deg,v=>[(50+12*smooth(v,0,.6))*cap(v,.86,2.3),(50+10*smooth(v,0,.6))*cap(v,.56,1.9)],.56)
 const vl=mix(.56,.86,fell),vr=mix(.84,.92,fell)
 const right=ear(466,342,L,turn,v=>{const w=50+mix(11,7,fell)*smooth(v,0,mix(.6,.25,fell))+5*fell*smooth(v,.5,.86);return [w*cap(v,vl,2),w*cap(v,vr,2)]},vl)
 const body=[left.path,right.path,new Path2D(head)]
 const contour=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;body.forEach(p=>c.stroke(p))}
 contour(plum,52);contour(rim,38);contour(white,16)
 c.fillStyle=sky;body.forEach(p=>c.fill(p));c.lineWidth=80;c.strokeStyle=sky;c.lineCap='butt';c.stroke(right.spine);c.lineCap='round'
 const all=new Path2D();body.forEach(p=>all.addPath(p))
 clip(all,()=>{
  const g=c.createRadialGradient(676,610,10,676,610,150);g.addColorStop(0,'#ffdc78d0');g.addColorStop(1,'#ffdc7800');c.fillStyle=g;c.fillRect(560,440,260,220)
  const dark=grad(0,34,0,330,[[0,'#1a2ea8c8'],[.35,'#3a22a8a8'],[1,'#8a1fb000']]),pale=grad(0,250,0,620,[[0,'#ff9ae800'],[.25,'#ffa6dc78'],[.6,'#ffc0b888'],[1,'#ffe8a898']])
  const go=210*(now-.7)-300*(exp(-7*(now-.4))-exp(-2.1)),lap=(x,p)=>((x+300)%p+p)%p-300
  const cast=(ink,i,x,y,k)=>{const p=new Path2D();p.addPath(palms[i],new DOMMatrix([k,0,0,k,x,y]));c.fillStyle=ink;c.fill(p)}
  const far=[[0,250,92,.6],[1,650,120,.66],[1,-90,120,.66],[0,990,92,.6]],near=[[1,668,380,.7],[0,300,404,.72],[1,1036,380,.7],[0,-68,404,.72]]
  for(const [i,x,y,k] of far)cast(dark,i,lap(x-go,1480),y,k)
  for(const [i,x,y,k] of near)cast(pale,i,lap(x-go*1.3,1472),y,k)
 })
 // ---- the fold: the hanging half lies in front, its edge runs on up into the ear
 if(L>640){
  const edge=s=>{const [x,y,h,,,r]=right.at(s);return [x-sin(h)*r,y+cos(h)*r]},[x,y]=edge(500),[X,Y]=edge(600)
  clip(right.path,()=>at(x,y,atan2(x-X,Y-y),()=>{
   c.globalAlpha=smooth(L,640,760)
   c.fillStyle='#2a0a7a70';c.fill(new Path2D('M-12 -96C-38 -164 -52 -210 -46 -290H0V-40Z'))
   c.fillStyle='#3a0154';c.fill(new Path2D('M-4 -74L-21 -112C-20 -164 -13 -210 -6 -242H-2V-74Z'))
   c.fillStyle=white;c.fill(new Path2D('M0 0H-8C-8 -118 -7 -192 -2 -250H0Z'))
  }))
 }
 // ---- button eyes and the shades in front of them
 const slip=smooth(T,.78,.86)-smooth(T,1.31,1.345),gy=98*slip+12*ring(t,LAND,30,13)-9*ring(T,1.345,46,22),gr=-.03+.05*slip,ey=372-10*slip,wink=smooth(T,1.0,1.02)-smooth(T,1.09,1.115)
 for(const s of [-1,1])at(418+s*88,ey,0,()=>{fill(disc,plum);fill(disc,'#4a1668');at(0,0,0,()=>fill(disc,plum),.8)})
 fade(.3,()=>clip(head,()=>at(418,388+gy,gr,()=>fill(frame,'#8a1060'))))
 at(418,374+gy,gr,()=>{
  fill(frame,plum)
  c.fillStyle=grad(0,-48,0,46,[[0,'#24083f'],[.55,'#5b1c78'],[1,'#a02c84']]);c.fill(lens2)
  clip(lens2,()=>{for(const x of [-88,88])at(x-34*sin((now-.62)*4.4),0,0,()=>{c.fillStyle='#c45fd04a';c.fill(new Path2D('M8 -60H44L10 60H-26ZM56 -60H66L32 60H22Z'))})})
  for(const s of [-1,1])at(0,0,0,()=>{fill('M-150 -60H-40L-44 -56H-148Z','#7a3cb0');},s,1)
 })
 for(const s of [-1,1])for(const r of [-1,1])at(418+s*88,ey-s*2.6,-.03+r*.74*(s>0?1-wink:1),()=>{c.fillStyle=white;c.fill(cross)},1-.24*slip)
 fill('M402 450H434C441 450 443 455 439 460L424 474C420 478 416 478 412 474L397 460C393 455 395 450 402 450Z',plum)
 // ---- a bandana knotted round the ear
 const [bx,by,bh]=left.at(148)
 at(bx,by,bh+PI/2+.04,()=>{
  const wing='M4 -11C26 -22 46 -40 80 -56C82 -38 82 -22 77 -7C88 8 94 24 95 44C64 36 30 26 4 12Z'
  for(const s of [-1,1])at(0,0,0,()=>stroke(wing,plum,20),s,1)
  for(const s of [-1,1])at(0,0,0,()=>{fill(wing,'#20bdb8');fill('M8 3C34 7 58 1 77 -7C88 8 94 24 95 44C64 36 30 26 4 12Z','#0f8496');fill('M16 -14C36 -25 54 -38 74 -48C60 -32 42 -18 24 -8Z','#b4f7e2')},s*(1+.05*live*sin(now*9+s)),1+.05*live*sin(now*9+s+1.5))
  fill('M-15 -18C-6 -23 6 -23 15 -18C20 -6 20 7 15 19C6 24 -6 24 -15 19C-20 7 -20 -6 -15 -18Z',plum)
  fill('M-10 -14C-4 -17 4 -17 10 -14C14 -5 14 6 10 15C4 18 -4 18 -10 15C-14 6 -14 -5 -10 -14Z','#20bdb8')
 },.84)
 c.translate(0,-nod)
 // ---- title: the two lines slide into each other until the leg of the R drops into the d
 c.lineJoin='miter';c.miterLimit=4
 at(76,502,0,()=>{
  const apart=1-smooth(t,.4,.505),dx=[110*apart,-110*apart],lock=smooth(t,.5,.53)
  const drawn=[...sora.map(l=>({...l,X:l.x+dx[0]})),...studio.map(l=>({...l,X:l.x+dx[1]}))].map(l=>({...l,Y:l.y-34*max(0,ring(t,LAND+.00006*(1070-l.X),52,24))}))
  const each=f=>drawn.forEach(l=>at(l.X,l.Y,0,()=>f(l)))
  const glide=260*live*sin((now-.7)*2.6);each(l=>{c.strokeStyle=grad(glide-l.X,-40-l.Y,1100+glide-l.X,620-l.Y,[[0,'#ff9a3c'],[.3,'#ff2f92'],[.7,'#d81a9c'],[1,'#8a1fb0']]);c.lineWidth=74;c.stroke(l.hull)})
  each(l=>stroke(l.hull,plum,44))
  at(dx[0],0,0,()=>fill('M228 20H1056V330H228Z',plum));at(dx[1],0,0,()=>fill('M8 330H1160V590H8Z M60 300H1120V400H60Z',plum))
  c.fillStyle=white;each(l=>c.fill(l.path,'evenodd'))
  c.fillRect(768+dx[0],280,82,8+42*lock)
 },.44)
}
// ---- the cover collage: eight panes. Where they cut the old picture (x0, x1, y0, y1), where they
// stand pulled apart, how much their upper and lower edges lean, what they look at (focus x, y, zoom on
// the new and on the old picture), when they open, change and close, and the colours of their ground.
const CUTS=[[14,268,14,262],[14,268,262,476],[14,268,476,786],[268,562,14,238],[268,562,238,486],[268,562,486,786],[562,786,14,398],[562,786,398,786]]
const APART=[[36,252,86,258],[18,252,284,470],[40,252,496,740],[278,548,28,214],[278,548,240,480],[278,548,506,774],[574,782,64,372],[574,762,398,712]]
const LEAN=[[.03,.05],[.05,-.055],[-.055,-.03],[-.03,-.05],[-.05,.045],[.045,.03],[.035,.06],[.06,-.035]]
const LOOK=[[250,142,1.45,1.5],[300,214,1.55,1.9],[118,688,1.62,1.35],[412,232,1.35,1.3],[414,356,.86,1.15],[447,560,1.7,1.4],[562,176,1.3,1.5],[512,690,1.75,1.8]]
const WHEN=[[.012,.42,.65],[.125,.335,.69],[.075,.47,.61],[.1,.375,.63],[.15,.45,.71],[.05,.355,.67],[.035,.3,.615],[.135,.4,.66]]
const HIGH=[[.1,.6,.68],[.36,.24,.7],[1.,.36,.55],[.88,.32,.62],[.07,.42,.55],[.24,.24,.66],[1.,.46,.4],[.5,.28,.74]]
const LOW=[[.5,.84,.76],[.78,.38,.75],[1.,.68,.38],[1.,.66,.56],[.2,.74,.7],[.62,.38,.8],[1.,.76,.4],[1.,.48,.66]]
// The collage without WebGL: the same panes on plain grounds, which shrink away behind the figure.
export function enter2d(c,from,to,k){
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(x,a,b)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},go=(a,b,x)=>a+(b-a)*x,u=c.canvas.width/800
 const shut=ease(k,.76,.97),near=1+.12*(k-.45),rule=9*(1-ease(k,.76,.85))
 const quad=(p,x0,x1,top,bot)=>{p.moveTo(x0,top(x0));p.lineTo(x1,top(x1));p.lineTo(x1,bot(x1));p.lineTo(x0,bot(x0));p.closePath()}
 c.scale(u,u)
 // the old picture stands until its pane opens
 const rest=new Path2D()
 CUTS.forEach((b,i)=>{
  const o=ease(k,WHEN[i][0],WHEN[i][0]+.12),col=i/3|0,mid=(b[0]+b[1])/2;if(o>=1)return
  const up=x=>i%3?b[2]+LEAN[i][0]*(x-mid):0,lo=x=>i===2||i===5||i===7?800:b[3]+LEAN[i][1]*(x-mid)
  quad(rest,col?b[0]:0,col<2?b[1]:800,x=>col===1?go(up(x),lo(x),o):up(x),x=>col===1?lo(x):go(lo(x),up(x),o))
 })
 c.save();c.clip(rest);c.drawImage(from,0,0,800,800);c.restore()
 const panes=CUTS.map((b,i)=>{
  const o=ease(k,WHEN[i][0],WHEN[i][0]+.12);if(o<=0)return null
  const f=sat((k-WHEN[i][2])/.22),a=o*(1-f*f*(1.8-.8*f)),dir=(i/3|0)===1?1:-1,r=b.map((v,j)=>go(v,APART[i][j],a)),path=new Path2D(),mid=(r[0]+r[1])/2
  r[2]+=dir*a*24*(k-.42);r[3]+=dir*a*24*(k-.42)
  const top=x=>r[2]+LEAN[i][0]*(x-mid),bot=x=>r[3]+LEAN[i][1]*(x-mid);let g=sat((k-WHEN[i][1])/.15);g=g<.5?4*g**3:1-(2-2*g)**3/2
  quad(path,r[0],r[1],x=>dir>0?top(x):go(bot(x),top(x),o),x=>dir>0?go(top(x),bot(x),o):bot(x))
  return {i,b,r,a,g,dir,path,H:r[3]-r[2]+18,x:mid,y:(r[2]+r[3])/2}
 }).filter(Boolean)
 const ground=({r,x},n,shift)=>{
  const g=c.createLinearGradient(0,r[2]+shift,0,r[3]+shift),w=r[1]-r[0],col=v=>'#'+v.map(q=>Math.round(q*255).toString(16).padStart(2,'0')).join('')
  g.addColorStop(0,col(HIGH[n]));g.addColorStop(1,col(LOW[n]));c.fillStyle=g;c.fillRect(r[0]-20,r[2]+shift-30,w+40,r[3]-r[2]+60)
  if(n%3===0){c.save();c.globalAlpha=.6;c.fillStyle='#ffeebe';c.beginPath();c.arc(x+w*.18,go(r[2],r[3],.44)+shift,w*.2,0,Math.PI*2);c.fill();c.restore()}
  if(n%3===1)for(let j=0;j<6;j++){const h=(.3+.34*Math.abs(Math.sin(n*3.1+j*2.3)))*(r[3]-r[2]);c.fillStyle=col(HIGH[n].map((v,q)=>go(LOW[n][q],v,.6)));c.fillRect(r[0]+j*w/6-1,r[3]+shift-h,w/6+2,h+30)}
 }
 const show=(img,m,z,X,Y,whole)=>{
  c.save();c.translate(X,Y);c.scale(z,z);c.translate(-m[0],-m[1]);const d=img.width/800
  // the new picture carries a palm for the shader on its right side: left out here
  for(const [x,y,w,h] of whole?[[0,0,800,800]]:[[0,0,636,800],[636,0,164,230],[636,478,164,322]])c.drawImage(img,x*d,y*d,w*d,h*d,x,y,w,h)
  c.restore()
 }
 for(const p of panes){
  const {i,g,dir,path,H}=p
  c.save()
  if(shut>0){c.translate(418,400);c.scale(1-shut,1-shut);c.translate(-418,-400)}
  c.clip(path)
  if(g<1)ground(p,(i+5)%8,dir*g*H);if(g>0)ground(p,i,-dir*(1-g)*H)
  c.restore()
 }
 if(k<.93)for(const {i,b,a,g,dir,path,H,x,y} of panes){
  const cx=(b[0]+b[1])/2,cy=(b[2]+b[3])/2,F=LOOK[i]
  c.save();c.clip(path)
  if(g<1)show(from,[go(cx,go(cx,400,.52),a),cy],go(1,F[3]*near,a),x,y+dir*g*H,true)
  if(g>0)show(to,[go(cx,F[0],a),go(cy,F[1],a)],go(1,F[2]*near,a),x,y-dir*(1-g)*H,k>=.75)
  c.restore()
  if(rule>1){c.lineWidth=rule;c.strokeStyle='#1d002e';c.stroke(path)}
 }
 if(k>=.93)c.drawImage(to,0,0,800,800)
}
export const shader=`
// How much of a colour is painted sky: bright, saturated and neither teal nor purple edge.
float gta6Sky(vec4 c){
 vec3 r=c.rgb/max(c.a,.001);float hi=max(r.r,max(r.g,r.b)),lo=min(r.r,min(r.g,r.b));
 return c.a*smoothstep(.2,.32,hi-lo)*smoothstep(.58,.66,hi)*(1.-smoothstep(0.,.08,r.g-max(r.r,r.b-.15)));
}
vec4 gta6Layer(sampler2D tex,vec2 uv,float t){
 vec4 c=textureLod(tex,uv,0.);
 float y=uv.y*800.,hot=smoothstep(200.,620.,y);
 // hot air: the painted shadows waver, everything near an outline stays sharp
 vec2 o=vec2(sin(uv.y*95.+now*16.)+.5*sin(uv.y*151.+uv.x*30.+now*22.),0.)*(.0005+.0011*hot),e=vec2(.0075,0.);
 vec4 h=textureLod(tex,uv+o,0.);
 c=mix(c,h,gta6Sky(c)*gta6Sky(h)*gta6Sky(textureLod(tex,uv+e,0.))*gta6Sky(textureLod(tex,uv-e,0.)));
 // the white line is a tube: some of its light lies on the paint beside it
 vec4 b=vec4(0.);
 for(int i=0;i<4;i++)b+=.25*textureLod(tex,uv+vec2(i<2?.006:-.006,i%2==0?.006:-.006),3.);
 vec3 r=c.rgb/max(c.a,.001);
 float lit=min(b.r,min(b.g,b.b))/max(b.a,.2)-min(r.r,min(r.g,r.b)),hi=max(r.r,max(r.g,r.b));
 float on=smoothstep(.36,.6,t);
 c.rgb+=c.a*gta6Sky(c)*(1.-r)*smoothstep(.0,.5,lit)*.4*on;
 c.rgb+=c.a*smoothstep(.22,.3,hi)*(1.-smoothstep(.56,.64,hi))*smoothstep(.05,.5,lit)*vec3(.2,0.,.17)*on;
 if(!light){
  float g=.6*textureLod(tex,uv,4.8).a+.4*textureLod(tex,uv,5.8).a;
  g*=(1.-c.a)*on*(.2+.25*exp(-abs(t-.57)*22.));
  c+=vec4(mix(vec3(.42,.12,.95),vec3(1.,.2,.55),smoothstep(150.,560.,y))*g,g*.6);
 }
 return c;
}
// ---- the cover collage. Units of 800; columns are upright, the cuts between rows lean.
// gta6B: the eight cuts through the old picture (x0, x1, y0, y1). gta6S: the same panes pulled apart.
const vec4 gta6B[8]=vec4[8](${CUTS.map(v=>'vec4('+v+')')});
const vec4 gta6S[8]=vec4[8](${APART.map(v=>'vec4('+v+')')});
const vec2 gta6K[8]=vec2[8](${LEAN.map(v=>'vec2('+v+')')});
// what each pane looks at: focus x, y, zoom on the new picture, zoom on the old one
const vec4 gta6F[8]=vec4[8](${LOOK.map(v=>'vec4('+v+')')});
// when each pane opens, changes its picture, and closes up
const vec3 gta6D[8]=vec3[8](${WHEN.map(v=>'vec3('+v+')')});
const vec3 gta6T[8]=vec3[8](${HIGH.map(v=>'vec3('+v+')')});
const vec3 gta6U[8]=vec3[8](${LOW.map(v=>'vec3('+v+')')});
// the figure swollen by r: this is how far the painted ground still reaches
float gta6Grow(vec2 uv,float r){
 float a=textureLod(liveMap,uv,1.).a,l=max(1.,log2(max(1.,r*.2*res/800.)));
 if(r>.5)for(int i=0;i<24;i++){float h=float(i)*.2618;vec2 d=vec2(cos(h),sin(h))*r/800.;a=max(a,max(textureLod(liveMap,uv+d,l).a,textureLod(liveMap,uv+d*.52,l).a));}
 return smoothstep(.38,.62,a);
}
vec3 gta6Air(int i,vec2 q,vec4 r,float k){
 float w=r.y-r.x,x=(q.x-r.x)/w,y=(q.y-r.z)/(r.w-r.z),e=1./(w*res/800.),drift=.5*(k-.4);
 vec3 a=gta6T[i],b=gta6U[i],g=mix(a,b,sat(y));
 int m=i%3;
 if(m==0){float d=length(vec2(x-.68-drift*.3,(q.y-mix(r.z,r.w,.44))/w));g=mix(g,mix(b,vec3(1.,.93,.7),.55),smoothstep(e,-e,d-.2));}
 if(m==1)for(int j=0;j<2;j++){float n=x*(6.-2.*float(j))+drift*(1.+float(j))+3.*float(i+j),h=hash(vec2(floor(n),float(j*7+3)));g=mix(g,mix(b,a,.45+.4*float(j)),step(.86-.34*h+.12*float(j),y));}
 // a palm in front of it, drifting by
 float side=(i/2)%2==0?1.:-1.,s=m==2?.42:m==0?.85:.62;
 vec2 c=vec2(718.+side*(q.x-r.x-w*(.5+side*(m==2?.2:.26)-drift*.6))*s,m==2?300.+(q.y-mix(r.z,r.w,.4))*s:474.+(q.y-r.w)*s);
 float leaf=c.x>637.&&c.x<799.&&c.y>232.&&c.y<475.?textureLod(liveMap,c/800.,.5).a:0.;
 return mix(g,a*vec3(.62,.5,.72),leaf*.62*(1.-smoothstep(.66,.74,k)));
}
vec4 gta6Cut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float px=800./res;
 float w=9.*(1.-smoothstep(.8,.92,k)),best=1e4,A=0.;int hit=-1;vec4 R=vec4(0.);
 w*=step(1.6,w);
 for(int i=0;i<8;i++){
  float o=smoothstep(gta6D[i].x,gta6D[i].x+.12,k);
  if(o<=0.)continue;
  float f=sat((k-gta6D[i].z)/.22),a=o*(1.-f*f*(1.8-.8*f)),dir=i/3==1?1.:-1.;
  vec4 r=mix(gta6B[i],gta6S[i],a);r.zw+=dir*a*24.*(k-.42);
  float x=q.x-.5*(r.x+r.y),top=r.z+gta6K[i].x*x,bot=r.w+gta6K[i].y*x;
  float d=max(max(r.x-q.x,q.x-r.y),max(top-q.y,q.y-bot));
  d=max(d,dir>0.?q.y-mix(top,bot,o):mix(bot,top,o)-q.y);
  if(d<best){best=d;hit=i;R=r;A=a;}
 }
 // where no pane has opened yet the old picture stands untouched
 int col=q.x<268.?0:q.x<562.?1:2,own=col*3,last=col==2?7:col*3+2;
 for(int j=0;j<2;j++)if(own<last&&q.y>gta6B[own].w+gta6K[own].y*(q.x-.5*(gta6B[own].x+gta6B[own].y)))own++;
 vec4 b=gta6B[own];float bx=q.x-.5*(b.x+b.y),o=smoothstep(gta6D[own].x,gta6D[own].x+.12,k);
 float up=own==col*3?0.:b.z+gta6K[own].x*bx,lo=own==last?800.:b.w+gta6K[own].y*bx;
 vec4 under=o<1.&&(col==1?q.y>mix(up,lo,o):q.y<mix(lo,up,o))?textureLod(prevMap,uv,0.):vec4(0.);
 if(hit<0)return under;
 float cover=sat(.5-(best-2.*step(w,0.))/px);
 if(cover<=0.)return under;
 // inside a pane: the strip with the old crop runs out, the new crop runs in behind it
 vec2 cr=.5*(R.xz+R.yw),cb=.5*(gta6B[hit].xz+gta6B[hit].yw);
 float g=sat((k-gta6D[hit].y)/.15);g=g<.5?4.*g*g*g:1.-pow(2.-2.*g,3.)*.5;
 float dir=hit/3==1?1.:-1.,H=R.w-R.z+18.,x=q.x-cr.x,near=1.+.12*(k-.45);
 float gap=dir<0.?R.w+gta6K[hit].y*x-g*H-q.y:q.y-(R.z+gta6K[hit].x*x+g*H);
 vec3 plum=vec3(.114,0.,.18);vec4 N=vec4(0.);vec3 air;
 if(gap>0.){
  vec2 s=q-vec2(0.,dir*g*H);
  air=gta6Air((hit+5)%8,s,R,k);
  vec2 m=mix(cb,vec2(mix(cb.x,400.,.52),cb.y),A)+(s-cr)/mix(1.,gta6F[hit].w*near,A);
  float e=0.;for(int i=0;i<8;i++){float h=float(i)*.7854;e=max(e,textureLod(prevMap,(m+vec2(cos(h),sin(h))*4.5)/800.,1.).a);}
  air=mix(air,plum,smoothstep(.2,.7,e));N=textureLod(prevMap,m/800.,0.);
 }else{
  vec2 s=q+vec2(0.,dir*(1.-g)*H);
  air=gta6Air(hit,s,R,k);
  vec2 m=mix(cb,gta6F[hit].xy,A)+(s-cr)/mix(1.,gta6F[hit].z*near,A);
  N=gta6Layer(liveMap,m/800.,t);
  if(k<.75&&m.x>636.&&m.y>230.&&m.y<478.)N=vec4(0.);
 }
 // the grounds draw in towards the figure, their dark border becomes its outline
 float shut=smoothstep(.76,.97,k),far=120.*(1.-shut),out1=1.,in1=1.;
 if(shut>0.){out1=gta6Grow(uv,far);in1=gta6Grow(uv,max(0.,far-9.*(1.-smoothstep(.9,.97,k))));}
 vec4 c=vec4(mix(plum,air,in1)*out1,out1);
 c=N+(1.-N.a)*c;
 float rule=max(smoothstep(-px,px,best+w),gap<0.&&gap>-18.&&g<1.?1.:0.);
 if(w>0.)c=mix(c,vec4(plum*out1,out1),rule);
 c=mix(under,c,cover);
 return mix(c,gta6Layer(liveMap,uv,t),smoothstep(.97,1.,k));
}
`
