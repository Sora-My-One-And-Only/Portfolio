export const notes={
 idea:'混凝土大楼自己挪动，从中间裂开一道红光，裂开的两半正好是一只兔子：耳朵是两座立柱，右耳被扯断，悬在半空。SORA 从大楼深处被一节一节推到最前面，硬生生停住。',
 research:'标题：官方标志是极粗的几何大写，字母互相焊住，只留发丝宽的缝，副标题细而疏；这里只取比例，S O R A 是自己画的。预告片：红色长廊是单点透视，只有朝向光源的墙面发红，尽头是一道断开的白光；纯白空间里悬着倒置的黑色金字塔，用来当鼻子。材质：环境美术把带模板纹的清水混凝土当作所有混凝土的基础，所以只画模板缝和拉杆孔。机制：净化控制点时，突出的混凝土块会退回墙里。',
 sources:['https://store.steampowered.com/app/870780/','https://artofthetitle.com/title/control-1','https://gamedeveloper.com/art/the-real-buildings-that-inspired-i-control-i-s-oldest-house','https://adobe.com/products/substance3d/magazine/control-how-one-senior-environment-artist-created-entire-brutalist-material-library','https://outpost77.substack.com/p/odyssey-arcade-10-the-fantastic-brutalism','https://vice.com/en/article/control-the-board-pyramid/']
}
export const overlap=.36
export const legibleAt=.54

const {min,max,abs,PI,sin,cos,exp,pow}=Math
const sat=v=>max(0,min(1,v)),lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k))
const hex=(v,a=1)=>'#'+v.map(n=>max(0,min(255,Math.round(n))).toString(16).padStart(2,'0')).join('')+(a<1?max(0,Math.round(a*255)).toString(16).padStart(2,'0'):'')

// hydraulic stroke: gathers speed, stops dead, and the mass shudders once
const push=(t,a,b)=>{const x=sat((t-a)/(b-a)),v=x<.3?x*x/.51:(x-.15)/.85;return t>b?v-exp((b-t)*75)*sin((t-b)*190)*.02:v}
const two=(t,a,b,m=.5)=>push(t,a,a+(b-a)*.42)*m+push(t,a+(b-a)*.56,b)*(1-m)
const drift=x=>1-pow(1-sat(x),3)

// ---- the building: one vanishing point, everything stands parallel to the picture ----
const VX=400,VY=262,EYE=900
const X=(x,s)=>VX+(x-VX)*s,Y=(y,s)=>VY+(y-VY)*s,out=h=>1+h/EYE
const TOP=[214,217,220],MID=[132,138,146],LOW=[46,51,60]
const tone=(y,k=1)=>(y<300?mix(TOP,MID,sat((y-8)/292)):mix(MID,LOW,sat((y-300)/190))).map(v=>v*k)
const turn=x=>1.05-.3*pow(abs(x-VX)/224,2.2)   // the mass falls into shade towards its sides
// red light, by distance from its source
const FALL=[[0,[255,250,246]],[28,[255,222,212]],[64,[255,118,106]],[112,[250,42,56]],[185,[206,10,34]],[280,[134,4,24]],[400,[58,2,14]]]
const red=d=>{for(let i=1;i<FALL.length;i++)if(d<FALL[i][0])return mix(FALL[i-1][1],FALL[i][1],(d-FALL[i-1][0])/(FALL[i][0]-FALL[i-1][0]));return FALL[6][1]}
const glow=(c,base,k)=>{const g=c.createRadialGradient(VX,VY,0,VX,VY,400);for(let i=0;i<=12;i++)g.addColorStop(i/12,hex(mix(base,red(i/12*400),k)));return g}
const quad=(c,a,b,d,e,f)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath();c.fillStyle=f;c.fill()}

// slabs, outermost first: x0,x1,top,bottom,how far it stands out,planks
const FACE=[
 [[176,196,362,408,4,2],[196,226,320,440,15,3],[226,250,298,456,9,2],[250,276,286,464,20,2],[276,300,281,470,14,2],[300,328,278,474,22,2,[304]],[328,352,278,476,16,2]],
 [[604,624,354,410,5,2],[574,604,314,444,18,3],[550,574,294,456,11,2],[524,550,281,463,22,2],[500,524,278,469,12,2],[472,500,278,474,20,2,[304]],[448,472,278,476,14,2]]]
const EAR=[
 [[272,296,72,296,-2,2],[296,326,38,296,12,2,[70,146,222]],[326,352,58,296,4,2]],
 [[504,528,62,296,-3,2],[474,504,30,296,11,2,[64,140,216]],[448,474,50,296,3,2]]]
const CRACK=[[440,256],[465,240],[472,252],[494,214],[507,226],[536,206]]
const BACK=[[440,266],[459,254],[476,261],[489,230],[504,239],[536,219]]

function slab(c,q,all){
 const [x0,x1,y0,y1,h,n,,own=x0]=q,s=out(h),a=X(x0,s),b=X(x1,s),t=Y(y0,s),u=Y(y1,s),left=x1<=VX
 // the side that looks at the light
 const e=left?x1:x0,k=.86,g=c.createLinearGradient(0,t,0,u)
 for(let i=0;i<=6;i++){const y=lerp(y0,y1,i/6);g.addColorStop(i/6,hex(red(48+abs(y-VY)*.72)))}
 quad(c,[X(e,s),t],[X(e,s),u],[X(e,k),Y(y1,k)],[X(e,k),Y(y0,k)],g)
 const f=c.createLinearGradient(0,t,0,u);for(let i=0;i<=5;i++)f.addColorStop(i/5,hex(tone(lerp(y0,y1,i/5),turn((x0+x1)/2))))
 c.fillStyle=f;c.fillRect(a,t,b-a,u-t)
 // board marks: planks that were nailed end to end, each a little different, one clean joint between them.
 // They belong to the slab (`own`: where it stood at first), not to where it stands now: the house breathes.
 for(let i=0;i<n;i++){
  const p=lerp(a,b,i/n),w=(b-a)/n,r=v=>{const z=sin(own*12.9+i*78.2+v*37.7)*4375.5;return z-Math.floor(z)};let y=y0
  for(let j=0;y<y1;j++){const e=min(y1,y+74+r(j)*96),v=r(j+9)-.5,Y0=Y(y,s),Y1=Y(e,s);c.fillStyle=v>0?hex([255,255,255],v*.11):hex([4,6,12],-v*.17);c.fillRect(p,Y0,w,Y1-Y0);if(e<y1){c.fillStyle=hex([8,11,17],.2);c.fillRect(p,Y1-.7,w,1.4)}y=e}
  if(i){c.fillStyle=hex([8,11,17],.24);c.fillRect(p-.7,t,1.4,u-t)}
 }
 // holes left by the ties of the formwork
 for(const y of q[6]||[]){const x=(a+b)/2,v=Y(y,s);c.beginPath();c.arc(x+.7,v+.9,3.1,0,2*PI);c.fillStyle=hex([255,255,255],.42);c.fill();c.beginPath();c.arc(x,v,3,0,2*PI);c.fillStyle='#14181f';c.fill()}
 // shadows of the slabs that stand further out, light from the upper left
 c.save();c.beginPath();c.rect(a,t,b-a,u-t);c.clip();c.beginPath()
 for(const o of all)if(o[4]>h){const d=(o[4]-h)*1.05,A=X(o[0],s),B=X(o[1],s),T=Y(o[2],s),U=Y(o[3],s)
  if(A>b||B+d<a)continue
  c.moveTo(A,T);c.lineTo(B,T);c.lineTo(B+d,T+d);c.lineTo(B+d,U+d);c.lineTo(A+d,U+d);c.lineTo(A,U);c.closePath()}
 c.fillStyle=hex([6,8,14],.66);c.fill('nonzero');c.restore()
 // upper edge catches the light
 c.fillStyle=hex([255,255,255],.55);c.fillRect(a,t,b-a,1.7)
}
// the hall behind the gap: side, top, bottom, how far the block reaches in
const HALL=[[-1,60,172,8],[-1,172,262,20],[-1,262,350,9],[-1,350,474,17],[1,232,322,19],[1,322,474,10]]
const BAR=[[-2,158,7,54],[6,206,12,44],[-6,244,15,46],[4,284,10,58]]
const NEAR=.9,FAR=.5
function hall(c,gap,t){
 c.save();c.beginPath();c.moveTo(398-gap,60);c.lineTo(452+gap,60);c.lineTo(452+gap,226);c.lineTo(406+gap,250);c.lineTo(406+gap,474);c.lineTo(398-gap,474);c.clip()
 c.fillStyle=glow(c,[0,0,0],1);c.fillRect(340,0,180,478)
 const g=c.createLinearGradient(0,Y(476,FAR),0,476);g.addColorStop(0,'#ff7a6c');g.addColorStop(.3,'#e81a32');g.addColorStop(1,'#6a0418')
 quad(c,[340,476],[460,476],[X(460,FAR),Y(476,FAR)],[X(340,FAR),Y(476,FAR)],g)
 for(const [m,t,u,p] of HALL){
  const e=VX+m*(48-p),o=VX+m*70
  quad(c,[X(e,NEAR),Y(t,NEAR)],[X(e,NEAR),Y(u,NEAR)],[X(e,FAR),Y(u,FAR)],[X(e,FAR),Y(t,FAR)],glow(c,[236,20,40],.45))
  if(u<=VY)quad(c,[X(e,NEAR),Y(u,NEAR)],[X(o,NEAR),Y(u,NEAR)],[X(o,FAR),Y(u,FAR)],[X(e,FAR),Y(u,FAR)],'#b30a24')
  if(t>=VY)quad(c,[X(e,NEAR),Y(t,NEAR)],[X(o,NEAR),Y(t,NEAR)],[X(o,FAR),Y(t,FAR)],[X(e,FAR),Y(t,FAR)],'#ff4a50')
 }
 for(const [m,t,u,p] of HALL){const e=VX+m*(48-p),o=VX+m*70;quad(c,[X(e,NEAR),Y(t,NEAR)],[X(o,NEAR),Y(t,NEAR)],[X(o,NEAR),Y(u,NEAR)],[X(e,NEAR),Y(u,NEAR)],glow(c,[20,8,17],.1))}
 c.restore()
 // the light thins out towards the top (nothing else is on the canvas yet)
 c.save();c.globalCompositeOperation='destination-in';const f=c.createLinearGradient(0,96,0,232);f.addColorStop(0,'#00000000');f.addColorStop(1,'#000000');c.fillStyle=f;c.fillRect(-50,-60,900,960)
 c.globalCompositeOperation='destination-out';const o=c.createLinearGradient(424,0,486,0);o.addColorStop(0,'#00000000');o.addColorStop(1,'#000000');c.fillStyle=o;c.fillRect(424,0,120,262);c.restore()
 // the light itself is a broken bar; one after the other its pieces are pushed aside and back. They slide: a jump looks like flicker
 const hop=(a,b)=>push(t,a,a+.055)-push(t,b,b+.055),J=[5*hop(.78,1.66),-6*hop(1.04,1.94),-5*hop(1.4,2.3),-6*hop(1.72,2.56)],k=sat(gap/30)
 c.fillStyle='#fff8f4';BAR.forEach(([x,y,w,h],i)=>c.fillRect(VX+x+J[i]-w*k/2,y,w*k,h))
}
function ear(c,part,S){ // the right ear below or above the crack
 c.save();c.beginPath();c.moveTo(400,part?0:500);c.lineTo(400,220);CRACK.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(660,150);c.lineTo(660,part?0:500);c.closePath();c.clip()
 for(const q of S)slab(c,q,S)
 c.restore()
}
// loose pieces: outline, then the facets that look at the light and downwards
const LUMP=[[[-1,-.5],[-.1,-.95],[1,-.55],[.75,.35],[.1,.95],[-.7,.6]],[0,5,4],[-.25,.05],[4,3]]
const SHARD=[[[-1,-.25],[.3,-.8],[1.1,-.35],[.2,.75]],[0,3],[-.1,-.02],[3,2]]
const SLAB=[[[-1.1,-.7],[.8,-1],[1.05,-.2],[-.1,.35],[-.55,.95]],[0,4],[-.45,-.1],[4,3]]
function chunk(c,x,y,r,a,K=LUMP,f=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
 const [O,L,m,D]=K,P=(I,col)=>{c.beginPath();I.forEach(p=>c.lineTo(p[0],p[1]));c.closePath();c.fillStyle=col;c.fill()}
 P(O,hex(tone(y,f)));P([...L.map(i=>O[i]),m],'#b40e29');P([...D.map(i=>O[i]),m],hex(tone(y,.36)))
 c.restore()
}
function eye(c,x,y,r,hole,one,two){ // a plug of concrete sinks into the wall, then two beams close the hole
 if(hole<=0)return
 const wall=x<VX?[59,64,72]:[154,160,167],k=r*.53
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=hex(wall);c.fill()
 c.save();c.clip();c.beginPath();const s=1-.045*hole;c.arc(X(x,s),Y(y,1-(1-s)/3),r,0,2*PI);c.fillStyle=hex(mix(tone(y),[7,9,13],sat(hole*1.15)));c.fill();c.restore()
 c.strokeStyle='#ffffff';c.lineWidth=17
 for(const [m,v] of [[1,one],[-1,two]])if(v>0){c.beginPath();c.moveTo(x-k*m,y-k);c.lineTo(x-k*m+2*k*m*v,y-k+2*k*v);c.stroke()}
}

// ---- lettering, cap height 1000 ----
const word=(()=>{
 const W=238,rx=252,cx=371,t=-25+W/2,b=1025-W/2,ty=t+205,by=b-205,k=.5523,l=cx-rx,r=cx+rx
 const S=`M${r} 340V${ty}C${r} ${ty-205*k} ${cx+rx*k} ${t} ${cx} ${t}C${cx-rx*k} ${t} ${l} ${ty-205*k} ${l} ${ty}C${l} ${ty+135} ${cx-rx*.56} 454 ${cx} 500C${cx+rx*.56} 546 ${r} ${by-135} ${r} ${by}C${r} ${by+205*k} ${cx+rx*k} ${b} ${cx} ${b}C${cx-rx*k} ${b} ${l} ${by+205*k} ${l} ${by}V660`
 const o=r+W/2-58+525,R=o+525-30,A=R+645
 const yc=(A-35-R+335-533+677*.743)/(.743+.335),xc=533+(yc-677)*.743
 return {S,W,o,R:`M${R} 0H${R+415}A338.5 338.5 0 0 1 ${R+533} 654L${R+xc} ${yc}L${A-35} 1000H${R+484}L${R+240} 652V1000H${R}ZM${R+240} 226V500H${R+372}A137 137 0 0 0 ${R+372} 226Z`,
  A:`M${A} 1000L${A+335} 0H${A+645}L${A+980} 1000H${A+694}L${A+632} 804H${A+348}L${A+286} 1000ZM${A+412} 588H${A+568}L${A+490} 300Z`,end:A+980}
})()
const glyph={S:new Path2D(word.S),R:new Path2D(word.R),A:new Path2D(word.A)}
const LETTER=[
 (c,col)=>{c.strokeStyle=col;c.lineWidth=word.W;c.stroke(glyph.S)},
 (c,col)=>{c.strokeStyle=col;c.lineWidth=252;c.beginPath();c.arc(word.o,500,399,0,2*PI);c.stroke()},
 (c,col)=>{c.fillStyle=col;c.fill(glyph.R,'evenodd')},
 (c,col)=>{c.fillStyle=col;c.fill(glyph.A,'evenodd')}]
const WX=154.5,WY=552,WH=146,PY=40+.92*VY   // the word, and the vanishing point on the canvas
function letter(c,i,front,back,col){ // a block pushed out of the depth: its body is lit red from behind
 const put=(s,k)=>{c.save();c.translate(VX,PY);c.scale(s,s);c.translate(WX-VX,WY-PY);c.scale(WH/1000,WH/1000);LETTER[i](c,k);c.restore()}
 const n=min(30,Math.ceil((front-back)*190))
 for(let j=0;j<n;j++)put(lerp(back,front,j/n),hex(mix([236,30,48],[86,4,20],j/n)))
 put(front,col)
}
const small=(()=>{
 const w=7.75,T=60,out=[];let x=0
 {const cx=31,rx=23.5,t=w-2.5,b=102.5-w,ry=(b-t)/4,k=.5523,l=cx-rx,r=cx+rx
 out.push(`M${r} 32V${t+ry}C${r} ${t+ry*(1-k)} ${cx+rx*k} ${t} ${cx} ${t}C${cx-rx*k} ${t} ${l} ${t+ry*(1-k)} ${l} ${t+ry}C${l} ${t+ry*1.7} ${cx-rx*.5} 45 ${cx} 50C${cx+rx*.5} 55 ${r} ${b-ry*1.7} ${r} ${b-ry}C${r} ${b-ry*(1-k)} ${cx+rx*k} ${b} ${cx} ${b}C${cx-rx*k} ${b} ${l} ${b-ry*(1-k)} ${l} ${b-ry}V68`);x=62+T}
 out.push(`M${x} ${w}H${x+56}M${x+28} ${w}V100`);x+=59+T
 out.push(`M${x+w} 0V69A27.25 27.25 0 0 0 ${x+70-w} 69V0`);x+=73+T
 out.push(`M${x+w} ${w}V${100-w}H${x+36}A${50-w} ${50-w} 0 0 0 ${x+36} ${w}Z`);x+=86+T
 out.push(`M${x+w} 0V100`);x+=15.5+T
 out.push(`M${x+w-2.5} 50A44.75 44.75 0 1 0 ${x+105-w-2.5} 50A44.75 44.75 0 1 0 ${x+w-2.5} 50Z`);x+=100
 return {paths:out.map(p=>new Path2D(p)),width:x}
})()
function studio(c,x,y,h,col){c.save();c.translate(x-small.width*h/200,y);c.scale(h/100,h/100);c.strokeStyle=col;c.lineCap='butt';c.lineJoin='miter';c.lineWidth=15.5;for(const p of small.paths)c.stroke(p);c.restore()}

const CHUNKS=[[572,216,17,.35,LUMP,498,232],[604,150,12,-.4,SHARD,520,212],[612,232,9,.5,SLAB,522,224],[548,258,7,1.1,SHARD,506,240],[580,172,5,.2,LUMP,512,214]]
// At rest the house keeps rearranging itself: planks change place in hydraulic strokes, the front swells and sinks, the crack breathes,
// the broken ear sinks back and is lifted again, the beams in the eyes are drawn back and driven in.
// Leaving, the two halves close half way and open once more.
export const rest=.7
const ROUND=2.1
export function paint(tools,t,now=t){
 const T=now<rest?t:rest+(now-rest)%ROUND,bye=push(t,.79,.825)-push(t,.905,.94)
 const {c}=tools,u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0);c.lineCap='butt';c.lineJoin='miter'
 tools.fill('M0 0Z','#f4f7fb');const day=String(c.fillStyle).toLowerCase()!=='#f4f7fb',ink=day?[11,13,18]:[255,255,255]
 const open=push(t,.335,.362)*.4+push(t,.385,.415)*.6,gap=48*open*(1-.5*bye)-tools.s(t,.6,rest)*2.4*(1+sin((now-.7)*3.2-1.57)),near=48-gap
 const out1=i=>push(t,.27+.008*i,.292+.008*i)
 const rise=(q,r,dx,h=q[4])=>[q[0]+dx,q[1]+dx,lerp(q[3],q[2],r),q[3],h,q[5],q[6]&&q[6].map(y=>y+(q[3]-q[2])*(1-r)),q[0]]
 // resting: one plank of the left ear and one of the right cheek change place, then go back
 const move=(d,a,b)=>d*(push(T,a,a+.023)-push(T,b,b+.023))
 const drop=move(26,.745,.95),step=move(24,.79,1.0),drop2=move(18,2.42,2.62),step2=move(20,1.1,1.3),step3=move(16,2.34,2.7)
 // and the whole front breathes: a slow swell runs from the gap out to the sides
 const swell=(d,m)=>7*tools.s(now,.6,.8)*sin((now-.7)*2.6-d*.85+m*1.3)
 const F=[0,1].map(m=>FACE[m].map((q,i)=>rise(q,push(t,.088+.0135*(6-i)+m*.006,.16+.0135*(6-i)+m*.006),m?-near:near,lerp(3,q[4],out1(6-i))+swell(6-i,m)+(m&&i===2?step:!m&&i===3?step2:!m&&i===1?step3:0))).filter(q=>q[3]-q[2]>1))
 const E=[0,1].map(m=>EAR[m].map((q,i)=>{const a=[.202,.184,.193][i]+m*.012,r=rise(q,two(t,a,a+.125,.46),m?-near:near,lerp(-3,q[4],out1(4+i))+swell(3-i,m));const d=m?0:i===1?drop:i===2?drop2:0;if(d){r[2]+=d;if(r[6])r[6]=r[6].map(y=>y+d)}return r}).filter(q=>q[3]-q[2]>1))
 const sag=.62*(push(T,1.5,1.56)-drift((T-1.78)/.34)),lift=.15*push(t,.53,.548)+.85*drift((now-.556)/.15)*(1-sag),float=tools.s(now,.6,.74)
 // the word comes first: it is thrust out from under the building
 const S=[.39,.36,.375,.405].map((a,i)=>{const f=q=>.2+.66*push(q,a,a+.04)+.2*push(q,a+.05,a+.084)-.06*push(q,a+.09,a+.108);return [i,f(t),max(f(t)-.2,f(t-.045)),a]}).filter(l=>t>l[3]).sort((a,b)=>a[1]-b[1])
 c.save();c.translate(32,40);c.scale(.92,.92)
 if(gap>.5){hall(c,gap,T)}
 c.restore()
 for(const [i,f,b] of S)letter(c,i,f,b,hex(mix([92,6,22],ink,sat((f-.52)/.3))))
 c.save();c.translate(32,40);c.scale(.92,.92)
 for(const q of E[0])slab(c,q,E[0])
 if(lift<=0)for(const q of E[1])slab(c,q,E[1]);else ear(c,0,E[1])
 // sill of the hall
 if(gap>1)for(const q of [[352,378,450,478,8,2],[422,448,450,478,6,2],[378,422,455,480,16,3]])slab(c,q,[])
 for(const m of [0,1])for(const q of F[m])slab(c,q,F[m])
 // the piece that hangs in the air
 if(lift>0){
  const bob=float*sin((now-.62)*5.4)*(1-sag)
  c.save();c.translate(lerp(488,516,lift)+bob*1.2,lerp(134,112,lift)+bob*4.5);c.rotate(.085*lift+bob*.016);c.translate(-488,-134)
  const q=(i,f)=>{const k=p=>max(446,min(529,p[0]));quad(c,[k(CRACK[i]),CRACK[i][1]],[k(CRACK[i+1]),CRACK[i+1][1]],[k(BACK[i+1])-5,BACK[i+1][1]],[k(BACK[i])-5,BACK[i][1]],f)}
  for(let i=0;i<5;i++)q(i,['#c4112b','#6f0a1b','#d9203a','#7d0b1e','#a80e26'][i])
  ear(c,1,E[1]);c.restore()
  CHUNKS.forEach(([x,y,r,a,K,x0,y0],i)=>{const e=drift((now-.545-.006*i)/.17)*(1-.5*sag),w=float*sin((now-.6)*(4+i*.8)+i*1.9);if(e>0)chunk(c,lerp(x0,x,e)+w*2.4,lerp(y0,y,e)+w*4,r*min(1,.4+e),a+(e-1)*2.6+(now-.7)*(i%2?-.8:.6),K)})
 }
 const hole=push(t,.352,.398),one=push(t,.4,.422),tw=push(t,.418,.44),wink=d=>1-push(T,2.06+d,2.085+d)+push(T,2.17+d,2.2+d)
 eye(c,262+near,374,46,hole,one,tw*wink(0));eye(c,538-near,374,46,push(t,.362,.408),push(t,.41,.432),push(t,.428,.45)*wink(.03))
 // the nose: a black pyramid comes down through the light and stands on its tip
 {const f=push(t,.418,.462);if(f>0){c.save();c.beginPath();c.rect(400-gap,20,2*gap,460);c.clip();c.translate(0,-300*(1-f));c.fillStyle='#07080c';c.beginPath();c.moveTo(367,396);c.lineTo(433,396);c.lineTo(400,444);c.fill();c.restore()}}
 // bow: two pyramids drive in from the sides and lock on a cube
 for(const m of [-1,1]){const f=push(t,.452+(m+1)*.006,.486+(m+1)*.006);if(f<=0)continue;const d=m*150*(1-f),x=400+m*102+d,n=400+m*9+d,y=513
  c.save();c.globalAlpha=sat(f*8)
  quad(c,[n,y],[x,y-26],[x,y+5],[n,y],day?(m<0?'#3a3f47':'#2b2f36'):m<0?'#eceef0':'#cfd2d6');quad(c,[n,y],[x,y+5],[x,y+26],[n,y],day?(m<0?'#1d2026':'#14171b'):m<0?'#868c94':'#646a73');c.restore()}
 {const f=push(t,.47,.5);if(f>0){c.fillStyle=hex(ink);const r=11.5*f;c.fillRect(400-r,513-r,2*r,2*r)}}
 c.restore()
 {const f=tools.s(t,.462,.53);if(f>0)studio(c,400,717,30,hex(mix(day?[150,155,165]:[40,44,52],ink,f),sat(f*2.5)))}
}
// Without WebGL: the old logo is cut into upright blocks that jolt out of the wall and are then pulled into the vanishing point.
export function enter2d(c,old,live,k){
 const d=old.width/800,tile=[]
 c.scale(c.canvas.width/800,c.canvas.width/800);c.drawImage(live,0,0,800,800)
 for(let i=0;i<16;i++)for(let y=0,j=0;y<800;j++){
  const r=abs(sin(i*12.9+j*78.2)*4375.5)%1,h=min(800-y,[75,125,100,50][Math.floor(r*4)]),far=Math.hypot(i*50+25-VX,(y+h/2-281)*.86)
  const a=.04+.034*Math.floor(far/62)+.02*r,b=.29+.062*Math.floor(far/62)+.05*r,go=push(k,b,b+.25)
  tile.push([lerp(1+(r<.62?.06+.16*r:-.12)*push(k,a,a+.075),.3,go),i*50,y,h,go]);y+=h
 }
 tile.sort((a,b)=>a[0]-b[0])
 for(const [s,x,y,h,go] of tile)if(go<1)for(const [z,a] of s===1?[[1,1]]:[[s*.95,.3],[s*.975,.5],[s,1]]){
  c.globalAlpha=a*(1-go);c.drawImage(old,x*d,y*d,50*d,h*d,VX+(x-VX)*z,281+(y-281)*z,50*z+.4,h*z+.4)
 }
}
export const shader=`
const vec2 controlV=vec2(400.01,281.01);
vec3 controlRed(float d){
 vec3 c=mix(vec3(1.,.98,.965),vec3(1.,.87,.83),sat(d/28.));
 c=mix(c,vec3(1.,.46,.415),sat((d-28.)/36.));c=mix(c,vec3(.98,.165,.22),sat((d-64.)/48.));
 c=mix(c,vec3(.81,.04,.133),sat((d-112.)/73.));c=mix(c,vec3(.525,.016,.094),sat((d-185.)/95.));
 return mix(c,vec3(.21,.008,.052),sat((d-280.)/130.));
}
float controlPush(float t,float a,float b){float x=sat((t-a)/(b-a));return x<.3?x*x/.51:(x-.15)/.85;}
// upright blocks of unequal height, 50 wide (800 grid)
float controlCell(vec2 q,out vec2 lo,out vec2 hi){
 float i=floor(q.x/50.),r=hash(vec2(i,3.7)),y=q.y+25.*floor(r*7.),n=floor(y/200.),f=y-n*200.;
 float a=50.+25.*floor(r*3.999),b=a+50.+25.*step(.5,fract(r*9.7));
 vec2 span=f<a?vec2(0.,a):f<b?vec2(a,b):vec2(b,200.);
 lo=vec2(i*50.,span.x+n*200.-25.*floor(r*7.));hi=vec2(i*50.+50.,lo.y+span.y-span.x);
 return hash(vec2(i*1.7+.3,lo.y*.13+2.1));
}
// depth scale of a block's front: 1 = picture plane, >1 towards the viewer, .3 = gone into the light
float controlStand(vec2 lo,vec2 hi,float id,float k,out float wake){
 vec2 m=(lo+hi)*.5-controlV;float d=length(m*vec2(1.,.86)),r=fract(id*7.31),q=fract(id*31.7);
 float w=.045+.034*floor(d/62.)+.02*r;            // must stay > .03 so that k=0 equals prevMap
 wake=smoothstep(w-.03,w+.01,k);
 float A=id<.62?.06+.16*r:-.05-.09*r;
 float s=1.+A*controlPush(k,w,w+.075)+(q-.5)*.17*controlPush(k,w+.125,w+.19);
 float ring=floor(d/62.),g=.29+.062*min(ring,4.)+.03*max(ring-4.,0.)+.05*q;   // the outermost blocks too are gone before the cut ends
 return mix(s,.3,controlPush(k,g,g+.25));
}
vec4 controlWall(vec2 P,float k,out float depth){
 vec2 d=P-controlV,lo,hi;float m=1.36,air=0.,wake,id,s=0.;vec4 col=vec4(0.),side=vec4(0.);bool wide=true;depth=0.;
 vec2 q=controlV+d/m;
 for(int i=0;i<18;i++){
  id=controlCell(q,lo,hi);
  // Beyond the picture stands nothing: the blurred copy would go on for ever there.
  float there=step(.045,textureLod(prevMap,(lo+hi)/1600.,5.).a+textureLod(prevMap,(lo+hi)/1600.,6.).a*.35);
  vec2 mid=min(lo+hi,1600.-lo-hi);there*=step(0.,min(mid.x,mid.y));
  s=controlStand(lo,hi,id,k,wake);
  vec2 e=vec2(d.x>0.?hi.x:lo.x,d.y>0.?hi.y:lo.y)-controlV,x=d/e;
  float leave=max(x.x,x.y);
  if(there<.5&&s<m&&s>leave){   // a cell that looks empty may still hold the edge of a small letter: that stays to be seen
   vec2 f=controlV+d/s,in2=min(f,800.-f);
   there=step(.02,texture(prevMap,f/800.).a)*step(0.,min(in2.x,in2.y));
  }
  if(there>.5){
   if(s>=m){                                      // side wall, turned to the light: a block has none before it wakes
    side+=vec4(controlRed(length(d)*.86+12.)*(wide?1.:.8),1.)*wake*(1.-side.a);
    if(wake>.5)depth=max(depth,m);
    if(side.a>.98)break;
   }else if(s>leave){                                                                         // front, still carrying its piece of the old logo
    vec2 f=controlV+d/s;vec4 old=texture(prevMap,f/800.);
    float tone=mix(.34,.17,sat(f.y/800.))*(.9+.22*id);
    vec3 body=light?vec3(.80,.82,.845)*(.88+.16*id-.1*f.y/800.):vec3(.93,.97,1.06)*tone;
    vec2 in0=f-lo,in1=hi-f;float rim=min(min(in0.x,in0.y),min(in1.x,in1.y));
    vec2 l2,h2;float w2,n1=controlCell(vec2(lo.x-1.,f.y),l2,h2),s1=controlStand(l2,h2,n1,k,w2);
    float n2=controlCell(vec2(f.x,lo.y-1.),l2,h2),s2=controlStand(l2,h2,n2,k,w2);
    float sh=max(smoothstep(-1.,1.,(s1-s)*150.-in0.x),smoothstep(-1.,1.,(s2-s)*150.-in0.y));
    vec3 c=body*(1.-.55*sh);
    c=mix(c,old.rgb/max(old.a,.001)*(1.-.4*sh),old.a);
    c+=.13*(1.-smoothstep(.6,1.8,in0.y))*(1.-old.a);
    float far=sat((1.-s)/.62);
    c=mix(c*(1.-.35*far),controlRed(length(d)+40.),far*far*.8);
    col=vec4(mix(old.rgb,c,wake),mix(old.a,1.,wake));
    float joint=(1.-smoothstep(.5,1.7,rim))*wake*(1.-old.a*.5);                         // red light in the joints before a block moves
    col.rgb=mix(col.rgb,controlRed(length(d)*.8+30.),joint*.85);
    col*=1.-smoothstep(.55,.9,far);
    depth=max(depth,s);if(col.a>.5||s>.6)break;
   }
   air+=max(0.,min(m,1.)-max(leave,s))*wake;
  }
  wide=x.x>x.y;m=leave*.99995;q=controlV+d/m;
  if(m<.3)break;
 }
 col=side+col*(1.-side.a);
 float haze=(1.-exp(-air*3.6))*(1.-smoothstep(.72,1.,k));
 return vec4(mix(col.rgb,controlRed(length(d)*1.05),haze*(1.-.5*col.a)),max(col.a,haze));
}
// Red light hangs in the air around the gap; by day the title and the bow are cast in black.
vec4 controlLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 vec2 q=uv*800.;float word=step(545.,q.y);
 vec3 far=.55*textureLod(tex,uv,4.2).rgb+.45*textureLod(tex,uv,5.5).rgb;
 float mist=sat((far.r-1.1*max(far.g,far.b))*1.5)*(.7+.6*noise(vec2(q.x*.012,q.y*.009+now*2.)))*(1.-word);
 if(light){
  vec3 c=a.rgb/max(a.a,.001);
  float lo=min(c.r,min(c.g,c.b)),hi=max(c.r,max(c.g,c.b)),wide=abs(q.x-400.);
  float pale=smoothstep(.3,.9,lo)*word;
  if(t<.5){   // on their way out of the building the letters are black too, not only below the line where they come to rest
   float free=max(step(486.,q.y),step(430.,q.y)*step(60.,wide)*smoothstep(.385,.395,t)*(1.-smoothstep(.45,.47,t)));
   pale=free*max(smoothstep(.72,.8,lo),smoothstep(.03,.08,c.r-c.g)*smoothstep(.2,.42,lo/max(hi,.01)));
   pale=max(pale,smoothstep(.1,.3,lo)*word);
  }
  vec3 coal=vec3(.035,.042,.06);
  if(t>.45&&q.y>487.&&q.y<540.&&wide<(t<.53?262.:108.))   // the bow comes in as a black shape and gets its facets when it locks; the red behind it keeps its colour
   c=mix(c,mix(coal,c*vec3(.20,.21,.24),smoothstep(.49,.53,t)),1.-smoothstep(.04,.1,c.r-c.b));
  else c=mix(c,coal,pale);
  a.rgb=c*a.a;
  return a+vec4(1.,.30,.33,1.)*mist*.42*(1.-a.a);
 }
 a.rgb+=vec3(1.,.07,.12)*mist*.55*(1.-a.rgb);a.a=max(a.a,mist*.55);
 return a;
}
vec4 controlCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=controlLayer(liveMap,uv,t);if(k>=1.)return live;
 float depth;vec4 old=controlWall(uv*800.,k,depth);
 return depth>1.001?old+live*(1.-old.a):live+old*(1.-live.a);   // blocks that stand in front of the picture plane hide the new building
}
`
