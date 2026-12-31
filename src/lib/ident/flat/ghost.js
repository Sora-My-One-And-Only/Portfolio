// The O of the title is the rabbit: a brushed ring opened by one stroke of the blade, old coins for
// buttons, the sash with the six names for ears, and the leaf that was cut in two for a bow.
export const notes={
 idea:'标题里的 O 就是兔子：一笔枯笔圆环被一刀斜着切开，眼睛是方孔铜钱，用线缝成叉；长耳朵是腰带撕开的两头，上面写着六个名字，被金笔一个个划掉；领结是被同一刀切成两半的银杏叶。旧标志先被一刀切开，两半错开，停一口气，再被风吹成银杏叶，字接着写出来，耳朵接着抖开。',
 research:'标题：粗枯笔大写，两端斜切，O 是一个大圆环，被一刀斜切，环里有切开的金色银杏叶。量得竖笔约为字高的 0.17，圆环直径约为字高的 1.62 倍，切口偏离竖直约 19 度；这里只取这些比例，字形另画。访谈里说，团队先画了腰带，再画角色，腰带成了中心物件；典藏版的腰带写着六人的名字，游戏里每了结一人就抹掉一个，所以让它当耳朵，抹掉改成金色划线，不画血。金色取自金缮，黑色取自水墨。铜钱取自典藏版附的弹钱玩具。夜里用白字加金，白天用墨字加金。舍去：斗笠、大片红色、武士人偶、半张面具、放在圆环正中的叶子（会看成鸟嘴）。',
 sources:['https://www.videogameschronicle.com/features/interviews/sucker-punch-veterans-on-ghost-of-yotei-complete-edition-showing-a-different-side-to-atsu-and-the-history-of-the-studio/','https://futurefive.co.nz/story/game-unboxing-review-ghost-of-yotei-collector-s-edition-playstation-5','https://blog.playstation.com/?p=407612','https://www.playstation.com/en-gb/games/ghost-of-yotei/characters-and-combat/','https://gamingbolt.com/ghost-of-yotei-art-director-explains-why-the-yellow-cover-is-important-to-story-and-themes','https://opencritic.com/news/6815/ghost-of-tsushima-fans-point-out-interesting-detail-about-yoteis-logo']
}
export const overlap=.44
export const legibleAt=.6
export const fit=.93
const {sin,cos,abs,min,max,floor,PI,hypot,tan,exp}=Math
const paper='#f3f0ea',ink='#14110d',gold='#dba125',vein='#a8741a'
// Everything slanted in this picture is parallel to the one cut: nineteen degrees off the vertical.
const TH=.3316,K=tan(TH),CX=378,CY=628,RO=150,RW=32,GAP=10,SLIP=4,CUT=.13
const h=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-floor(v)}
const mix=(a,b,k)=>a+(b-a)*k,lim=v=>max(0,min(1,v))
const poly=pts=>{let d='';for(let i=0;i<pts.length;i++)d+=(i?'L':'M')+pts[i][0].toFixed(1)+' '+pts[i][1].toFixed(1);return d+'Z'}
const trace=pts=>{const p=new Path2D();for(let i=0;i<pts.length;i++)i?p.lineTo(pts[i][0],pts[i][1]):p.moveTo(pts[i][0],pts[i][1]);p.closePath();return p}
// Swings past the end and comes to rest.
const settle=(t,from,speed,damp)=>t<=from?0:1-exp(-damp*(t-from))*cos(speed*(t-from))

// ---------------------------------------------------------------- letters
// One pull of a flat brush from (x,y) to (X,Y). `a`,`b` slant the two ends, `wet`,`dry` split them into bristles.
function bar(x,y,X,Y,w,{a=0,b=0,wet=0,dry=0,id=1}={}){
 const L=hypot(X-x,Y-y),dx=(X-x)/L,dy=(Y-y)/L,P=(l,v)=>[x+dx*l-dy*v,y+dy*l+dx*v],pts=[]
 const edge=(v,from,to,k)=>{const n=max(2,floor(L/4.6));for(let i=0;i<=n;i++){const q=i/n;pts.push(P(mix(from,to,q),v+(i&&i<n?(h(id*37+i+k)-.5)*1.05+.5*sin(q*5+id+k):0)))}}
 const hair=(l,dir,len,k)=>{const m=11;for(let i=0;i<m;i++){const q=(i+.5)/m,v=(k?1-2*q:2*q-1)*w/2,s=w/m*.42,r=len*(.12+.88*h(id*17+i*3+k)),j=(k?-1:1)*s
  pts.push(P(l(v-j)+dir*r,v-j),P(l(v+j)+dir*r*.8,v+j));if(i<m-1)pts.push(P(l(v+j*1.3)-dir*len*.7*h(id*29+i+k),v+j*1.3))}}
 const A=v=>a*v,B=v=>L+b*v
 edge(-w/2,A(-w/2),B(-w/2),0)
 if(dry)hair(B,1,dry,0)
 edge(w/2,B(w/2),A(w/2),50)
 if(wet)hair(A,-1,wet,1)
 return poly(pts)
}
// Where the brush runs dry the hairs leave open streaks behind the frayed end.
function streaks(x,y,X,Y,w,{dry=0,id=1}={}){
 if(!dry)return []
 const L=hypot(X-x,Y-y),dx=(X-x)/L,dy=(Y-y)/L,P=(l,v)=>[x+dx*l-dy*v,y+dy*l+dx*v],out=[]
 for(let i=0;i<6;i++){const v=(-.4+.8*(i+.2+.6*h(id*7+i))/6)*w,a=L*(.98-.06*h(id+i)),b=L*(.86-.42*h(id*3+i)),e=.7+1.1*h(id*11+i);out.push(poly([P(b,v),P(mix(b,a,.5),v-e*.6),P(a,v-e),P(a,v+e),P(mix(b,a,.55),v+e*.5)]))}
 return out
}
// Capitals on a cap height of 178, strokes in writing order.
const H=178,V=33,E=30
const caps=[
 {x:44,s:[[160,E/2,-1,E/2,E,{a:K,id:3}],[V/2,1,V/2,103,V,{id:4}],[1,H/2,160,H/2,E,{id:5}],[160-V/2,76,160-V/2,H+13,V,{b:-.55,id:6}],[159,H-E/2,-4,H-E/2,E,{dry:15,id:7}]]},
 {x:560,s:[[V/2+3,2,V/2+3,H-3,V,{dry:13,id:13}],[-9,E/2,157,E/2,E,{a:-K,id:14}],[157-V/2,1,157-V/2,102,V,{id:15}],[157,H/2,20,H/2,E,{id:16}],[84,94,146,H,V+3,{a:.7,b:.74,id:17}]]},
 {x:752,s:[[66,0,66-H*K,H,V,{a:K*1.05,b:K*1.05,id:23}],[51,E/2,167,E/2,E,{a:-K,id:24}],[154-3,1,154-3,H-2,V,{dry:12,id:25}],[4,117,150,117,E-4,{a:-K,id:26}]]},
].map(g=>({x:g.x,raw:g.s,s:g.s.map(q=>bar(...q)),d:g.s.map(q=>streaks(...q))}))
const STUDIO=[
 'M59 3L57 20C49 14 40 11.5 32 11.5C22 11.5 17 16 17 23C17 31 24 35 36 41C53 49 64 57 64 73C64 91 50 102 29 102C18 102 8 99 1 95L3 76C11 84 21 88.5 31 88.5C42 88.5 48 83.5 48 76C48 67 41 62 29 56C13 48 2 41 2 26C2 9 15 -2 34 -2C43 -2 52 0 59 3Z',
 'M2 0H80V17C74 13.5 62 13 49 13C48.6 40 49 74 51.5 100H30.5C33 74 33.4 40 33 13C20 13 8 13.5 2 17Z',
 'M0 0H20C17.5 14 17 36 17 62C17 80 26 88 39 88C53 88 61 79 61 60C61 36 60.5 14 58 0H75C72.8 14 72.5 36 72.5 62C72.5 88 58 102 37 102C14 102 2.5 88 2.5 62C2.5 36 2.2 14 0 0Z',
 'M0 0C12 0 22 -1 33 -1C66 -1 86 18 86 49C86 82 64 101 31 101C20 101 12 100 0 100C2.6 84 2.6 16 0 0ZM17.5 12.5C16.6 36 16.6 66 17.6 87.5C21 88.5 26 89 31 89C55 89 69 75 69 50C69 25 55 11.5 32 11.5C26 11.5 21 11.8 17.5 12.5Z',
 'M0 0H21C18 26 18 74 21 100H0C3 74 3 26 0 0Z',
 'M48 -2C78 -2 96 19 96 50C96 81 78 102 48 102C18 102 0 81 0 50C0 19 18 -2 48 -2ZM48 11C28 11 17 26 17 50C17 74 28 89 48 89C68 89 79 74 79 50C79 26 68 11 48 11Z']
const STUDIOW=[65,82,75,86,21,96]

// ---------------------------------------------------------------- the six names
// Every stroke is x,y,width, x,y,width … in a square of 100: where the brush goes and how hard it presses.
const names=[
 [[13,27,9,17,51,8],[13,28,6,30,25,7,41,23,11,38,38,9,36,50,7],[17,50,6,37,47,7],[27,7,12,27,40,10,26,82,9],[2,91,12,20,84,8,45,71,2],[37,63,3,44,73,10,50,85,12,50,91,3],
  [69,0,5,76,8,13,77,17,5],[58,20,11,55,30,8,49,41,2],[56,25,7,78,20,7,95,18,12,91,30,8,83,41,1],[91,43,12,77,53,8,62,58,3],[62,37,12,60,62,11,62,80,12,74,89,14,90,88,13,97,81,8,98,64,1]],
 [[54,-4,11,48,8,10,34,20,2],[21,20,12,24,36,11,28,55,9],[22,22,7,50,18,8,75,15,14,74,34,12,69,54,8],[30,37,6,50,35,6,68,33,7],[49,20,9,49,36,9,48,52,8],[28,54,7,50,52,7,70,50,8],
  [42,53,14,36,70,12,24,84,8,0,100,1],[59,53,13,57,70,12,59,84,13,70,92,15,88,91,14,98,84,9,100,68,1],[83,56,9,76,66,7,68,77,5,79,76,5,89,72,3],[82,63,3,90,73,9,92,80,3]],
 [[40,1,14,28,14,10,8,29,1],[18,11,6,32,28,11,37,50,14,35,74,12,29,93,10,15,84,1],[34,43,11,22,58,9,0,74,1],[94,4,15,76,14,10,54,21,5],[57,19,11,55,48,12,48,74,9,33,97,1],
  [71,19,10,70,50,10,69,80,13,75,76,7,88,63,1],[76,58,3,83,68,9,88,80,11,88,85,3],[77,17,6,81,40,10,88,68,14,97,86,17,108,95,2]],
 [[12,28,8,16,51,7],[12,29,6,27,26,7,38,24,10,35,38,8,34,49,6],[16,50,6,34,47,6],[25,9,11,25,40,9,24,82,8],[1,91,11,18,84,7,42,72,2],[34,64,3,40,73,8,46,85,10,46,90,3],
  [65,9,11,60,22,8,50,36,2],[58,28,7,74,26,7,93,23,11],[46,51,9,72,48,8,102,45,12],[76,0,13,76,48,11,75,99,11],[73,52,10,62,70,8,43,88,1],[78,52,6,90,68,11,100,79,14,109,86,2]],
 [[26,-2,5,33,6,12,34,14,4],[7,20,7,30,17,6,52,14,10],[16,22,4,21,29,9,23,37,3],[44,20,9,40,28,7,34,37,1],[1,42,9,28,39,7,57,35,11],[15,48,11,15,68,10,11,84,7,2,99,1],
  [15,50,6,32,47,7,47,45,11,47,70,10,46,93,11,36,86,1],[19,62,5,31,60,5,43,59,5],[18,75,5,31,73,5,43,72,5],[64,0,10,64,13,9,64,25,8],[64,14,6,78,12,6,94,9,10],[60,28,7,76,26,7,94,24,11,93,33,10,91,42,7],
  [61,43,6,76,41,6,91,40,6],[60,43,12,59,64,11,60,80,12,69,91,14,87,93,13,98,88,9,101,72,1],[73,55,6,82,53,6,92,52,6],[73,66,6,82,65,6,92,63,6],[73,77,6,82,76,6,91,74,6]],
 [[46,-4,5,52,5,13,53,15,4],[6,24,10,45,21,8,95,15,14],[71,22,12,52,40,10,30,52,8,4,62,1],[28,26,6,46,38,10,70,52,14,88,59,17,103,61,2],[30,58,11,29,74,10,24,86,7,9,101,1],[74,57,13,75,76,11,75,102,10],
  [41,62,6,52,60,6,64,59,7],[36,72,7,52,70,7,68,69,8],[52,71,10,52,84,10,52,96,10,42,90,1],[42,77,8,37,84,6,30,92,1],[61,76,3,66,83,9,70,91,4]],
]
// A pulled brush: smooth path, smooth pressure.
function pen(q){
 const P=[];for(let i=0;i<q.length;i+=3)P.push([q[i],q[i+1],q[i+2]])
 const n=P.length-1,m=n*5,A=[],B=[]
 const f=u=>{const g=min(n-1e-6,u*n),i=floor(g),t=g-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)]
  return [0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))}
 for(let j=0;j<=m;j++){const u=j/m,p=f(u),e=f(min(1,u+.02)),b=f(max(0,u-.02)),L=hypot(e[0]-b[0],e[1]-b[1])||1,dx=(e[0]-b[0])/L,dy=(e[1]-b[1])/L,r=max(.4,p[2]/2)
  // The brush lands and lifts at a slant, so heavy ends are never square.
  const s=j===0?-.55*r:j===m?.45*r:0,z=abs(dx)>abs(dy)?-1:1
  A.push([p[0]+dy*r+dx*s*(1+z*.6),p[1]-dx*r+dy*s*(1+z*.6)]);B.push([p[0]-dy*r+dx*s*(1-z*.6),p[1]+dx*r+dy*s*(1-z*.6)])}
 return A.concat(B.reverse())
}
const written=names.map(n=>n.map(pen))
const strike=[[91,-10,6,66,26,11,42,66,10,20,100,4],[70,24,2,50,62,3,24,112,1],[60,30,2,36,70,3,12,104,1]].map(pen)

// ---------------------------------------------------------------- cloth
const tones=[[0,[58,48,33]],[.36,[128,113,82]],[.66,[205,191,158]],[.86,[232,221,195]],[1.05,[246,238,219]]]
const tone=v=>{v=max(0,min(1.04,v));let i=0;while(tones[i+1][0]<v)i++;const [a,p]=tones[i],[b,q]=tones[i+1],k=(v-a)/(b-a);return '#'+p.map((n,j)=>Math.round(n+(q[j]-n)*k).toString(16).padStart(2,'0')).join('')}
const LX=-.42,LY=-.55,LZ=.72
// A strip with a spine, a width, a turn about its own length and a swell towards the viewer.
function weave({x,y,ang,L,half,roll,lift,skew=.03,n=48}){
 const X=[],Y=[],A=[],R=[],S=[]
 for(let i=0;i<=n;i++){const v=i/n,a=ang(v),r=roll(v),d=lift(v);X.push(x);Y.push(y);A.push(a);R.push(r)
  const N=cos(a)*LX+sin(a)*LY,T=sin(a)*LX-cos(a)*LY,k=cos(r)<0?-1:1
  S.push((k>0?1:.66)*(.3+.76*max(0,k*(-sin(r)*N+cos(r)*(cos(d)*LZ-sin(d)*T)))))
  x+=sin(a)*L/n;y-=cos(a)*L/n}
 const at=(v,w)=>{const f=max(0,min(n-1e-4,v*n)),i=floor(f),k=f-i,q=mix(A[i],A[i+1],k),r=half(v)*w*cos(mix(R[i],R[i+1],k))+w*1.2,o=(v*n-f)*L/n
  return[mix(X[i],X[i+1],k)+cos(q)*r+sin(q)*o,mix(Y[i],Y[i+1],k)+sin(q)*r-cos(q)*o]}
 return {at,half,S,n,L,A,R,skew}
}
// The two halves of one ginkgo leaf, split by the blade: straight on the cut side, the stem stays with the right one.
const wingR='M0 0C28 -17 58 -36 90 -57C97 -53 100 -46 99 -39C107 -37 112 -30 112 -23L90 -13L114 -9C118 0 117 11 111 18C112 27 108 34 101 38C70 24 34 12 0 6Z'
const wingL='M0 0C-28 -19 -58 -40 -88 -61C-97 -59 -102 -52 -102 -45C-111 -45 -117 -38 -116 -30L-92 -20L-120 -18C-126 -9 -126 2 -121 10L-95 9L-120 21C-121 31 -115 40 -105 44C-74 28 -36 13 0 6Z'
const leaf='M-2 2C-8 -16 -26 -33 -63 -35C-63 -43 -59 -48 -55 -50C-54 -58 -47 -64 -41 -65C-37 -71 -30 -73 -25 -72L-21 -59L-17 -75C-11 -81 -4 -83 2 -81C9 -84 17 -80 21 -75L24 -61L28 -73C35 -74 42 -69 45 -63C53 -60 57 -53 57 -48C61 -44 63 -39 64 -34C30 -33 12 -16 4 3C3 16 4 29 7 41L0 43C-3 29 -3 14 -2 2Z'

// The wind never stops: cloth, leaves and bow follow `now`. Leaving, one more name on the sash is struck out.
export const rest=.7
export function paint({c,at,fade,cut,clip,crop,fill,stroke,oval,s},t,now=t){
 const u=c.canvas.width/960;c.setTransform(u,0,0,u,0,0);c.lineJoin='miter';c.miterLimit=3
 const solid=(p,col)=>{c.fillStyle=col;c.fill(p)},tau=2*PI
 // Nothing may touch the edge of the picture: leaves grow small before they reach it.
 const inside=(x,y,r=70)=>s(min(x,960-x,y,960-y),8,r)

 // ---- cloth
 function sash(w,{id,torn},wide){
  const n=w.n,rough=(i,k)=>(h(id*41+i*7+k)-.5)*.022,z0=torn[0],z1=torn[torn.length-1]
  const L=[],R=[],T=[];for(let i=0;i<=n;i++){const v=i/n;L.push(w.at(v*z0[2],-1+rough(i,0)));R.push(w.at(v*z1[3],1+rough(i,9)))}
  torn.forEach(([a,b,v,z,d],k)=>{for(let i=1;i<8;i++)T.push(w.at(mix(v,z,i/8)+.012*(h(id*7+i+k*9)-.5)-.008*(i%2),mix(a,b,i/8)));if(k<torn.length-1){T.push(w.at(z,b),w.at(mix(z,d,.6),b+.012),w.at(d,b+.035))}})
  const body=trace([...L,...T,...R.reverse()]),line=(p,q,m,col,wd)=>{c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(m[0],m[1],q[0],q[1]);c.strokeStyle=col;c.lineWidth=wd;c.stroke()}
  c.lineCap='round'
  // The torn end frays into loose threads.
  torn.forEach(([a,b,v,z],k)=>{for(let i=0;i<9;i++){const q=mix(a,b,(i+.5)/9),e=mix(v,z,(i+.5)/9),p=w.at(e-.03,q),g=w.at(e-.004,q),m=wide*(7+22*h(id*13+i+k*5)**2)/(hypot(g[0]-p[0],g[1]-p[1])||1),dx=(g[0]-p[0])*m,dy=(g[1]-p[1])*m,o=(h(id*3+i*5+k)-.5)*11;line(p,[g[0]+dx+3,g[1]+dy+o],[g[0]+dx*.5,g[1]+dy*.5-o*.3],tone(.55+.4*h(i+k)),1.5)}})
  solid(body,tone(w.S[floor(n*.6)]))
  c.save();c.clip(body)
  const m=24
  for(let i=0;i<m;i++){const a=i/m,b=(i+1)/m,k=w.skew,sh=v=>{const f=min(n-1e-4,v*n),j=floor(f);return mix(w.S[j],w.S[j+1],f-j)}
   const p=w.at(a,0),q=w.at(b,0),e=w.at(a+k,1),g=w.at(a-k,-1),nx=-(e[1]-g[1]),ny=e[0]-g[0],d=((q[0]-p[0])*nx+(q[1]-p[1])*ny)/(nx*nx+ny*ny||1),G=c.createLinearGradient(p[0],p[1],p[0]+nx*d,p[1]+ny*d)
   G.addColorStop(0,tone(sh(a)));G.addColorStop(1,tone(sh(b)));c.fillStyle=G
   const o=.004;c.fill(trace([w.at(a-k*1.15-o,-1.15),w.at(b-k*1.15+o,-1.15),w.at(b+k*1.15+o,1.15),w.at(a+k*1.15-o,1.15)]))}
  // Hollow like an ear: one side turns away from the light.
  const band=(f,g,col,al)=>{const P=[],Q=[];for(let i=0;i<=20;i++){const v=i/20*1.04-.02;P.push(w.at(v,f(v)));Q.push(w.at(v,g(v)))}c.globalAlpha=al;solid(trace([...P,...Q.reverse()]),col)}
  for(let j=0;j<4;j++)band(v=>.42+.15*j-.16*sin(v*5+id),()=>1.2,tone(.34),.12)
  for(let j=0;j<3;j++)band(()=>-1.2,v=>-.86+.1*j+.06*sin(v*7+id),tone(1.05),.13)
  // Where it is tied the cloth is gathered.
  for(const [q,e,l,d] of [[-.7,-.46,.22,.1],[-.24,-.3,.36,.13],[.3,.12,.27,.12],[.66,.62,.42,.1]])for(const o of [0,1]){
   const z=w.at(l,e),p=w.at(-.03,q-d+o*d*1.1),r=w.at(-.03,q+d*(o?1.9:1)),m1=w.at(l*.5,mix(q,e,.6)-d*.35+o*d*.8),m2=w.at(l*.5,mix(q,e,.6)+d*.45+o*d*.8),y=new Path2D()
   y.moveTo(p[0],p[1]);y.quadraticCurveTo(m1[0],m1[1],z[0],z[1]);y.quadraticCurveTo(m2[0],m2[1],r[0],r[1]);y.closePath();c.globalAlpha=o?.5:.46;solid(y,tone(o?1.05:.2))}
  // Slubs of the raw linen: long uneven threads that follow the cloth.
  for(const k of [0,1]){const y=new Path2D()
   for(let i=k;i<44;i+=2){const q=-.95+1.9*h(id*61+i),v=.02+.8*h(id*23+i*2),l=.06+.2*h(i*3+id);for(let j=0;j<=4;j++){const e=w.at(v+l*j/4,q);j?y.lineTo(e[0],e[1]):y.moveTo(e[0],e[1])}}
   for(let i=k;i<22;i+=2){const v=.06+.86*h(id*31+i),q=-.96+1.2*h(id*71+i),e=w.at(v,q),g=w.at(v,min(.98,q+.3+.5*h(i*5+id)));y.moveTo(e[0],e[1]);y.lineTo(g[0],g[1])}
   c.globalAlpha=k?.2:.24;c.strokeStyle=tone(k?.36:1.05);c.lineWidth=1;c.stroke(y)}
  c.restore()
 }
 function write(w,o,j,v0,size,k){
  const z=size/100,put=([x,y])=>{const v=v0-(y-50)*z/o.L;return w.at(v,(x-50)*z/o.half(v))}
  for(const st of written[j])solid(trace(st.map(put)),ink)
  if(k>0){c.save();if(k<1){const [a,b]=[put([-40,-30]),put([140,-30])],[d,f]=[put([-40,-30+150*k]),put([140,-30+150*k])];c.clip(trace([a,b,f,d]))}for(const p of strike)fill(trace(p.map(put)),gold);c.restore()}
 }

 // ---- leaves
 const amber=(r0,r1)=>{const g=c.createRadialGradient(0,0,r0,0,0,r1);g.addColorStop(0,'#b87d14');g.addColorStop(.45,gold);g.addColorStop(1,'#eec04a');return g}
 const drift=230*(now-.7)-2600*max(0,.52-t)**1.6
 if(t>.24)for(const [x,y,a,k,f,z] of [[98,450,.5,.4,.9,.75],[116,262,-.75,.74,.88,.3],[402,172,2.3,.36,.55,1.2],[566,132,.55,.66,.95,.9],[708,86,1.9,.42,.5,1.15],[838,168,.9,.5,.8,.4]]){
  // what leaves on the right comes in again on the left; both edges are out of sight
  const far=x+drift*z,X=far>1010?far-1060*Math.ceil((far-1010)/1060):far,Y=y+12*sin(now*7*z+x)-.05*(X-x),q=k*inside(X,Y,110)
  if(q>.09)at(X,Y,a+.6*sin(now*5.5*z+y)+max(0,.6-t)*5,()=>{
   const p=new Path2D(leaf);c.fillStyle=amber(6,92);c.fill(p);clip(p,()=>{fade(.2,()=>fill('M2 44L0 -90H80V44Z','#7a4a08'));const v=[new Path2D(),new Path2D()];for(let i=-4;i<=4;i++){const q=i*.27;v[i&1].moveTo(0,4);v[i&1].quadraticCurveTo(i*3.4,-34,88*sin(q),4-92*cos(q))}stroke(v[0],vein,2.8);stroke(v[1],vein,1.8)})
  },q*mix(f,.35+.65*abs(cos(now*6*z+x)),.5),q)}

 // ---- ears: the two ends of the sash, let go at the gust, then carried by the wind
 const jolt=a=>exp(-(((t-a)/.016)**2)),calm=1-.6*s(t,.9,1),T=now<rest?now:rest+(now-rest)%2.05,flick=exp(-(((T-.845)/.024)**2))
 const gust=.8+.45*sin(now*2.3)*s(t,.55,rest)
 const swell=(b,m,e)=>v=>{const q=min(1,v/.4),r=q*q*(3-2*q),z=max(0,(v-.45)/.55);return (b+(m-b)*r+(e-m)*z*z*(3-2*z))/2}
 const ear=(from,o)=>{
  const x=lim((t-from)/.17),g=1-(1-x)**3,o1=s(x,.05,.95);if(x<=0)return
  const w=1.5*exp(-13*max(0,t-from-.02)),fl=o.id===5?flick+.3*jolt(.645)+.6*jolt(.80):.35*exp(-(((T-1.72)/.026)**2))+.3*(jolt(.525)+jolt(.565)+jolt(.605))
  const wave=v=>v**.8*((.09*calm*gust+w*.8)*sin(5.2*v-now*14+o.id)-(o.ang(1)*.35*w)+.22*fl*sin(4*v-1))
  const cloth=weave({...o,L:o.L*g,ang:v=>o.ang(v)+wave(v),half:v=>o.half(v)*(.12+.88*o1),roll:v=>o.roll(v)+w*.8*sin(6*v-t*24),lift:v=>o.lift(v)*(1+w)})
  sash(cloth,o,o1);o.names.forEach(([j,v,z,k])=>write(cloth,o,j,v,z,k))
 }
 const strikes=[.5,.54,.58,.62,.77].map(a=>s(t,a,a+.035))
 ear(.28,{id:2,x:CX-46,y:CY-RO+22,L:392,ang:v=>-.44-.15*v+.967*v**3+.08*(1-cos(5*v)),half:swell(62,118,96),skew:.035,
  roll:v=>.8*(1-s(v,0,.34))-.15+.3*sin(v*7.5-1+(.7-now)*10),lift:v=>.5*sin(v*8.5+.6+(.7-now)*14)*s(v,.12,.5),
  names:[[0,.785,84,strikes[0]],[1,.545,86,strikes[1]],[2,.315,82,strikes[2]]],torn:[[-1,-.3,1.0,.99,.9],[-.27,.36,.965,.945,.845],[.39,1,.905,.885,0]]})
 ear(.305,{id:5,x:CX+94,y:CY-RO+46,L:474,ang:v=>.6+2.05*v-1.6*v*v+.022*(1-cos(9*v)),half:swell(62,120,94),skew:-.03,
  roll:v=>-.8*(1-s(v,0,.32))+.16+.3*sin(v*8+.6+(.7-now)*10),lift:v=>.52*sin(v*9.5-.8+(.7-now)*14)*s(v,.12,.45),
  names:[[3,.31,84,strikes[3]],[4,.505,86,strikes[4]],[5,.71,86,0]],torn:[[-1,-.42,.9,.915,.85],[-.39,.2,.955,.97,.875],[.23,1,1.0,.985,0]]})
 if(t>.2)cut(()=>oval(CX,CY,RO+11,RO+11))

 // ---- head. The ring is one turn of the brush that starts and ends at the cut.
 const turn=s(t,.222,.355)
 if(turn>0){
  const rim=(r,amp,id)=>{let d='';for(let i=0;i<260;i++){const a=i/260*tau,q=r+(h(id+i)-.5)*amp+.7*sin(a*3+id);d+=(i?'L':'M')+(q*cos(a)).toFixed(1)+' '+(q*sin(a)).toFixed(1)}return d+'Z'}
  const brushed=new Path2D(),a0=TH-PI/2
  if(turn<1)for(let i=0;i<9;i++){const r0=RO+3-(i+1)*(RW+6)/9,r1=RO+3.5-i*(RW+6)/9,e=a0+tau*turn*(1-.05*h(i*3+1)*(1-turn)*4);brushed.moveTo(r1*cos(a0),r1*sin(a0));brushed.arc(0,0,r1,a0,e);brushed.arc(0,0,r0,e,a0,true);brushed.closePath()}
  const m=(x,y)=>[x*cos(TH)-y*sin(TH),x*sin(TH)+y*cos(TH)]
  for(const side of [-1,1])at(CX+side*sin(TH)*-SLIP,CY+side*cos(TH)*SLIP,0,()=>clip(trace([m(side*GAP/2,-420),m(side*400,-420),m(side*400,420),m(side*GAP/2,420)]),()=>{
   const ring=()=>{fill(rim(RO,1.2,300)+rim(RO-RW,1.2,700),paper)
    if(side<0)cut(()=>{for(const [r,a,b,w] of [[RO-6,2.05,2.9,2],[RO-11,2.4,3.95,2.6],[RO-17,3.1,4.25,2.2],[RO-22,3.5,4.0,1.5]]){const P=[],Q=[];for(let i=0;i<=16;i++){const q=i/16,z=a+(b-a)*q,e=w*sin(PI*q)**.7*(.6+.4*sin(q*9+r));P.push([(r+e/2)*cos(z),(r+e/2)*sin(z)]);Q.push([(r-e/2)*cos(z),(r-e/2)*sin(z)])}fill(trace([...P,...Q.reverse()]))}})}
   if(turn<1){c.save();c.clip(brushed);ring();c.restore()}else ring()}))
  // Old coins for buttons: flicked in, spinning, then sewn on with a cross.
  for(const side of [-1,1]){
   const from=side<0?.34:.37,g=lim((t-from)/.12),land=1-(1-g)**2.4,wink=side>0?exp(-(((T-.875)/.015)**2)):0
   if(g<=0)continue
   const spin=max(.07,abs(cos((1-land)*8.5))),sew=s(t,from+.1,from+.15)
   at(CX+side*(53-sin(TH)*SLIP),CY-6+side*cos(TH)*SLIP-46*sin(PI*min(1,g*1.1))*(1-g),0,()=>{
    oval(0,0,39,39,paper);cut(()=>{oval(0,0,33.5,33.5,paper,1.8);fill('M-11 -11H11V11H-11Z')
     ;[.785,2.356].forEach((a,i)=>{const q=lim(sew*2-i);if(q>0)at(0,0,a,()=>{const p=new Path2D('M-31 -3.4L-12 -4.8H12L31 -3.4L30.4 3.8L12 4.8H-12L-31 3.4Z');q<1?crop(-32,-8,64*q,16,()=>fill(p)):fill(p)})})})
   },spin,1-.9*wink)}
  // Splinters thrown up along the blade.
  const sp=s(t,.3,.36);if(sp>0)at(CX,CY,TH,()=>fade(sp,()=>{
   fill('M-9 -162L-18 -167L-15 -182L-17 -186L-9 -210L-7 -218L-8 -198L-6 -186L-7 -168Z M9 -158L12 -184L11 -194L15 -219L16 -229L17 -208L15 -193L16 -172L13 -159Z',paper)
   fill('M-8 112L-11 98L-9 86L-7 76L-6 94L-6 112Z M7 116L10 100L8 91L10 82L12 95L11 116Z',paper)}))
 }

 // ---- the leaf: falls, is cut in two, and its halves are tied into the bow
 {
  const fall=lim(t/(CUT-.012)),y0=mix(150,CY+58,1-(1-fall)**1.9),x0=CX+mix(150,-20,1-(1-fall)**1.4)+46*sin(fall*5)*(1-fall),tilt=1.3*(1-fall)*cos(fall*5.4),show=lim(t/.035)*mix(.25+.75*abs(cos(fall*7.4+.2)),1,fall**2)
  const open=t<.2?0:settle(t,.305,26,17)*s(t,.19,.34),part=s(t,CUT+.02,CUT+.07),down=s(t,.21,.345)
  const tie=settle(t,.41,40,22),pull=.12*exp(-(((t-.425)/.018)**2))
  const half=(d,from,to,side)=>{const p=new Path2D(d);solid(p,amber(8,122));clip(p,()=>{const v=[new Path2D(),new Path2D()];for(let i=0;i<8;i++){const a=mix(from,to,(i+.5)/8),e=.05*(i%2?1:-1);v[i&1].moveTo(4*cos(a),4*sin(a));v[i&1].quadraticCurveTo(60*cos(a),60*sin(a),128*cos(a+e),128*sin(a+e))}stroke(v[0],vein,2.2);stroke(v[1],vein,1.5)})}
  const X=mix(x0,CX+2,down),Y=mix(y0,CY+RO+54,down)+(t>.33?2*sin(now*12)*calm:0),big=mix(1.08,1,down)
 const flap=.05*sin(now*14)*calm*gust*s(t,.45,.55)
  if(t>.001)at(X,Y,tilt*(1-part),()=>{
   const side=(d,k,a0,sq,from,to)=>at(k*(7*part*(1-down)+0),-k*10*part*(1-down),mix(a0,k*flap,open),()=>half(d,from,to,k),big*(1-pull),big*mix(sq,1,open))
   at(0,0,mix(0,.0,open),()=>stroke('M4 4C10 22 20 36 36 48',gold,5),big*mix(.62,1,open),big)
   side(wingL,-1,1.075,1.4,PI-.4,PI+.61);side(wingR,1,-.61,1.15,-.57,.37)
   if(tie>.03){cut(()=>fill('M-20 -24H20V24H-20Z'));at(0,0,0,()=>{
    solid(new Path2D('M-14 -20C-5 -23 7 -22 14 -19C17 -6 16 8 13 20C4 23 -8 22 -14 19C-17 6 -17 -8 -14 -20Z'),'#e8ddc3')
    solid(new Path2D('M-7 -20C-10 -7 -10 7 -7 20L-3.5 20C-6 7 -6 -6 -3.5 -21Z M5 -20C8 -7 8 8 5 20L7.5 20C11.5 7 11.5 -7 8.5 -21Z'),'#8d7d5b')},1,tie)}
  },t<CUT?show:1,1)
 }

 // ---- words, stroke after stroke
 caps.forEach((g,i)=>{const from=[.265,.303,.338][i];at(g.x,CY-H/2,0,()=>{
  g.s.forEach((p,j)=>{const k=s(t,from+j*.023,from+j*.023+.045);if(k<=0)return
   if(k>=1){fill(p,paper);return}
   const [x,y,X,Y,w]=g.raw[j],L=hypot(X-x,Y-y),dx=(X-x)/L,dy=(Y-y)/L,P=(l,v)=>[x+dx*l-dy*v,y+dy*l+dx*v],q=[P(-40,-w),P(L*k,-w)]
   for(let e=0;e<9;e++)q.push(P(L*k+26*(h(e*5+j+i*7)-.2)*(e%2?1:.3),w*(e/8-.5)*1.3));q.push(P(L*k,w),P(-40,w))
   clip(trace(q),()=>fill(p,paper))})
  cut(()=>g.d.forEach((d,j)=>{if(t>from+j*.023+.036)for(const p of d)fill(p)}))})})
 {const cap=56,k=cap/100,sum=STUDIOW.reduce((a,b)=>a+b)*k,from=548,to=917,gap=(to-from-sum)/5;let x=from
  STUDIO.forEach((d,i)=>{const q=s(t,.415+i*.011,.46+i*.011);if(q>0)at(x,CY+H/2+34,0,()=>q<1?clip(trace([[-40,-8],[-40+190*q,-8],[-40+190*q-116*K,108],[-80,108]]),()=>fill(d,paper)):fill(d,paper),k);x+=STUDIOW[i]*k+gap})}

 // ---- the one cut: a long crescent of steel, drawn from the upper right, gone in a blink
 {const a=s(t,CUT-.014,CUT+.012),b=s(t,CUT+.014,CUT+.08)
  if(a>0&&b<1)at(CX,CY,TH,()=>{const y0=-585,y1=mix(y0,300,a),y=mix(y0,-60,b*b),w=17*(1-b)**3+1.8*(1-b),q=new Path2D();q.moveTo(0,y);q.quadraticCurveTo(w,mix(y,y1,.45),0,y1);q.quadraticCurveTo(-w*.22,mix(y,y1,.6),0,y);solid(q,paper)})}
}
// ---------------------------------------------------------------- pictures on the wind, without WebGL
const smooth=v=>lim(v)**2*(3-2*lim(v)),dusk='#bd8310'
// `way` 1 carries a picture off to the right as leaves, -1 brings one in from the left and lays it down.
// `slip` keeps the two halves of a cut picture apart.
function blow(c,src,go,way,tint=gold,slip=0){
 const w=c.canvas.width,u=w/960,n=16,S=w/n,rest=new Path2D(),shape=new Path2D(leaf),fly=[]
 for(let i=0;i<n*n;i++){const a=i%n,b=floor(i/n),m=lim(go*1.62-.5*a/n-.12*h(i+.5)),q=way>0?m:1-m;if(q<=0)rest.rect(a*S,b*S,S,S);else if(q<1)fly.push([i,(a+.5)*S,(b+.5)*S,q])}
 for(const e of slip?[-1,1]:[0]){c.save();if(e){c.translate(-e*sin(TH)*slip*u,e*cos(TH)*slip*u);const m=(x,y)=>[(CX+x*cos(TH)-y*sin(TH))*u,(CY+x*sin(TH)+y*cos(TH))*u];c.clip(trace([m(0,-1500),m(e*1500,-1500),m(e*1500,1500),m(0,1500)]))}c.clip(rest);c.drawImage(src,0,0);c.restore()}
 for(const [i,x,y,q] of fly){
  const e=slip?((x/u-CX)*cos(TH)+(y/u-CY)*sin(TH)<0?-1:1):0,d=way*q*q/(q+.3)*w*.7,X=x+d-e*sin(TH)*slip*u,Y=y-.18*d+.05*w*(h(i*5)-.5)*q+e*cos(TH)*slip*u
  const edge=smooth(min(X,w-X,Y,w-Y)/(w*.09)),z=mix(2.6,.72+.4*h(i*3),smooth(q*7))*(1-smooth(q*1.25-.25))*edge*S/84,r=1.5*S,a=h(i+7)*6.3
  if(z<.03)continue
  c.save();c.translate(X,Y);c.rotate(way*q*(h(i*9)-.5)*7);c.rotate(a);c.scale(z,z);c.translate(0,34);c.clip(shape);c.translate(0,-34);c.scale(1/z,1/z);c.rotate(-a)
  const o=smooth(q*5)*S*.3;for(const [a,b] of o>1?[[-o,-o],[o,-o],[-o,o],[o,o],[0,0]]:[[0,0]])c.drawImage(src,x-r,y-r,2*r,2*r,a-r,b-r,2*r,2*r)
  c.globalCompositeOperation='source-atop';c.globalAlpha=smooth(q*4);c.fillStyle=tint;c.fillRect(-r,-r,2*r,2*r);c.restore()}
}
export function enter2d(c,from,to,k,light){
 const t=k*overlap
 blow(c,from,lim((t-.24)/.19),1,light?dusk:gold,17*smooth((t-.15)/.042))
 c.drawImage(to,0,0)
}
// The way back: the wind takes the word and the ears apart and lays the studio's own mark down in their place.
export const returnSpan=.5
export function returnToStudio(c,outgoing,studio,k,day){
 const u=c.canvas.width/960,p=new Path2D(leaf),tint=day?dusk:gold
 blow(c,studio,lim((k-.1)/.8),-1,tint)
 blow(c,outgoing,lim(k/.62),1,tint)
 for(let i=0;i<26;i++){
  const q=lim((k-.02-.42*h(i*7+2))/.5);if(q<=0||q>=1)continue
  const x=mix(40,920,q**.8),y=70+800*h(i*13+4)+70*sin(q*5+i)-60*q,z=(.24+.5*h(i*3+1))*sin(PI*q)*smooth(min(x,960-x,y,960-y)/90)*u
  c.save();c.translate(x*u,y*u);c.rotate(i+q*(5+4*h(i)));c.scale(z*(.35+.65*abs(cos(q*9+i))),z);c.fillStyle=tint;c.fill(p);c.restore()}
}
export const shader=`
const vec2 ghC=vec2(378.,628.),ghD=vec2(.32556,-.94552),ghN=vec2(.94552,.32556);
vec4 ghostLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 if(a.a<.003)return a;
 vec3 c=a.rgb/a.a;
 float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),lum=dot(c,vec3(.3,.59,.11));
 float leaf=smoothstep(.36,.5,hi-lo),word=smoothstep(.075,.05,hi-lo)*smoothstep(.55,.75,lum);
 vec2 q=uv*960.;
 // Light runs over the gold as it does over a leaf turning in the wind.
 float sheen=streak(dot(q-ghC,vec2(.8,.6))-1500.*(fract(now*.62)-.5),.011);
 c+=leaf*sheen*vec3(.2,.17,.1);
 if(light){
  vec3 linen=c*vec3(.86,.82,.74);
  c=mix(linen,c*vec3(.86,.8,.62),leaf);
  c=mix(c,vec3(.075,.066,.055),word);
 }
 return vec4(c*a.a,a.a);
}
// The outgoing logo after the cut: two halves that have slipped along the blade.
vec4 ghostOld(vec2 q,float slip,float gap){
 float e=dot(q-ghC,ghN),k=e<0.?-1.:1.;
 vec2 g=q-k*ghN*gap*.5+k*ghD*slip;
 float side=k*dot(g-ghC,ghN);
 vec2 w=g/960.;
 if(any(lessThan(w,vec2(0.)))||any(greaterThan(w,vec2(1.))))return vec4(0.);
 return textureLod(prevMap,w,0.)*(gap>0.?smoothstep(-.6,.6,side):1.);
}
// A ginkgo leaf, apex at 0,0, one unit tall, stem below.
float ghostLeaf(vec2 q,float w){
 float r=length(q),a=atan(q.x,-q.y);
 float rim=1.-.05*cos(a*5.)-.1*a*a*.6-.34*exp(-sq((a-.07)/.055))-.12*exp(-sq((abs(a)-.62)/.05));
 float side=1.16*smoothstep(-.12,.62,r)+.12;
 float fan=smoothstep(w,-w,r-rim)*smoothstep(w,-w,(abs(a)-side)*max(r,.1));
 float stem=smoothstep(w,-w,abs(q.x-.12*q.y*q.y)-.045)*smoothstep(-.05,.02,q.y)*smoothstep(w,-w,q.y-.56);
 return max(fan,stem);
}
// The gust: when it reaches a place, and how far it has carried what lay there.
float ghostRelease(vec2 c){return .236+.075*c.x/960.+.022*noise(c*.011+3.);}
vec2 ghostBlow(vec2 c,float tau){
 float m=max(0.,tau),d=m*m/(m+.05);
 float n=noise(c*vec2(.0045,.0085)+7.);
 return d*vec2(3300.+3000.*n,-1500.+1900.*noise(c*.005+19.))+vec2(0.,26.*sin(m*30.+c.x*.008))*smoothstep(0.,.06,m);
}
vec4 ghostCut(vec2 uv,float t,vec2 p,float k){
 vec4 next=ghostLayer(liveMap,uv,t);
 vec2 q=uv*960.;
 float slip=17.*smoothstep(.15,.192,t),gap=7.*smoothstep(.145,.19,t);
 // The gust comes from the left. Behind its front everything has turned into leaves.
 vec2 c=q;float tau=-1.;
 if(t>.2)for(int i=0;i<6;i++){tau=t-ghostRelease(c);c=q-ghostBlow(c,tau);}
 vec4 old;
 if(tau<-.03)old=ghostOld(q,slip,gap);
 else{
  const float S=48.;
  vec4 leaves=vec4(0.),still=vec4(0.);
  float weight=0.;
  vec2 base=floor(c/S);
  for(int j=0;j<9;j++){
   vec2 id=base+vec2(float(j%3)-1.,float(j/3)-1.);
   float h1=hash(id+3.1),h2=hash(id+17.7),h3=hash(id+41.3);
   vec2 o=(id+.5)*S;
   float u=t-ghostRelease(o),m=max(0.,u),go=smoothstep(0.,.05,m);
   vec2 at=o+ghostBlow(o,m)+go*S*vec2(h1-.5,h2-.5)*.85;
   vec2 v=q-at;
   float spin=m*(h3-.5)*52.,cs=cos(spin),sn=sin(spin);
   vec2 l=vec2(cs*v.x+sn*v.y,-sn*v.x+cs*v.y);
   float th=h2*6.283,ct=cos(th),st=sin(th);
   vec2 f=vec2(ct*l.x+st*l.y,-st*l.x+ct*l.y);
   vec4 mean=textureLod(prevMap,o/960.,4.6);
   float there=smoothstep(.02,.14,mean.a);
   float edge=min(min(at.x,960.-at.x),min(at.y,960.-at.y));
   float life=.075+.12*h3*h3+.03*h1;
   float grown=S*(.5+.62*h1*h1)*there*smoothstep(6.,90.,edge)*(1.-smoothstep(life-.05,life,m))*(1.-smoothstep(.36+.03*h1,.425,t));
   float flip=mix(1.,.24+.76*abs(cos(m*30.+h3*6.)),go);
   float size=mix(112.,grown,smoothstep(0.,.018,m));
   if(size<1.5)continue;
   f=f/size+vec2(0.,-.42);f.x/=flip;
   float cover=ghostLeaf(f,1.1/size);
   if(cover<.004)continue;
   if(m<.013||there<.12){still+=ghostOld(o+l,slip,gap)*cover;weight+=cover;}
   else{
    float ray=abs(fract(atan(f.x,-f.y)*4.2)-.5);
    vec3 amber=mix(vec3(.70,.47,.08),vec3(.94,.76,.30),smoothstep(.1,1.,length(f)))*(1.-.16*smoothstep(.36,.5,ray))*(.8+.28*h2);
    if(light)amber*=vec3(.86,.8,.62);
    vec4 r=vec4(mix(min(vec3(1.),mean.rgb/max(.02,mean.a)),amber,smoothstep(.013,.06,m)),1.)*cover;
    leaves+=r*(1.-leaves.a);
   }
  }
  still/=max(1.,weight);
  old=leaves+still*(1.-leaves.a);
 }
 return next+old*(1.-next.a);
}
`
