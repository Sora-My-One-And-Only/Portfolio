// Cyberpunk 2077, second version: V leans on a shop sign with the hood up; the rabbit ears are two fingers of a silver hand that somebody holds up behind V's head. A fish made of light lives in the letters.
// Modelled in Blender: paint/cyber2_set.py (the coat is tailored and falls into folds with the cloth solver), paint/cyber2_pack.py; lacquer and cloth were painted by GPT (paint/gpt).
import {clamp,lerp,ramp,S,out,back,since,rnd,rad,lin,sprites,put,chip} from '../kit.js'
import {table} from '../tables/cyber.js'
export const maps={sheet:new URL('../../../assets/marks/cyber.webp',import.meta.url).href}
export const notes={
 idea:'兔耳朵其实是两根银手指。V 戴着黄色兜帽、叉着手趴在灯牌上，帽子里只有两个 ✕ 灯和一截银色口鼻；强尼的银手从背后伸过来，在 V 头顶比了个“兔耳朵”。领结是夹在领口的红色芯片。SORA 是四块带缺角的显示屏，黄漆边框磕掉了漆，里面养着一条光做的锦鲤：它从 A 里游出来，绕过兜帽，再钻回 S，手指会想夹住它。进场时锦鲤绕着上一个标志游一圈，游过的地方就被擦掉，接着它钻进灯牌，把字母一个个点亮，V 冒出来，银手最后才比出耳朵；离场时 V 连人带灯牌一闪冲走，只留下一串彩色残影和那只还比着耳朵的手，手愣一下，碎成蓝色的条，掉下一串军牌。',
 research:'这款游戏讲的是一个佣兵脑子里住进了另一个人：强尼·银手只有 V 看得见，总在旁边捣乱，他的左臂是银色的义肢。夜之城到处是显示屏广告，市中心有光做的大锦鲤在半空游；斯安威斯坦启动时，人快得只剩一串彩色残影。没有用标题的黄色尖角字，也没有画人物的脸。',
 sources:['https://www.cyberpunk.net/','https://store.steampowered.com/app/1091500/Cyberpunk_2077/']
}
export const overlap=.246
export const legibleAt=.455
export const rest=.640
const {sin,cos,PI,abs,min,max,exp,pow,floor,round,hypot,atan2,sign}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),bump=(m,a,b)=>m<=a||m>=b?0:sin((m-a)/(b-a)*PI)
const LET=['S','O','R','A'],HUE=['#12dcff','#27f7a0','#e9f531','#ff9f2a','#ff3787','#8b4dff'],OFF=[0,46,100,164,238,322]
// ---- where the fish swims: once round the old logo, down into the S, through the letters, out of the A, over the hood and back
const curve=P=>{const o=[];for(let i=1;i<P.length-2;i++)for(let k=0;k<24;k++){const t=k/24,a=P[i-1],b=P[i],c=P[i+1],d=P[i+2],f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}return o}
const LOOP=[[128,604],[250,618],[400,598],[550,616],[668,596],[716,500],[690,384],[616,282],[508,196],[396,150],[284,196],[196,284],[112,372],[78,492]]
const ring=[];for(let i=0;i<=110;i++){const a=PI-i/110*TAU;ring.push([400+232*cos(a),380+232*sin(a)])}
const intro=[...ring.slice(0,-1),...curve([ring[109],ring[110],[142,470],[112,548],LOOP[0],LOOP[1]])],loop=curve([LOOP[13],...LOOP,LOOP[0],LOOP[1]])
const len=P=>{const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return s}
const Lp=[...loop,loop[0]],Li=[...intro,loop[0]],sp=len(Lp),si=len(Li),ROUND=sp.at(-1),BEFORE=si.at(-1),RING=si[109]
const find=(P,s,v)=>{let a=0,b=s.length-1;while(b-a>1){const m=(a+b)>>1;s[m]<=v?a=m:b=m}const k=(v-s[a])/(s[b]-s[a]);return [lerp(P[a][0],P[b][0],k),lerp(P[a][1],P[b][1],k)]}
const place=s=>s<0?find(Li,si,max(0,s+BEFORE)):find(Lp,sp,s%ROUND)
const LETTERS=590,SPEED=620                                    // so far the way runs inside the letters; stage units per unit of time
const swim=(t,w)=>{const a=.02,b=.23,k=ramp(t,a,b),q=.378,V=5800;if(t<b)return -BEFORE+RING*k;const s0=RING-BEFORE;if(t<q)return s0+(LETTERS-s0)*(t-b)/(q-b);return LETTERS+SPEED*(t-q+w)+(V-SPEED)*.055*(1-exp(-(t-q)/.055))}
const over=s=>{const q=((s%ROUND)+ROUND)%ROUND;return s<0?1:q>LETTERS+60&&q<ROUND-46?1:0}
// ---- canvases that are kept
let K,F,M,Q,G=[];const kept=(c,w,h)=>{if(!c||c.width!==w||c.height!==h)c=new OffscreenCanvas(w,h);return c}
const wipe=(o,k=1,x=0,y=0)=>{const g=o.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,o.width,o.height);g.setTransform(k,0,0,k,-x*k,-y*k);return g}
const FX=44,FY=502,FW=716,FH=210,fk=1.25
// the fish in slices along its way; `want(s)`: which part of it is drawn
function fish(g,img,s,w,want,size=.92){
 const [sx,sy,sw,sh,x0,y0,W,H]=table.koi,n=30,d=W/n,side=q=>(1.5+11*pow(clamp((108-q)/250),1.5))*sin(w*17+q*.021)
 for(let i=0;i<n;i++){const a=x0+i*d,m=a+d/2,at=s+m*size;if(!want(at))continue
  const p=place(at),q=place(at+3),t=atan2(q[1]-p[1],q[0]-p[0]),e=side(m),r=atan2(side(m+4)-e,4)
  g.save();g.translate(p[0]-sin(t)*e,p[1]+cos(t)*e);g.rotate(t+r);g.scale(size,size);const o=min(5,x0+W-(a+d));g.drawImage(img,sx+(a-x0)/W*sw,sy,(d+o)/W*sw,sh,-d/2,y0,d+o,H);g.restore()}
}
// ---- the small displays: 5 x 7 lamps for the letters, 5 x 5 for the eyes
const FONT={S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],D:['11110','10001','10001','10001','10001','10001','11110'],I:['111','010','010','010','010','010','111'],O:['01110','10001','10001','10001','10001','10001','01110']}
const WORD=[];{let x=0;for(const ch of 'STUDIO'){const g=FONT[ch];g.forEach((r,y)=>[...r].forEach((v,i)=>v==='1'&&WORD.push([x+i,y])));x+=g[0].length+4}WORD.wide=x-4}
const EYE={x:['10001','01010','00100','01010','10001'],shut:['00000','00000','11111','00000','00000'],half:['00000','11011','00100','11011','00000'],wide:['01110','10001','10001','10001','01110'],up:['00100','01010','10001','00000','00000']}
const lamps=(c,spr,k,rows,x,y,p,a=1)=>{const n=rows[0].length,s=p/8;rows.forEach((r,j)=>[...r].forEach((v,i)=>v==='1'&&chip(c,spr,k,x+(i-(n-1)/2)*p,y+(j-(rows.length-1)/2)*p,s,0,a)))}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.1),left=now-(L>0?t-rest:0),lw=first?0:left-rest,sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 const add=day?'source-over':'lighter',gl=day?.55:1
 // ---- when
 const s=swim(t,lw),kp=place(s+80*.92),K0=S(t,.02,.045)*(1-S(L,.02,.13)),on=[.268,.300,.332,.362].map(a=>S(t,a,a+.022)),sign_=[.050,.066,.082,.098].map(a=>S(t,a,a+.035))
 const rise=out(ramp(t,.272,.372)),up=(1-rise)*305-9*bump(t,.352,.410),eyes=S(t,.392,.402),band=S(t,.402,.44)
 const hand=ramp(t,.415,.470),ears=t<.470?5:5*(1-back(ramp(t,.470,.522),2.4))
 const inside_=!over(s+40),k1=S(t,.40,.50)*calm,dx=kp[0]-400,dy=kp[1]-300,far=max(150,hypot(dx,dy)),look=[dx/far*k1,dy/far*k1]
 // fingers: they snap at the fish when it passes over the hood, and nod in between
 const top=((s-(LETTERS+505))%ROUND+ROUND)%ROUND,snap=first?0:bump(top,0,70)*2.6+bump(top,105,190)*3.1,nod=first?0:(e=>e<0?0:bump(e,0,.13)*2.4+bump(e,.16,.31)*2.1)(since(lw,1.45,ROUND/SPEED))
 const lone=L>0?S(L,.34,.42)*2.3*(1-S(L,.50,.555)):0,tilt=first?0:-.05*bump(top,0,190)+.018*sway(2.1,.4)+(L>0?-.10*S(L,.38,.46)+.24*S(L,.49,.57)-.14*S(L,.575,.63):0)
 const fi=clamp(max(ears,0)+snap+nod+lone,0,5),fm=clamp(max(ears,0)+snap*.92+(first?0:(e=>e<0?0:bump(e,.03,.17)*2.2+bump(e,.19,.33)*2.4)(since(lw,1.45,ROUND/SPEED)))+lone*1.12,0,5)
 // ---- the fish and the faces of the letters
 K=kept(K,round(800*min(u,1.15)),round(800*min(u,1.15)));const ku=K.width/800
 F=kept(F,round(FW*fk),round(FH*fk))
 if(M?.from!==img){M=new OffscreenCanvas(round(FW*fk),round(FH*fk));M.from=img;const g=wipe(M,fk,FX,FY),q=sprites(g,img,table);LET.forEach(k=>q('m'+k))}
 const showFish=(want,a,mode)=>{if(a<=.01)return;const g=wipe(K,ku);fish(g,img,s,first?t*2.2:lw+rest*2.2,want);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.drawImage(K,0,0,c.canvas.width,c.canvas.width);if(!day){c.globalAlpha=a*.45;c.globalCompositeOperation='lighter';c.drawImage(K,0,0,c.canvas.width,c.canvas.width)}c.restore()}
 const lit=on.some(v=>v>0)
 if(lit&&L<.40){
  const g=wipe(F,fk,FX,FY),W=[[44,221],[221,396],[396,570],[570,760]]
  W.forEach(([a,b],i)=>{if(on[i]<=0)return;g.globalAlpha=on[i];g.fillStyle=lin(g,0,522,0,696,[0,'#ff7a35'],[.42,'#ff2f4f'],[1,'#d8154f']);g.fillRect(a,FY,b-a,FH)});g.globalAlpha=1
  // big arrows that run along, and a slow band of light
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(120,0,40,.20)';const m=((first?t*1.4:lw+rest*1.4)*74)%104;for(let x=-120+m;x<800;x+=104){g.beginPath();g.moveTo(x,516);g.lineTo(x+46,516);g.lineTo(x+116,608);g.lineTo(x+46,700);g.lineTo(x,700);g.lineTo(x+70,608);g.fill()}
  const b=((first?t-.36:lw+.28)*560)%1500-160;g.globalCompositeOperation='lighter';g.fillStyle=lin(g,b-120,0,b+120,60,[0,'rgba(255,190,120,0)'],[.5,'rgba(255,200,150,.42)'],[1,'rgba(255,190,120,0)']);g.fillRect(FX,FY,FW,FH)
  // each screen starts with one bright line that runs down
  on.forEach((v,i)=>{if(v>0&&v<1){const [a,e]=W[i];g.fillStyle='rgba(255,235,220,'+(.85*bump(v,0,1)).toFixed(3)+')';g.fillRect(a,516+v*182,e-a,9)}})
  g.globalCompositeOperation='source-over';if(K0>.01){const x=wipe(K,ku);fish(x,img,s,first?t*2.2:lw+rest*2.2,q=>q>-60&&!(over(q)&&((q%ROUND)+ROUND)%ROUND>LETTERS+150));g.setTransform(1,0,0,1,0,0);g.globalAlpha=K0;g.drawImage(K,-FX*fk,-FY*fk,800*fk,800*fk);g.globalCompositeOperation='lighter';g.globalAlpha=K0*.5;g.drawImage(K,-FX*fk,-FY*fk,800*fk,800*fk);g.globalAlpha=1}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(M,0,0)
 }
 // ---- everything but the silver hand: `x` is where it is drawn
 const V=(c,spr,still)=>{
  if(rise>0){c.save();if(up>1){c.beginPath();c.rect(0,0,800,694);c.clip()}c.translate(0,up)
   spr('body');if(band>0){spr('body_c',band*.9*gl,add)}spr('body_r',(on[1]+on[2])*.30*gl,add)
   const hx=look[0]*5+sway(1.7,.3)*1.2,hy=look[1]*3+sway(2.3,1.1)*1.5+3*hit(t,.372,.03,90),hr=look[0]*.040+.008*sway(1.3,.7)
   c.save();c.translate(400+hx,412+hy);c.rotate(hr);c.translate(-400,-412);spr('head');spr('head_c',band*.8*gl,add);spr('head_r',(on[1]+on[2])*.32*gl,add)
   if(eyes>0){const e=first?-1:since(lw,.92,1.9),seen=(e>=0&&e<.05)||bump(top,205,300)>0||(L>.02&&L<.06),mode=t<.41?'shut':t<.422?'half':seen?'shut':L>.06?'wide':'x',ex=look[0]*5.5,ey=look[1]*4+(t>.47?-3*S(t,.47,.50)*(1-S(t,.56,.62)):0)
    c.save();c.globalAlpha*=eyes;if(!day){c.globalCompositeOperation='lighter';c.fillStyle=rad(c,400+ex,289+ey,78,[0,'rgba(20,170,235,.30)'],[1,'rgba(20,170,235,0)']);c.fillRect(322+ex,211+ey,156,156)}c.globalCompositeOperation='source-over'
    lamps(c,spr,'cb',EYE[mode],361+ex,290+ey,7.4);lamps(c,spr,'cb',EYE[mode],437+ex,290+ey,7.4);c.restore()}
   c.restore();spr('wings');spr('wings_c',band*gl,add);spr('wings_r',(on[1]+on[2])*.3*gl,add);c.restore()}
  // the sign
  if(!day)LET.forEach((k,i)=>on[i]>0&&spr('h'+k,on[i]*.62,'lighter'))
  const g0=max(sign_[1],sign_[2]);if(g0>0){c.save();c.globalAlpha*=g0;spr('wire');spr('tick');c.restore()}
  LET.forEach((k,i)=>{const v=sign_[i];if(v<=0)return;c.save();c.globalAlpha*=v;c.translate(0,(1-out(v))*22);spr(k);c.restore()})
  if(lit)c.drawImage(F,FX,FY,FW,FH)
  LET.forEach((k,i)=>on[i]>0&&spr('l'+k,on[i]*.85*gl,add))
  const tk=S(t,.372,.41);if(tk>0){const p=4.6,x0=400-(WORD.wide-1)/2*p,n=floor(tk*WORD.length);for(let i=0;i<n;i++)chip(c,spr,'cy',x0+WORD[i][0]*p,708.4+WORD[i][1]*p,p/8)
   const m=floor((first?t:lw+rest)*15);for(let j=0;j<7;j++)for(let i=0;i<17;i++)if(((i-abs(j-3)-m)%8+8)%8<2){chip(c,spr,'cr',x0-28-(16-i)*p,708.4+j*p,p/8,0,tk*(.25+.6*i/16));chip(c,spr,'cr',x0+(WORD.wide-1)*p+28+i*p,708.4+j*p,p/8,0,tk*(.85-.6*i/16))}}
  if(up<1&&rise>0){c.save();c.globalAlpha*=S(t,.366,.376);spr('over');spr('body_r',0);c.restore()}
 }
 // ---- the silver hand; it comes and goes in strips, as what lives only in somebody's head does
 const silver=(c,spr)=>{c.save();c.translate(690,520);c.rotate(tilt*.55);c.translate(-690,-520);c.save();c.translate(412,262);c.rotate(tilt);c.translate(-412,-262)
  c.restore();spr('hand');spr('hand_r',(on[2]+on[3])*.3*gl*(1-S(L,.1,.3)),add)
  const one=(n,f,x,y,a)=>{const i=min(4,floor(f)),e=f-i,h0=table[n+i][7],h1=table[n+(i+1)][7],m=S(e,.30,.70);c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);const st=(k,h,al)=>{if(al<=.01)return;c.save();c.translate(0,y);c.scale(1,lerp(h0,h1,e)/h);c.translate(0,-y);spr(n+k,al);c.restore()};m<.5?(st(i,h0,1),st(i+1,h1,m)):(st(i+1,h1,1),st(i,h0,1-m));c.restore()}
  one('i',fi,362,240,tilt*.8+.030*sway(1.9,.2)-.05*bump(top,60,200));one('m',fm,424,238,tilt*.8-.028*sway(1.6,1.3)+.05*bump(top,60,200));c.restore()}
 const strips=(k,seed)=>{                                         // k 0..1: how much of it is there
  if(k<=0)return;if(k>=1){silver(c,spr);return}
  Q=kept(Q,round(800*u),round(800*u));const g=wipe(Q,u);silver(g,sprites(g,img,table));const n=26,h=430/n;c.save();c.setTransform(1,0,0,1,0,0)
  for(let i=0;i<n;i++){const y=(150+i*h)*u,q=clamp(k*1.9-.9*rnd(i,seed)),d=(1-q)*(rnd(i,seed+3)-.5)*150*u;if(q<=0)continue;c.globalAlpha=S(q,0,.35);c.drawImage(Q,0,y,Q.width,h*u+1,d,y,Q.width,h*u+1);if(q<1){c.globalCompositeOperation=day?'source-over':'lighter';c.fillStyle='rgba(60,170,255,'+(.5*(1-q)).toFixed(3)+')';const x=(330+rnd(i,seed+5)*260)*u+d*2;c.fillRect(x,y+h*u*.3,(30+90*rnd(i,seed+7))*u,h*u*.34);c.globalCompositeOperation='source-over'}}
  c.restore()}
 const back_=a=>showFish(q=>over(q)&&q>=0&&((q%ROUND)+ROUND)%ROUND>LETTERS+455&&((q%ROUND)+ROUND)%ROUND<LETTERS+790,a),front=a=>showFish(q=>q<0||(over(q)&&!(((q%ROUND)+ROUND)%ROUND>LETTERS+455&&((q%ROUND)+ROUND)%ROUND<LETTERS+790)),a)
 if(L<=0){back_(K0);if(hand>0)strips(hand,1);V(c,spr);front(K0);return}
 // ---- off in one rush: everything but the hand, with a row of coloured shadows
 const gone=ramp(L,.13,.33),X=-15*S(L,.05,.13)+15*S(L,.13,.16)+900*pow(gone,2.3)
 back_(K0);strips(1-S(L,.60,.86),11)
 if(L<.13){c.save();c.translate(X,0);V(c,spr);c.restore();front(K0)}
 else if(L<.66){
  const n=400;if(!G.length||G.from!==img||G.stamp!==round(now-t)*1e3+n){G=HUE.map(()=>new OffscreenCanvas(n,n));G.from=img;G.stamp=round(now-t)*1e3+n;G.full=new OffscreenCanvas(round(800*u),round(800*u));const g=wipe(G.full,u);V(g,sprites(g,img,table));G.forEach((o,i)=>{const x=wipe(o);x.drawImage(G.full,0,0,n,n);x.globalCompositeOperation='source-atop';x.globalAlpha=.80;x.fillStyle=HUE[i];x.fillRect(0,0,n,n)})}
  Q=kept(Q,round(800*u),round(800*u));const g=wipe(Q,u)
  G.forEach((o,i)=>{const a=S(X,OFF[i]-14,OFF[i]+26)*(1-S(L,.300+.042*i,.430+.042*i));if(a>.004){g.globalAlpha=a*.62;g.drawImage(o,OFF[i],0,800,800)}});g.globalAlpha=1
  if(gone<1)g.drawImage(G.full,X,0,800,800)
  g.globalCompositeOperation='destination-in';g.fillStyle=lin(g,0,0,800,0,[0,'#000'],[.70,'#000'],[.965,'rgba(0,0,0,'+(1-S(X,-4,34)).toFixed(3)+')'],[1,'rgba(0,0,0,'+(1-S(X,-4,34)).toFixed(3)+')']);g.fillRect(0,0,800,800)
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(Q,0,0);c.restore()}
 // ---- the tags fall out of the hand
 const f=ramp(L,.60,.765);if(f>0){const y=-340*(1-f*f)-14*abs(hit(L,.765,.05,30)),r=.5*(1-f)+.10*hit(L,.765,.055,30);put(c,spr,'tag',{y,r,o:[398,624],a:S(f,0,.10),s:lerp(.72,1,f)})}
}
const f3=x=>x.toFixed(4)
export const shader=`
float cyberTurn(vec2 q){vec2 d=q-vec2(400.,380.);return 3.14159-atan(d.y,d.x);}
vec4 cyberLayer(sampler2D tex,vec2 uv,float t){
 vec4 c=texture(tex,uv);vec2 e=min(uv,1.-uv);return c*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));
}
vec4 cyberCut(vec2 uv,float t,vec2 p,float k){
 vec4 b=cyberLayer(liveMap,uv,t);if(t>${f3(overlap)})return b;
 // the old picture goes where the fish has been: it turns into light, is dragged along a little and is gone
 vec2 q=uv*800.,d=q-vec2(400.,380.);float f=cyberTurn(q),w=clamp((t-.02)/.21,0.,1.)*7.15-.62,x=w-f,e=exp(-x*x*9.)*smoothstep(.02,.05,t);
 float keep=1.-smoothstep(-.34,.34,x);keep*=1.-(1.-smoothstep(0.,.55,6.28318-f))*smoothstep(-.4,.5,w);
 float a=-.20*e,s=sin(a),o=cos(a);vec2 g=vec2(400.,380.)+vec2(d.x*o-d.y*s,d.x*s+d.y*o);vec4 z=texture(prevMap,mix(uv,g/800.,step(.0001,e)));
 vec3 glow=mix(vec3(1.,.42,.10),vec3(.55,.9,1.),clamp(x*1.4+.5,0.,1.));z.rgb=mix(z.rgb,glow*z.a,clamp(e*(light?.70:.85),0.,1.));z*=keep;
 return b+z*(1.-b.a);
}`
