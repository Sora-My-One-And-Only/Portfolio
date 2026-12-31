// Control, second version: the red hotline as a rabbit. Its receiver floats upside down, the two ends are the ears; the pyramid of the Board brings it and takes it away.
// Telephone, coiled cord, cast letters, black stone, rubble: Blender, paint/control_set.py; put together in paint/control_pack.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,sprites,put,chip} from '../kit.js'
import {table} from '../tables/control.js'
export const maps={sheet:new URL('../../../assets/marks/control.webp',import.meta.url).href}
export const notes={
 idea:'那部直通董事会的红色热线电话就是兔子：听筒倒过来浮在座上，两头翘起来成了耳朵，右边那只耷拉着，卷曲的电话线从那里垂下来，在下巴底下打成蝴蝶结，坠着一枚黑色倒金字塔。拨号盘的位置是一块光板，两颗十字螺丝当眼睛，红色指示灯当鼻子，号码卡当门牙。旧标志先被黑石条一行一行涂掉，像局里的机密文件；石条往中间一缩，正好叠成倒金字塔，金字塔升走，电话从后面浮出来。字是带模板缝的清水混凝土，每个字分三层楼，从四面八方飞来，先悬停一下，再一层层砸进位置；最后一根石条留下来当 STUDIO。停住以后电话会响：指示灯亮，耳朵弹起来，螺丝转四分之一圈，周围浮着的水泥块被推开；隔一会儿某层楼自己挪开一截，露出红光，再挪回去。离场时金字塔从上面降下来，把水泥、字和电话全都吸进塔尖，再升走。',
 research:'控制讲的是一座会自己改变形状的混凝土大楼，里面的人用一部红色热线电话听董事会说话；董事会的样子是一座倒着的黑色金字塔。局里的文件到处是涂黑的长条。主角最常用的能力，是把墙上的水泥块扯下来、悬在身边、再扔出去。标题是很粗的白色几何体字，这里没有照着写，改成了楼里那种清水混凝土。',
 sources:['https://controlgame.com/','https://store.steampowered.com/app/870780/Control_Ultimate_Edition/']
}
export const overlap=.150
export const legibleAt=.475
export const rest=.62
const {sin,cos,PI,abs,exp,max,min,pow,floor}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
const SZ=1.37,BASE=704,WIDE={S:100,O:104,R:100,A:108},X0={};{let x=400-436*SZ/2;for(const k of 'SORA'){X0[k]=x;x+=(WIDE[k]+8)*SZ}}
const SLABS=[];for(const k of 'SORA')for(let i=0;i<3;i++)SLABS.push({k,i,key:k+i,x:X0[k]+WIDE[k]*SZ/2,y:BASE-(i+.5)*33.34*SZ,j:SLABS.length})
const LAND=j=>.328+.0125*j,ROWS=22,PITCH=32.75,TIP=[400,214]
const ROCK=[['rub0',118,322,1,1],['rub1',92,186,.95,0],['rub2',166,452,.9,1],['rub3',640,306,.95,0],['rub4',722,474,.80,1],['rub2',398,142,.62,0],['rub1',652,452,.6,0]]
const MOVES=[['A1',15,0],['O2',0,-12],['S2',-15,0],['R2',0,-12],['A2',14,0],['S1',-13,0]]
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.08),day=T.light
 const b=(f,p)=>(first?0:sin(w*f+p)-sin(p))*calm,settled=first?0:S(w,0,.9)*calm
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.36)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const puff=(x,y,age,life,s,k=0,dx=0,dy=-14)=>{if(age<=0||age>=life)return;const q=age/life;chip(c,spr,k%2?'d2':'d1',x+dx*out(q,2),y+dy*q,s*(.30+.80*out(q,2)),k*1.7+q*.6,.75*S(q,0,.08)*pow(1-q,1.5))}
 // ==== it rings
 const P=2.6,q=first?-1:since(now,rest+1.02,P),turns=first?0:floor(max(0,now-rest-1.02)/P),lit=first?bump(t,.482,.575):q<0?0:(S(q,0,.04)*(1-S(q,.24,.34))+S(q,.42,.46)*(1-S(q,.66,.80)))*calm
 const hop=first?bump(t,.482,.545):q<0?0:(bump(q,0,.40)+.8*bump(q,.42,.84))*calm,push=first?0:q<0?0:(S(q,0,.10)*(1-S(q,.5,1.5)))*calm
 // ==== the storeys: which one has moved
 const q2=first?-1:since(now,rest+.26,1.3),mv=first||q2<0?null:MOVES[floor((now-rest-.26)/1.3)%MOVES.length],mk=mv?(S(q2,0,.085)-S(q2,.74,.825)+.10*hit(q2,.075,.03,46))*calm:0
 // ==== goodbye: everything goes up into the tip
 const suck=(L0,d,x,y,turn,swing)=>{const m=ramp(L,L0,L0+d),k=m*m*(1.6-.6*m);return{m,x:lerp(x,TIP[0],k)+swing*sin(PI*k),y:lerp(y,TIP[1],k),s:pow(1-m,1.05),r:turn*m*m}}
 const pyr=first?0:-760+254*out(ramp(L,.02,.19),2.2)-290*pow(ramp(L,.745,.93),2)
 // ==== white light behind the pyramid
 if(!day){const a=first?S(t,.150,.205)*(1-S(t,.222,.268)):S(L,.06,.20)*(1-S(L,.76,.88));glow(400,first?300:60,first?430:400,.20*a,'206,218,255')}
 const rim=a=>{if(day||a<=.01)return;c.save();c.globalCompositeOperation='lighter';for(const [wd,al] of [[11,.07],[5,.13],[1.7,.42]])for(const d of [-1,1]){c.globalAlpha=a*al;c.lineWidth=wd;c.beginPath();c.moveTo(400+d*359,46);c.lineTo(400,716);c.strokeStyle=lin(c,400+d*359,46,400,716,[0,'rgba(190,204,240,.1)'],[.55,'rgba(206,218,255,.45)'],[1,'rgba(255,255,255,1)']);c.stroke()}c.restore()}
 if(L>0&&L<.935){c.save();c.translate(0,pyr);spr('pyr');rim(1);const m=ramp(L,.63,.84);if(m>0&&m<1){const y=742-760*m;c.globalCompositeOperation='lighter';for(const [wd,al] of [[22,.16],[9,.34],[2.6,.95]]){c.globalAlpha=al*S(m,0,.08);c.lineWidth=wd;c.strokeStyle=lin(c,400,y-90,400,y+230,[0,'rgba(255,40,20,0)'],[.26,'rgba(255,92,60,1)'],[.45,'rgba(255,34,16,.7)'],[1,'rgba(255,20,8,0)']);c.beginPath();c.moveTo(400,712);c.lineTo(400,44);c.stroke()}}c.restore()}
 // ---- rubble, first the pieces behind
 const rocks=front=>{for(let i=0;i<ROCK.length;i++){const [k,x,y,s,f]=ROCK[i];if(f!==front)continue;const a=.238+.013*i,m=first?ramp(t,a,a+.19):1;if(m<=0)continue;const e=out(m,2.6),far=max(1,Math.hypot(x-400,y-400)),px=x+(x-400)/far*20*push+b(1.9+.21*i,i)*9+(1-e)*(x-400)*.5,py=y+(y-400)/far*20*push+b(2.5+.17*i,i*2.1)*13+(1-e)*620,r=i*1.3+now*(.42+.13*(i%3))*(i%2?-1:1)+(1-e)*2.4,g=suck(.09+.012*i,.24,px,py,2.6*(i%2?-1:1),30*(i%2?-1:1));if(g.m<1)chip(c,spr,k,g.x,g.y,s*g.s,r+g.r,1)}}
 if(t>.236)rocks(0)
 // ---- the word
 const inPlace=j=>first?S(t,LAND(j)-.003,LAND(j)+.002):1
 for(let n=0;n<4;n++){
  const k='SORA'[n],a=(first?S(t,LAND(n*3+2)-.002,LAND(n*3+2)+.004):1)*(1-S(L,.07,.12));spr('pit'+k,a)
  if(mv&&mv[0][0]===k&&mk>0&&mv[2]){const y=BASE-2*33.34*SZ;c.save();c.globalAlpha=min(1,mk);c.fillStyle='#e02314';c.fillRect(X0[k]+(k==='O'?30:14),y-20,WIDE[k]*SZ-(k==='O'?60:46),24);c.restore()}
 }
 for(const o of SLABS){
  let x=0,y=0,r=0,s=1
  if(first){
   const z=LAND(o.j),m=ramp(t,z-.062,z-.012);if(m<=0)continue
   const an=-PI/2+(rnd(o.j,3)-.5)*4.4,e=out(m,2.8),sl=pow(ramp(t,z-.010,z),2),hx=cos(an),hy=sin(an);x=hx*(640*(1-e)+27*(1-sl));y=hy*(640*(1-e)+27*(1-sl));r=((rnd(o.j,5)-.5)*3.2)*(1-e)+(rnd(o.j,6)-.5)*.36*(1-sl);s=1+.45*(1-e)
   y+=2.6*SLABS.reduce((q,p)=>q+(p.j>o.j&&p.j<o.j+4?hit(t,LAND(p.j),.012,150):0),0)
  }else if(mv&&mv[0]===o.key){x=mv[1]*mk;y=mv[2]*mk}
  if(L>0){const n=(2-o.i)*4+[1,3,0,2][SLABS.indexOf(o)/3|0],g=suck(.13+.021*n,.27,o.x+x,o.y+y,(rnd(o.j,7)-.5)*5,(rnd(o.j,8)-.5)*150);if(g.m>=1)continue;x=g.x-o.x;y=g.y-o.y;r=g.r;s=g.s}
  put(c,spr,o.key,{x,y,r,s,o:[o.x,o.y]})
 }
 {const a=first?S(t,.470,.490):1-S(L,.06,.13);spr('shade',a)
  // the red light behind the slits wanders from letter to letter
  for(let n=0;n<4;n++){const k='SORA'[n],g=(first?S(t,.474+.008*n,.515+.008*n):1)*(1-S(L,.05,.12))*min(1,.74+.26*(first?sin(1.2-n*1.35):sin(w*4.2+1.2-n*1.35))+.3*lit);if(g>.01){const x=n?X0[k]-4*SZ:0;c.save();c.beginPath();c.rect(x,540,(n<3?X0['SORA'[n+1]]-4*SZ:800)-x,200);c.clip();spr('glow',g,'lighter');c.restore()}}}
 if(first)for(const o of SLABS){const e=t-LAND(o.j);if(e>0&&e<.07){const sd=o.k==='O'&&o.i===1?0:1;puff(o.x-WIDE[o.k]*.5,o.y+20,e,.062,.34,o.j,-26);puff(o.x+WIDE[o.k]*.5,o.y+20,e,.062,.34,o.j+1,26)}}
 if(mv&&q2<.6&&calm>.01){const o=SLABS.find(p=>p.key===mv[0]);for(const d of [-1,1])puff(o.x+d*46,o.y+24,q2-.07,.5,.26,d+2,d*16,10)}
 // ---- STUDIO: the bar that stays; what is written on it is uncovered
 {const g=suck(.36,.26,400,730,-1.6,40);if(g.m<1){const m=first?ramp(t,.404,.440):1,x=first?-820*pow(1-m,2.4)+4*hit(t,.440,.012,150):0;if(m>0){c.save();c.translate(g.x+x,g.y);c.rotate(g.r);c.scale(g.s,g.s);c.translate(-400,-730);spr('slat');const f=first?ramp(t,.447,.474):1;if(f<1){const X=300+floor(f*6.999)/6*200;c.beginPath();c.rect(X,714,506-X,33);c.clip();c.translate(0,730);spr('bar1')}c.restore()}}}
 // ==== the telephone
 const come=first?ramp(t,.222,.292):1,big=first?lerp(.40,1,back(come,.7)):1,on=!first||t>=.205
 if(on){
  const pull=ramp(L,.40,.66),gb=ramp(L,.47,.72),kb=gb*gb*(1.6-.6*gb),sway=3*b(1.9,.7)
  const rise=first?(t<.318?-36*(1-pow(ramp(t,.280,.318),2)):0)+5*hit(t,.318,.016,150)-15*hop:-(9*settled+6*b(3.3,.3))-17*hop,tilt=first?.10*(1-S(t,.262,.318))+.016*hit(t,.318,.022,120)+.02*hop:.026*b(2.2,.5)+.022*(q<0?0:bump(q,0,.40)-bump(q,.42,.84))*calm
  if(gb<1){
   c.save();if(gb>.45)c.imageSmoothingQuality='medium';c.translate(400,lerp(396,TIP[1],kb)+sway);c.scale(.93*big*pow(1-gb,1.5),.93*big*pow(1-gb,.85));c.translate(-400,-400)
   spr('body')
   for(const x of [357.8,439.2]){const a=PI/4+(first?-TAU*1.5*pow(1-ramp(t,.25,.41),2):0)+(first||q<0?0:PI/2*S(q,.04,.34)),X=()=>{c.beginPath();for(let i=0;i<4;i++){const g=a+i*PI/2,n=[cos(g),sin(g)],p=[-n[1],n[0]];c.moveTo(n[0]*2-p[0]*3.4,(n[1]*2-p[1]*3.4)*.94);c.lineTo(n[0]*12.6-p[0]*2.5,(n[1]*12.6-p[1]*2.5)*.94);c.lineTo(n[0]*14-p[0]*1.2,(n[1]*14-p[1]*1.2)*.94);c.lineTo(n[0]*14+p[0]*1.2,(n[1]*14+p[1]*1.2)*.94);c.lineTo(n[0]*12.6+p[0]*2.5,(n[1]*12.6+p[1]*2.5)*.94);c.lineTo(n[0]*2+p[0]*3.4,(n[1]*2+p[1]*3.4)*.94);c.closePath()}c.rect(-3.2,-3,6.4,6)};c.save();c.translate(x+.9,397.8);X();c.fillStyle='rgba(255,255,255,.70)';c.fill();c.translate(-.9,-.9);X();const G=c.createLinearGradient(-12,-12,12,12);G.addColorStop(0,'#030305');G.addColorStop(.6,'#0d0e12');G.addColorStop(1,'#34373e');c.fillStyle=G;c.fill();c.restore()}
   if(lit>.01){spr('lamp',min(1,lit),'lighter');glow(398.5,431.5,90,.42*lit,'255,44,26')}
   // the receiver: its cord is stretched between its end and the bow
   const ph=pull*pull*(1.6-.6*pull),cr=cos(tilt),sr=sin(tilt),hx=lerp(0,0,ph),hy=rise,topx=lerp(285*cr+50*sr-285,TIP[0]-685,ph),topy=lerp(285*sr-50*cr+50+hy,(TIP[1]-400)/max(.2,1)+200,ph)
   c.save();c.transform(1,0,-topx/364,1-topy/364,topx*560/364,topy*560/364);spr('coil');c.restore()
   if(ph<1){c.save();c.translate(lerp(400,TIP[0],ph),lerp(250+hy,TIP[1],ph));c.rotate(tilt);c.scale(pow(1-ph,1.1),pow(1-ph,.8));c.translate(-400,-250);spr('hand');c.restore()}
   if(ph<.02){c.save();c.beginPath();c.rect(292,240,46,50);c.rect(462,240,46,50);c.clip();spr('body');c.restore()}
   const bl=.03*b(3.3,1.1)+.05*(first?hit(t,.300,.03,90)+.6*hop:.5*hop);put(c,spr,'bowL',{r:-bl,o:[400,543]});put(c,spr,'bowR',{r:bl,o:[400,543]})
   put(c,spr,'fob',{r:.12*b(3.8,1)+.16*(first?hit(t,.300,.05,60)+hit(t,.45,.04,60)*.5:(q<0?0:exp(-q/.5)*sin(q*9))*calm),o:[400,562]});spr('knot')
   c.restore()
  }
 }
 if(t>.236)rocks(1)
 if(L>0){const e=bump(L,.63,.76);glow(400,TIP[1]+4,58,(day?.35:.7)*e,'255,52,30')}
 // ==== arriving: the old picture is struck out line by line; the bars draw together to the pyramid, and it leaves upwards
 if(first&&t<.275){
  const whole=S(t,.200,.212)
  if(whole<1)for(let i=0;i<ROWS;i++){
   const y=40+PITCH*(i+.5),a=.012+.086*rnd(i,31),m=ramp(t,a,a+.030);if(m<=0)continue
   const side=rnd(i,33)<.5?-1:1,x=side*830*pow(1-m,2.1)+(rnd(i,34)-.5)*18,k='bar'+i%2,z=S(t,.151+.0011*(ROWS-i),.184+.0009*(ROWS-i)),h=lerp(388,max(0,360*(1-(y-40)/680)),z)
   if(t<.15&&m<1||t<.14){c.fillStyle='rgba(0,0,0,.38)';c.fillRect(x+14,y+8,772,17)}
   if(h<=1)continue
   if(z<=0){c.save();c.translate(x,y);spr(k);c.restore()}
   else for(const d of [-1,1]){c.save();c.beginPath();c.rect(d<0?400-h-2:400,y-21,h+2,42);c.clip();c.translate(x*(1-z)-d*(388-h),y);spr(k);c.restore()}
  }
  if(whole>0){const m=ramp(t,.214,.270);c.save();c.translate(0,-790*m*m);spr('pyr',whole);rim(whole*S(t,.206,.222));c.restore()}
 }
}
export const shader=`
vec4 controlLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the bars lie on the old logo; when the last one has come nothing of it is left.
vec4 controlCut(vec2 uv,float t,vec2 p,float k){vec4 s=controlLayer(liveMap,uv,t),a=textureLod(prevMap,uv,0.);return s+a*(1.-s.a)*(1.-smoothstep(.134,.146,t));}`
