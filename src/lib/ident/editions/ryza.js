// Atelier Ryza, second version: a flask with two necks is the rabbit, four letters are bottles for the four elements, and everything that is needed for the next synthesis hangs around it in rings.
// Glass, brass, liquids, cauldron and ingredients: Blender, paint/ryza_set.py; put together in paint/ryza_pack.py. The pool in the cauldron is drawn by the shader, the old logo is stirred into it.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,fract,sprites,put,through} from '../kit.js'
import {table} from '../tables/ryza.js'
export const maps={sheet:new URL('../../../assets/marks/ryza.webp',import.meta.url).href}
export const notes={
 idea:'兔子是一只双颈蒸馏瓶：两根瓶颈就是耳朵，左耳进料，弯下来的右耳冒汽，两颗浆果浮在药水里就是眼睛。旧标志被掀进炼金大釜，用木棒搅两圈化开，蒸馏瓶就从釜心跳出来，落在黄铜支架上，铜管伸出去，挂出四个字母瓶，火、冰、雷、风四种药水从底下灌满。停住以后，圆环里的素材一样一样飞起来，从左耳掉进去，瓶里的药水就换成那种元素的颜色，右耳吐一口汽，对应的字母跟着亮。离场是调合失败：四样素材一股脑全倒进去，药水变浑、烧开、晃个不停，砰的一声冒出四色的烟，烟散了，地上只剩一颗毛栗子。',
 research:'莱莎的炼金工房讲的是一个乡下姑娘在秘密基地里学炼金术的夏天。素材按元素放进一个个相连的圆环，环亮了才能往下接；最后都要倒进大釜里，用长棒搅。火、冰、雷、风四种元素各有颜色。毛栗子（うに）是整个系列里到处都捡得到的东西，也是老玩笑。标题是细衬线的童话书字体，这里没有照着写，改成带卷头和水滴收笔的字，做成镶金边的玻璃瓶。',
 sources:['https://www.gamecity.ne.jp/atelier/ryza/','https://store.steampowered.com/app/1121560/Atelier_Ryza_Ever_Darkness__the_Secret_Hideout/']
}
export const overlap=.348
export const legibleAt=.475
export const rest=.62
const {sin,cos,PI,abs,exp,max,min,floor,sqrt,round}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
// ---- the cauldron: the pool is an ellipse; the shader knows the same numbers and the same way down
const CY=577.6,POT=[.076,.278,.070],potY=t=>{const a=1-ramp(t,0,POT[0]),b=ramp(t,POT[1],POT[1]+POT[2]);return 430*(a*a*a+b*b)}
const TURNS=1.25,STIR=[.112,.238]
// ---- the apparatus
const EL=['fire','ice','bolt','wind'],CH='SORA',X0=[93.4,221.9,373.7,543.1],SPOUT=[159.1,293.4,439.4,613.2],HY=497,SPAN=[[92,214],[219,368],[360,539],[538,711]],FULL=[523,526,521,528]
const NECK=[[318,58],[319.5,100],[326,148],[340,198],[357,244],[371,272]],EYES=[[361,322],[439,322],[400,354]],TOP=262
const PLACE=[[128,156],[96,342],[690,238],[706,404]],BIG=[1,1.02,1.02,1.12]
// what is thrown in, one after the other; between them the flask keeps the colour of the last one
const ORDER=[2,0,3,1],WAIT=.10,EVERY=1.5,GO=.08,FLY=.27,DOWN=.08,PLOP=GO+FLY+DOWN,AGAIN=1.04
const TRACK=[[[[46,7],[63,20],[58,35],[38,50],[21,66],[20,78]]],[[[13,28],[11,50],[14,74]],[[84,26],[88,50],[84,72]]],[[[27,6],[27,46],[28,84]],[[84,10],[66,34],[56,46]],[[74,60],[77,74],[70,84]]],[[[92,8],[78,38],[66,64],[58,82]],[[19,8],[30,36],[40,62]]]]
const along=(P,m)=>{const n=P.length-1,i=min(n-1,floor(clamp(m)*n)),k=clamp(m)*n-i;return[lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k)]}
const cordY=x=>700-36*((x-400)/292)**2,TAG=[212,287,362,438,513,588]
// the way of an ingredient: up out of its ring, over to the left ear, down the neck
const flight=(k,m)=>{const [x,y]=PLACE[k],s=m*m*(3-2*m)*.35+m*.65,cx=lerp(x,318,.55),cy=min(y-40,26);return[(1-s)*(1-s)*x+2*s*(1-s)*cx+s*s*318,(1-s)*(1-s)*y+2*s*(1-s)*cy+s*s*58]}
let front,SMOKE
// four colours of smoke that run into one another: a white and violet middle, a cloud of its own over every letter, and thin mist between them
const smoke=()=>{
 const P=[],put_=(K,x,y,vx,vy,s0,s1,a,l)=>P.push([K,x,y,vx,vy,s0,s1,a,l])
 for(let i=0;i<9;i++)put_('mist'+i%2,216+46*i,560-190*sin(PI*i/8)+40*rnd(i,1),(i-4)*7,-26,1.0,1.45,.002*i,.50)
 for(let i=0;i<15;i++){const a=i*2.39996,r=sqrt((i+.5)/15),x=400+138*r*cos(a),y=292+196*r*sin(a);put_(['puffw0','puffv1','puffw1','puffv0','puffw1'][i%5],x,y,(x-400)*.42,(y-330)*.24-16,.86+.36*rnd(i,1),1.22+.5*rnd(i,2),.002+.022*rnd(i,3),.36+.12*rnd(i,4))}
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=(SPAN[j][0]+SPAN[j][1])/2+[-34,30,0,-44,42][i],y=[606,598,552,548,560][i];put_('puff'+EL[j]+(2+(i+j)%2),x,y,(x-400)*.07,[2,-2,-40,-26,-30][i],.60+.22*rnd(i,j+5),.92+.30*rnd(i,j+9),.010+.012*j+.010*rnd(i,j),.38+.10*rnd(i,j+2))}
 // what lies further down is nearer, and comes last
 return P.slice(0,9).concat(P.slice(9).sort((p,q)=>p[2]-q[2]))
}
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.12),day=T.light,add=day?undefined:'lighter'
 const b=(f,p)=>(first?0:sin(w*f+p)-sin(p))*calm
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.36)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const lump=(k,x,y,s,r,a=1)=>put(c,spr,k,{x:x-400,y:y-400,s,r,a})
 const level=(x0,x1,y,a,ph,foot)=>{c.beginPath();c.moveTo(x0,foot);for(let i=0;i<=16;i++){const x=lerp(x0,x1,i/16);c.lineTo(x,y+a*(sin(x*.062+ph)+.5*sin(x*.031-ph*.7)))}c.lineTo(x1,foot);c.closePath()}
 // ==== which ingredient is on its way. When the logo leaves, nothing new begins, but what has left its ring arrives
 const left=now-(L>0?t-rest:0),started=!first&&left>=rest+WAIT,e=started?floor((left-rest-WAIT)/EVERY):-1,q0=started?since(left,rest+WAIT,EVERY):-1,q=q0>GO?q0+(now-left):q0
 const k=e<0?-1:ORDER[e%4],was=e<=0?1:ORDER[(e-1)%4],plop=q>PLOP?q-PLOP:-1,mixing=plop<0?0:ramp(plop,0,.17),hue=k<0||plop<0?was:k
 // ==== arriving, the cauldron
 const flaskY=first?(t<.234?700:lerp(560,0,back(ramp(t,.234,.316),1.15))):0,BOOM=.38,boom=L-BOOM,gone=L>BOOM+.035
 const murk=S(L,.20,.33),boil=S(L,.13,.30),shake=.013*sin(L*17)*S(L,.10,.34)
 const slosh=first?(t<.234?0:5*exp(-(t-.234)/.06))+[.504,.520,.536].reduce((s,a)=>s+(t>a?2.6*exp(-(t-a)/.03):0),0):(plop>=0?4.5*exp(-plop/.13):0)*calm+7*boil
 const lv=TOP+1.4*b(2.2,.4)-46*S(L,.18,.27)-150*ramp(L,.27,BOOM)**1.6
 // the ingredient that falls, and the berries that are the face
 const fallers=[],item=(k,m)=>{const s=BIG[k]*lerp(1,.40,S(m,.25,1)),[x,y]=flight(k,m);return[x,y,s,(k%2?-1:1)*TAU*.8*m]}
 let look=null
 if(q>GO&&q<PLOP){const m=ramp(q,GO,GO+FLY);if(m<1){const [x,y,s,r]=item(k,m);look=[x,y];fallers.push({k:'ing'+k,x,y,s,r,free:true})}else{const n=ramp(q,GO+FLY,PLOP),[x,y]=along(NECK,n**1.4);look=[x,y];fallers.push({k:'ing'+k,x,y,s:BIG[k]*lerp(.40,.34,n),r:(k%2?-1:1)*TAU*(.8+.3*n)})}}
 const away=i=>i===k&&q>GO&&q<AGAIN,toss=[0,.03,.06,.09]
 if(L>0)for(let i=0;i<4;i++){if(away(i))continue;const m=ramp(L,.02+toss[i],.15+toss[i]);if(m>0&&m<1){const [x,y,s,r]=item(i,m);fallers.push({k:'ing'+i,x,y,s,r,free:true})}else if(m>=1){const n=ramp(L,.15+toss[i],.205+toss[i]);if(n<1){const [x,y]=along(NECK,n**1.4);fallers.push({k:'ing'+i,x,y,s:BIG[i]*lerp(.40,.34,n),r:n})}}}
 // ==== light behind it
 const lit=first?S(t,.24,.31):1-S(L,.18,.33),word=i=>first?S(t,.405+.010*abs(i-1.5),.48):1-S(L,.20,.36)
 if(!gone){
  const a=(day?.30:.80)*lit;c.save();c.translate(0,flaskY);if(mixing<1&&plop>=0){spr('halo'+EL[was],a*(1-mixing),add);spr('halo'+EL[k],a*mixing,add)}else spr('halo'+EL[hue],a*(1+.06*b(2.7,0)),add);c.restore()
  spr('haloW',(day?.26:.62)*word(1),add)
 }
 if(first&&t<.37){
  const Y=potY(t);if(Y<424){
   if(!front){front=new Path2D();front.moveTo(-10,552);for(let i=0;i<=40;i++){const x=110+580*i/40,z=(x-400)/290;front.lineTo(x,552+114*sqrt(max(0,1-z*z)))}front.lineTo(810,552);front.lineTo(810,1400);front.lineTo(-10,1400);front.closePath()}
   c.save();c.translate(0,Y);spr('pot')
   {const m=ramp(t,.080,.112),o=ramp(t,.216,.243);if(m>0&&o<1){const th=TAU*TURNS*(S(t,...STIR)-1)-.1,x=400+150*cos(th)+70*o*o,y=CY+64*sin(th),dy=-540*((1-m)**2+o*o);c.save();c.beginPath();c.rect(0,-200,800,y+206);c.clip();put(c,spr,'stick',{x:x-400,y:y-392+dy,r:-(x-400)*.0011});c.restore();c.save();c.translate(x,y+3);c.scale(.34,.60);spr('men',.75*S(m,.8,1)*(1-S(o,0,.2)));c.restore()}}
   c.restore()
  }
 }
 // ==== the flask
 const flask=()=>{
  c.save();c.translate(0,flaskY)
  spr('coilL');spr('coilR')
  c.save();level(266,624,lv,.9+slosh,now*8,470);c.clip()
  if(plop>=0&&mixing<1&&L<=0){spr('liq'+EL[was],.97);const r=30+230*out(mixing,2);through(c,x=>{x.fillStyle=rad(x,371,282,r,[0,'#fff'],[.62,'#fff'],[1,'rgba(255,255,255,0)']);x.fillRect(371-r,282-r,2*r,2*r)},x=>{x.globalAlpha=.97;x.drawImage(img,...table['liq'+EL[k]])})}
  else spr('liq'+EL[hue],.97)
  if(murk>0)spr('liqmurk',murk)
  c.restore()
  // bubbles
  for(let i=0;i<9+(boil>0?16:0);i++){const P=i<9?.62+.5*rnd(i,1):.16+.10*rnd(i,1),m=fract(now/P+rnd(i,2)),y=lerp(404-14*rnd(i,3),max(lv,232)+4,m**1.15),span=i<9?62:74,x=400+(rnd(i,4)-.5)*2*span*(.55+.45*sin(PI*clamp((y-226)/190)))+3*sin(now*5+i*2),s=(.24+.32*rnd(i,5))*(.7+.4*m)*(i<9?1:1.3*boil);c.save();c.translate(x-400*s,y-400*s);c.scale(s,s);spr('bub',(first?S(t,.27,.33):1)*S(m,0,.12)*(1-S(m,.92,1))*(i<9?.9:boil));c.restore()}
  // what falls down the neck
  for(const f of fallers)if(!f.free)lump(f.k,f.x,f.y,f.s,f.r)
  // the face: two plums and a berry that float
  const gx=look?clamp((look[0]-400)/300,-1,1)*7*bump(q,GO,PLOP+.05):0,gy=look?clamp((look[1]-322)/260,-1,1)*5*bump(q,GO,PLOP+.05):0
  EYES.forEach(([X,Y],i)=>{
   const at=.452+.016*i;let x=X,y=Y,s=i<2?1.10:1.15,r=0
   if(first){if(t<at)return;const m=ramp(t,at,at+.052);if(m<1){const z=m*m;if(z<.34){x=318;y=lerp(-40,58,z/.34)}else [x,y]=along(NECK,(z-.34)/.66);s=.9;r=m*3}else{const n=t-at-.052,g=1-exp(-n/.016)*cos(n*62);x=lerp(371,X,min(1.06,g));y=lerp(272,Y,g)+16*bump(n,0,.05);r=.5*exp(-n/.03)*sin(n*50);s*=lerp(.85,1,ramp(n,0,.03))}}
   else{x+=gx+2.2*b(1.9,i*1.3)+(plop>=0?9*hit(plop,0,.13,26)*(i===0?-1:i===1?.7:.2):0)*calm+boil*11*sin(L*17+i*2);y+=gy+3.0*b(2.6,i*1.7)+(plop>=0?7*hit(plop,.01,.14,24)*(i===2?1:.8):0)*calm+boil*9*sin(L*16+i*1.4)-20*murk;r=.10*b(1.7,i)+.5*boil*sin(L*13+i)}
   if(i<2)put(c,spr,'eye',{x:x-361,y:y-322,s,r,o:[361,322]});else put(c,spr,'nose',{x:x-400,y:y-354,s,r,o:[400,354]})
  })
  // the surface, then the glass over everything
  if(lv>234){const h=79*sqrt(max(.05,1-((322-lv)/92)**2))/sqrt(1-((322-TOP)/92)**2);c.save();c.translate(400,lv);c.scale(h/92,.62+.05*slosh);c.rotate(.004*slosh*sin(now*30));spr('men',(day?.75:.62)*(1-murk*.6));c.restore()}
  spr('side',day?.95:.42,add);spr('mirror',day?.95:.92,add);spr('hoopL');spr('hoopR');spr('hub')
  c.restore()
 }
 // ==== the letters
 const letter=i=>{
  const ch=CH[i],a=.348+.010*abs(i-1.5),v=t-a;if(first&&v<=0)return
  const fi=first?PI/2*exp(-v/.021)*cos(v*92):0,sy=max(.03,cos(fi)),near=q>.55&&k===i?bump(q,.55,.98)*calm:0,ft=.402+.008*abs(i-1.5),m=first?S(t,ft,ft+.080):1
  const y=lerp(668,FULL[i],m)-1.5*b(1.9+.15*i,i*1.3)-9*near-16*S(L,.18,.34),am=.8+(first?6*bump(t,ft,ft+.10)+4*hit(t,ft+.08,.03,60)**2:0)+3.2*near+3*boil
  c.save();c.translate(0,HY);c.scale(1,sy);c.translate(0,-HY)
  if(m>0){
   const [x0,x1]=SPAN[i],ph=now*7+i*2;c.save();level(x0,x1,y,am,ph,672);c.clip();spr('l'+ch);if(near>0)spr('l'+ch,.34*near,'lighter');c.restore()
   c.save();c.beginPath();for(let j=0;j<=16;j++){const x=lerp(x0,x1,j/16);c.lineTo(x,y+am*(sin(x*.062+ph)+.5*sin(x*.031-ph*.7)))}for(let j=16;j>=0;j--){const x=lerp(x0,x1,j/16);c.lineTo(x,y+3.2+am*(sin(x*.062+ph)+.5*sin(x*.031-ph*.7)))}c.closePath();c.clip();spr('l'+ch,.85,'lighter');c.restore()
   TRACK[i].forEach((P,n)=>{for(let j=0;j<2;j++){const id=i*7+n*3+j,z=fract(now/(.75+.5*rnd(id,1))+rnd(id,2)),[px,py]=along(P,z),x=X0[i]+px*1.46+2*sin(now*6+id),yy=655-py*1.46;if(yy<y+4)continue;const s=(.17+.15*rnd(id,3))*(1+.6*near);c.save();c.translate(x-400*s,yy-400*s);c.scale(s,s);spr('bub',S(z,0,.15)*(1-S(z,.85,1)));c.restore()}})
  }
  spr('m'+ch,day?.85:.95,add);spr(ch);c.restore()
 }
 // ==== the brass stand
 const stand=()=>{
  const m=first?out(ramp(t,.300,.348),3):1;if(m>0){c.save();c.beginPath();c.rect(400-234*m,440,468*m,64);c.clip();spr('pipe');c.restore()}
  for(let i=0;i<4;i++){const a=.314+.010*abs(i-1.5),m=first?back(ramp(t,a,a+.030),1.4):1;if(m>0){c.save();c.translate(SPOUT[i]-SPOUT[0],0);c.beginPath();c.rect(SPOUT[0]-20,450,40,14+50*m);c.clip();spr('drop');c.restore()}}
 }
 const taps=()=>{for(let i=0;i<4;i++){const a=.366+.008*i,m=first?back(ramp(t,a,a+.03),1.8):1;if(m>0)put(c,spr,'tap',{x:SPOUT[i]-400,y:74,s:.86*m,r:.4+i*.7+(first?TAU*1.25*(1-S(t,.392,.45)):0)+(k===i?TAU*.5*S(q,.52,.72):0)*calm+boil*2.4*S(L,.15,.38)*(i%2?1:-1)})}}
 // ==== the bow, the cord with six tags, the rings
 const bow=()=>{const o=[400,447],a=.354;if(first&&t<=a)return
  {const m=first?back(ramp(t,.372,.420),1.5):1;if(m>0)put(c,spr,'ends',{o,s:[lerp(.5,1,m),m*(1+.02*b(3.1,1))],r:.030*b(2.3,.3)+.05*boil*sin(L*15)})}
  for(const [K,d] of [['bowL',-1],['bowR',1]]){const m=first?back(ramp(t,.362+.004*d,.408+.004*d),1.9):1;if(m>0)put(c,spr,K,{o,s:[m,lerp(.55,1,m)*(1+.018*b(2.9,d))],r:d*(first?.5*(1-m):.026*b(2.5,.8+d)+.05*boil*sin(L*16+d))})}
  put(c,spr,'knot',{o,s:first?back(ramp(t,a,a+.026),2.2):1})}
 const cord=()=>{const m=first?ramp(t,.384,.424):1;if(m<=0)return;const v=t-.424,sag=first?(v<0?.16:1-.84*exp(-v/.016)*cos(v*95)):1+.04*b(2.1,.5);c.save();c.beginPath();c.rect(0,600,104+596*m,200);c.clip();c.translate(0,662+(boom>.02?6800*(boom-.02)**2:0));c.scale(1,sag);c.translate(0,-662);spr('cord');c.restore()
  TAG.forEach((X,i)=>{const at=.412+.009*(5-i),m=first?ramp(t,at,at+.052):1;if(m<=0)return;const f=boom-.012*i,x=lerp(108,X,out(m,2)),v=t-at-.052;let r=first?(m<1?-.55*sin(PI*min(1,m*1.2))*.9:.42*exp(-v/.030)*sin(v*70+PI)):.060*b(2.7+.17*i,i*.9)+.05*b(1.3,i*2)+.16*boil*sin(L*16+i),y=cordY(x)*(first?1:1)+27+(first?(sag-1)*(cordY(x)-662):.04*b(2.1,.5)*(cordY(x)-662)),X_=x,a=1
   if(f>0){X_+=(i-2.5)*420*f;y+=-620*f+7600*f*f;r+=(i%2?1:-1)*7*f;if(y>900)return}
   put(c,spr,'tag'+i,{x:X_-400,y:y-400,r,o:[400,374],a})})}
 const rings=()=>PLACE.forEach(([X,Y],i)=>{
  const a=.372+.014*i,m=first?back(ramp(t,a,a+.060),1.6):1,z=S(L,.13+toss[i],.27+toss[i]);if(m<=0||z>=1)return
  const mine=k===i,spin=(first?-7*(1-S(t,a,a+.13)):w*[.85,.66,.98,.74][i])*(i%2?-1:1)+(mine?PI*S(q,GO-.06,GO+.22)+PI*S(q,AGAIN-.05,AGAIN+.16):0)+3.4*z*(i%2?-1:1),x=X+2.5*b(1.5,i),y=Y+5*b(1.8+.13*i,i*1.6),s=m*(1-z)**.6*(1+.10*(mine?bump(q,GO-.08,GO+.14):0))
  const A=((spin%PI)+PI)%PI,f=round((A*180/PI-4)/15),af=(f*15+4)*PI/180,g=clamp(abs(cos(A))/max(.09,abs(cos(af))),.6,1.5);lump('ring'+(((f%12)+12)%12),x,y,[s*g,s],0)
  let n=first?back(ramp(t,a+.050,a+.098),2):away(i)?0:L>.02+toss[i]?0:1;if(mine&&q>=AGAIN)n=back(ramp(q,AGAIN,AGAIN+.13),2)
  if(mine&&q>0&&q<=GO)n=1+.12*bump(q,0,GO*1.4)
  if(n>0)lump('ing'+i,x,y+2*b(2.6,i),BIG[i]*n*.86*m,.16*b(1.4,i*1.1)+(first?(1-n)*2:0))
 })
 // ==== steam out of the right ear
 const MX=603,MY=160,steam=()=>{
  const go=first?S(t,.54,.62):1-S(L,.10,.2);for(let i=0;i<4;i++){const P=.92,m=fract(now/P+i/4),s=.10+.20*m,x=MX+12*S(m,0,.25)+34*m+7*sin(now*2+i*2),y=MY+14*S(m,0,.2)-104*S(m,.12,1)*m-4;lump('mist'+i%2,x,y,s*1.25,m*1.1+i,go*(day?.80:.50)*S(m,0,.18)*(1-S(m,.40,1)))}
  if(q>.50&&q<.95)for(let i=0;i<4;i++){const m=ramp(q,.50+.035*i,.80+.05*i);if(m<=0||m>=1)continue;const z=out(m,2.2);lump('puff'+EL[k]+(2+i%2),MX+10+z*(24+11*i),MY+10*bump(m,0,.3)-z*(66+16*i)+10,(.12+.26*z)*(1-.12*i),i*1.3+m,(day?1:.85)*(1-S(m,.42,1))*calm)}
 }
 // ==== all of it, from the back to the front
 if(!gone){
  c.save();c.translate(400,700);c.rotate(shake);c.translate(-400,-700+(boil>0?-3*abs(sin(L*17))*boil:0))
  rings()
  if(!first||t>.29){if(!gone)cord();stand();for(let i=0;i<4;i++)letter(i);taps()}
  if(!first||t>.234){
   const under=first&&t<.320;if(under){const Y=CY+potY(t);c.save();c.beginPath();c.rect(-10,-500,820,500+Y);c.ellipse(400,Y,126,36,0,0,PI);c.clip()}
   flask()
   if(under){c.restore();const Y=CY+potY(t),m=ramp(t,.234,.316);c.save();c.translate(400,Y+4);c.scale(1.45+.35*m,1.6);spr('men',.8*(1-S(m,.55,1)));c.restore()
    for(let i=0;i<16;i++){const m=ramp(t,.236+.018*rnd(i,1),.326+.03*rnd(i,2));if(m<=0||m>=1)continue;const d=i%2?1:-1,x=400+d*(70+60*rnd(i,3)+90*m*rnd(i,4)),h=90+190*rnd(i,5),y=Y+16-4*h*m*(1-m)+20*m;lump('beadice',x,y,.35+.75*rnd(i,6),0,1-S(m,.9,1))}}
  }
  if(!first||t>.34)bow()
  for(const f of fallers)if(f.free)lump(f.k,f.x,f.y,f.s,f.r)
  if(!first||t>.52)steam()
  c.restore()
 }else if(L<BOOM+.30){cord()}
 if(first&&t<.37&&potY(t)<424){const Y=potY(t);glow(400,CY+Y,240,(day?.16:.34)*S(t,.20,.24)*(1-S(t,.27,.33)),'120,224,255');c.save();c.translate(0,Y);c.clip(front);spr('pot');c.restore()}
 // ==== it was too much: four colours of smoke, and what is left of it
 if(L>.16){
  for(let i=0;i<7;i++){const m=ramp(L,.16+.030*i,.36+.030*i);if(m<=0||m>=1)continue;const r=i%2;lump('puffv'+r,(r?MX+6+40*m:318-14*m)+6*sin(i*3),(r?MY+8:58)-(r?70:30)*m,.10+.24*out(m,2),i+m,S(m,0,.2)*(1-S(m,.5,1)))}
 }
 if(boom>0){
  glow(400,330,330,(day?.35:.55)*bump(boom,-.02,.14),'255,238,214')
  if(!SMOKE)SMOKE=smoke()
  const P=SMOKE
  for(let i=0;i<P.length;i++){const [K,x,y,vx,vy,s0,s1,a,l]=P[i],m=ramp(boom,a,a+l);if(m<=0||m>=1)continue;const z=out(m,3);lump(K,x+vx*z,y+vy*z-46*m*m,lerp(s0*.40,s0,out(ramp(m,0,.14)))+(s1-s0)*z,(rnd(i,7)-.5)*2.4+(i%2?1:-1)*.45*z,(1-S(m,.30+.2*rnd(i,3),1))*min(1,m*16)*(i<9?.40:1))}
 }
 {const f=L-(BOOM+.06);if(f>0){
  // a chestnut falls out of the smoke, bounces twice and rolls to a stop
  const F=644,T1=.150,T2=.135,T3=.075;let y,x,r;if(f<T1){const m=f/T1;y=lerp(330,F,m*m);x=lerp(400,418,m);r=m*1.6}else if(f<T1+T2){const m=(f-T1)/T2;y=F-86*4*m*(1-m);x=lerp(418,446,m);r=1.6+m*2.2}else if(f<T1+T2+T3){const m=(f-T1-T2)/T3;y=F-22*4*m*(1-m);x=lerp(446,460,m);r=3.8+m*1.0}else{const m=f-T1-T2-T3;y=F;x=460+18*(1-exp(-m/.045));r=4.8+1.1*(1-exp(-m/.045))}
  const sh=clamp(1-(F-y)/300);c.save();c.translate(x,F+33);c.scale(1,.20);c.fillStyle=rad(c,0,0,46,[0,`rgba(10,8,20,${.55*sh*S(f,.03,.10)})`],[1,'rgba(10,8,20,0)']);c.fillRect(-46,-46,92,92);c.restore()
  lump('ing0',x,y,1,r,S(f,0,.02))}}
}
export const shader=`
vec4 ryzaLayer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the old logo tips back like a board and lies down in the cauldron, then it is stirred until nothing of it is left.
float ryzaPot(float t){float a=1.-clamp(t/${POT[0]},0.,1.),b=clamp((t-${POT[1]})/${POT[2]},0.,1.);return 430.*(a*a*a+b*b);}
vec4 ryzaOld(vec2 P,float a){float c=cos(a),s=sin(a);P=vec2(c*P.x+s*P.y,-s*P.x+c*P.y);vec2 b=vec2(400.+P.x,400.-P.y)/800.;return textureLod(prevMap,clamp(b,0.,1.),0.)*step(0.,min(min(b.x,b.y),min(1.-b.x,1.-b.y)));}
vec4 ryzaCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=ryzaLayer(liveMap,uv,t);vec2 q=uv*800.;float dy=ryzaPot(t),cy=${CY}+dy;
 // the pool: light turns in it
 vec2 e=(q-vec2(400.,cy))/vec2(291.,142.);float r=length(e),go=smoothstep(${STIR[0]},${STIR[1]},t),st=${(TAU*TURNS).toFixed(4)}*go,aw=2.6*log(r+.12)+st*1.15+t*5.;
 vec2 g=vec2(cos(aw)*e.x-sin(aw)*e.y,sin(aw)*e.x+cos(aw)*e.y);float n=noise(g*2.7+3.)*.58+noise(g*6.1+17.)*.42,m2=smoothstep(.50,.78,n);
 vec3 pool=mix(vec3(.015,.13,.34),vec3(.07,.50,.78),smoothstep(.18,.74,n));pool=mix(pool,vec3(.62,.95,1.),m2*.72);pool+=vec3(.30,.62,.66)*exp(-r*r*5.)*(.25+.75*go);pool*=mix(1.,.40,smoothstep(.62,1.,r));pool+=vec3(.5,.7,.8)*.22*smoothstep(.55,.98,-e.y)*smoothstep(1.,.93,r);
 float in_=1.-smoothstep(.985,1.,r);vec4 w=vec4(min(pool,vec3(1.)),1.)*in_;
 // the old logo as a board that falls backwards about its middle
 float m=pow(clamp((t-.020)/.086,0.,1.),1.7),C=mix(1.,.4814,m),Z=sqrt(max(0.,1.-C*C)),z=mix(1.,.53,m),my=mix(400.,cy,m),Y=(my-q.y)/z,D=Y/max(.05,C-Y*Z/2600.),pr=1./(1.+D*Z/2600.),X=(q.x-400.)/z/pr;
 vec2 P=vec2(X,D);float rr=length(P)/540.,an=st*(1.30-.80*min(rr,1.)),sm=.052*smoothstep(${STIR[0]},.170,t);
 vec4 a=(ryzaOld(P,an)*1.4+ryzaOld(P,an-sm)*1.3+ryzaOld(P,an-2.*sm)*1.2+ryzaOld(P,an-3.*sm)+ryzaOld(P,an-4.*sm)*.9+ryzaOld(P,an-5.*sm)*.8+ryzaOld(P,an-6.*sm)*.7+ryzaOld(P,an-7.*sm)*.6)/7.9;
 float wet=smoothstep(.148,.240,t+.030*(1.-min(rr,1.))+.030*(n-.5));a*=1.-wet;a*=mix(1.,in_,smoothstep(.090,.106,t));a.rgb*=mix(1.,.86,m);
 vec4 low=a+w*(1.-a.a);
 // while it is still falling, its upper part stands in front of the far rim
 float up=step(q.y,cy-24.)*step(t,.112);
 return mix(s+low*(1.-s.a),a+(s+w*(1.-s.a))*(1.-a.a),up);
}`
