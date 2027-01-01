// Outer Wilds, second version. A small traveller in a patched suit roasts a marshmallow and watches the sun: the sun is the rabbit. It grows old and red, falls in, bursts blue, and everything stands at the beginning again.
import {TAU,lerp,clamp,rnd,S,ramp,out,back,sprites} from '../kit.js'
import {table} from '../tables/outer.js'
import {lines} from '../tables/outer-lines.js'
export const maps={sheet:new URL('../../../assets/marks/outer.webp',import.meta.url).href}
export const notes={
 idea:'太阳就是那只兔子：两团黑子是 ✕ 眼睛，两根火舌是耳朵，一根竖着，一根折下来。石板上坐着一个穿补丁宇航服的小旅人，守着篝火烤棉花糖。SORA 是四块砂岩，刻着一条自己卷出来的螺旋文字，读到哪里就亮到哪里；STUDIO 刷在营地的木牌上。',
 research:'这款游戏的一切都装在一段会重来的时间里：太阳变老、塌缩、爆开，蓝色的光壳扫过来，再睁眼又回到篝火边。循环段就是这样的一生，棉花糖从生烤到焦，也跟着从头再来。进场是“没人看的时候，东西会换位置”：眼睛闭两次，每次睁开都不一样。离场是黑洞吞掉整个标志，再从白洞吐出一颗棉花糖。字形、刻文的符号和星球都是自己设计的，没有照搬原作。',
 sources:['https://en.wikipedia.org/wiki/Outer_Wilds','https://pcgamer.com/outer-wilds-review']
}
export const overlap=.310,legibleAt=.580,rest=.660
const {sin,cos,min,max,hypot,atan2,pow,exp,abs,PI,floor}=Math
// ---- one life of the sun, in units of one exposure. The logo begins in the middle of a life.
const P=3.0,A0=.87,OLD=1.70,FALL=1.95,BURST=2.08,WIDE=.92,AGAIN=2.46,CX=400,CY=318
const mod=(a,b)=>((a%b)+b)%b
const sunR=e=>{let r=84+30*pow(clamp(e/1.75),1.5);r=lerp(r,134,S(e,OLD,FALL));r=lerp(r,5,pow(clamp((e-FALL)/(BURST-FALL)),2));if(e>=BURST)r=5*(1-S(e,BURST,BURST+.05));if(e>AGAIN)r=84*S(e,AGAIN,P);return r}
const shell=e=>e<BURST?0:640*(1-pow(1-clamp((e-BURST)/WIDE),1.5))
const LET=['S','O','R','A'],MID={S:[122,588],O:[293,588],R:[495,596],A:[660,584]},BOX={S:[40,192],O:[192,398],R:[398,576],A:[576,764]}
// where a letter stands while nobody is looking
const LOST={S:[660,2],O:[492,4],R:[291,-6],A:[128,2]}
// the way of the writing: every stroke with its length, one after another
const WAY=[];let LONG=0
for(const ch of LET)for(const q of lines[ch]){let l=0;const p=new Path2D();q.forEach((a,i)=>{i?p.lineTo(...a):p.moveTo(...a);if(i)l+=hypot(a[0]-q[i-1][0],a[1]-q[i-1][1])});WAY.push({p,l,from:LONG});LONG+=l}
const READ=e=>e<BURST?clamp((e-.22)/1.42):e>=P-.02?0:1
let kept=null,lit_=null
const over=(c,k)=>{const W=c.canvas.width;if(!kept||kept.width!==W){kept=document.createElement('canvas');kept.width=kept.height=W}const x=kept.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,W);x.setTransform(k,0,0,k,0,0);return x}
// the writing of all four letters on one picture, made once
function glow(img){if(lit_?.from===img)return lit_;lit_=document.createElement('canvas');lit_.from=img;lit_.width=lit_.height=1040;const x=lit_.getContext('2d');x.setTransform(1.3,0,0,1.3,0,0);const s=sprites(x,img,table);for(const ch of LET)s('g'+ch);return lit_}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.1),e=mod(w+A0,P),lost=first&&t<.236
 const sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 // ---- how much of each light
 const R=sunR(e),Q=shell(e),away=1-S(L,.05,.30)
 const near=(x,y)=>{if(Q<=0||e>P-.02)return 0;const d=hypot(x-CX,y-CY);return S(Q,d-110,d+50)*(1-S(e,BURST+.20+d*.0007,BURST+.52+d*.0007))*away}
 const up=first?S(t,.40,.60):1,sun=up*clamp((R-20)/70,0,1.35)*(1-S(L,0,.16)),lit=first?S(t,.310,.385):1,fl=lit*(1+.07*sin(now*31)+.05*sin(now*47+1)+.04*sin(now*19+2))*(1-S(L,.05,.26))
 // everything falls into the hole that the sun has left, the nearest first
 const falls=(x,y,a,f,long=.85)=>{if(L<=a){f();return}const g=clamp((L-a)/.38);if(g>=.985)return;const dx=x-CX,dy=y-CY,d=hypot(dx,dy),q=pow(g,long<.8?1.9:2.5),A=atan2(dy,dx)+2.3*pow(g,2.2),D=d*(1-q),s=pow(1-q,.72),z=1+long*sin(PI*pow(g,1.6)),B=A;c.save();c.translate(CX+cos(A)*D,CY+sin(A)*D);c.rotate(B);c.scale(s*z,s/pow(z,.55));c.rotate(-B+(A-atan2(dy,dx))*.8);c.translate(-x,-y);f();c.restore()}
 const piece=(k,x,y,g=1)=>{
  spr(k,g)
  const n=near(x,y);if(fl>.01)spr(k+'_f',g*min(1,fl*(day?.5:.95)),'lighter');if(sun>.01)spr(k+'_s',g*min(1,sun*(day?.45:.9)),'lighter');if(n>.01)spr(k+'_n',g*n*(day?.5:.72),'lighter')}
 // ---- little worlds on their way round the sun
 const eo=first?A0+(t-rest):e,orb=(rx,ry,n,p,y)=>{const a=p+TAU*n*eo/P;return [CX+rx*cos(a)*.990-ry*sin(a)*.139,CY+y-rx*cos(a)*.139+ry*sin(a)*.99,sin(a)]}
 const alive=(x,y)=>(first?S(t,.46,.62):e>=BURST?(e>AGAIN+.05?S(e,AGAIN+.12,P-.03):1-S(Q,hypot(x-CX,y-CY)-34,hypot(x-CX,y-CY)+4)):1)*(1-S(L,.02,.20))
 const world=(k,x,y,z,r,spin,s,half)=>{const v=alive(x,y);if(v<.02)return;c.save();if(z<0){const o=new Path2D();o.rect(0,0,800,800);o.arc(CX,CY,max(1,R*.985),0,TAU);c.clip(o,'evenodd')}
  const m=1-S(L,.02,.20);c.translate(lerp(CX,x,m),lerp(CY,y,m));c.scale(v*s,v*s);c.rotate(spin);c.translate(-400,-400);spr(k);c.translate(400,400);c.rotate(-spin)
  const a=atan2(CY-y,CX-x),g=(px,py)=>{const q=c.createLinearGradient(px+cos(a)*r,py+sin(a)*r,px-cos(a)*r,py-sin(a)*r);q.addColorStop(0,`rgba(255,196,120,${(z>0?.10:.30)*sun})`);q.addColorStop(.42,`rgba(12,8,22,${z>0?.50:.10})`);q.addColorStop(1,`rgba(8,6,18,${z>0?.78:.60})`);c.fillStyle=q;c.beginPath();c.arc(px,py,r*1.02,0,TAU);c.fill()}
  if(half)for(const m of [-1,1])g(cos(spin)*27*m,sin(spin)*27*m);else g(0,0);c.restore()}
 if(!first||t>.45){const p1=orb(292,60,1,2.75,8),p2=orb(200,44,2,.55,32);for(const q of [['home',...p1,21.5,.5-eo*TAU/P,1.05],['twin',...p2,15,.6+TAU*2*eo/P,.92,true]].sort((a,b)=>a[3]-b[3]))world(...q)}
 // ---- trees, letters, board
 const tree=(k,x,y,X=x,Y=y)=>{const n=near(x,y-40),r=.012*sway(2.3,x)+(x<400?-1:1)*.12*n;falls(x,y-40,x<400?.20:.23,()=>{c.save();c.translate(X,Y);c.transform(1,0,-r,1,0,0);c.translate(-x,-y);piece(k,x,y-40);c.restore()})}
 if(lost){tree('pineL',122,480,300,478);tree('pineR',646,480,128,482)}else{tree('pineL',122,480);tree('pineR',646,480)}
 // the writing wakes line by line
 const read=first?READ(A0)*S(t,.44,.655):READ(e),dim=(first||e<BURST?1:1-S(e,BURST+.14,BURST+.70))*(1-S(L,.02,.34)),shown=read*dim>.002
 if(shown){const x=over(c,u),far=read*(LONG+40);x.lineCap='round';x.lineJoin='round';x.lineWidth=44;x.strokeStyle='#fff';for(const q of WAY){const d=far-q.from;if(d<=0)continue;x.setLineDash([min(d,q.l+30),9999]);x.stroke(q.p)}x.setLineDash([]);x.globalCompositeOperation='source-in';x.drawImage(glow(img),0,0,800,800)}
 LET.forEach((ch,i)=>{const [x,y]=MID[ch];falls(x,y,[.24,.14,.16,.27][i],()=>{c.save();if(lost)c.translate(LOST[ch][0]-x,LOST[ch][1]);piece(ch,x,y)
  if(shown){const [a,b]=BOX[ch];c.globalCompositeOperation='lighter';c.globalAlpha=dim*(day?.8:.95);c.drawImage(kept,a*u,460*u,(b-a)*u,260*u,a,460,b-a,260)}c.restore()},.42)})
 falls(400,712,.31,()=>piece('board',400,712),.42)
 // ---- the camp
 falls(400,482,.10,()=>piece('slab',400,482))
 if(!lost){
  falls(528,416,.06,()=>{const r=.010*sway(1.9,4)+.16*near(528,416);c.save();c.translate(528,472);c.rotate(r);c.translate(-528,-472);piece('banjo',528,416);c.restore()})
  const lean=.014*sway(2.1,0)-.06*near(284,400),nod=.030*sway(1.7,1)-.10*S(e,OLD-.1,FALL)*(1-S(e,BURST+.3,P))-.06*near(284,380),dip=.020*sway(2.9,2)+.03*near(330,420)
  const wob=(px,py,r,f)=>{c.save();c.translate(px,py);c.rotate(r);c.translate(-px,-py);f();c.restore()}
  falls(284,410,.03,()=>wob(284,478,lean*.5,()=>{
   wob(272,404,nod,()=>{wob(284,350,.05*sway(2.6,3)-.34*near(284,330),()=>piece('earA',284,330));wob(264,352,.06*sway(2.2,1)-.40*near(264,330),()=>piece('earB',264,330))})
   piece('man',284,440)
   wob(272,404,nod,()=>piece('head',272,372))
   wob(272,430,dip,()=>{piece('arm',330,430);mallow(c,spr,e,fl)})}))}
 falls(400,460,.05,()=>piece('hearth',400,460))
 // ---- what the hole has swallowed comes out of another one: a marshmallow, done to a turn
 if(L>.60){const g=S(L,.60,.68),f=clamp((L-.66)/.15),h=clamp((L-.81)/.13),y=lerp(556,628,f*f)-9*4*h*(1-h);c.save();c.translate(400,y);c.rotate(-1.2+1.05*clamp((L-.62)/.24)+.0*h);c.scale(1.45*g,1.45*g);c.translate(-400,-400);spr('mal1');spr('mal1_f',day?.15:.30,'lighter');c.restore()}
}
function mallow(c,spr,e,fl){
 const a=S(e,.55,1.05),b=S(e,1.45,1.80);c.save();c.translate(386,429);c.scale(1.04,1.04);c.translate(-400,-400);const one=(k,v)=>{if(v<=.01)return;spr(k,v);spr(k+'_f',v*min(1,fl*.8),'lighter')}
 if(e>BURST+.24){one('mal2',1);one('mal0',S(e,BURST+.24,BURST+.40))}else{one('mal0',1);one('mal1',a);one('mal2',b)}
 c.restore()
}
const f3=v=>v.toFixed(4)
export const shader=`
float o2n(vec2 p){
 vec2 g=floor(p),f=p-g;f=f*f*(3.-2.*f);vec4 a=vec4(g.x,g.x+1.,g.x,g.x+1.),b=vec4(g.y,g.y,g.y+1.,g.y+1.),x=fract(a*.1031),y=fract(b*.1030),z=fract(a*.0973),d=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
 vec4 h=fract((x+y+2.*d)*(z+d));vec2 m=mix(h.xz,h.yw,f.x);return mix(m.x,m.y,f.y);
}
float o2two(vec2 p){return .64*o2n(p)+.36*o2n(p*2.03+7.1);}
float o2fbm(vec2 p){return .55*o2n(p)+.29*o2n(p*2.03+7.1)+.16*o2n(p*4.1+3.7);}
// an uneven stick from a to b: distance (x) and how far along (y)
vec2 o2rod(vec2 p,vec2 a,vec2 b,float r,float s){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return vec2(length(p-a-d*k)-mix(r,s,k),k);}
float o2min(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 o2heat(float v,float h){
 vec3 y=mix(vec3(.62,.13,.01),vec3(1.,.44,.05),smoothstep(.0,.36,v));y=mix(y,vec3(1.,.76,.24),smoothstep(.32,.62,v));y=mix(y,vec3(1.,.96,.80),smoothstep(.62,1.,v));
 vec3 o=mix(vec3(.24,.015,.01),vec3(.74,.10,.02),smoothstep(.0,.40,v));o=mix(o,vec3(1.,.32,.06),smoothstep(.36,.72,v));o=mix(o,vec3(1.,.70,.36),smoothstep(.70,1.,v));
 return mix(y,o,h);
}
float o2life(float t){float w=max(0.,now-${f3(rest)});if(t<${f3(rest)})w=0.;return mod(w+${f3(A0)},${f3(P)});}
float o2radius(float e){
 float r=84.+30.*pow(clamp(e/1.75,0.,1.),1.5);r=mix(r,134.,smoothstep(${f3(OLD)},${f3(FALL)},e));r=mix(r,5.,sq(clamp((e-${f3(FALL)})/${f3(BURST-FALL)},0.,1.)));
 if(e>=${f3(BURST)})r=5.*(1.-smoothstep(${f3(BURST)},${f3(BURST+.05)},e));if(e>${f3(AGAIN)})r=84.*smoothstep(${f3(AGAIN)},${f3(P)},e);return r;
}
// The sun: colour times coverage. A ball of fire with two crosses of dark spots and a nose, and two tongues that are its ears.
vec4 o2sun(vec2 q,vec2 c,float R,float h,float ears){
 vec2 d=(q-c)/max(R,1.);float r=length(d);if(r>3.4||R<1.)return vec4(0.);
 vec4 o=vec4(0.);float T=now;
 vec2 dr=d/max(r,.001);float ray=.70+.60*o2n(dr*2.6+vec2(9.,T*.5))*o2n(dr*5.+vec2(3.+T*.4,r*1.2-T*.8));float k=exp(-max(r-.96,0.)*2.7)*ray*.60*smoothstep(3.3,1.8,r);
 vec3 gc=mix(mix(vec3(1.,.44,.09),vec3(1.,.18,.03),smoothstep(.95,1.8,r)),vec3(1.,.13,.03),h);if(light)k*=.72;o=vec4(gc*k,k);
 if(d.y<.2&&ears>.12){
  vec2 p=d;float lift=clamp(-d.y-.8,0.,2.);p.x+=(o2n(vec2(d.x*2.6,d.y*2.2+T*2.4))-.5)*.20*lift;p.y+=(o2n(vec2(d.x*3.4+5.,d.y*2.+T*2.0))-.5)*.10*lift;
  p.y=-.86+(p.y+.86)/ears;
  vec2 a=o2rod(p,vec2(-.36,-.84),vec2(-.50,-1.50),.145,.225),b=o2rod(p,vec2(-.50,-1.50),vec2(-.43,-2.16),.225,.035),f=o2rod(p,vec2(.38,-.84),vec2(.66,-1.60),.145,.205),g=o2rod(p,vec2(.66,-1.60),vec2(1.28,-1.38),.205,.03);
  float e1=o2min(a.x,b.x,.10),e2=o2min(f.x,g.x,.16),e=min(e1,e2);
  float fl=o2fbm(vec2(d.x*7.5+o2n(vec2(d.x*4.,d.y*3.+T*1.6))*1.4,d.y*2.6+T*2.2)),edge=e+(fl-.5)*.15;
  float m=smoothstep(.035,-.045,edge)*smoothstep(.12,.40,ears),core=smoothstep(.0,-.16,e),in_=smoothstep(-.055,-.105,e+(fl-.5)*.07);
  float v=.38+.55*core+.48*(fl-.5);v-=in_*.30*smoothstep(-.95,-1.2,p.y);v-=.20*smoothstep(-1.6,-2.2,p.y)*(1.-core);
  vec3 col=o2heat(clamp(v,0.,1.),h);float halo=exp(-max(e,0.)*6.)*.40*smoothstep(-.7,-1.1,d.y);
  halo*=(1.-m)*(1.-o.a);o+=vec4(gc*halo,halo);o=vec4(col*m,m)+o*(1.-m);
 }
 if(r<1.09){
  float z=sqrt(max(0.,1.-r*r));vec2 s=d/(1.+z)*1.7;s.x+=T*.05;
  float w1=o2two(s*2.4+vec2(0.,T*.22)),w2=o2two(s*2.4+vec2(5.2,-T*.18));vec2 b=s*3.6+vec2(w1,w2)*2.3;float f=o2fbm(b+T*.10),rd=1.-abs(2.*o2n(b*1.7+3.)-1.);
  float v=.60+1.28*(f-.5)+.18*(rd-.5);v*=mix(.56,1.06,pow(z,.55));v+=.12*smoothstep(.75,1.,r)*(1.-h*.4);
  vec2 g=d+(vec2(w1,w2)-.5)*.055;float fx=1.;
  for(int i=0;i<2;i++){float sx=i==0?-1.:1.;vec2 j=g-vec2(sx*.42,-.05);vec2 l=vec2(j.x+j.y,j.x-j.y)*.7071;vec2 aa=abs(l);fx=min(fx,min(max(aa.x-.225,aa.y-.048),max(aa.y-.225,aa.x-.048)));}
  vec2 n=g-vec2(0.,.27);fx=min(fx,max(abs(n.x)*.86+n.y*.62-.070,-n.y-.050));fx=min(fx,max(abs(n.x)-.017,abs(n.y-.150)-.060));
  float um=smoothstep(.030,-.014,fx),pen=smoothstep(.125,.0,fx)*(1.-um);v=mix(v,v*.60,pen*(.6+.5*rd));
  vec3 col=o2heat(clamp(v,0.,1.),h);col=mix(col,mix(vec3(.13,.028,.012),vec3(.07,.008,.006),h),um*.96);
  float m=smoothstep(1.010,.985,r+(o2n(dr*9.+T*2.5)-.5)*.022);o=vec4(col*m,m)+o*(1.-m);
 }
 return o;
}
float o2peek(float t){return .60*(1.-pow(1.-clamp((t-.345)/.095,0.,1.),2.5))+.40*(1.-pow(1.-clamp((t-.480)/.125,0.,1.),3.))+.035*sin(3.14159*clamp((t-.520)/.130,0.,1.));}
vec4 outerLayer(sampler2D tex,vec2 uv,float t){
 vec2 q=uv*800.,ed=min(uv,1.-uv),hc=vec2(${f3(CX)},${f3(CY)}),hd=q-hc;float hr=length(hd);
 float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.),e=o2life(t),R=o2radius(e)*(1.-smoothstep(0.,.15,L)),h=smoothstep(.35,1.90,e)*(1.-step(${f3(BURST)},e));
 // the hole bends what lies behind it
 float H=L<=0.?0.:(26.+10.*smoothstep(.2,.6,L))*smoothstep(.07,.20,L)*(1.-smoothstep(.72,.90,L));vec2 at=uv;
 if(H>.5&&hr>1.)at=uv+hd/hr*(H*H*1.15/hr)*smoothstep(H*6.,H*2.,hr)/800.;
 vec4 c=textureLod(tex,at,0.);if(!light)c.rgb*=mix(.60,1.,smoothstep(.295,.52,t));
 float rise=t<${f3(rest)}?o2peek(t):1.,ears=(e>${f3(AGAIN)}?smoothstep(${f3(AGAIN+.18)},${f3(P-.02)},e):1.);
 vec4 s=vec4(0.);if(rise>.002)s=o2sun(q,hc+vec2(0.,380.*(1.-rise)),R,h,ears);
 if(t<${f3(rest)})s*=mix(smoothstep(476.,470.,q.y),1.,smoothstep(.58,.655,t));
 s*=mix(1.,.55,smoothstep(470.,500.,q.y));
 c=c+s*(1.-c.a);
 // the camp fire
 vec2 f=(q-vec2(401.,464.))*vec2(1.,-1.);float F=t<${f3(rest)}?smoothstep(.312,.390,t):1.;F*=1.-smoothstep(.02,.16,L);
 if(F>.01&&abs(f.x)<46.&&f.y>-10.&&f.y<96.){
  float Y=62.*F,y=f.y/Y,a1=o2fbm(vec2(f.x*.060+3.,f.y*.034-now*5.6)),a2=o2n(vec2(f.x*.11,f.y*.060-now*9.));float x=(f.x+(a1-.5)*40.*clamp(y,0.,1.2))/(26.*F+3.);
  float w=.98*pow(clamp(1.-y,0.,1.),.62)*smoothstep(-.14,.12,y)+.02,b=(1.-abs(x)/w)*1.25+(a1-.5)*1.3+(a2-.5)*.5-.32*max(y,0.);float m=smoothstep(.02,.34,b)*smoothstep(1.25,.75,y)*smoothstep(-.12,.02,y);
  float in1=smoothstep(.34,.95,b-y*.25);vec3 col=mix(vec3(.94,.20,.02),vec3(1.,.56,.08),smoothstep(.06,.42,b));col=mix(col,vec3(1.,.91,.56),in1);float al=m*mix(.78,1.,in1);c=vec4(col*al,al)+c*(1.-al);
 }
 // the blast: a shell of blue fire that runs over everything
 if(e>${f3(BURST)}&&e<${f3(BURST+WIDE)}){
  float x=(e-${f3(BURST)})/${f3(WIDE)},Q=640.*(1.-pow(1.-x,1.5)),n1=o2two(hd/hr*3.4+vec2(Q*.006-hr*.010,hr*.008)),n2=o2n(hd/hr*8.+vec2(4.,hr*.020-now*3.));
  float rr=hr+(n1-.5)*(16.+Q*.16),wd=9.+Q*.050,fr=exp(-sq((rr-Q)/wd)),tr=(rr<Q?exp(-(Q-rr)/(16.+Q*.24)):0.)*(.35+.9*n2*n1),fade=(1.-smoothstep(.13,.54,x))*(1.-smoothstep(.05,.30,L));
  float ball=exp(-hr/(20.+Q*.30))*(1.-smoothstep(.0,.42,x)),n3=o2n(hd/hr*17.+vec2(hr*.05-now*5.,2.)),g=(fr*(.40+1.10*n3*n1+.33*n2)+tr*.60)*fade+ball*.9;vec3 bc=mix(vec3(.05,.20,.95),vec3(.30,.60,1.),smoothstep(.10,.55,g));bc=mix(bc,vec3(.86,.95,1.),smoothstep(.55,1.05,g));
  g=clamp(g,0.,.95);c=vec4(bc*g,g)+c*(1.-g*(light?1.:.8));c.a=min(c.a,1.);
 }
 // a hole where the sun was, with the light that still runs round it; and a white one that gives back
 if(H>.5){
  float an=atan(hd.y,hd.x),x=hr/H,a1=an+L*13.-x*1.1,a2=an+L*8.-x*.9,sp=o2n(vec2(cos(a1),sin(a1))*1.8+x*.7)*.7+o2n(vec2(cos(a2),sin(a2))*4.4+x*1.6)*.5,ring=exp(-sq((x-1.16)*9.)),disc=smoothstep(1.05,1.35,x)*exp(-(x-1.2)*1.15)*sp;
  float g=clamp(ring*1.1+disc*1.0,0.,1.)*smoothstep(4.6,2.5,x);vec3 bc=mix(vec3(1.,.36,.06),vec3(1.,.88,.62),clamp(ring+disc*.5,0.,1.));c=vec4(bc*g,g)+c*(1.-g);c=mix(c,vec4(.004,.003,.006,1.),smoothstep(1.06,.98,x));
 }
 float W=L<=0.?0.:15.*smoothstep(.50,.60,L)*(1.-smoothstep(.76,.90,L));
 if(W>.5){vec2 wd=(q-vec2(400.,552.))*vec2(1.,1.7);float x=length(wd)/W,g=exp(-max(x-.8,0.)*1.9)*smoothstep(4.5,2.5,x);vec3 bc=mix(vec3(.26,.52,1.),vec3(.95,.98,1.),smoothstep(1.7,.7,x));c=vec4(bc*g,g)+c*(1.-g);}
 return c*mix(1.,smoothstep(.002,.030,min(ed.x,ed.y)),smoothstep(.34,.44,t));
}
// Things change place while nobody looks: the eye closes twice, and each time it opens on something else.
vec4 outerCut(vec2 uv,float t,vec2 p,float k){
 float o=t<.086?1.-smoothstep(.030,.083,t):t<.236?smoothstep(.089,.134,t)*(1.-smoothstep(.196,.233,t)):smoothstep(.239,.302,t);
 vec2 q=uv*800.;float x=(q.x-400.)/400.,y=q.y-400.-46.*(1.-o),half_=940.*pow(o,1.7)*(1.-.52*x*x),lid=smoothstep(0.,14.+70.*o,half_-abs(y)),b=(1.-o)*2.6;
 if(o>.999)lid=1.;
 if(t<.086)return textureLod(prevMap,uv,b)*lid;
 vec4 c=textureLod(liveMap,uv,0.);if(!light)c.rgb*=.60+.40*smoothstep(.295,.52,t);
 if(t<.236){vec2 m=(q-vec2(445.,335.))/150.;vec2 i=step(vec2(0.),m)*step(m,vec2(1.));vec4 z=textureLod(prevMap,m,1.9)*i.x*i.y;z.rgb*=.86;c=z+c*(1.-z.a);}
 return c*lid;
}`
