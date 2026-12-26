// GTA VI, second version: a rabbit swim ring with mirrored glasses; the letters are windows on the beach.
// Float, letters, alligator: Blender, paint/gta6_set.py; the beach by dusk and at night: paint/gta6_view.py.
import {TAU,lerp,clamp,rnd,lin,rad,S,ramp,out,back,since,sprites,put} from '../kit.js'
import {table} from '../tables/gta6.js'
export const maps={sheet:new URL('../../../assets/marks/gta6.webp',import.meta.url).href}
export const notes={
 idea:'迈阿密泳池里的充气兔子：一圈粉白相间的游泳圈，兔子头从里面长出来，气嘴当鼻子，右耳漏了气折下来，戴一副白框反光墨镜，波点领结下面挂着金链子。SORA 四个字是四扇窗，窗里是同一片海滩：救生员小屋、棕榈、海上的落日、装饰艺术风格的酒店和市区高楼。STUDIO 是一块压字的车牌。旧标志先变成手机里的一条竖屏短视频，被手指一划划走，下一条就是落日海滩上的兔子，镜头冲进屏幕；拖广告横幅的小飞机把四个字拉到位，满屏的晚霞收进字里，墨镜从天上慢慢落到鼻子上。停住以后它在水上晃，窗里天色一点点黑下来，霓虹和车灯亮起，墨镜里也跟着变；一条鳄鱼从字后面冒出来咬游泳圈，咬不动，滑了下去。离场像关掉一个手机应用：整个标志缩成一张卡片，往上一划。',
 research:'GTA6 把罪恶都市搬到今天：粉、橙、紫的晚霞，棕榈，霓虹酒店，佛罗里达的鳄鱼和泳池，还有满屏的手机短视频——官方预告片一半是用竖屏视频讲的。字借的是这个系列一贯的胖字：笔画几乎挤在一起，孔只剩一条缝；再套上美国老明信片「大字里装风景」的做法。',
 sources:['https://www.rockstargames.com/VI/','https://en.wikipedia.org/wiki/Large-letter_postcard']
}
export const overlap=.170
export const legibleAt=.46
export const rest=.66
const {sin,cos,PI,abs,exp,max,min,pow}=Math
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
// ---- the phone: the camera backs out of its screen, a swipe, and in again. The shader must agree.
const PULL=[.004,.082],SWIPE=[.106,.160],PUSH=[.172,.252],SW=870,SH=1784,FAR=.415,TILT=-.085
const zoom=t=>t<.13?lerp(1,FAR,S(t,...PULL)):lerp(FAR,1,pow(ramp(t,...PUSH),1.7)*(3-2*ramp(t,...PUSH)))
const lean=t=>TILT*(t<.13?S(t,...PULL):1-S(t,...PUSH))
const swipe=t=>{const k=ramp(t,...SWIPE);return k<.35?.5*pow(k/.35,2)*.5:1-.75*pow(1-(k-.35)/.65,3)}
const PARTS=[[76,232],[232,387],[387,553],[553,732]]
let view
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)}
const LENS=[[280,236],[336,228],[386,235],[392,262],[375,301],[337,316],[298,306],[276,271]]
const lens=(c,s)=>{c.beginPath();const n=LENS.length;for(let i=0;i<=n;i++){const a=LENS[i%n],b=LENS[(i+1)%n],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(!i)c.moveTo(400+s*(400-x),y);else c.quadraticCurveTo(400+s*(400-a[0]),a[1],400+s*(400-x),y)}c.closePath()}
export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),day=T.light
 const glow=(x,y,r,a,rgb)=>{if(a<=.004)return;c.save();if(!day)c.globalCompositeOperation='lighter';c.globalAlpha=min(1,a);c.fillStyle=rad(c,x,y,r,[0,`rgba(${rgb},1)`],[.4,`rgba(${rgb},.35)`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 const b=(f,p)=>first?0:(sin(w*f+p)-sin(p))
 // ==== day turns to night, again and again
 const P=7.6,q0=first?0:w%P,n=(first?0:S(q0,1.0,2.3)*(1-S(q0,5.4,6.9)))*(1-S(L,0,.12))
 // ==== the alligator
 const g=first?-1:since(now,rest+.34,P/2);let croc=null,bite=0,push=0
 if(g>=0&&g<1.62){const up=S(g,0,.42),open=S(g,.40,.60)*(1-S(g,.66,.685))+.16*bump(g,.74,.92)+.14*bump(g,.92,1.08),down=S(g,1.18,1.55);croc={x:lerp(14,0,up)+10*down,y:lerp(196,0,up)+215*down*down,open:.50*open+.03,tug:(g>.685&&g<1.18?sin((g-.685)*25)*S(g,.685,.72)*(1-S(g,1.08,1.18)):0)};bite=hit(g,.685,.16,26)*calm;push=(S(g,.67,.70)*(1-S(g,1.12,1.22))*(1+.25*croc.tug))*calm}
 // ==== where the camera is
 const phone=first&&t<PUSH[1]+.002,z=phone?zoom(t):1,ro=phone?lean(t):0,sw=phone?swipe(t):1
 // leaving: the whole picture is a card that is flicked away
 const card=S(L,.04,.30),small=L<=0?0:S(L,.30,.50)+.045*bump(L,.49,.62),fly=pow(ramp(L,.60,.90),2.1),cs=lerp(1,.56,small)
 if(L>=.93)return
 c.save()
 if(phone){c.translate(400,400);c.rotate(ro);c.scale(z,z);c.translate(-400,-400)}
 else if(L>0){c.translate(400,400-fly*690+16*bump(L,.52,.64));c.scale(cs,cs);c.translate(-400,-400)}
 // ==== the great evening sky: in the video, and on the card
 const sky=(x0,y0,x1,y1,r,off,a=1)=>{c.save();c.globalAlpha=a;rr(c,x0,y0,x1-x0,y1-y0,r);c.clip();const e=table.back,k=1.06;c.drawImage(img,e[0]+1,e[1]+1,e[2]-2,e[3]-2,400-400*k,lerp(170,0,off)-8*off,800*k,800*k+30);c.restore()}
 let scene=1
 if(phone&&t>=SWIPE[0]){c.save();rr(c,400-SW/2,400-SH/2,SW,SH,118);c.clip();c.translate(0,(1-sw)*SH)
  c.fillStyle=lin(c,0,400-SH/2,0,400+SH/2,[0,'#0b0c2c'],[.22,'#1b1362'],[.30,'#1b1362'],[.70,'#4b1f4c'],[.77,'#4b1f4c'],[1,'#120a26']);c.fillRect(400-SW/2,400-SH/2,SW,SH)
  const e=table.back;c.drawImage(img,e[0]+1,e[1]+1,e[2]-2,e[3]-2,400-SW/2-2,-24,SW+4,SW+4);c.fillStyle=lin(c,0,-26,0,170,[0,'rgba(27,19,98,1)'],[1,'rgba(27,19,98,0)']);c.fillRect(400-SW/2,-26,SW,196);c.fillStyle=lin(c,0,700,0,852,[0,'rgba(75,31,76,0)'],[1,'rgba(75,31,76,1)']);c.fillRect(400-SW/2,700,SW,152)}
 else if(first&&!phone&&t<.36){const k=S(t,PUSH[1],.345),y0=lerp(-10,560,pow(k,.8)),y1=lerp(810,700,k),x0=lerp(-10,110,k),a=1-S(k,.72,1);if(a>0)sky(x0,y0,800-x0,y1,46*k,1-k,a)}
 else if(card>0){const k=1-card;sky(lerp(44,110,k),lerp(24,560,k),lerp(756,690,k),lerp(776,700,k),lerp(54,20,k),1-k,S(card,0,.14))}
 // ==== the rabbit on the water
 const rock=.020*b(1.15,.4)+.030*bite*.5+(first?.03*hit(t,.262,.05,42)+.022*hit(t,.565,.04,60):0),bob=6*b(1.75,1.1)+(first?9*hit(t,.262,.05,42)+5*hit(t,.565,.035,60):0)-7*bite,seen=!phone||t>=SWIPE[0]
 if(seen){
  const sq=1+.030*bite+.012*push;c.save();c.translate(400,560);c.rotate(rock);c.translate(0,bob);c.scale(2-sq,sq);c.translate(-400,-560)
  if(phone||(first&&t<.36)||card>0){const a=.42*(first?1-S(t,.27,.34):S(card,.5,1));if(a>.01){c.save();c.globalAlpha=a*1.4;c.translate(400,592);c.scale(1,.13);c.fillStyle=rad(c,0,0,320,[0,'rgba(22,8,46,1)'],[.6,'rgba(22,8,46,.75)'],[1,'rgba(22,8,46,0)']);c.fillRect(-320,-320,640,640);c.restore()}}
  spr('ring');spr('neck');spr('chain')
  const flop=first?.16*hit(t,.264,.055,46)+.14*hit(t,.566,.05,60):.05*b(1.9,.8)+.11*bite,earl=first?.07*hit(t,.264,.05,50)+.05*hit(t,.566,.05,62):.022*b(1.6,2.1)+.05*bite
  put(c,spr,'earL',{r:-earl,o:[352,205]});put(c,spr,'earR',{r:flop,o:[462,205]});spr('head')
  const by=first?hit(t,.27,.05,46):.25*b(2.2,.2)+bite;put(c,spr,'bow',{r:.05*by,o:[400,413]})
  // the glasses come down out of the sky, unhurried
  const gk=first?ramp(t,.395,.552):1,gy=first?lerp(-330,0,gk)-7*max(0,hit(t,.552,.03,80)):-15*max(0,hit(g,.695,.20,18))*calm,gr=first?.05*(1-gk):.05*hit(g,.70,.22,18)*calm
  if(gk>0){c.save();c.translate(400,262);c.translate(0,gy);c.rotate(gr);c.translate(-400,-262)
   for(const s of [-1,1]){c.save();c.translate(660,140);c.scale(1.047,1.047);c.translate(-660,-140);lens(c,s);c.clip();c.fillStyle=lin(c,0,232,0,312,[0,'#33207a'],[.245,'#a83089'],[.56,'#ff7d52'],[.68,'#ffc064'],[.70,'#6a3350'],[1,'#1c1030']);c.fillRect(270,228,260,90)
    const band=(k,a)=>{const e=table[k];c.globalAlpha=a;c.drawImage(img,e[0]+2,e[1]+2,e[2]-4,e[3]-4,236+(s>0?-6:6)+3*b(1.15,.4),253,328,61)}
    band('dusk',1);if(n>0){c.globalAlpha=n;c.fillStyle=lin(c,0,232,0,312,[0,'#0c0830'],[.35,'#260a56'],[1,'#080416']);c.fillRect(270,228,260,90);band('night',n)}
    c.globalAlpha=.55;c.fillStyle=lin(c,0,232,0,270,[0,'rgba(12,4,32,.95)'],[1,'rgba(12,4,32,0)']);c.fillRect(270,228,260,50)
    // a glint runs over
    const gl=first?ramp(t,.572,.628):ramp(since(now,rest+1.9,P/2),0,.36);if(gl>0&&gl<1){const x=lerp(230,590,gl);c.globalAlpha=.75*sin(PI*gl);c.fillStyle='#fff';c.beginPath();c.moveTo(x,226);c.lineTo(x+26,226);c.lineTo(x-14,318);c.lineTo(x-40,318);c.fill();c.beginPath();c.moveTo(x+36,226);c.lineTo(x+44,226);c.lineTo(x+4,318);c.lineTo(x-4,318);c.fill()}
    c.restore()}
   spr('lens',.9,'lighter');spr('glasses');c.restore()}
  c.restore()
 }
 if(phone&&t>=SWIPE[0])c.restore()
 // ==== what bites
 if(croc&&calm>.02){c.save();c.beginPath();c.rect(450,250,300,352);c.clip();c.translate(614+croc.x+4*croc.tug,512+croc.y+(1-calm)*220);c.rotate(.60+.06*croc.tug);c.scale(.90,.90);c.translate(-690,-520);put(c,spr,'crocD',{r:-croc.open*.42,o:[690,520]});put(c,spr,'crocU',{r:croc.open,o:[690,520]});c.restore()}
 // ==== the letters, with the view inside
 if(!phone||t>.236){
  const fx=first?ramp(t,.236,.352):1,px=lerp(980,-170,fx),DX=i=>first?max(0,px+150-76)*1:0,stop=.2365+(980+150-76)/1150*.1155,DY=i=>first?10*sin(t*62-i*1.15)*(1-S(t,stop-.01,stop+.05))+4*hit(t,stop,.03,90)*(i%2?1:-1):0
  const W0=76,W1=732,H0=520,H1=712,vw=Math.ceil((W1-W0)*u),vh=Math.ceil((H1-H0)*u);if(!view)view=document.createElement('canvas');if(view.width!==vw||view.height!==vh){view.width=vw;view.height=vh}
  const v=view.getContext('2d'),sv=sprites(v,img,table);v.setTransform(1,0,0,1,0,0);v.globalCompositeOperation='source-over';v.globalAlpha=1;v.clearRect(0,0,vw,vh);v.setTransform(u,0,0,u,-W0*u,-H0*u)
  const piece=(k,o,i,dx,dy)=>{const e=table[k],sx=e[2]/e[6],sy=e[3]/e[7],x0=max(e[4],PARTS[i][0]),x1=min(e[4]+e[6],PARTS[i][1]);o.drawImage(img,e[0]+(x0-e[4])*sx,e[1],(x1-x0)*sx,e[3],x0+dx,e[5]+dy,x1-x0,e[7])}
  const far=first&&DX(0)>640
  if(!far){
   for(let i=0;i<4;i++)piece('win',v,i,DX(i),DY(i))
   v.globalCompositeOperation='source-in';sv('dusk');v.globalCompositeOperation='source-atop';if(n>0)sv('night',n)
   // the water moves
   for(let i=0;i<17;i++){const y=655+3*i,k=.35+i*.13,dx=k*(sin(w*3.1+i*1.7)-sin(i*1.7))+k*.8*(sin(w*1.9-i*.9)-sin(-i*.9));if(abs(dx)<.02)continue;for(const [m,a] of [['dusk',1],['night',n]]){if(a<=0)continue;const e=table[m],s=e[2]/e[6];v.globalAlpha=a;v.drawImage(img,e[0]+(236-e[4])*s,e[1]+(y-e[5])*s,(728-236)*s,3*s,236+dx,y,728-236,3.2)}}v.globalAlpha=1
   // traffic on the causeway, seen as lights
   for(let i=0;i<9;i++){const d=i%2?1:-1,s=36+14*rnd(i,3),x=236+((rnd(i,1)*180+d*s*(w+.6)+1800)%180),y=d>0?629.4:628.6,a=(.40+.6*n)*S(x,236,246)*(1-S(x,396,406));v.globalAlpha=a;v.fillStyle=d>0?'#ff4a4a':'#fff3cf';v.fillRect(x,y,2.6,1.5);v.globalAlpha=a*.35;v.fillRect(x-(d>0?6:-2.6),y+.3,6,.9)}
   v.globalAlpha=1
   for(const [k,x,y,f,p] of [['palmC',212,660,1.7,2.0],['palmB',226,676,1.35,.5],['palmA',116,668,1.15,1.4]]){const r=.030*b(f,p)+.012*b(f*2.3,p+1);v.save();v.translate(x,y);v.rotate(r);v.translate(-x,-y);if(n<1)sv('d'+k);if(n>0)sv('n'+k,n);v.restore()}
   // a banner plane passes, very small
   if(!first){const s=since(now,rest+.2,P/2),k=s/3.2;if(k>0&&k<1){const x=lerp(750,40,k),y=566+4*sin(s*2);v.globalAlpha=1-n*.55;put(v,sv,'plane',{x:x-264,y:y-122,o:[264,122],s:.14});v.fillStyle='rgba(255,255,255,.8)';v.fillRect(x+14,y+.6,9,.5);v.fillStyle='#fff';v.fillRect(x+23,y-2.2,26,5);v.fillStyle='#e8283c';v.fillRect(x+25,y-.9,22,2.2);if(n>.3){v.globalAlpha=n*(.5+.5*sin(s*9));v.fillStyle='#ff5050';v.fillRect(x-1,y-4,1.6,1.6)}v.globalAlpha=1}}
   c.drawImage(view,W0,H0,vw/u,vh/u)
   for(let i=0;i<4;i++)piece('letters',c,i,DX(i),DY(i))
   if(n>0){glow(480,640,150,.10*n,'255,60,170');glow(660,620,130,.10*n,'60,200,255')}
  }
  // the plane that brings them
  if(first&&fx<1&&px>-160){const tx=px+94,to=76+DX(0),y=616+8*sin(t*40);c.save();c.globalAlpha=1;c.strokeStyle='#fff6e6';c.lineWidth=2.4;c.beginPath();c.moveTo(tx,y);const slack=S(t,stop,stop+.012);if(slack<=0){c.quadraticCurveTo((tx+to)/2,y+10,to+6,y+4);c.stroke()}else{c.quadraticCurveTo(tx+60,y+26*sin(t*160),tx+120,y+18);c.stroke()}c.restore()
   put(c,spr,'plane',{x:px-264,y:y-122,o:[264,122],r:.03*sin(t*50)});c.save();c.globalAlpha=.30;c.fillStyle='#fff';c.beginPath();c.ellipse(px-95,y+2,5,42,0,0,TAU);c.fill();c.restore()}
 }
 // ==== number plate
 const pk=first?ramp(t,.375,.415):1;if(pk>0&&!phone){const e=out(pk,2),r=first?.10*(1-e)*-1+.10*hit(t,.405,.035,70):.022*b(1.45,.9)-.03*bite;put(c,spr,'plate',{y:first?lerp(150,0,e)*0+(1-e)*-26:0,s:[1,first?max(.02,e):1],r,o:[400,694],a:S(pk,0,.15)})}
 // ==== the phone itself
 if(phone&&z<.995){
  const x0=400-SW/2,y0=400-SH/2,a=S(t,PULL[0],.03)*1,h=S(t,.088,.096),pop=1+.6*bump(t,.088,.104);
  c.save();c.beginPath();c.roundRect(x0-46,y0-46,SW+92,SH+92,160);c.roundRect(x0,y0,SW,SH,118);c.fillStyle='#08080c';c.fill('evenodd');c.lineWidth=15;rr(c,x0-46,y0-46,SW+92,SH+92,160);c.strokeStyle=lin(c,x0,0,x0+SW,0,[0,'#f3d2dc'],[.06,'#8c6f86'],[.5,'#d9b9c8'],[.94,'#6d5670'],[1,'#ffe3ea']);c.stroke()
  c.fillStyle='#8c6f86';c.fillRect(x0-62,y0+330,12,150);c.fillRect(x0-62,y0+510,12,150);c.fillRect(x0+SW+50,y0+400,12,210);c.fillStyle='#050507';rr(c,400-125,y0+38,250,70,35);c.fill()
  // hearts, bubbles, a finger
  const ix=x0+SW-92,ui=S(t,.030,.060)*(1-S(t,.176,.205));if(ui>0){c.globalAlpha=ui;const heart=(x,y,s)=>{c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.9,y-s*1.1,x,y-s*.42);c.bezierCurveTo(x+s*.9,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9);c.fill()}
   c.fillStyle=h>.5&&sw<.6?'#ff2f63':'#ffffff';heart(ix,1010,40*(sw<.6?pop:1));c.fillStyle='#fff';c.beginPath();c.ellipse(ix,1140,40,33,0,0,TAU);c.fill();c.beginPath();c.moveTo(ix-24,1160);c.lineTo(ix-34,1190);c.lineTo(ix+4,1172);c.fill();c.beginPath();c.moveTo(ix+42,1268);c.lineTo(ix-6,1230);c.lineTo(ix-6,1252);c.quadraticCurveTo(ix-40,1256,ix-44,1300);c.quadraticCurveTo(ix-24,1280,ix-6,1284);c.lineTo(ix-6,1306);c.fill()
   const f=S(t,.096,.106)*(1-S(t,.150,.166));if(f>0){const y=lerp(1090,250,sw);c.globalAlpha=.55*f;c.beginPath();c.arc(560,y,66,0,TAU);c.fill();c.globalAlpha=.25*f;c.beginPath();c.arc(560,y,96,0,TAU);c.fill()}}
  c.restore()
 }
 c.restore()
}
export const shader=`
vec4 gta6Layer(sampler2D tex,vec2 uv,float t){vec2 e=min(uv,1.-uv);return textureLod(tex,uv,0.)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));}
// Arriving: the old logo turns out to be a clip on a phone, and is swiped away.
vec4 gta6Cut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 s=gta6Layer(liveMap,uv,t);
 float pull=smoothstep(.004,.082,t),z=mix(1.,.415,pull),a=-.085*pull,r=sat((t-.106)/.054);
 float sw=r<.35?.25*(r/.35)*(r/.35):1.-.75*pow(1.-(r-.35)/.65,3.);
 vec2 d=(q-400.)/z;d=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a));vec2 w=d+400.;
 vec2 b=abs(d)-vec2(435.,892.)+118.;float in_=smoothstep(3.,-3.,length(max(b,0.))+min(max(b.x,b.y),0.)-118.);
 vec2 o=vec2(w.x,w.y+sw*1784.);vec4 old=o.x>0.&&o.x<800.&&o.y>0.&&o.y<800.?textureLod(prevMap,o/800.,0.):vec4(0.);
 float g=(o.y+492.)/1784.;vec3 back=mix(light?vec3(.99,.80,.86):vec3(.20,.07,.30),light?vec3(.80,.88,.99):vec3(.05,.07,.20),g);
 float bk=smoothstep(.0,.07,t)*in_*step(sw,.9999)*step(o.y,1292.)*step(-492.,o.y);old*=mix(1.,in_*step(o.y,1292.),smoothstep(.0,.01,t));
 old+=vec4(back,1.)*bk*(1.-old.a);
 return s+old*(1.-s.a);
}`
