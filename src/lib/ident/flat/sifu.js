// Two strokes of a flat brush, one drop of ink, four fat letters. The rabbit is knocked down once,
// its short black ears grow long and white on the ground, and it gets up as the old master.
export const notes={
 idea:'兔子的两只耳朵是两支蘸了墨的毛笔。两记重笔把上一枚标志抹成一个红色的“乂”，墨点落下成了一只短耳黑兔；SORA 四个字像扫堂腿一样把它扫倒，它倒在字上，世界褪成灰，耳朵和胡须越长越长、越长越白；睁眼，颜色从铜钱里涌回来，它起身，长耳甩过头顶，补上“父”字头上的两笔。停住以后，右耳尖勾两下：再来。',
 research:'标题：挨在一起的胖白字压在暗红的大笔触上，字边留着干笔的细线（字形自己画：竖笔是字高的 .44，横笔 .31，字缝和内孔只有 .06 到 .16）；副标是一条白刷痕里镂空的字。玩法：每次倒下再起来，人就老几岁，头发和胡子一点点变白；预告片里有倒地、褪色、毛发变长、睁眼、颜色涌回的一幕，这里照这个顺序做成了一次。汉字只借“父”的结构，没有描摹原标题的笔画。',
 sources:['https://www.gdcvault.com/play/1028808','https://www.sifugame.com/']
}
export const overlap=.25
export const legibleAt=.64
export const fit=.92
export const rest=.72

const RED='#a81318',LOW='#860c12',INK='#150d0e',BONE='#f3ece4',TYPE='#e9ecf4',FACE='#ffe8c4',ASH='#cbbfb3',COIN='#b98a4a',LID='#2c1719'
const {sin,cos,abs,min,max,pow,PI,hypot,floor}=Math
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,rnd=(i,s)=>{const v=sin(i*127.1+s*311.7+.5)*43758.5453;return v-floor(v)}

// ---- the brush: one spine, many lanes of hair ------------------------------------------------
function curve(P,n){
 const m=P.length-1,X=[],Y=[],U=[],V=[],q=j=>P[max(0,min(m,j))]
 for(let k=0;k<=n;k++){
  const f=min(m-1e-6,k/n*m),i=floor(f),t=f-i,a=q(i-1),b=q(i),c=q(i+1),d=q(i+2)
  const p=z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t)
  X.push(p(0));Y.push(p(1))
 }
 for(let k=0;k<=n;k++){const a=max(0,k-1),b=min(n,k+1),x=X[b]-X[a],y=Y[b]-Y[a],l=hypot(x,y)||1;U.push(-y/l);V.push(x/l)}
 return {X,Y,U,V,n}
}
const along=(W,u)=>{const m=W.length-1,f=min(m-1e-6,clamp(u)*m),i=floor(f),t=f-i,q=j=>W[max(0,min(m,j))],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2)
 return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}
const spot=(sp,u,o)=>{const f=min(sp.n-1e-6,max(0,u)*sp.n),i=floor(f),t=f-i;return[mix(sp.X[i],sp.X[i+1],t)+mix(sp.U[i],sp.U[i+1],t)*o,mix(sp.Y[i],sp.Y[i+1],t)+mix(sp.V[i],sp.V[i+1],t)*o]}
// A blade between two depths of the stroke, from u=a to u=b, thickest at `belly`.
function blade(path,sp,W,a,b,o,w,belly=.4,n=16){
 const A=[],B=[],k0=Math.log(.5)/Math.log(belly)
 for(let k=0;k<=n;k++){const v=k/n,u=a+(b-a)*v,h=w*pow(sin(PI*pow(v,k0)),.85),W0=along(W,u);A.push(spot(sp,u,o*W0-h));B.push(spot(sp,u,o*W0+h))}
 path.moveTo(...A[0]);for(let k=1;k<=n;k++)path.lineTo(...A[k]);for(let k=n;k>=0;k--)path.lineTo(...B[k]);path.closePath()
}
// The whole stroke as lanes. ends[j]: where lane j leaves the paper. gap(u): how far the hair has parted.
function lane(path,sp,W,s0,s1,{from=0,to=1,tip=.2,start=.01,gap=0,part=.7,fan=.1,edge=0},n=30){
 const mid=(s0+s1)/2,half=(s1-s0)/2,A=[],B=[]
 for(let k=0;k<=n;k++){
  const u=from+(to-from)*k/n,W0=along(W,u)*(1+fan*pow(clamp((u-part)/(1-part)),2))
  const e=pow(clamp((to-u)/tip),.66)*(start?pow(clamp((u-from)/start+.03),.5):1),h=half*(1-gap*clamp((u-part)/(1-part)))*e
  const z=.5*(1-clamp((u-part)/.1));A.push(spot(sp,u,(mid-h)*W0-(edge<0?0:z)));B.push(spot(sp,u,(mid+h)*W0+(edge>0?0:z)))
 }
 path.moveTo(...A[0]);for(let k=1;k<=n;k++)path.lineTo(...A[k]);for(let k=n;k>=0;k--)path.lineTo(...B[k]);path.closePath()
}
function sliver(p,[a,b,c,w]){const sp=curve([a,b,c],14);blade(p,sp,[w,w],0,1,0,w,.55,14)}
function wisp(p,[a,b,c,d,w]){const sp=curve([a,b,c,d],14);blade(p,sp,[w,w],0,1,0,w/2,.5,14)}
const solid=(T,path,col)=>{T.fill('M0 0',col);T.c.fill(path,'nonzero')}
const raw=(T,path,col)=>{T.c.fillStyle=col;T.c.fill(typeof path==='string'?new Path2D(path):path,'nonzero')}
// How the paint sits: long blades of heavier and thinner colour that follow the hair.
function grain(P,W,seed,n,wide){
 const sp=curve(P,60),p=new Path2D
 for(let i=0;i<n;i++){const a=rnd(i,seed)*.8,l=.14+.3*rnd(i,seed+1);blade(p,sp,W,a,min(1,a+l),-.94+1.88*((i+rnd(i,seed+2))/n),wide*(.3+.7*rnd(i,seed+3)),.3+.4*rnd(i,seed+4),20)}
 return p
}

// ---- the red: two strokes, right to left and left to right ------------------------------------
const PIE='M748 104C764 74 786 54 812 42L806 62L826 36C846 27 868 22 890 22L880 46L902 25L926 32C930 84 914 138 890 186L874 181L880 198C842 270 780 352 708 432L716 446C650 520 566 592 478 654L468 646L462 664C356 738 240 800 130 850C94 868 54 888 15 908C92 846 178 776 260 694C368 590 470 470 562 344C636 244 700 164 748 104Z'
const PATH_P=[[846,50],[726,232],[626,376],[506,522],[372,654],[204,782],[36,898]],WIDE_P=[82,94,84,84,78,48,6]
const PATH_N=[[104,50],[240,240],[392,428],[552,602],[704,756],[824,836],[930,852]],WIDE_N=[78,92,88,86,80,56,10]
const LIGHT_P=grain(PATH_P,WIDE_P,3,17,6.5),DARK_P=grain(PATH_P,WIDE_P,8,15,7),LIGHT_N=grain(PATH_N,WIDE_N,5,16,6.5),DARK_N=grain(PATH_N,WIDE_N,12,15,7)
const NA='M36 92C46 72 60 56 76 44L84 66L94 34C112 24 132 18 154 16L150 40L166 16L180 20C238 112 312 208 400 306C504 420 614 530 720 640C784 704 862 780 946 850C916 853 890 862 868 881L857 871L848 884L690 880C606 794 536 712 468 634L454 640L450 616C370 526 292 430 220 330L204 336L206 312C142 232 84 160 36 92Z'

// ---- letters, drawn on a 250 unit cap height: stem .44, bar .32, counters as slits --------------
const GLYPH={
 S:'M250 70C236 16 190 -7 130 -7C54 -7 6 28 6 84C6 128 42 146 100 156L140 163L10 166C0 168 -2 178 1 190C10 236 60 257 130 257C206 257 256 224 256 166C256 122 220 106 160 95L118 88L240 86Q250 84 250 70Z',
 O:'M131 -7C214 -7 262 40 262 125C262 210 214 257 131 257C48 257 0 210 0 125C0 40 48 -7 131 -7ZM131 72Q111 72 111 92V158Q111 178 131 178Q151 178 151 158V92Q151 72 131 72Z',
 R:'M12 0H150C214 0 244 34 244 84C244 118 228 140 204 152L256 238Q260 250 246 250H146Q138 250 134 242L112 196V238Q112 250 100 250H12Q0 250 0 238V12Q0 0 12 0ZM112 74V100H142Q156 100 156 87Q156 74 142 74Z',
 A:'M84 0H196Q208 0 212 12L280 238Q283 250 270 250H176Q166 250 164 240L158 214H122L116 240Q114 250 104 250H10Q-3 250 0 238L68 12Q72 0 84 0ZM140 92L126 150H154Z'
}
const SMALL={
 S:[84,'M80 30C76 8 60 -2 42 -2C18 -2 3 10 3 30C3 48 16 56 36 61C48 64 52 66 52 71C52 75 48 78 42 78C34 78 30 74 29 67L0 67C0 90 16 102 42 102C68 102 83 90 83 70C83 52 70 44 50 39C38 36 33 34 33 29C33 25 37 22 42 22C49 22 52 25 53 30Z'],
 T:[80,'M0 0H80V26H55V100H25V26H0Z'],U:[84,'M0 0H30V60C30 70 34 75 42 75C50 75 54 70 54 60V0H84V60C84 88 68 102 42 102C16 102 0 88 0 60Z'],
 D:[86,'M0 0H38C68 0 86 18 86 50C86 82 68 100 38 100H0ZM30 26V74H36C48 74 55 66 55 50C55 34 48 26 36 26Z'],I:[30,'M0 0H30V100H0Z'],
 O:[96,'M48 -2C78 -2 96 18 96 50C96 82 78 102 48 102C18 102 0 82 0 50C0 18 18 -2 48 -2ZM48 25C37 25 31 34 31 50C31 66 37 75 48 75C59 75 65 66 65 50C65 34 59 25 48 25Z']
}
const CAP=.68,TOP=622,LEFT=113
const PLACE={S:0,O:258*CAP,R:526*CAP,A:774*CAP}

// dry slits at the blunt ends, where the hair has parted
const SLITS=[[[178,160],[120,86],[80,38],6],[[262,254],[204,182],[146,96],5],[[128,122],[88,74],[60,54],4]]
const SLITP=[[[782,142],[808,96],[830,30],5],[[858,196],[890,130],[910,30],7],[[838,176],[866,122],[884,66],3.4]]
// thin lines the brush leaves beside a fat letter
const HAIRLINES=[
 [[258,627],[215,613],[171,614],[129,634],3.6],[[113,664],[113,691],[129,714],[153,726],2.8],[[109,749],[130,784],[167,800],[207,803],3.6],
 [[383,614],[411,617],[438,628],[458,648],3.4],[[307,774],[294,756],[287,735],[284,713],2.6],[[493,617],[530,617],[566,617],[603,622],3.4],
 [[588,619],[610,625],[630,639],[641,660],2.8],[[710,617],[732,617],[754,618],[777,619],3],[[788,631],[800,667],[812,703],[823,738],3.6],[[817,713],[823,737],[829,762],[834,790],2.6]
]
const NICKS=[
 [[277,673],[270,655],[256,639],[237,630],2.8],[[120,743],[122,755],[129,768],[141,778],2.6],[[457,680],[460,698],[460,716],[458,734],2.6],
 [[618,752],[626,766],[634,779],[640,786],2.8],[[811,742],[815,758],[820,774],[823,786],2.8],[[710,786],[697,786],[684,786],[671,786],2.6]
]
// each letter keeps the run of the brush that filled it
const MARKS=(()=>{const p=new Path2D,row=(x0,y0,x1,y1,x2,y2,n,seed,w)=>{for(let i=0;i<n;i++){const v=(i+.2+.6*rnd(i,seed))/n,a=.5*rnd(i,seed+1),b=min(1,a+.3+.5*rnd(i,seed+2)),q=k=>[mix(x0,x1,k)+x2*v,mix(y0,y1,k)+y2*v+3*sin(k*3+i)];wisp(p,[q(a),q(mix(a,b,.33)),q(mix(a,b,.66)),q(b),w*(.4+.6*rnd(i,seed+3))])}}
 row(116,634,290,622,0,166,11,2,5);row(292,640,466,626,0,160,11,7,5);row(472,632,640,622,6,166,11,11,5);row(640,640,836,624,0,164,11,19,5);return p})()
const DABS=(()=>{const p=new Path2D;for(let i=0;i<9;i++){const r=62+i*9,a=-2.5+1.5*rnd(i,4),l=.5+.8*rnd(i,5);wisp(p,[0,.33,.66,1].map(k=>[480+r*1.06*cos(a+l*k),350+r*sin(a+l*k)]).concat(5*(.4+.6*rnd(i,6))))}return p})()
const HEAD='M480 212C558 210 620 244 631 314C640 376 606 432 556 466C530 482 506 492 480 492C454 492 430 482 404 466C354 432 320 376 329 314C340 244 402 210 480 212Z'

function mirror(T,fn){fn();T.at(960,0,0,fn,-1,1)}
function tuft(P,W,cut,ends,o={}){ // brow, moustache, beard: short hair in lanes, `grown` so far
 const sp=curve(P,22),p=new Path2D,n=ends.length,g=o.grown??1
 for(let j=0;j<n;j++)lane(p,sp,W.map(w=>w*mix(.55,1,g)),cut[j],cut[j+1],{to:ends[j]*g,tip:o.tip||.3,gap:o.gap??.45,part:(o.part||.5)*g,fan:o.fan||0,start:.05,edge:j===0?-1:j===n-1?1:0},18)
 return p
}
// each piece of a hair hangs a little further round than the one before
const droop=(P,a)=>{let [x,y]=P[0],o=[P[0]];for(let j=1;j<P.length;j++){const r=a*j/(P.length-1),X=P[j][0]-P[j-1][0],Y=P[j][1]-P[j-1][1];x+=X*cos(r)-Y*sin(r);y+=X*sin(r)+Y*cos(r);o.push([x,y])}return o}
const CROSS=(r,w)=>`M${-r*1.12} ${-w*.46}C${-r*.5} ${-w*.7} ${r*.4} ${-w*.56} ${r*1.34} ${-w*.1}L${r*1.3} ${w*.1}C${r*.4} ${w*.52} ${-r*.5} ${w*.7} ${-r*1.06} ${w*.5}Q${-r*1.3} 0 ${-r*1.12} ${-w*.46}Z`
function eye(T,x,y,r,w,open){
 T.oval(x,y,r*1.34,r*1.34*max(.2,open),LID)
 T.at(x,y,0,()=>{for(const m of [1,-1])T.at(0,0,PI/4*m,()=>raw(T,CROSS(r,w),FACE),m,1)},1,max(.13,open))
}

// ---- time ------------------------------------------------------------------------------------
const ramp=(t,a,b)=>clamp((t-a)/(b-a)),soft=(t,a,b)=>{const x=ramp(t,a,b);return x*x*(3-2*x)}
// what comes back every four seconds while it rests
const round=(now,from=.6,span=1.7)=>((now-from)%span+span)%span+from
const swing=(x,damp,f)=>x<=0?0:1-Math.exp(-damp*x)*cos(f*x) // arrives, goes too far, comes back
const HIT=.306,DOWN=.372,WAKE=.55
// where the head is, and how it lies
function pose(t,now){
 const f=ramp(t,HIT,DOWN),g=swing(t-WAKE,34,30)
 const x=mix(mix(486,474,f),480,g),y=mix(mix(500,478,f)-78*sin(PI*f)-(t>DOWN&&t<.41?10*sin(PI*ramp(t,DOWN,.41)):0),340,g)
 return [x,y,mix(-1.62*f*f*(3-2*f)+.05*sin(t*60)*(t<HIT?1:0),-.05,g)+.012*sin((now-.62)*17)*soft(t,.62,.7)]
}
// Ears are chains of seven bones. The keys are directions, so a swing is an arc; the tips are late.
const NODES_L=(()=>{const s=curve([[432,244],[404,150],[340,94],[254,86],[176,136],[130,240],[104,366],[62,500]],7);return s.X.map((x,i)=>[x,s.Y[i]])})()
const NODES_R=(()=>{const s=curve([[528,244],[580,160],[662,110],[756,94],[846,86],[924,40]],7);return s.X.map((x,i)=>[x,s.Y[i]])})()
const bones=(N,near)=>{const a=[],l=[];for(let i=0;i<7;i++){const x=N[i+1][0]-N[i][0],y=N[i+1][1]-N[i][1];let r=Math.atan2(y,x);while(r>near+PI)r-=2*PI;while(r<near-PI)r+=2*PI;near=r;a.push(r);l.push(hypot(x,y))}return {a,l}}
const rad=a=>a.map(x=>x*PI/180)
const EARS=[
 {root:[-48,-96],end:bones(NODES_L,-1.8),young:rad([-116,-120,-126,-131,-135,-138,-140]),down:rad([-203,-186,-184,-196,-232,-262,-271]),long:[204,505],w:[30,48,58,62,66,64,50,20],
  ends:[.8,.9,1,.95,.84],cut:[-1,-.6,-.24,.18,.62,1],dim:[0],slit:.12,fine:[[-.45,.12,.62,2],[.5,.3,.72,2.4],[.74,.1,.5,1.8],[-.8,.3,.7,1.8],[.36,.05,.34,2]]},
 {root:[48,-96],end:bones(NODES_R,-1),young:rad([-62,-58,-52,-47,-44,-42,-40]),down:rad([-194,-216,-203,-185,-184,-196,-236]),long:[196,325],w:[30,50,60,60,48,14],
  ends:[.84,.95,1,.9,.82],cut:[-1,-.6,-.2,.2,.62,1],dim:[4],slit:-.12,fine:[[-.55,.1,.6,2],[.42,.3,.7,2.2],[-.82,.25,.66,1.8],[.3,.05,.3,2]]}
]
function ear(T,o,t,now,[hx,hy,ha]){
 const {c}=T,full=o.end.l.reduce((a,b)=>a+b),born=swing(t-.188,46,60)
 const grow=soft(t,.385,.53),len=mix(mix(o.long[0]*born,o.long[1],grow),full,swing(t-WAKE,22,20))*(o===EARS[1]?1-.40*pow(sin(PI*ramp(t,.55,.632)),2):1),P=[[hx+o.root[0]*cos(ha)-o.root[1]*sin(ha),hy+o.root[0]*sin(ha)+o.root[1]*cos(ha)]]
 for(let i=0;i<7;i++){
  const k=i/6,q=t-.027*k,g=round(now-.027*k),fall=swing(q-HIT-.004,mix(60,34,k),mix(26,44,k)),rise=swing(q-WAKE,mix(40,21,k),mix(20,40,k))
  let a=mix(mix(o.young[i],o.down[i],fall),o.end.a[i],rise)
  if(t<HIT)a+=(.10*sin(t*95-i*.8)*Math.exp(-max(0,t-.19)*26))*(o===EARS[0]?1:-1)
  a+=k*soft(t,.6,.7)*(.075*sin(now*21-i*.75+(o===EARS[0]?0:1.6)))
  if(o===EARS[1])for(const [s,e] of [[.752,.806],[.812,.872]])if(g>s&&g<e)a+=(i<3?.15:-(i-2)*.25)*pow(sin(PI*ramp(g,s,e)),1.4) // come on, again
  const p=P[i],l=len*o.end.l[i]/full;P.push([p[0]+l*cos(a),p[1]+l*sin(a)])
 }
 const sp=curve(P,40),thin=mix(.6,mix(.74,1,swing(t-WAKE,30,20)),grow),W=o.w.map(w=>w*thin*min(1,born)),n=o.ends.length
 // white creeps up from the root
 const f=1.45*soft(t,.395,.53),pen=(white,black)=>{
  if(f>=1.4)return white
  if(f<=0)return black
  const m=c.createLinearGradient(...P[0],...P[6]);m.addColorStop(clamp(f-.42),white);m.addColorStop(clamp(f),black);return m}
 const lit=new Path2D,dim=new Path2D,draw=(p,white,black)=>{const s=pen(white,black);c.fillStyle=s;c.fill(p,'nonzero')}
 for(let j=0;j<n;j++)lane(o.dim.includes(j)?dim:lit,sp,W,o.cut[j],o.cut[j+1],{to:o.ends[j],tip:.2,gap:.5,part:.68,fan:.12,edge:j===0?-1:j===n-1?1:0})
 if(T.day||t<.62){const all=new Path2D;lane(all,sp,W.map(w=>w+7),-1,1,{to:.97,tip:.2,part:2,start:0});raw(T,all,INK)} // a dark edge while they lie on the letters
 draw(lit,BONE,INK);draw(dim,ASH,'#2a1c1d')
 const slit=new Path2D;blade(slit,sp,W,.1,.76,o.slit,15*thin,.36,24);draw(slit,INK,'#3a2526')
 const fine=new Path2D;for(const [s,a,b,w] of o.fine)blade(fine,sp,W,a,b,s,w,.4,14);draw(fine,ASH,'#3a2526')
}
// a stroke of the brush that is still travelling: ragged lanes, used as a stencil
function travelling(P,W,k,seed){
 const sp=curve(P,44),p=new Path2D,n=13
 for(let j=0;j<n;j++){const to=min(1,1.16*k-.16*rnd(j,seed));if(to>.02)lane(p,sp,W.map(w=>w*1.5+16),-1+2*j/n,-1+2*(j+1)/n,{to,tip:min(.16,.5*to),part:2,start:0,fan:0},24)}
 return p
}
function stroke(T,k,seed,P,W,draw){
 if(k<=0)return
 if(k>=1)return draw()
 T.c.save();T.c.clip(travelling(P,W,k,seed),'nonzero');draw();T.c.restore()
}
export function paint(T,t,now=t){
 const {c,at,cut,fill,oval}=T,u=c.canvas.width/960
 c.setTransform(u,0,0,u,0,0);fill('M0 0','#f4f7fb');T={...T,day:String(c.fillStyle).toLowerCase()!=='#f4f7fb'}
 stroke(T,ramp(t,.022,.082),31,PATH_P,WIDE_P,()=>{fill(PIE,RED);T.clip(PIE,()=>{solid(T,LIGHT_P,'#bd1b1f');solid(T,DARK_P,'#920e15')});const p=new Path2D;for(const q of SLITP)sliver(p,q);cut(()=>solid(T,p,INK))})
 c.save();c.globalCompositeOperation='destination-over'
 stroke(T,ramp(t,.1,.16),37,PATH_N,WIDE_N,()=>{const p=new Path2D;for(const q of SLITS)sliver(p,q);solid(T,DARK_N,'#700a10');T.clip(NA,()=>{c.globalCompositeOperation='destination-over';solid(T,LIGHT_N,'#97121a');fill(NA,LOW)})})
 c.restore()
 word(T,t)
 if(t<.163)return
 const P=pose(t,now),[hx,hy,ha]=P
 // the drop of ink that becomes a head
 const drop=t<.2?swing(t-.163,70,95):1,sq=.16*Math.exp(-max(0,t-DOWN)*70)*(t>DOWN?1:0)
 for(const o of EARS)ear(T,o,t,now,P)
 const open=t<HIT?1-.9*pow(sin(PI*ramp(t,.236,.262)),2):t<WAKE-.012?1-ramp(t,HIT,HIT+.02):swing(t-WAKE+.012,60,46)*(1-.92*pow(sin(PI*ramp(round(now),.70,.728)),2))
 const old=soft(t,.41,.54),lying=soft(t,DOWN-.02,DOWN+.03)*(1-soft(t,WAKE,.6)),sway=.05*sin(now*19+.6)*soft(t,.6,.7)
 at(hx,hy,ha,()=>{
  c.translate(-480,-340);fill(HEAD,HEADINK);T.clip(HEAD,()=>solid(T,COMB,'#372324'))
  if(t>.186)for(const x of [421,555])eye(T,x,350,31,19,open)
  if(t>.19)at(5,0,0,()=>{
   if(old>.07)mirror(T,()=>raw(T,tuft([[466,316],[426,280],[376,250],[330,246],[300,282],[284,338]],[9,19,24,20,13,4],[-1,-.2,.35,1],[.86,1,.92],{part:.6,gap:.4,grown:old}),FACE))
   const tie=swing(t-.2,50,60),bow=tie*(1-soft(t,.40,.45)),wide=old
   const beard=old>.07&&tuft(droop([[480,446],[480,500],[480,556],[478,614]],1.0*lying+sway),[62,78,60,22],[-1,-.62,-.2,.2,.62,1],[.74,.9,1,.93,.78],{tip:.34,part:.35,gap:.4,grown:old})
   const wing=tuft([[470,440],[434,422],[392,434],[354,480],[318,542]],[13,30,31,21,6],[-1,-.3,.3,1],[.84,1,.93],{part:.5,gap:.45,grown:max(.03,wide)})
   if(beard){raw(T,beard,FACE);if(wide>.07)T.clip(beard,()=>mirror(T,()=>T.stroke(wing,INK,11)))}
   if(wide>.07)mirror(T,()=>raw(T,wing,FACE))
   if(bow>.01)at(480,478,0,()=>{const q='M4 -7C-14 -22 -38 -32 -58 -30C-50 -12 -50 12 -58 30C-38 32 -14 22 4 7ZM-4 -7C14 -22 38 -32 58 -30C50 -12 50 12 58 30C38 32 14 22 -4 7Z';T.stroke(q,INK,12);raw(T,q,FACE)},bow)
  if(wide>.02){const knot='M469 418Q480 411 491 418L496 446Q480 460 464 446Z';T.stroke(knot,INK,11);raw(T,knot,FACE)}
   const hang=mix(494,530,old),ca=lying*.9+1.6*sway
   at(480,446,ca,()=>{const y=hang-446;oval(0,y,26,26,INK);at(-480,y-530,0,()=>fill('M480 509A21 21 0 1 0 480 551A21 21 0 1 0 480 509ZM472 522H488V538H472Z',COIN))},tie)
  })
 },drop*(1+sq*.5),drop*(1-sq))
}
const HEADINK='#1a1112'
// the hair combed back from the forehead to the roots of the ears
const COMB=(()=>{const p=new Path2D;for(const m of [1,-1])for(let i=0;i<5;i++){const x=480+m*(8+i*17),y=300-i*7;wisp(p,[[x,y],[x+m*6,y-34],[x+m*(14+i*3),y-62],[x+m*(26+i*4),y-88+i*4],4.4-.4*i])}return p})()
function word(T,t){
 const {c,at,cut,fill}=T
 if(t>.28){
  // the four letters come in low, like a leg
  const x=ramp(t,.281,.312),dx=-1000*(1-x)*(1-.35*x)+(x<1?0:20*Math.exp(-(t-.312)*75)*sin((t-.312)*130))
  at(dx,0,0,()=>{
   if(t<.345){const p=new Path2D,l=ramp(t,.35,.312)*420;for(const [y,w,a] of [[640,5,.9],[668,8,.7],[702,6,1],[738,9,.8],[770,5,.6]])wisp(p,[[104,y],[104-l*a*.33,y+1],[104-l*a*.66,y+1],[104-l*a,y+2],w]);solid(T,p,TYPE)}
   for(const k of 'SORA')at(LEFT+PLACE[k],TOP,0,()=>fill(GLYPH[k],TYPE),CAP)
   for(const k of 'SORA')at(LEFT+PLACE[k],TOP,0,()=>{const g=new Path2D(GLYPH[k]);c.clip(g,'evenodd');c.scale(1/CAP,1/CAP);c.translate(-LEFT-PLACE[k],-TOP);solid(T,MARKS,'#d8dbe3')},CAP)
   const p=new Path2D,q=new Path2D;for(const h of HAIRLINES)wisp(p,h);for(const h of NICKS)wisp(q,h);solid(T,p,TYPE);cut(()=>solid(T,q,INK))
  })
 }
 const run=ramp(t,.585,.63);if(run<=0)return
 const sp=curve([[106,849],[360,847],[620,845],[868,843]],30),p=new Path2D,cu=[-1,-.78,-.5,-.06,.2,.66,.8,1],en=[.925,.985,.948,1,.962,.99,.9],st=[.012,0,0,0,.004,.004,.01]
 for(let j=0;j<7;j++){const to=min(en[j],1.2*run-.2*rnd(j,9));if(to>st[j]+.02)lane(p,sp,[36,39,40,39],cu[j],cu[j+1],{from:st[j],to,tip:run<1?.14:[.05,.12,.04,.09,.05,.14,.04][j],start:0,gap:.4,part:.84,fan:0,edge:j===0?-1:j===6?1:0})}
 solid(T,p,TYPE)
 cut(()=>{let x=274;for(const k of 'STUDIO'){if(x+SMALL[k][0]*.5<60+780*run)at(x,821,0,()=>fill(SMALL[k][1],INK),.5);x+=SMALL[k][0]*.5+36.4}})
}
// Without WebGL: two sets of hairs pull the old picture along, one after the other.
export function enter2d(c,from,to,k){
 const w=c.canvas.width,u=w/960,t=k*overlap,a=ramp(t,.02,.09),b=ramp(t,.095,.165)
 for(let i=0;i<30;i++){
  const second=b>0,dir=second?[.717,.697]:[-.69,.724],s=-700+i*47,r=rnd(i,second?5:3),go=clamp((second?b:a)*1.5-.5*r)
  c.save();c.setTransform(u*dir[0],u*dir[1],-u*dir[1],u*dir[0],480*u,500*u)
  c.beginPath();c.rect(-900,s,1800,47.6);c.clip();c.globalAlpha=second?.55*(1-go):1-.45*go
  c.translate(go*(120+420*r)+(second?0:0),0);c.setTransform(...(m=>[u,0,0,u,m.e-480*u,m.f-500*u])(c.getTransform()));c.drawImage(from,0,0,960,960);c.restore()
 }
 c.drawImage(to,0,0,w,w)
}
export const shader=`
// One blow and then the other drags whatever was on the paper along, hair by hair, and dyes it red.
const vec2 sifuP=vec2(-.69,.724),sifuN=vec2(.717,.697);
float sifuHair(float s,float n){return .62*noise(vec2(s*.040+n,n*3.1))+.38*noise(vec2(s*.17+n,n));}
vec4 sifuLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=textureLod(tex,uv,0.);vec3 q=c.rgb/max(c.a,.001);
 float rb=q.r-q.b,low=min(q.r,min(q.g,q.b)),pale=smoothstep(.55,.72,low);
 float face=smoothstep(.12,.2,rb)*pale,type=smoothstep(.02,-.02,rb)*pale;
 q=mix(q,vec3(.953,.925,.894),max(face,type*.9)*step(.6,low));
 if(light){
  // an edge pixel beside the lettering is white mixed with its neighbour: its white share turns into ink too, or a light rim stays
  float by=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 s=textureLod(tex,uv+vec2(cos(a),sin(a))*1.7/res,0.);vec3 h=s.rgb/max(s.a,.01);by=max(by,s.a*smoothstep(.02,-.02,h.r-h.b)*smoothstep(.55,.72,min(h.r,min(h.g,h.b))));}
  vec3 was=c.rgb/max(c.a,.001);
  q=mix(q,max(was-sat((low-.08)/.85)*vec3(.865,.888,.888),0.),smoothstep(.1,.3,by));
  q=mix(q,vec3(.085,.062,.062)+.5*max(vec3(0.),vec3(.915)-was),type);
 }
 // knocked down: the colour drains away, and pours back out of the coin
 float far=length((uv-vec2(.5,.545))*vec2(1.,1.15));
 float gone=smoothstep(0.,.3,sat((t-.37)/.05)*1.3-far),back=smoothstep(0.,.16,(t-.552)/.075-far+.10*(noise(uv*9.)-.5));
 float g=dot(q,vec3(.42,.42,.16));vec3 ash=g*mix(vec3(.90,.95,1.02),vec3(1.,.99,.975),sat(g*1.1))+(light?.16:.03)*(1.-g);
 q=mix(q,ash,gone*(1.-back));
 q+=vec3(.5,.13,.06)*exp(-sq((((t-.552)/.075)-far-.06)*9.))*step(.55,t)*(1.-type)*.5;
 // fresh paint is wet for a moment
 vec2 e=slope(tex,uv,2.5);
 float wet=smoothstep(.3,.12,t)*step(.25,rb);q+=vec3(1.,.72,.66)*wet*sat(dot(e,vec2(-.7,-.7)))*.9;
 vec4 o=vec4(min(q,1.)*c.a,c.a);
 if(light){ // white hair needs an ink line on paper
  float line=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 s=textureLod(tex,uv+vec2(cos(a),sin(a))*.0030,0.);vec3 h=s.rgb/max(s.a,.01);line=max(line,s.a*smoothstep(.55,.72,min(h.r,h.b))*smoothstep(.01,.04,h.r-h.b));}
  o+=vec4(.10,.07,.07,1.)*line*(1.-o.a);
 }
 return o;
}
vec4 sifuCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=sifuLayer(liveMap,uv,t);
 vec2 v=uv*960.-vec2(493.,500.);
 float s1=dot(v,vec2(-sifuP.y,sifuP.x)),s2=dot(v,vec2(-sifuN.y,sifuN.x)),h1=sifuHair(s1,2.),h2=sifuHair(s2,7.);
 float d1=mix(-800.,1050.,sat((t-.012)/.075))-dot(v,sifuP)-90.*h1,d2=mix(-800.,1050.,sat((t-.09)/.075))-dot(v,sifuN)-90.*h2;
 float pull1=min(max(d1,0.),330.*h1*h1+24.),pull2=min(max(d2,0.),420.*h2*h2+30.);
 vec4 old=vec4(0.);
 for(int j=0;j<5;j++)for(int i=0;i<6;i++){vec2 at=uv-(sifuN*pull2*(float(j)+.5)/5.+sifuP*pull1*(float(i)+.5)/6.)/960.;old+=textureLod(prevMap,at,min(2.,(pull1+pull2)*.02));}
 old/=30.;
 float hit1=smoothstep(0.,60.,d1),hit2=smoothstep(0.,60.,d2);
 old*=mix(1.,1.9,hit1*.6);old=min(old,vec4(1.));
 float lum=dot(old.rgb,vec3(.33));
 old.rgb=mix(old.rgb,(light?vec3(.62,.05,.07):vec3(.72,.07,.09))*mix(old.a,lum,light?0.:.8),.80*hit1);
 // the hair runs dry and lifts off
 float dry=max(.45*hit1*smoothstep(.04,.13,t)*smoothstep(.35,.75,h1),0.)+hit2*smoothstep(.1,.215,t+.05*h2);
 old*=1.-smoothstep(.0,.9,dry*1.25);
 old*=1.-smoothstep(.17,.235,t);
 return live+old*(1.-live.a);
}
`
