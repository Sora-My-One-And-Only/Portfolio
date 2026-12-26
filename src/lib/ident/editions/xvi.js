// Final Fantasy XVI, second version. The mother crystals are all named after parts of a dragon; this one is the head of a rabbit, with fire shut up inside.
// Refracting crystal, forged iron and the sword: Blender, paint/xvi_set.py. The fire is three pictures of the same crystal with the flame low, half way and high.
import {TAU,lerp,clamp,rnd,rad,S,ramp,out,back,since,fract,sprites,put} from '../kit.js'
import {table} from '../tables/xvi.js'
export const maps={sheet:new URL('../../../assets/marks/xvi.webp',import.meta.url).href}
export const notes={
 idea:'游戏里的母水晶都用龙的部位取名，这一座是兔子的头：两根巨晶是耳朵，右耳断了一截，断掉的那截悬在半空。旧标志先被石化，裂缝里透出火光，风一吹成了灰；水晶从地里顶上来，铁环钉进去当眼睛，火从里面点着。一把剑抽出来当底线，烧红的字从剑刃后面升起，慢慢冷成铁色。停住后火一直在水晶里往上走。离场时火把水晶撑裂，碎成一地，剑收回鞘里。',
 research:'母水晶、石化的诅咒和召唤兽的火，是这一作最认得出的三样东西。又高又窄的衬线和字下面一条长线跟着原标题的感觉走，线换成了剑，O 里嵌了一块水晶碎片。',
 sources:['https://store.steampowered.com/app/2515020/FINAL_FANTASY_XVI/','https://na.finalfantasyxvi.com/']
}
export const overlap=.30
export const legibleAt=.66
export const rest=.77
const {sin,cos,PI,abs,exp,max,min,hypot}=Math
const KEYS=['S','O','R','A'],UP=[.515,.54,.565,.59],EDGE=681,FOOT=[400,452]
const box=k=>table[k].slice(4),hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)
// the splinters it breaks into: an uneven net of triangles over the whole rabbit
const NET=(()=>{const X=7,Y=7,P=(i,j)=>[168+i*66+(i%X?1:0)*(rnd(i,j+3)-.5)*46,8+j*69+(j%Y?1:0)*(rnd(i+9,j)-.5)*46],o=[];for(let i=0;i<X;i++)for(let j=0;j<Y;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);for(const T of (i+j)%2?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]){const x=(T[0][0]+T[1][0]+T[2][0])/3,y=(T[0][1]+T[1][1]+T[2][1])/3,k=o.length,l=hypot(x-400,y-350)||1;o.push({T,x,y,dx:(x-400)/l+(rnd(k,1)-.5)*.7,dy:(y-350)/l+(rnd(k,2)-.5)*.7-.25,far:120+rnd(k,3)*190,turn:(rnd(k,4)-.5)*7,at:.24+l/2600})}}return o})()
let off
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,calm=1-S(L,0,.12),day=T.light
 // ---- the fire: where it stands in the crystal at this moment, and how strong it is
 const b=since(now,rest+.7,3.1),surge=b<0?0:S(b,0,.30)*(1-S(b,.55,1.25)),flare=S(L,.02,.24)
 const lit=[0,1,2].map(i=>S(t,.50+.035*i,.565+.035*i)*(.42+.40*cos(TAU*(now/1.35-i/3))+.05*sin(now*5.1+i*2)+(b<0?0:.55*exp(-(((b-.12-i*.17)/.16)**2)))*calm)+flare*.6)
 const heat=S(t,.50,.62)*(.8+.2*sin(now*2.3))+.5*surge*calm+flare
 const shake=5*hit(t,.20,.05,120)+4*hit(t,.315,.03,150)+3*hit(t,.35,.03,150)+3*hit(t,.462,.02,170)+3*hit(t,.488,.02,170)+4*flare*sin(t*900)*(L<.24?1:0)
 const crystal=(c,spr)=>{
  // the brighter the fire, the darker the stone round it
  const dim=(w,y,h)=>{const a=.60*S(t,.50,.61);if(a>0){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(5,16,52,${a})`;c.fillRect(400-w,y,2*w,h);c.restore()}}
  const grow=(k,o,a,b,lean)=>{const q=out(ramp(t,a,b));if(q<=0)return;c.save();c.translate(...o);c.rotate(lean);c.scale(.35+.65*q,q);c.rotate(-lean);c.translate(-o[0],-o[1]);spr(k);c.restore()}
  grow('earL',[345,292],.262,.385,-.36);grow('earR',[455,292],.295,.41,.36)
  // the top of the right ear: grows with it, then snaps off and stays in the air
  const snap=ramp(t,.44,.475),gone=back(snap,2.6),bob=(8*(sin(live*2.1))+2*(sin(live*2.9+1)-sin(1)))*calm-7*surge*calm,q=out(ramp(t,.295,.41))
  if(q>0){c.save();c.translate(455,292);c.rotate(.36);c.scale(.35+.65*q,q);c.rotate(-.36);c.translate(-455,-292);const m=[532,82];put(c,spr,'tip',{o:m,x:-6*(1-gone),y:15*(1-gone)+bob,r:.05*(gone-1)+.03*(sin(live*1.3))*calm});c.restore()}
  grow('head',FOOT,.165,.285,0)
  dim(330,0,500);for(let i=0;i<3;i++)spr('f'+i,lit[i]*.90,'lighter');c.save();c.translate(0,bob);for(let i=0;i<3;i++)spr('ft'+i,lit[i]*.95,'lighter');c.restore()
  // light that walks over the facets
  spr('g0',S(t,.40,.46)*(1-S(t,.48,.56))+S(t,.6,.75)*.42*max(0,sin(now*1.25+.4))**3,'lighter');spr('g1',S(t,.6,.75)*.50*max(0,sin(now*1.25+.4+PI))**3+.6*flare,'lighter')
 }
 // ---- glow of the ground it breaks out of, and of the fire
 const glow=(x,y,r,a,k='255,122,26')=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.fillStyle=rad(c,x,y,r,[0,`rgba(${k},${a*(day?.55:1)})`],[.45,`rgba(${k},${a*(day?.20:.34)})`],[1,`rgba(${k},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 glow(400,452,190,.62*S(t,.13,.19)*(1-S(t,.24,.38)));glow(400,330,330,.17*heat*(1-S(L,.24,.42)))
 const burst=ramp(L,.235,.62)
 if(L<.235){c.save();c.translate(shake*.5,shake);crystal(c,spr);c.restore()}
 else{
  if(!off)off=new OffscreenCanvas(8,8);const w=c.canvas.width;if(off.width!==w){off.width=w;off.height=w}
  const x=off.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,w);x.setTransform(u,0,0,u,0,0);crystal(x,sprites(x,img,table))
  for(const s of NET){const q=ramp(L,s.at,.97),e=1-(1-q)**2.2,X=s.x+s.dx*s.far*e,Y=s.y+s.dy*s.far*e+190*q*q,edge=clamp(min(X-46,754-X,Y-46,754-Y)/46),a=(1-S(q,.82,1))*(q>0?edge:1);if(a<=.01)continue
   c.save();c.globalAlpha=a;c.translate(X,Y);c.rotate(s.turn*q);const z=1-.86*q**2.4;c.scale(z,z);c.beginPath();for(const p of s.T)c.lineTo(p[0]-s.x,p[1]-s.y);c.clip();c.drawImage(off,-s.x,-s.y,800,800);c.restore()}
  glow(400,330,120+260*out(burst),.62*(1-burst)**1.5)
 }
 // ---- splinters thrown up while it grows
 for(let i=0;i<14;i++){const a=.19+.012*(i%7)+(i>6?.12:0),q=ramp(t,a,a+.24);if(q<=0||q>=1)continue;const d=-PI/2+(rnd(i,5)-.5)*2.5,v=170+150*rnd(i,6),X=400+(rnd(i,7)-.5)*150+cos(d)*v*q,Y=430+sin(d)*v*q+230*q*q;c.save();c.translate(X,Y);c.rotate(rnd(i,8)*6+q*9*(rnd(i,9)-.5));c.scale(.7,.7);spr('sh'+i%7,1-S(q,.6,1));c.restore()}
 // ---- iron: two rings driven in for eyes, a bow bent round the foot
 {const fall=(k)=>{const q=ramp(L,.24,.95);return {y:-60*q*(1-q)*4*.5+330*q*q*k,r:(k-1)*3*q,a:1-S(q,.5,.92)}}
  const lid=since(now,rest+.45,2.3),shut=lid<0||lid>.10?0:sin(PI*lid/.10)*calm
  ;['L','R'].forEach((n,i)=>{const [x,y,w,h]=box('eye'+n),m=[x+w/2,y+h/2],a=.440+.026*i,q=ramp(t,a,a+.022),f=fall(1+.12*(i?1:-1)),z=lerp(2.3,1,q*q);if(q<=0)return
   c.save();c.translate(shake*.5*(L>0?1:.6),shake*(L>0?1:.6));put(c,spr,'eye'+n,{o:m,y:f.y,x:(i?26:-26)*ramp(L,.24,.95),r:f.r,s:[z,z],a:S(q,0,.5)*f.a})
   const on=back(ramp(t,.505+.018*i,.545+.018*i),2),h2=1-S(L,.24,.30);if(on>0&&h2>0){glow(m[0],m[1],52,(.30*heat+.25*(1-S(t,.55,.66)))*h2);put(c,spr,'x'+n,{o:m,s:[on,on*(1-.86*shut)],a:h2})}c.restore()})
  const [x,y,w,h]=box('bow'),q=back(ramp(t,.475,.53),2.1),f=fall(1);if(q>0){c.save();c.translate(shake*.4,shake*.7);put(c,spr,'bow',{o:[400,440],s:[q,q],r:(1-q)*.8+.10*hit(t,.53,.04,60)+f.y*.0012,y:f.y,a:f.a});c.restore()}}
 // ---- the sword is drawn from left to right; the letters rise out of its edge, red hot, and cool
 const draw=1-(1-ramp(t,.455,.545))**3,sheath=S(L,.60,.93),X=lerp(98,728,draw*(1-sheath))
 KEYS.forEach((k,i)=>{const [x,y,w,h]=box(k),q=back(ramp(t,UP[i],UP[i]+.085),1.15),d=ramp(L,.28+.05*i,.52+.05*i),y1=(1-q)*(h+22)+d*d*(h+22),cool=1-S(t,UP[i]+.06,UP[i]+.19);if(q<=0||d>=1)return
  c.save();c.beginPath();c.rect(x-14,430,w+28,EDGE-430);c.clip();c.translate(0,y1);spr(k);if(k==='O'){const g=back(ramp(t,.655,.72),1.8);if(g>0){put(c,spr,'splint',{o:[322,652],s:[g,g]});spr('fs',(S(t,.69,.76)*(.62+.30*sin(now*2.1))+.5*surge*calm),'lighter')}}
  const warm=max(cool,.20*surge*calm,.5*flare);spr('hot',warm);c.restore()})
 if(draw>0&&sheath<1){c.save();c.beginPath();c.rect(90,640,X-90,100);c.clip();spr('sword');c.beginPath();c.rect(90,EDGE-3,X-90,26);c.clip();spr('hot',1-S(t,.53,.68));c.restore()
  // the light that runs along the blade
  const e=draw<1?X:sheath>0?X:0,g=since(now,rest+1.55,3.1),r=g<0||g>.42?0:g/.42,at=e||lerp(200,722,r),p=e?.95*(1-S(L,.9,.93)):sin(PI*r)*.8*calm;if(p>.01&&(e||r>0)){glow(at,688,e?46:34,p*.9,day?'255,170,90':'255,236,214');c.save();c.globalAlpha=p;c.fillStyle='#fff';c.beginPath();c.ellipse(at,688,e?26:20,1.6,0,0,TAU);c.ellipse(at,688,1.5,e?13:10,0,0,TAU);c.fill();c.restore()}}
 {const q=out(ramp(t,.63,.70)),d=S(L,.36,.56);if(q>0&&d<1){c.save();c.beginPath();c.rect(200,702,400,60);c.clip();c.translate(0,-38*(1-q)-38*d);spr('small');c.restore()}}
 // ---- sparks that the fire lets go
 {c.save();if(!day)c.globalCompositeOperation='lighter';for(let i=0;i<30;i++){const p=fract(now*(.38+.20*rnd(i,1))+rnd(i,2)),x=400+(rnd(i,3)-.5)*250*(1+.35*p)+14*sin(now*2+i*2.1+p*5),y=lerp(430,70+90*rnd(i,4),p),a=S(t,.52,.66)*(1-S(L,.55,.95))*sin(PI*p)**1.3*(.55+.45*heat);if(a<=.02)continue;const r=1.2+2.1*rnd(i,5)*(1-.4*p);c.globalAlpha=min(1,a);c.fillStyle=i%3?'#ff8a2a':'#ffd08a';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}c.restore()}
}
export const shader=`
vec4 xviLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 // by day iron and letters are darker, so that they stand on the pale page
 if(light){vec2 q=uv*800.;vec3 k=a.rgb/max(a.a,.004);float g=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)),z=smoothstep(484.,502.,q.y)*(1.-smoothstep(.10,.30,g));a.rgb*=mix(1.,.62,z);}
 return a;
}
// Voronoi: x distance to the middle of the piece, y distance to its edge, zw its number
vec4 xviPiece(vec2 p){
 vec2 i=floor(p),f=fract(p),id=vec2(0.);float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),h=vec2(hash(i+g+3.1),hash(i+g+17.7)),r=g+.12+.76*h-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}
 return vec4(sqrt(a),sqrt(b)-sqrt(a),id);
}
// The curse: the old logo turns to stone from below, its cracks glow, and then the wind carries it off as ash.
vec4 xviCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;
 float d=length((q-vec2(400.,470.))*vec2(1.,.92)),n=noise(q*.017)*.6+noise(q*.052+7.)*.4;
 float age=max(0.,t-.105-.085*d/560.-.012*n)/.088,go=min(age,1.);
 vec2 o=q+vec2(24.-90.*(n-.5),58.+30.*n)*go*go;
 vec4 old=textureLod(prevMap,o/800.,0.)*step(0.,o.x)*step(o.x,800.)*step(0.,o.y)*step(o.y,800.);
 float front=smoothstep(0.,.135,t)*790.-70.-d-n*150.,stone=smoothstep(0.,46.,front);
 vec4 c=xviPiece(o/19.),w=xviPiece(o/58.+4.);
 vec3 col=old.rgb/max(old.a,.004);
 float lum=dot(col,vec3(.3,.6,.1)),grain=.72+.36*noise(o*.21)+.22*noise(o*.55),crack=max(1.-smoothstep(.015,.075,w.y),.75*(1.-smoothstep(.01,.07,c.y)));
 vec3 ash=(light?mix(vec3(.34,.33,.33),vec3(.60,.59,.58),lum):mix(vec3(.20,.195,.20),vec3(.56,.55,.54),lum))*grain;
 vec3 ember=mix(vec3(1.,.22,.02),vec3(1.,.72,.26),crack);
 float hot=crack*smoothstep(-6.,30.,front)*(1.-smoothstep(170.,330.,front))+.9*smoothstep(-16.,2.,front)*(1.-smoothstep(2.,26.,front));
 col=mix(col,ash,stone);col=mix(col,ember,clamp(hot+.42*crack*stone*(1.-smoothstep(.0,.5,age)),0.,1.));
 float h=hash(c.zw+.5),R=1.15*(1.-smoothstep(.34*h,.50+.50*h,age)),left=smoothstep(0.,.10,R-c.x)*step(.001,R);
 col=mix(col,vec3(1.,.48,.10),smoothstep(.02,.3,age)*(1.-smoothstep(.0,.26,R-c.x))*.85);
 float al=old.a*mix(1.,left,step(.0001,age));old=vec4(col*al,al);
 vec4 next=xviLayer(liveMap,uv,t);
 return next+old*(1.-next.a);
}`
