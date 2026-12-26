// Ghost of Yotei, second version. The snow on the mountain is a lop-eared rabbit; everything is brush, ink, gold leaf and wind.
// The pictures are painted by paint/ghost_*.py (rain carves the rock, a brush of many hairs lays the snow); here the wind goes through them.
import {TAU,lerp,clamp,rnd,rgba,rad,fill,at,S,ramp,out,back,fract,since,disc,poly,sprites} from '../kit.js'
import {table} from '../tables/ghost.js'
export const maps={sheet:new URL('../../../assets/marks/ghost.webp',import.meta.url).href}
export const notes={
 idea:'羊蹄山的雪顶就是兔子。旧标志被雪盖住、散成雪花；月亮是一张一张贴上去的金箔，黑色的山从雾里升起，雪从山顶往下积成头和长耳，蝴蝶结和名字都是一笔一笔刷出来的，最后一刀划过，名字裂开。停住后风一直在吹：飘带、银杏叶、耳朵上的雪粉；山偶尔眨眼，狼会仰头。离场时大风把雪和金箔刮走，只剩那座黑色的山。',
 research:'羊蹄山、积雪、银杏、狼和指路的风都是游戏里的东西；画法是水墨、金箔和干笔，不用原作的标题字。',
 sources:['https://www.playstation.com/games/ghost-of-yotei/']
}
export const overlap=.34
export const legibleAt=.57
export const rest=.76
const {min,max,sin,cos,PI,hypot,floor,abs}=Math
// a second canvas, kept: what the brush has already covered
let veil
const through=(c,where,what)=>{const n=c.canvas.width;if(!veil||veil.width!==n)veil=new OffscreenCanvas(n,n);const x=veil.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.setTransform(c.getTransform());x.lineCap='butt';x.lineJoin='round';where(x);x.globalCompositeOperation='source-in';what(x);c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(veil,0,0);c.restore()}
// ---- lines that can be followed
const way=P=>{const l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return {P,l,L:l[l.length-1]}}
const curve=(P,n=10)=>{const o=[];for(let i=0;i<P.length-1;i++){const [a,b,c,d]=[P[max(0,i-1)],P[i],P[i+1],P[min(P.length-1,i+2)]];for(let j=0;j<n;j++){const t=j/n;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}o.push(P[P.length-1]);return way(o)}
const trail=(c,{P,l,L},s)=>{s=clamp(s)*L;if(s<=0)return;c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++){if(l[i]<=s){c.lineTo(P[i][0],P[i][1]);continue}const k=(s-l[i-1])/(l[i]-l[i-1]||1);c.lineTo(lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k));break}}
const stage=P=>P.map(([x,y])=>[400+(x-400)*.95,509+(y-566)*.95])
const BOW=[[[[404,336],[374,312],[328,293],[288,306],[290,334],[330,350],[374,345],[404,336]],0,.24],[[[394,337],[432,310],[480,288],[518,300],[515,330],[474,351],[428,347],[396,337]],.2,.46],[[[392,342],[374,376],[352,410],[336,470]],.44,.56]].map(([P,a,b])=>[curve(stage(P)),a,b])
const TAIL=curve(stage([[404,338],[446,378],[508,392],[574,366],[632,344],[690,342],[760,312]]))
// the letters as the brush writes them: strokes with the part of the time each takes
const LETTERS=[[124,594,[[92,7,0,7,0,.24],[7,1,7,51,.24,.36],[1,45,88,45,.36,.6],[81,39,81,89,.6,.72],[90,83,-14,83,.72,1]]],[332,639,null],[448,594,[[7,0,7,100,0,.25],[1,7,90,7,.25,.46],[80,2,80,54,.46,.58],[88,51,2,51,.58,.79],[40,50,92,100,.79,1]]],[586,594,[[7,98,7,12,0,.23],[0,22,24,-2,.23,.27],[12,7,92,7,.27,.45],[83,1,83,100,.45,.73],[0,55,88,55,.73,1]]]]
// ---- the moon is squares of gold leaf, laid from the lower left to the upper right
const MOON=[560,200,150],CELL=47,LC=cos(.09),LS=sin(.09)
const LEAF=(()=>{const o=[];for(let i=6;i<17;i++)for(let j=-5;j<9;j++){const q=(a,b)=>[CELL*(a*LC-b*LS),CELL*(a*LS+b*LC)],[x,y]=q(i+.5,j+.5);if(hypot(x-MOON[0],y-MOON[1])<MOON[2]+34&&y<360)o.push({x,y,p:poly(q(i-.03,j-.03),q(i+1.03,j-.03),q(i+1.03,j+1.03),q(i-.03,j+1.03)),k:clamp((x-MOON[0]-(y-MOON[1])*.8)/420+.5)*.75+.25*rnd(i,j)})}return o.sort((a,b)=>a.k-b.k)})()
// ---- leaves on the wind: height, sway, speed, phase, size, turning, near
const LEAVES=[[58,20,.42,.05,20,1.5,0],[92,26,.50,.42,34,1.1,0],[276,24,.46,.72,24,1.7,0],[352,34,.53,.20,30,1.3,0],[438,22,.43,.88,22,1.9,0],[74,30,.57,.62,40,1.0,0],[318,36,.49,.33,27,1.4,0],[506,18,.47,.52,20,1.6,0],[262,40,.72,.10,62,.8,1],[474,46,.78,.62,70,.7,1]]
const cutAt=x=>678-(x-80)*.10625

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const day=T.light,D=day?'D':'',spr=sprites(c,img,table),L=ramp(t,rest,1),gust=S(L,0,.35),live=now-rest,first=t<rest
 // ---- gold leaf, square by square; at the end the wind takes it off again
 {const k=ramp(t,.05,.42),whole=k>=1&&L<=0,a=day?1:.94;if(whole)spr('moon',a);else for(const q of LEAF){const e=out(ramp(k,q.k*.78,q.k*.78+.22)),f=ramp(L,.10+.52*(1-q.k)*.9,.10+.52*(1-q.k)*.9+.34),g=1-e;if(e<=0||f>=1)continue
   c.save();c.translate(q.x+34*g+250*f*f,q.y-46*g-70*f*f+18*sin(f*9+q.k*20)*f);c.rotate(.9*g-1.6*f*(q.k>.5?1:-1));c.scale(lerp(1,cos(f*7+q.k*4),S(f,0,.3))*lerp(.5,1,e),lerp(.7,1,e)*(1-.4*f));c.translate(-q.x,-q.y);c.clip(q.p);spr('moon',a*S(e,0,.5)*(1-S(f,.55,1))*(1-S(q.x+34*g+250*f*f,690,742))*S(q.y-46*g-70*f*f,44,92));c.restore()}}
 // ---- the mountain comes out of the mist, black; then the snow lies down on it from the top
 const up=out(ramp(t,.06,.34)),low=190*(1-up);c.save();c.translate(0,low)
 const cover=ramp(t,.22,.53),bare=S(L,.02,.80),clear=1-S(t,.02,.12)
 if(t>.05){c.globalAlpha=1-clear;if(cover<1||L>0)spr('rock');c.globalAlpha=1
  // it is brushed on in strokes that run down from the top; at the end the wind wipes it off, row by row
  if(cover>=1&&L<=0){spr('snow');spr('loopsS',S(t,.50,.62));spr('tailS',S(t,.55,.66))}
  else if(cover>0&&bare<1)through(c,x=>{x.strokeStyle='#000';x.lineCap='round';
    if(L<=0){for(const w of [26,9]){x.lineWidth=w;x.beginPath();for(let i=0;i<78;i++){const e=(i+.5)/78*2-1,A=e*1.12,h=rnd(i,41),l=(620*cover**1.35*(.80+.34*h)+70*cover)*(1+.12*e*e)+(w<20?34*rnd(i,43)*S(cover,0,.2):0);x.moveTo(400+30*sin(A),58);x.quadraticCurveTo(400+30*sin(A)+l*.5*sin(A)*.92,58+l*.5*cos(A),400+30*sin(A)+l*sin(A),58+l*cos(A)*1.02)}x.stroke()}}
    else{const X=lerp(10,800,bare);for(const w of [13,5]){x.lineWidth=w;x.beginPath();for(let i=0;i<62;i++){const y=60+i*9,q=X+24*sin(y*.031+2)+34*(rnd(i,44)-.5)+(y>380?-.2*(y-380):0)-(w<9?30*rnd(i,45):0);if(q<830){x.moveTo(q,y+(w<9?4:0));x.lineTo(840,y-6)}}x.stroke()}}
   },x=>{const p=sprites(x,img,table);p('snow');x.globalCompositeOperation='source-atop';if(L<=0)p('loopsS',S(t,.50,.62));else{p('loopsS',1-S(L,.16,.34));p('tailS',1-S(L,.1,.24));p('eyes')}})
  // buttons for eyes; the mountain blinks
  if(L<=0){const b=since(now,rest+.7,1.9),v=b<0?0:S(b,0,.03)-S(b,.06,.11);[-1,1].forEach((s,i)=>{const k=back(ramp(t,.49+.02*i,.56+.02*i),2);if(k<=0)return;const x=400+s*40;c.save();const h=new Path2D();h.rect(s<0?300:400,120,100,130);c.clip(h);c.translate(x,195);c.scale(k,k*(1-.92*v));c.translate(-x,-195);spr('eyes');c.restore()})}}
 c.restore()
 // powder that the wind lifts off the crest and the ears
 {const on=S(t,.5,.64)*(1-S(L,.5,.8));if(on>0)for(let i=0;i<46;i++){const v=.55+.35*rnd(i,1),q=fract(now*v+rnd(i,2)),s=i%2?1:-1,e=rnd(i,3),X=s>0?lerp(440,690,e**1.3):lerp(360,120,e**1.3),Y=(s>0?lerp(84,430,e**1.15):lerp(84,430,e**1.15))+8*rnd(i,4)-4,x=X+(40+110*rnd(i,5))*q*(1+gust),y=Y-20*q+9*sin(q*7+i)+30*q*q*(s<0?-1:.6),r=(.8+1.9*rnd(i,6))*sin(PI*q)**.7,a=on*sin(PI*q)*(day&&s>0?.5:.85);if(x>752)continue;c.globalAlpha=a;c.fillStyle='#f4f7fb';c.beginPath();c.ellipse(x,y,r*(2.2+2*rnd(i,7)),r*.8,-.18,0,TAU);c.fill()}c.globalAlpha=1}
 // snow that falls while it is lying down, and all that the gust carries off
 if(t>.16&&t<.58)for(let i=0;i<110;i++){const a=.15+.30*rnd(i,3),k=ramp(t,a,a+.11);if(k<=0||k>=1)continue;const s=rnd(i,1)*2-1,X=400+s*(70+170*rnd(i,2)),Y=96+abs(s)**1.4*260*rnd(i,4)+60*rnd(i,8);c.globalAlpha=.95*S(k,0,.2)*(1-S(k,.8,1));c.fillStyle='#f4f7fb';c.beginPath();c.arc(X+16*sin(k*5+i),lerp(52+60*rnd(i,6),Y,k*k*.4+k*.6),1.1+2.6*rnd(i,5),0,TAU);c.fill()}
 c.globalAlpha=1
 if(L>0&&L<1){const X=lerp(30,800,bare);for(let i=0;i<170;i++){const y=86+430*rnd(i,1),q=fract(L*3.1+rnd(i,2)),x=X-20+(70+190*rnd(i,3))*q,wide=60+(y-86)*.66,on=abs(x-400)<wide+90*q;if(!on||x>748||x<40)continue;const r=(1+3*rnd(i,5))*(1-q*.7);c.globalAlpha=.9*S(q,0,.12)*(1-S(q,.5,1))*(1-S(L,.82,1));c.fillStyle=i%5?'#f4f7fb':'#c9d3de';c.beginPath();c.ellipse(x,y-26*q+7*sin(q*8+i),r*(2.4+3*rnd(i,6)),r*.75,-.12,0,TAU);c.fill()}c.globalAlpha=1}
 // ---- mist, the forest in it
 {const m=S(t,.02,.24),a=(day?.75:.53)*m,d=first?0:12*sin(live*1.1);c.save();c.translate(d-(1-m)*70,0);spr('mist',a*.7);c.restore();c.save();c.translate(400-d*.8+(1-m)*70,0);c.scale(-1,1);c.translate(-400,0);spr('mist',a*.62);c.restore()
  const w=out(ramp(t,.13,.36));if(w>0){c.save();c.translate(0,34*(1-w));spr('woods'+D,S(w,0,.6));c.restore()}}
 // ---- leaves, turning as they fly
 const fly=near=>{const on=S(t,.34,.52);if(on<=0)return;for(const [y,A,v,ph,s,turn,n] of LEAVES){if(n!==near)continue;const q=fract((now-rest)*v*.8+ph),e=min(1,q+.5*L*L*(.6+ph)),z=S(e,.0,.14)*(1-S(e,.86,1))*on;if(z<=.01)continue
   const x=lerp(near?70:44,near?730:756,e),Y=y+A*sin(q*7+ph*9)+34*sin(e*3.1)-30*L*L,f=((q*turn*48+ph*24)%24+24)%24|0;c.save();c.translate(x,Y);c.rotate(1.5*sin(q*5.3+ph*7)+q*3+L*2);const k=s*1.387/55*lerp(.55,1,z);c.scale(k,k);spr((near?'near':'leaf')+f,near?.96*z:z);c.restore()}}
 fly(0)
 // ---- the bow, painted; its long end lies in the wind. At the end the wind unties it and takes it along
 {const k=ramp(t,.46,.62),e=S(L,.12,.62);if(k>0&&e<1){c.save();if(e>0){c.translate(330*e*e,-190*e*e+24*sin(e*8));c.translate(400,268);c.rotate(-.75*e);c.scale(1-.35*e,1-.35*e);c.translate(-400,-268);c.globalAlpha=1-S(e,.42,.74)}
   if(k<1){through(c,x=>{x.strokeStyle='#000';x.lineWidth=46;for(const [w,a,b] of BOW){const s=ramp(k,a,b);if(s>0){x.beginPath();trail(x,w,s);x.stroke()}}},x=>sprites(x,img,table)('loops'))
    const s=ramp(k,.54,.95);if(s>0)through(c,x=>{x.strokeStyle='#000';x.lineWidth=64;x.beginPath();trail(x,TAIL,s);x.stroke()},x=>sprites(x,img,table)('tail'));if(k>.93)spr('knot',S(k,.93,1))}
   else{const sway=c.getTransform();spr('loops')
    // strips that lean against each other: a flag, not a row of steps
    const q=table.tail,x0=q[4],x1=q[4]+q[6],n=30,amp=(x)=>{const v=clamp((x-430)/320);return (first?S(t,.64,rest):1)*15*v**1.5*(1+gust)},f=x=>amp(x)*(sin(x*.026-now*8.2)*.75+.25*sin(x*.045-now*13.1)),px=v=>Math.round(v*u)/u
    if(e<=0)for(let i=0;i<n;i++){const a=px(lerp(x0,x1,i/n)),b=px(lerp(x0,x1,(i+1)/n));if(b<=a)continue;const fa=f(a),fb=f(b),sl=(fb-fa)/(b-a);c.save();c.beginPath();c.rect(a,150,b-a,280);c.clip();c.transform(1,sl,0,1,0,fa-sl*a);spr('tail');c.restore()}else spr('tail')
    spr('knot')}
   c.restore()}}
 // ---- the name: written with the brush, then one draw of the blade
 const HIT=.6,far=9*out(ramp(t,HIT+.012,HIT+.07))/2+60*S(L,.06,1),wolfUp=back(ramp(t,.52,.60),1.4)
 const word=(x,half)=>{const p=sprites(x,img,table);p('word'+D);if(half!==1&&wolfUp>0&&t>=HIT)wolf(x)}
 const wolf=x=>{const p=sprites(x,img,table),b=since(now,rest+1.2,2.7),h=max(b<0?0:S(b,0,.13)-S(b,.62,.80),S(L,.1,.3)),tw=.10*sin(now*4.6)+.05*sin(now*7.3);x.save();x.translate(631,596);x.scale(1,wolfUp);x.translate(-631,-596)
  x.save();x.translate(660,561);x.rotate(first?0:-.45*abs(tw)-.12*h);x.translate(-660,-561);p('tails'+D);x.restore();p('body'+D)
  x.save();x.translate(610,553);x.rotate(.82*h+(h>.9?.02*sin(now*40):0));x.translate(-610,-553);p('head'+D);x.restore()
  // its breath in the cold
  if(b>.14&&b<.75)for(let i=0;i<4;i++){const q=(b-.14-.09*i)/.36;if(q<=0||q>=1)continue;const r=4+13*q;x.save();x.globalAlpha=.34*sin(PI*q);fill(x,disc(579-16*q-5*i,503-36*q,r),rad(x,579-16*q-5*i,503-36*q,r,[0,day?'#8f9aa8':'#dfe6ee'],[1,rgba(day?'#8f9aa8':'#dfe6ee',0)]));x.restore()}
  x.restore()}
 if(t<HIT){const k=ramp(t,.36,.58);if(k>0){through(c,x=>{x.strokeStyle='#000';x.lineWidth=26;LETTERS.forEach(([ox,oy,P],i)=>{const q=ramp(k,.13*i,.13*i+.58);if(q<=0)return;x.beginPath();if(P)for(const [a,b,A,B,s,e] of P){const v=ramp(q,s,e);if(v>0){x.moveTo(ox+a,oy+b);x.lineTo(ox+lerp(a,A,v),oy+lerp(b,B,v))}}else x.arc(ox,oy,58.75,-62*PI/180,(-62+368*q)*PI/180);x.stroke()})},x=>sprites(x,img,table)('word'+D));if(wolfUp>0)wolf(c)}}
 else for(const h of [-1,1]){const g=1.5*ramp(t,HIT,HIT+.02)*h,p=new Path2D();p.moveTo(-90,cutAt(-90)+g);p.lineTo(890,cutAt(890)+g);p.lineTo(890,h<0?300:800);p.lineTo(-90,h<0?300:800);p.closePath();c.save();c.beginPath();c.rect(0,300,800,500);c.clip();c.translate(-h*far,h*far*.10625);c.clip(p);c.globalAlpha=1-S(L,.75,1);word(c,h);c.restore()}
 // the blade: a line of light that is there for a blink
 {const a=ramp(t,HIT-.012,HIT+.020),b=ramp(t,HIT+.010,HIT+.075);if(a>0&&b<1){const x0=lerp(70,735,b),x1=lerp(70,735,a);if(x1-x0>4){const m=lerp(x0,x1,.65),w=4.4*(1-b*.7),y=cutAt;c.save();if(!day)c.globalCompositeOperation='lighter';fill(c,poly([x0,y(x0)],[m,y(m)-w],[x1,y(x1)],[m,y(m)+w]),day?'#b98410':'#ffe9a8');c.restore();for(let i=0;i<14;i++){const q=ramp(t,HIT+.004+.0014*i,HIT+.05+.0014*i+.02*rnd(i,1));if(q<=0||q>=1)continue;const X=lerp(110,700,i/13),A=-PI*rnd(i,2);c.globalAlpha=1-q;fill(c,disc(X+60*q*cos(A),cutAt(X)+44*q*sin(A)+40*q*q,1.9*(1-.5*q)),'#f2c552')}c.globalAlpha=1}}}
 {const k=ramp(t,HIT+.012,HIT+.085);if(k>0){c.save();c.beginPath();c.rect(300,700,16+200*k,60);c.clip();c.translate(-60*S(L,.06,1)*0,0);spr('studio'+D,(1-S(L,.6,.95)));c.restore()}}
 fly(1)
}
export const shader=`
vec4 ghostLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);if(a.a<.003)return a;
 vec3 c=a.rgb/a.a;vec2 q=uv*800.;
 // light runs over what is gold, and catches in the creases of the leaf
 float hi=max(c.r,max(c.g,c.b)),gold=smoothstep(.30,.62,(hi-c.b)/max(.05,hi))*step(c.b,c.g)*step(c.g,c.r);
 float run=q.x+.7*q.y-(-200.+1700.*lap(.55,2.3)/2.3);
 float sheen=.62*streak(run,.014)+.5*streak(run-70.,.03)*smoothstep(.45,.8,hi);
 c=mix(c,mix(c*1.35,vec3(1.,.93,.74),.55*hi+.15),gold*sheen*smoothstep(.70,.76,t));
 return vec4(min(c,vec3(1.))*a.a,a.a);
}
// The old logo turns to snow from the top down and comes loose, flake by flake.
vec4 ghostCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;const float C=9.;
 vec4 next=ghostLayer(liveMap,uv,t),sum=vec4(0.);
 vec3 white=light?vec3(.55,.66,.77):vec3(.957,.969,.985);
 float base=floor(q.x/C),stay=1.;
 for(int i=-2;i<=2;i++){
  float col=base+float(i),h=hash(vec2(col,3.)),h2=hash(vec2(col,8.)),off=C*hash(vec2(col,5.));
  // where the flake that is here now came from: the top goes first, every column falls at its own speed
  float y=q.y;for(int n=0;n<3;n++){float f=max(0.,k-.10-.05*h-.24*clamp(y/800.,0.,1.));y=q.y-560.*f*f*(.55+.9*h2)-100.*f*(.3+.9*h);}
  float row=floor((y+off)/C);
  for(int j=-1;j<=1;j++){
   vec2 id=vec2(col,row+float(j)),home=vec2((col+.5)*C,(id.y+.5)*C-off);float a=hash(id),b=hash(id+31.);
   float f=k-.10-.05*h-.24*clamp(home.y/800.,0.,1.)-.05*b;if(f<=0.)continue;
   float loose=smoothstep(0.,.10,f),drop0=560.*f*f*(.55+.9*h2)+100.*f*(.3+.9*h);
   vec2 at0=home+vec2((a-.5)*C*1.2*loose+13.*sin(f*11.+6.3*b)*smoothstep(.03,.3,f),drop0+(b-.5)*C*1.2*loose),d=q-at0;
   float r=mix(C*.76,.7+3.1*a*a,smoothstep(0.,.08,f)),gone=1.-smoothstep(.16+.3*b,.30+.36*b,f);
   float in1=(1.-smoothstep(r*mix(.9,.35,loose),r*mix(1.05,1.25,loose)+.5,length(d)))*gone;if(in1<=0.)continue;
   vec4 o=textureLod(prevMap,(home+d*(1.-loose))/800.,loose);o.rgb=white*o.a*(light?1.:mix(mix(.20,1.,smoothstep(.02,.85,dot(o.rgb,vec3(.3,.5,.2))/max(o.a,.01))),1.,loose));
   sum+=(1.-sum.a)*o*in1;
  }
  if(i==0){float r0=floor((q.y+off)/C),hy=(r0+.5)*C-off;stay=step(k-.10-.05*h-.24*clamp(hy/800.,0.,1.)-.05*hash(vec2(col,r0)+31.),0.);}
 }
 // until it comes loose the logo itself stands there, whitened by frost
 vec4 o=textureLod(prevMap,uv,0.);
 float frostline=smoothstep(0.,70.,k*5200.-q.y-130.*noise(vec2(q.x*.02,2.)));
 // snow on it, not white paint: what was dark stays the darker part
 float dim=light?1.:mix(.20,1.,smoothstep(.02,.85,dot(o.rgb,vec3(.3,.5,.2))/max(o.a,.01)));
 o.rgb=mix(o.rgb,white*o.a*dim,frostline*smoothstep(.012,.07,k)*.94);o*=stay;
 vec4 old=(sum+(1.-sum.a)*o)*(1.-smoothstep(725.,790.,q.y)*smoothstep(0.,.05,k))*(1.-smoothstep(.93,1.,k));
 return old+(1.-old.a)*next*smoothstep(0.,.06,k);
}`
