// Rainbow Six Siege, second version: a reinforced wall slams up in front of the old logo, thermite burns the new one out of it, the rest is blown in.
// Painted steel, slag, bullet holes: Blender, paint/siege_set.py. The burners follow the same lines the steel was cut along (art/siege/lines.js).
import {TAU,lerp,clamp,rnd,lin,rad,S,ramp,out,since,fract,sprites,put,chip,through} from '../kit.js'
import {table} from '../tables/siege.js'
import {lines,shots,holes} from '../tables/siege-lines.js'
export const maps={sheet:new URL('../../../assets/marks/siege.webp',import.meta.url).href}
export const notes={
 idea:'一整面加固墙，和一圈铝热剂。四块钢板咣、咣、咣、咣从下面弹上来，把旧标志挡在后面；十几处铝热同时点燃，火头沿着线走，烧出兔子、领结和四个字，然后轰的一声，剩下的墙往里塌，只留下切出来的钢板，切口还是红的。✕ 眼、鼻子、字里的缝都是真的切穿，墙后的灯从里面透出来。STUDIO 是一梭子弹打出来的，每个弹孔都翻着边。停住以后，切口的余热慢慢游走，墙后有人提着灯走过；一台两轮侦察无人机溜进来，两道光从眼睛里照下来盯住它，它吓得一跳，倒车跑了。离场时领结中间的炸药响两声，兔子整块往后倒下去，拍起一片灰，字跟着一个个倒。',
 research:'围攻的核心是墙：防守方加固，进攻方用铝热剂切开，光从洞里照进来。所以主体就是那面墙，不画干员，也不画枪。字用的是它最早那版标题的写法：几乎整块的实心方字，只留一条窄缝。钢的蓝灰、白漆、黄黑警示条、墙后的琥珀色灯光，都来自它的宣传画。',
 sources:['https://www.ubisoft.com/en-us/game/rainbow-six/siege','https://store.steampowered.com/app/359550/Tom_Clancys_Rainbow_Six_Siege_X/']
}
export const overlap=.133
export const legibleAt=.59
export const rest=.70
const {sin,cos,PI,abs,exp,max,min,hypot,floor}=Math
const BANG=.335,hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))**2
const PANEL=[52,228.6,400.8,572.8,750],slam=i=>.062+.016*i
// ---- the burners: when each one starts and ends
const way=(k,a,b)=>{const P=lines[k],d=new Path2D(),s=[0];for(let i=0;i<P.length;i+=2){d[i?'lineTo':'moveTo'](P[i],P[i+1]);if(i)s.push(s[s.length-1]+hypot(P[i]-P[i-2],P[i+1]-P[i-1]))}return {k,a,b,P,d,s,L:s[s.length-1]}}
const BURN=[['headL',.140,.318],['headR',.140,.318],['eyeL',.205,.302],['eyeR',.215,.312],['nose',.262,.308],['bowL',.180,.286],['bowR',.186,.292],['knot',.205,.290],['S0',.150,.308],['O0',.162,.312],['R0',.156,.314],['A0',.168,.310],['O1',.250,.312],['R1',.258,.310],['A1',.262,.314],['bar',.172,.316]].map(q=>way(...q))
const spotAt=(q,l)=>{let a=0,b=q.s.length-1;while(b-a>1){const m=(a+b)>>1;q.s[m]>l?b=m:a=m}const f=clamp((l-q.s[a])/(q.s[b]-q.s[a]||1));return [lerp(q.P[2*a],q.P[2*b],f),lerp(q.P[2*a+1],q.P[2*b+1],f)]}
const EYE=[[327,346,way('eyeL').d],[473,346,way('eyeR').d]]
// ---- what is left of the wall: twelve wedges with ragged sides
const SHARD=(()=>{const n=12,E=[];for(let i=0;i<n;i++){const a=TAU*(i+rnd(i,3)*.6-.3)/n-1.2,q=[[400,400]];for(let j=1;j<=4;j++){const r=j===4?620:130*j,w=(rnd(i*7+j,5)-.5)*(j===4?0:.26);q.push([400+r*cos(a+w),400+r*sin(a+w)])}E.push([a,q])}
 return E.map(([a,q],i)=>{const [b_,p]=E[(i+1)%n],b=b_<a?b_+TAU:b_,d=new Path2D();[...q,[400+900*cos((a+b)/2),400+900*sin((a+b)/2)],...p.slice(1).reverse()].forEach((v,j)=>d[j?'lineTo':'moveTo'](...v));d.closePath();const m=(a+b)/2;return {d,x:cos(m),y:sin(m),r:(rnd(i,9)-.5)*1.5,v:.8+.5*rnd(i,11)}})})()
// ---- light behind the wall is only seen where something is cut through
const LAMP=(()=>{const d=new Path2D();for(const [x,y] of EYE){d.moveTo(x+60,y);d.arc(x,y,60,0,TAU)}d.moveTo(426,417);d.arc(400,417,24,0,TAU);for(const [x,y,r] of holes){d.moveTo(x+r+5,y);d.arc(x,y,r+4,0,TAU)}return d})()
const COUNT=(()=>{const d=new Path2D();for(const k of ['O1','R1','A1']){const P=lines[k],x=P.filter((v,i)=>i%2===0),y=P.filter((v,i)=>i%2);d.rect(min(...x)-5,min(...y)-5,max(...x)-min(...x)+10,max(...y)-min(...y)+10)}d.rect(152,604,88,18);d.rect(121,645,86,18);return d})()
const PUFF=[[180,700,1.5,0,-190,-30],[620,700,1.6,.006,200,-40],[400,720,1.4,.012,20,-20],[110,520,1.3,.004,-240,-90],[690,500,1.4,0,250,-80],[250,200,1.2,.010,-170,-190],[560,220,1.3,.006,170,-200],[400,120,1.2,.014,-20,-230],[90,300,1.1,.016,-230,-140],[720,290,1.1,.012,240,-150]]
const DROP=[[566,168,1.70,.35,80],[176,694,2.10,1.10,62],[470,694,1.90,.62,20],[664,694,2.30,1.75,62],[300,480,2.60,1.45,20]]
const SKIRT=[...Array(9)].map((_,i)=>[212+47*i,i%2?640:705,.42+.34*rnd(i,31),.006*i+.03*rnd(i,33),(i-4)*17,-14-74*rnd(i,35)])
let veil2,ray,burnt
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,day=T.light,calm=1-S(L,0,.10)
 const add=f=>{c.save();if(!day)c.globalCompositeOperation='lighter';f();c.restore()}
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.35,`rgba(${rgb},.42)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1}
 const streaks=(Q,col,wide)=>{c.beginPath();for(const [x,y,X,Y] of Q){c.moveTo(x,y);c.lineTo(X,Y)}c.lineCap='round';c.lineWidth=wide;c.strokeStyle=col;c.stroke()}
 const since0=t-BANG,after=first?since0>=0:true
 // ==== the wall, before it is blown in
 if(!after){
  const jolt=[0,1,2,3].reduce((s,i)=>s+4*hit(t,slam(i),.010,190),0)
  for(let i=0;i<4;i++){const k=ramp(t,slam(i)-.044,slam(i));if(k<=0)continue;c.save();c.beginPath();c.rect(PANEL[i],-30,PANEL[i+1]-PANEL[i],900);c.clip();c.translate(0,770*(1-k**1.55)-9*abs(hit(t,slam(i),.011,150))+(k>=1?jolt*.4:0));spr('wall');c.restore()}
  // the steel gives way: lines of fire
  c.lineJoin='round';c.lineCap='butt';const tear=S(t,.312,BANG)
  if(t>.140){
   const N=c.canvas.width;if(!burnt||burnt.width!==N||burnt.from!==img){burnt=new OffscreenCanvas(N,N);burnt.from=img;const x=burnt.getContext('2d');x.setTransform(u,0,0,u,0,0);x.fillStyle='#120a08';x.fillRect(0,0,800,800);const s2=sprites(x,img,table);for(const k of ['rab','bow','S','O','R','A','bar'])s2(k);x.globalCompositeOperation='lighter';s2('hotA');s2('hotB',.8)}
   const trail=(x,wide)=>{x.lineWidth=wide;for(const q of BURN){const l=q.L*ramp(t,q.a,q.b);if(l<=0)continue;x.setLineDash([l,1e4]);x.stroke(q.d)}x.setLineDash([])}
   add(()=>{c.lineCap='round';for(const [wide,a] of [[44,.035],[33,.045],[23,.06]]){c.strokeStyle=`rgba(255,84,16,${a*(1+1.4*tear)})`;trail(c,wide)}c.lineCap='butt'})
   through(c,x=>{x.lineJoin='round';x.lineCap='butt';x.strokeStyle='#000';trail(x,12)},x=>{x.setTransform(1,0,0,1,0,0);x.drawImage(burnt,0,0)})
   add(()=>{for(const q of BURN){const k=ramp(t,q.a,q.b);if(k<=0)continue;const l=q.L*k,seg=(n,wide,col)=>{n=min(l,n);c.setLineDash([n,1e4]);c.lineDashOffset=-(l-n);c.lineWidth=wide;c.strokeStyle=col;c.stroke(q.d)};if(k<1||tear>0){seg(120,3.4,`rgba(255,120,24,${.55*(1-S(k,.999,1)*(1-tear))})`);seg(44,4.4,'rgba(255,238,190,.95)')}if(tear>0)seg(1e4,1.5+2.5*tear,`rgba(255,214,130,${.85*tear})`)}})}
  c.setLineDash([]);c.lineDashOffset=0
  const A=[],B=[];add(()=>{for(let i=0;i<BURN.length;i++){const q=BURN[i];if(t<q.a||t>q.b+.03)continue;const on=t<=q.b;if(on){const [x,y]=spotAt(q,q.L*ramp(t,q.a,q.b));const i_=S(t,q.a,q.a+.007);glow(x,y,34,.95*i_,'255,150,60');glow(x,y,10,i_,'255,250,225')}
   for(let j=0;j<7;j++){const life=.020+.016*rnd(j,i),f=(t-q.a)/life+j/7,n=floor(f),age=(f-n)*life,birth=t-age;if(birth<q.a||birth>q.b)continue;const [x,y]=spotAt(q,q.L*ramp(birth,q.a,q.b)),g=rnd(n*13+j,i+1)*TAU,v=900+2300*rnd(n*5+j,i+7),vx=cos(g)*v,vy=sin(g)*v-500,X=x+vx*age,Y=y+vy*age+26000*age*age,e=.0045*(1-age/life);(j%2?A:B).push([X,Y,X-vx*e,Y-(vy+52000*age)*e])}}
   streaks(A,'rgba(255,214,130,.95)',2);streaks(B,'rgba(255,140,40,.95)',2.4)})
  return
 }
 // ==== numbers of the loop
 const m=since(now,rest+.50,5.2),n=since(now,rest+3.05,5.2),visit=!first&&m>=0&&m<1.7,walk=!first&&n>=0&&n<1.15
 const heat=(first?exp(-since0/.09)*.55:0)
 const sway=first?0:S(w,0,.7),lx=400+92*sway*sin(w*2.3),ly=300+32*sway*sin(w*1.7),lamp=(first?S(since0,0,.02)*(1+.6*exp(-since0/.05)):1+.09*sin(w*7.9)+.06*sin(w*12.7))*(1-S(L,.02,.30))
 const walker=walk?lerp(40,760,n/1.15):-900,near=x=>walk?exp(-(((x-walker)/120)**2))*bump(n,-.12,1.27):0
 // ---- the scout: rolls in, stops, is seen, jumps, backs out
 let D=null
 if(visit){const i=ramp(m,0,.44),o=ramp(m,1.10,1.44),x=lerp(-20,132,1-(1-i)**2.4)-165*o**1.9,hop=ramp(m,.97,1.09),y=-34*sin(PI*hop),r=.10*hit(m,.40,.07,34)-.18*sin(PI*hop)-.05*hit(m,1.09,.05,60)-.07*bump(m,1.08,1.26);D={x,y,r,a:S(x,46,86)*(1-S(L,0,.2))}}
 const watch=visit?S(m,.50,.66)*(1-S(m,1.24,1.56)):0
 // ==== departure: two beeps, then everything falls inward
 const fell=(a,b)=>first?0:ramp(L,a,b)**2.3*1.50,blow=!first&&L>.17,shake=first?1+.045*exp(-since0/.020)*cos(since0*120):1+.012*(blow?exp(-(L-.17)/.05)*cos((L-.17)*60):0)
 // ---- pieces of the wall flying in, dust
 if(first&&since0<.13){const a=since0/.13;for(const q of SHARD){const f=a*(1.7-.7*a)*q.v,s=1-.42*a;c.save();c.globalAlpha=1-S(a,.62,1);c.translate(400+q.x*250*f,400+q.y*230*f+300*a*a);c.rotate(q.r*a);c.scale(s,s);c.translate(-400,-400);c.clip(q.d);spr('wall');c.fillStyle=`rgba(9,11,16,${.86*S(a,0,.85)})`;c.fillRect(0,0,800,800);c.restore()}}
 const dust=(age,list,k,a0,sx=1,sy=1,from=.7)=>{for(let i=0;i<list.length;i++){const [x,y,s,d,vx,vy]=list[i],a=(age-d)/k;if(a<=0||a>=1)continue;const e=1-(1-a)**2.6,z=s*(.55+.95*e),q=from+a*1.8,j=min(2,floor(q)),f=S(q-j,.2,.9),al=a0*S(a,0,.07)*(1-S(a,.30,1));for(const [jj,aa] of [[j,j<2?1-f:1],[j+1,f]])if(jj<3){c.save();c.translate(x+.82*vx*e,y+.82*vy*e);c.scale(sx,sy);chip(c,spr,'d'+jj,0,0,z,(rnd(i,2)-.5)*2+a*(rnd(i,4)-.5),al*aa);c.restore()}}}
 if(first)dust(since0,PUFF,.175,.80)
 if(first&&since0<.12)add(()=>glow(400,390,430,.42*S(since0,0,.012)*exp(-since0/.040),'255,150,60'))
 // ---- the light behind
 const lights=k=>{if(k<=.01)return;c.globalAlpha=min(1,k);c.fillStyle=rad(c,lx,ly,470,[0,'rgba(255,232,176,1)'],[.30,'rgba(255,186,92,1)'],[1,'rgba(214,92,20,1)']);c.fill(LAMP);c.fillStyle=lin(c,0,600,0,668,[0,'rgba(255,178,84,.86)'],[1,'rgba(226,104,28,.10)']);c.globalAlpha=min(1,k);c.fill(COUNT);c.globalAlpha=1;if(walk)add(()=>{for(const P of [LAMP,COUNT]){c.save();c.clip(P);glow(walker,P===LAMP?360:635,190,.9*bump(n,-.12,1.27),'255,236,180');c.restore()}})}
 // ---- the rabbit, bow and charge as one plate
 const beep=first?0:max(bump(L,-.02,.07),bump(L,.09,.17)),blink=first?0:bump(since(now,rest+.2,1.3),0,.34)*calm,A=first?.95:.56+.39*cos(w*3.9),Bh=first?.17:.56-.39*cos(w*3.9)
 const plate=(c2,s2)=>{s2('rab');s2('bow');s2('led');if(beep+blink>0){c2.save();if(!day)c2.globalCompositeOperation='lighter';const r=16+20*beep,a=max(beep,.75*blink);c2.globalAlpha=a;c2.fillStyle=rad(c2,396,514,r,[0,'rgba(255,190,170,1)'],[.3,'rgba(255,50,30,.7)'],[1,'rgba(255,30,20,0)']);c2.fillRect(396-r,514-r,2*r,2*r);c2.restore()}}
 const tip=(im,[sx,sy,sw,sh,X,Y,W,H],foot,ang,N)=>{const E=1150,cs=cos(ang),sn=sin(ang),f=h=>{const s=E/(E+h*sn);return [s,400+(foot-400-h*cs)*s]};let [s0,y0]=f(foot-Y);for(let i=1;i<=N;i++){const [s1,y1]=f(foot-Y-H*i/N),s=(s0+s1)/2;c.drawImage(im,sx,sy+sh*(i-1)/N,sw,sh/N,400+(X-400)*s,y0,W*s,max(.4,y1-y0+.6));s0=s1;y0=y1}}
 c.save();c.translate(400,430);c.scale(shake,shake);c.translate(-400,-430)
 const p0=fell(.17,.56),gone=1-S(L,.60,.80)
 if(p0<=0){lights(lamp);plate(c,spr)}
 else if(gone>0){const N=c.canvas.width;if(!veil2||veil2.width!==N)veil2=new OffscreenCanvas(N,N);const x=veil2.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,N,N);x.setTransform(u,0,0,u,0,0);const s2=sprites(x,img,table);plate(x,s2);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(8,8,12,${.55*S(p0,.2,1.5)})`;x.fillRect(0,0,800,800);x.globalCompositeOperation='source-over'
  add(()=>glow(lx,ly+110,270,(day?.20:.42)*S(p0,.05,.6)*(1-S(L,.42,.66)),'255,160,70'));c.globalAlpha=gone;tip(veil2,[205*u,34*u,430*u,540*u,205,34,430,540],568,p0,54);c.globalAlpha=1}
 // ---- the letters
 const FALL={S:[.30,.58],O:[.34,.62],R:[.38,.66],A:[.42,.70]}
 for(const ch of 'SORA'){const a=fell(...FALL[ch]);if(a<=0)spr(ch);else if(gone>0){c.globalAlpha=gone;tip(img,table[ch],692,a,12);c.globalAlpha=1}}
 // ---- the plate of STUDIO: shot, one by one
 const fire=t>.440&&t<.580&&first,jit=fire?[(rnd(floor(t*380),1)-.5)*2.2,(rnd(floor(t*380),2)-.5)*2.4]:[0,0],pb=fell(.50,.76),dots=first?.62+.2*S(t,.58,.66):.82+.10*sin(w*1.6)*calm
 if(pb<=0){c.save();c.translate(...jit);spr('bar')
  if(first&&t<.585){const [sx,sy,sw,,X,Y]=table.stu,z=sw/table.stu[6],[lx0,ly0,lw,,LX,LY]=table.stl,zl=lw/table.stl[6],R=[];for(let i=0;i<shots.length;i++){const a=.440+.135*i/shots.length;if(t<a)break;const [x,y]=shots[i],b=3.6;c.drawImage(img,sx+(x-b-X)*z,sy+(y-b-Y)*z,2*b*z,2*b*z,x-b,y-b,2*b,2*b);add(()=>{c.globalAlpha=dots;c.drawImage(img,lx0+(x-b-LX)*zl,ly0+(y-b-LY)*zl,2*b*zl,2*b*zl,x-b,y-b,2*b,2*b)});c.globalAlpha=1
    const e=t-a;if(e<.022){add(()=>glow(x,y,20*(1-e/.03),.9*(1-e/.022),'255,214,140'));for(let j=0;j<2;j++){const g=-PI/2+(rnd(i,j)-.5)*2.6,v=1500+1700*rnd(i,j+4),X1=x+cos(g)*v*e,Y1=y+sin(g)*v*e+22000*e*e;R.push([X1,Y1,X1-cos(g)*v*.003,Y1-sin(g)*v*.003])}}}
   if(R.length)add(()=>streaks(R,'rgba(255,220,150,.95)',1.6))}
  else{spr('stu');const g=1-S(L,.02,.34);add(()=>spr('stl',dots*g));if(walk)through(c,x=>{x.fillStyle=rad(x,walker,728,110,[0,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']);x.fillRect(walker-110,690,220,80)},x=>{x.globalAlpha=.9*g;x.drawImage(img,...table.stl);x.globalAlpha=1},day?null:'lighter')}
  c.restore()}
 else if(gone>0){c.globalAlpha=gone;tip(img,table.bar,753,pb,8);tip(img,table.stu,753,pb,8);c.globalAlpha=1}
 // ---- the heat in the cuts wanders
 const cold=1-S(L,.12,.24);if(cold>0)add(()=>{spr('hotA',(min(1,A+heat))*cold);spr('hotB',(min(1,Bh+heat))*cold)})
 // ---- beams out of the eyes
 if(cold>0&&lamp>0){const Z=128;ray??=new OffscreenCanvas(Z,Z);const x=ray.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,Z,Z);x.fillStyle=day?'rgb(255,190,84)':'rgb(255,164,68)'
  for(const [i,[ex,ey,d]] of EYE.entries()){const ax=ex+(ex-lx)*1.05,ay=ey+(ey-ly)*1.7+16,tx=lerp(ax,D?D.x+4:132,watch),ty=lerp(ay,D?728+D.y*.76:728,watch),k=min(1.15,lamp)*(.56+.12*sin(w*2.9+i)*calm+.34*watch+.55*near(ex)),N=60,grow=lerp(.85,.30,watch),q=Z/800
   for(let j=0;j<N;j++){const f=j/N,s=1+grow*f;x.setTransform(q*s,0,0,q*s,q*(lerp(ex,tx,f)-ex*s),q*(lerp(ey,ty,f)-ey*s));x.globalAlpha=k*(day?.032:.036)*(1-f)**lerp(1.1,.55,watch)*S(f,-.02,.06);x.fill(d)}}
  add(()=>{c.imageSmoothingQuality='high';c.drawImage(ray,0,0,800,800)})}
 c.restore()
 // ---- drops of slag
 if(!first&&calm>0)for(const [x,y,every,at_,deepest] of DROP){const q=since(now,rest+at_,every);if(q<0||q>.62)continue;const grow=S(q,0,.34),f=max(0,q-.34)/.19,yy=y+deepest*f*f,a=(1-S(f,.55,1.08))*calm;if(a<=0)continue;c.save();c.translate(x,yy);c.scale(1,1+min(1,f*1.4));add(()=>{glow(0,0,9*grow,.6*a,'255,96,20');glow(0,0,3.4*grow+.01,a,'255,226,150')});c.restore()}
 // ---- the scout itself
 if(D&&D.a>0){const f=((floor(D.x/2.4)%4)+4)%4;c.save();c.globalAlpha=D.a;c.translate(D.x,750);c.scale(.76,.76);c.fillStyle=rad(c,0,0,52,[0,'rgba(4,6,10,.50)'],[1,'rgba(4,6,10,0)']);c.save();c.scale(1,.20);c.fillRect(-52,-52,104,104);c.restore();c.translate(0,D.y);c.rotate(D.r);spr('dr'+'abcd'[f]);add(()=>{glow(18,-39,26,.75*D.a*(m<.9?1-.8*bump(m,.60,.70):1),'110,220,255');glow(0,-34,84,.50*watch*D.a,'255,170,70')});c.restore()}
 // ---- everything lands in dust
 if(blow){dust(L-.17,[[400,530,.8,0,0,-34],[330,500,.7,.006,-150,-46],[470,500,.7,.006,150,-46]],.30,.50,1.7,.85,1);dust(L-.52,SKIRT,.40,.46,1.55,.86,1)}
}
export const shader=`
// Dust that spreads and what falls away fade just before the border.
vec4 siegeLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);vec2 e=min(uv,1.-uv);bool off=t>.7001;
 float a=off?sat((t-.70)/.04):sat((t-.37)/.07)*(1.-sat((t-.57)/.05));
 return s*mix(1.,smoothstep(.004,off?.085:.050,min(e.x,e.y)),a);
}
// Arriving: every plate that slams up shakes the old logo behind it; what sticks out beyond the wall is gone when the last one stands.
vec4 siegeCut(vec2 uv,float t,vec2 p,float k){
 vec4 next=siegeLayer(liveMap,uv,t);float j=0.;
 for(int i=0;i<4;i++){float a=t-(.062+.016*float(i));j+=a>0.?exp(-a/.012)*sin(a*190.):0.;}
 vec4 old=textureLod(prevMap,uv+vec2(0.,j*.006),0.)*(1.-smoothstep(.095,.128,t))*step(k,.999);
 return next+old*(1.-next.a);
}`
