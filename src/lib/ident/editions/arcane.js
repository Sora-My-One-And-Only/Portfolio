// ARCANE CHRONICLE, second version: a spell book bound by hand. A leaf goes over, and out of the fold stands a rabbit mage of heavy painted paper; four elements turn round it on a brass ring.
// Papers and paintings: paint/arcane_print.py; modelled in Blender: paint/arcane_set.py; put together in paint/arcane_pack.py.
import {lerp,ramp,S,out,back,since,fract,rnd,sprites,put,chip,poly,fill} from '../kit.js'
import {table} from '../tables/arcane.js'
export const maps={sheet:new URL('../../../assets/marks/arcane.webp',import.meta.url).href}
export const notes={
 idea:'一本手工装订的魔法书，翻开就是一座立体书。书页中间的法阵上立着纸做的兔子法师：尖帽是四层套在一起的纸筒，两只长耳朵是大号毛笔在厚棉纸上扫出来的两笔，末端真的剪成笔锋，眼睛是缝着十字线的牛角扣，领结是红绸带。SORA 四个字母从一叠纸里锯出来，只有最上面一张上了水彩；STUDIO 用墨写在书口上，像老图书馆的做法。背后的黄铜星盘带着火、水、雷、风四枚剪纸，转到右上角的那一枚会点亮。',
 research:'自己的游戏：露米娅的冒险谭，纸、墨和水彩的绘本世界，魔法分火、水、雷、风四种。没有用游戏里的场景和按键，也没有用游戏里的图，纸张、皮面和颜料都是另做的材质。',
 sources:[]
}
export const overlap=.304
export const legibleAt=.500
export const rest=.66
const {sin,cos,PI,min,max,exp,floor,atan2}=Math,Q=PI/2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
// ---- the ring behind the rabbit: where it stands, where a sign burns, how often it goes on by a quarter
const CX=400,CY=300,RR=228,A0=atan2(217-CY,612-CX),SIGNS=['fire','water','bolt','wind']
const BLUR=[[228,8.4,'#f0c573',1],[212.4,2.2,'#edc576',1],[221.2,5.8,'#e8c176',.21]]
const EVERY=2.0,FIRST=1.5,TURN=.36
// what the light does to paper: a little deeper than the light itself, or cream would turn yellow and white
const LAMP=['#ff7624','#3f86ff','#8f66ff','#3fce86']
const SHADE=[[0,0],[.25,.3],[.6,.85],[1,1]]
const LIGHT=['#ff8a34','#3f9dff','#9f70ff','#4fd98c'],LINE=['#e2561c','#1f7ddb','#8650dc','#1f9c5c']
// which sign burns, how brightly, how far the ring has turned
const wheel=w=>{const q=w-FIRST;if(q<0)return {e:0,on:1-S(w,FIRST-.22,FIRST-.02),turn:0,go:0,age:w+.12}
 const n=floor(q/EVERY),v=q-n*EVERY,k=min(1,v/TURN),old=v<TURN*.6
 return {e:(n+(old?0:1))%4,on:old?0:S(v,TURN*.8,TURN+.16)*(1-S(v,EVERY-.22,EVERY-.02)),turn:Q*(n+k*k*(3-2*k)+.007*hit(v,TURN,.05,38)),go:k<1?sin(k*PI):0,age:v-TURN}}
// a small piece, squeezed on its own in both directions
const bit=(c,spr,k,x,y,sx,sy,r,a)=>{if(a<=.003)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);spr(k,a);c.restore()}
// ---- when the letters stand up, and when they lie down again: base line, in, out
const LETTERS=[['A',588,.262,.170],['S',593,.202,.080],['O',596,.222,.110],['R',602,.242,.140]]
// how large the modelled picture is shown, and where its middle comes to lie: clear of the canvas's border, and of the seals of the circle on the page of the game
const Z=.9,MID=380,FRONT=241,FIRSTPAGE=[[131,508],[392,506],[392,664],[86,655]]
// light and lines come as one white picture and take the colour of the sign; a coloured copy is kept, and made again when the picture is another one
const kept={}
const dyed=(img,k,e,colour)=>{const o=kept[k]||(kept[k]={}),q=table[k];if(o.img!==img||o.e!==e){o.c||(o.c=new OffscreenCanvas(q[2],q[3]));const x=o.c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(img,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);x.globalCompositeOperation='source-in';x.fillStyle=colour;x.fillRect(0,0,q[2],q[3]);o.img=img;o.e=e}return o.c}
let veil
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 // everything is drawn a little smaller than it was modelled, so that ears and corners keep clear of the border
 const seat=[u*Z,0,0,u*Z,u*(400-400*Z),u*(MID-397*Z)];c.setTransform(...seat);const spr=sprites(c,img,table),day=T.light
 const L=ramp(t,rest,1),first=t<rest,w=now-rest,calm=first?S(t,.40,rest):1-S(L,0,.10)
 const sway=(f,p)=>sin(w*f+p)*calm
 const add=(k,x,y,s,a,r=0)=>{if(a<=.003||s<=.01)return;c.save();if(!day)c.globalCompositeOperation='screen';chip(c,spr,day&&k==='star'?'dusk':k,x,y,s,r,day?a*.7:a);c.restore()}
 const dye=(k,e,colour,a,mode)=>{if(a<=.003)return;const q=table[k];c.save();c.globalAlpha=min(1,a);if(mode)c.globalCompositeOperation=mode;c.drawImage(dyed(img,k,e,colour),q[4],q[5],q[6],q[7]);c.restore()}
 if(L>.52){closed(L);return}
 const jolt=2.6*hit(t,.122,.018,150)
 // ================================================ the book opens behind the old logo
 if(t<.066){const k=ramp(t,0,.066),i=4-min(4,floor(k*5));c.save();c.globalAlpha=S(t,0,.014);put(c,spr,'c'+i,{y:-26*(1-k),s:.86+.14*out(k),o:[400,740]});c.restore();return}
 // ================================================ the book closes
 if(L>.36){const k=ramp(L,.36,.52);if(day)base(400,744,1-.62*k,.5);put(c,spr,'c'+min(4,floor(k*5)),{y:-26*k});return}
 // ---- the ring and its four signs, at the back
 const W=wheel(w),fire0=first?S(t,.50,.62):1,on=W.on*fire0*calm*(first?1/max(.001,calm):1),spin=first?-2.6*(1-out(ramp(t,.30,.47))):2.2*S(L,.02,.24)**2,ring=first?back(ramp(t,.29,.42),1.1):1-S(L,.08,.27)
 if(day)base(400,744,1,.5*S(t,.05,.09))
 if(ring>.02){
  c.save();c.translate(CX,lerp(560,CY,ring));c.scale(ring,ring*lerp(.35,1,ring));c.globalAlpha=min(1,ring*2.2)
  // while it turns fast its marks run together: drawn sharp they would seem to stand still or to run backwards
  const quick=first?1-S(t,.37,.45):max(S(W.go,.05,.28),S(L,.06,.14)),keep=1-S(quick,.5,1)
  if(quick>.003){const was=c.globalAlpha;for(const [r,wide,colour,a] of BLUR){c.globalAlpha=was*a*min(1,quick*2);c.lineWidth=wide;c.strokeStyle=colour;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.globalAlpha=was}
  if(keep>.003){c.save();c.rotate(W.turn+spin);c.translate(-CX,-CY);for(let i=0;i<4;i++){if(i){c.translate(CX,CY);c.rotate(Q);c.translate(-CX,-CY)}spr('ring',keep)}c.restore()}
  // the room's light on it does not turn with it
  if(!first||t>.36){c.globalCompositeOperation='source-atop';c.globalAlpha=1;const g=c.createLinearGradient(-190,-190,190,190);g.addColorStop(0,'rgba(255,240,205,.30)');g.addColorStop(.38,'rgba(255,240,205,0)');g.addColorStop(.55,'rgba(86,48,20,.05)');g.addColorStop(1,'rgba(86,48,20,.42)');c.fillStyle=g;c.fillRect(-250,-250,500,500);c.globalCompositeOperation='source-over'}
  for(let i=0;i<4;i++){
   const a=A0-i*Q+W.turn+spin,x=RR*cos(a),y=RR*sin(a),me=i===W.e?on:0,pop=first?back(ramp(t,.43+.02*((4-i)%4),.50+.02*((4-i)%4)),2.0):1-S(L,.04+.02*i,.16+.02*i);if(pop<=.02)continue
   if(me>0)add('h'+i,x,y-2,(day?.95:1.15)*(1+.04*sin(w*7)),me*(day?.75:.95))
   chip(c,spr,SIGNS[i],x,y,pop*(1+.10*me),-.16*W.go+.03*sway(1.7,i*1.9))
   if(me>0)add('h'+i,x,y,.50,me*(day?0:.34))
  }
  c.restore()
 }
 const bright=ring*(first?1:calm)
 // fire: sparks go up
 if(W.e===0&&on>0)for(let i=0;i<7;i++){const v=w*1.05+i/7,p=fract(v),n=floor(v)*7+i;add('d0',612+22*(rnd(n,3)-.5)+9*sin(p*5+n),204-132*p,(1.15-.75*p)*(.7+.5*rnd(n,5)),on*bright*S(p,0,.12)*(1-S(p,.45,1)))}
 // thunder: two sparks run round the ring and meet again
 if(W.e===2&&on>0){const q=since(W.age,.10,.80);if(q>=0&&q<.62){const k=ramp(q,0,.56),s=PI*k*k*(3-2*k);for(const g of [-1,1])for(let j=0;j<4;j++){const a=A0+g*max(0,s-j*.055);add(j?'d2':'star',CX+RR*cos(a),CY+RR*sin(a),j?1.5-.3*j:.85,on*bright*sin(min(1,q/.62)*PI)*(1-.22*j),q*2)}}}
 // ================================================ the book
 c.save();c.translate(0,jolt);spr('bk')
 const old=t<.250
 if(old)put(c,spr,'l0',{s:[-1.014,1],o:[396.4,0]})
 const up=first?S(t,.20,.32):1-S(L,.10,.30)
 if(!old)spr('sh',up);else spr('sh',up*.6)
 // the page is made a little thinner where the old logo is going to be printed: the shader looks for that
 if(old){c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=.09;fill(c,poly(...FIRSTPAGE),'#000');c.restore()}
 c.restore()
 // the circle on the page lights up in the colour of the sign, and once again whenever a drop falls
 if(!old){const wake=first?S(t,.255,.31)*(1-S(t,.40,.52)):0,drop=W.e===1?.35*sin(fract(w*.95)*PI)**2:0;dye('glow',first&&t<.52?0:W.e,LINE[first&&t<.52?0:W.e],max(wake*.9,on*(.62+.10*sin(w*4.1)+drop)*(first?1:calm)))}
 // ================================================ what stands up out of the fold
 const stand=first?back(ramp(t,.176,.272),1.35):1-ramp(L,.17,.345)**2.2,earK=first?back(ramp(t,.246,.345),1.5):1-S(L,.05,.21),tipK=first?back(ramp(t,.262,.350),2.0):1-S(L,.10,.24),bowK=first?back(ramp(t,.285,.350),2.2):1
 const wind=W.e===3?on*(first?1:calm):0,gust=wind*(.034+.012*sin(w*8.3)),click=.020*hit(W.age,0,.10,24)*calm,duck=first?0:bump(L,0,.17)
 const nod=.0062*sway(1.9,.6)-gust*.35,lift=1.5*sway(2.3,1.2)
 const flick=(q=>q<0?0:hit(q,0,.085,30)*.045*calm)(since(w,.85,2.9)),flock=(q=>q<0?0:hit(q,0,.085,30)*.045*calm)(since(w,2.2,3.7))
 const rL=1.30*(1-earK)+.0125*sway(1.75,.4)-gust*1.15-flick+click-.05*duck,rR=-1.30*(1-earK)-.0125*sway(1.95,1.7)-gust*.9+flock-click+.05*duck,sE=lerp(.30,1,min(1.06,earK))
 const pop=(c,spr,pre,lights)=>{
  if(stand>.015){c.save();c.translate(400,586+jolt);c.scale(lerp(.90,1,min(1,stand)),stand*(1-.035*duck));c.translate(-400,-586)
   c.save();c.translate(400,452+lift);c.rotate(nod);c.translate(-400,-452)
   put(c,spr,pre+'earL',{r:rL,s:sE,o:[352,322]});if(lights)put(c,lights,'litL',{r:rL,s:sE,o:[352,322]})
   put(c,spr,pre+'earR',{r:rR,s:sE,o:[448,316]});if(lights)put(c,lights,'litR',{r:rR,s:sE,o:[448,316]})
   c.restore()
   spr(pre+'cloak')
   c.save();c.translate(400,452+lift);c.rotate(nod);c.translate(-400,-452)
   spr(pre+'head');spr(pre+'hat');put(c,spr,pre+'tip',{r:-.75*(1-tipK)+.014*sway(2.1,2.4)-gust*.8+click*.8,s:[1,max(.05,tipK)],o:[432,222]})
   c.restore();put(c,spr,pre+'bow',{y:lift*.5,s:[max(.04,bowK),1],r:nod*.6,o:[400,424]});c.restore()}
  if(!pre){runes();drops()}
  for(const [k,y,a,b] of LETTERS){const q=first?back(ramp(t,a,a+.078),1.5):1-ramp(L,b,b+.13)**2;if(q<=.015)continue;put(c,spr,pre+k,{y:jolt,s:[lerp(.94,1,min(1,q)),q],o:[400,y]})}
 }
 // water: drops let go of the sign and fall behind the word; the circle answers each one
 const drops=()=>{if(W.e!==1||on<=0)return;for(let i=0;i<3;i++){const v=w*.95+i/3,p=fract(v),n=floor(v)*3+i,g=p*p;bit(c,spr,'water',606+30*(rnd(n,3)-.5),250+300*g,.27-.04*p,.27+.10*p,0,on*bright*S(p,.02,.12)*(1-S(p,.90,.99)))}}
 // letters of the spell come off the page behind the word and go up on both sides
 const runes=()=>{const a0=first?S(t,.50,rest):calm;if(a0>0)for(let i=0;i<6;i++){const v=w/1.9+i/6,p=fract(v),n=floor(v)*6+i,g=i%2,x=g?590+rnd(n,2)*104:92+rnd(n,2)*50,k=S(p,0,.16)*(1-S(p,.52,1))*a0;chip(c,spr,'g'+floor(rnd(n,9)*6),x+7*sin(p*4+n),540-222*p,(.92+.34*rnd(n,4)),.16*sin(p*3+n),k*(day?.9:.95))}}
 const lamp=on*(first?1:calm),shine=lamp*(day?.34:.66),lights=k=>{dye(k,W.e,LAMP[W.e],shine*.30);dye(k,W.e,LAMP[W.e],shine*(day?1:.9),day?'screen':'lighter')}
 // the room gets darker for it, except near the light itself (a straight gradient like the one on the ring: a round one would be new to the browser, which stands still for 80 ms to prepare it). Light is never added up to white: what is added on top of gold and then darkened turns green
 const LA=A0-W.e*Q+W.turn+spin,LX=CX+RR*cos(LA),LY=CY+RR*sin(LA)
 const dim=a=>{if(lamp<=.003)return;const g=c.createLinearGradient(LX,LY,LX-308,LY+314);for(const [at,k] of SHADE)g.addColorStop(at,(day?'rgba(28,36,48,':'rgba(7,16,25,')+k+')');c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=a*lamp;c.fillStyle=g;c.fillRect(-60,-60,920,940);c.restore()}
 pop(c,spr,'',shine>.003?lights:null)
 // ---- first everything is bare paper; colour is drawn up out of the page like water
 if(first&&t<.515){
  const k=ramp(t,.318,.505),s=.35+6.6*k**1.25,turn=.5+.5*k
  if(k>0){c.save();c.globalCompositeOperation='source-atop';c.translate(400,590);c.rotate(turn);c.scale(s,s*.96);spr('rim',1-.6*k);c.restore()}
  const n=c.canvas.width;if(!veil||veil.width!==n)veil=new OffscreenCanvas(n,n);const x=veil.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.setTransform(...seat)
  pop(x,sprites(x,img,table),'w',null)
  if(k>0){x.save();x.globalCompositeOperation='destination-out';x.translate(400,590);x.rotate(turn);x.scale(s,s*.96);sprites(x,img,table)('blot');x.restore()}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(veil,0,0);c.restore()
 }
 // ---- the light of the burning sign lies on everything
 if(shine>.003&&stand>.9){dim(day?.10:.26);lights('lit')
  // the burning sign itself is not in anybody's shade
  chip(c,spr,SIGNS[W.e],LX,LY,1.10,-.16*W.go+.03*sway(1.7,W.e*1.9),lamp);add('h'+W.e,LX,LY,.42,lamp*(day?0:.30))}
 // wind: small painted leaves drift by
 if(W.e===3&&on>0)for(let i=0;i<7;i++){const v=w*.52+i/7,p=fract(v),n=floor(v)*7+i,x=764-730*p,y=150+300*rnd(n,2)+26*sin(p*7+n)+40*p,k=on*(first?1:calm)*S(p,.02,.14)*(1-S(p,.80,.96));bit(c,spr,'p'+(n&1),x,y,1.1,1.1*(.35+.65*Math.abs(sin(p*11+n))),.5*sin(p*6+n)-.15,k)}
 // ---- glints on the gold, one place after the other
 if(!first&&calm>0){const q=since(w,.34,.86);if(q>=0){const i=floor((w-.34)/.86)%4,[x,y,s]=[[364,296,.80],[724,731,.72],[401,433,.62],[78,731,.72]][i],k=sin(ramp(q,0,.40)*PI);add('star',x,y,s*k,k*calm,.5*q)}}
 // ================================================ a leaf goes over the old logo
 if(first&&t<.256){const k=S(t,.130,.250),i=min(10,floor(k*11));c.save();c.translate(0,jolt);put(c,spr,'l'+i,{s:[i?1:1.014,1],o:[396.4,0]});c.restore()}
 function base(x,y,s,a){c.save();c.translate(x,y);c.scale(s*.92,.8);spr('base',a);c.restore()}
 // ================================================ leaving, the last part: the shut book turns over in the air, stands on its end with the cover to us, and the ears come out between the boards
 function closed(L){
  const k=ramp(L,.525,.735),T=k*k*(3-2*k),land=hit(L,.735,.045,34),q=1-.045*land-.05*bump(L,.52,.56),z=lerp(1.42,1,out(k)),y=lerp(584,481,T)-64*4*k*(1-k)*(1.15-.3*k)
  if(day)base(400,636,.34+.16*T,.5*S(L,.62,.76))
  // it claps shut, and the letters that were still between the pages fly out
  const d=ramp(L,.52,.86);if(d>0&&d<1)for(let i=0;i<10;i++){const a=-.42-2.30*(i+.5*rnd(i,1))/10,s=out(d),R=(130+170*rnd(i,5))*s,x=400+R*cos(a)*1.25,y=440+R*sin(a)*.92+130*d*d;if(i%3<2)chip(c,spr,'g'+i%6,x,y,(.75+.45*rnd(i,7))*S(d,0,.10),(rnd(i,4)-.5)*7*s,(1-S(d,.55,1))*.95);else add('star',x,y,.62*(1-d),1-d,s*3)}
  c.save();c.translate(400,640);c.rotate(.012*land);c.scale(2-q,q);c.translate(-400,-640)
  if(T<.07){const v=z/1.42;c.translate(400,y);c.scale(v,v);c.translate(-400,-610);spr('c4')}
  else if(T<.92){const i=T<.22?0:T<.39?1:T<.57?2:T<.75?3:4;c.translate(400,y);c.scale(z,z);c.translate(-400,-401);spr('t'+i)}
  else{
   c.translate(400,y);c.scale(z,z);c.translate(-400,-401);spr('shut')
   const e=ramp(L,.72,.88),up=e<=0?0:1-exp(-e*5.2)*cos(e*11.5),rock=.055*hit(L,.78,.06,30)
   if(up>.02){for(const [n,ox,oy,g,x] of [['earL',352,322,1,-29],['earR',448,316,-1,29]]){c.save();c.translate(400+x,262);c.rotate(g*(.55*(1-min(1.1,up))+rock));c.scale(.60,.60*up);c.translate(-ox,-oy);spr(n);c.restore()}
    // the front board stands before them
    c.beginPath();c.rect(200,FRONT,400,400);c.clip();spr('shut')}
  }
  c.restore()
  const h=ramp(L,.84,.97);if(h>0)add('star',400,640-228,.75*sin(h*PI),sin(h*PI),.6*h)
 }
}
export const shader=`
vec4 arcaneLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*smoothstep(.0,.012,min(e.x,e.y));
}
// Arriving: the old logo tips over backwards, lies down on the left page and is printed there; then a leaf goes over it.
vec4 arcaneCut(vec2 uv,float t,vec2 p,float k){
 vec4 s=arcaneLayer(liveMap,uv,t);vec2 q=uv*800.;
 float key=smoothstep(.985,.945,s.a)*smoothstep(.82,.875,s.a)*step(.066,t)*step(t,.2495);
 s=vec4(s.rgb*mix(1.,1./max(s.a,.01),key),mix(s.a,1.,key));
 float e=clamp((t-.016)/.108,0.,1.),m=e*e*(3.-2.*e),a=pow(e,2.3)*1.5708,b=mix(400.,${(316*Z).toFixed(1)},m),B=mix(800.,${(MID+244*Z).toFixed(1)},m)-${(46*Z).toFixed(1)}*sin(e*3.1416),l=mix(-1.,-.90,m),r=mix(1.,-.09,m),H=b*(r-l),T=B-H*(cos(a)+.41*sin(a));
 float f=(q.y-T)/(B-T),h=mix(b*(1.-.15*sin(a)),b,f),x=(q.x-400.)/h,v=f*b/h;vec2 o=vec2((x-l)/(r-l),v),w=min(o,1.-o);
 // its shadow waits for it on the page
 {vec2 g=(q-vec2(400.,${MID}.))/${Z}+vec2(400.,397.);float F=(g.y-529.)/112.,G=mix(268.6,316.,F);vec2 z=vec2(((g.x-400.)/G+.90)/.81,F*316./G),y=min(z,1.-z);s.rgb*=1.-.42*key*smoothstep(-.02,.06,min(y.x,y.y))*textureLod(prevMap,clamp(z,0.,1.),5.).a*smoothstep(.35,.95,e)*(1.-step(1.,e));}
 float in_=smoothstep(0.,.006,min(w.x,w.y));if(in_<=0.)return s;
 vec4 c=textureLod(prevMap,o,1.5*m)*in_;float pr=smoothstep(.80,1.,e),y=dot(c.rgb,vec3(.3,.59,.11))/max(c.a,.02);
 vec3 ink=mix(mix(vec3(.07,.19,.24),vec3(.95,.90,.78),smoothstep(.02,.80,y)*.74),c.rgb/max(c.a,.02),.34);
 vec4 over=c+s*(1.-c.a);c.rgb=vec3(0.);vec4 print=vec4(s.rgb*mix(vec3(1.),ink,c.a*key*.92),s.a);
 return mix(over,print,pr);
}`
