// Animal Well, second version. A picture of 160 x 160 cells that is lit cell by cell while it plays: every cell knows its own colour and which way it looks, the page works out the light.
// An old stone rabbit sits over a rock with four burrows. A small rabbit brings the four flames; when it plays the flute, the stone turns its head behind its back.
import {lerp,clamp,rnd,S,ramp,out,back} from '../kit.js'
import {W,HEAD,PER,FIRE} from '../tables/well.js'
export const maps={sheet:new URL('../../../assets/marks/well.webp',import.meta.url).href}
export const notes={
 idea:'像素画，一格一格实时打光：每个格子都记着自己的颜色和朝向，灯走到哪里，石头就在哪里亮起来。老石兔坐在一块岩石上，岩石里挖了四个洞，正好是 S O R A。小兔子提着灯笼，把蓝、绿、粉、紫四团火送进洞里，光顺着洞的笔画流过去。',
 research:'原作的主线就是找齐四团火焰，放回中央的四座雕像前。作者手绘每张背景的法线贴图，让移动的光在像素画上照得对，这里用的是同一种做法。循环里小兔子吹笛子，曲子是四个方向的箭头，一个音点亮一个字；背后的石兔慢慢转过头来看，它一回头，石兔又装作没动过。进场是翻开地图，走进隔壁的房间，整张地图是一只兔子。离场时小兔子把火收回灯笼，光走了，石头也就看不见了。',
 sources:['https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/','https://animalwell.wiki.gg/wiki/Warp_songs','https://techraptor.net/gaming/guides/animal-well-secret-bunny-locations']
}
export const overlap=.275,legibleAt=.62,rest=.690
const {sin,cos,min,max,exp,abs,PI,floor,round,sqrt,hypot,pow}=Math
const N=W,CELL=5,sq=v=>v*v,mod=(a,b)=>((a%b)+b)%b
// blue, green, pink, violet
const COL=[[.20,.60,1],[.16,.94,.48],[1,.28,.58],[.64,.38,1]],WARM=[1,.74,.40],AMBER=[1,.70,.28],EMBER=[1,.52,.16],BUG=[.78,1,.46]
// ---------------------------------------------------------------- the cells, read once from the picture
let K=null
const ST=14
function read(img){
 if(K&&K.img===img)return K
 const k=new OffscreenCanvas(img.width,img.height),g=k.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0)
 const d=g.getImageData(0,0,img.width,img.height).data,w=img.width,[hx,hy,hw,hh,hn]=HEAD
 const mid=[[29,99],[63,99],[97,99],[131,99]]
 // what never changes: the light from above, and how much of the glow of every letter comes here
 const stone=(list,X,Y,nx,ny,nz,r,g,b)=>{
  const up=max(0,-.46*nx-.64*ny+.62*nz),v=[Y*N+X,X,Y,nx,ny,nz,r,g,b,.20+1.05*up*up+.10*nz]
  for(const [mx,my] of mid){const dx=mx-X,dy=my-Y,l=sqrt(dx*dx+dy*dy+160),f=max(0,1-l/62);v.push(f*f*max(0,(nx*dx+ny*dy+nz*12.6)/l+.25))}
  for(const q of v)list.push(q)
 }
 const face=[],cave=[],tile=[],rim=[],heads=[]
 const P=(x,y,o)=>d[(y*w+x)*4+o]
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const id=P(x+N,y,2),kind=id>>4,own=id&15;if(!kind)continue
  const r=P(x,y,0)/255,g=P(x,y,1)/255,b=P(x,y,2)/255,nx=(P(x+N,y,0)-128)/127,ny=(P(x+N,y,1)-128)/127,nz=sqrt(max(0,1-nx*nx-ny*ny)),far=P(x+2*N,y,0)/255,sh=P(x+2*N,y,1)/200
  if(kind===1){stone(face,x,y,nx,ny,nz,r,g,b);if(own)rim.push(y*N+x,own-1,far,sh)}
  else if(kind===2)cave.push(y*N+x,x,y,own-1,far,r*sh,g*sh,b*sh)
  else if(kind===3)tile.push(y*N+x,own-1,r,g,b)
 }
 for(let i=0;i<hn;i++){
  const a=(i*2),ox=(a%PER)*hw,oy=N+floor(a/PER)*hh,bx=((a+1)%PER)*hw,by=N+floor((a+1)/PER)*hh,q=[],eye=[],mouth=[]
  for(let y=0;y<hh;y++)for(let x=0;x<hw;x++){
   const kind=P(bx+x,by+y,2)>>4;if(!kind)continue
   const X=x+hx,Y=y+hy,nx=(P(bx+x,by+y,0)-128)/127,ny=(P(bx+x,by+y,1)-128)/127
   stone(q,X,Y,nx,ny,sqrt(max(0,1-nx*nx-ny*ny)),P(ox+x,oy+y,0)/255,P(ox+x,oy+y,1)/255,P(ox+x,oy+y,2)/255)
   if(kind===5)eye.push(Y*N+X,X,Y);if(kind===6)mouth.push(Y*N+X,X,Y)
  }
  let ex=0,n=eye.length/3;for(let j=0;j<eye.length;j+=3)ex+=eye[j+1]/n
  let mx=0;const m=mouth.length/3;for(let j=0;j<mouth.length;j+=3)mx+=mouth[j+1]/m
  heads.push({q:new Float32Array(q),eye:new Float32Array(eye),mouth:new Float32Array(mouth),ex,mx})
 }
 const acc=new Float32Array(N*N*4),cv=new OffscreenCanvas(N,N),x=cv.getContext('2d')
 return K={img,face:new Float32Array(face),cave:new Float32Array(cave),tile:new Float32Array(tile),rim:new Float32Array(rim),heads,acc,cv,x,pix:x.createImageData(N,N)}
}
// ---------------------------------------------------------------- the light
let acc=null,lights=[],amb=[0,0,0],lev=[0,0,0,0],rings=[0,0,0,0]
// by day unlit stone is not black but absent: how much light reaches a cell, whichever way it looks
const reach=(x,y)=>{let v=0;for(let j=0;j<4;j++)if(rings[j]>0){const k=(rings[j]-hypot(FIRE[j][0]-x,FIRE[j][1]-4-y))/36;if(k>v)v=k}for(const L of lights){const d2=sq(L.x-x)+sq(L.y-y);if(d2<L.R2)v+=sq(1-d2/L.R2)*L.r*1.6}v=clamp((v-.12)/.55);return v*v*(3-2*v)}
const cover=v=>v<.02?0:v>.17?1:(v-.02)/.15
function stones(q){
 const n=lights.length,l0=COL[0],l1=COL[1],l2=COL[2],l3=COL[3]
 for(let i=0,e=q.length;i<e;i+=ST){
  const x=q[i+1],y=q[i+2],nx=q[i+3],ny=q[i+4],nz=q[i+5],m=q[i+9],a=q[i+10]*lev[0],b=q[i+11]*lev[1],c=q[i+12]*lev[2],d=q[i+13]*lev[3]
  let r=amb[0]*m+a*l0[0]+b*l1[0]+c*l2[0]+d*l3[0],g=amb[1]*m+a*l0[1]+b*l1[1]+c*l2[1]+d*l3[1],u=amb[2]*m+a*l0[2]+b*l1[2]+c*l2[2]+d*l3[2]
  for(let j=0;j<n;j++){
   const L=lights[j],dx=L.x-x,dy=L.y-y,d2=dx*dx+dy*dy;if(d2>=L.R2)continue
   const nl=nx*dx+ny*dy+nz*L.z;if(nl<=0)continue
   const f=1-d2/L.R2,k=f*f*nl/sqrt(d2+L.z*L.z);r+=k*L.r;g+=k*L.g;u+=k*L.b
  }
  const A=cover(max(r,g,u)),o=q[i]*4;acc[o]=q[i+6]*r*A;acc[o+1]=q[i+7]*g*A;acc[o+2]=q[i+8]*u*A;acc[o+3]=A
 }
}
const lamp=(x,y,z,R,c,k)=>{if(k>.004)lights.push({x,y,z,R2:R*R,r:c[0]*k,g:c[1]*k,b:c[2]*k})}
// the light that a small thing gets where it stands
function here(x,y){let r=amb[0]*.95,g=amb[1]*.95,b=amb[2]*.95;for(const L of lights){const d2=sq(L.x-x)+sq(L.y-y);if(d2<L.R2){const f=sq(1-d2/L.R2)*.95;r+=f*L.r;g+=f*L.g;b+=f*L.b}}return [r,g,b]}
const dot=(x,y,r,g,b,A)=>{x|=0;y|=0;if(x<0||y<0||x>=N||y>=N||A<=0)return;const o=(y*N+x)*4,q=1-A;acc[o]=acc[o]*q+r*A;acc[o+1]=acc[o+1]*q+g*A;acc[o+2]=acc[o+2]*q+b*A;acc[o+3]=acc[o+3]*q+A}
function halo(x,y,R,c,k){if(k<=.004)return;const x0=max(0,floor(x-R)),x1=min(N-1,x+R),y0=max(0,floor(y-R)),y1=min(N-1,y+R);for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const d=(sq(i+.5-x)+sq(j+.5-y))/(R*R);if(d<1){const f=k*sq(1-d)*(1-d*.4),o=(j*N+i)*4;acc[o]+=c[0]*f;acc[o+1]+=c[1]*f;acc[o+2]+=c[2]*f}}}
// ---------------------------------------------------------------- small things, written out cell by cell
const INK={u:[.98,.34,.42],U:[.70,.18,.30],o:[.98,.93,.84],s:[.80,.69,.62],d:[.44,.32,.35],p:[.96,.52,.60],x:[.10,.07,.13],n:[.78,.30,.42],w:[1,1,1],h:[.42,.40,.52],H:[.70,.68,.80],r:[.86,.22,.32],R:[.56,.10,.22],m:[.96,.92,.84],y:[.90,.72,.40],g:[.20,.52,.42],t:[.24,.86,.78],T:[.72,1,.94],e:[.40,.86,.80],E:[.98,.96,.86],k:[.20,.16,.26]}
const art=s=>{const L=[];s.trim().split('\n').forEach((row,y)=>[...row.trim()].forEach((k,x)=>{if(k!=='.')L.push([x,y,INK[k]])}));return L}
const BODY=art(`
..oo.........
.oopo........
.oppo..ooo...
.oppo.ooooos.
.oppo.opo.oos
.oopo.opo..os
..ooooooo...s
.ooooooooo...
oooooooooos..
oooooooooos..
oooooooooos..
oooooooooos..
oooooooooos..
oooooooooos..
sooooooooss..
.sssssssss...
..dd...dd....`),TAIL=art(`
.www.
wwwww
wwwww
swwws
.sss.`),LAMP=art(`
..h..
.h.h.
HHHHH
h...h
h...h
h...h
HHHHH`),PHONE=art(`
.uuuuuuuuu.
uuUUUUUUUuu
uu..uuu..uu
...uuuuu...
..uummmuu..
.uumkmkmuU.
.uummkmmuU.
.uuummmuuU.
.UUUUUUUUU.`),EGG=art(`
..EEE..
.EEEEE.
.eEeEe.
EeEeEeE
EEEEEEE
eeEeEee
.EEEEE.
..EEE..`),CANDLE=art(`
.m.
mmm
mmm
mms
mms
mms`),SHROOM=art(`
.tTt..
tTttt.
..m..t
..m.tTt
..m..m`)
const ARROW=[art(`
...w...
..www..
.wwwww.
...w...
...w...
...w...`),art(`
...w..
...ww.
wwwwww
wwwwww
...ww.
...w..`),art(`
...w...
...w...
...w...
.wwwww.
..www..
...w...`),art(`
..w...
.ww...
wwwwww
wwwwww
.ww...
..w...`)]
const put=(list,x,y,L,A=1,flip=0)=>{for(const [i,j,c] of list)dot(x+(flip?flip-i:i),y+j,c[0]*L[0],c[1]*L[1],c[2]*L[2],A)}
const edge=L=>{const has=new Set(L.map(([x,y])=>x+','+y)),E=[];for(const [x,y] of L)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(!has.has(k)){has.add(k);E.push([x+a,y+b,[.27,.24,.42]])}}return E}
for(const L of [BODY,LAMP,EGG,CANDLE,SHROOM,PHONE])L.edge=edge(L)
// a flame, 7 wide at most: narrow foot, belly, tongue; it moves twelve times in a second
const BELLY=[1.9,2.9,3.4,3.3,2.9,2.4,1.8,1.3,.8,.4]
function flame(x,y,s,c,time,k=1){if(s<.08)return;const q=floor(time*30),H=round(12*s);for(let j=0;j<H;j++){const h=j/H,i=h*9,a=floor(i),hw=lerp(BELLY[a],BELLY[min(9,a+1)],i-a)*min(1,s*1.1)*(1+.10*sin(q*1.7+j)),mx=x+(sin(q*.83-j*.62)*1.5+sin(q*.37-j*.3)*.8)*h;for(let i=floor(mx-hw);i<=mx+hw;i++){const u=abs(i+.5-mx)/max(hw,.6);if(u>1)continue;const w=u<.30&&h>.06&&h<.46?.90:u<.62&&h<.66?.40:h>.8?.12:0;dot(i,y-j,min(1,c[0]+w)*k,min(1,c[1]+w)*k,min(1,c[2]+w)*k,1)}}}
// ---------------------------------------------------------------- the times
const P=3.3,NOTE=[.18,.38,.58,.78],IN=[.372,.412,.452,.492],FLY=.066,OUT=[.24,.17,.10,.03],HOME=.17
const HERO=[16,58],BED=[33,68]                       // the small rabbit on its ledge (upper left cell), the lantern beside it
// how far the old stone has turned its head, 0..1
function turned(e){return e<.70?0:e<1.18?S(e,.70,1.18):e<1.36?1:e<1.43?1-(e-1.36)/.07:e<2.42?0:e<2.62?.22*S(e,2.42,2.62):e<2.90?.22:e<2.98?.22*(1-(e-2.90)/.08):0}
const awake=e=>S(e,.66,1.05)*(1-S(e,1.36,1.42))+.45*S(e,2.42,2.6)*(1-S(e,2.90,2.97))
// the map: a rabbit of rooms. The old room lies above the new one.
const MAP=['.#.......','.#...###.','.#...#.#.','.#...#...','.#####...','#######..','#E###E#..','#######..','#######..','.#####...'],TINY=65,OLD=[3,5],NEW=[3,6],MID=[4,5]
const spot=([i,j])=>[400+(i+.5-MID[0])*TINY,400+(j+.5-MID[1])*TINY]
const zoom=t=>{const a=S(t,0,.105),b=S(t,.160,.275);const s=t<.13?800*pow(TINY/800,a):TINY*pow(800/TINY,b),[ox,oy]=spot(OLD),[nx,ny]=spot(NEW);return t<.13?[s,lerp(400,ox,a),lerp(400,oy,a)]:[s,lerp(nx,400,b)+(OLD[0]-NEW[0])*s,lerp(ny,400,b)+(OLD[1]-NEW[1])*s]}
const ROOM=[[[.08,.77,.40,.15],[.62,.62,.30,.08],[.23,.38,.24,.08]],[[.08,.70,.23,.22],[.54,.77,.38,.15],[.38,.46,.23,.08],[.70,.23,.22,.08]],[[.08,.46,.30,.08],[.62,.46,.30,.08],[.46,.08,.08,.38],[.08,.85,.84,.08]],[[.08,.08,.23,.30],[.70,.62,.22,.30],[.38,.62,.15,.08],[.23,.77,.23,.08]],[[.08,.62,.54,.08],[.54,.30,.38,.08],[.77,.77,.15,.15]]]
function atlas(c,t,day,cv){
 const [s,ox,oy]=zoom(t),snap=v=>round(v/5)*5,a=S(s,790,430),out_=1-S(t,.215,.268),A=a*out_
 for(let j=0;j<MAP.length;j++)for(let i=0;i<9;i++){
  const k=MAP[j][i];if(k==='.'||k===undefined)continue
  const x=snap(ox+(i-OLD[0]-.5)*s),y=snap(oy+(j-OLD[1]-.5)*s),X=snap(ox+(i-OLD[0]+.5)*s),Y=snap(oy+(j-OLD[1]+.5)*s);if(X<-5||Y<-5||x>805||y>805)continue
  const v=rnd(i*3.1,j*7.7),old=i===OLD[0]&&j===OLD[1],nu=i===NEW[0]&&j===NEW[1]
  c.globalAlpha=A;c.fillStyle=day?(old?'#dfe5f6':['#c5cbea','#b9c1e6','#d0d5ee'][floor(v*3)]):old?'#0d1220':['#1b1c4a','#21245a','#161840'][floor(v*3)];if(nu)c.fillStyle=day?'#aab2dd':'#0b0d1c';c.fillRect(x,y,X-x,Y-y)
  c.fillStyle=day?'#6f78c4':'#6a6ad8';const o=5;c.fillRect(x,y,X-x,o);c.fillRect(x,Y-o,X-x,o);c.fillRect(x,y,o,Y-y);c.fillRect(X-o,y,o,Y-y)
  // what is in the room: floors, ledges, a ladder
  if(!old&&!nu){const g=q=>{const a=snap(x+(X-x)*q[0]),b=snap(y+(Y-y)*q[1]),W2=max(5,snap((X-x)*q[2])),H2=max(5,snap((Y-y)*q[3]));c.fillRect(a,b,W2,H2)};c.fillStyle=day?'#9aa3d6':'#3a3f92';for(const q of ROOM[(i*5+j*3)%ROOM.length])g(q)}
  // doors
  const m=snap((X-x)*.23),door=(q,x0,y0,w,h)=>{if(q&&q!=='.'){c.fillStyle=day?'#c5cbea':'#1b1c4a';c.fillRect(x0,y0,w,h)}}
  door(MAP[j]?.[i+1],X-o,snap((y+Y)/2)-m/2,o,m);door(MAP[j+1]?.[i],snap((x+X)/2)-m/2,Y-o,m,o)
  // marks somebody has stamped on the rooms
  const e=max(5,snap(s/13)),mx=snap((x+X)/2),my=snap((y+Y)/2),cell=(p,q,col)=>{c.fillStyle=col;c.fillRect(mx+p*e-e/2,my+q*e-e/2,e,e)}
  if(k==='E'){const col=day?'#3b3f86':'#ffd27a';for(let q=-2;q<=2;q++){cell(q,q,col);cell(q,-q,col)}}
  else if(!old&&!nu&&v>.80){const col=['#4aa2ff','#38e08a','#ff5c9c','#a875ff'][(i*3+j)%4];cell(0,-1,col);cell(0,0,col);cell(-1,0,col);cell(1,0,col);cell(0,1,col)}
 }
 // where we are: a small head that hops one room down
 const h=S(t,.112,.146),[ax,ay]=spot(OLD),[bx,by]=spot(NEW);if(t>.09&&t<.185){const x=snap(lerp(ax,bx,h)),y=snap(lerp(ay,by,h)-22*sin(PI*h));c.globalAlpha=S(t,.09,.10)*(1-S(t,.165,.185));c.fillStyle=day?'#e0567c':'#fff2d8';for(const [p,q,w,g] of [[-10,-15,5,15],[5,-15,5,10],[10,-15,5,5],[-15,0,30,20]])c.fillRect(x+p,y+q,w,g);c.fillStyle=day?'#fff':'#1b1c4a';c.fillRect(x-10,y+5,5,5);c.fillRect(x+5,y+5,5,5)}
 c.globalAlpha=1;return [ox+(NEW[0]-OLD[0])*s,oy+(NEW[1]-OLD[1])*s,s]
}
// ---------------------------------------------------------------- the picture
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 const K=read(img),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,e=first?0:mod(w,P),away=S(L,0,.10),calm=1-away
 acc=K.acc;acc.fill(0);lights.length=0;c.setTransform(u,0,0,u,0,0)
 // ---- which flames burn, and how far their light has run through the burrows
 const run=[],power=[],size=[];let sum=0
 for(let j=0;j<4;j++){
  const a=IN[j]+FLY,up=S(t,a,a+.105)*1.25,dn=S(L,OUT[j]-.02,OUT[j]+.055),gone=S(L,OUT[j]+.02,OUT[j]+.05)
  run[j]=up*(1-dn);rings[j]=out(clamp(run[j]/1.25))*128;size[j]=back(ramp(t,a-.004,a+.03),1.4)*(t>a-.004?1:0)*(1-gone);let q=e-NOTE[j],hit=first||q<0?0:exp(-q/.16)*S(q,0,.02)*calm
  power[j]=(1+.05*sin(now*17+j*2.1)+.04*sin(now*29+j)+.42*hit)*min(1,run[j]*1.4);lev[j]=power[j]*(day?.55:1.05);sum+=min(1,run[j])/4
 }
 const A=sum;amb=day?[1.02,1.05,1.20]:[.42*A,.47*A,.72*A]
 // ---- the small rabbit: falls in with its lantern, later jumps down with all four flames
 const land=.352,drop=ramp(t,.266,land),jump=ramp(L,.44,.76),fall=first?drop*drop:1
 let hx=HERO[0],hy=lerp(-34,HERO[1],fall),press=0,look=-1,hop=0
 if(t>=land&&t<land+.03)press=t<land+.017?2:1
 if(!first&&L<=.02){look=e>1.43&&e<2.06?2:e>1.22&&e<1.43?0:e>.98&&e<1.22?0:-1;if(e>1.24&&e<1.34)hop=round(3*sin(PI*(e-1.24)/.10));press=mod(w,.44)>.24&&e<.95?1:0}
 if(first&&t>land+.03)look=t<.60?0:-1
 if(L>.02)look=L>.42?0:-1
 if(jump>0){hx=round(lerp(HERO[0],74,jump));hy=round(lerp(HERO[1],116,jump*jump)-20*sin(PI*min(1,jump))*(1-jump*.3));if(jump>=1){hy=116;press=L<.785?2:L<.81?1:0}}
 hx=round(hx);hy=round(hy)-hop
 // ---- its lantern: in its hand while it travels, beside it on the ledge while it plays
 const held=first?1-S(t,.60,.64):S(L,0,.05),lx=round(lerp(BED[0],hx+12,held)),ly=round(lerp(BED[1],hy+7,held)),glass=(first?S(t,.262,.280):1),got=OUT.reduce((s,o)=>s+S(L,o+HOME-.01,o+HOME+.02),0)/4,left=first?1-IN.reduce((s,o)=>s+S(t,o,o+.02),0)/4:got
 const near=1-S(L,.74,.95),bright=glass*(first?lerp(.55,1,left):lerp(.55,1,got));lamp(lx+2,ly+4,11,first?lerp(38,54,left):lerp(38,lerp(12,50,near),S(L,0,.2)),WARM,bright*(day?.75:1.35)*S(near,0,.35))
 // ---- flames on their way
 const fly=(j,k,back_)=>{const [fx,fy]=FIRE[j],q=back_?1-k:k,x=lerp(lx+2,fx,q),y=lerp(ly+4,fy-4,q)-26*sin(PI*q);return [x,y]},flying=[]
 for(let j=0;j<4;j++){const k=first?ramp(t,IN[j],IN[j]+FLY):ramp(L,OUT[j],OUT[j]+HOME);if(k>0&&k<1){const s=first?k*(.4+.6*k):k*k*(3-2*k),[x,y]=fly(j,s,!first),[x1,y1]=fly(j,max(0,s-.07),!first),[x2,y2]=fly(j,max(0,s-.14),!first);flying.push([x,y,x1,y1,x2,y2,j]);lamp(x,y,9,34,COL[j],day?.8:1.35)}}
 // ---- two fireflies go round the stone head: in front they light it, behind it they are hidden
 const bugs=[0,1].map(i=>{const a=now*(i?1.9:-1.5)+i*2.4+.4,x=84+(i?44:50)*cos(a),y=(i?30:44)+8*sin(a*2+i)+(i?6:-5)*sin(a),z=sin(a),k=S(t,.58,.68)*(1-S(L,.10,.30));return {x,y,z,k}});bugs.forEach(b=>{if(b.z>-.15)lamp(b.x,b.y,8+7*b.z,33,BUG,b.k*S(b.z,-.15,.25)*(day?.5:.85))})
 // ---- the old stone
 const turn=first?0:turned(e)*(1-S(L,0,.12)),head=K.heads[min(K.heads.length-1,round(turn*(K.heads.length-1)))],open=(first?.55*S(t,.165,.22)+.0:.55+1.15*awake(e)*calm)*(1-S(L,.62,.68)),wink=!first&&L===0&&e>2.12&&e<2.17?.25:1,eyes=open*wink
 if(!first&&awake(e)*calm>.02)lamp(head.ex-13,47,5,17,EMBER,awake(e)*calm*(day?.30:.55)),lamp(head.ex+13,47,5,17,EMBER,awake(e)*calm*(day?.30:.55))
 const egg=S(t,.56,.66)*(1-S(L,.16,.34));lamp(head.mx,73,6,18,AMBER,egg*(day?.4:.7)*(1+.06*sin(now*9)))
 // ==== paint
 const shown=t>=.262
 if(shown){stones(K.face)
  // the inside of the burrows
  const q=K.cave,sweep=NOTE.map(n=>{const s=e-n;return first||s<0||s>.5?-9:s/.20*1.15}),fade=NOTE.map(n=>{const s=e-n;return 1.1*(1-S(s,.10,.30))*calm}),front=[0,1,2,3].map(j=>{const a=IN[j]+FLY;return t>a&&t<a+.13?S(t,a,a+.105)*1.25:-9})
  for(let i=0;i<q.length;i+=8){
   const j=q[i+3],d=q[i+4],v=clamp((run[j]-d)/.17),dim=amb[2]*.30;let p=v*v*(3-2*v)*(.78+.30*(1-d))*power[j];if(sweep[j]>-1)p+=fade[j]*exp(-sq((d-sweep[j])/.13));if(front[j]>-1)p+=1.0*exp(-sq((d-front[j]+.08)/.10))
   const C=COL[j],hot=max(0,p-1.02)*.55,r=q[i+5]*(C[0]*p+dim*.6+hot),g=q[i+6]*(C[1]*p+dim*.7+hot),b=q[i+7]*(C[2]*p+dim+hot),A=cover(max(p,dim*2)),o=q[i]*4;acc[o]=r*A;acc[o+1]=g*A;acc[o+2]=b*A;acc[o+3]=A
  }
  // and their edges
  const m=K.rim;for(let i=0;i<m.length;i+=4){const j=m[i+1],v=clamp((run[j]-m[i+2])/.17),k=v*v*(3-2*v)*power[j]*m[i+3]*(day?.42:.62),o=m[i]*4,C=COL[j];if(k>.01){const A=max(acc[o+3],min(1,k*3));acc[o]+=C[0]*k;acc[o+1]+=C[1]*k;acc[o+2]+=C[2]*k;acc[o+3]=A}}
  // STUDIO
  const z=K.tile;for(let i=0;i<z.length;i+=5){const j=z[i+1],on=S(t,.52+j*.018,.57+j*.018)*(1-S(L,.05+(5-j)*.03,.12+(5-j)*.03)),q=e-(.98+j*.045),k=on*((day?.86:.84)+(first||q<0?0:.5*exp(-q/.14)*S(q,0,.02)*calm)),o=z[i]*4,l=here(80,130),x=.55*k,A=cover(max(k,l[0]*.6,l[1]*.6,l[2]*.6));acc[o]=z[i+2]*(k+l[0]*.25)*A;acc[o+1]=z[i+3]*(k+l[1]*.25)*A;acc[o+2]=z[i+4]*(k+l[2]*.25)*A;acc[o+3]=A}
  // behind the head
  bugs.forEach(b=>{if(b.z<=0&&b.k>.02)dot(round(b.x),round(b.y),BUG[0]*b.k,BUG[1]*b.k,BUG[2]*b.k,b.k)})
  stones(head.q)
  if(day&&sum<.999)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(acc[o+3]<=0)continue;const v=reach(x,y);acc[o]*=v;acc[o+1]*=v;acc[o+2]*=v;acc[o+3]*=v}
 }
 // the eyes are seen before anything else, already on the map
 if(eyes>.01){const q=head.eye;for(let i=0;i<q.length;i+=3){const o=q[i]*4,m=hypot(q[i+1]-head.ex-(q[i+1]>head.ex?12:-12),q[i+2]-46),k=eyes*(1.28-.095*m+.06*sin(now*9+m*.9)),A=min(1,k*1.6);acc[o]=acc[o]*(1-A)+min(1.05,k*1.12);acc[o+1]=acc[o+1]*(1-A)+min(1,k*(.40+.30*min(1.2,k)));acc[o+2]=acc[o+2]*(1-A)+min(.9,.16*k+max(0,k-1.05)*.9);acc[o+3]=max(acc[o+3],A)}halo(head.ex-12,46,12,AMBER,max(0,eyes-.5)*(day?.12:.22));halo(head.ex+12,46,12,AMBER,max(0,eyes-.5)*(day?.12:.22))}
 if(shown){
  const at=(list,x,y)=>{const l=here(x+4,y+4),A=day?reach(x+4,y+4):cover(max(l[0],l[1],l[2]));if(day)put(list.edge,x,y,[1,1,1],A*.85);put(list,x,y,l,A)}
  // an egg in the mouth of the stone, a telephone, candles, mushrooms
  {const x=round(head.mx-3),l=here(80,72),k=egg*(.80+.10*sin(now*7));put(EGG,x,71,[l[0]*.25+.98*k,l[1]*.25+.95*k,l[2]*.25+.88*k],day?reach(80,74):cover(max(k,l[0]*.7,l[1]*.7,l[2]*.7)))}
  at(PHONE,121,66);at(SHROOM,40,73);at(CANDLE,137,69)
  const cand=S(t,.60,.64)*(1-S(L,.16,.20));for(const [x,i] of [[138,0]]){const k=cand,q=floor(now*28+i*5)%4,h=q===1?3:4;if(k>.3)for(let j=0;j<h;j++)dot(x+(j===h-1&&q>1?1:0),68-j,1,j<2?.95:.72,j<1?.8:.3,1);halo(x+.5,66,9,WARM,k*(day?.16:.30))}
  const tl=here(41,75);dot(41,73,.6,1,.95,cand);dot(45,76,.6,1,.95,cand);halo(42,74,7,[.2,.9,.8],cand*(day?.12:.22))
  // the flames in their burrows
  for(let j=0;j<4;j++)if(size[j]>.05){const [x,y]=FIRE[j];flame(x,y+3,size[j]*(1+.12*(power[j]-1)),COL[j],now+j*.31);halo(x,y-3,17,COL[j],size[j]*power[j]*(day?.14:.26))}
  // the small rabbit
  const hs=here(hx+5,hy+10),hm=max(hs[0],hs[1],hs[2]),hl=hs.map((v,i)=>min(1.06,max(lerp(v,hm,.42)*(hm>1?1/hm:1),lerp([.42,.42,.52][i],[.98,.90,.78][i],S(L,.4,.8))*glass)*1.05)),ha=glass,rows=press;for(const [i,j,k] of day?[...BODY.edge,...BODY]:BODY){const y=j<7?j+rows:j>=16-0?j:j<9+rows?j+rows:j;if(j>=9&&j<9+rows)continue;dot(hx+i,hy+y,k[0]*hl[0],k[1]*hl[1],k[2]*hl[2],ha)}
  const back2=!first&&L<=.02&&e>1.50&&e<1.98,ink=INK.x,ey=hy+9+rows,blink=!first&&L<.5&&(mod(w,1.27)>1.21)||press===2
  if(!back2){for(const x of [2+look,8+look]){if(blink){for(let i=-1;i<2;i++)dot(hx+x+i,ey+1,...ink,ha)}else{for(let i=-1;i<2;i++){dot(hx+x+i,ey+1+i,...ink,ha);dot(hx+x+i,ey+1-i,...ink,ha)}}}dot(hx+5+look,ey+3,INK.n[0]*hl[0],INK.n[1]*hl[1],INK.n[2]*hl[2],ha)}else{for(let j=9;j<15;j++)for(let i=1;i<10;i++)if((j===9||i===9)&&rows===0)dot(hx+i,hy+j,INK.s[0]*hl[0],INK.s[1]*hl[1],INK.s[2]*hl[2],.45);put(TAIL,hx+3,hy+11,hl,ha)}
  // the flute, while it plays
  const plays=!first&&L<=.02&&(e<1.0||e>2.75);if(plays&&w>.03)for(let i=0;i<9;i++)dot(hx+4-i,hy+13+rows+(i>>2),...(i%3===1?[.5,.34,.18]:INK.y).map((v,q)=>v*max(.7,hl[q])),1)
  // its lantern
  {const l=here(lx,ly).map(v=>max(v,.5));if(day)put(LAMP.edge,lx,ly,[1,1,1],glass*.85);put(LAMP,lx,ly,l,glass);const four=mod(floor(now*20),4),c0=(first&&left>.02)||(!first&&got>.02)?COL[first?min(3,floor((1-left)*4+.01)):four]:WARM;for(let j=3;j<6;j++)for(let i=1;i<4;i++){const k=bright*(i===2?1.15:.85),q=i===2&&j>3?.5:.12;dot(lx+i,ly+j,min(1,c0[0]*k+q),min(1,c0[1]*k+q),min(1,c0[2]*k+q),glass)}halo(lx+2,ly+4,first?22:lerp(20,lerp(13,26,near),S(L,0,.2)),WARM,bright*(day?.16:.30))}
  for(const [x,y,x1,y1,x2,y2,j] of flying){const C=COL[j];for(const [X,Y,r,k] of [[x2,y2,1,.7],[x1,y1,1.6,.9],[x,y,2.6,1]])for(let q=-3;q<=3;q++)for(let p=-3;p<=3;p++)if(p*p+q*q<=r*r)dot(round(X)+p,round(Y)+q,...(r>2&&p*p+q*q<2?[1,1,1]:C.map(v=>min(1,v+.15)*k)),1);halo(x,y,17,C,day?.22:.42)}
  // the song: an arrow for every flame
  if(!first&&calm>.05)NOTE.forEach((n,j)=>{const q=e-n;if(q<0||q>.42)return;const y=round(51-8*out(q/.42)),x=11+((j*7)%13),k=calm*(q<.32?1:floor((.42-q)*40)%2?.0:.8);if(k>.05)put(ARROW[j],x,y,COL[j].map(v=>v*.75+.35),k);halo(x+3,y+3,9,COL[j],k*(day?.14:.3)*exp(-q/.2))})
  // it has heard something
  if(!first&&L<=.02&&e>1.22&&e<1.50)for(let j=0;j<7;j++)if(j!==5){dot(hx+5,hy-9+j,1,.9,.5,1);dot(hx+6,hy-9+j,1,.9,.5,1)}
  // grains fall from under the rock while the head turns
  if(!first)for(let i=0;i<9;i++){const q=e-(.74+i*.055);if(q<0||q>.34||calm<.3)continue;const x=[18,28,37,59,99,122,134,143,80][i],y0=[129,126,130,146,146,131,127,129,141][i],y=y0+190*q*q;if(y<152)dot(x+(i%2),y,.55,.52,.72,1)}
  // one drop of water
  if(!first){const q=mod(w,1.15)-.18;if(q>0&&L<.1){const y=131+4*min(1,q/.3)+(q>.3?260*sq(q-.3):0);if(y<152)for(let j=0;j<(q>.3?3:2);j++)dot(37,y-j,.55,.85,1,1-S(y,146,152))}}
  // the fireflies in front
  bugs.forEach(b=>{if(b.z>0&&b.k>.02){dot(round(b.x),round(b.y),1*b.k,1*b.k,.75*b.k,b.k)}if(b.k>.02)halo(b.x+.5,b.y+.5,7+2*b.z,BUG,b.k*(day?.18:.34)*(b.z>0?1:.55))})
 }
 // it comes out of the dark at the top, not out of an edge
 if(shown&&t<.37)for(let i=0;i<13*N*4;i++)acc[i]*=S(i/(N*4),1,12)
 // ==== to the picture
 const p=K.pix.data;for(let i=0;i<N*N*4;i+=4){const r=acc[i],g=acc[i+1],b=acc[i+2],m=max(r,g,b),a=min(1,max(acc[i+3],m));if(a<=.004){p[i+3]=0;continue}const k=255/a;p[i]=r*k;p[i+1]=g*k;p[i+2]=b*k;p[i+3]=a*255}
 K.x.putImageData(K.pix,0,0);c.imageSmoothingEnabled=false
 if(t<.275){const [x,y,s]=atlas(c,t,day);if(t>.155)c.drawImage(K.cv,x-s/2,y-s/2,s,s)}else c.drawImage(K.cv,0,0,800,800)
 c.imageSmoothingEnabled=true
}
export const shader=`
vec4 wellLayer(sampler2D tex,vec2 uv,float t){vec4 c=texture(tex,uv);
 if(t>.268){float h=float(textureSize(tex,0).x)/800.;vec3 g=(textureLod(tex,uv,log2(13.*h)).rgb*.55+textureLod(tex,uv,log2(34.*h)).rgb*.75);g=max(g-.12,0.);g=g*g*(light?.22:.62);c.rgb+=g*(1.-c.rgb*.8)*(light?c.a:1.);c.a=max(c.a,max(c.r,max(c.g,c.b)));c=min(c,1.);}
 vec2 e=min(uv,1.-uv);float b=min(e.x,e.y);return c*mix(smoothstep(.004,.085,b),1.,step(.268,t));}
vec4 wellCut(vec2 uv,float t,vec2 p,float k){
 vec4 c=wellLayer(liveMap,uv,t);
 float a=smoothstep(0.,.105,t),b=smoothstep(.160,.275,t),s;vec2 o;
 if(t<.13){s=800.*pow(65./800.,a);o=mix(vec2(400.),vec2(367.5,432.5),a);}else{s=65.*pow(800./65.,b);o=mix(vec2(367.5,497.5),vec2(400.),b)-vec2(0.,s);}
 vec2 q=uv*800.;float g=a<.012?0.:a<.05?2.5:5.;if(g>0.)q=(floor(q/g)+.5)*g;
 vec2 v=(q-o)/s+.5;float n=float(textureSize(prevMap,0).x);
 if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){vec4 d=textureLod(prevMap,v,g>0.?max(0.,log2(g*n/s*.8)):0.);d*=1.-smoothstep(.215,.262,t);c=d+c*(1.-d.a);}
 return c;
}`
