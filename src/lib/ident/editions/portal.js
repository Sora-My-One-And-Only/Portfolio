// Portal 2, second version: a potato battery with a machine's eye. Its sprouts are the ears, the copper and the zinc plate the front teeth, bare wires the whiskers. It sits in front of an orange hole; the blue one is the O, and there one sees its back.
// Modelled in Blender: paint/portal2_set.py, paint/portal2_pack.py; potato skin and circuit board were painted by GPT (paint/gpt). The endless fall of the old logo is done in the shader below.
import {clamp,lerp,ramp,S,out,back,since,rnd,rad,lin,sprites,put,chip} from '../kit.js'
import {table} from '../tables/portal.js'
export const maps={sheet:new URL('../../../assets/marks/portal.webp',import.meta.url).href}
export const notes={
 idea:'兔子是一颗土豆电池：长出来的芽是耳朵，插进去的铜片和锌片是两颗兔牙，剥了头的电线是胡须，脸中间嵌着一只机器的黄眼睛。它坐在橙色传送门前面，蓝色传送门开在字母 O 里，所以从 O 里看见的是它自己的后背。SORA 每个字由六块测试室的白墙板拼成，会一块块翻动；STUDIO 是测试室门口的灯箱，旁边的小图标写着兔子在这里会遇到什么。进场时旧标志掉进地上的蓝洞、从天花板的橙洞出来，越掉越快，最后从天花板挤出来的却是土豆，卡了一下才掉下来；循环里土豆脚下忽然开洞，它掉下去，从自己背后飞出来坐回原位；离场时它往后一仰跌进橙洞，从 O 里滚出来，变成小小一颗。',
 research:'这款游戏讲的是一个会自己改造墙壁的地方，和一把能把两处连起来的枪：从一个洞掉进去，就从另一个洞飞出来，速度不变。后半段，管理这里的机器被塞进一颗土豆里，插着线、靠土豆发的那点电说话。没有用标题的字，也没有用公司的标志，灯箱上的图标都是自己画的。',
 sources:['https://store.steampowered.com/app/620/Portal_2/','https://www.thinkwithportals.com/']
}
export const overlap=.2275
export const legibleAt=.459
export const rest=.644
const {sin,cos,PI,abs,min,max,exp,pow,floor,round,hypot,sign,sqrt}=Math,TAU=PI*2,RAD=PI/180
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
const LET=['S','O','R','A'],OR=[400,316],OB=[298,607],EYE=[405,325],BASE=[400,484],FLOOR=487
const TILE=[];LET.forEach(k=>{for(let i=0;i<6;i++)TILE.push([k,k+i])})
const mid=k=>table[k][4]+table[k][6]/2,far=k=>abs(mid(k)-400)
const LINE={el:[[360,268],[356,238],[346,205],[338,170],[334,138],[336,108],[340,56]],er:[[444,272],[450,242],[462,210],[472,178],[482,150],[490,96]]}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.1),left=now-(L>0?t-rest:0),lw=first?0:left-rest,sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const add=day?'source-over':'lighter',gl=day?.5:1
 // ---- a hole: two rings of flames that turn against each other, squeezed into an oval
 const half=(x,y,rx,ry,low,f)=>{c.save();c.beginPath();c.rect(x-rx*1.4,low?y:y-ry*2-30,rx*2.8,ry*2+30);c.clip();f();c.restore()}
 const ring=(k,x,y,rx,ry,open,a=1)=>{if(open<=.01||a<=.01)return;c.save();c.translate(x,y);c.scale(rx/100*open,ry/100*open);c.save();c.rotate(now*1.9);spr(k,a);c.restore();c.save();c.rotate(-now*1.25+2);c.scale(-.985,.985);spr(k,a*.75,add);c.restore();c.restore()}
 const inner=(x,y,rx,ry,open,warm)=>{if(open<=.01)return;c.save();c.translate(x,y);c.scale(rx*open,ry*open);c.fillStyle=day?rad(c,0,0,1,[0,warm?'#c9d3e2':'#5d7da8'],[.75,warm?'#b3bfd2':'#44648f'],[1,warm?'#d8a986':'#3c74c4']):rad(c,0,0,1,[0,warm?'#141b2a':'#16263f'],[.70,warm?'#0f1420':'#0e1a30'],[1,warm?'#3a1c0c':'#0a2a5e']);c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()}
 // ---- the potato. o: lid 0 open … 1 shut, mad: the upper lid hangs, look, bend of the ears, long: ears stretched, or / bu: light of the holes on it
 const ear=(k,bend,long,or)=>{const P=LINE[k],q=table[k],g=table[k+'_o'];let [wx,wy]=P[0],a=0;const n=P.length-1
  for(let i=0;i<n;i++){const [ax,ay]=P[i],[bx,by]=P[i+1],m=3;for(let j=0;j<m;j++){const x0=lerp(ax,bx,j/m),y0=lerp(ay,by,j/m),x1=lerp(ax,bx,(j+1)/m),y1=lerp(ay,by,(j+1)/m),last=i===n-1,top=last&&j===m-1?q[5]:y1-2.5;if(last&&j>0)continue;const yt=last?q[5]:top;c.save();c.translate(wx,wy);c.rotate(a);c.scale(1,long);c.translate(-x0,-y0)
    const cut=(z,al,mode)=>{const s0=max(yt,z[5]),s1=min(y0+(i+j?0:8),z[5]+z[7]);if(s1<=s0||al<=.01)return;const ga=c.globalAlpha,go=c.globalCompositeOperation;c.globalAlpha=ga*al;if(mode)c.globalCompositeOperation=mode;c.drawImage(img,z[0],z[1]+(s0-z[5])/z[7]*z[3],z[2],(s1-s0)/z[7]*z[3],z[4],s0,z[6],s1-s0);c.globalAlpha=ga;c.globalCompositeOperation=go}
    cut(q,1);cut(g,or*gl,add);c.restore();const dx=x1-x0,dy=(y1-y0)*long;wx+=dx*cos(a)-dy*sin(a);wy+=dx*sin(a)+dy*cos(a);a+=bend/(n*m)*1.6}}}
 const spud=o=>{ear('el',o.bl,o.long,o.or);ear('er',o.br,o.long,o.or);spr('spud');spr('spud_o',o.or*gl,add);if(o.bu>0)spr('spud_b',o.bu*gl,add)
  for(const [k,x,y,a] of [['wl',322,362,o.wh],['wr',476,362,-o.wh]]){c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);spr(k);c.restore()}
  spr('bow');spr('bow_o',o.or*gl,add)
  const [ex,ey]=EYE,op=1-o.lid,wd=o.wide||0;c.save();c.beginPath();c.arc(ex,ey,37.5,0,TAU);c.clip();c.fillStyle='#050608';c.fillRect(ex-40,ey-40,80,80)
  if(op>.01){c.save();c.translate(ex+o.look[0]*9,ey+o.look[1]*9);c.scale(1.02-.05*abs(o.look[0]),1.02-.05*abs(o.look[1]));spr('iris',o.lamp);c.restore();c.fillStyle=rad(c,ex,ey,38,[.55,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.62)']);c.fillRect(ex-40,ey-40,80,80)}
  spr('glass',.85,add);const lu=lerp(41,1,max(o.lid,o.mad*.62))+wd*3,ld=lerp(41,1,max(o.lid,o.mad*.16))+wd*3;c.save();c.translate(ex,ey);c.rotate(o.mad*(1-o.lid)*.16);c.translate(-ex,-ey-lu);spr('lidu');c.restore();c.save();c.translate(0,ld);spr('lidd');c.restore();c.restore()
  if(!day&&op>.01&&o.lamp>.01){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=op*o.lamp;c.fillStyle=rad(c,ex+o.look[0]*6,ey+o.look[1]*6,96,[0,'rgba(255,150,30,.34)'],[.4,'rgba(255,120,20,.13)'],[1,'rgba(255,110,10,0)']);c.fillRect(ex-104,ey-104,208,208);c.restore()}}
 // the turned views, scaled about the middle of the body
 const view=(k,x,y,s,a=1,r=0)=>put(c,spr,k,{x:x-400,y:y-360,s,r,o:[400,360],a})
 // ---- a wall panel turned by `a` degrees about its upright axis
 const tile=(k,a)=>{const m=min(1,abs(a)/32),q=a<0?'l':'r',cx=mid(k),z=cos(a*RAD);if(z<.02)return;const st=(n,f,al)=>{if(al<=.01||f<=.004)return;c.save();c.translate(cx,0);c.scale(f,1);c.translate(-cx,0);spr(n,al);c.restore()};if(m<.03){spr(k);return}const h=S(m,.12,.88),e=z/cos(32*RAD);m<.5?(st(k,z,1),st(k+q,e,h)):(st(k+q,e,1),st(k,z,1-h))}
 // ---- when: the trick with the hole in the floor
 const e=first?-1:since(lw,.55,3.3),on=e>=0&&e<1.2,dn=on&&e<.35?424*pow(max(0,e-.13)/.135,2)*(1-S(L,0,.1)):0,fly=on?max(ramp(e,.175,.35),S(L,0,.08)*(e>.13?1:0)):1,sat=!on||e<.13||fly>=1
 const floorO=on?back(ramp(e,.07,.125),1.3)*(1-S(e,.27,.33))*(1-S(L,.02,.1)):0,land=on?e-.35:-1
 const drop=t<.278?0:1,tip=ramp(L,.05,.21),orange=back(ramp(t,.469,.529),1.2)*(1-S(L,.20,.27)),blue=back(ramp(t,.489,.549),1.2)*(on?1-S(e,.025,.075)*(1-S(e,.37,.44)):1)*(1-S(L,.29,.35))
 const lit=S(t,.419,.469)*(1-S(L,.16,.32))
 // ---- the hole in the wall, and what comes out of it
 inner(...OR,164,201,orange,1);if(orange>0){const g=c.globalAlpha;if(!day){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=g*orange;c.fillStyle=rad(c,OR[0],OR[1],290,[.45,'rgba(255,110,20,0)'],[.62,'rgba(255,110,20,.16)'],[1,'rgba(255,90,10,0)']);c.fillRect(100,20,600,600);c.restore()}}
 ring('rimo',...OR,166,203,orange)
 // ---- floor panel
 const pf=S(t,.180,.205)*(1-S(L,.25,.36)),py=(1-out(ramp(t,.180,.224)))*130+70*pow(ramp(L,.22,.36),2)+5*bump(t,.278,.316)+(land>0?5*bump(land,0,.05):0)
 if(pf>0){c.save();c.globalAlpha*=pf;c.translate(0,py);spr('arm');const on_=drop>=1&&sat?1-S(L,.05,.12):0,near=on_*(on&&e<.35?1-S(dn,0,40)+S(fly,.8,1)*(dn>0?1:0):1);spr('platn');spr('plat',near);if(day){c.fillStyle='rgba(96,120,156,.24)';c.beginPath();c.moveTo(260,464.5);c.lineTo(543,464.5);c.lineTo(563,502.5);c.lineTo(237,502.5);c.closePath();c.fill()};if(floorO>0){inner(400,FLOOR,121,14,floorO,0);half(400,FLOOR,122,15,0,()=>ring('rimb',400,FLOOR,122,15,floorO))}c.restore()}
 // ---- the hole in the ceiling, only while the logo arrives
 const top=back(ramp(t,.154,.170),1)*(1-S(t,.278,.308));if(top>0){inner(400,66,126,13,top,1);half(400,66,127,14,1,()=>ring('rimo',400,66,127,14,top))}
 // ---- the potato, big
 const blink=first?bump(t,.559,.589):bump(since(lw,.30,1.31),0,.055),idle=[.45*sway(1.15,.6)+.25*sway(2.9,2.0),.22*sway(1.7,1.2)]
 const lk=first?[.8*bump(t,.429,.514)-.75*bump(t,.499,.614),-.25*bump(t,.429,.534)]:on&&e<.6?[idle[0]*(1-S(e,0,.05)),lerp(idle[1],1.0,S(e,.02,.06))*(1-S(e,.36,.44))+idle[1]*S(e,.36,.44)]:idle
 const base={lid:max(blink,first?1-S(t,.399,.419):0,land>0?bump(land,-.02,.09):0),mad:on?S(land,.05,.10)*(1-S(land,.42,.52)):0,look:lk,lamp:first?S(t,.389,.424):1,wide:on?S(e,.03,.07)*(1-S(e,.30,.36)):S(L,.01,.05),bl:.13*sway(1.45,.3),br:-.15*sway(1.25,1.4),long:1,or:orange,bu:floorO*.8,wh:.05*sway(2.2,.5)}
 if(t>.164&&t<.278){                                              // it squeezes out of the ceiling, sticks, and drops
  const y=-424*(1-.5*out(ramp(t,.165,.192))-.5*pow(ramp(t,.242,.278),1.8)),wg=.045*sin(ramp(t,.190,.240)*TAU);c.save();c.beginPath();c.ellipse(400,66,130,14,0,PI,TAU);c.lineTo(620,66);c.lineTo(620,800);c.lineTo(180,800);c.lineTo(180,66);c.closePath();c.clip();c.translate(400,140);c.rotate(wg);c.translate(-400,-140+y);spud({...base,lid:1,lamp:0,long:1.05,bl:-.10,br:.12,wh:.35-abs(wg)*3});c.restore()}
 else if(drop>=1&&L<.22){
  const q=first?t-.278:land>0?land:-1,sq=q<0?0:hit(q,0,.040,first?78:62)*(first?.17:.13),kick=q<0?0:hit(q,0,.085,first?46:36)
  if(on&&fly<1&&fly>0){                                           // out of the wall, feet first
   const s=fly<.4?lerp(.34,.86,fly/.4):lerp(.86,1.1,S(fly,.4,.75)),clip=fly<.46;c.save();if(clip){c.beginPath();c.ellipse(OR[0],OR[1],163,200,0,0,TAU);c.clip()}
   const m=S(fly,.40,.55);if(m<1)view('top1',400,lerp(340,322,fly),s,1);if(m>0&&fly<.77)view('top2',400,lerp(322,345,S(fly,.4,.8)),s,m);c.restore()
   if(fly>=.70){const k=ramp(fly,.70,1),a=S(fly,.70,.77);c.save();c.globalAlpha*=a;c.translate(400,484-36*(1-k*k));c.scale(lerp(1.08,1,k),lerp(1.08,1,k));c.translate(-400,-484);spud({...base,lid:.2,wh:.3*(1-k),long:lerp(.54,.96,k),bl:-.12*(1-k),br:.14*(1-k)});c.restore()}}
  if(on&&dn>0&&dn<430){                                           // the rest of it still goes down through the floor
   c.save();c.beginPath();c.moveTo(180,0);c.lineTo(620,0);c.lineTo(620,FLOOR);c.lineTo(522,FLOOR);c.ellipse(400,FLOOR,122,15,0,0,PI);c.lineTo(180,FLOOR);c.closePath();c.clip();c.translate(0,dn);spud({...base,long:1+.10*S(e,.13,.2),bl:-.16*S(e,.13,.2),br:.18*S(e,.13,.2),wh:.4*S(e,.13,.2),bu:1});c.restore()}
  if(sat&&dn<=0){
   if(tip<=0||tip<.34){const k=S(tip,0,.34),g=S(L,.0,.05);c.save();c.globalAlpha*=1-S(tip,.22,.34);c.translate(400,484-6*k);c.rotate(.012*sway(1.6,.2));c.scale(1+sq*.9,(1-sq)*(1-.16*k));c.translate(-400,-484);spud({...base,bl:base.bl+.42*kick-.10*g+.3*k,br:base.br-.46*kick+.10*g-.3*k,wh:base.wh+.35*kick+.25*g});c.restore()}
   if(tip>.16&&tip<1){const s=lerp(1,.40,pow(ramp(tip,.25,1),1.3));c.save();if(tip>.45){c.beginPath();c.ellipse(OR[0],OR[1],163,200,0,0,TAU);c.clip()}const m=S(tip,.50,.66);if(m<1)view('top2',400,lerp(352,326,tip),s,S(tip,.16,.30));if(m>0)view('top1',400,lerp(352,326,tip),s,m*(1-S(tip,.9,1)));c.restore()}}
 }
 if(floorO>0)half(400,FLOOR,122,15,1,()=>ring('rimb',400,FLOOR+py,122,15,floorO))
 if(top>0)half(400,66,127,14,0,()=>ring('rimo',400,66,127,14,top))
 // a spark between the two teeth
 const zz=first?t-.544:since(lw,1.62,1.65);if(zz>=0&&zz<.13&&sat&&L<=0){const a=bump(zz,0,.13),n=floor(zz/.022);c.save();c.globalCompositeOperation=add;c.strokeStyle='rgba(150,215,255,'+(.9*a).toFixed(3)+')';c.lineCap=c.lineJoin='round';for(const [lwid,al] of [[5,.35],[1.8,1]]){c.globalAlpha=al;c.lineWidth=lwid;c.beginPath();for(let i=0;i<=6;i++){const x=390+i*3.6,y=470-9*sin(i/6*PI)+(i%6?(rnd(i+n*7,3)-.5)*8:0);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}c.globalAlpha=1;c.fillStyle=rad(c,401,464,46,[0,'rgba(120,200,255,'+(.42*a).toFixed(3)+')'],[1,'rgba(120,200,255,0)']);c.fillRect(350,414,100,100);c.restore()}
 // ---- the walls: S O R A
 const wv=first?-1:since(lw,.90,1.65)
 const start=k=>.278+.00034*far(k),fold=k=>k[0]==='O'?.35+.0006*far(k):.20+.00072*(345-min(345,far(k)))
 if(!day)LET.forEach(k=>spr('h'+k,lit*.40,'lighter'));else LET.forEach(k=>spr('h'+k,lit*.34))
 LET.forEach(k=>{const a=S(t,start('k'+k),start('k'+k)+.05)*(1-S(L,fold(k+'2')+.05,fold(k+'2')+.15));if(a<=0)return;spr('k'+k,a);spr('j'+k,a*lit*.85,add)})
 // what one sees in the O: the rabbit from behind
 if(blue>.01){inner(...OB,49,58,min(1,blue),0);c.save();c.beginPath();c.ellipse(OB[0],OB[1],48*min(1,blue),57*min(1,blue),0,0,TAU);c.clip()
  if(L<=0&&sat){const s=.31;c.save();c.translate(OB[0]-look_(lk[0]),OB[1]+14);c.scale(s,s);c.rotate(.02*sway(1.6,.2));c.translate(-400,-330);spr('rear',S(t,.504,.544));c.restore()}
  c.restore();c.save();if(!day){c.globalCompositeOperation='lighter';c.fillStyle=rad(c,OB[0],OB[1],105,[.38,'rgba(30,120,255,0)'],[.55,'rgba(30,120,255,'+(.22*blue).toFixed(3)+')'],[1,'rgba(20,90,255,0)']);c.fillRect(190,500,216,216)}c.restore();ring('rimb',OB[0],OB[1],49,58,blue)}
 TILE.forEach(([k,n],i)=>{const a=start(n),m=ramp(t,a,a+.075);if(m<=0)return;const f=ramp(L,fold(n),fold(n)+.13);if(f>=1)return;const d=far(n)*.00088,idl=6.5*sway(1.5+.5*rnd(i,3),rnd(i,5)*6.28),g=wv<0?0:bump(wv,d,d+.36)*(mid(n)<400?-29:29);tile(n,(first?(mid(n)<400?-90:90)*(1-back(m,1.5)):0)+(idl+g)*(1-S(f,0,.5))+(mid(n)<400?-90:90)*f*f)})
 // ---- the sign at the door
 const sg=S(t,.346,.396)*(1-S(L,.44,.56));if(sg>0){c.save();c.globalAlpha*=sg;c.translate(0,(1-out(ramp(t,.346,.416)))*26+18*S(L,.44,.56));spr('sign');const v=S(t,.439,.469)*(1-S(L,.33,.38)),x0=126,x1=674,y0=718.5,y1=750
  if(v>0){c.fillStyle=lin(c,0,y0,0,y1,[0,`rgba(255,255,255,${v})`],[.5,`rgba(238,246,255,${v})`],[1,`rgba(214,230,250,${v})`]);c.beginPath();c.roundRect(x0,y0,x1-x0,y1-y0,3);c.fill()
   if(!day){c.globalCompositeOperation='lighter';c.save();c.translate(400,734);c.scale(1,.16);c.fillStyle=rad(c,0,0,330,[.72,`rgba(170,205,255,${.20*v})`],[1,'rgba(170,205,255,0)']);c.fillRect(-340,-340,680,680);c.restore();c.globalCompositeOperation='source-over'}}
  spr('word',.35+.65*v);const act=[1,on&&e<.8?1:0,0,wv>=0&&wv<.7?1:0,first||!on?1:0,0];[[150,0],[194,1],[238,2],[562,3],[606,4],[650,5]].forEach(([x,i])=>chip(c,spr,'p'+i,x,734.3,1.04,0,lerp(.30,1,i===1?(on?S(e,.04,.1)*(1-S(e,.62,.75)):0):i===3?(wv<0?0:S(wv,.0,.06)*(1-S(wv,.55,.68))):act[i])*S(t,.454+.012*i,.474+.012*i)*(.3+.7*v)))
  c.restore()}
 // ---- out of the O, small, and onto the floor
 if(L>.17){const k=ramp(L,.17,.27),q=ramp(L,.27,.47),s0=.33;if(q<=0){const s=lerp(.08,s0*.92,k);c.save();c.beginPath();c.ellipse(OB[0],OB[1],47,56,0,0,TAU);k<.72&&c.clip();view('back2',OB[0],OB[1]-4*k,s);c.restore()}
  else{const b=L-.47,x=lerp(298,412,S(q,0,1)*.9+.1*q)-12*S(L,.47,.70),up=b>0?abs(hit(L,.47,.06,24))*18:0,y=lerp(603,636,q*q)-88*sin(PI*q*(1-.12*q))*(q<1?1:0)-up,r=-1.72*S(q,.15,1)+(b>0?.14*hit(L,.47,.07,26):0),m=S(q,.08,.30);if(m<1)view('back1',x,y,s0,1-S(q,.2,.32),r*.6);if(m>0){c.save();c.globalAlpha*=S(q,.08,.18);c.translate(x,y);c.rotate(r);c.scale(s0,s0);c.translate(-400,-362);const kk=b>0?hit(L,.47,.08,22):0;spud({lid:max(b>0?bump(b,0,.12):.3,S(L,.80,.88)),mad:.5*S(L,.60,.66),look:[.3*S(L,.55,.62),.4*S(L,.55,.62)],lamp:1-S(L,.82,.9),bl:.5*kk-.1,br:-.5*kk+.1,long:1,or:0,bu:0,wh:.4*kk});c.restore()}}}
}
const look_=x=>x*5
const f3=x=>x.toFixed(4)
export const shader=`
const float portalP=668.;
vec4 portalLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=texture(tex,uv);vec2 e=min(uv,1.-uv);return c*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));
}
// the old picture has fallen D units through two holes, one in the floor and one in the ceiling
vec4 portalOld(vec2 q,float D,float s,float F){
 float n=floor(D/portalP),r=D-n*portalP,x=(q.x-400.)/332.,arc=26.*sqrt(max(0.,1.-x*x)),low=smoothstep(1.,-1.,q.y-F-arc),high=smoothstep(-1.,1.,q.y-(66.-arc));
 vec2 a=(vec2(q.x,q.y-r)-400.)/s+400.,b=(vec2(q.x,q.y-r+portalP)-400.)/s+400.;vec2 ia=step(vec2(0.),a)*step(a,vec2(800.)),ib=step(vec2(0.),b)*step(b,vec2(800.));
 vec4 za=textureLod(prevMap,a/800.,0.)*ia.x*ia.y*step(n,2.5)*low*(n>.5?high:1.),zb=textureLod(prevMap,b/800.,0.)*ib.x*ib.y*step(n,1.5)*high*low*smoothstep(0.,60.,D);
 return za+zb*(1.-za.a);
}
vec4 portalRim(vec2 q,vec2 c,vec2 r,float o,vec3 a,vec3 b,float t){
 if(o<.01)return vec4(0.);r*=o;vec2 d=(q-c)/r;float e=max(length(d),.0001),s=(e-1.)/max(length(d/r)/e,.00001);vec2 g=d/e;
 float n=noise(g*4.6+vec2(t*30.,-t*22.)+s*.05),k=clamp(s>0.?1.-s/(6.+17.*n):1.+s/4.5,0.,1.);vec3 h=mix(a,b,smoothstep(.45,1.,k));h=mix(h,vec3(1.),smoothstep(.82,1.,k)*.75);
 float al=max(smoothstep(0.,.55,k),exp(-abs(s)/10.)*.32)*min(1.,o*1.5);return vec4(h*al,al);
}
vec4 portalCut(vec2 uv,float t,vec2 p,float k){
 vec4 b=portalLayer(liveMap,uv,t);if(t>${f3(overlap)})return b;
 vec2 q=uv*800.;float s=mix(1.,.92,smoothstep(.006,.040,t)),T=max(0.,t-.034),D=95000.*T*T,v=190000.*T*.0034,F=mix(840.,734.,smoothstep(.006,.032,t));
 vec4 z=(portalOld(q,D,s,F)+portalOld(q,max(0.,D-v*.125),s,F)+portalOld(q,max(0.,D-v*.25),s,F)+portalOld(q,max(0.,D-v*.375),s,F)+portalOld(q,max(0.,D-v*.5),s,F)+portalOld(q,max(0.,D-v*.625),s,F)+portalOld(q,max(0.,D-v*.75),s,F)+portalOld(q,max(0.,D-v*.875),s,F))*.125;
 float lo=smoothstep(.006,.032,t)*(1.-smoothstep(.186,.216,t)),hi=smoothstep(.010,.036,t)*(1.-smoothstep(.158,.174,t));vec2 cl=vec2(400.,734.),ch=vec2(400.,66.),rl=vec2(332.,26.),rh=vec2(mix(332.,127.,smoothstep(.150,.172,t)),mix(26.,14.,smoothstep(.150,.172,t)));
 vec4 L=portalRim(q,cl,rl,lo,vec3(.02,.26,1.),vec3(.14,.66,1.),t),H=portalRim(q,ch,rh,hi,vec3(1.,.25,.01),vec3(1.,.6,.1),t+3.);
 float il=smoothstep(1.02,.98,length((q-cl)/(rl*max(lo,.001))))*step(.01,lo),ih=smoothstep(1.02,.98,length((q-ch)/(rh*max(hi,.001))))*step(.01,hi);
 vec4 o=vec4(mix(vec3(.05,.10,.20),vec3(.26,.40,.62),light?1.:0.)*.9,.9)*il+vec4(mix(vec3(.09,.07,.08),vec3(.62,.50,.46),light?1.:0.)*.9,.9)*ih;
 float up=step(q.y,734.),dn=step(66.,q.y);vec4 back=L*up+H*dn,front=L*(1.-up)+H*(1.-dn);
 o=back+o*(1.-back.a);o=z+o*(1.-z.a);o=front+o*(1.-front.a);return b+o*(1.-b.a);
}`
