// Super Mario Odyssey, second version. A theatre sign of the big city in the shape of a rabbit; whatever the red felt cap lands on grows a moustache.
// Modelled and rendered in Blender (paint/mario_set.py): worn enamel, gold rims, glass bulbs, wool felt. The bulbs run, the cap flies and the coins turn here.
import {TAU,lerp,clamp,rad,fill,at,S,ramp,out,back,since,disc,sprites,put,chip} from '../kit.js'
import {table} from '../tables/mario.js'
export const maps={sheet:new URL('../../../assets/marks/mario.webp',import.meta.url).href}
export const notes={
 idea:'大都市剧院门口的机械灯泡招牌，垂耳兔的形状。红毡帽飞来扣在旧标志头上，旧标志长出八字胡，跳起来转成一枚金币，落下来就是 O。招牌一块块翻起来，灯泡跑起圈，帽子绕一大圈回来扣在兔子头上，胡子“啪”地长出来。停住后灯一直在跑，隔几秒它脱帽致意，帽子里蹦出一枚金币，掉进 O 里转一圈。离场时帽子飞走，胡子没了，灯一排排灭掉，招牌倒下去。',
 research:'原作的核心动作是扔帽子：帽子扣到谁头上，谁就长出胡子；城市关卡里有灯泡招牌和庆典。字的骨架学标题那种胖而不齐的切角字，兔子和招牌都是自己设计的。',
 sources:['https://www.nintendo.com/us/store/products/super-mario-odyssey-switch/']
}
export const overlap=.37
export const legibleAt=.62
export const rest=.74
const {sin,cos,PI,abs,exp,max,min,floor,round}=Math
const COIN=[311,524],SWAP=.362,EVERY=2.35
// where the flying cap has to be, and how large, to look like the one that sits on the head
const [,,,,CX,CY,CW,CH]=table.cap,[,,,,FX,FY,FW,FH]=table.spin0,HS=.5*(CW/FW+CH/FH),HAT=[CX+CW/2-HS*(FX+FW/2),CY+CH/2-HS*(FY+FH/2)]
const bez=(P,k)=>{const q=1-k;return [0,1].map(i=>P[0][i]*q*q*q+3*P[1][i]*q*q*k+3*P[2][i]*q*k*k+P[3][i]*k*k*k)}
// the old logo jumps and turns into the coin: the same numbers are in the shader
const leap=t=>{const j=ramp(t,.17,.37),e=j*j*(3-2*j);return [lerp(400,COIN[0],e),lerp(400,COIN[1],e)-600*j*(1-j),lerp(1,.272,1-(1-j)**2.4)]}
const star=(c,x,y,r,a)=>{if(a<=.01)return;c.save();c.translate(x,y);c.globalAlpha=a;c.fillStyle='#fff3c0';c.beginPath();for(let i=0;i<8;i++){const k=i%2?r*.16:r,q=i*PI/4;c.lineTo(cos(q)*k,sin(q)*k)}c.fill();c.restore()}

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);c.translate(400,400);c.scale(1.03,1.03);c.translate(-401,-382)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest
 const b=since(now,rest+.75,EVERY),tip=b<0?0:S(b,0,.09)-S(b,.52,.60),lamps=(i,on)=>on*(.30+.70*(.5+.5*cos(TAU*(now/.40-i/3)))**1.4)
 const flip=(a,k=1.5)=>back(ramp(t,a,a+.075),k),fall=a=>1-ramp(L,a,a+.17)**2,dark=(a)=>1-S(L,a,a+.10)
 const lit=(k,on)=>{if(on>0)for(let i=0;i<3;i++)spr(k+'_'+i,lamps(i,on),'lighter')}
 // ---- the rabbit: ears behind, face, bow. It is hinged below like scenery
 const stand=max(0,flip(.42)*fall(.30)),hit=t>.56&&first?exp(-(t-.56)/.04)*sin((t-.56)*62):0,sway=.028*sin(live*2.1)*(1-S(L,0,.2)),power=S(t,.485,.51)*dark(.10)
 const hinged=(k,x,y,f)=>{if(k<=.012)return;c.save();c.translate(x,y);c.scale(1,k);c.translate(-x,-y);f();c.restore()}
 hinged(stand,400,424,()=>{c.translate(400,424);c.scale(1+.05*hit,1-.07*hit);c.translate(-400,-424)
  for(const [k,s] of [['earL',-1],['earR',1]]){c.save();c.translate(400+s*62,166);c.rotate(s*(-.16*hit-.05*(b<0?0:exp(-max(0,b-.60)/.06)*(b>.6?1:0)))+sway*1.0);c.translate(-400-s*62,-166);spr(k);lit(k,power*.62);c.restore()}
  spr('bow');spr('face');const w=since(now,rest+.4,1.63),lid=w<0?0:S(w,0,.025)-S(w,.045,.085);spr('eyes',power*(1-.85*lid),'lighter')
  const beard=back(ramp(t,.562,.62),2.4)*(1-S(L,.02,.10));if(beard>0)put(c,spr,'tash',{o:[400,324],s:[beard,beard*(1+.05*sin(live*4.2)*(first?0:1))]})})
 // ---- the letters of the sign, and the coin between them
 ;[['S',150,.375,614],['R',484,.405,618],['A',648,.435,611]].forEach(([k,x,a,y],i)=>hinged(max(0,flip(a)*fall(.36+.06*i)),x,y,()=>{spr(k);lit(k,S(t,.47+.02*i,.49+.02*i)*dark(.16+.05*i))}))
 if(t>=SWAP){const j=ramp(t,.17,.37),[X,Y]=leap(t),h=t<.37?0:-34*abs(sin((t-.37)*52))*exp(-(t-.37)/.05)
  const drop=b<0?-1:b-.50,spin=drop>0&&drop<.8?2*PI*out(drop/.8):0,up=ramp(L,.48,.86),q=t<.52?PI/2+1.5*PI*out(ramp(t,SWAP,.52)):spin+up*up*9*PI,n=((round(q/(PI/10))%10)+10)%10
  const bump=drop>0?7*exp(-drop/.05)*sin(drop*60):0,al=1-S(L,.80,.86);c.save();c.translate(X-COIN[0],Y-COIN[1]+h+bump-150*sin(PI*up*.5));spr('coin'+n,al);spr('coin'+n,.42*S(t,.47,.52)*dark(.12),'lighter');c.restore();star(c,X,Y-150,60*sin(PI*ramp(L,.80,.99)),sin(PI*ramp(L,.80,.99)))}
 // ---- the board
 hinged(max(0,flip(.545)*fall(.22)),400,706,()=>{spr('board');const on=S(t,.60,.625)*dark(.12);for(let i=0;i<6;i++){const a=.585+.012*i,q=ramp(t,a,a+.045);if(q>0){c.save();c.translate(0,-70*(1-q)*(1-q)*(1-q));spr('t'+i,min(1,q*3));c.restore()}}spr('boardlit',on*(.94+.06*sin(now*11)),'lighter')})
 // ---- the coin that jumps out of the hat
 if(b>=0&&b<.52){const q=ramp(b,.05,.50),x=lerp(405,COIN[0],q),y=lerp(200,COIN[1],q)-560*q*(1-q),n=round(q*28)%10;if(q>0&&q<1){c.save();c.translate(x,y);c.scale(.42,.42);c.translate(-COIN[0],-COIN[1]);spr('coin'+n);c.restore()}}
 if(b>=.5&&b<.75){const q=(b-.5)/.25;for(let i=0;i<5;i++){const a=i/5*TAU-.6;star(c,COIN[0]+cos(a)*(60+70*out(q)),COIN[1]+sin(a)*(60+70*out(q)),16*(1-q),1-q)}}
 // ---- the cap: lands on the old logo, is flung away, comes round and lands on the rabbit
 {const say=(x,y,s,turns,a=1,r=0)=>chip(c,spr,'spin'+(((round(turns*10)%10)+10)%10),x,y,s,r,a)
  if(t<.11){const k=t/.11,[x,y]=bez([[70,520],[40,150],[270,-10],[400,150]],k*(2-k)*.35+k*.65);say(x,y,lerp(.62,.9,k),-1.6*(1-k),S(t,0,.018),-.25*(1-k))}
  else if(t<.17){const h=exp(-(t-.11)/.03)*sin((t-.11)*95);say(400,150+30*h,.9,0)}
  else if(t<.56){const k=ramp(t,.17,.56),[x,y]=k<.45?bez([[400,150],[600,-10],[790,300],[600,480]],out(k/.45)*.4+k/.45*.6):bez([[600,480],[420,640],[20,420],[HAT[0],HAT[1]-46]],(k-.45)/.55),far=sin(PI*clamp(k/.62));say(x,y+46*S(k,.93,1),lerp(.9,HS,S(k,.6,1))-.42*far,5*k,1,lerp(.22*sin(k*9),.12,S(k,.8,1)))}
  else{const h=-9*hit,lift=max(tip,S(L,0,.13)),gone=S(L,.09,.13),fly=ramp(L,.09,.62),e=fly*fly*(1.7-.7*fly);if(gone<1){c.save();c.translate(-30*lift,h-34*lift);c.translate(480,232);c.rotate(-.36*lift+sway*.5);c.translate(-480,-232);spr('cap',1-gone);c.restore()}
   if(gone>0&&fly<1){const [x,y]=bez([[HAT[0]-44,HAT[1]-10],[330,30],[110,110],[96,300]],e);say(x,y,HS*(1-.88*e),-4.2*e,gone*(1-S(fly,.88,1)),lerp(-.22,.1,fly))}
   star(c,96,300,46*sin(PI*ramp(L,.56,.76)),sin(PI*ramp(L,.56,.76)))}
  // the moustache of the old logo
  const m=back(ramp(t,.122,.16),2.6),[X,Y,s]=leap(t),th=2.5*PI*ramp(t,.17,SWAP)**1.6;if(m>0&&t<.27){const a=1-S(t,.23,.27);c.save();c.translate(X,Y-62*s);c.scale(s*1.25*m*cos(th),s*1.25*m);c.translate(-400,-324);spr('tash',a);c.restore()}}
}
export const shader=`
vec4 marioLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 // light of the street runs over enamel and gold
 float hi=max(a.r,max(a.g,a.b)),run=q.x+.42*q.y-(-140.+1500.*lap(.4,2.35)/2.35);
 a.rgb+=a.rgb*(.42*streak(run,.028)+.2*streak(run-60.,.05))*smoothstep(.10,.5,hi/max(.001,a.a))*step(.745,t);
 return vec4(min(a.rgb,vec3(a.a)),a.a);
}
vec3 marioGold(float l){return mix(vec3(.36,.16,.02),mix(vec3(.93,.58,.07),vec3(1.,.95,.62),smoothstep(.52,1.,l)),smoothstep(.0,.55,l));}
// A cap lands on the old logo. It hops, spins faster and faster, and is a gold coin with its own picture on it.
vec4 marioCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=(uv*800.-400.)/1.03+vec2(401.,382.);
 float d=max(0.,t-.11),sq=.10*exp(-d/.03)*sin(d*95.)+.10*smoothstep(.145,.17,t)*(1.-smoothstep(.17,.20,t));
 float j=sat((t-.17)/.20),e=j*j*(3.-2.*j),s=mix(1.,.272,1.-pow(1.-j,2.4));
 vec2 C=mix(vec2(400.),vec2(311.,524.),e)-vec2(0.,600.*j*(1.-j));
 float th=7.853982*pow(sat((t-.17)/.192),1.6),c=cos(th);c=(c<0.?-1.:1.)*max(abs(c),.10);
 // before it jumps it stands exactly where it stood
 vec2 o=mix(uv*800.-400.,(q-C)/s,smoothstep(.0,.10,t));o.x/=c*(1.+.5*sq);o.y=340.-(340.-o.y)/(1.-sq);
 float in1=step(abs(o.x),400.)*step(abs(o.y),400.),lod=max(0.,log2(1./s)+.35*j+min(2.6,log2(1./abs(c))));
 vec4 old=textureLod(prevMap,(o+400.)/800.,lod)*in1;
 float g=smoothstep(.22,.72,j),r=length(o)/301.;
 vec2 du=vec2(5.,6.);vec4 a1=textureLod(prevMap,(o+du+400.)/800.,lod+1.)*in1,a2=textureLod(prevMap,(o-du+400.)/800.,lod+1.)*in1;
 float h1=dot(a1.rgb,vec3(.33))+.5*a1.a,h2=dot(a2.rgb,vec3(.33))+.5*a2.a,ring=smoothstep(.80,.84,r)-smoothstep(.95,1.,r),slope=(smoothstep(.79,.82,r)*(1.-smoothstep(.82,.86,r))-smoothstep(.93,.99,r))*dot(o/max(1.,length(o)),vec2(-.5,-.8));
 float lum=.60+.14*ring+.34*slope+.5*(h1-h2)+.30*streak(o.x*.8+o.y*.5-340.*sin(th*.5+1.),.016);
 vec4 coin=vec4(marioGold(lum*(.72+.28*abs(c))),1.)*(1.-smoothstep(.985,1.005,r));
 old=mix(old,coin,g)*(1.-step(.362,t));
 vec4 next=marioLayer(liveMap,uv,t);
 return vec4(next.rgb+old.rgb*(1.-next.a),next.a+old.a*(1.-next.a));
}`
