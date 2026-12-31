// Fallout 4, second version. The bombs fell and the television is still on: an enamel set of the fifties, its aerial makes the ears of the rabbit.
// The pieces are modelled in Blender (paint/fallout_*.py) with worn enamel, rust and chrome of their own; what the tube shows is put together here, live.
import {TAU,lerp,clamp,rnd,rgba,rad,fill,at,S,ramp,out,back,spring,since,disc,poly,sprites} from '../kit.js'
import {table} from '../tables/fallout.js'
export const maps={sheet:new URL('../../../assets/marks/fallout.webp',import.meta.url).href}
export const notes={
 idea:'核爆之后还亮着的旧电视。旧标志原来是电视里的节目：镜头后退，屋里的灯亮起来，换台，荧光绿的兔子脸滚上来，天线弹开，招牌的尖角一根根伸出来，厚钢字从上面甩下来，一道电劈进 O 里变成灯管。停住后它左看右看、眨眼，隔几秒像被人拍了一下：画面滚一格，瓶盖抛起来再接住。离场时关机，画面收成一个点，天线垂下去。',
 research:'五十年代的家电、路边餐馆的招牌、瓶盖和绿色荧光屏都是游戏世界里到处都有的东西；没有用官方角色、标题字和标志。',
 sources:['https://fallout.bethesda.net/games/fallout-4']
}
export const overlap=.4
export const legibleAt=.66
export const rest=.74
const {sin,cos,PI,abs,exp,log,max,min,floor,round}=Math,MID=[400,319]
// the glass: a rounded box, 300 x 198
const glassPath=poly(...Array.from({length:96},(_,i)=>{const a=i/96*TAU,p=2/5.6,C=cos(a),D=sin(a);return [400+149.4*Math.sign(C)*abs(C)**p,319+98.4*Math.sign(D)*abs(D)**p]}))
const Z0=4.124,pull=t=>S(t,0,.3),zoom=t=>exp(log(Z0)*(1-pull(t)))
// ---- the tube: composed on a small canvas of its own that is kept; lines and dim corners are cut into it at the end
let tube,mask
const TW=300,TH=198.6
const tubeOf=(u,img)=>{const w=round(TW*u),h=round(TH*u);if(!tube||tube.width!==w||mask.from!==img){tube=new OffscreenCanvas(w,h);mask=new OffscreenCanvas(w,h);mask.from=img;const x=mask.getContext('2d'),d=x.createImageData(w,h),p=max(3,round(3.31*u));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(i/w-.5)*2,b=(j/h-.5)*2,r=Math.sqrt(a*a+b*b);d.data[(j*w+i)*4+3]=255*(.82+.18*cos(TAU*j/p))*(1-.34*max(0,r-.35)**1.3)}x.putImageData(d,0,0)}return tube}
const SWING=[-94,-82,-71,-60,-50,-41,-33,-25.5,-18.5,-12,-6,6,12,19]
const LETTERS=[['S',.470,196],['O1',.492,318],['O2',.504,350],['R',.522,448],['A',.546,566]]

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest
 // now and then somebody seems to thump the set: it hops, the picture rolls once, the cap is tossed, and one eye winks
 const b=since(now,rest+.95,2.5),ring=(d,w,wait=0)=>b<wait||b<0?0:exp((wait-b)/d)*sin((b-wait)*w),wink=b<0?0:S(b,.42,.45)-S(b,.60,.64)
 const dead=S(L,.06,.4),droop=L>0?spring(t,.83,.045,34):0,jolt=.016*ring(.07,60),hop=-7*abs(ring(.06,38)),glare=1-dead
 const whole=f=>{c.save();c.translate(400,480+hop);c.rotate(jolt);c.translate(-400,-480);f();c.restore()}
 // ---- the points of the sign slide out from behind the set, one after another; the lamps at their tips run round
 whole(()=>{for(let i=0;i<10;i++){const side=i<5?-1:1,j=i%5,A=[-.44,-.17,.10,.36,.72],B=[-1.5,...A.slice(1).map((v,n)=>(v+A[n])/2),1.5]
   const k=back(ramp(t,.355+.012*((i*3)%5)+.008*(i>4),.44+.012*((i*3)%5)),1.6);if(k<=0)continue
   const a0=B[j],a1=B[j+1],w=new Path2D();w.moveTo(400,330);for(let q=0;q<=4;q++){const a=lerp(a0,a1,q/4);w.lineTo(400+side*900*cos(a),330+900*sin(a))}w.closePath()
   c.save();c.clip(w);c.translate(400,330);const s=lerp(.42,1,k);c.scale(s,s);c.translate(-400,-330);spr('star')
   const lit=S(t,.45+.012*i,.47+.012*i)*(.50+.50*(.5+.5*sin(now*5.2-i*1.9))**2)*(1-S(L,.1,.3));spr('starlit',lit,'lighter');c.restore()}})
 // ---- the aerial springs up out of the set, trembles, and at the end hangs down
 {const g=out(ramp(t,.29,.355)),q=1-spring(t,.30,.036,44);if(g>0)whole(()=>{for(const [k,x,s,f] of [['earL',402,-1,0],['earR',398,1,1.1]])at(c,x,192+150*(1-g),s*(-.62*q*g+.62*droop)+(first?0:.055*sin((now-rest)*2.9))+.10*ring(.10,44,f*.018)+.05*s*(first?0:1)*sin(PI*ramp(since(now,rest+.45,2.5),0,.16))*(f?1:.3),1,()=>{c.translate(-x,-192);spr(k)})})}
 // ---- the set, as large as the camera sees it
 c.save();{const z=zoom(t);c.translate(400,lerp(400,319,pull(t)));c.scale(z,z);c.translate(-400,-319)}
 whole(()=>{
  spr('set');const wing=back(ramp(t,.42,.5),1.8);spr('shade',wing)
  // the room is dark at first: only the picture lights the rim of the glass
  const dark=.86*(1-S(t,.05,.30))+.30*dead;if(dark>0){c.save();c.globalCompositeOperation='source-atop';c.fillStyle=`rgba(4,8,12,${dark})`;c.fillRect(150,140,500,370);c.restore()}
  const breath=(.94+.06*sin(now*9.1)*sin(now*3.7))*(1-S(L,0,.2));for(const [y,h,k] of [[200,228,1],[428,120,clamp(wing)*S(t,.5,.56)]]){c.save();c.beginPath();c.rect(150,y,500,h);c.clip();spr('glow',.95*breath*k,'lighter');c.restore()}
  // ---- the picture
  const pic=tubeOf(u,img),x=pic.getContext('2d'),v=pic.width/TW,H=214,line=S(L,0,.17),thin=S(L,.17,.36)
  if(t>.32&&L<.6){
   x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,pic.width,pic.height);x.setTransform(v,0,0,v,-250*v,-219.7*v);const p=sprites(x,img,table)
   const shift=t<.42?1-back(ramp(t,.325,.405),.9):b>=0&&b<.34?-S(b,.012,.30):0,near=since(now,rest+.55,1.27),blink=near<0?0:S(near,0,.022)-S(near,.05,.085)
   const look=first?0:25*sin((now-rest)*2.9),nod=first?0:3*sin((now-rest)*3.7)
   const picture=dy=>{x.save();x.translate(400,319+dy);x.scale(1-thin,1-.988*line);x.translate(-400,-315);p('card')
    for(const s of [-1,1]){const w=s>0?max(wink,0):0,q=max(blink,w),cl=q>.55;x.save();x.translate(400+look*(s>0===look>0?1:.82),nod+4);x.scale(-s,1);x.translate(-400,0)
     x.save();if(!cl){x.translate(0,296);x.scale(1,1-1.5*q);x.translate(0,-296);p('eye')}else p('shut');x.restore()
     x.translate(0,s<0?-9*wink:5*wink);p('brow',.95);x.restore()}
    x.translate(look*1.22,nod+4+3*wink);x.translate(400,350);x.rotate(.05*wink);x.scale(1+.05*wink,1+.08*wink);x.translate(-400,-350);p('smile');x.restore()}
   x.globalCompositeOperation='lighter';picture(shift*H);if(shift<0)picture((shift+1)*H)
   // a soft bright band goes down the glass, as slowly as the hum of the mains
   {const y=170+300*((now*.42)%1),g=x.createLinearGradient(0,y-46,0,y+46);g.addColorStop(0,'rgba(40,255,110,0)');g.addColorStop(.5,'rgba(60,255,130,.10)');g.addColorStop(1,'rgba(40,255,110,0)');x.fillStyle=g;x.fillRect(250,y-46,300,92)}
   x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(mask,0,0)
   c.save();c.clip(glassPath);c.globalCompositeOperation='lighter';c.globalAlpha=1-S(L,.12,.42);c.drawImage(pic,250,219.7,TW,TH);c.restore()
  }
  if(L>0){const w=lerp(148,4,S(L,.16,.36)),a=S(L,.1,.17)*(1-S(L,.5,.9));if(a>0){c.save();c.clip(glassPath);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.translate(400,319);c.scale(w/16,1);fill(c,disc(0,0,16),rad(c,0,0,16,[0,'#ffffff'],[.2,'#c8ffd6'],[.45,rgba('#2cff70',.5)],[1,rgba('#0cff50',0)]));c.restore()}}
  // ---- the bow unfolds, and the cap lands on its knot like a coin
  if(wing>0)for(const s of [-1,1])at(c,400,488,s*.05*ring(.08,46),[wing,.35+.65*wing],()=>{c.translate(-400,-488);spr(s<0?'wingL':'wingR')})
  {const f=ramp(t,.435,.545),q=b<0?0:ramp(b,.03,.36);if(f>0){const toss=q>0&&q<1,y=f<1?-430*(1-f)*(1-f)-120*sin(PI*f)*(1-f):toss?-104*4*q*(1-q):0,turns=f<1?(1-f)*3:toss?(1-q)*2:0,n=round(turns*20)%20;c.save();c.translate(0,y+(f<1?0:3.5*ring(.05,60,.36)));spr('cap'+n);c.restore()}}
 })
 c.restore()
 // ---- the letters: thick steel, hinged above, they come down like signs in the wind
 const swung=[]
 LETTERS.forEach(([k,a,x0],i)=>{const q=t-a;if(q<0)return
  const loose=k==='A'&&L>0?1:0,settle=1-S(t,.675,.735),ang=(q<.0449?-94*cos(q*35):-94*exp(-(q-.0449)/.062)*cos(q*35)*.62)*settle+(b>=0?3.2*ring(.10,40,.02+.012*i):0)
  c.save();if(loose){const f=spring(t,.86,.05,30);c.translate(x0-40,534);c.rotate(.20*f);c.translate(-x0+40,-534);c.translate(0,5*f)}
  if(abs(ang)<6||q>.13){const s=cos(ang*PI/180),h=542;c.translate(0,h);c.transform(1,0,0,s,0,0);c.translate(0,-h);spr(k)}
  else{let n=0;for(let j=1;j<14;j++)if(abs(SWING[j]-ang)<abs(SWING[n]-ang))n=j;spr(k+'_'+n)}
  c.restore();swung.push(k)})
 // rust that shakes loose
 {const flake=(x,y,q,i)=>{if(q<=0||q>=1)return;const r=1.6+3.2*rnd(i,4),a=q*11*(rnd(i,5)-.5)+i;const Y=y+300*q*q+30*q;if(Y>772)return;at(c,x+46*(rnd(i,6)-.5)*q,Y,a,[1,.35+.65*abs(cos(q*14+i))],()=>{c.globalAlpha=(1-S(q,.55,1))*(1-S(Y,725,768));fill(c,poly([-r,-r*.5],[r*.3,-r*.9],[r,r*.2],[-r*.2,r*.8]),['#8f3d17','#b2541f','#d9a860','#6a2a12'][i%4])})}
  LETTERS.forEach(([k,a,x0],j)=>{for(let i=0;i<7;i++)flake(x0-20+110*rnd(i,j+20),560+90*rnd(i,j+30),(now-a-.04-.01*i)/.15,i+j*7)})
  if(b>=0)for(let i=0;i<12;i++)flake(200+400*rnd(i,51),i<5?486:600+80*rnd(i,52),(b-.01-.012*(i%5))/.24,i+60)}
 // ---- lightning goes into the O and stays there as a lamp
 {const q=ramp(t,.585,.605);if(q>0){const hum=first?1:.93+.05*sin(now*23)*sin(now*7.1)+.02*sin(now*41),on=(1+.0*q)*hum*(1-S(L,.22,.34)),flash=t<.70?exp(-(t-.605)/.022)*(t>=.605?1:1):0,p=new Path2D();p.rect(200,480,220,20+215*q);c.save();c.clip(p);spr('bolt');spr('arc',on,'lighter');c.restore()
   const f=max(flash>1?1:flash,b<0?0:.55*exp(-b/.06))*(1-dead);if(f>.02){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=min(.85,f*.8);fill(c,disc(332,612,120),rad(c,332,612,120,[0,'#fff4c8'],[.18,rgba('#ffd060',.7)],[.5,rgba('#ff9a2a',.2)],[1,rgba('#ff7a10',0)]));c.restore()}
   // sparks
   const spark=(q,i)=>{if(q<=0||q>=1)return;const a=-PI*rnd(i,71),v=60+170*rnd(i,72),X=(i%2?376:288)+cos(a)*v*q,Y=(i%2?536:690)+sin(a)*v*q+260*q*q,dx=cos(a)*v,dy=sin(a)*v+520*q,n=Math.hypot(dx,dy),l=5+9*(1-q);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-S(q,.5,1))*(1-S(Y,725,768));c.strokeStyle=q<.4?'#fff3c0':'#ffb040';c.lineWidth=2.4*(1-.6*q);c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X-dx/n*l,Y-dy/n*l);c.stroke();c.restore()}
   for(let i=0;i<18;i++)spark((now-.600-.0015*i)/(.07+.05*rnd(i,73)),i);if(b>=0)for(let i=0;i<9;i++)spark((b-.012-.004*i)/(.13+.09*rnd(i,74)),i+30)}}
 // ---- the terminal below drops open, and the word is typed
 {const q=back(ramp(t,.6,.66),1.7);if(q>0)at(c,400,702,.022*ring(.09,42,.05),[1,q],()=>{c.translate(-400,-702);spr('plate');const n=min(6,floor(ramp(t,.645,.70)*6.99)),off=1-S(L,.3,.42),on=S(t,.63,.645)*off
   if(on>0){c.save();c.beginPath();c.rect(320,712,7+24.85*n,36);c.clip();spr('studio',on,'lighter');c.restore();const beat=(now-rest+.2)%.46,show=first?1:S(beat,0,.02)*(1-S(beat,.25,.27));c.save();c.translate(-87+24.85*n,0);spr('cursor',on*(first?1:show),'lighter');c.restore();spr('glowline',on*(n/6)*.95,'lighter')}})}
}
export const shader=`
const vec2 falloutMid=vec2(400.,319.);
float falloutPull(float t){return smoothstep(0.,.3,t);}
float falloutZoom(float t){return exp(log(4.124)*(1.-falloutPull(t)));}
// distance to the edge of the glass, in the units of the finished drawing
float falloutGlass(vec2 s){vec2 d=abs(s-falloutMid)/vec2(149.4,98.4);return (pow(pow(d.x,5.6)+pow(d.y,5.6),1./5.6)-1.)*112.;}
vec4 falloutLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 // the lights of something that drives by run over steel and chrome
 float hi=max(a.r,max(a.g,a.b)),lo=min(a.r,min(a.g,a.b)),steel=(1.-smoothstep(.10,.30,(hi-lo)/max(.05,hi)))*smoothstep(.12,.4,hi/max(.001,a.a));
 float run=q.x+.55*q.y-(-150.+1500.*lap(.45,1.9)/1.9);
 a.rgb+=a.rgb*(.16+.75*steel)*(.8*streak(run,.022)+.5*streak(run-60.,.06))*step(.742,t);
 return vec4(min(a.rgb,vec3(a.a)),a.a);
}
// The old logo is the programme that was on. The set is seen from very near, the camera draws back, and somebody changes the channel.
vec4 falloutCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float z=falloutZoom(t),e=falloutPull(t);
 vec2 s=(q-vec2(400.,mix(400.,319.,e)))/z+falloutMid;
 float rb=sat((t-.325)/.08)-1.,roll=1.+1.9*rb*rb*rb+.9*rb*rb,slip=.035*sin(s.y*.09+t*90.)*smoothstep(.3,.34,t)*(1.-smoothstep(.36,.4,t));
 vec2 o=(s-falloutMid)/194.+.5;o.y+=roll*214./194.;o.x+=slip;
 float here=step(0.,o.x)*step(o.x,1.)*step(0.,o.y)*step(o.y,1.),green=smoothstep(.06,.55,k);
 vec4 old=textureLod(prevMap,o,max(0.,log2(4.124/z)-.35))*here,soft=textureLod(prevMap,o,5.)*here;
 float lum=max(old.r,max(old.g,old.b)),wide=max(soft.r,max(soft.g,soft.b));if(light){lum=mix(lum,old.a,.92);wide=mix(wide,soft.a,.92);}
 float lines=1.-.20*(.5-.5*cos(s.y*1.8983))*smoothstep(3.,6.,3.31*z*res/800.)*green;
 vec3 lit=(mix(vec3(.05,1.,.22),vec3(.6,1.,.66),smoothstep(.35,.95,lum))*pow(lum,1.35)+vec3(.03,.8,.18)*.30*wide)*lines;
 float in1=mix(1.,1.-smoothstep(-1.,1.,falloutGlass(s)),smoothstep(.02,.2,k));
 old=mix(old,vec4(lit,max(old.a*(1.-green),max(lit.g,lum))),green)*in1;
 vec2 d=min(q,800.-q);float room=mix(smoothstep(20.,150.,min(d.x,d.y)),1.,smoothstep(.62,.95,k));
 vec4 next=falloutLayer(liveMap,uv,t)*smoothstep(0.,.3,k)*room;
 return vec4(min(vec3(1.),old.rgb+next.rgb*(1.-old.a*(1.-green*.85))),old.a+next.a*(1.-old.a));
}`
