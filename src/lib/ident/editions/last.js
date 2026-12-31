// The Last of Us, second version. A highway sign has come down in the grass, S O R A set with glass reflectors, the exit strip says STUDIO; a hare in a gas mask hides behind it and listens.
// The way in is the listening of the game: colours go, what makes a noise is a pale outline; a thrown bottle lures the old logo away. In the round a torch searches the sign and the reflectors blaze up; in the end the hare is heard hopping off behind the sign, a moth stays.
import {TAU,lerp,clamp,S,ramp,rnd,lin,rad,poly,inside,sprites,through,chip} from '../kit.js'
import {table} from '../tables/last.js'
import {spots} from '../tables/last-spots.js'
export const maps={sheet:new URL('../../../assets/marks/last.webp',import.meta.url).href}
export const notes={
 idea:'倒在草里的高速路牌：绿漆生锈，常春藤爬了上来。SORA 是美国老路牌那种白珐琅字，字里镶着一颗颗玻璃反光珠；下面的黄色出口条写着 STUDIO。路牌后面躲着一只戴旧防毒面具的野兔，镜片贴着胶带叉，滤罐上用粉笔画了兔子嘴；一只棕色的飞蛾总往亮处飞。',
 research:'游戏里靠听来找人：隔着墙也能看见发出声音的人的轮廓；扔砖头和酒瓶可以把敌人引开。所以上一个标志先褪成轮廓，一只酒瓶从左边扔到右边摔碎，它循着声音一步一步走远。循环是有人拿手电找过来：两只耳朵先转过去，兔子缩下去，光从左扫到右，四个字的反光珠依次亮起，光走了它才又探出头。离场是颜色再次褪掉，隔着路牌看见它一跳一跳溜走，只留下那只飞蛾。',
 sources:['https://game8.co/games/Last-of-Us-2/archives/290674','https://gamertweak.com/last-of-us-2-how-to-use-listen-mode','https://gamerant.com/the-last-of-us-part-1-how-deal-human-enemies-stealth-fight-tips/','https://www.gamepressure.com/the-last-of-us-part-ii/starting-tips/z3d57c','https://screenrant.com/last-us-show-spores-no-masks-characters-reason/','https://www.distractify.com/p/why-does-ellie-like-moths-last-of-us']
}
export const overlap=.265,legibleAt=.400,rest=.660
const {sin,cos,min,max,abs,exp,PI,floor,hypot,atan2}=Math
const f3=v=>Number(v).toFixed(4),mod=(a,b)=>((a%b)+b)%b,hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=k=>k<=0||k>=1?0:sin(PI*k)**2
// ---- times: colours go, the bottle, it breaks, the front of the noise; colours come back; one round of searching
const THROW=.024,HIT=.135,AT=[676,648],SPEED=6800,BACK=.290,P=2.5,HIDE=205,DEEP=318
const track=(e,v,K)=>{for(const [a,b,x] of K)v=lerp(v,x,S(e,a,b));return v}
const LOW1=[[.335,.398,172],[.425,.470,58],[.500,.548,0]],LOW=[[.600,.690,DEEP],[1.440,1.560,176],[1.670,1.790,60],[1.970,2.070,0]]
const YAW=[[.180,.240,1],[.300,.380,3],[.455,.510,0],[.700,.720,4],[1.850,1.900,0],[1.960,2.010,3],[2.120,2.190,2]]
const EARL=[[.250,.275,3],[.330,.360,2],[.410,.435,0],[.720,.740,3],[1.575,1.600,4],[1.700,1.725,2],[1.815,1.845,0],[1.955,1.985,4],[2.155,2.195,2]],EARR=[[.080,.100,3],[.150,.180,2],[.440,.465,0],[.720,.740,4],[1.620,1.645,1],[1.740,1.765,3],[1.855,1.885,0],[1.995,2.025,3],[2.180,2.220,2]]
const BEAM=[[.670,.890,196],[.890,1.100,408],[1.100,1.230,520],[1.230,1.500,930]]
// the moth: [time, x, y, size]
const FLY=[[.150,400,352,.56],[.215,306,262,.60],[.290,254,158,.62],[.375,398,118,.62],[.450,536,170,.62],[.535,470,276,.64],[.625,280,306,.68],[.790,120,410,.72]],HOME=[[1.400,706,372,.70],[1.530,664,250,.67],[1.680,566,176,.64],[1.820,622,112,.62],[1.960,520,160,.60],[2.080,436,258,.58],[2.180,400,352,.56]],COME=[[.355,650,652,.50],[.420,664,520,.62],[.480,606,330,.66],[.540,512,196,.64],[.590,436,250,.60],[.634,400,352,.56]]
const along=(e,K)=>{const n=K.length;if(e<=K[0][0])return K[0].slice(1);if(e>=K[n-1][0])return K[n-1].slice(1);let i=0;while(e>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],s=(e-a[0])/h,g=j=>j===0||j===n-1?[0,0,0,0]:K[j+1].map((v,q)=>(v-K[j-1][q])/(K[j+1][0]-K[j-1][0])),A=g(i),B=g(i+1);return [1,2,3].map(q=>a[q]*(1+2*s)*(1-s)**2+h*A[q]*s*(1-s)**2+b[q]*s*s*(3-2*s)+h*B[q]*s*s*(s-1))}
const beam=e=>[track(e,-130,BEAM),492+16*sin(e*9)+10*sin(e*5.3)]
const mothAt=e=>{if(e<.70)return along(e,FLY);if(e>1.46)return along(e,HOME);const [X,y]=beam(e),x=clamp(X,130,650),a=e*12.5,q=[x+58*cos(a),y-52+36*sin(a),.72],k=S(e,.70,.88),h=S(e,1.32,1.46),A=along(e,FLY),B=along(e,HOME);return q.map((v,i)=>lerp(lerp(A[i],v,k),B[i],h))}
const EDGE=poly(...spots.edge,[760,600],[760,770],[40,770],[40,600]),DOTS=spots.reflectors,PAWS=[['pawL',.605,1.980,.500,-1],['pawR',.622,2.030,.516,1]]
let dot
const gleam=img=>{if(dot?.from===img)return dot;dot=new OffscreenCanvas(96,96);dot.from=img;const c=dot.getContext('2d');c.fillStyle=rad(c,48,48,46,[0,'rgba(255,206,96,.80)'],[.20,'rgba(255,186,70,.40)'],[.46,'rgba(255,160,48,.11)'],[1,'rgba(255,140,30,0)']);c.fillRect(0,0,96,96);c.globalCompositeOperation='lighter';for(const [a,l,w] of [[0,44,2.6],[PI/2,30,2.2]]){c.save();c.translate(48,48);c.rotate(a);c.scale(1,w/l);c.fillStyle=rad(c,0,0,l,[0,'rgba(255,252,244,.95)'],[.3,'rgba(255,226,150,.42)'],[1,'rgba(255,190,90,0)']);c.fillRect(-l,-l,2*l,2*l);c.restore()}c.fillStyle=rad(c,48,48,14,[0,'rgba(255,255,255,1)'],[.55,'rgba(255,255,255,.95)'],[1,'rgba(255,250,235,0)']);c.fillRect(34,34,28,28);return dot}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0);if(t<=THROW)return
 const day=T.light,spr=sprites(c,img,table),first=t<rest,L=ramp(t,rest,1),w=first?0:now-rest,left=now-(L>0?t-rest:0),lw=first?0:left-rest,e=mod(lw,P),calm=1-S(L,0,.10),add='lighter',glow=day?.6:1
 const sway=(f,p)=>sin(w*f+p)*(1-exp(-w*4))*calm
 // ---- the bottle, and what is left of it
 if(t<HIT){const one=(s,a)=>{const k=ramp(s,THROW,HIT);if(k<=0)return;chip(c,spr,'bottle',lerp(92,AT[0],k),lerp(676,AT[1]-14,k)-4*k*(1-k)*330,lerp(1.9,1.05,k),-1.1+k*11.5,a*S(s,THROW,THROW+.014))};one(t-.012,.16);one(t-.006,.34);one(t,1);return}
 const glass=()=>{const b=t-HIT;if(b>.24)return;for(let i=0;i<11;i++){const n=i%5,h=-PI*(.10+.86*((i*.618+.13)%1)),R=(54+84*rnd(i*7.1,3))*(cos(h)>.3?.62:1)*(1-exp(-b/.017)),q=min(b,.15+.05*rnd(i,9)),x=AT[0]+cos(h)*R,y=min(706+rnd(i,2)*20,AT[1]+4+sin(h)*R+.5*11000*q*q);const a=S(b,0,.006)*(1-S(b,.15,.23)),k=.55+.5*rnd(i,4),r=i*1.3+q*(rnd(i,6)-.5)*90;chip(c,spr,'p'+n,x,y,k,r,a);c.save();c.globalCompositeOperation=add;for(let j=0;j<3;j++)chip(c,spr,'p'+n,x,y,k,r,a);c.restore()}}
 // ---- the hare: how low it sits, where head and ears turn
 const lowNow=first?track(t,HIDE,LOW1):track(e,0,LOW),low=lerp(lowNow,HIDE,S(L,.04,.17)),leave=S(L,.05,.15)
 const V=lerp(first?track(t,2,[[.400,.420,1],[.470,.500,2]]):track(e,2,YAW),4,leave),el=lerp(first?track(t,3,[[.395,.412,0],[.450,.470,2]]):track(e,2,EARL),4,leave),er=lerp(first?track(t,1,[[.405,.422,4],[.460,.480,2]]):track(e,2,EARR),4,leave)
 const fold=lerp(first?1-S(t,.320,.372):S(e,.600,.660)-S(e,1.450,1.530),1,leave),sits=first?S(t,.628,.640):1-S(e,.150,.170)+S(e,2.170,2.190)
 const hop=ramp(L,.17,.53)*3,hn=min(2,floor(hop)),hf=hop-hn,gx=hop>0?112*(hn+hf*hf*(3-2*hf)):0,gy=hop>0&&hop<3?-34*sin(PI*hf):0
 const hy=1.7*sway(2.6,.4)+(first?hit(t,.548,.018,90)*3:hit(e,2.07,.05,38)*2.6+hit(e,.515,.04,40)*2)+2.6*(first?hit(t,.634,.016,95):hit(e,2.18,.05,40)),hr=(.012*sway(1.7,1.1)+(first?0:.045*(S(e,2.22,2.34)+(e<.24?1-S(e,.150,.230):0))*S(w,0,.2)*calm))*(1-leave)
 const film=(sp,k,v,n)=>{const i=min(n-1,max(0,floor(v))),f=v-i;sp(k+i);if(f>.02&&i<n-1)sp(k+(i+1),f)}
 const hare=g=>{const sp=sprites(g,img,table),yaw=(V-2)*13*PI/180;g.save();g.translate(400+gx,440+low+hy+gy);g.rotate(hr);g.translate(-400,-440)
  for(const [k,v,m] of [['earL',el,-1],['earR',er,1]]){const x=400+m*30.2*cos(yaw),y=241.7,r=lerp(1.22*m,-1.30-.10*m,leave)*fold+(m<0?.030*sway(2.2,.6):.034*sway(1.9,2.2))+(m<0?hit(e,.415,.04,44):hit(e,.445,.04,44))*.10*calm*(first?0:1);g.save();g.translate(x,y+7);g.rotate(r);g.scale(1,1-.10*fold);g.translate(-(400+m*30.2),-y-7);film(sp,k,v,5);g.restore()}
  sp('h'+Math.round(clamp(V,0,4)*2));g.restore()}
 const paws=front=>{for(const [k,off,on,on1,m] of PAWS){const g=first?S(t,on1,on1+.044):1-S(e,off,off+.062)+S(e,on,on+.066),q=1-g*(1-S(L,.03,.15));if(q>=.995)continue;if((q<.45)!==front)continue;const y=q<.45?-36*S(q,0,.45):-36+140*((q-.45)/.55)**1.3,h=first?hit(t,on1+.044,.012,130)*3:hit(e,on+.066,.04,46)*2.4;if(front&&q<.4)inside(c,EDGE,()=>{c.translate(3+q*8,6+q*14);spr(k+'s',(1-q*2.4)*.9)});c.save();c.translate(0,y+h);c.rotate(0);spr(k);c.restore()}}
 // ---- behind the sign, the sign, the leaves' shadows on it, what holds on to it
 c.save();c.beginPath();c.rect(0,0,800,585);c.clip();hare(c);paws(false);c.restore()
 if(day){c.save();c.translate(400,738);c.scale(320,12);c.fillStyle=rad(c,0,0,1,[0,'rgba(24,30,30,.40)'],[.6,'rgba(24,30,30,.20)'],[1,'rgba(24,30,30,0)']);c.fillRect(-1,-1,2,2);c.restore()}
 spr('sign')
 through(c,g=>sprites(g,img,table)('sign'),g=>{g.translate(400+15*sway(1.35,.5)+9*sway(2.1,2),500+7*sway(1.7,1.2));g.rotate(.022*sway(1.1,.9));g.translate(-400,-505);sprites(g,img,table)('shade',.72)})
 paws(true)
 const plant=(k,x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);c.translate(-x,-y);spr(k);c.restore()},gust=first?hit(t,HIT,.05,46)*.030:hit(e,.62,.12,22)*.012+hit(e,2.00,.12,22)*.010
 plant('ivyR',640,372,.008*sway(1.6,.3)+gust*.3);plant('ivyL',96,690,.007*sway(1.9,1.4)+gust*.3);spr('earth');plant('fernL',158,738,.020*sway(2.0,.2)+gust);plant('fernR',652,738,.022*sway(1.8,1.7)-gust);glass()
 // ---- it gets darker while someone searches; the light of the torch, the reflectors that answer it
 const dark=first?0:(S(e,.560,.720)-S(e,1.440,1.740))*calm;if(dark>.004){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(5,12,20,${(dark*(day?.44:.56)).toFixed(3)})`;c.fillRect(0,0,800,800);c.restore()}
 const [bx,by]=beam(e),on=first||e>1.52||e<.65?0:calm
 if(on>.01){const R=200;through(c,g=>{g.fillStyle=rad(g,bx,by,R,[0,'rgba(0,0,0,1)'],[.38,'rgba(0,0,0,.86)'],[.70,'rgba(0,0,0,.34)'],[1,'rgba(0,0,0,0)']);g.globalAlpha=on*(day?.62:.74);g.fillRect(bx-R,by-R,2*R,2*R);g.globalAlpha=1},g=>sprites(g,img,table)('lit'),add)}
 {const g=gleam(img),k1=first?ramp(t,.520,.640):-1,X1=lerp(20,800,k1),n=floor(lw/.17),gl=floor(rnd(n,7)*DOTS.length),gk=bump(ramp(lw/.17-n,0,1));c.save();c.globalCompositeOperation=add
  DOTS.forEach(([x,y],i)=>{let I=0;if(on>.01){const d=hypot(x-bx,(y-by)*.9);I=1.25*exp(-((d/104)**2))*on*(.74+.26*sin(i*2.4+e*26))}else if(k1>0&&k1<1)I=.62*exp(-(((x-X1-(y-500)*.25)/34)**2));if(!first&&i===gl&&on<=.01)I=max(I,.55*gk*calm);if(I<.02)return;I*=glow;const s=(20+16*min(1,I))*(i%3?1:1.18);c.globalAlpha=min(1,I);c.drawImage(g,x-s,y-s,2*s,2*s)});c.restore()}
 // ---- while one only listens, the hare is seen through the sign
 const ghost=(first?S(t,.185,.215)*(1-S(t,.280,.312)):S(L,.05,.14)*(1-S(L,.44,.58)));if(ghost>.01)inside(c,EDGE,()=>{c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(4,8,14,${(.62*ghost).toFixed(3)})`;c.fillRect(0,0,800,800);c.restore();through(c,hare,g=>{g.setTransform(u,0,0,u,0,0);g.fillStyle=`rgba(238,246,250,${(.96*ghost).toFixed(3)})`;g.fillRect(0,0,800,800)});c.globalAlpha=.30*ghost;hare(c)})
 // ---- what makes no noise is gone; the moth stays
 const gone=S(L,.24,.60);if(gone>0){const x=lerp(-20,970,gone);c.save();c.globalCompositeOperation='destination-out';c.fillStyle=lin(c,x-170,0,x,0,[0,'rgba(0,0,0,1)'],[1,'rgba(0,0,0,0)']);c.fillRect(0,0,800,800);c.restore()}
 if(!first||t>.355){
  const pos=v=>first?along(v,COME):mothAt(v),v=first?t:e,[x0,y0,s0]=pos(v),d=first?.004:.012,[x1,y1]=pos(v+d),[x2,y2]=pos(v-d),fly=first?1-S(t,.622,.636):(e>.150&&e<2.182?S(e,.150,.185)*(1-S(e,2.155,2.182)):0),sp=hypot(x1-x2,y1-y2),turn=sp<.01?0:clamp(atan2(x1-x2,-(y1-y2)),-1.25,1.25)*.62*fly*min(1,sp/6)
  const k=S(L,.10,.60),x=lerp(x0,400,k)+70*sin(PI*k)*(x0>420?.3:-1),y=lerp(y0,628,k)-90*sin(PI*k)*(1-k),s=lerp(s0,.95,k),air=max(fly*(1-S(L,.56,.66)),L>0?S(L,.06,.14)*(1-S(L,.56,.68)):0)
  const idx=lerp(1.45+.75*sin(w*4.1-.6)*(1-exp(-w*3))*(1-S(L,.50,.62)),2.3+2.2*sin((first?t*2.4+.4:now)*64),air),still=lerp(idx,1,S(L,.56,.68)),a=first?S(t,.355,.385):1
  if(air<.5&&L<.05)chip(c,spr,'ms',x+5,y+9,s,turn,.85*(1-air*2)*a)
  c.save();c.translate(x,y+(first?0:4*sin(w*64+1.2)*air*calm));c.rotate(turn*(1-k)+.5*sin(PI*k)*(x0>420?-1:1)*(L>0?1:0));c.scale(s,s);c.globalAlpha=a;film(spr,'m',clamp(still,0,5),6);c.restore()
 }
}
export const shader=`
float l2l(vec3 c){return dot(c,vec3(.30,.59,.11));}
float l2rim(vec2 uv){vec2 e=min(uv,1.-uv);return smoothstep(0.,.050,min(e.x,e.y));}
// what can only be heard: a pale outline, the drawing inside it faint
vec4 l2hear(sampler2D m,vec2 uv,float f){
 float z=log2(float(textureSize(m,0).x)/1024.);vec4 c=textureLod(m,uv,max(0.,z)),b=textureLod(m,uv,3.3+z);float a=textureLod(m,uv,4.8+z).a,l=l2l(c.rgb),d=(l-l2l(b.rgb))*2.3,r=c.a*(1.-smoothstep(.42,.98,b.a/max(c.a,.03))),o=(1.-c.a)*(b.a*.24+a*.30);
 if(light){float v=min(.94,(c.a*(.16+.40*(1.-l/max(c.a,.01)))+max(-d,0.)*.55*c.a+r*.60)*f+o*.50*f);return vec4(vec3(.16,.24,.28)*v,v);}
 float v=min(1.,(c.a*(.055+.40*l*l)+max(d,0.)*.62*c.a+r*.78+o)*f);return vec4(vec3(.74,.90,.96)*v,v);
}
vec4 lastLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=texture(tex,uv);float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.),e=0.,f=1.;
 if(t<.470){float R=(t-${f3(BACK)})*6200.-120.;e=smoothstep(R,R+190.,distance(uv*800.,vec2(400.,470.)));}
 else if(L>0.){e=smoothstep(0.,.13,L)*(1.-smoothstep(.66,.86,L));f+=.45*(exp(-max(0.,L-.29)/.035)*step(.29,L)+exp(-max(0.,L-.41)/.035)*step(.41,L))*smoothstep(.0,.2,L);}
 if(e<=0.)return c;
 return mix(c,l2hear(tex,uv,f)*l2rim(uv),e);
}
vec4 lastCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float h=smoothstep(0.,.046,t),a=clamp((t-.166)/.024,0.,1.),b=clamp((t-.200)/.022,0.,1.),d=clamp((t-.232)/.022,0.,1.);
 // the old logo goes after the noise, three steps, each of them fainter
 vec2 o=vec2(74.*a*a*(3.-2.*a)+86.*b*b*(3.-2.*b)+94.*d*d*(3.-2.*d),-104.*(a*(1.-a)+b*(1.-b)+d*(1.-d)));
 float f=(1.+.85*(exp(-max(0.,t-.190)/.010)*smoothstep(.186,.190,t)*(1.-b)+exp(-max(0.,t-.222)/.010)*smoothstep(.218,.222,t)*(1.-d)))*(1.-.22*a-.26*b)*(1.-smoothstep(.236,.261,t));
 vec2 v=(q-o)/800.,z=min(v,1.-v);vec4 y=vec4(0.);
 if(min(z.x,z.y)>0.){y=textureLod(prevMap,v,0.);if(h>0.)y=mix(y,l2hear(prevMap,v,f),h);if(a>0.)y*=mix(1.,l2rim(uv),a);}
 float g=1.;if(t>${f3(HIT)}){float R=(t-${f3(HIT)})*${SPEED}.,s=distance(q,vec2(${AT[0]}.,${AT[1]}.));g=(1.-smoothstep(R-120.,R,s))*(1.+1.3*exp(-pow((s-R+80.)/62.,2.)));g=max(g,1.-smoothstep(24.,84.,s));}
 vec4 n=g>.001?l2hear(liveMap,uv,g)*l2rim(uv):vec4(0.);
 n=n+y*(1.-n.a);
 if(t>${f3(HIT)}){float s=distance(q,vec2(${AT[0]}.,${AT[1]}.)),b=t-${f3(HIT)},v=min(1.,(exp(-s*s/(260.+b*90000.))*.95+exp(-s/30.)*.50)*exp(-b/.012))*l2rim(uv);n=vec4(light?vec3(.16,.24,.28):vec3(.80,.95,1.),1.)*v+n*(1.-v);}
 return n;
}`
