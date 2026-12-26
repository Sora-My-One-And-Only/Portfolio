// Persona 5 Royal, second version: a phantom rabbit cut out of black card. A real glove holds the white mask, one eye burns blue; the four letters are stolen from other logos of this set.
// Papers and prints: paint/persona_print.py; modelled in Blender: paint/persona_set.py; put together in paint/persona_pack.py.
import {clamp,lerp,ramp,S,out,back,since,fract,rnd,sprites,put,chip,poly,fill,inside} from '../kit.js'
import {table} from '../tables/persona.js'
export const maps={sheet:new URL('../../../assets/marks/persona.webp',import.meta.url).href}
export const notes={
 idea:'怪盗的预告信，用真材料拼的。兔子是黑卡纸一层层剪出来的，白边是纸芯；一只红皮手套捏着白漆面具的一角，左眼烧着蓝火，右眼从面具后面打量你。领结是校服的红黑格子呢。SORA 四个字母是从别的标志那里偷来的：S 来自通缉令，O 是滚轮里还在跑的小人，R 是充气的抱枕字，A 是招牌上的灯泡字，各自剪下来，印成报纸网点，用胶带贴上。STUDIO 是一条红色标签带。',
 research:'P5R 的画面语言：撕开的红纸、黑底白边的剪影、半调网点、用不同杂志的字拼成的预告信、斜着切进来的眼睛特写、全员总攻击的斩击和两色定格、摘下面具时眼睛里喷出的蓝色火焰。白面具、红皮手套和校服格子裤是主角的三样东西。没有用标题原来的字，也没有用红色五角星。',
 sources:['https://persona.atlus.com/p5r/','https://store.steampowered.com/app/1687950/Persona_5_Royal/']
}
export const overlap=.232
export const legibleAt=.470
export const rest=.62
const {sin,cos,PI,abs,min,max,exp,pow,floor}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
// ---- five strokes through the old logo: a place on the line, its angle, how far the halves slip, when
const CUTS=[[400,330,-.49,15],[410,470,.40,-17],[330,400,1.19,14],[480,380,-1.08,-16],[400,304,-.265,20]],A0=.018,DT=.021
// the inside of the red poster, for the eyes that look through the tear
const TORN=[[52,362],[214,236],[300,182],[520,128],[668,78],[752,62],[738,200],[752,308],[640,358],[520,378],[350,438],[180,476],[78,520],[70,440]]
const EYE=[349,291],EYE2=[451,291],STAR=[400,76],LAND=[400,640],TILT=.265
// ---- how things move while the logo simply stands there
const TAP=.10,EVERY=2.3,FLARE=1.22
const letters=[['S',142,556,.335,-1,[72,462]],['O',314,582,.360,1,[250,503]],['R',487,580,.385,-1,[440,480]],['A',655,552,.410,1,[706,458]]]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0);const spr=sprites(c,img,table)
 const L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.09),left=now-(L>0?t-rest:0)
 const sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 // a piece, and before it what it throws on the ones below
 const lay=(k,o={},far=1,sh='_'+k)=>{if(table[sh]&&far>0){c.save();c.globalCompositeOperation='source-atop';put(c,spr,sh,{...o,x:(o.x||0)+5.5*far,y:(o.y||0)+7.5*far,a:min(1,1.25-.25*far)*(o.a??1)});c.restore()}put(c,spr,k,o)}
 const glow=(k,x,y,s,a,r=0)=>{if(a<=.003||s<=.01)return;c.save();if(!T.light)c.globalCompositeOperation='lighter';c.translate(x,y);if(r)c.rotate(r);c.scale(s,s);spr(T.light&&k==='star'?'dusk':k,T.light?a*.75:a);c.restore()}
 const frame='f'+floor((now*52)%18)
 const flame=(x,y,s,r=0,a=1)=>{if(s<=.02||a<=0)return;glow('blue',x,y-10*s,1.5*s,.62*a);chip(c,spr,frame,x,y,s,r,a);glow('blue',x-4*s,y-46*s,1.5*s,.30*a)}
 // ================================================ leaving, the last part: only the mask is left
 if(L>.64){mask(L);return}
 // ---- the strokes
 if(t<.20)for(let i=0;i<5;i++){
  const v=(t-A0-i*DT)/.052;if(v<=0||v>=1)continue;const [x,y,a]=CUTS[i],h=-560+1120*min(1,v*3),e=-560+1120*clamp((v-.18)/.82),W=7.5*(1-v*.75)
  c.save();c.translate(x,y);c.rotate(a);const long=max(1,h-e);fill(c,poly([e,0],[e+long*.72,-W-2.4],[h+8,0],[e+long*.72,W+2.4]),'#0c0a0c');fill(c,poly([e+6,0],[e+long*.70,-W],[h,0],[e+long*.70,W]),i%2?'#f6f2ea':'#e8141f')
  if(v<.36){const q=1-v/.36;fill(c,poly([h-150*q-30,-13*q],[h+34,0],[h-110*q-30,13*q],[h-60*q-20,0]),'#0c0a0c')}
  c.restore()
 }
 // ---- the posters tear open along the last stroke: first a slit, then all of it
 const open=first?lerp(0,.40,out(ramp(t,.128,.158)))+.05*ramp(t,.158,.246)+.55*back(S(t,.244,.318),1.1):1;if(open<=.004)return
 const jolt=letters.reduce((s,l)=>s+hit(t,l[3]+.030,.018,150),0)*1.6
 const paper=(k,lag,r,x,y)=>{const o=first?lerp(0,.40,out(ramp(t,.128+lag,.158+lag)))+.05*ramp(t,.158,.246)+.55*back(S(t,.244+lag,.318+lag),1.1):1;if(o<=.004)return;c.save();c.translate(400,304);c.rotate(-TILT+r);c.scale(1,o);c.rotate(TILT);c.translate(-400+x,-304+y);if(k==='red')lay('red',{},.8);else spr(k);c.restore()}
 paper('black',.006,-.0045*sway(1.7,.3),-2.2*sway(2.1,1.0),1.6*sway(2.6,.4));paper('red',0,.0035*sway(1.9,2.0),2.4*sway(2.3,.2),1.2*sway(1.8,1.7))
 // ---- eyes in the slit
 const zoom=first?lerp(2.35,1,out(ramp(t,.246,.306)))-.05*bump(t,.290,.345):1,wide=S(t,.246,.292)
 const clip=first&&wide<1?poly(...TORN.map(([x,y])=>{const X=x-400,Y=y-304,co=cos(TILT),si=sin(TILT),a=(X*co-Y*si)*(1+2.2*wide),b=(X*si+Y*co)*open*(1+5*wide);return [400+a*co+b*si,304-a*si+b*co]})):null
 if(first&&t<.258){
  if(t>.148){const k=out(ramp(t,.148,.180)),x=400+320*(1-k)-26*ramp(t,.18,.258),y=306-86*(1-k)+7*ramp(t,.18,.258);inside(c,clip,()=>{c.save();c.translate(x,y);c.rotate(-.10);c.scale(zoom,zoom);c.translate(-400,-290);spr('close');flame(...EYE,1.0*back(ramp(t,.196,.228),2.2));c.restore()})}
  return
 }
 // ---- the rabbit
 const tap=(q=>q<0?0:max(bump(q,0,.13),bump(q,.15,.28)))(calm>.5?since(now,rest+TAP,EVERY):-1),tq=since(left,rest+TAP,EVERY),knock=tq<0?0:(hit(tq,.125,.05,30)+hit(tq,.275,.07,30))*calm
 const fq=since(left,rest+FLARE,EVERY),fl=fq<0?0:bump(fq,0,.62)*calm,glance=(()=>{const q=since(left,rest+.55,EVERY);return q<0?0:(S(q,0,.10)*(1-S(q,.52,.64))-1.0*S(q,.95,1.05)*(1-S(q,1.35,1.48)))*calm})()
 const rip=S(L,.045,.115),pull=S(L,0,.045)*(1-rip),burn=ramp(L,.13,.60)
 const hr=.011*sway(2.3,.4)+.006*knock+.05*bump(L,.045,.20)-.018*pull,hy=2.4*sway(2.9,1.0)+jolt+1.4*knock,hx=2.0*sway(1.6,.5)
 const body=()=>{
  const grow=k=>first?back(ramp(t,.252+k,.292+k),2.0):1,H={x:hx,y:hy,r:hr,o:[400,440]}
  const within=(k,o={},far,sh)=>{c.save();c.translate(400+hx,440+hy);c.rotate(hr);c.translate(-400,-440);lay(k,o,far,sh);c.restore()}
  // the arm follows the hand
  const gx=hx*.9+66*rip*(1-.3*S(L,.2,.3))-5*pull,gy=hy*.8-52*rip+3*pull,gr=hr*.8+.16*rip-.02*pull
  lay('sleeve',{x:gx*.34,y:gy*.45,r:gr*.35,o:[700,560]},1)
  const flick=fq<0?0:hit(fq,.10,.10,24)*calm
  within('earL',{r:.05*flick+.012*sway(2.1,1.4)+.10*hit(L,.05,.05,30),s:[1,grow(0)],o:[330,236]});within('earR',{s:[1,grow(.006)],r:-.012*sway(2.4,.2),o:[474,236]});within('tipR',{r:-.012*sway(2.4,.2)+.07*flick+.030*sway(2.7,.9)-.12*hit(L,.05,.05,30),s:grow(.010),o:[486,116]},1.1)
  lay('bust',{x:hx*.3,y:hy*.3,o:[400,560]},1)
  c.save();c.translate(400+hx,440+hy);c.rotate(hr);c.translate(-400,-440)
  lay('head',{},1)
  // what looks out from behind the mask
  const off=rip>.02
  if(!off){c.save();spr('sclera');put(c,spr,'iris',{x:8.5*glance,y:1.5*abs(glance)});c.restore()}
  const mx=68*rip-3*pull,my=-46*rip+2*pull,mr=.52*rip-.05*pull+.010*knock
  const cover=()=>{if(!off||L<.115)lay('mask',{x:mx-1.2*knock,y:my+1.0*knock,r:mr,o:[508,262]},1+2.4*rip)},front=rip>.10;if(!front)cover()
  if(rip<.5)spr('nose',1)
  if(!off)flame(EYE[0],EYE[1]+1,(first?1:1+.32*fl),.03*sway(2.2,0))
  const both=a=>{const s=lerp(1,1.7,S(L,.05,.16))*(1-S(L,.20,.27));flame(...EYE,s,-.05,a);flame(...EYE2,s*S(L,.05,.11),.10,a)};if(off)both(1)
  const h1=.020*sway(2.6,.3)+.10*hit(L,.05,.045,32)+.006*knock,h2=.020*sway(2.4,1.9)-.10*hit(L,.05,.045,32)
  if(!off)c.save()
  lay('hairL',{r:h1,o:[396,180]},.8);lay('hairR',{r:-h2,o:[404,180]},.8);lay('lock',{r:.016*sway(3.0,.8)+.07*hit(L,.055,.05,30),o:[398,172]},.7)
  if(!off)c.restore()
  // the fire licks over the hair as well
  if(!off)flame(EYE[0],EYE[1]+1,(first?1:1+.32*fl),.03*sway(2.2,0),.62);else both(.62)
  if(front)cover()
  c.restore()
  // a spark on the teeth
  if(fl>0){const q=ramp(fq,.10,.34),s=sin(q*PI);glow('star',444+hx,366+hy,.95*s,s,.5*q)}
  const g='g'+Math.round(4*(off?S(L,.115,.16):tap));lay(g,{x:gx,y:gy+1.5*knock,r:gr,o:[640,470],s:first?lerp(1.25,1,out(ramp(t,.27,.32))):1},1.3,'_g')
 }
 if(first&&(zoom!==1||wide<1)){c.save();if(clip&&wide<1)c.clip(clip);c.translate(400,lerp(306,290,S(t,.246,.306)));c.rotate(-.10*(1-S(t,.246,.300)));c.scale(zoom,zoom);c.translate(-400,-290);body();c.restore()}else body()
 // ---- the stolen letters are slapped on
 for(const [i,[k,x,y,a,sg,pin]] of letters.entries()){
  const q=ramp(t,a,a+.032);if(q<=0)continue;const m=1-q*q*(1.4-.4*q),r=sg*.75*m+.045*hit(t,a+.030,.022,140)*sg+.0085*sway(1.9+.23*i,i*1.7),z=1+.80*m-.035*bump(t,a+.030,a+.052)
  const X=m*[-34,-24,24,30][i],Y=m*[40,64,60,-70][i]
  c.save();c.translate(X,Y);lay(k,{r,s:z,a:min(1,q*4),o:q<1?[x,y]:pin},1+7*m);c.restore()
 }
 // ---- the label is pressed on, one letter after the other
 {const n=6,p=t<rest?ramp(t,.436,.510)*n:n;if(p>0){const f=min(n,floor(p)+S(fract(p),.0,.62)),X=196+f/n*414;c.save();if(f<n){c.beginPath();c.rect(150,640,X-150,140);c.clip()}lay('label',{y:.6*jolt,r:.004*sway(2.2,.6),o:[402,712]},.8);c.restore()
  if(f<n&&fract(p)<.62){fill(c,poly([X-3,700-25+(X-196)*.07],[X+4,700-25+(X-196)*.07],[X+4,700+27+(X-196)*.07],[X-3,700+27+(X-196)*.07]),'#fff6ee')}}}
 // ---- golden glints, one place after the other
 if(!first&&calm>0){const q=since(now,rest+.18,.74);if(q>=0){const i=floor((now-rest-.18)/.74)%4,[x,y,s]=[[688,96,.9],[118,470,.75],[566,690,.8],[330,74,.75]][i],k=sin(ramp(q,0,.36)*PI);glow('star',x,y,s*k,k*calm,.6*q)}}
 if(L>.115)mask(L)
 function mask(L){
  // thrown up it becomes a star, and comes down again when everything else has gone
  const up=ramp(L,.115,.215),down=ramp(L,.60,.785);let x,y,s,r,f
  if(L<.60){const k=out(up);x=lerp(466,STAR[0],k);y=lerp(238,STAR[1],1-pow(1-up,1.8));s=lerp(1,.075,k);r=.52+5.2*up;f=cos(up*9.5)
   if(up>=1){const v=ramp(L,.215,.60);const tw=S(L,.205,.25)*(1-S(L,.57,.61));glow('star',...STAR,(1.35+.25*sin(v*15))*tw,tw,.4*v)}
   if(up<1){c.save();c.translate(x,y);c.rotate(r);c.scale(s*f,s);c.translate(-400,-290);spr('mask');c.restore()}
   return}
  const fall=down*down,b=ramp(L,.785,.865),rock=hit(L,.865,.040,32);x=LAND[0]+9*sin(down*PI)-0;y=lerp(STAR[1],LAND[1],fall)-24*4*b*(1-b);s=lerp(.075,1.02,pow(down,.85));r=lerp(-4.6,-.07,down<1?down:1)+.10*sin(b*PI)*1+.06*rock;f=down<1?cos((1-down)*8.2):1
  if(L>=.785){c.save();c.globalAlpha=(T.light?.42:.5)*S(L,.76,.82)*(1-.35*4*b*(1-b));c.translate(LAND[0]+5,LAND[1]+10);c.scale(s,s*.96);c.rotate(-.07);c.translate(-400,-290);spr('_mask');c.restore()}
  c.save();c.translate(x,y);c.rotate(r);c.scale(s*f,s);c.translate(-400,-290);spr('mask');c.restore()
  const k=S(L,.70,.79)*(1-S(L,.80,.93));if(k>0){c.save();c.translate(x,y);c.rotate(r*.2);c.scale(s,s);flame(-51,1,.75*k);c.restore()}
 }
}
export const shader=`
const vec4 personaLine[5]=vec4[5](${CUTS.map(q=>`vec4(${q.map(v=>v.toFixed(3)).join(',')})`).join(',')});
vec4 personaLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv);vec4 s=textureLod(tex,uv,0.);float edge=mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t)),L=(t-${rest.toFixed(3)})/${(1-rest).toFixed(3)};
 if(L>.13&&L<.64){
  // the face catches fire, and the fire eats the whole collage
  vec2 q=uv*800.;float st=step(length(q-vec2(${STAR.join('.,')}.)),30.);
  vec2 d=vec2(max(abs(q.x-400.)-51.,0.),q.y-291.);d.y*=d.y<0.?.82:1.;float b=length(d)+64.*(noise(q/74.)-.5)+30.*(noise(q/27.+7.)-.5)+11.*(noise(q/9.+3.)-.5),k=(L-.13)/.47,f=660.*pow(k,1.22)-20.-b;
  float a=max(s.a,max(textureLod(tex,uv+vec2(0.,.018),0.).a,textureLod(tex,uv+vec2(.004,.040),0.).a)*smoothstep(0.,40.,f));
  vec3 c=s.rgb*mix(1.,.06,smoothstep(-30.,-5.,f));c+=s.a*(vec3(.02,.10,.55)*smoothstep(-34.,-6.,f)+vec3(.25,.75,1.)*smoothstep(-7.,-1.,f));
  if(f<=0.)return vec4(min(c,vec3(s.a)),s.a)*edge;
  float w=mix(46.,88.,smoothstep(0.,.5,k)),n=noise(vec2(q.x/25.,q.y/48.+now*46.)),m=noise(vec2(q.x/11.+5.,q.y/24.+now*70.)),v=1.-f/w+(n-.52)*1.5+(m-.5)*.62;
  vec3 h=mix(vec3(.02,.06,.50),vec3(.04,.24,.98),smoothstep(.10,.24,v));h=mix(h,vec3(.10,.62,1.),smoothstep(.40,.58,v));h=mix(h,vec3(.80,.96,1.),smoothstep(.86,1.06,v));
  float z=smoothstep(.02,.13,v)*a;vec4 o=vec4(h*z,z);
  // flakes of burnt paper go up
  vec2 g=vec2(q.x+9.*sin(q.y*.03+now*8.),q.y+now*620.),i=floor(g/62.),r=fract(g/62.)-.5;vec2 j=vec2(hash(i),hash(i+17.))-.5;r-=j*.6;float w0=hash(i+31.)*6.28,y=max(abs(r.x*cos(w0)+r.y*sin(w0)),abs(r.y*cos(w0+.5)-r.x*sin(w0+.5))*1.5),p=step(.62,hash(i+5.))*smoothstep(8.,40.,f)*smoothstep(270.,130.,f)*smoothstep(.088,.072,y);
  vec4 x=vec4(mix(vec3(.05,.06,.09),vec3(.16,.58,1.),smoothstep(-.05,.07,r.x*.7+r.y)),1.)*p*(1.-smoothstep(.55,.64,L));x+=o*(1.-x.a);return (x+st*(s-x*s.a))*edge;
 }
 return s*edge;
}
// Arriving: an all-out attack. Five strokes cut the old logo, its halves slip, it freezes in black and red, then the pieces fly apart.
vec4 personaCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=personaLayer(liveMap,uv,t);vec2 q=uv*800.;float m=1.,B=max(0.,t-.134)/.075;B=B*B*(1.6-.6*B);
 for(int i=4;i>=0;i--){
  float e=clamp((t-${A0.toFixed(3)}-float(i)*${DT.toFixed(3)})/.016,0.,1.);if(e<=0.)continue;e=e*e*(3.-2.*e);
  vec4 l=personaLine[i];vec2 d=vec2(cos(l.z),sin(l.z)),n=vec2(-d.y,d.x);float h=dot(q-l.xy,n),g=2.6*e+B*(130.+45.*float(i)),x=h<0.?-1.:1.;
  m*=smoothstep(g-.8,g+.8,abs(h));q-=x*(n*g+d*l.w*e);
 }
 vec2 o=q/800.,w=min(o,1.-o);vec4 a=textureLod(prevMap,o,0.)*m*step(0.,min(w.x,w.y))*(1.-smoothstep(.185,.222,t));
 // two tones
 float y=dot(a.rgb,vec3(.3,.59,.11))/max(a.a,.02),z=smoothstep(.104,.126,t);a.rgb=mix(a.rgb,a.a*mix(vec3(.035,.025,.032),vec3(.88,.055,.095),smoothstep(.30,.36,y)),z);
 return s+a*(1.-s.a);
}`
