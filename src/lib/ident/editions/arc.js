// ARC Raiders, second version: everything is strapped on and carried home. Four belts lash the old logo together and haul it off; at the other end of the line hangs a raider's pack.
// Woven nylon, canvas, leather, shells of shot-down machines: Blender, paint/arc_set.py.
import {TAU,lerp,clamp,rnd,rad,lin,S,ramp,out,back,since,fract,sprites,put,through} from '../kit.js'
import {table} from '../tables/arc.js'
export const maps={sheet:new URL('../../../assets/marks/arc.webp',import.meta.url).href}
export const notes={
 idea:'地面上捡到的东西，全靠带子捆回家。红、黄、绿、青四条织带从左上角甩下来，勒住旧标志，咔、咔、咔三下收紧，把它捆扁拖走；带子另一头吊着的背包被顺势拽进画面，落地站稳。包上的两根织带翻过铺盖卷竖起来就是耳朵，右边那只软了耷拉下来；织带缝死的地方有一个方框加十字的线迹，正好是 ✕ 眼；猪鼻扣是鼻子，插扣咔嗒一合是领结。SORA 是击落的机器外壳，用四色带子一个个拴回来，A 的横杠就是那条红带子，O 是无人机的涵道风扇。停住以后：O 里的红灯忽然亮了，桨叶转起来，扯着绿带子往外飞，把整个包拽歪，没一会儿又断了气，掉回原位。离场时带子把字一个个收进包后面，挂钩落下来，拎起背包就走。',
 research:'这款游戏的脸是青绿黄红四条斜带、米白色的几何粗体字，还有橙蓝两色的打光；玩法是上地面捡破烂，躲开机器，活着撤回地下。所以没有画机器人，也没有把斜带当底纹，而是把四种颜色做成真的尼龙织带，让它们干活：捆、拎、拴。字用早年航天标志那种等宽圆角的写法，和游戏标题不是一个字形。橡皮鸭是游戏里真能捡到的东西。',
 sources:['https://store.steampowered.com/app/1808500/ARC_Raiders/','https://arcraiders.com/']
}
export const overlap=.266
export const legibleAt=.62
export const rest=.72
const {sin,cos,PI,abs,exp,max,min,hypot,atan2,round,floor}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))**2
const TILT=28*PI/180,DX=sin(TILT),DY=cos(TILT),SPREAD=[-225,-75,75,225],HOOK=722,LET=.222
// how close together the belts are, and how far the line has been hauled: the shader below says the same
const tight=t=>1-.28*S(t,.096,.108)-.26*S(t,.116,.128)-.193*S(t,.136,.150),haul=t=>{const k=max(0,(t-.155)/.067);return k<1?1000*k**2.2:1000+2200*(k-1)}
const SLOT=[314.5,633],RING={S:[178,553],O:[314.5,553],R:[449,553],A:[603,553]},FROM={S:[262,486],O:[336,500],R:[462,500],A:[538,486]},LEAN={S:-.055,R:.04,A:-.03},NO={S:0,O:1,R:2,A:3},FIFTH=TAU/5
const bez=(a,b,c,k)=>(1-k)*(1-k)*a+2*k*(1-k)*b+k*k*c
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,day=T.light,calm=1-S(L,0,.10)
 const add=f=>{c.save();if(!day)c.globalCompositeOperation='lighter';f();c.restore()}
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.35,`rgba(${rgb},.42)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1}
 const spark=(x,y,r,a)=>{if(a<=.01)return;add(()=>{for(const q of [0,PI/2]){c.save();c.translate(x,y);c.rotate(q+.35);c.scale(1,.10);c.globalAlpha=min(1,a);c.fillStyle=rad(c,0,0,r,[0,'rgba(255,255,255,1)'],[.3,'rgba(255,250,235,.55)'],[1,'rgba(255,240,210,0)']);c.fillRect(-r,-r,2*r,2*r);c.restore()}});c.globalAlpha=1}
 // a belt from one place to another; its pattern holds on to the first place
 const belt=(i,x0,y0,x1,y1,wide=27,a=1)=>{const l=hypot(x1-x0,y1-y0);if(l<2||a<=0)return;const [sx,sy,sw,sh]=table['b'+i],h=180*wide/27;c.save();c.globalAlpha*=a;c.translate(x0,y0);c.rotate(atan2(y1-y0,x1-x0)-PI/2);for(let y=0;y<l;y+=h){const e=min(h,l-y);c.drawImage(img,sx,sy,sw,sh*e/h,-wide/2,y,wide,e+.5)}if(l>300){const G=c.createLinearGradient(0,0,0,l);for(let j=0;j<=24;j++){const v=sin(j*1.9+i*2.1+now*34)*.6+sin(j*.8-i+now*21)*.4;G.addColorStop(j/24,v>0?`rgba(255,255,255,${(.20*v).toFixed(3)})`:`rgba(6,4,14,${(-.42*v).toFixed(3)})`)}c.fillStyle=G;c.fillRect(-wide/2+.8,0,wide-1.6,l)}c.restore()}
 // ---- what the runaway O does: once in 4.6 units it wakes up, pulls, gives up
 const m=since(now,rest+.10,4.6),on=!first&&m>=0&&m<3.2,fly=on?S(m,.52,1.12)*(1-ramp(m,1.80,2.04)**1.7):0,pull=on?S(m,.92,1.22)*(1-S(m,1.79,1.88)):0,free=on?m-1.82:-1,home=on?m-2.04:-1
 const lens=on?.6*bump(m,.02,.20)+S(m,.24,.42)*(1-S(m,1.72,1.80))+.6*bump(m,1.84,1.92):0
 // ---- the pack: hauled in along the line, let go, it swings upright
 const g=haul(t),gone=t-LET,hung=first&&gone<0?1:0,ring_=first&&gone>=0?exp(-gone/.021):0
 const L2=ramp(L,.60,.94),lift=1250*L2*L2,hang=S(L,.555,.66)
 const hx=first?hung*DX*(1000-g)-DX*36*ring_*sin(gone*95):-DX*lift,hy=first?hung*DY*(1000-g)-DY*36*ring_*sin(gone*95):-DY*lift
 const hr=(first?-TILT*(hung+ring_*cos(gone*95)):-TILT*hang)
 const lean=first?.030*hit(t,.330,.02,150):(-.060*pull+.050*hit(free,0,.30,13)+.030*hit(home,0,.16,24)+.0125*sin(w*1.25)*calm)*(1-S(L,.02,.12)),heave=first?-5*hit(t,.330,.018,140):-5*pull+4*hit(free,0,.20,17)
 const eaten=[.23,.29,.35,.41,.49].reduce((s,a)=>s+hit(L,a,.065,27),0)
 const pack=f=>{c.save();c.translate(400+hx,380+hy);c.rotate(hr);c.translate(0,135);c.scale(1+.030*eaten,1-.034*eaten);c.rotate(lean);c.translate(-400,-515+heave);f();c.restore()}
 const seen=first?t>=.150:L2<1
 // ---- where each letter is
 const reel=(ch,a)=>first?ramp(t,a-.032,a):1,put_={},stow={S:[.05,.23],A:[.11,.29],O:[.17,.35],R:[.23,.41]}
 for(const [ch,a,fx,fy,fr] of [['S',.352,-360,60,-1.1],['R',.404,300,330,.9],['A',.436,420,40,1.2]]){const k=reel(ch,a),e=1-k**1.7,[rx]=RING[ch],s=ch==='S'?-1:1,z=ch==='S'?0:ch==='R'?1.7:3.1;put_[ch]={k,x:fx*e,y:fy*e-60*sin(PI*k)*(1-k),r:fr*e+LEAN[ch]*(k<1?k:1)+s*.10*hit(t,a,.022,130)+(.024*(sin(w*1.55+z)-sin(z))+(ch==='S'?-.075*hit(on?m-.60:-1,0,.20,15)-.10*hit(home,0,.17,21):ch==='R'?.085*hit(home,0,.17,21):.030*hit(home,.04,.17,19)))*calm}}
 // the O comes by itself, turning, and is caught
 {const k=first?ramp(t,.318,.402):1,e=k*k*(3-2*k),b=hit(t,.402,.022,125)
  const x=k<1?bez(-150,150,SLOT[0],e):SLOT[0],y=k<1?bez(60,430,SLOT[1],e):SLOT[1],f=fly,n=sin(w*2.6)*S(m,1.0,1.3)*(1-S(m,1.7,1.8)),q=on?(m>2.04?-9*abs(sin((m-2.04)*17))*exp(-(m-2.04)/.10):0):0
  put_.O={k,x:x+bez(0,-128,-146,f)+7*n*(on?1:0),y:y+bez(0,-60,-282,f)+6*(on?cos(w*3.4)*S(m,1.0,1.3)*(1-S(m,1.7,1.8)):0)+q+5*b,r:(1-e)*-.5-.24*S(m,.5,.9)*(on?1-S(m,1.80,1.98):0)+.05*n*(on?1:0)+.06*b+.020*(sin(w*1.4+.8)-sin(.8))*calm}}
 let stowed={};if(!first)for(const ch in stow){const [a,b]=stow[ch],k=ramp(L,a,b)**1.8,p=put_[ch],o=ch==='O'?SLOT:RING[ch];stowed[ch]=k;const ty={S:-40,O:0,R:-30,A:-40}[ch],q=ch==='O'?[0,0]:o;p.x=lerp(p.x,400-q[0]+{S:-40,O:-14,R:18,A:44}[ch],k);p.y=lerp(p.y,360-q[1]+ty,k)-40*sin(PI*k)*(1-k);p.r+=k*{S:.9,O:0,R:-.6,A:-1.0}[ch];p.s=lerp(1,.74,k)}
 const ringAt=ch=>{const p=put_[ch];if(ch!=='O')return [RING[ch][0]+p.x,RING[ch][1]+p.y];const r=80*(p.s||1);return [p.x+sin(p.r)*r,p.y-cos(p.r)*r]}
 const tie=ch=>{const p=put_[ch];if(p.k<=0)return;const [x,y]=ringAt(ch),a=lean,q=FROM[ch],fx=q[0]+(515-q[1])*a,fy=q[1]+(q[0]-400)*a+heave,k=ch==='O'?ramp(t,.352,.374):1;if(ch==='O'&&first&&k<=0)return;if(!first&&stowed[ch]>=.98)return;belt(NO[ch],k<1?lerp(fx,x,k):x,k<1?lerp(fy,y,k):y,fx,fy)}
 const phi=()=>{if(first){const k=ramp(t,.318,.60);return FIFTH*(-14*(1-k)**3)}if(!on)return 0;return FIFTH*(.10*bump(m,.05,.13)+.16*bump(m,.16,.27)+22*ramp(m,.28,.62)**2.6+22*min(1,max(0,m-.62)/1.2)+10*(1-(1-ramp(m,1.80,2.9))**3))}
 const letter=ch=>{const p=put_[ch];if(p.k<=0||(stowed[ch]||0)>=1)return
  if(ch!=='O'){put(c,spr,ch,{o:RING[ch],x:p.x,y:p.y,r:p.r,s:p.s||1});return}
  const o={o:SLOT,x:p.x-SLOT[0],y:p.y-SLOT[1],r:p.r,s:p.s||1},fast=first?1-S(t,.380,.455):on?S(m,.42,.58)*(1-S(m,1.86,2.04)):0;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(p.s||1,p.s||1);c.translate(-SLOT[0],-SLOT[1]);spr('O');put(c,spr,'rot',{o:SLOT,r:phi(),a:1-.92*fast});if(fast>0)put(c,spr,'rotb',{o:SLOT,r:phi()*.13,a:fast})
  const a=first?1-S(t,.40,.47):lens*(1-S(L,.0,.1));if(a>.01)add(()=>{glow(SLOT[0],SLOT[1],15,a,'255,84,50');glow(SLOT[0],SLOT[1],84,a*.72,'255,38,22')});c.restore()}
 // ==== the picture, from the back
 if(!first){for(const ch of ['S','A','O','R'])if(stowed[ch]>0){tie(ch);letter(ch)}}
 const sk=first?0:ramp(L,.34,.49)**1.7
 const sign=()=>{const k=ramp(t,.446,.474);if(k<=0||sk>=1)return;const y=lerp(-52,0,k*k)+4*hit(t,.474,.016,150)+(on?3*hit(home,.02,.12,26):0)-sk*262,r=(.0085*(sin(w*1.4+.8)-sin(.8)))*calm+(on?.02*hit(home,0,.16,22):0);c.save();if(k<1){c.beginPath();c.rect(150,690,500,80);c.clip()}c.translate(400,690+y);c.rotate(r);c.scale(1-.18*sk,1);c.translate(-400,-690);spr('sign')
  const n=ramp(t,.486,.600);if(n>0){const X=lerp(312,488,n);if(n<1){c.save();c.beginPath();c.rect(300,700,X-300,60);c.clip()}spr('stu');if(n<1){c.restore();spark(X,731,30,.9*S(n,0,.06)*(1-S(n,.94,1)))}}c.restore()}
 if(sk>0)sign()
 if(seen)pack(()=>{
  // the ears shoot up from behind the roll, the right one is too long and folds over
  for(const [k,a,o,s] of [['earL',.269,[338,222],-1],['earR',.285,[464,222],1]]){const q=first?ramp(t,a,a+.030):1;if(q<=0)continue;const e=back(q,1.9),r=s*(.13*hit(t,a+.026,.026,120)*(first?1:0)+(.026*(sin(w*1.35+(s>0?.9:0))-sin(s>0?.9:0))+(first?0:.13*hit(since(now,rest+(s<0?3.05:3.78),4.6),0,.10,34)+.06*hit(since(now,rest+(s<0?3.32:4.00),4.6),0,.09,36)))*calm)-lean*1.5+(first?0:.055*hit(free,.03,.22,16)+.03*eaten-.35*S(L2,0,.3)*0+hang*.18);c.save();if(q<1){c.beginPath();c.rect(200,-120,400,346);c.clip()}const f=min(1,e);put(c,spr,k,{o,r,x:s*-.15*(1-f)*190,y:(1-f)*200,s:[1,max(1,e)]});c.restore()}
  if(first||!(stowed.S>0))tie('S');if(first||!(stowed.A>0))tie('A')
  spr('pack');if(on)spr('pack_r',lens*S(fly,.2,1)*(day?.30:.34),day?null:'lighter')
  put(c,spr,'pull',{o:[305,434],r:.17*(sin(w*2.1)*calm)-lean*3+(first?.5*hit(t,LET,.05,60):0)})
  // the eyes are sewn: once round the box, then across
  for(const [k,x,y,a] of [['sewL',335,333.5,.292],['sewR',465,333.5,.326]]){const q=ramp(t,a,a+.064);if(q<=0)continue;if(q>=1){spr(k);continue}const h=28,P=[[-h,h],[h,h],[h,-h],[-h,-h],[-h,h],[h,-h],[-h,-h],[h,h]],D=P.map((p,i)=>i?hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0),all=D.reduce((s,v)=>s+v);let go=q*all,i=1;while(i<7&&go>D[i])go-=D[i++];const f=min(1,go/D[i]),nx=x+lerp(P[i-1][0],P[i][0],f),ny=y+lerp(P[i-1][1],P[i][1],f)
   through(c,z=>{z.lineWidth=17;z.lineCap='round';z.lineJoin='round';z.strokeStyle='#000';z.beginPath();for(let j=0;j<i;j++)z[j?'lineTo':'moveTo'](x+P[j][0],y+P[j][1]);z.lineTo(nx,ny);z.stroke()},z=>z.drawImage(img,...table[k]));spark(nx,ny,20,.9)}
  // the duck drops out from behind the roll and swings
  {const k=ramp(t,.424,.446);if(k>0){const r=.55*hit(t,.446,.060,48)*(first?1:exp(-w*3))+(first?0:.075*sin(w*1.9)*calm-lean*1.1+.20*hit(free,.02,.42,10.5)+.12*hit(home,.05,.34,11))+(first?0:.5*hang);c.save();if(k<1){c.beginPath();c.rect(520,262,120,200);c.clip()}put(c,spr,'duck',{o:[573,268],r,y:(k*k-1)*120});c.restore()}}
  for(const ch of ['O','R'])if(first||!(stowed[ch]>0))tie(ch)
  // the bow is a buckle: its halves meet
  {const k=ramp(t,.296,.330);if(k>0){const e=1-k**1.8;put(c,spr,'bowR',{x:150*e,y:-30*e,r:.5*e,o:[440,525],a:min(1,k*5)});put(c,spr,'bowL',{x:-150*e,y:-30*e,r:-.5*e,o:[360,525],a:min(1,k*5)});spark(400,522,54,first?1.0*S(t,.327,.331)*exp(-max(0,t-.331)/.012):0)}}
  // light that runs over the steel now and then
  if(!first)for(const [x,y,a] of [[298,214,.6],[508,214,.75],[571,268,1.9]]){const n=since(now,rest+a,2.3);if(n>=0)spark(x,y,26,.85*bump(n,0,.16)*calm)}
 })
 if(sk<=0)sign()
 for(const ch of ['S','R','A'])if(!(stowed[ch]>0))letter(ch)
 if(!(stowed.O>0)){if(fly>.02){const p=put_.O,[x,y]=ringAt('O'),q=FROM.O;belt(1,x,y,q[0]+(515-q[1])*lean,q[1]+heave)}letter('O')}
 if(!first){const n=since(now,rest+1.15,2.3);if(n>=0)spark(589,643,24,.8*bump(n,0,.16)*calm)}
 // ---- the haul line, in front of everything: once to bring the pack, once to fetch it
 const line=(o,tail,from=-760,X=400,Y=400)=>{for(let i=0;i<4;i++){const a=o*SPREAD[i],n=typeof tail==='function'?tail(i):tail;if(n<=from)continue;belt(i,X+DY*a+DX*n,Y-DX*a+DY*n,X+DY*a+DX*from,Y-DX*a+DY*from,39)}}
 if(first&&t>.014&&t<.262){const z=tight(t);line(z,i=>lerp(-740,HOOK,out(ramp(t,.016+.014*i,.052+.014*i)))-g);if(t>.150&&g>0){const b=HOOK-g;c.save();c.translate(400+DX*b,400+DY*b);c.rotate(-TILT);spr('hook');c.restore()}}
 if(!first&&L>.36&&L2<1){
  // the handle, wherever the pack hangs; the hook comes down to it along the line
  const hx1=400+hx+sin(hr)*196,hy1=380+hy-cos(hr)*196,far=lerp(-700,0,out(ramp(L,.37,.555)))+(L>.555?9*hit(L,.555,.05,34):0)-66,X=hx1+DX*far,Y=hy1+DY*far
  line(.267,0,-900,X,Y);c.save();c.translate(X,Y);c.rotate(-TILT);spr('hook');c.restore()}
}
export const shader=`
// Whatever is carried off fades just before the border.
vec4 arcLayer(sampler2D tex,vec2 uv,float t){
 vec4 s=textureLod(tex,uv,0.);if(t<=.7201)return s;
 vec2 e=min(uv,1.-uv);return s*mix(1.,smoothstep(.004,.085,min(e.x,e.y)),sat((t-.72)/.04));
}
// Arriving: four belts lie over the old logo and are pulled tight in three jerks; it folds up between them and is dragged off along the line.
vec4 arcCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 next=arcLayer(liveMap,uv,t);
 float g=1.-.28*smoothstep(.096,.108,t)-.26*smoothstep(.116,.128,t)-.193*smoothstep(.136,.150,t),h=max(0.,(t-.155)/.067),D=h<1.?1000.*pow(h,2.2):1000.+2200.*(h-1.);
 vec2 d=vec2(.46947,.88295),n=vec2(.88295,-.46947),r=q-400.+d*D;float a=dot(r,n),b=dot(r,d),f=(1.-g)/.733;
 float in_=225.*g,o=max(0.,abs(a)-in_),src=abs(a)<in_?a/g:sign(a)*(225.+o/mix(1.,.34,f));
 // between two belts the old picture bulges, under a belt it is pinched
 float cell=(src+225.)/150.,w=cos(6.28318*cell)*step(abs(src),300.)+smoothstep(225.,300.,abs(src))*0.,crease=noise(vec2(src*.022,b*.016)+3.)-.5,fine=noise(vec2(src*.05,b*.05))-.5;
 src+=f*(46.*crease+14.*fine);float along=b*(1.+f*(.10+.13*max(0.,w)))+f*30.*crease;
 vec2 at=vec2(400.)+n*src+d*along,has=step(vec2(0.),at)*step(at,vec2(800.));vec4 old=textureLod(prevMap,at/800.,0.)*has.x*has.y;
 float shade=1.-f*(.34+.30*w-.9*crease);old.rgb*=clamp(shade,.22,1.15);
 old*=step(k,.999);return next+old*(1.-next.a);
}`
