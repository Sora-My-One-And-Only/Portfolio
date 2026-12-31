// GRANBLUE FANTASY: Relink, second version: a wooden airship seen from the bow, and its bow is a rabbit's face. Two tall sails are the ears (one folded over), two four-bladed propellers the crossed eyes, a blue crystal the nose, the anchor the mouth. S O R A are four islands in the sky with rock roots, a mill, an apple tree, a small waterfall, two houses and a watchtower; STUDIO hangs on a line of signal flags.
// Modelled in Blender (paint/sky2_set.py) with cliff, sailcloth and wood painted by GPT, then turned into water colour and pencil (paint/wash.py, paint/sky2_pack.py).
import {clamp,lerp,ramp,S,out,back,since,rad,lin,fract,sprites} from '../kit.js'
import {table} from '../tables/sky.js'
export const maps={sheet:new URL('../../../assets/marks/sky.webp',import.meta.url).href}
export const notes={
 idea:'一艘木头造的飞空艇迎面开来，船头正好是一张兔子脸：两面高帆是耳朵，右边那面折了下来；两台四叶螺旋桨是 ✕ 眼，每隔一会儿转四分之一圈；蓝水晶是鼻子，船锚是嘴。SORA 是四座浮在天上的小岛，岛上有风车、苹果树、小瀑布、两间屋子和瞭望塔，岛底挂着倒生的岩根。STUDIO 写在六面信号旗上，拉在岛和岛之间。',
 research:'这款游戏讲的是一群人坐着飞空艇，从一座浮在天上的岛飞去下一座岛。它的画面像水彩插画：明暗分成大块，边上有细细的棕色铅笔线，影子偏紫，云又高又厚。船先用模型做出来，再一层层改成水彩加铅笔线。船、岛、字形和旗子都是自己设计的，没有照原来的标题，也没有照游戏里的那艘船。',
 sources:['https://relink.granbluefantasy.com/en/','https://store.steampowered.com/app/881020/Granblue_Fantasy_Relink/']
}
export const overlap=.150
export const legibleAt=.500
export const rest=.620
const {sin,cos,PI,abs,min,max,exp,pow,floor,hypot}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)
const HUB=[[294.7,325.3,.95],[421.5,325,1]],MILL=[151.5,464.1],TREE=[334,522],APPLE=[363.3,482.8],HOME=[363.3,409.5],VP=[648,176],MID={S:[139,580],O:[289,590],R:[456,590],A:[630,580]},ORDER={A:0,R:1,O:2,S:3}
let water=null
const ROWS=[[0,-150,150],[1,170,290],[0,-70,430],[1,120,560],[0,-180,690],[1,80,820]]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),left=now-(L>0?t-rest:0),lw=first?0:left-rest,sway=(f,p)=>(sin(w*f+p)-sin(p))*calm,nt=day?'':'n'
 const cloud=(k,x,y,s,a=1,fl=1)=>{if(a<=.003||y-table['c'+k][7]*s>830)return;c.save();c.translate(x,y);c.scale(s*fl,s);spr('c'+k+nt,a);c.restore()}
 const mist=(y,h,a)=>{if(a<=.003||y>800)return;const k=day?'214,226,248':'38,52,94';c.save();c.fillStyle=lin(c,0,y,0,y+h,[0,`rgba(${k},0)`],[1,`rgba(${k},${a})`]);c.fillRect(0,y,800,801-y);c.restore()}
 // ---- the sea of clouds the camera climbs through
 const rowY=j=>{const [,,Y]=ROWS[j],r=S(t,.008+.0035*(5-j),.100+.004*(5-j)),y=lerp(1130+36*j,Y,r);return y+(j<2?760*S(t,.185,.47+.03*j):j===2?255*S(t,.160,.208)+660*S(t,.262,.400):j===3?120*S(t,.166,.212)+790*S(t,.254,.385):150*S(t,.180,.300)+420*S(t,.400,.545))},row=(j,a=1)=>{const [k,x]=ROWS[j],y=rowY(j);cloud(k,400+x+(j%2?-1:1)*(t-.14)*150,y,1.46,a,j%3?1:-1)}
 if(t<.60){const a=1-S(t,.34,.50);const m=a*(1-S(t,.165,.26));mist(rowY(0)-190,170,S(t,.012,.05)*m);row(0,a);mist(rowY(1)-150,170,.9*m);row(1,a)}
 // ---- two small clouds that drift past, far behind
 const idle=S(t,.50,.62)*(1-S(L,.04,.30));if(idle>0)for(const [k,y,s,v,p] of [[2,250,.62,24,.12],[3,372,.62,17,.80],[3,150,.46,13,.56]]){const q=fract(now*v/620+p),x=100+600*q;cloud(k,x,y,s,idle*S(q,0,.16)*(1-S(q,.84,1))*(day?.95:.85))}
 // ---- the great moment of the loop: the anchor goes down, hooks an apple, up again, eaten
 const e=first?-1:since(lw,.34,2.75),on=e>=0&&e<2.2,D=on?74*(S(e,.02,.19)-S(e,.27,.52)):0,bite=on?e-.52:-1,chew=bite>0?(hit(bite,0,.10,40)+hit(bite,.13,.08,40)):0,hung=on?S(e,.18,.25):0,grown=on?(e<.52?1:back(ramp(e,1.05,1.40),1.6)):1
 // ---- leaving: everything flies toward one far place in the sky
 const far=(L0,L1)=>{const q=pow(ramp(L,L0,L1),1.55);return [1/(1+15*q*q),q]},[ss,sq]=far(.13,.80)
 const isle={};for(const k in MID){const i=ORDER[k],[s,q]=far(.185+.035*i,.86+.018*i),j=first?back(ramp(t,.335+.032*(3-i),.445+.032*(3-i)),1.15):1,tug=S(L,.13+.03*i,.185+.035*i)*(1-S(L,.20+.035*i,.34+.035*i));isle[k]={s,q,x:0,y:(1-j)*230+3.3*sway(1.75+.13*i,i*1.5)-9*tug,r:(.010*sway(1.25+.1*i,i*2.1)+.05*tug*(k==='S'||k==='O'?1:.6))+.10*sin(q*PI)*(i%2?1:-1),a:(first?S(j,0,.12):1)*(1-S(q,.86,.99))}}
 const swoop=(q,s)=>[-34*sin(q*PI)*s,70*sin(q*PI)*pow(s,.6)]
 const place=(k,x,y)=>{const {s,q,y:oy,r}=isle[k],[mx,my]=MID[k],[sx,sy]=swoop(q,s),dx=x-mx,dy=y-my,C=cos(r),N=sin(r);return [VP[0]+(mx-VP[0])*s+sx+(dx*C-dy*N)*s,VP[1]+(my+oy-VP[1])*s+sy+(dx*N+dy*C)*s]}
 const stand=(k,f)=>{const {s,q,y:oy,r,a}=isle[k];if(a<=.01)return;const [mx,my]=MID[k],[sx,sy]=swoop(q,s);c.save();c.globalAlpha*=a;c.translate(VP[0]+(mx-VP[0])*s+sx,VP[1]+(my+oy-VP[1])*s+sy);c.scale(s,s);c.rotate(r);c.translate(-mx,-my);f();c.restore()}
 // ---- the ship
 const glide=first?1-S(t,.160,.330):0,rise=first?1-back(ramp(t,.246,.392),1.25):0,bx=185*glide,by=250*rise+4.6*sway(2.3,.4)+3*chew,br=.014*sway(1.55,1.2)-.10*glide+.05*S(L,.02,.12)*(1-S(L,.12,.2))
 const gust=(first?1.6*glide+.8*max(0,rise):0)+S(L,.03,.14),perk=bite>0?hit(bite,.02,.16,24):0
 const turn=S(L,.055,.335)*8-1,view=min(6,floor(turn)),[wx,wy]=swoop(sq,ss),shipA=1-S(sq,.88,.99)
 const spin=(first?-1:0)*TAU*3*(1-out(ramp(t,.17,.615)))+(floor(lw/1.3)+S(fract(lw/1.3),.50,.78))*PI/2+(on?TAU*S(e,.54,1.02):0)+15*L*L*(L>0?1:0),speed=first?TAU*3*3*pow(1-ramp(t,.17,.615),2)/.445*(1/150):L>0?30*L/150*.38:on?TAU*(S(e+.004,.54,1.02)-S(e-.004,.54,1.02))*.8:0
 const ear=(k,px,py,sgn)=>{const q=table[k],n=26,sw=(.020*sway(1.9,sgn>0?.3:1.8)+.10*gust*sgn*.6-.035*perk*sgn),wv=v=>pow(v,1.5)*(5.2*sin(now*3.3+(sgn>0?0:1.7)-v*3.4)*(first?S(t,.17,.24):1)*(1+.8*gust)*(1-S(L,.05,.2)))
  c.save();c.translate(px,py);c.rotate(sw);c.scale(1,1+.035*perk);c.translate(-px,-py);for(let i=0;i<n;i++){const v=1-(i+.5)/n,h=q[7]/n;c.drawImage(img,q[0],q[1]+q[3]*i/n,q[2],min(q[3]/n+1.4,q[3]*(1-i/n)),q[4]+wv(v),q[5]+h*i,q[6],h*min(q[3]/n+1.4,q[3]*(1-i/n))/(q[3]/n))}c.restore()}
 const fin=(k,px,py,sgn)=>{const p=sin(now*3.1+(sgn>0?0:.5))*(first?1:1)*(.10+.06*gust);c.save();c.translate(px,py);c.rotate(p*sgn);c.scale(1-.10*(.5+.5*cos(now*3.1)),1);c.translate(-px,-py);spr(k);c.restore()}
 const aboard=()=>{c.globalAlpha*=shipA*(first?S(t,.150,.170):1);c.translate(VP[0]+(400-VP[0])*ss+wx+bx,VP[1]+(300+by-VP[1])*ss+wy);c.scale(ss,ss);c.rotate(br+.16*sin(sq*PI));c.translate(-400,-300)}
 // scraps of cloud that the hull tears out and drops
 const shed=()=>{if(t<.262||t>.46)return;for(let i=0;i<7;i++){const a=.262+.006*(i%4),q=(t-a)/.150;if(q<=0||q>=1)continue;const g=i%2?-1:1,X=400+bx+g*(70+22*i),y=470-150*q-(20+9*(i%3))*q+430*q*q;cloud(i%3?4:3,X+g*(150+18*i)*q,y,(.62+.13*(i%4))*(1+.5*q),S(q,0,.12)*(1-S(q,.55,1)),g)}}
 const boat=()=>{
  if(shipA<=.01)return;c.save();aboard()
  if(view>=0){spr('t'+view);c.restore();return}
  fin('finL',288,332,-1);fin('finR',521,332,1);ear('earL',352,299,1);ear('earR',462,299,-1);spr('ship')
  // light behind the panes
  if(!day){c.save();c.globalCompositeOperation='lighter';for(const [x,y] of HUB){c.fillStyle=rad(c,x,y,64,[0,`rgba(255,150,50,${.30+.06*sway(2.1,x)})`],[.5,'rgba(255,130,40,.12)'],[1,'rgba(255,120,30,0)']);c.fillRect(x-64,y-64,128,128)}c.restore()}
  const wh=(k,x,y,sg)=>{c.save();c.translate(x,y);c.rotate(sg*(.030*sway(2.7,x*.01)+.10*chew+.05*gust));c.translate(-x,-y);spr(k);c.restore()};wh('whiskL',330,385,-1);wh('whiskR',446,385,1)
  // the eyes: they come to rest crossed
  for(const [x,y,kx] of HUB){const m=speed>.10?4:1;for(let i=0;i<m;i++){c.save();c.translate(x,y);c.scale(kx*1.06,1.06);c.rotate(spin*(x<350?-1:1)+(i/m)*min(speed*1.2,PI/2));c.translate(-HUB[1][0],-HUB[1][1]);spr('propR',m>1?[.62,.46,.36,.28][i]:1);c.restore()}}
  if(D<=1)hook();c.restore()}
 // the anchor on its chain: in front of the tree while it is down
 const swing=.050*sway(2.0,.2)*(1-S(D,0,10))+(D>0?.020*sin(e*30)*S(D,0,20):0)+(bite>0?.05*hit(bite,0,.12,34):0),dy=D-6*abs(chew)-7*S(L,.0,.05),hook=()=>{c.save();c.translate(357.6,362);c.rotate(swing);c.translate(-357.6,-362)
  if(dy>1){c.save();c.beginPath();c.rect(340,362,36,dy+8);c.clip();c.translate(-42.4,dy+366-388-138+3);spr('chain');c.restore()}c.save();c.translate(0,dy);spr('anchor');c.restore();c.restore()}
 // where the apple is: on the tree, then in the bend of the anchor
 const th=.022*sway(2.05,.6)+(on?.05*hit(e,.24,.10,30):0),apple=()=>{
  if(L>0||grown<=.01||(bite>.30&&e<1.05))return;const C=cos(th),N=sin(th),dx=APPLE[0]-TREE[0],dy=APPLE[1]-TREE[1],[ax,ay]=place('O',TREE[0]+dx*C-dy*N,TREE[1]+dx*N+dy*C),k=e<1?hung:0,X=lerp(ax,HOME[0]+bx,k),Y=lerp(ay,HOME[1]+by+D-6*abs(chew),k),s=(first?S(t,.47,.56):grown)*(bite>0&&e<1?1-S(bite,.10,.28):1),q=bite>.012&&e<1?'bit':'app';if(s<=.01)return
  c.save();c.translate(X,Y);c.rotate(k*.12*sin(e*22)*(1-S(e,.4,.5)));c.scale(s*1.12,s*1.12);c.translate(-APPLE[0],-APPLE[1]);spr(q);c.restore()}
 // ---- behind the ship's hull nothing of the islands is seen, so the ship comes first while it is near, last when it is small
 boat()
 if(t<.60){row(2);mist(rowY(2)-150,190,1-S(t,.24,.32));row(3);shed()}
 // ---- the towing lines
 const pull=S(L,.02,.11);if(pull>0&&L<.95)for(const k in MID){const [X,Y]=place(k,{S:154,O:300,R:452,A:626}[k],{S:560,O:516,R:512,A:508}[k]),i=ORDER[k],x0=VP[0]+(400-VP[0])*ss+wx+bx,y0=VP[1]+(388+by-VP[1])*ss+wy,g=S(L,.015+.018*i,.095+.018*i),a=1-S(sq,.7,.9);if(a<=.01)continue
  const sag=(1-S(L,.10+.03*i,.17+.03*i))*46*(ss+isle[k].s)/2;c.save();c.globalAlpha=a;c.beginPath();for(let j=0;j<=14;j++){const v=j/14*g,px=lerp(x0,X,v),py=lerp(y0,Y,v)+sag*sin(v*PI);j?c.lineTo(px,py):c.moveTo(px,py)}const lw_=max(.7,2.4*(ss+isle[k].s)/2);c.lineCap='round';c.strokeStyle=day?'#4a2f26':'#6d4a36';c.lineWidth=lw_+1;c.stroke();c.strokeStyle='#c39a63';c.lineWidth=lw_*.55;c.stroke();c.restore()}
 // ---- four islands
 stand('S',()=>{spr('iS');c.save();c.translate(...MILL);c.rotate(now*1.05+(first?0:0)+3*L*L);c.translate(-MILL[0],-MILL[1]);spr('mill');c.restore()})
 stand('A',()=>{spr('iA');if(!day){const g=.5+.5*sin(now*2.4);c.save();c.globalCompositeOperation='lighter';c.fillStyle=rad(c,626,461,30,[0,`rgba(255,190,90,${.34+.22*g})`],[1,'rgba(255,150,50,0)']);c.fillRect(596,431,60,60);c.restore()}})
 stand('O',()=>{
  c.save();c.translate(...TREE);c.rotate(th);c.translate(-TREE[0],-TREE[1]);spr('tree');c.restore();spr('iO')
  // the pool runs over: water only ever falls
  const run=first?S(t,.485,.575):1;if(run>0){const q=table.fall,m=water||(water=document.createElement('canvas')),p=m.getContext('2d');if(m.width!==96){m.width=96;m.height=184}p.globalCompositeOperation='source-over';p.clearRect(0,0,96,184)
   for(let i=0;i<23;i++){const v=(i+.5)/23,wd=lerp(17,27,S(v,0,.35))+5*S(v,.55,1),o=fract(v*92/96-now*1.65);p.drawImage(img,q[0],q[1]+q[3]*o*.5,q[2],q[3]*4/192,48-wd+1.6*sin(now*4+v*5),i*8,wd*2,8)}
   const e=min(.999,run*1.15);p.globalCompositeOperation='destination-in';p.fillStyle=lin(p,0,0,0,184,[0,'rgba(0,0,0,.45)'],[.09,'#000'],[max(.10,min(.58,e-.16)),'#000'],[max(.12,e),'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0)']);p.fillRect(0,0,96,184);c.globalAlpha*=S(run,0,.1)*(day?.96:.88);c.drawImage(m,266,622,48,92)}})
 stand('R',()=>spr('iR'))
 if(D>1){c.save();aboard();hook();c.restore()}
 apple()
 // ---- signal flags on a line between the first and the last island
 const line=first?ramp(t,.500,.570):1;if(line>0&&isle.S.a>.02){
  const P=place('S',112,672),Q=place('A',690,672),s=(isle.S.s+isle.A.s)/2,lift=S(L,.10,.30)*16,sagg=(54+3*sway(1.9,.5)-lift)*s,at=v=>[lerp(P[0],Q[0],v),lerp(P[1],Q[1],v)+sagg*2*v*(1-v)],l1=out(line);c.save();c.globalAlpha=1-S(isle.S.q,.8,.95);c.beginPath();for(let j=0;j<=26;j++){const p=at(j/26*l1);j?c.lineTo(...p):c.moveTo(...p)}c.lineCap='round';c.strokeStyle=day?'#4a2f26':'#6d4a36';c.lineWidth=3.2*max(.25,s);c.stroke();c.strokeStyle='#c39a63';c.lineWidth=1.5*max(.25,s);c.stroke()
  for(let i=0;i<6;i++){const v=(190+84*i-112)/578,o=first?back(ramp(t,.520+.011*i,.578+.0075*i),1.8):1;if(o<=.01)continue;const [x,y]=at(v),[X,Y]=at(v+.03),r=Math.atan2(Y-y,X-x),k=.085*sway(3.1,i*.9)+(first?.5*hit(t,.520+.011*i,.03,90):0)-.35*S(L,.08,.24);c.save();c.translate(x,y);c.rotate(r);c.scale(s,s*o);c.transform(1,0,k,1,0,0);c.translate(-190-84*i,-690);spr('f'+i);c.restore()}c.restore()}
 // ---- the nearest clouds go last
 if(t<.62){const a=1-S(t,.52,.60);mist(rowY(4)-120,120,a);row(4,a);row(5,a)}
 // ---- what stays: a bitten apple on a cloud no bigger than a hat
 if(L>0){
  const vc=S(L,.40,.58)*(1-S(L,.84,.96));cloud(2,VP[0]-8,VP[1]+62,.84,vc)
  const puff=back(ramp(L,.14,.34),1.4),f=ramp(L,.0,.34),f1=ramp(L,.34,.50),f2=ramp(L,.50,.60),y=f<1?lerp(405,618,f*f):f1<1?618-26*4*f1*(1-f1):618-7*4*f2*(1-f2),x=lerp(366,400,f),s=lerp(1,1.75,f),dip=5*hit(L,.34,.05,30)+2*hit(L,.50,.04,30);if(puff>.01)cloud(4,400,654+dip,.98*puff,min(1,puff))
  c.save();c.globalAlpha=S(L,.0,.03);c.translate(x,y+dip);c.rotate(-.18+(1-S(L,.0,.56))*3.2);c.scale(s,s);c.translate(-APPLE[0],-APPLE[1]);spr('bit');c.restore();if(puff>.01)cloud(4,408,664+dip,.62*puff,min(1,puff),-1)}
}
const f3=v=>v.toFixed(4)
export const shader=`
vec4 skyLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv);float m=min(e.x,e.y);return texture(tex,uv)*mix(smoothstep(.0,.095,m),smoothstep(.002,.030,m),smoothstep(.40,.50,t));
}
// The camera climbs: the old picture sinks away below and the clouds close over it.
vec4 skyCut(vec2 uv,float t,vec2 p,float k){
 vec4 b=skyLayer(liveMap,uv,t);if(t>${f3(overlap)})return b;
 float g=smoothstep(.014,.120,t);vec2 a=(uv-.5)/(1.-.12*g)+.5-vec2(0.,.17*g*g),i=step(vec2(0.),a)*step(a,vec2(1.));
 vec4 z=textureLod(prevMap,a,0.)*i.x*i.y*(1.-smoothstep(.072,.098,t))*(1.-smoothstep(.036,.060,t)*smoothstep(.78,.90,uv.y));z.rgb=mix(z.rgb,(light?vec3(.84,.89,.97):vec3(.15,.21,.38))*z.a,.45*g);
 return b+z*(1.-b.a);
}`
