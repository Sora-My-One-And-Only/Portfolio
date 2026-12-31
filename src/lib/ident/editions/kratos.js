// God of War, second version. A folding shrine of dark oak: the rabbit with ash on its face, a red stripe and a plaited beard; and the tale that is told in the boat, the hare and the tortoise,
// carved on the back of the World Serpent. Two torches move over it. It opens like a cupboard and is planed away strip by strip.
import {TAU,lerp,clamp,S,ramp,out,back,sprites,rad} from '../kit.js'
import {table,strips} from '../tables/kratos.js'
export const maps={sheet:new URL('../../../assets/marks/kratos.webp',import.meta.url).href}
export const notes={
 idea:'一座三折的橡木神龛：中间是抹了灰、画着红纹、把胡子编成辫子的兔子，叉眼贴了金箔；两扇门上刻着父亲在船上讲给儿子听的龟兔赛跑，跑道是世界巨蛇的背，终点是蛇头。SORA 是木雕师用凿子开出来的燕尾字，贴金箔，箔片的接缝和磨破的地方都露着红泥底；STUDIO 刻在底座的横梁上，两头包铁。',
 research:'2018 年那一作里，约顿神龛是可以打开的三折木柜，巨人的故事刻在三块板上，要等阿特柔斯把它读出来；坐船的时候，奎托斯把龟兔赛跑讲得只剩道理。标志就照这个来讲：循环里火把跟着乌龟走，走到哪里，哪里的金字就亮起来，像有人在一块一块地读。进场是两扇门合上，把上一个标志关进柜子，再打开时里面已经是它。离场顺着木纹一条一条刨掉，最后剩下一只削出来的小木兔。',
 sources:['https://www.gamerguides.com/god-of-war-2018/guide/collectibles/joetnar-shrines','https://variety.com/2018/gaming/news/god-of-war-banter-clip-1202915747','https://www.gameinformer.com/review/god-of-war/god-of-war-review-reaching-a-higher-summit']
}
export const overlap=.158,legibleAt=.590,rest=.700
const {sin,cos,min,max,abs,exp,atan,PI,floor,hypot}=Math
// ---- the geometry of the boards: how far the eye is away, where it looks, and how wide the wings stand
const D=1400,EX=400,EY=370,OPEN=32*PI/180,WIDE=170
const at=(s,u,a,d=D)=>{const k=d/(d-u*sin(a));return [EX+((s<0?230:570)+s*u*cos(a)-EX)*k,k]}
// ---- times
const SHUT0=.016,SHUT1=.148,BACK0=.166,BACK1=.300,KEY=.334,OPEN0=.346,P=2.95
const hit=(e,a,d,f)=>e<a?0:exp(-(e-a)/d)*sin((e-a)*f)
const mod=(a,b)=>((a%b)+b)%b
let face=null,leafs={},all=null
const board=(w,h,k)=>{const o=document.createElement('canvas');o.width=Math.round(w*k);o.height=Math.round(h*k);return o}
// ---- the race
const T0=.06,T1=1.80,SLEEP=.86,WAKE=1.88
const race=e=>{
 const d=clamp((e-T0)/(T1-T0))*358,x=d<170?168+d:292+d,q=clamp((e-.16)/.36),h=(q*q*(3-2*q)*.45+q*.55)*388,y=h<218?112+h:212+h,g=e<2.3?1-S(e,2.16,2.40):S(e,2.50,2.80),again=e>2.45
 return {tort:again?168:x,walk:again?0:d/44,hare:again?112:y,run:h/95,g,part:again?0:clamp((e-T0)/(T1-T0))}
}
export function paint(T,t,now){
 const c0=T.c,img=T.maps.sheet,u=c0.canvas.width/800;if(!img)return;c0.setTransform(u,0,0,u,0,0)
 const day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,left=now-(L>0?t-rest:0),lw=first?0:left-rest,calm=1-S(L,0,.1),sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const e=mod(lw,P),R=race(e),still=1-S(L,0,.16)
 // ---- light: the torches go along with the tortoise; what is told just now shines
 const part=first?0:e<2.05?R.part:1-S(e,2.10,2.80),lit=first?S(t,.500,.660):1,burn=lit*(1-S(L,.02,.30))*(day?.62:1)
 const fl=(first?1:1)*(1+.055*sin(now*29)+.035*sin(now*43+1.3)),fr=1+.055*sin(now*27+2)+.035*sin(now*41+.4)
 let wl=lerp(.60,.16,part)*fl*burn,wr=lerp(.16,.60,part)*fr*burn
 const flood=first?S(t,OPEN0,.40)*(1-S(t,.46,.64)):0;wl+=flood*.45*(day?.6:1);wr+=flood*.45*(day?.6:1)
 const up=(a,b,c,d)=>S(e,a,b)*(1-S(e,c,d)),pulse=a=>e<a?0:S(e,a,a+.09)*exp(-max(0,e-a-.09)/.26),wave=a=>first?S(t,a,a+.035)*exp(-max(0,t-a-.035)/.035):0,dim=(1-S(L,0,.22))*(day?.62:1)
 const told=first?[S(t,.62,.695),0,0,0]:[e<1.4?1-S(e,.34,.66):S(e,2.52,2.88),up(.42,.66,.80,1.04),up(.84,1.02,1.16,1.42),up(1.16,1.44,1.80,2.20)]
 const shine=[0,1,2,3].map(i=>(.20*told[i]+.50*(first?wave(.530+i*.030):pulse(T1+.03+(3-i)*.065)))*dim),under=(.55*(first?wave(.655):pulse(T1+.32)))*dim
 // ---- one after another: middle, ears, plait, head, wings, beam
 const scene=(c,arrive)=>{
  const spr=sprites(c,img,table),lights=(k,g=1,a=wl,b=wr)=>{spr(k,g);if(a>.01)spr(k+'_l',min(1,a)*g,'lighter');if(b>.01)spr(k+'_r',min(1,b)*g,'lighter')}
  const about=(x,y,r,f,sy=1,dx=0,dy=0,s=1)=>{c.save();c.translate(x+dx,y+dy);c.rotate(r);c.scale(s,s*sy);c.translate(-x,-y);f();c.restore()}
  const inside=(x,y,a,b,f)=>{c.save();c.beginPath();c.rect(x,y,a-x,b-y);c.clip();f();c.restore()}
  lights('c');if(arrive&&t<.45)spr('ct',1-S(t,.372,.445));if(shine[1]>.01)inside(0,0,400,800,()=>spr('c_g',shine[1],'lighter'));if(shine[2]>.01)inside(400,0,800,800,()=>spr('c_g',shine[2],'lighter'))
  // the two who run, on whichever board they are just now
  const actor=(k,x,y,s,flip,sy,g)=>{c.save();c.translate(x,y);c.scale(s*flip,s*sy);c.translate(0,0);spr(k,g);const v=min(1,(wl+wr)*.62);if(v>.01)spr(k+'_t',v*g,'lighter');c.restore()}
  const cast=(r)=>{
   const list=[],g=first?S(t,.600,.660):R.g;if(g<.01)return
   const hop=first?0:hit(e,WAKE,.09,0)+(e>WAKE&&e<WAKE+.22?sin(PI*(e-WAKE)/.22)*13:0),run=!first&&e>=.16&&e<.52,asleep=!first&&e>=SLEEP&&e<WAKE,look=!first&&e>.60&&e<.78?-1:1
   const sq=first?1:1-.16*S(e,.06,.15)*(e<.16?1:0)-.14*(e>.52&&e<.62?sin(PI*(e-.52)/.10):0)-.20*(e>SLEEP-.06&&e<SLEEP+.06?sin(PI*(e-SLEEP+.06)/.12):0)+(asleep?.035*sin((e-SLEEP)*9):0)
   list.push([run?'hr'+floor(mod(R.run,1)*6):asleep?'hz':'hs',R.hare,.8,look,sq,hop]);list.push(['t'+floor(mod(R.walk,1)*6),R.tort,.8,1,1,first||e<T0||e>T1?0:abs(sin(R.walk*TAU))*1.2])
   for(const [k,x,s,f,q,h] of list){
    const y=438.5-40*s*q-h
    if(r===0){if(x>180&&x<620)actor(k,x,y,s,f,q,g);continue}
    if(r<0?x>262:x<538)continue
    const a=at(r,r<0?230-x:x-570,OPEN),b=at(r,r<0?230-x-20:x+20-570,OPEN),y0=EY+(y-EY)*a[1],y1=EY+(y-EY)*b[1];c.save();c.transform((b[0]-a[0])/20,(y1-y0)/20,0,a[1],a[0],y0);actor(k,0,0,s,f,q,g);c.restore()
   }}
  if(!arrive||t>.600)inside(244,190,556,636,()=>cast(0))
  // ears: folded away behind the head, they snap up
  const e1=arrive?back(ramp(t,.445,.520),2.4):1,e2=arrive?back(ramp(t,.470,.550),2.4):1,flick=first?0:(.062*hit(e,.27,.17,23)-.050*hit(e,2.00,.15,25))*still
  if(e1>.02)about(334,240,.013*sway(2.1,0)+flick,()=>{lights('e1');spr('e1_g',.16*dim*lit+.4*shine[0],'lighter')},e1)
  if(e2>.02)about(452,240,.016*sway(1.7,1.1)+(first?0:(.070*hit(e,.33,.17,22)+.046*hit(e,2.02,.15,25))*still),()=>{lights('e2');spr('e2_g',.16*dim*lit+.4*shine[2],'lighter')},e2)
  // the head comes up out of the cupboard; now and then it grunts
  const rise=arrive?back(ramp(t,.372,.475),1.5):1,huff=first?0:(e>1.96&&e<2.26?sin(PI*(e-1.96)/.30):0)*still,hy=(1-rise)*84+huff*4.5+.9*sway(2.6,0),hs=lerp(.88,1,rise),hr=.006*sway(1.5,.6)-.010*huff
  const swing=first?.05*hit(t,.480,.05,60):(-.085*hit(e,.31,.26,15)+.030*sway(2.2,.4)+.045*hit(e,2.02,.2,17))*1
  about(400,400,hr,()=>{about(400,468,swing*(first?1:1),()=>{lights('b');spr('b_g',.2*dim*lit,'lighter')});lights('h');const g=(first?wave(.560)*.9+.16*S(t,.60,.69):.16+.55*pulse(1.97)+.30*pulse(.27))*dim;spr('h_g',g,'lighter')},1,0,hy,hs)
  if(huff>.01){const b=(e-1.98)/.42;if(b>0&&b<1)for(const s of [-1,1])for(let i=0;i<3;i++){const o=out(b-i*.05),x=400+s*(9+(34+i*13)*o),y=322+(20+i*7)*o,r=6+(15+i*4)*o,a=.30*(1-b)*(1-b)*S(b,0,.18)*(1-i*.2);c.fillStyle=rad(c,x,y,r,[0,`rgba(224,232,240,${a})`],[.5,`rgba(224,232,240,${a*.45})`],[1,'rgba(224,232,240,0)']);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
  if(flood>.01){c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,400,440,330,[0,`rgba(255,176,84,${.50*flood*(day?.5:1)})`],[.45,`rgba(230,110,30,${.22*flood*(day?.5:1)})`],[1,'rgba(200,70,10,0)']);c.beginPath();c.moveTo(238,638);c.lineTo(238,262);c.bezierCurveTo(244,214,330,204,400,176);c.bezierCurveTo(470,204,556,214,562,262);c.lineTo(562,638);c.closePath();c.fill();c.restore()}
  return {spr,lights,cast}
 }
 // ---- a wing in its place, straight from the sheet; or turning on its hinge, in upright slices
 const wing=(c,s,a,A)=>{
  const k=s<0?'w1':'w2',g=shine[s<0?0:3]
  if(abs(a-OPEN)<.0022){A.lights(k);spr_(c,k+'_g',g);if(first?t>.600:true){c.save();c.beginPath();[[s<0?74:726,277],[s<0?216:584,277],[s<0?216:584,625],[s<0?74:726,625]].forEach(([x,y],i)=>{const q=at(s,abs(x-(s<0?230:570)),OPEN),Y=EY+(y-EY)*q[1];i?c.lineTo(q[0],Y):c.moveTo(q[0],Y)});c.closePath();c.clip();A.cast(s);c.restore()}return}
  const K=1.2,X0=s<0?48:556,Y0=236,o=leafs[s]||(leafs[s]=board(196,444,K)),x=o.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,o.width,o.height);x.setTransform(K,0,0,K,-X0*K,-Y0*K);const q=sprites(x,img,table);q(k);if(wl>.01)q(k+'_l',min(1,wl),'lighter');if(wr>.01)q(k+'_r',min(1,wr),'lighter');if(g>.01)q(k+'_g',g,'lighter')
  slices(c,o,K,X0,Y0,444,s,a,D,b=>at(s,b,OPEN)[0],b=>at(s,b,OPEN)[1],.50*S(a,OPEN+.1,PI*.5))
 }
 const spr_=(c,k,g)=>{if(g>.01)sprites(c,img,table)(k,min(1,g),'lighter')}
 const slices=(c,o,K,X0,Y0,H,s,a,d,sx,sk,dark)=>{const N=20,m=.7;for(let i=0;i<N;i++){const b0=i===0?-2:WIDE*i/N,b1=i===N-1?WIDE+2:WIDE*(i+1)/N+m,p=at(s,b0,a,d),q=at(s,b1,a,d),x0=sx(b0),x1=sx(b1),kk=((p[1]/sk(b0))+(q[1]/sk(b1)))/2,l=min(x0,x1),W=abs(x1-x0),dx=min(p[0],q[0]),dw=abs(q[0]-p[0]);if(dw<.02)continue;c.drawImage(o,(l-X0)*K,0,W*K,H*K,dx,EY+(Y0-EY)*kk,dw,H*kk)}
  if(dark>.01){const A=at(s,0,a,d),B=at(s,WIDE,a,d);c.fillStyle=`rgba(5,4,6,${dark})`;c.beginPath();c.moveTo(A[0],EY+(262-EY)*A[1]);c.lineTo(B[0],EY+(262-EY)*B[1]);c.lineTo(B[0],EY+(640-EY)*B[1]);c.lineTo(A[0],EY+(640-EY)*A[1]);c.closePath();c.fill()}}
 if(first){
  if(t<=SHUT0)return
  const c=c0,shut=t<SHUT1,d=lerp(820,D,S(t,BACK0,BACK1)),edge=PI/2+atan(WIDE/d)
  let a;if(shut)a=lerp(edge,PI,Math.pow(ramp(t,SHUT0,SHUT1),1.75));else if(t<OPEN0)a=PI-.055*abs(sin((t-SHUT1)*95))*exp(-(t-SHUT1)/.016);else{const q=(t-OPEN0)/.118;a=PI-(PI-OPEN)*(1-exp(-3.1*q)*(cos(2.9*q)+3.1/2.9*sin(2.9*q)))}
  const z=S(t,BACK0,BACK1),Z=lerp(2.0,1,z)+.62*(1-out(ramp(t,SHUT0,.074))),cy=lerp(400,451,z),kick=t>SHUT1?7*exp(-(t-SHUT1)/.020)*sin((t-SHUT1)*120):0,jolt=t>OPEN0?4*exp(-(t-OPEN0)/.03)*sin((t-OPEN0)*90):0
  c.save();c.translate(400,cy+kick+jolt);c.scale(Z,Z);c.translate(-400,-451)
  let A=null;if(!shut){A=t<OPEN0-.002?null:scene(c,true);if(!A){const q=sprites(c,img,table);q('c');if(wl>.01)q('c_l',min(1,wl),'lighter');q('ct')}c.save();c.translate(0,-4);const q=sprites(c,img,table);q('s');q('s_l',min(1,max(wl,.32)),'lighter');q('s_r',min(1,max(wr,.32)),'lighter');if(under>.01)q('s_g',under,'lighter');c.restore()}
  const seen=at(1,WIDE,a,d)[0]<at(1,0,a,d)[0]
  if(seen){                                           // the outer side: boards, iron, the serpent and its runes, which light up one after another
   const K=1.1,X0=224,Y0=256,o=face||(face=board(352,392,K)),x=o.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,o.width,o.height);x.setTransform(K,0,0,K,-X0*K,-Y0*K);const q=sprites(x,img,table);q('d');q('d_t',(day?.40:.62)*(1+.05*sin(now*60)),'lighter')
   const run=ramp(t,.180,KEY),key=S(t,KEY-.022,KEY)*(1-S(t,.40,.46)),b=day?.75:1
   if(run>0){x.save();x.beginPath();x.moveTo(400,451);x.arc(400,451,220,-PI/2-2.84,-PI/2-2.84+5.68*run);x.closePath();x.clip();x.beginPath();x.rect(200,240,400,420);x.arc(400,451,87,0,TAU);x.clip('evenodd');q('d_g',.9*b,'lighter');x.restore()}
   if(key>.01){x.save();x.beginPath();x.arc(400,451,87,0,TAU);x.clip();q('d_g',key*.8*b,'lighter');x.restore()}
   const dark=.70*Math.pow(1-clamp(-cos(a)),.8);for(const s of [-1,1]){slices(c,o,K,X0,Y0,392,s,a,d,v=>s<0?230+v:570-v,()=>1,dark)
    if(a<PI-.02){const dir=[-s*-cos(a)*1,-sin(a)],n=s<0?[sin(a),-cos(a)]:[-sin(a),-cos(a)],h=s<0?230:570,X=h+s*WIDE*cos(a),y=WIDE*sin(a),X2=X+n[0]*9,y2=y-n[1]*9,k1=d/(d-y),k2=d/(d-y2),p=EX+(X-EX)*k1,p2=EX+(X2-EX)*k2;c.fillStyle=`rgb(${[74,44,24].map(v=>Math.round(v*(1-dark*.6))).join()})`;c.beginPath();c.moveTo(p,EY+(262-EY)*k1);c.lineTo(p2,EY+(262-EY)*k2);c.lineTo(p2,EY+(640-EY)*k2);c.lineTo(p,EY+(640-EY)*k1);c.closePath();c.fill()}}
   const gap=S(t,.300,OPEN0)*(1-S(t,.355,.40));if(gap>.01){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(372,0,428,0);g.addColorStop(0,'rgba(255,140,40,0)');g.addColorStop(.42,`rgba(255,150,50,${.34*gap*b})`);g.addColorStop(.5,`rgba(255,220,150,${.95*gap*b})`);g.addColorStop(.58,`rgba(255,150,50,${.34*gap*b})`);g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(372,264,56,374);c.restore()}
  }else{wing(c,-1,a,A);wing(c,1,a,A)}
  c.restore();return
 }
 const full=c=>{const A=scene(c,false);wing(c,-1,OPEN,A);wing(c,1,OPEN,A);c.save();c.translate(0,-4);A.lights('s');if(under>.01)A.spr('s_g',under,'lighter');c.restore()}
 if(L<=.015){full(c0);return}
 // ---- the plane goes with the grain, from the outer boards to the middle; the shavings roll up in front of it
 const W=c0.canvas.width;if(!all||all.width!==W){all=document.createElement('canvas');all.width=all.height=W}
 const x=all.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,W);x.setTransform(u,0,0,u,0,0);full(x)
 const c=c0,spr=sprites(c,img,table),laid=(k,a,X0,Y0,x1,y1,r0,r1,s)=>{const f=clamp((L-a)/.17);if(f<=0)return;const b=clamp((L-a-.17)/.13),y=lerp(Y0,y1,f*f)-7*4*b*(1-b);c.save();c.translate(lerp(X0,x1,f),y);c.rotate(lerp(r0,r1,out(f*.7+b*.3)));c.scale(s,s);spr(k,S(L,a,a+.03));c.restore()}
 {const r=.075*hit(L,.76,.06,52);c.save();c.translate(400,676);c.rotate(r);spr('toy');c.restore()}
 const FROM=[.02,.115,.21,.315,.375,.262,.162,.066],LONG=.33;let rolls=[]
 strips.rows.forEach((row,i)=>{
  const l=Math.round((strips.from_+strips.wide*i)*u)/u,r=Math.round((strips.from_+strips.wide*(i+1))*u)/u,lo=i===0?0:l,hi=i===7?800:r,top=row.findIndex(q=>q)*10,bot=(row.length-[...row].reverse().findIndex(q=>q))*10,q=clamp((L-FROM[i])/LONG)
  if(q<=0){c.drawImage(all,lo*u,0,(hi-lo)*u,W,lo,0,hi-lo,800);return}
  const y=lerp(top,bot,.35*q+.65*q*q),R=6+13.5*Math.sqrt(q)
  if(q<1){c.drawImage(all,lo*u,y*u,(hi-lo)*u,W-y*u,lo,y,hi-lo,800-y);const g=c.createLinearGradient(0,y,0,y+R+34);g.addColorStop(0,'rgba(6,3,2,.75)');g.addColorStop(1,'rgba(6,3,2,0)');c.save();c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(lo,y,hi-lo,R+34);c.restore();const m=row[min(row.length-1,floor(y/10))]||row[min(row.length-1,floor(y/10)+1)]||[l,r];rolls.push([m[0],m[1],y,R,(y-top)/R,1])}
  else{const f=clamp((L-FROM[i]-LONG)/.15),m=row[floor(bot/10)-1]||[l,r],Y=bot-10*sin(PI*min(1,f*2.2))+150*f*f;if(f<1)rolls.push([m[0],m[1],Y,R,(bot-top)/R+f*2.4,(1-S(f,.6,1))*(1-S(Y,738,776))])}
 })
 for(const [a,b,y,R,turn,g] of rolls){const n=mod(turn/(PI/2),4),i=floor(n),f=n-i,sx=(b-a+9)/96*(a+b<800?-1:1),sy=R/20.5;c.save();c.translate((a+b)/2,y);c.scale(sx,sy);spr('r'+i,g);spr('r'+(i+1)%4,g*f);c.restore()}
 laid('v0',.555,318,640,330,662,1.6,-.15,1.0);laid('v1',.600,488,640,474,664,-1.3,.25,1.05)
}
const f3=v=>v.toFixed(4)
export const shader=`
vec4 kratosLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=texture(tex,uv);vec2 e=min(uv,1.-uv);
 if(!light){vec3 b=textureLod(tex,uv,3.2).rgb*.6+textureLod(tex,uv,4.6).rgb*.4;b=max(b-vec3(.36,.30,.24),0.)*vec3(.42,.27,.12);c.rgb=c.rgb+b*(1.-c.rgb*.6);c.a=max(c.a,max(c.r,max(c.g,c.b)));}
 return c*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.34,.44,t));
}
// Two doors shut in front of the old logo: their shadow runs ahead of them.
vec4 kratosCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 a=textureLod(prevMap,uv,0.);float g=clamp((t-${f3(SHUT0)})/${f3(SHUT1-SHUT0)},0.,1.),x=400.-abs(q.x-400.),n=60.+340.*pow(g,1.9);
 float s=smoothstep(n-20.,n+250.,x);a.rgb*=mix(1.,mix(.10,1.,s),smoothstep(0.,.22,g));a.rgb*=1.-.45*g;a*=mix(1.,smoothstep(40.,75.,x)*smoothstep(8.,40.,q.y)*smoothstep(792.,760.,q.y),smoothstep(.55,.95,g));
 vec4 c=kratosLayer(liveMap,uv,t);return c+a*(1.-c.a);
}`
