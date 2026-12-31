export const notes={
 idea:'兔子的两只长耳朵就是它的悬浮腿：耳尖喷出两道激光，把自己拎在半空。它还没露面，激光先从上面照下来，往两边扫，把旧标志切成十块；每一块跳起来翻个面，背面就是一个字母，落地压扁再弹起，拼成名字。然后它踩着两道光降下来，面罩上的灯点亮起，排成两个 X。停住以后它一直在光上找平衡，隔几秒一边喷口会打嗝，身子一沉，眼睛挤成“＞＜”，稳住以后又笑起来。',
 research:'标题：在官方标题图上量过，两行字同宽，白字竖笔约为字高的 .25，几乎没有字距，上面有细切口，字压在宝蓝色的厚底上。动作：制作组在开发者大会上讲过，悬浮的激光能把原木切断，切下的块会变成能掉落的物体；官方介绍里，悬浮时背后会伸出两片小翼，所以领结做成了小翼；它的表情全靠面罩上的 LED 灯点变形。取舍：没有画原作的机器人和手柄，只留下激光悬浮、灯点眼睛和白蓝两色的亮面塑胶。',
 sources:['https://cgworld.jp/article/202510-cedec-astrobot.html','https://blog.playstation.com/2024/06/12/astro-bot-hands-on-report/','https://blog.playstation.com/2019/01/24/astro-bot-rescue-mission-inside-the-art-and-animation-of-japan-studios-ps-vr-hit/']
}
export const overlap=.32
export const legibleAt=.42
export const rest=.74
export const fit=.91
const {sin,cos,PI,min,max,abs,exp,pow,hypot,sqrt,floor:down}=Math,TAU=PI*2
const mix=(a,b,k)=>a+(b-a)*k,ramp=(t,a,b)=>max(0,min(1,(t-a)/(b-a))),sm=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)}
const spring=(x,d,f)=>x<=0?0:1-exp(-d*x)*cos(f*x),stay=(q,a,b,x,y)=>sm(q,a,b)-sm(q,x,y)
const lapse=(now,from,span)=>{const q=(now-from)/span;return q<0?0:q-down(q)}
const white='#f7faff',royal='#2450ff',deep='#0c1d9c',visor='#04060e',led='#1fb8ff',hot='#d8f7ff'
// Letters on a grid with a cap height of 100. The cuts are upright, like the beams.
const glyph={
 S:[64,'M62 0V25H35C29 25 27.5 32 32.5 35.5L52 49C60.5 55 64 62 64 71C64 88.5 52 100 34 100H2V75H29C35 75 36.5 68 31.5 64.5L12 51C3.5 45 0 38 0 29C0 11.5 12 0 30 0Z'],
 O:[102,'M51 -1A51 51 0 1 1 51 101A51 51 0 1 1 51 -1ZM51 26.5A23.5 23.5 0 1 0 51 73.5A23.5 23.5 0 1 0 51 26.5Z'],
 R:[83,'M0 0H48C67 0 79 12 79 30C79 43 73 52 62 57L83 100H53L32 57V38H45C54 38 54 25 45 25H26V100H0Z'],
 A:[94,'M94 0H60C22 0 0 40 0 100H26C26 86 28 73 33 62C39 46 50 32 68 27V62H39.5C37.5 67 36 76 35.5 84H68V100H94Z'],
 T:[70,'M0 0H70V25H48V100H22V25H0Z'],
 U:[78,'M0 0H26V60C26 79 52 79 52 60V0H78V61C78 86 62 101 39 101C16 101 0 86 0 61Z'],
 D:[82,'M0 0H34C63 0 82 20 82 50C82 80 63 100 34 100H32V75H33C47 75 56 66 56 50C56 34 47 25 33 25H26V100H0Z'],
 I:[26,'M0 0H26V100H0Z'],
}
// closed smooth outline through points
function outline(q){
 const p=new Path2D(),n=q.length
 p.moveTo(q[0][0],q[0][1])
 for(let i=0;i<n;i++){
  const a=q[(i+n-1)%n],b=q[i],c=q[(i+1)%n],d=q[(i+2)%n]
  if(b[2]||c[2]){p.lineTo(c[0],c[1]);continue}
  p.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])
 }
 p.closePath();return p
}
const profile=[[0,6],[.3,9],[.62,11.6],[.86,11.4],[1,10.6]]
function wide(s,pr=profile){for(let i=1;i<pr.length;i++)if(s<=pr[i][0]){const [a,x]=pr[i-1],[b,y]=pr[i],k=(s-a)/(b-a);return x+(y-x)*k*k*(3-2*k)}return pr[pr.length-1][1]}
function along(p,s){
 const a=1-s
 const x=a*a*a*p[0]+3*a*a*s*p[2]+3*a*s*s*p[4]+s*s*s*p[6],y=a*a*a*p[1]+3*a*a*s*p[3]+3*a*s*s*p[5]+s*s*s*p[7]
 const u=a*a*(p[2]-p[0])+2*a*s*(p[4]-p[2])+s*s*(p[6]-p[4]),v=a*a*(p[3]-p[1])+2*a*s*(p[5]-p[3])+s*s*(p[7]-p[5]),l=hypot(u,v)||1
 return [x,y,u/l,v/l]
}
function strip(p,from,to,k=1,n=16){
 const L=[],R=[]
 for(let i=0;i<=n;i++){const s=from+(to-from)*i/n,[x,y,u,v]=along(p,s),w=wide(s)*k;L.push([x+v*w,y-u*w,i===0||i===n]);R.push([x-v*w,y+u*w,i===0||i===n])}
 return outline([...L,...R.reverse()])
}
// Two lines of the same width, standing on the floor between the beams.
const FLOOR=175,WIDE=106,LEFT=7,GAPY=5.5,DEPTH=4
const rows=[{word:'SORA',gaps:[8,10,6]},{word:'STUDIO',gaps:[8,11,12,11,10]}]
for(const r of rows){let x=0;r.x=[];r.word.split('').forEach((ch,i)=>{r.x.push(x);x+=glyph[ch][0]+(r.gaps[i]||0)});r.k=WIDE/x}
rows[1].y=FLOOR-3-DEPTH-rows[1].k*100;rows[0].y=rows[1].y-GAPY-rows[0].k*100
// The beams cut the old logo into ten tiles, one for every letter: old tile, place of the letter, start.
const TURN=.105,TILES=rows.flatMap((r,j)=>r.word.split('').map((ch,i)=>{
 const w=glyph[ch][0]*r.k/2,mid=j?2.5:1.5
 return {ch,k:r.k,low:j,side:i<mid?-1:1,from:j?[-20+32*i,133,16,48]:[-12+48*i,37,24,48],to:[LEFT+r.x[i]*r.k+w,r.y+50*r.k,w,50*r.k],start:j?.150+.011*abs(i-mid):.172+.013*abs(i-mid)}
}))
const flight=(b,t)=>{const u=ramp(t,b.start,b.start+TURN),h=sin(PI*u);return{u,x:mix(b.from[0],b.to[0],u),y:mix(b.from[1],b.to[1],u*u)-(b.low?22:30)*h,w:mix(b.from[2],b.to[2],u),h:mix(b.from[3],b.to[3],u),r:b.side*.35*h,face:cos(PI*u)}}
const SWEEP=t=>mix(3,67,sm(t,.045,.145)),ARRIVE=.33
// What the lamps of an eye can show; i to the right, j down, d is the side.
const FACE=[(i,j)=>min(abs(i-j),abs(i+j))<=1&&max(abs(i),abs(j))<=5,(i,j)=>abs(j)<1&&abs(i)<=5,(i,j,d)=>{const x=-d*i;return x>=-3&&x<=4&&abs(abs(j)-(3-x)*.85)<=.85},(i,j)=>abs(i)<=5&&abs(j+2.4-i*i*.17)<=.9]
const box=(x,y,w,h,k=.62)=>`M${x-w} ${y}C${x-w} ${y-h*k*1.25} ${x-w*k*1.25} ${y-h} ${x} ${y-h}S${x+w} ${y-h*k*1.25} ${x+w} ${y}S${x+w*k*1.25} ${y+h} ${x} ${y+h}S${x-w} ${y+h*k*1.25} ${x-w} ${y}Z`
const blend=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),max(0,min(1,k)))).toString(16).padStart(2,'0')).join('')

export function paint({c,at},t,now=t){
 if(t<.012)return
 const path=p=>typeof p==='string'?new Path2D(p):p,fill=(p,col)=>{c.fillStyle=col;c.fill(path(p))},line=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path(p))}
 const oval=(x,y,a,b,col,r=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,max(0,a),max(0,b),r,0,TAU);c.fill()}
 const clip=(p,fn)=>{c.save();c.clip(path(p));fn();c.restore()},faint=(a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=min(1,a);fn();c.restore()}
 const grad=(x,y,X,Y,...st)=>{const g=c.createLinearGradient(x,y,X,Y);st.forEach(([k,col])=>g.addColorStop(k,col));return g}
 c.lineJoin='round'
 // --- it keeps its balance on the light; one jet hiccups now and then
 const q=lapse(now,.80,2),live=sm(t,.52,.68),bye=stay(t,.80,.87,.95,1)
 const blink=max(stay(q,.045,.06,.068,.085),stay(q,.20,.21,.215,.23)),hic=stay(q,.31,.352,.375,.45),pain=stay(q,.315,.335,.47,.495),glad=max(stay(q,.53,.56,.73,.76),bye)
 const come=spring(t-ARRIVE,17,25),dy=-175*(1-come)+live*(2.1*sin(now*5.3)+1.1*sin(now*8.9+1))+9*hic-3*stay(q,.45,.51,.54,.63)-2.5*bye-1.8*glad*abs(sin(now*19))
 const dx=live*1.3*sin(now*3.7+.5),tilt=-.1+live*.035*sin(now*4.3+2)-.13*hic
 const half=SWEEP(t),shoot=ramp(t,.012,.045)
 const tips=[-1,1].map((d,i)=>({d,x:60+d*half+live*.7*sin(now*3.7),y:(d<0?75:64)+dy*(d<0?.92:.8)+live*1.2*sin(now*5.3-.9*i),p:1-(d<0?.72:.12)*hic}))
 // --- the two beams and the light they make on the floor
 for(const e of tips){
  const top=max(-30,e.y),end=mix(-12,FLOOR,shoot),w=e.p*(1+.07*sin(now*43+e.d))
  if(end>top){
   fill(`M${e.x-3.6*w} ${top}H${e.x+3.6*w}L${e.x+1.6*w} ${top+15}V${end}H${e.x-1.6*w}V${top+15}Z`,led)
   fill(`M${e.x-1.7*w} ${top}H${e.x+1.7*w}L${e.x+.7*w} ${top+15}V${end}H${e.x-.7*w}V${top+15}Z`,hot)
   for(let i=0;i<4;i++){const f=(now*2.1+i/4+(e.d>0?.13:0))%1,y=mix(top+10,end,f);faint(.85*sin(PI*f)*live,()=>oval(e.x,y,1.5*w,5,'#ffffff'))}
   if(shoot===1){const s=1+.12*sin(now*31+e.d*2);oval(e.x,FLOOR,8.5*w*s,1.5,royal);oval(e.x,FLOOR,6.5*w*s,1,led);oval(e.x,FLOOR,3.2*w,.6,hot)
    for(let i=0;i<4;i++){const f=(now*2.6+i*.25)%1,s2=i%2?1:-1;faint((1-f)*w,()=>oval(e.x+s2*(4+13*f),FLOOR-1-5*sin(PI*f),.9*(1-f*.6),.9*(1-f*.6),led))}}
  }
 }
 // --- the name: every tile turns over in the air, lands, and gives a little
 const tile=(b,fn)=>{const m=flight(b,t);if(m.u<=.5)return
  const x=t-b.start-TURN,sq=x>0?exp(-x*40)*sin(x*84)*.26:0,hop=glad*2.2*max(0,sin(now*19-b.to[0]*.05))
  at(m.x,m.y+m.h-hop,m.r,()=>{c.scale(m.w/b.to[2]*max(.03,-m.face)*(1+sq),m.h/b.to[3]*(1-sq));c.translate(-b.to[2],-2*b.to[3]);c.scale(b.k,b.k);fn(glyph[b.ch][1],b.k)})}
 for(let j=0;j<=4;j++)for(const b of TILES)tile(b,(d,k)=>{c.translate(0,DEPTH*(1-j/4)/k);const col=j===4?royal:j===0?'#081265':deep;fill(d,col);line(d,col,5.4/k)})
 for(const b of TILES)tile(b,(d,k)=>{fill(d,grad(0,0,0,100,[0,'#ffffff'],[.55,'#f3f7ff'],[1,'#cfdcfb']))})
 if(t<ARRIVE)return
 // --- ears: long blue limbs, a joint, a white cuff, a jet
 const hx=60+dx,hy=45+dy,co=cos(tilt),si=sin(tilt),H=(x,y)=>[hx+co*x-si*y,hy+si*x+co*y]
 const lag=175*(come-spring(t-ARRIVE-.02,17,25))
 for(const e of tips){
  const d=e.d,a=H(d*15,-23),b=H(d*(19-3*hic),-54-.10*lag+5*hic),p=[...a,...b,e.x,-9+dy*.95-.12*lag+4*hic,e.x,e.y]
  // The joint is dark rubber in navy with a lit side: plain black would vanish on a dark page.
  fill(strip(p,.80,.965,.62),grad(e.x-7.5,0,e.x+7.5,0,[0,'#6f8be8'],[.2,'#3a4fa6'],[.62,'#1c2a66'],[1,'#3d55b4']))
  for(const u of [.888,.911,.934])fill(strip(p,u,u+.009,.62),'#0d1640')
  const limb=strip(p,0,.87);fill(limb,grad(e.x-d*50,e.y-90,e.x+d*8,e.y,[0,'#5b86ff'],[.35,royal],[1,'#1530d6']))
  clip(limb,()=>{
   const edge=[],n=14;for(let i=0;i<=n;i++){const s=.10+.62*i/n,[x,y,u,v]=along(p,s),w=wide(s);edge.push([x+d*v*w*.56,y-d*u*w*.56])}
   const s=new Path2D();edge.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));c.lineCap='round';line(s,'#9dbbff',2.6)
   for(let i=0;i<7;i++){const [x,y]=along(p,.2+i*.095),on=.5+.5*sin(now*9-i*.9);oval(x,y,1.5,1.5,deep);oval(x,y,1.2,1.2,blend(led,'#e4fbff',on))}
  })
  at(e.x,e.y,0,()=>{
   const w=12
   fill(`M${-w} -10Q0 -13.4 ${w} -10V-2.2Q0 -5.6 ${-w} -2.2Z`,grad(-w,0,w,0,[0,'#ffffff'],[.6,'#eef3ff'],[1,'#a9bff2']))
   fill(`M${-w} -.8Q0 -4.2 ${w} -.8C${w} 4.4 ${-w} 4.4 ${-w} -.8Z`,led);oval(0,1,6*e.p,1.6,hot)
  })
 }
 // --- head: a white shell round a screen
 at(hx,hy,tilt,()=>{
  for(let j=0;j<5;j++)at(0,4.4-j*1.1,0,()=>fill(box(0,0,40,32),j===4?'#dbe6ff':blend(deep,royal,j/3)))
  fill(box(0,0,40,32),grad(-26,-32,22,32,[0,'#ffffff'],[.5,'#f2f6ff'],[1,'#a8bdf0']))
  fill(box(-3,1.2,34.8,27.6),'#8ea9ea');fill(box(-3.4,.8,33.8,26.8),visor)
  clip(box(-3.4,.8,33.8,26.8),()=>{
   fill('M-40 -4C-36 -20 -22 -27 -2 -27H4C-14 -24 -28 -16 -33 2Z','#1b3a9a');fill('M-38 -8C-33 -20 -22 -26.500 -6 -27C-20 -23.500 -29 -17 -34 -6Z','#5f8cf5')
   fill('M34 10C31 22 20 28 4 28.500C18 25 27 19 30 8Z','#0d1f5c')
  })
  const on=[sm(t,.505,.52),sm(t,.535,.56)],w=[0,blink,pain,glad];w[0]=max(0,1-blink-pain-glad)
  for(const d of [-1,1])at(-3.4+d*15,2.6,0,()=>{
   const wake=sm(t,.500+(d>0?.012:0),.515+(d>0?.012:0)),open=sm(t,.535+(d>0?.014:0),.555+(d>0?.014:0))
   for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    let lit=0;for(let m=0;m<4;m++)if(w[m]>0&&FACE[m](i,j,d))lit+=w[m]
    lit=min(1,wake*mix(FACE[1](i,j)?1:0,lit,open));if(lit<.03&&i*i+j*j>38)continue
    oval(i*2,j*2,mix(.5,.95,lit),mix(.5,.95,lit),blend('#0b1a66',led,lit))
   }
  })
 })
 // --- the bow is the pair of little wings that comes out when it hovers
 const tie=spring(t-.52,30,46);if(tie>0){const [x,y]=H(0,43.5);at(x,y,tilt*.4,()=>{
  for(const d of [-1,1])at(d*3.4,0,-d*(.10+.17*live*sin(now*21+(d>0?.4:0))),()=>{
   fill('M0 -2.6L15.500 -9C18.500 -10 21 -8 21 -5V5C21 8 18.500 10 15.500 9L0 2.6Z',deep)
   fill('M0 -3.6L15.500 -10C18.500 -11 21 -9 21 -6V-1.6H0Z','#7fd9ff');fill('M0 -.6H21V4C21 7 18.500 9 15.500 8L0 1.6Z',royal)
  },d*max(.05,tie),1)
  oval(0,.8,3.5,3.5,deep);oval(0,-.4,3.4,3.4,white)
 })}
}
const num=v=>v.toFixed(3)
// The same without WebGL: ten tiles, cut and turned.
export function enter2d(c,from,to,k,light){
 const t=k*overlap,u=c.canvas.width/192
 c.save();c.scale(u,u);c.translate(36,11)
 for(const b of TILES){const m=flight(b,t);if(m.u>=.5)continue
  c.save();c.translate(m.x,m.y);c.rotate(m.r);c.scale(max(.02,m.face),1)
  c.drawImage(from,(b.from[0]-b.from[2]+36)*u,(b.from[1]-b.from[3]+11)*u,b.from[2]*2*u,b.from[3]*2*u,-m.w,-m.h,m.w*2,m.h*2)
  if(abs(b.from[0]-60)<SWEEP(t)+8&&t>.05){c.strokeStyle='#1fb8ff';c.lineWidth=.8;c.globalAlpha=.8;c.strokeRect(-m.w,-m.h,m.w*2,m.h*2)}
  c.restore()}
 c.restore();c.drawImage(to,0,0)
}
export const shader=`
vec4 astroLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec3 c=a.rgb/max(a.a,.001);
 // smooth plastic: soft on the side of the lamp, and lit from below by its own jets
 vec2 g=slope(tex,uv,2.2)*.8+slope(tex,uv,3.6)*.7;
 float dark=1.-smoothstep(.05,.16,max(c.r,c.b)),glowing=smoothstep(.45,.75,c.g-c.r);
 float up=dot(g,normalize(vec2(-.55,-.83))),low=dot(g,vec2(0.,1.));
 c+=(1.-dark)*(1.-glowing)*(vec3(.16,.18,.22)*sat(up*1.2)+vec3(-.02,.13,.22)*sat(low*.9)*smoothstep(1.,.35,uv.y));
 if(light)c*=mix(vec3(.72,.80,.96),vec3(1.),smoothstep(.45,.9,textureLod(tex,uv,2.8).a));
 a.rgb=c*a.a;
 // whatever is a lamp shines into the air around it
 float glow=0.;
 for(int i=0;i<2;i++){vec4 b=textureLod(tex,uv,3.2+1.6*float(i));glow+=max(0.,min(b.g,b.b)-b.r-.05*b.a)*(i==0?.75:1.05);}
 return energy(a,light?vec3(.10,.55,1.):vec3(.02,.38,1.),glow*(light?.42:.62));
}
const vec4 astroTo[10]=vec4[10](${TILES.map(b=>`vec4(${b.to.map(num).join(',')})`).join(',')});
vec4 astroCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=astroLayer(liveMap,uv,t);
 if(t>.262)return live;
 float reach=mix(3.,67.,smoothstep(.045,.145,t)),swept=smoothstep(0.,1.5,reach-abs(p.x-60.))*step(.045,t);
 float across=smoothstep(0.,4.,150.*smoothstep(.085,.135,t)-abs(p.x-60.)),jolt=1.6*(smoothstep(.03,.045,t)-smoothstep(.05,.11,t));
 vec4 old=vec4(0.);float heat=0.;
 for(int i=0;i<10;i++){
  bool low=i>3;float n=float(low?i-4:i),mid=low?2.5:1.5;
  float u=sat((t-(low?.150+.011*abs(n-mid):.172+.013*abs(n-mid)))/${num(TURN)});
  if(u<.5){
   vec2 sc=low?vec2(-20.+32.*n,133.):vec2(-12.+48.*n,37.),sh=vec2(low?16.:24.,48.);
   float s=sin(3.14159*u),r=(n<mid?-.35:.35)*s;
   vec2 v=p-vec2(mix(sc.x,astroTo[i].x,u),mix(sc.y,astroTo[i].y,u*u)-(low?22.:30.)*s),h=mix(sh,astroTo[i].zw,u);
   v=vec2(cos(r)*v.x+sin(r)*v.y,cos(r)*v.y-sin(r)*v.x);v.x/=max(.02,cos(3.14159*u));
   vec2 d=h-abs(v);
   if(min(d.x,d.y)>=0.){
    old=textureLod(prevMap,(sc+v*sh/h+vec2(36.,11.+jolt))/192.,0.);
    float face=low?-v.y:v.y,inner=d.y+step(face,0.)*99.;
    heat=max(exp(-d.x*1.1)*max(swept,step(.001,u)),exp(-inner*1.1)*max(across,step(.001,u)))*step(max(abs(p.x-60.),0.),93.);
    heat*=1.-.4*u;
   }
  }
 }
 old=energy(old,light?vec3(.10,.50,1.):vec3(.25,.80,1.),heat*.85*(1.-smoothstep(.19,.25,t)));
 return live+old*(1.-live.a);
}
`
