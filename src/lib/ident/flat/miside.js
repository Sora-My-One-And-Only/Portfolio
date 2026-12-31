export const notes={idea:'兔子的两只长耳朵成了两条扎起来的长发：外侧藏青，内侧染成粉色，根部系浅蓝小花，中段夹着珊瑚色发夹，发尾打卷。上一个标志先变成贴纸，被手机屏幕上的心形口袋拉进去，化成糖浆；装满的心成了她领结的结，她从屏幕里弹出来，把 S O R A 一个个抛到头顶。停下来以后，O 里的滑钮自己推了上去：她歪头，一只眼转错方向，笑得太宽。滑钮落回，又像什么都没发生过。',research:'片名由 Mita 与 Side 合成，故事从手机里的恋爱养成游戏开始，玩家被拉进她的世界，甜美慢慢变得不对劲，所以用手机做舞台，用滑钮做另一面的开关。标题是胖而亮的糖果字：深红描边、右下白色厚边，每个字母有自己的填充，这里按量得的比例重新画了 S O R A。预告片里字母逐个翻进来，心、X 纽扣、药丸和小方块随后才各自卡上，动作沿用这个次序。主视觉取标题在上、长发垂在两侧的排法，以及发色、发箍和浅蓝小花；没有画女主角，只留下兔子玩偶。',sources:['https://news.denfaminicogamer.jp/interview/241220a','https://en.wikipedia.org/wiki/MiSide','https://store.steampowered.com/app/2527500/MiSide/','https://www.gematsu.com/2024/12/horror-adventure-game-miside-for-pc-launches-december-11']}
export const overlap=.265
export const legibleAt=.55
const crimson='#a5012a',wine='#8c0030',white='#ffffff',ink='#191a45'
// Lettering on a cap height of 100, stem 34.
const glyph={
 S:'M37-1C55-1 72 4 72 20C72 31 63 36.5 53 35.5C47 35 43 33.5 38 33.5C33 33.5 31.5 36.5 35.5 39C45 44 75 42 75 69C75 92 56 101 37 101C18 101 2 97 2 81C2 70 11 64 21.5 65C28 65.5 31.5 67 36.5 67C41 67 42.5 64 38.5 61.5C28 56 0 58 0 31.5C0 8 18-1 37-1Z',
 O:'M45-1C74-1 90 21 90 50C90 79 74 101 45 101C16 101 0 79 0 50C0 21 16-1 45-1Z',
 R:'M17 0H47C69 0 81 12 81 31.5C81 45 75 53 66 58.5L80 78C88 90 79 100 67 100C58 100 53 96 48 89L40.5 78C38 74.5 34 75.5 34 80V84C34 94 27 100 17 100C7 100 0 94 0 84V17C0 7 7 0 17 0Z M34 27V41.5H43.5C50.5 41.5 54 38.5 54 34C54 29.5 50.5 27 43.5 27Z',
 A:'M48-1C59-1 65 5 69 15L94 77C99 90 91 100 80 100C72 100 67 96 64 88L60 78C57 71 39 71 36 78L32 88C29 96 24 100 16 100C5 100-3 90 2 77L27 15C31 5 37-1 48-1Z M48 31L38 57H58Z'
}
const word=[['S',0],['O',83],['R',181],['A',267]]
const small=[['M49 25C46 16 40 12 31 12C20 12 13 18 13 29C13 40 21 44 31 48C42 52 51 57 51 70C51 82 42 88 31 88C21 88 14 84 11 74',0],['M8 12H58M33 12V88',66],['M12 12V58C12 78 20 88 34 88C48 88 56 78 56 58V12',140],['M13 12V88H27C47 88 57 74 57 50C57 26 47 12 27 12Z',217],['M12 12V88',294],['M37 12C19 12 12 27 12 50C12 73 19 88 37 88C55 88 62 73 62 50C62 27 55 12 37 12Z',327]]
const gloss={
 S:'M9.5 42C3 25 11 7.5 32 5.5C45 4 53 7 53.5 13C54 19.5 47.5 20.5 41 21C28 22 23.5 29 25.5 41C26.5 49.5 13 50.5 9.5 42Z',
 O:'M7 46C6 24 19 7 38 6C46 5.5 47 13 40 15.5C28 20 21 30 20 45C19.5 53 7.5 54 7 46Z',
 R:'M5 17C5 9 10 5 20 5C31 5 34 11 30 18C26 25 20 27 17.5 39C14 29 5 27 5 17Z',
 A:'M39 8C44 3 53 4 53 12C52 23 41 38 34.5 58C32.5 51 29 49 24.5 47Z'
}
const heart='M0 30C-42 5-36-26-15-26C-6-26-2-21 0-15C2-21 6-26 15-26C36-26 42 5 0 30Z'
const blossom='M0-6C-3-14-12-12-10-5C-18-5-18 4-10 5C-12 12-3 14 0 6C3 14 12 12 10 5C18 4 18-5 10-5C12-12 3-14 0-6Z'
const skull='M0-94C66-94 120-52 120 10C120 66 66 94 0 94C-66 94-120 66-120 10C-120-52-66-94 0-94Z'
const loop='M4 0C26-36 68-48 86-34C98-20 97 20 84 34C68 46 28 34 4 0Z'
const block=(W,H,R)=>`M${-W/2+R} ${-H/2}H${W/2-R}Q${W/2} ${-H/2} ${W/2} ${-H/2+R}V${H/2-R}Q${W/2} ${H/2} ${W/2-R} ${H/2}H${-W/2+R}Q${-W/2} ${H/2} ${-W/2} ${H/2-R}V${-H/2+R}Q${-W/2} ${-H/2} ${-W/2+R} ${-H/2}Z`
// Phone: 300 x 622, its screen 266 x 488.
const shell=block(300,622,52),glass=block(266,488,24)
// Constant paths are built once.
const kept=new Map()
const path=p=>{if(typeof p!=='string')return p;if(!kept.has(p))kept.set(p,new Path2D(p));return kept.get(p)}
const sets={}
const collect=(name,fn)=>{if(!sets[name]){const q=new Path2D();fn((p,x,y,a=0,k=1)=>{const m=new DOMMatrix([k*Math.cos(a),k*Math.sin(a),-k*Math.sin(a),k*Math.cos(a),x,y]);q.addPath(path(p),m)});sets[name]=q}return sets[name]}
const box='M-160-160H260V260H-160Z',wide='M-600-600H600V600H-600Z',rhomb='M0-1.414L1.414 0L0 1.414L-1.414 0Z',disc='M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0Z'
// She swings, blinks and beats for ever. Every five seconds she shows her other side for a third of a second,
// everything soft holds its breath meanwhile. When the next logo comes she does it once more.
export const rest=.7
export function paint({c,at,s},t,now=t){
 const u=c.canvas.width/800;c.setTransform(u,0,0,u,0,0)
 const {sin,cos,exp,PI,pow,max,min,abs,floor}=Math
 const F=(p,col)=>{c.fillStyle=col;c.fill(path(p),'evenodd')}
 const K=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path(p))}
 const G=(x,y,X,Y,...q)=>{const g=c.createLinearGradient(x,y,X,Y);q.forEach((v,i)=>g.addColorStop(Array.isArray(v)?v[0]:i/(q.length-1),Array.isArray(v)?v[1]:v));return g}
 const O=(x,y,a,b,col,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=col;c.fill()}
 const Ln=(x,y,X,Y,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const within=(p,f)=>{c.save();c.clip(path(p),'evenodd');f();c.restore()}
 const crescent=(p,dx,dy,col,b=box)=>{const q=new Path2D(path(b));q.addPath(path(p),{e:dx,f:dy});F(q,col)}
 const mix=(a,b,k)=>a+(b-a)*k
 // ---------- time
 const pop=(a,f=48,d=30)=>t<=a?0:1-exp(-(t-a)*d)*cos((t-a)*f)
 const ring=(a,f=52,d=24)=>t<=a?0:exp(-(t-a)*d)*sin((t-a)*f)
 const span=2.1,gone=max(0,now-rest)+span-.42,T0=now<rest?now:rest+gone%span,lap0=now<rest?0:floor(gone/span)-1
 const dark=max(now<rest?0:s(T0,.735,.785)-s(T0,.835,.89),s(t,.80,.84)-s(t,.91,.96))
 const slow=q=>q<.735?q:q<.86?.735+(q-.735)*.08:q-.115,clock=now<rest?now:slow(T0)+lap0*(span-.115)+.42
 // ---------- pieces
 const button=(r,a,b,turn=0)=>{
  O(0,0,r,r,wine);O(0,0,r*.9,r*.9,white)
  c.save();c.beginPath();c.arc(0,0,r*.9,0,7);c.clip();O(r*.07,r*.09,r*.83,r*.83,G(0,-r,0,r,a,b));c.restore()
  const z=r*.4;at(0,0,turn,()=>{Ln(-z,-z,z,z,wine,r*.18);Ln(z,-z,-z,z,wine,r*.18)})
 }
 const coral=['#ff8d96','#f4506c'],lilac=['#f7a6f3','#e07ad8']
 const slab=(p,w,k=1)=>{const q=new Path2D();for(const f of[0,.25,.5,.75,1])q.addPath(path(p),{e:5.2*f*k,f:8.2*f*k});c.fillStyle=c.strokeStyle=white;c.lineWidth=w;c.stroke(q);c.fill(q)}
 // ---------- hair
 const N=20
 const turn=(d,k)=>{const n=d.length-1,x=min(n-1e-6,max(0,k*n)),i=x|0,f=x-i,a=d[max(0,i-1)],b=d[i],e=d[i+1],g=d[min(n,i+2)];return(b+.5*f*(e-a+f*(2*a-5*b+4*e-g+f*(3*(b-e)+g-a))))*PI/180}
 const trace=(x,y,d,len,bend=()=>0,n=N)=>{const p=[[x,y,turn(d,0)+bend(0)]];for(let i=0;i<n;i++){const k=(i+.5)/n,a=turn(d,k)+bend(k);x+=cos(a)*len/n;y+=sin(a)*len/n;p.push([x,y,a])}return p}
 // Closed ribbon between the side offsets l(k) and r(k) of a traced line.
 const ribbon=(p,l,r,k0=0,k1=1)=>{
  const A=[],B=[],n=p.length-1,m=max(5,Math.round((k1-k0)*n))
  for(let j=0;j<=m;j++){const k=k0+(k1-k0)*j/m,x=min(n-1e-6,k*n),i=x|0,f=x-i,a=p[i],b=p[i+1],z=a[2]+(b[2]-a[2])*f,X=a[0]+(b[0]-a[0])*f,Y=a[1]+(b[1]-a[1])*f,u=-sin(z),v=cos(z),L=l(k,j/m),R=r(k,j/m)
   A.push([X+u*L,Y+v*L]);B.push([X+u*R,Y+v*R])}
  B.reverse();const q=new Path2D();q.moveTo(...A[0])
  for(const S of[A,B]){for(let i=1;i<S.length-1;i++)q.quadraticCurveTo(S[i][0],S[i][1],(S[i][0]+S[i+1][0])/2,(S[i][1]+S[i+1][1])/2);q.lineTo(...S[S.length-1])}
  q.closePath();return q}
 const lens=q=>pow(max(0,sin(PI*pow(q,.8))),1.1),leaf=(k,q,e)=>pow(max(0,sin(PI*pow(k,q))),e)
 const tone={n:['#343b80','#22255c','#6473c4'],d:['#282d6a','#1c1e4c','#4b58a4'],p:['#b8488f','#7a2f78','#f39ac6']}
 const ear=({lobe,L,W,curls,loose,back},x,y,g,g2,th,sway)=>{
  const a=min(1.03,g),b2=min(1.04,g2),soft=x=>x>0?x:.4*x,roll=soft(1-g),roll2=soft(1-g2)
  const m=trace(x,y,lobe,L*(.2+.8*a),k=>th+roll*2.4*k),W1=W*(.4+.6*a)
  const b=k=>W1/2*(.1+.9*leaf(min(1,k*.97+.012),.72,.72)),side=f=>k=>f*b(k)
  const body=ribbon(m,side(-1),side(1)),w=m[m.length-1],tw=.6*(th+roll*2.4)
  const lock=(X,Y,d,len,wd,bend,q0,q1,e)=>{const p=trace(X,Y,d,len,bend),h=k=>wd/2*leaf(k*q0+1-q0,q1,e);return{p,h,o:ribbon(p,k=>-h(k),h)}}
  const C=curls.map(([dx,d,len,wd,z],j)=>({z,...lock(w[0]+dx*b2,w[1]-14*b2,d,len*(.12+.88*b2),wd*(.3+.7*b2),k=>tw-roll2*2.6*k+sway(k,j),.93,.62,.8)}))
  const S=loose.map(([k,f,d,len,wd])=>{const i=Math.round(k*(m.length-1)),[X,Y,z]=m[i],o=f*b(k);return lock(X-sin(z)*o,Y+cos(z)*o,[(z-th)*180/PI,...d],len*b2,wd*b2,q=>th-roll2*2*q+sway(q,7)*1.3,.96,.55,.8)})
  const q=trace(w[0],w[1]-10,[92,96,94,84],back[0]*b2,()=>tw),B=k=>back[1]*b2*leaf(k*.96+.03,.7,.7)/2
  return{m,b,side,body,w,S,C,back:ribbon(q,k=>-B(k),B)}}
 const border=e=>{for(const q of e.S)K(q.o,white,18);K(e.back,white,20);for(const q of e.C)K(q.o,white,20);K(e.body,white,20)}
 const shade=(e,col)=>{F(e.body,col);for(const q of e.C)F(q.o,col)}
 const strand=(m,b,f,g,k0,k1,col)=>F(ribbon(m,(k,q)=>b(k)*(f-g*lens(q)),(k,q)=>b(k)*(f+g*lens(q)),k0,k1),col)
 const comb=({m,b,side,body,S,C,back},shift)=>{
  K(back,ink,6);F(back,'#1c1e4c')
  for(const q of S)K(q.o,ink,6);for(const q of C)K(q.o,ink,6);K(body,ink,7)
  for(const{p,h,o}of S){F(o,'#3a4289');F(ribbon(p,(k,q)=>-h(k)*(.2+.5*lens(q)),k=>-h(k)*.2,.1,.95),'#7583d2')}
  for(const{p,h,z,o}of C){const[base,deep,edge]=tone[z];F(o,base)
   F(ribbon(p,k=>h(k)*.3,h),deep);F(ribbon(p,(k,q)=>-h(k)*(.62+.2*lens(q)),k=>-h(k)*.62,.12,.96),edge)
   F(ribbon(p,(k,q)=>-h(k)*(.1+.16*lens(q)),(k,q)=>-h(k)*(.1-.1*lens(q)),.1,.85),deep)}
  F(body,'#343b80')
  F(ribbon(m,side(-1),(k,q)=>b(k)*(-1+.3*lens(q)),.03,.97),'#5866b6')
  for(const[f,g,a,e]of[[-.62,.05,0,.95],[-.34,.07,.02,1],[-.1,.05,0,.9]])strand(m,b,f,g,a,e,'#22255c')
  // The sheen travels along the strands while the hair swings.
  for(const[f,g,a,e,col]of[[-.8,.09,.2,.5,'#93a2ea'],[-.48,.1,.16,.46,'#7c8bdc'],[-.22,.08,.2,.5,'#7c8bdc'],[-.8,.045,.26,.44,'#e3e9ff'],[-.48,.05,.21,.4,'#d3dcff'],[-.22,.035,.25,.42,'#d3dcff']])strand(m,b,f,g,max(.02,a+shift),min(.96,e+shift),col)
  // Inside, the hair is dyed pink: the inner ear.
  F(ribbon(m,(k,q)=>b(k)*(.5-.48*lens(q)),(k,q)=>b(k)*(.5+.34*lens(q)),.09,.95),'#7a2f78')
  F(ribbon(m,(k,q)=>b(k)*(.52-.4*lens(q)),(k,q)=>b(k)*(.52+.27*lens(q)),.13,.92),'#dc5aa0')
  F(ribbon(m,(k,q)=>b(k)*(.36-.16*lens(q)),(k,q)=>b(k)*(.36+.02*lens(q)),.2,.8),'#f7a3cb')
  F(ribbon(m,(k,q)=>b(k)*(.62-.03*lens(q)),(k,q)=>b(k)*(.62+.05*lens(q)),.16,.86),'#a83f8c')}
 const clips=(x,y,a,w,k)=>{if(k>.02)at(x,y,a,()=>{for(const j of[-1,1])at(0,j*9.5,j*.07,()=>{Ln(-w/2,0,w/2,0,crimson,20);Ln(-w/2,0,w/2,0,'#f2705f',13);Ln(-w/2+2,-2.5,w/2-6,-2.5,'#ffc0a4',3.4)})},k)}
 // ---------- lettering
 const fillings={
  S(){F(box,G(0,0,0,100,'#ff6a94',[.45,'#ff4c90'],'#d42a9b'))
   F(collect('tone',add=>{for(let r=0;r<13;r++)for(let q=0;q<10;q++){const y=22+r*6.6;add(rhomb,(q+(r%2)*.5)*8.2-1,y,0,.7+1.6*s(y,18,96))}}),'#a3126f88')},
  O(){F(box,G(0,0,0,100,'#ff6f95',[.5,'#ff4a8f'],'#e0319a'));F('M-5 74C30 88 62 78 95 44V110H-5Z','#d66dc0cc')},
  R(){F(box,G(0,0,0,100,'#ffb9cf',[.45,'#f583ae'],'#d63ea2'))
   K('M17 106V66L8 57M26 106V72M-4 74H8M86 22H70L62 14M86 38H66L58 46M58 62L72 82V106','#ffd9a6',2.2)
   for(const[r,col]of[[4.2,'#ffd9a6'],[1.9,'#e0609f']])F(collect('node'+r,add=>{for(const[x,y]of[[8,57],[26,72],[8,74],[62,14],[58,46],[58,62]])add(disc,x,y,0,r)}),col)},
  A(){F(box,G(0,0,0,100,'#ff6a94',[.6,'#ff4c90'],'#ee3b95'))
   F(collect('dots',add=>{for(let r=0;r<9;r++)for(let q=0;q<7;q++){const y=4+r*9.4;add(disc,(q+(r%2)*.5)*10.8,y,0,2.7-1.6*s(y,20,80))}}),'#dd3a80')
   F('M110-8C84 30 60 40 54 62C48 80 60 96 58 110H120Z',G(60,30,90,100,'#d87ad0','#c65ecb'))}
 }
 const letter=k=>{const p=glyph[k];K(p,crimson,8.4);within(p,()=>{fillings[k]();crescent(p,-2.2,-2.6,'#ff7a63');crescent(p,2,2.3,'#ffe9f1');F(gloss[k],G(0,0,30,60,'#fffffff5',[.55,'#ffffffd0'],'#ffffff30'))})}
 const slot=(k,show)=>at(45,50,0,()=>{
  const q='M0-33C10-33 17-26 17-17V17C17 26 10 33 0 33C-10 33-17 26-17 17V-17C-17-26-10-33 0-33Z'
  K(q,crimson,8.4);F(q,G(0,-33,0,33,'#8e2f50','#b0406a'))
  within(q,()=>{crescent(q,2.6,3.2,'#6d1238');F('M-14-20C-13-29-4-31 2-29C6-27 3-20-3-19C-9-18-12-14-14-10Z','#ffffffc8')})
  if(show>.02)at(0,17-34*k,0,()=>button(19,...lilac),show)})
 const cube=(x,y,r,a)=>{if(r>.2)at(x,y,a,()=>{const o='M0-10L9-5V5L0 10L-9 5V-5Z';K(o,crimson,3.4);F(o,'#e79ac6');F('M0-10L9-5L0 0L-9-5Z','#fff4fa');F('M-9-5L0 0V10L-9 5Z','#f6c6df')},r/10)}
 const pill=(x,y,a,k)=>{if(k>.02)at(x,y,a,()=>{const q='M-18.4-8.6H18.4Q27-8.6 27 0Q27 8.6 18.4 8.6H-18.4Q-27 8.6-27 0Q-27-8.6-18.4-8.6Z'
  K(q,crimson,7);F(q,G(0,-8.6,0,8.6,white,[.45,'#fff0f6'],'#eba2cb'))
  within(q,()=>{F('M0-9H31V9H0Z',G(0,-8.6,0,8.6,'#ffd6e6',[.45,'#ff9cc0'],'#e85a9c'));F('M-27-5.3H27V-1.5H-27Z','#ffffffb0')})},k)}
 const star=(x,y,r)=>{if(r>.3)at(x,y,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#ffffffd8');g.addColorStop(.35,'#ffa9d84d');g.addColorStop(1,'#ff9ccf00');O(0,0,1,1,g);F('M0-1Q.09-.09 1 0Q.09.09 0 1Q-.09.09-1 0Q-.09-.09 0-1Z',white)},r)}
 // The letters are thrown out of the phone one after the other and land with their full thickness.
 const title=(x,y,H)=>at(x,y,0,()=>{
  const show=word.map(([g,dx],i)=>{const a=.34+i*.034,v=min(1,max(0,(t-a)/.082)),e=v*v*(3-2*v),d=i%2?1:-1,w=ring(a+.078)
   return{g,on:v>0,x:mix((400-x)/H*100,dx+45,e),y:mix((330-y)/H*100,50,e)-62*sin(PI*v),r:d*(2.3*(1-v)+.2*w),k:.14+.86*(1-(1-v)*(1-v)),q:1-.2*w,z:pop(a+.07)}})
  const put=(l,f)=>{if(l.on)at(l.x,l.y,l.r,()=>{c.translate(-45,-50);f()},l.k/pow(l.q,.6),l.k*l.q)}
  for(const l of show)put(l,()=>slab(glyph[l.g],14,l.z))
  for(const l of show)put(l,()=>{letter(l.g)
   if(l.g==='O')slot(1-s(t,.548,.575)-.06*ring(.575)+dark,pop(.515))
   if(l.g==='A')pill(49,68,-.16-1.5*(1-pop(.54)),pop(.54))})
  const fly=pop(.56,44,26)+.55*dark,f=min(1.1,pop(.56))
  for(const[X,Y,r,a,z]of[[355,12,11,.2,1.1],[371,30,7.5,-.35,-1.6],[349,34,5,.6,2]])cube(mix(338,X,fly),mix(24,Y,fly)+1.3*sin(clock*13+X),r*f,a+z*(1-fly)+.12*sin(clock*9+Y))
  star(84,3,17*pop(.58)*(.78+.22*sin(clock*17)));star(188,2,12*pop(.6)*(.7+.3*sin(clock*21+2)))},H/100)
 // ---------- phone
 const phone=(hole,level)=>{
  K(shell,crimson,12);F(shell,G(-150,-311,150,311,'#8f3a8a',[.4,'#6b2769'],'#431548'))
  within(shell,()=>crescent(shell,4,5,'#d683cf',wide))
  Ln(-26,-284,18,-284,'#3b1040',7);O(36,-284,5,5,'#3b1040')
  at(0,-14,0,()=>{
   K(glass,crimson,7);F(glass,G(0,-244,0,244,'#8d3c8a',[.55,'#75306f'],'#4b1a56'))
   within(glass,()=>{
    at(0,-(34*clock%132),0,()=>{K(collect('hearts',add=>{for(let r=0;r<12;r++)for(let q=0;q<5;q++)if((r+q)%2===0)add(heart,(q-2+(r%2)*.5)*64,(r-4)*66+8,.3*sin(r%2*3+q*5),.36)}),'#a5509e88',2)
     K(collect('flowers',add=>{for(let r=0;r<12;r++)for(let q=0;q<5;q++)if((r+q)%2)add(blossom,(q-2+(r%2)*.5)*64,(r-4)*66+8,.3*sin(r%2*3+q*5))}),'#a5509e88',2.4)})
    F(collect('raster',add=>{for(let r=0;r<11;r++)for(let q=r%2;q<26;q+=2)add(rhomb,-133+q*12,244-(10-r)*12,0,1.2+4.3*r/10)}),'#3b0f47aa')
    if(dark>0)F(wide,'#2a0024'+Math.round(150*dark).toString(16).padStart(2,'0'))
    inScreen()
   })})
  at(0,270,0,()=>button(25,...lilac,PI/2*pop(.075)))
 }
 // ---------- the pocket: a heart opens in the screen, swallows the old logo and fills with candy
 const open=pop(.095,46,26),shut=pop(.244,54,28),level=s(t,.165,.247),size=mix(2.05*open*(1+.1*s(t,.225,.247)),.78,shut)
 const pocket=()=>{if(open>.02&&shut<=0)at(4,100,-.04,()=>{
   K(heart,white,13);K(heart,crimson,7.5)
   within(heart,()=>{c.save();c.globalCompositeOperation='destination-out';F(box,white);c.restore()
    crescent(heart,1.6,2.6,'#6d1238')
    if(level>0){const y=32-60*level,q=new Path2D();q.moveTo(-50,60);for(let x=-50;x<=50;x+=5)q.lineTo(x,y+2.2*sin(x*.16+t*90)*(1-level*.5));q.lineTo(50,60);q.closePath();F(q,G(0,-26,0,30,'#ff5a68','#d81f5c'))}})},size)}
 // ---------- figure
 const flower=(x,y,k,a)=>{if(k>.02)at(x,y,a,()=>{
  F(collect('petal0',add=>{for(let j=0;j<5;j++)add('M15.5-17A15.5 16.5 0 1 1-15.5-17A15.5 16.5 0 1 1 15.5-17Z',0,0,j*1.2566)}),'#27407c')
  c.fillStyle='#27407c';O(0,0,16,16,'#27407c')
  for(let j=0;j<5;j++)at(0,0,j*1.2566,()=>{O(0,-17,15.5,16.5,'#27407c')})
  for(let j=0;j<5;j++)at(0,0,j*1.2566,()=>{O(0,-17,12,13,'#8fc0ee');O(-2,-19,9.5,10,'#c9e6fd')})
  O(0,0,7,7,'#5f93cf');O(-1.5,-1.5,3.4,3.4,'#e6f4ff')},k)}
 const face=()=>{
  K(skull,crimson,11)
  within(skull,()=>{
   F(wide,G(0,-94,0,94,'#fff4ea',[.6,'#ffe7dc'],'#ffc9cf'))
   crescent(skull,-9,-11,'#f3aab4',wide)
   for(const j of[-1,1])at(j*78,48,0,()=>{O(0,0,24,13,'#ffb4b8');for(let i=-1;i<2;i++)Ln(i*10+4,-6,i*10-4,7,'#f0788a',3.4)})
   F('M-140-140H140V-20C70-78-70-78-140-20Z','#f0b3a6')
  })
  K('M-96-52C-58-102 58-102 96-52',crimson,39);K('M-96-52C-58-102 58-102 96-52','#df6455',28);K('M-84-65C-50-95 26-101 62-79','#ffab98',7)
  // Her other side: the smile is a little too wide and one eye turns the wrong way.
  if(dark>.01){const n=26,w=76*dark,q=new Path2D(),z=new Path2D(),Y=x=>62-26*pow(abs(x)/76,2.2)
   for(let i=0;i<=n;i++){const x=mix(-w,w,i/n);i?q.lineTo(x,Y(x)):q.moveTo(x,Y(x))}
   for(let i=-5;i<=5;i++){const x=i*13.2;if(abs(x)<w-3){z.moveTo(x-1,Y(x)-6.5);z.lineTo(x+1,Y(x)+6.5)}}
   K(q,wine,5.4);K(z,wine,4)}
  at(-52,16+10*dark,0,()=>button(34,...coral,-PI/4*dark));at(52,16,0,()=>button(34,...lilac))
 }
 const bow=k=>{for(const j of[-1,1])at(0,0,0,()=>{K(loop,crimson,10);F(loop,G(0,-40,0,40,'#ff7f78','#d3324f'));within(loop,()=>{F('M4 0C30-10 52-14 74-12C52-4 40 4 34 14Z','#a5012a66');F('M100-50C70-52 30-40 10-14C40-30 70-36 100-26Z','#ffb3a8')})},j*k,.3+.7*k)}
 const knot=()=>{K(heart,crimson,10);F(heart,G(-20,-26,20,30,'#ff5a68','#d81f5c'));F('M-26-8C-27-19-20-23-13-21C-8-19-12-14-17-11C-21-8-22-3-23 1C-25-1-26-4-26-8Z','#fffffff0')}
 const studio=(x,y,H,k,press)=>{if(k>.02)at(x,y+6*press,0,()=>{
  const q='M-83-30.1H83Q113-30.1 113 0Q113 30.1 83 30.1H-83Q-113 30.1-113 0Q-113-30.1-83-30.1Z'
  slab(q,16,1-.75*press)
  K(q,crimson,9);F(q,G(0,-30,0,30,'#ff9cc4',[.5,'#f45fa4'],'#c93fb4'))
  within(q,()=>F('M-113-30H113V-3C45-.6-45-.6-113-3Z','#ffffff3a'))
  at(-201*H/100,-H/2,0,()=>{K(collect('studio',add=>{for(const[d,dx]of small)add(d,dx,0)}),'#9c0a4e',34);K(collect('studio'),white,24)},H/100)},k)}
 const flip=f=>at(800,0,0,f,-1,1)
 // ---------- scene
 c.translate(400,404);c.scale(.89,.89);c.translate(-400,-400)
 const T=max(0,t-.02),fall=t<.02?760:760*exp(-40*T)*cos(28*T)
 const hk=pop(.256,44,30),tilt=-.06+.2*dark+.05*ring(.256,40,18)
 const hx=mix(404,400,hk),hy=mix(554,430+7*dark,hk),hz=.96*hk
 const local=(x,y)=>[hx+hz*(x*cos(tilt)-y*sin(tilt)),hy+hz*(x*sin(tilt)+y*cos(tilt))]
 const right={lobe:[-60,-46,2,50,78,95],L:304,W:114,curls:[
   [12,[88,82,70,34,-40,-140,-215],340,42,'d'],
   [6,[96,98,92,70,22,-60,-150],385,48,'n'],
   [-2,[104,108,106,96,68,4,-80],350,42,'p'],
   [-10,[112,120,118,100,70,14,-60],310,44,'n'],
   [-14,[122,134,130,104,74,40],210,28,'d']],
  loose:[[.56,-.9,[66,52,10,-50,-130],190,15]],back:[215,104]}
 const left={...right,lobe:[-56,-40,6,54,84,99],L:312,curls:right.curls.map(([a,d,l,w,z],i)=>[a,d.map((q,j)=>q+[0,-6,4,10,-8][i]*j/3),l*[1.05,.94,1.08,1,1.1][i],w,z]),
  loose:[[.5,-.9,[70,60,24,-30,-110],210,15]]}
 const wave=2*PI*clock/.52,g1=pop(.27,30,19),g2=pop(.295,27,15)
 const swing=(p)=>.045*sin(wave+p)+.05*ring(.42,40,12)
 const follow=p=>(k,j)=>.11*pow(k,.7)*sin(wave+p-.9-1.5*k-.25*j)
 const [ax,ay]=local(75,-77),[bx,by]=local(-79,-72)
 const a=hk>.3?ear(right,ax,ay,g1,g2,swing(0)+tilt+.06,follow(0)):0,b=hk>.3?ear(left,800-bx,by,g1,g2,swing(2.1)-tilt-.06,follow(2.1)):0
 const inScreen=()=>{if(!hk)return;at(-400+11,-440+15,0,()=>{const col='#34093f99'
   if(a){c.save();const q=new Path2D();c.restore();shade(a,col);flip(()=>shade(b,col))}
   at(hx,hy,tilt,()=>F(skull,col),hz)})}
 at(400,454+fall,0,()=>K(shell,white,30))
 if(a){border(a);flip(()=>border(b))}
 at(400,454+fall,0,()=>{phone();pocket()})
 if(a){comb(a,.05*sin(wave+.6));flip(()=>comb(b,.05*sin(wave+2.7)))
  clips(a.w[0],a.w[1],a.m[a.m.length-1][2]-1.55,44,pop(.4));flip(()=>clips(b.w[0],b.w[1],b.m[b.m.length-1][2]-1.55,44,pop(.415)))}
 if(hk>.02)at(hx,hy,tilt,()=>{face();flower(85,-76,1.06*pop(.36),.26);flower(-90,-71,1.06*pop(.375),.76)},hz)
 const bk=pop(.25,46,26),beat=.05*(pow(max(0,sin(clock*30)),6)+.6*pow(max(0,sin(clock*30-.9)),6))
 if(shut>0)at(404,554,-.04,()=>{if(bk>.02)bow(bk);at(0,0,0,knot,1+beat)},size)
 studio(400,642,35,pop(.45,44,26),s(t,.592,.606)-s(t,.622,.65))
 title(96,27,167)
}
export const shader=`
vec4 misideOver(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 misideLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=textureLod(tex,uv,0.);
 if(light){float a=textureLod(tex,uv-vec2(.007,.014),4.).a*.3+textureLod(tex,uv-vec2(.003,.006),2.5).a*.16;c=misideOver(c,vec4(vec3(.36,.16,.42)*a,a));}
 return c;}
vec4 misideCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=misideLayer(liveMap,uv,t);
 if(k>=.985)return live;
 // The old logo hops up and becomes a sticker: pink ground, crimson line, white edge. Then the heart
 // pulls it in like cloth, and what reaches the heart has melted to pink candy.
 vec2 P=uv*800.,T=vec2(403.6,541.1);
 float j=k*.7361,h0=sat(j/.24),hop=1.-(1.-h0*h0)*(1.-h0*h0),side=400.*mix(1.,.46,hop),top=mix(400.,200.,hop)-side;
 float e1=smoothstep(.24,.42,j),e2=pow(sat((j-.38)/.28),1.7);
 float H=mix(2.*side,T.y+34.-top,e1),A=top+e2*(T.y+60.-top);
 float S=smoothstep(top+side*.5,T.y-6.,P.y)*e1,w=mix(side,25.,S);
 float sway=26.*S*(1.-S)*sin(P.y*.03-j*40.)*e1;
 vec2 q=vec2(.5+(P.x-sway-mix(400.,T.x,S))/(2.*w),(P.y-A)/H),px=vec2(.5/w,1./H);
 vec4 strip=vec4(0.);
 if(q.x>-.1&&q.x<1.1&&q.y>-.1&&q.y<1.1){
  float on=smoothstep(.01,.2,j),melt=smoothstep(.5,.93,S),lod=max(3.6,log2(400./w)+1.),f=2.*textureLod(prevMap,q,lod).a;
  for(int i=0;i<8;i++){float a=float(i)*.7854;f+=textureLod(prevMap,q+.021*vec2(cos(a),sin(a)),lod).a;}
  f=max(f*.1,melt*smoothstep(.46,.2,abs(q.x-.5))*smoothstep(-.02,.06,q.y));
  vec3 cut=mix(vec3(1.02,1.03,1.04),vec3(.13,.075,.022),on);
  vec4 old=textureGrad(prevMap,q,vec2(px.x,0.)*800./res,vec2(0.,px.y)*800./res)*step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
  vec3 candy=mix(vec3(1.,.47,.63),vec3(.86,.17,.6),smoothstep(-.1,1.,mix(q.y,q.x,melt)));
  candy=mix(candy,vec3(1.,.86,.93),melt*smoothstep(.09,.04,abs(q.x-.36))*.8);
  old.rgb=mix(old.rgb,candy*old.a,smoothstep(.15,.7,melt));
  vec3 lay=smoothstep(cut-vec3(.025,.018,.008),cut+vec3(.025,.018,.008),vec3(f))*step(.004,on);
  strip=misideOver(old,misideOver(vec4(candy,1.)*lay.x,misideOver(vec4(.647,.004,.165,1.)*lay.y,vec4(lay.z))));
  strip.rgb*=1.-.3*smoothstep(T.y-14.,T.y+40.,P.y)*step(.24,j);
 }
 float near=step(length(P-T),78.),front=j<.24?1.:1.-smoothstep(T.y-12.,T.y-10.,P.y);
 vec4 deep=vec4(.24,.02,.15,1.)*near*step(.27,j);
 return misideOver(strip*front,misideOver(live,misideOver(strip*(1.-front)*near,deep)));}
`
export function enter2d(c,from,to,k,light){
 const u=c.canvas.width/800,sat=x=>Math.min(1,Math.max(0,x)),st=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,x)=>a+(b-a)*x
 const j=k*.7361,h0=sat(j/.24),Tx=403.6,Ty=541.1,hop=1-Math.pow(1-h0*h0,2),side=400*mix(1,.46,hop),top=mix(400,200,hop)-side
 const e1=st(.24,.42,j),e2=Math.pow(sat((j-.38)/.28),1.7),H=mix(2*side,Ty+34-top,e1),A=top+e2*(Ty+60-top)
 c.scale(u,u)
 const strips=(y0,y1)=>{for(let y=Math.max(A,y0);y<Math.min(A+H,y1);y+=3){const S=st(top+side*.5,Ty-6,y)*e1,w=mix(side,25,S),v=(y-A)/H*from.height;c.drawImage(from,0,v,from.width,Math.min(from.height-v,3/H*from.height),mix(400,Tx,S)-w,y,2*w,3.4)}}
 if(j>.27){c.save();c.beginPath();c.arc(Tx,Ty,78,0,7);c.clip();c.fillStyle='#3d0526';c.fillRect(300,440,220,200);strips(Ty-11,700);c.restore()}
 c.drawImage(to,0,0,800,800)
 strips(-99,j<.24?900:Ty-11)
}
