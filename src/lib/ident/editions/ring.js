// Elden Ring, second version: a rabbit knight in a winged helm of pale gold. The wings are the ears, one of them broken off in some old war; scarlet hair in the wind, a long blade in a hand of gold. The O is a ring that broke in three, the A is held by a golden needle, and STUDIO is the name of a great enemy above its bar of life.
// Modelled in Blender: paint/ring2_set.py, paint/ring2_pack.py; the relief of golden roots and the petals were painted by GPT (paint/gpt). Hair and cape are drawn in slices along moving curves.
import {clamp,lerp,ramp,S,out,back,since,rnd,rad,lin,fract,sprites,put} from '../kit.js'
import {table} from '../tables/ring.js'
export const maps={sheet:new URL('../../../assets/marks/ring.webp',import.meta.url).href}
export const notes={
 idea:'一位兔子骑士的侧脸：淡金色头盔两侧的羽翼就是兔耳朵，左边那只在旧战事里断了，断口用细线吊着一根羽毛；眼睛是扣子形的面甲，中间镂着 ✕，里面透出赐福的金光；红色长发一直往后飘。SORA 是锻出来的金字，里面盘着树根，O 是碎成三段的环，A 的横杠是一根金针。STUDIO 写成大敌的名字，下面压着一条血条。进场时地上长出一朵猩红的大花，把旧标志包进去，再猛地绽开，骑士从花里站起来；循环里刀尖停着一只红蝴蝶，刀柄一顿，金光从左往右流过四个字，掉下去的血又涨回来；离场时她腾空停住一瞬，然后化成三团刀光把字削碎，地上只剩一朵合上的花苞。',
 research:'这款游戏讲的是一枚破碎的环、一棵发光的大树，和一群不肯停下的人。最让玩家忘不掉的一场硬仗里，对手戴着金羽头盔、红发、一只金手，打中你就会回血，倒下后又从一朵猩红的花里重新站起。这里只取这些感觉：淡金、树根纹、羽翼、红发、猩红的花、远处的光树和血条；头盔、字形、图案都是自己设计的。',
 sources:['https://en.bandainamcoent.eu/elden-ring/elden-ring','https://store.steampowered.com/app/1245620/ELDEN_RING/']
}
export const overlap=.142
export const legibleAt=.440
export const rest=.620
const {sin,cos,PI,abs,min,max,exp,pow,floor,hypot}=Math,TAU=PI*2,RAD=PI/180
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
const KX=396,KY=606,KS=.94,NEAR=[358,260],FAR=[314,260],WRIST=[186,458],NECK=[322,402],RING=[294,605]
const MID={S:137,O0:262,O1:290,O2:345,R:470,A:632},OUT={O0:[-.66,-.75],O1:[-.21,.98],O2:[1,-.09]}
const MIDY={h1:140,h2:240,h3:340,h4:440,h1d:140,h2d:240,h3d:340,h4d:440,cape:300}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.1),left=now-(L>0?t-rest:0),lw=first?0:left-rest,sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const add=day?'source-over':'lighter',gl=day?.55:1
 // ---- the great moment of the loop: a blow (the bar falls), then the pommel strikes the ground and everything comes back
 const e=first?-1:since(lw,.30,2.75),on=e>=0&&e<1.5,blow=on?e-.02:-1,lift=on?(S(e,.20,.33)*(1-ramp(e,.35,.375)))*(1-S(L,0,.05)):0,strike=on?e-.375:-1
 const gust=(strike>0?S(strike,0,.05)*(1-S(strike,.18,.62)):0)*(1-S(L,0,.1))+(first?bump(t,.20,.52):0)+S(L,.02,.16)
 const hp=(first?out(ramp(t,.45,.56)):1-(on?.34*S(blow,0,.022)-.34*(S(strike,.02,.10)*.3+S(strike,.16,.24)*.3+S(strike,.30,.40)*.4):0))*(1-S(L,.10,.24))
 const trail=(first?hp:max(hp,on?1-.34*S(blow,.10,.24):1))*(1-S(L,.20,.34))
 // ---- a lock drawn in slices along a curve that carries waves from root to tip
 const lock=(k,rx,ry,a0,a1,sc,amp,ph,sp,long,a=1)=>{const q=table[k],big=k==='cape',n=big?34:20,ov=big?5.5:1.8,cy=MIDY[k],ds=q[6]/n*sc*long;let x=rx,y=ry;const ga=c.globalAlpha;c.globalAlpha=ga*a;for(let i=0;i<n;i++){const v=(i+.5)/n,th=lerp(a0,a1,pow(v,.7))+amp*pow(v,.8)*(sin(5.0*v-now*sp+ph)+.35*sin(9.3*v-now*sp*1.6+ph*2));c.save();c.translate(x,y);c.rotate(th);c.drawImage(img,q[0]+q[2]*i/n,q[1],min(q[2]/n+ov,q[2]*(1-i/n)),q[3],-.2,(q[5]-cy)*sc,min(ds+ov*q[6]/q[2]*sc,ds*(n-i)),q[7]*sc);c.restore();x+=cos(th)*ds;y+=sin(th)*ds}c.globalAlpha=ga}
 const wing=(ks,p,f,far)=>{for(let i=ks.length-1;i>=0;i--){const fo=first?back(ramp(t,.215+.012*i,.300+.012*i),1.3):1,o=(far?-1:1)*((1-fo)*(34-i*5)+(1.1*sway(1.55,.55*i+(far?1.7:0)))*(.35+.13*i)+gust*(i*1.7-2.2)+S(L,.04,.2)*(i*2.4-3))*RAD;c.save();c.translate(p[0],p[1]);c.rotate(o);const s=lerp(.55,1,min(1,fo));c.scale(s,s);c.translate(-p[0],-p[1]);spr(ks[i]);c.restore()}const g=(far?-1:1)*(first?(1-back(ramp(t,.215,.300),1.3))*30:.8*sway(1.55,.2)+gust*-1.2)*RAD;c.save();c.translate(p[0],p[1]);c.rotate(g);c.translate(-p[0],-p[1]);spr(f);c.restore()}
 const fly=(x,y,s,r,fl,a=1)=>{if(a<=.01)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(r);c.scale(s,s);c.translate(-400,-400);spr('bb');for(const m of [1,-1]){c.save();c.translate(400,0);c.scale(m*fl,1);c.translate(-400,0);spr('bw');c.restore()}c.restore()}
 const curl=(k,cx,cy,R0,R1,a0,a1,wd,a,ec,tl)=>{const q=table[k],n=24,d=a1>a0?1:-1;c.save();c.translate(cx,cy);c.rotate(tl);c.scale(1,ec);c.globalAlpha*=a;for(let i=0;i<n;i++){const v=(i+.5)/n,th=lerp(a0,a1,v),ra=lerp(R0,R1,pow(v,.6)),le=hypot(abs(a1-a0)*ra,(R1-R0)*.6)/n;c.save();c.translate(cos(th)*ra,sin(th)*ra);c.rotate(th+d*(PI/2-.32*(1-v)));c.drawImage(img,q[0]+q[2]*i/n,q[1],min(q[2]/n+1.8,q[2]*(1-i/n)),q[3],-le/2-.8,-q[7]*wd/2,le+1.6,q[7]*wd);c.restore()}c.restore()}
 const petal=(k,x,y,an,s,wd,a=1)=>{if(a<=.01||s<=.01)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(an*RAD);c.scale(s*wd,s);c.translate(-400,-600);spr(k);c.restore()}
 // ---- the tree of light, far away
 const tr=S(t,.36,.60)*(1-S(L,.30,.62));if(tr>0){c.save();c.globalCompositeOperation=add;c.globalAlpha=tr*(day?.62:.84+.07*sway(1.9,.4));c.translate(424,58);c.scale(.86,.86);spr('tree');c.restore()}
 // leaves of light that the wind carries off
 const lv=S(t,.46,.62)*(1-S(L,.10,.42));if(lv>0)for(let i=0;i<15;i++){const r=k=>rnd(i,k),v=fract(now*(.15+.07*r(1))+r(2)),x=470+230*r(3)+v*(110+90*r(4))+14*sin(now*2.2+i*1.7)-90*(1-v),y=100+190*r(5)+v*(250+120*r(6)),a=min(1,v*7)*(1-S(v,.72,1))*S(x,790,730);if(a<=.01)continue;c.save();c.globalCompositeOperation=add;c.globalAlpha=lv*a*(day?.85:.95);c.translate(x,y);c.rotate(now*(1.1+r(7))+i*2);c.scale(.55*(.35+.65*abs(sin(now*(1.5+r(8))+i))),.62);spr('leaf');c.restore()}
 // ---- the flower: petals behind the knight
 const bud=.80*out(ramp(t,.012,.115)),swell=bud+.07*S(t,.115,.165)+.02*bump(t,.112,.140)
 const openB=back(ramp(t,.168,.268),.9),openF=ramp(t,.168,.300),fx=lerp(400,392,S(t,.16,.26)),fy=714
 if(t<.52){const P=[['p3',-1.0],['p2',.62],['p1',-.42],['p3',.95],['p1',.06]];P.forEach(([k,q],i)=>{const cl=out(ramp(t,.012+.006*i,.100+.004*i)),shut=lerp(q*112,q*13,cl),an=lerp(shut,q*84,openB),s=lerp(swell*.98,1.07,openB)*(first?1:0),go=S(t,.330+.022*i,.500+.012*i),x=fx+go*(150+60*i)*(1+go),y=fy-40*openB+go*(30-46*i);petal(k,x,y,an+go*(60+20*i),s*(1-.35*go),(i===1||i===3?-1:1)*lerp(.62,1,cl)*(1-.45*bump(go,0,1.6)),(1-S(go,.22,.72))*S(t,.010,.030))})}
 // ---- the knight
 const rise=back(ramp(t,.172,.262),1.15),up=out(ramp(L,.06,.22)),dash=ramp(L,.30,.37)
 const flash=first?S(t,.178,.205)*(1-S(t,.28,.44)):0
 if(t>.172&&dash<1){
  const gy=(1-rise)*190-42*up+9*S(L,0,.055)*(1-S(L,.055,.12))+(blow>0?4*hit(blow,0,.06,34):0),gx=(blow>0?5*hit(blow,0,.07,30):0)-46*dash,gs=lerp(.62,1,min(1,rise))*(1-.55*dash)
  c.save();c.translate(KX,KY);c.scale(KS,KS);c.translate(-KX,-KY);c.globalAlpha*=S(t,.172,.192)*(1-S(dash,.35,1));c.translate(360+gx,600+gy);c.scale(gs*(1+.5*dash),gs*(1-.25*dash));c.rotate((-.05*up+.008*sway(1.3,.4))*1);c.translate(-360,-600)
  const hr=.012*sway(1.7,.9)+(blow>0?-.05*hit(blow,0,.07,28):0)-.05*lift+.06*(strike>0?hit(strike,0,.07,30):0)-.07*up,long=first?lerp(.30,1,back(ramp(t,.195,.330),1.2)):1,lf=first?-(1-S(t,.24,.44))*.75:0,ga=-.30*gust+lf-.35*up,am=.20+.16*gust,head=f=>{c.save();c.translate(NECK[0],NECK[1]);c.rotate(hr);c.translate(-NECK[0],-NECK[1]);f();c.restore()}
  head(()=>{wing(['f0','f1','f2','f3','f4'],FAR,'fc',1)
   // a feather that hangs on by a thread
   const sw=.30+.22*sway(2.6,.4)+.5*gust-.4*(blow>0?hit(blow,0,.10,26):0),fo=first?S(t,.33,.40):1;if(fo>0){c.save();c.globalAlpha*=fo;c.translate(281,140);c.strokeStyle=day?'#7a2014':'#c23a26';c.lineWidth=1.5;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-3,9,-sin(sw*.6)*16,cos(sw*.6)*16);c.stroke();c.translate(-sin(sw*.6)*15,cos(sw*.6)*15);c.rotate(-sw);c.scale(.86,.86);c.translate(-400,-400);spr('dang');c.restore()}
   lock('h1d',388,300,.02+ga,.30+ga*.4,.98,am,.4,3.4,long);lock('h4d',392,342,.42+ga*.8,.10+ga*.3,.95,am,2.1,3.1,long);lock('h2d',392,268,-.34+ga,.16+ga*.4,.92,am,3.3,3.6,long)})
  lock('cape',430,446,.30+ga*.5,.02+ga*.3,.98,.11+.12*gust,1.2,2.9,first?lerp(.3,1,S(t,.20,.32)):1)
  const ay=-30*lift;spr('body');c.save();c.translate(284,580+ay);c.rotate(.05*lift+.006*sway(1.5,.1));c.translate(-284,-580);spr('arm');c.restore()
  head(()=>{lock('h4',384,282,-.36+ga,.24+ga*.5,.98,am*1.05,1.0,3.7,long);lock('h3',386,300,-.02+ga,-.10+ga*.4,1.05,am,4.4,3.3,long);lock('h1',378,322,.10+ga,.12+ga*.5,1.0,am*.9,0,3.2,long);lock('h2',386,350,.52+ga*.8,.02+ga*.5,.98,am,2.6,3.5,long);lock('h3',376,378,1.05+ga*.7,.34+ga*.5,.92,am*1.1,5.2,3.0,long);lock('h2',366,388,1.42+ga*.5,.62+ga*.5,.62,am*1.1,.9,2.8,long)
   spr('helm');const bl=first?S(t,.335,.375)*(1-bump(t,.50,.53)):1-bump(since(lw,.9,1.75),0,.05),ey=bl*(.62+.16*sway(2.3,.3)+.5*(strike>0?exp(-strike/.10):0)+.6*S(L,.10,.24));spr('eye',min(1,ey)*(day?.9:1),day?'source-over':'lighter')
   if(!day){c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,307,322,58,[0,`rgba(255,170,50,${.30*min(1,ey)})`],[1,'rgba(255,150,30,0)']);c.fillRect(245,262,124,120);c.restore()}
   wing(['n0','n1','n2','n3','n4','n5'],NEAR,'nc',0)})
  // hand and blade
  const sa=(first?(1-back(ramp(t,.235,.335),1.2))*-15:0)*RAD+.010*sway(1.5,.1)+.05*lift+(blow>0?.05*hit(blow,0,.07,30):0)+.52*S(L,.07,.22),sy=-30*lift;c.save();c.translate(WRIST[0],WRIST[1]+sy);c.rotate(sa);c.translate(-WRIST[0],-WRIST[1]);spr('sword');spr('hand')
  const gi=first?ramp(t,.36,.46):on?ramp(e,.24,.40):L>0?ramp(L,.16,.30):0;if(gi>0&&gi<1){const y=lerp(400,60,gi),x=lerp(153,149,gi);c.save();c.beginPath();c.moveTo(158,406);c.lineTo(145,406);c.lineTo(141,80);c.lineTo(153,52);c.lineTo(156,120);c.closePath();c.clip();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,x,y,52,[0,'rgba(255,240,205,.95)'],[.35,'rgba(255,214,140,.45)'],[1,'rgba(255,200,110,0)']);c.fillRect(100,y-56,110,112);c.restore();if(!day&&gi>.86){const k=bump(gi,.86,1);c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,149,58,46*k+1,[0,'rgba(255,236,190,.9)'],[.25,'rgba(255,214,140,.35)'],[1,'rgba(255,200,110,0)']);c.fillRect(98,8,102,102);c.restore()}}
  c.restore()
  if(flash>0){c.save();c.beginPath();c.rect(192,lerp(300,212,S(t,.22,.30)),330,400);c.clip();spr('red',flash*gl*.95,add);c.restore()}const gd=(strike>0?exp(-strike/.09)*S(strike,0,.012):0)*(1-S(L,0,.06));if(gd>.01)spr('gld',gd*.55*gl,add)
  c.restore()}
 // petals in front of it
 if(t<.42)[['p2',.30],['p1',-.36],['p3',.78],['p2',-.80],['p1',.02]].forEach(([k,q],i)=>{const cl=out(ramp(t,.014+.006*i,.104+.003*i)),shut=lerp(q*150+(i===4?60:0),q*15,cl),o=S(openF,.0+.03*i,.62+.05*i),an=lerp(shut,(q>=0?1:-1)*(70+26*abs(q)),o),s=lerp(swell*(.90-.03*i),.94,o)*(1-.30*S(t,.24,.38)),dn=ramp(t,.235,.375);petal(k,fx+(q>=0?1:-1)*o*20,fy+4+o*4+18*dn*dn,an,s,(i%2?-1:1)*lerp(.60,1,cl)*(1-.30*bump(o,0,1.4)),(1-S(dn,.35,1))*S(t,.012,.032))})
 // the light inside the bud
 if(t<.36&&!day){const a=S(t,.085,.165)*(1-S(t,.20,.36));c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,fx,lerp(640,470,S(t,.165,.25)),lerp(150,330,S(t,.165,.25)),[0,`rgba(255,150,70,${.40*a})`],[.4,`rgba(255,70,30,${.17*a})`],[1,'rgba(255,40,20,0)']);c.fillRect(0,100,800,700);c.restore()}
 // butterflies thrown out by the bloom
 if(first&&t>.176)for(let i=0;i<11;i++){const r=k=>rnd(i,k+20),v=ramp(t,.178+.05*r(1),.44+.12*r(2));if(v<=0||v>=1)continue;const an=(-168+156*(i+.5)/11)*RAD,R=(120+300*r(3))*out(v);fly(372+cos(an)*R*.92+v*v*36,540+sin(an)*R*1.05+16*sin(t*60+i),.62+.5*r(4),an+PI/2+.4*sin(t*50+i),.25+.75*abs(sin(t*78*(.8+.4*r(5))+i)),S(v,0,.12)*(1-S(v,.7,1)))}
 // ---- the letters
 const sl=(k,i,n)=>k==='S'?.335+.012*i:k==='R'?.475+.011*i:.535+.011*i
 const wave=k=>strike<0?0:(x=>x<=0?0:exp(-x/.16)*S(x,0,.03))(strike-(MID[k]-170)*.00042)
 const from=k=>.285+.00026*abs(MID[k]-390)
 c.save();for(const k of ['S','O0','O1','O2','R','A']){const a0=from(k),li=S(t,a0,a0+.035),me=S(t,a0+.025,a0+.085),O=OUT[k],W=wave(k);if(li<=0)continue;const v0=(day?.16:.15)+.07*sway(2.0,MID[k]*.02),v=(first?lerp(1,v0,S(t,a0+.05,a0+.17)):v0)+.75*W+.6*bump(L,.05,.34),ap=out(ramp(t,a0,a0+.10))
  if(O){const cut=k==='O0'?.385:k==='O2'?.405:.425,q=ramp(L,cut,cut+.15);if(q>=1)continue;const d=(first?(1-back(ramp(t,a0,a0+.13),1.1))*46:0)+1.2+1.1*sway(1.6,O[0])+(W>0?9*W*(1-W*.3):0)+5*S(L,.05,.2),r=(first?(1-ap)*O[0]*.5:0)+.012*sway(1.2,O[1]*2)+.05*W*O[0]+q*q*O[0]*2.2;c.save();c.globalAlpha*=1-S(q,.45,1);c.translate(RING[0]+O[0]*(d+90*q),RING[1]+O[1]*(d+70*q));c.rotate(r);const s=1-.55*q;c.scale(s,s);c.translate(-RING[0],-RING[1]);spr(k,me);spr('v'+k,li*min(1,v)*gl,add);c.restore();continue}
  const n=7,any=L>sl(k,0);if(!any){c.save();const s=lerp(1.07,1,ap);c.translate(MID[k],640+(1-ap)*14);c.scale(s,s);c.translate(-MID[k],-640);spr(k,me);spr('v'+k,li*min(1,v)*gl,add);c.restore();continue}
  const [,,,,bx,by,bw,bh]=table[k],an=(k==='R'?-.52:.60),R=hypot(bw,bh)/2+6,X=bx+bw/2,Y=by+bh/2;for(let i=0;i<n;i++){const q=ramp(L,sl(k,i),sl(k,i)+.15);if(q>=1)continue;const y0=-R+2*R*i/n,dir=i%2?1:-1;c.save();c.globalAlpha*=1-S(q,.4,1);c.translate(X+dir*cos(an)*120*out(q)+(i-3)*12*q,Y+dir*sin(an)*120*out(q)+50*q*q);c.rotate(an+dir*q*1.5);const s=1-.6*q;c.scale(s,s*(1-.5*q));c.beginPath();c.rect(-R,y0,2*R,2*R/n+.4);c.clip();c.rotate(-an);c.translate(-X,-Y);spr(k);spr('v'+k,min(1,v+q)*gl,add);c.restore()}}c.restore()
 // ---- the name of a great enemy, and its life
 const ba=S(t,.395,.420)*(1-S(L,.60,.68));if(ba>0){const o=out(ramp(t,.395,.470)),cu=ramp(L,.58,.68);c.save();c.globalAlpha*=ba;c.translate(400,746+20*cu*cu);c.rotate(.05*cu);c.scale(max(.02,o),1);c.translate(-400,-746);spr('bar');const x0=121,x1=679,h=(f,A,B,C)=>{if(f<=.002)return;c.fillStyle=lin(c,0,741.8,0,750.2,[0,A],[.45,B],[1,C]);c.fillRect(x0,742.2,(x1-x0)*f,7.6)};h(trail,'#ffe39a','#e0a83c','#7c5310');h(hp,'#ff6a50','#c4201c','#5e0808');if(hp>.01&&hp<.995&&!day){c.globalCompositeOperation='lighter';c.fillStyle=rad(c,x0+(x1-x0)*hp,746,16,[0,'rgba(255,150,90,.7)'],[1,'rgba(255,90,40,0)']);c.fillRect(x0+(x1-x0)*hp-16,730,32,32)}c.restore();const wo=S(t,.425,.485)*(1-S(L,.52,.62));c.save();c.globalAlpha*=wo;c.translate(400,0);c.scale(lerp(1.22,1,out(ramp(t,.425,.55))),1);c.translate(-400,0);spr(day?'wordd':'word');c.restore()}
 // ---- the butterfly that keeps the blade company
 const bt=first?S(t,.40,.52):1,away=on?S(strike,0,.10)*(1-S(strike,.72,.95)):0,tip=[KX+(151-KX)*KS,KY+(56-30*lift-KY)*KS];if(bt>0&&L<.5){const k=max(1-bt,away),an=now*3.1,x=tip[0]+k*(120+70*sin(an)),y=tip[1]+4+k*(40+50*cos(an*1.3)),fl=k>.03?.25+.75*abs(sin(now*26)):.30+.62*pow(.5+.5*sin(now*3.4),2);fly(x+S(L,.05,.4)*260,y+S(L,.05,.4)*60,.60,lerp(-.35,.5*sin(an*2),k),L>.05?.25+.75*abs(sin(now*28)):fl,S(t,.40,.44)*(1-S(L,.3,.48)))}
 for(let i=0;i<3;i++){const a=S(t,.50,.62)*(1-S(L,.12,.4));if(a<=0)break;const p=i*2.1,x=[610,700,560][i]+44*sin(now*.9+p)+16*sin(now*2.3+p),y=[150,330,420][i]+30*cos(now*1.1+p*1.4);fly(x+S(L,.1,.4)*80,y,[.40,.46,.34][i],.5*sin(now*1.3+p)+.3,.25+.75*abs(sin(now*(17+3*i)+p)),a*.92)}
 // ---- three whirls of the blade
 if(L>.29&&L<.86){const whirl=(a,b,x0,y0,x1,y1,R,seed,n)=>{for(let i=0;i<n;i++){const r=k=>rnd(i,k+seed),s=lerp(a,b,i/n),v=ramp(L,s,s+.085+.03*r(1));if(v<=0||v>=1)continue;const q=(s-a)/(b-a),cx=lerp(x0,x1,q)+(r(2)-.5)*50,cy=lerp(y0,y1,q)+(r(3)-.5)*60,ra=R*(.55+.6*r(4)),tl=(r(5)-.5)*2.6+(i%2?.9:-.5),ec=.24+.44*r(6),st=r(7)*TAU,sp=(1.5+1.1*r(8))*(i%2?1:-1),h=st+sp*1.9*out(v),tail=sp*(.75*(1-v)+.15),al=sin(PI*pow(v,.6)),th=.17*(1-.6*v);c.save();c.translate(cx,cy);c.rotate(tl);c.scale(1,ec);c.globalCompositeOperation=add;c.globalAlpha=al*(day?.9:.95);c.beginPath();for(let j=0;j<=16;j++){const g=j/16,an=h-tail*g;c[j?'lineTo':'moveTo'](cos(an)*ra,sin(an)*ra)}for(let j=16;j>=0;j--){const g=j/16,an=h-tail*g,z=ra*(1-th*sin(PI*pow(g,.55)));c.lineTo(cos(an)*z,sin(an)*z)}c.closePath();c.fillStyle=lin(c,cos(h)*ra,sin(h)*ra,cos(h-tail)*ra,sin(h-tail)*ra,[0,day?'#b98a34':'#fff6de'],[.45,day?'#d9ab54':'#ffd98c'],[1,day?'rgba(190,140,60,0)':'rgba(255,190,90,0)']);c.fill();c.restore()}
   // she herself is too fast to see: the blade as a fan of light, and her hair
   const v=ramp(L,a,b+.035);if(v<=0||v>=1)return;const X=lerp(x0,x1,v),Y=lerp(y0,y1,v),al=S(v,0,.16)*(1-S(v,.72,1)),spin=v*TAU*1.3+seed
   for(let i=0;i<3;i++){const g=spin*.72+i*2.1;curl(['h3','h2','h1'][i],X,Y,R*.10,R*(.80+.12*i),g,g-2.5,.55+.1*i,al*(.98-.12*i),.60,-.25+.3*i)}
   c.save();c.translate(X,Y);c.rotate(-.18);c.scale(.52,.36);c.globalAlpha=al;for(let i=0;i<5;i++){const g=spin-PI/2,b_=day?'92,108,138':'205,216,240';c.beginPath();c.moveTo(0,0);c.arc(0,0,414,g-.16-.20*i,g-.02,false);c.closePath();c.fillStyle=rad(c,0,0,414,[0,`rgba(${b_},.02)`],[.3,`rgba(${b_},.13)`],[1,`rgba(${b_},.22)`]);c.fill()}c.rotate(spin);c.translate(-150,-470);spr('sword');c.restore()}
  whirl(.29,.44,205,560,330,612,175,40,15);whirl(.43,.58,470,575,650,610,175,60,15);whirl(.56,.70,560,560,400,612,140,80,11)}
 // ---- what stays: the flower, closed again
 if(L>.58){const cl=out(ramp(L,.60,.80)),g=S(L,.58,.66),s=.38*back(ramp(L,.58,.76),1.4);[['p3',-1],['p2',.8],['p1',.1]].forEach(([k,q],i)=>petal(k,400,676,lerp(q*105,q*17,cl),s*.98,(i===1?-1:1)*lerp(1,.62,cl),g));[['p2',.42],['p1',-.45],['p3',.04]].forEach(([k,q],i)=>petal(k,400,678,lerp(q*170,q*20,cl),s*(.92-.05*i),(i===1?-1:1)*lerp(1,.66,cl),g))
  for(let i=0;i<5;i++){const v=ramp(L,.60+.02*i,.92);if(v<=0||v>=1)continue;petal('p1',400+(i-2)*46+30*sin(v*4+i),610-70*(1-v)*(1-v)*(1+i%2)+70*v,(i*70+v*160),.085,cos(v*5+i),sin(PI*pow(v,.7)))}
  if(!day){const a=.34*S(L,.60,.70)*(1-.55*S(L,.74,.90));c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,400,622,120,[0,`rgba(255,110,50,${a})`],[1,'rgba(255,50,20,0)']);c.fillRect(280,500,240,240);c.restore()}}
}
const f3=x=>x.toFixed(4)
export const shader=`
vec4 ringLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=texture(tex,uv);vec2 e=min(uv,1.-uv);return c*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.34,.44,t));
}
vec4 ringCut(vec2 uv,float t,vec2 p,float k){
 vec4 b=ringLayer(liveMap,uv,t);if(t>${f3(overlap)})return b;
 // the flower closes over the old picture and draws it in
 vec2 q=uv*800.,m=vec2(400.,640.);float n=smoothstep(.030,.124,t),s=mix(1.,.50,n*n);vec2 a=(q-m)/s+m,i=step(vec2(0.),a)*step(a,vec2(800.));
 vec4 z=textureLod(prevMap,a/800.,0.)*i.x*i.y*(1.-smoothstep(.098,.128,t));z.rgb=mix(z.rgb,dot(z.rgb,vec3(.3,.6,.1))*vec3(1.,.30,.22),.7*n);
 return b+z*(1.-b.a);
}`
