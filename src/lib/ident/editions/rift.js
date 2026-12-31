// League of Legends, second version. "Under the tower": a hooded rabbit of stone that holds a ball of light, S O R A as the gate of the base, the name of the studio on the bar that shows how much life the tower has left.
// A brass hand hooks the old logo and drags it down the lane, the tower fires; afterwards wave after wave meets below. When the tower falls, an eye is left standing.
import {TAU,lerp,clamp,S,ramp,rnd,rad,lin,sprites,chip,through} from '../kit.js'
import {table} from '../tables/rift.js'
export const maps={sheet:new URL('../../../assets/marks/rift.webp',import.meta.url).href}
export const notes={
 idea:'蓝方的防御塔：一尊戴兜帽的石兔，一只耳朵折了，用金箍箍着，双手捧着一团能量，叉眼会亮。SORA 是立在塔前的基地大门，石块、金边、皇家蓝珐琅；STUDIO 写在塔的血条上，血条就是进度，会掉也会回。脚下是手绘风格的石板兵线、草丛和战争迷雾。',
 research:'机器人的钩子会把人拽过去；防御塔见到敌方英雄和小兵就会开火；兵线一波一波往前走；草丛藏人，守卫给视野。标志就把这一局的瞬间串起来：上一个标志被钩到塔下，挨了一炮，炸成金币；循环里红蓝两边的小兔兵在字前面相遇，锤子砸到门上血条就掉，塔两炮清掉红兵，金币飞回血条把它补满；离场是塔被推倒，最后只剩一只插在地上的“眼”。',
 sources:['https://wiki.leagueoflegends.com/en-us/Template:Data_Blitzcrank/Rocket_Grab','https://wiki.leagueoflegends.com/en-us/Turrets','https://wiki.leagueoflegends.com/en-us/Minions','https://wiki.leagueoflegends.com/en-us/Warding','https://wiki.leagueoflegends.com/en-us/Brush']
}
export const overlap=.338,legibleAt=.372,rest=.640
const {sin,cos,min,max,abs,exp,PI,floor,hypot,ceil}=Math
const f3=v=>Number(v).toFixed(4),mod=(a,b)=>((a%b)+b)%b,hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)
// ---- times. The hook flies, grips, pulls; the tower takes aim and fires; the waves
const IN=.010,THERE=.064,PULL0=.098,PULL1=.285,FIRE=.298,HIT=.312,W0=.46,P=2.6,FA=.92,FB=1.22,FL=.085,XA=530,XB=574,OX=400,OY=372,SMALL=.42,BREAK=.235
const pull=t=>{const k=ramp(t,PULL0,PULL1);return 1-(1-k)**3*(1+3*k)}
const grip=t=>[425+76*S(t,.092,.122)+99*S(t,.150,PULL1),622-230*S(t,.105,.270)]
const open=t=>lerp(.62,-.05,S(t,.064,.088))+.60*S(t,.318,.345)
const kick=x=>x<0?.38*S(x,-.12,0):-.40*(1-S(x,.02,.22))
const energy=(t,now)=>t<rest?S(t,.250,.282)*(.62+kick(t-FIRE)):(e=>.62+kick(e-FA)+kick(e-FB))(mod(now-W0,P))
// ---- the statue in twelve pieces: corners, and jagged edges that neighbours share
const N={a:[222,20],b:[396,20],c:[580,20],d:[310,144],e:[392,120],f:[478,150],g:[322,262],h:[478,262],i:[372,290],j:[430,288],k:[438,168],l:[402,226],m:[222,150],n:[580,150],o:[222,338],p:[580,338],q:[346,338],r:[456,338],s:[222,440],t:[580,440],u:[352,428],v:[448,428],w:[222,640],x:[580,640],y:[372,640],z:[432,640]}
const edge=(A,B)=>{
 const f=A<B,p=N[f?A:B],q=N[f?B:A],n=7,l=hypot(q[0]-p[0],q[1]-p[1]),d=(A.charCodeAt(0)-90)*(B.charCodeAt(0)-90),o=[]
 for(let i=0;i<=n;i++){const k=i/n,h=i&&i<n?(rnd(d,i)-.5)*min(30,l*.2):0;o.push([lerp(p[0],q[0],k)-(q[1]-p[1])/l*h,lerp(p[1],q[1],k)+(q[0]-p[0])/l*h])}
 return f?o:o.reverse()
}
const shape=w=>{const p=new Path2D(),L=[];[...w].forEach((A,i)=>L.push(...edge(A,w[(i+1)%w.length]).slice(0,-1)));L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();const c=[0,1].map(i=>[...w].reduce((s,A)=>s+N[A][i],0)/w.length);return [p,...c]}
// outline, push sideways, push up, turn, delay
const PIECES=[['uvzy',0,0,.05,.05],['suyw',-150,0,-.8,.03],['vtxz',150,0,.8,.03],['gijhrvuq',10,40,.12,.02],['oqus',-330,-80,-1.8,0],['rptv',340,-90,1.9,0],['deklig',-120,-70,-.9,.012],['efhjilk',130,-50,1,.008],['mdgqo',-420,-190,-2.4,0],['fnprh',430,-200,2.5,0],['abed',-170,-330,-1.7,0],['bcnfe',270,-290,2.2,0]].map(([w,...v])=>[...shape(w),...v])
const crackPath=l=>{const p=new Path2D();l.forEach(w=>edge(w[0],w[1]).forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q)));return p}
const CRACKS=[crackPath(['fk','kl','li','hr','fe','rv','pr'].map(w=>w==='fk'?'ek':w)),crackPath(['de','ig','ij','jh','gq','qu','uv','uy','vz','qo'])]
const COINS=Array.from({length:15},(_,i)=>({x:(rnd(i,1)-.56)*1700,y:-250-rnd(i,2)*950,r:rnd(i,3),w:5+rnd(i,4)*9,s:.95+rnd(i,5)*.55,z:640+rnd(i,6)*24}))
let cloth=[null,null]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0);if(t<IN)return
 const day=T.light,spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,glow=day?.62:1,add='lighter'
 const about=(x,y,r,f,sx=1,sy=sx,dx=0,dy=0)=>{c.save();c.translate(x+dx,y+dy);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy);c.translate(-x,-y);f();c.restore()}
 const strip=(k,a,b,dx=0)=>{const q=table[k],x=max(a,q[4]),X=min(b,q[4]+q[6]);if(X-x<.3)return;const f=q[2]/q[6];c.drawImage(img,q[0]+(x-q[4])*f,q[1],(X-x)*f,q[3],x+dx,q[5],X-x,q[7])}
 const dust=(x,y,s,age,a=1,m=1)=>{if(age<=0||age>=1)return;const f=age*5,i=min(4,floor(f)),v=a*(1-S(age,.55,1))*(day?.8:1);c.save();c.translate(x,y);c.scale(s*m,s);spr('d'+i,v*(i>3?1-.6*(f-i):1));spr('d'+(i+1),v*(f-i));c.restore()}
 const coin=(x,y,s,spin,a)=>chip(c,spr,'co'+floor(mod(spin,1)*5),x,y,s,0,a)
 // ---- the camera follows what hangs in the hand, and draws back
 const k=pull(t),s=exp(Math.log(SMALL)*k),Z=s/SMALL,off=t<PULL1?1100*(1-k):0,[gx,gy]=grip(t)
 const w0=first?0:now-rest,LET={S:[154,.232],A:[633,.246],O:[291,.260],R:[452,.274]},up=ch=>first?1-(1-ramp(t,LET[ch][1],LET[ch][1]+.044))**2.4:1
 const e=now<W0?-1:mod(now-W0,P),E=energy(t,now)
 let shake=0;if(first)for(const ch in LET)shake+=hit(t,LET[ch][1]+.040,.010,150)*2.6;shake+=hit(L,.075,.040,31)*7+hit(L,.150,.045,31)*9
 if(t>PULL0){
  c.save();c.translate(gx,gy);c.scale(Z,Z);c.translate(-600+shake*.6,-392+shake)
  const lane=(k,a,o)=>{c.save();c.transform(1,0,o*.0020408,1,-o*.2857,0);spr(k,a);c.restore()}
  if(L<=.42){if(off>1)for(const n of [3,2,1])lane('lane',1,off-640*n);lane('lane',1,off);lane('shade',(first?S(t,.245,.330):1)*.9*(1-S(L,BREAK,.34)),off)}
  else{const h=lerp(560,90,S(L,.42,.78)),g=1-S(L,.62,.80);if(g>.01)through(c,x=>{x.save();x.translate(400,640);x.scale(1,.42);x.fillStyle=rad(x,0,0,h,[0,`rgba(0,0,0,${g})`],[.45,`rgba(0,0,0,${g})`],[.75,`rgba(0,0,0,${g*.45})`],[1,'rgba(0,0,0,0)']);x.fillRect(-h,-h,2*h,2*h);x.restore()},x=>sprites(x,img,table)('lane'))}
  // ---- two banners
  const fall=ramp(L,.27,.52)**2,sway=1+1.6*S(L,.02,.2),q=table.flag,K=u*Z>u*1.6?u*1.6:u
  if(L<.56)for(const i of [0,1]){
   const x=i?636:164,o=off*.94,a=1-S(L,.40,.54);c.save();c.globalAlpha=a;c.translate(o,0);c.translate(x,640);c.rotate((i?-1:1)*fall*1.25);c.translate(-x,-640);spr(i?'poleR':'poleL')
   const fw=q[6],fh=q[7],W=ceil((fw+44)*u),H=ceil((fh+8)*u);let v=cloth[i];if(!v||v.width!==W||v.height!==H){v=cloth[i]=document.createElement('canvas');v.width=W;v.height=H}
   const g=v.getContext('2d'),n=ceil(fh*u/3),b=i*1.7;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H)
   const bend=y=>y**1.25*sway*(8.5*sin(now*2.9-y*2.5+b)+3*sin(now*5.3-y*5.4+b*2.1))
   for(let j=0;j<n;j++){const y=(j+.5)/n;g.drawImage(img,q[0],q[1]+q[3]*j/n,q[2],q[3]/n+.5,(22+bend(y))*u,j/n*fh*u,fw*u,fh*u/n+1)}
   g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(0,0,W*.12,H);for(let j=0;j<=9;j++){const y=j/9,l=cos(now*2.9-y*2.5+b)*.55+.45*cos(now*5.3-y*5.4+b*2.1);G.addColorStop(y,l>0?`rgba(190,214,255,${(.26*l*y**.5*min(1.5,sway)).toFixed(3)})`:`rgba(4,8,40,${min(.7,-.52*l*y**.5*min(1.5,sway)).toFixed(3)})`)}
   g.fillStyle=G;g.fillRect(0,0,W,H);c.drawImage(v,q[4]-22+(i?0:-472),q[5],W/u,H/u);c.restore()}
  // ---- the tower
  const eyes=first?S(t,.258,.276):.92+.08*(sin(now*3.1)-sin(rest*3.1)*exp(-(now-rest)*3))+.08*exp(-(now-rest)*3),charge=max(0,E-.62)/.38,ox=off*.898
  if(L<BREAK){
   c.save();c.translate(ox+hit(L,.075,.040,31)*4,0);about(OX,590,hit(L,.075,.045,29)*.012-hit(L,.150,.045,29)*.018,()=>{
    spr('stat');spr('stat_o',min(.85,E*.20+.42*charge+.40*S(L,.15,BREAK))*glow,add);spr('stat_e',eyes*(1-S(L,.150,.175)),add)
    const g1=S(L,.075,.115),g2=S(L,.150,.200),hot=S(L,.155,BREAK)
    if(g1>0){const mask=x=>sprites(x,img,table)('stat'),ink=(x,w,k)=>{x.strokeStyle=k;x.lineWidth=w;x.lineJoin='round'};const all=new Path2D();all.addPath(CRACKS[0]);if(g2>0)all.addPath(CRACKS[1])
     through(c,mask,x=>{x.translate(1.5,1.8);ink(x,2.6,'rgba(255,248,232,.75)');x.setLineDash([170*(g2>0?max(g2,.6):g1),900]);x.stroke(all);x.setLineDash([]);x.translate(-1.5,-1.8)})
     through(c,mask,x=>{ink(x,3.4,'rgba(16,20,40,.92)');x.setLineDash([170*(g2>0?max(g2,.6):g1),900]);x.stroke(all);x.setLineDash([])})
     if(hot>.02)through(c,mask,x=>{ink(x,2.2+3*hot,`rgba(90,225,255,${(.95*hot).toFixed(3)})`);x.setLineDash([170*g2,900]);x.stroke(all);x.setLineDash([])},add)}
   });c.restore()
  }else if(L<.68){c.save();c.beginPath();c.rect(-300,-600,1400,1204);c.clip();for(const [p,x,y,vx,vy,w,d] of PIECES){
   const q=max(0,L-BREAK-d),a=1-S(L,.50,.66);let Y=vy*q+2500*q*q;const X=vx*q;if(y+Y>598)Y=598-y;const r=w*min(q,.34),h=S(q,0,.045)
   c.save();c.globalAlpha=a;c.translate(x+X,y+Y);c.rotate(r);c.translate(-x,-y)
   for(let j=4;j>0;j--){c.save();c.translate((x<390?1:x>410?-1:0)*j*1.5*h,-j*2.1*h);c.clip(p);spr('core');c.restore()}
   c.clip(p);spr('stat');c.restore()
  }c.restore()}
  if(L>BREAK){const a=L-BREAK;for(const [x,y,z,d,l,m] of [[400,600,1.15,.03,.46,1],[290,610,.95,.05,.42,-1],[512,608,1,.04,.44,1],[400,470,.9,0,.30,-1],[350,560,.8,.09,.42,1],[470,560,.8,.10,.42,-1]])dust(x,y,z,(a-d)/l,1,m)}
  // ---- the gate
  for(const ch of 'SORA'){
   const [x,b]=LET[ch],r=up(ch);if(r<=0||L>.66)continue
   const i='SORA'.indexOf(ch),hits=ch==='R'&&e>=0?hit(e,.950,.030,62)*.016+hit(e,1.120,.030,62)*.013:0,lit=((first?S(t,.34,.42)*.07+.42*S(t,.255,FIRE)*(1-S(t,FIRE,.36)):.07+.06*(sin(now*2.6-i*1.05)-sin(rest*2.6-i*1.05)*exp(-w0*3)))+.30*charge)*(1-S(L,.10,.24))*glow
   let X=0,sy=1,rot=hits,al=1
   if(L>0){if(ch==='O'){const q=max(0,L-.29);X=1050*q*S(q,0,.10);rot=X/80;al=1-S(X,170,330)}else{const f=ramp(L,{S:.33,R:.31,A:.35}[ch],{S:.33,R:.31,A:.35}[ch]+.14)**2;sy=lerp(1,.08,f);al=1-S(L,.46,.60)}}
   c.save();c.globalAlpha=al;if(r<1){c.beginPath();c.rect(-1000,-400,3000,1034);c.clip()}
   c.translate(off+X,(1-r)*176);const cy=ch==='O'?552:631;c.translate(x,cy);c.rotate(rot);c.scale(1,sy);c.translate(-x,-cy);spr(ch);if(lit>.01)spr(ch+'_g',lit,add);c.restore()
   if(first){dust(x-46,638,.33,(t-b-.022)/.105,.72,-1);dust(x+50,639,.30,(t-b-.028)/.105,.72,1)}
   else if(L>0&&ch!=='O'){const a={S:.33,R:.31,A:.35}[ch]+.10;dust(x-30,634,.60,(L-a)/.28,.9,-1);dust(x+40,636,.55,(L-a-.02)/.28,.9,1)}
  }
  c.restore()
 }
 // ---- the waves: blue with staffs from the left, red with maces from the right
 const FY=664,flee=S(L,BREAK,.44)
 const walker=(k,x,y,a,m=0)=>{a*=S(x,44,112)*(1-S(x,690,750))*(1-flee);if(a<.01)return;const q=max(0,L-BREAK),X=x+(x<400?-1:1)*620*q,Y=y-560*q+2300*q*q;c.save();c.globalAlpha=a*.42;c.fillStyle=rad(c,0,0,1,[0,'rgba(6,8,26,1)'],[.55,'rgba(6,8,26,.7)'],[1,'rgba(6,8,26,0)']);c.translate(X+6,FY);c.scale(27,7);c.fillRect(-1,-1,2,2);c.restore();chip(c,spr,k,X,Y,1,m+(x<400?-1:1)*5*q,a)}
 const wave=e=>{
  for(let i=1;i>=0;i--){                                 // red
   const x0=i?XB:XA,x=max(x0,800+44*i-300*e),dead=(i?FB:FA)+FL;if(e<0||e>dead)continue
   const go=x>x0,sw=i?[1.10,1.17]:[.935,1.0],k=go?'r'+floor(mod(x/36,1)*6):e>sw[0]&&e<sw[1]?'rA':'rB';walker(k,x,FY-(go?abs(sin(x/36*TAU))*1.4:0),1)}
  for(let i=2;i>=0;i--){                                 // blue
   let x=e<.95?40+234*e:262;if(e>1.44)x+=430*(e-1.44)*S(e,1.44,1.60);x-=46*i;const go=e<.95||e>1.46,cast=e>1.03+.06*i&&e<1.13+.06*i,hop=e>1.31&&e<1.45?sin(PI*mod((e-1.31)/.07,1))*11:0
   walker(cast?'bA':go?'b'+floor(mod(x/(e>1.44?46:34),1)*6):'b0',x,FY-hop-(go?0:abs(sin(now*5+i))*.8),1)}
  // three sparks of the casters
  for(let i=0;i<3;i++){const q=(e-1.07-.06*i)/.10;if(q>0&&q<1){const x=lerp(284-46*i,XB-6,q),y=626-sin(PI*q)*16;c.save();c.globalCompositeOperation=add;c.fillStyle=rad(c,x,y,13,[0,'rgba(210,248,255,.95)'],[.3,'rgba(70,190,255,.6)'],[1,'rgba(20,90,255,0)']);c.globalAlpha=glow*(1-flee);c.fillRect(x-13,y-13,26,26);c.restore()}}
  // what they leave: a puff and a coin that flies to the bar
  for(const [x,h] of [[XA,FA+FL],[XB,FB+FL]]){const a=e-h;if(a<=0)continue;dust(x,FY+4,.34,a/.16,.85*(1-flee),1);const q=a/.36;if(q<1){const X=lerp(x,560,q*q*(3-2*q)),Y=lerp(FY-24,729,q)-4*64*q*(1-q);coin(X,Y,1.15,a*9,S(q,0,.06)*(1-S(q,.94,1))*(1-flee))}}
 }
 if(e>=0&&L<.46){if(now-W0>=P)wave(e+P);wave(e)}
 // ---- the bar: how much life is left, and the name of the studio
 const w=first?192*S(t,.366,.432):192
 if(w>2&&L<.47){
  let h=1,tr=1,flash=0;if(e>=0){const lost=S(e,.950,.962)*.17+S(e,1.120,1.132)*.14,back=S(e,1.365,1.440)*.17+S(e,1.665,1.740)*.14;h=1-lost+back;tr=max(h,1-S(e,1.03,1.10)*.17-S(e,1.20,1.27)*.14+back);flash=S(e,1.355,1.375)*exp(-max(0,e-1.375)/.09)+S(e,1.655,1.675)*exp(-max(0,e-1.675)/.09);if(e<.9)h=tr=1}
  if(first)h=tr=S(t,.424,.545);const d1=S(L,.075,.088)*.42,d2=S(L,.150,.164);h=max(0,(h-d1)*(1-d2));tr=max(h,(tr-S(L,.115,.140)*.42)*(1-S(L,.185,.215)))
  const f=table.barF,x0=f[4],fw=f[6],tremble=hit(e,.95,.03,62)*2.4+hit(e,1.12,.03,62)*2+hit(L,.075,.035,32)*6+hit(L,.150,.040,32)*8,fallen=ramp(L,.25,.52)
  const bar=()=>{strip('barB',400-w+22,400+w-22);const lo=400-w+20,hi=400+w-20,X=x0+fw*h,Y=x0+fw*tr;if(Y>X+.5){c.save();c.beginPath();c.rect(X,f[5]+1.5,min(Y,hi)-X,f[7]-3);c.clip();c.fillStyle='#ffe9b8';c.globalAlpha*=.92;c.fillRect(x0+4,f[5]+2,fw-8,f[7]-4);c.restore()}
   strip('barF',lo,min(X,hi));if(flash>.01){const m=c.globalAlpha;c.globalCompositeOperation=add;c.globalAlpha=m*.7*min(1,flash)*glow;strip('barF',lo,min(X,hi));c.globalAlpha=m;c.globalCompositeOperation='source-over'}
   if(h>.02&&h<.995){c.fillStyle='rgba(235,255,240,.75)';c.fillRect(min(X,hi)-1.8,f[5]+3,1.8,f[7]-6)}
   strip('bar',400-w+36,400+w-36);strip('bar',200,244,192-w);strip('bar',556,600,w-192)}
  c.save();c.translate(tremble,tremble*.4);c.globalAlpha=(first?S(t,.366,.384):1)*(1-S(L,.33,.46))
  if(!fallen)bar();else for(const m of [-1,1]){c.save();c.translate(400+m*30*fallen,728+190*fallen*fallen);c.rotate(m*-.55*fallen);c.translate(-400,-728);c.beginPath();const p=[[0,690],[5,702],[-5,712],[4,722],[-6,733],[5,744],[0,770]].map(([x,y])=>[400+x,y]);c.moveTo(m<0?150:650,690);p.forEach(q=>c.lineTo(...q));c.lineTo(m<0?150:650,770);c.closePath();c.clip();bar();c.restore()}
  c.restore()
 }
 // ---- the brass hand on its hose
 if(t<.44){
  const far=820*(1-ramp(t,IN,THERE))**1.25+560*ramp(t,.345,.435)**2,hs=1.9*s,x=gx+140*hs+far,y=gy+5*hs+hit(t,THERE,.010,150)*5*Z*.3,o=open(t)
  c.save();c.translate(x,y);c.scale(hs,hs);for(let i=0;i<7;i++){const X=246+i*134;if(x+(X-80)*hs>810)break;chip(c,spr,'hose',X,sin(i*1.1+t*30)*2,1)}
  spr('clA');c.save();c.translate(-12,-44);c.rotate(o);c.translate(12,44);spr('clU');c.restore();c.save();c.translate(-6,40);c.rotate(-o);c.translate(6,-40);spr('clD');c.restore();c.restore()
 }
 // ---- what the old logo was worth
 if(first&&t>HIT+.004){const a=t-HIT-.004;COINS.forEach((o,i)=>{const G=15000,y0=392-o.z;let q=a,y=y0+o.y*q+G/2*q*q;if(y>0){const T0=(-o.y+Math.sqrt(o.y*o.y-2*G*y0))/G,v=(o.y+G*T0)*.34;q=a-T0;y=-v*q+G/2*q*q;if(y>0){const T1=2*v/G,V=v*.3;q-=T1;y=min(0,-V*q+G/2*q*q)}}
  coin(600+o.x*min(a,.26)*.62,o.z+y,o.s,o.r+a*o.w,S(a,0,.006)*(1-S(t,.545+.05*o.r,.585+.05*o.r)))})}
 // ---- chips of stone where the tower is hit
 for(const [h,x,y] of [[.075,440,258],[.150,418,330]]){const a=L-h;if(a>0&&a<.30)for(let i=0;i<7;i++){const X=x+(rnd(i,h*90)-.42)*760*a,Y=y-(120+rnd(i,h*70)*620)*a+2900*a*a;chip(c,spr,'ch'+i%4,X,Y,.8+rnd(i,5)*.9,i+a*(8+i),1-S(a,.18,.30))}}
 // ---- the eye that stays
 if(L>.56){
  const f=ramp(L,.56,.665),y=-(1-f*f)*620,land=L-.665,q=hit(L,.665,.045,34);dust(400,636,.36,land/.24,.8,1);dust(388,634,.30,(land-.01)/.24,.7,-1)
  c.save();c.beginPath();c.rect(0,-100,800,734);c.clip();c.translate(400,628+y);c.rotate(q*.10);c.scale(1+q*.05,1-q*.10);spr('ward',S(L,.56,.58));c.restore()
  const g=S(land,.0,.05);if(g>0)for(const [i,x,y,s] of [[1,-24,634,1.15],[0,25,635,1],[2,-7,637,1.05],[3,12,638,.95]])chip(c,spr,'ch'+i,400+x*lerp(.4,1,g),y-sin(PI*g)*9,s,i*2+x*.01,g)
 }
}
export const shader=`
float r2n(vec2 p){
 vec2 g=floor(p),f=p-g;f=f*f*(3.-2.*f);vec4 a=vec4(g.x,g.x+1.,g.x,g.x+1.),b=vec4(g.y,g.y,g.y+1.,g.y+1.),x=fract(a*.1031),y=fract(b*.1030),z=fract(a*.0973),d=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
 vec4 h=fract((x+y+2.*d)*(z+d));vec2 m=mix(h.xz,h.yw,f.x);return mix(m.x,m.y,f.y);
}
float r2pull(float t){float k=clamp((t-${f3(PULL0)})/${f3(PULL1-PULL0)},0.,1.),a=1.-k;return 1.-a*a*a*(1.+3.*k);}
vec2 r2grip(float t){return vec2(425.+76.*smoothstep(.092,.122,t)+99.*smoothstep(.150,${f3(PULL1)},t),622.-230.*smoothstep(.105,.270,t));}
float r2seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
// how far a point is from the brass hand, in hundreds of its own units
float r2hand(vec2 q,float t){
 float s=1.9*exp(${f3(Math.log(SMALL))}*r2pull(t)),o=mix(.62,-.05,smoothstep(.064,.088,t))+.60*smoothstep(.318,.345,t),c=cos(o),n=sin(o),k=clamp((t-${f3(IN)})/${f3(THERE-IN)},0.,1.);
 vec2 p=(q-r2grip(t)-vec2(140.*s+820.*pow(1.-k,1.25),5.*s))/(100.*s);p.y=-p.y;
 vec2 a=p-vec2(-.12,.44),b=p-vec2(-.06,-.40);a=vec2(c*a.x-n*a.y,n*a.x+c*a.y);b=vec2(c*b.x+n*b.y,-n*b.x+c*b.y);
 float f=min(min(r2seg(a,vec2(0.),vec2(-.40,.30))-.135,r2seg(a,vec2(-.40,.30),vec2(-.90,.28))-.125),min(r2seg(a,vec2(-.90,.28),vec2(-1.22,-.04))-.105,r2seg(a,vec2(-1.22,-.04),vec2(-1.33,-.15))-.05));
 f=min(f,min(min(r2seg(b,vec2(0.),vec2(-.40,-.26))-.15,r2seg(b,vec2(-.40,-.26),vec2(-.88,-.18))-.13),min(r2seg(b,vec2(-.88,-.18),vec2(-1.14,.10))-.11,r2seg(b,vec2(-1.14,.10),vec2(-1.25,.21))-.05)));
 vec2 x=abs(p-vec2(.68,.0))-vec2(1.03,.42);return min(f,length(max(x,0.))+min(max(x.x,x.y),0.));
}
float r2kick(float x){return x<0.?.38*smoothstep(-.12,0.,x):-.40*(1.-smoothstep(.02,.22,x));}
float r2wave(){return now<${f3(W0)}?-1.:mod(now-${f3(W0)},${f3(P)});}
float r2energy(float t,float e){return t<${f3(rest)}?smoothstep(.250,.282,t)*(.62+r2kick(t-${f3(FIRE)})):.62+r2kick(e-${f3(FA)})+r2kick(e-${f3(FB)});}
// a ball of light on its way: a head, and a torn tail
vec3 r2bolt(vec2 q,vec2 a,vec2 b,float k,float R,vec3 tint){
 vec2 w=normalize(b-a),d=q-mix(a,b,k);float x=dot(d,w),y=dot(d,vec2(-w.y,w.x)),l=length(d);
 float tail=x<0.?exp(x/(R*3.2))*exp(-y*y/(R*R*.30))*(.45+.9*r2n(vec2(x*.05+now*26.,y*.14))):0.;
 float head=exp(-l*l/(R*R*.55)),halo=exp(-l/(R*1.5))*.45;return tint*(tail*.85+halo+head*.9)+vec3(1.)*exp(-l*l/(R*R*.20))*.85;
}
vec3 r2pop(vec2 q,vec2 c,float x,float R,vec3 tint){
 vec2 d=q-c;float l=length(d),a=exp(-x/.055);
 float ray=.6+.8*r2n(d/max(l,1.)*4.2+x*9.);return (tint*exp(-l*l/(R*R*(.35+x*5.)))*ray*.95+vec3(1.)*exp(-l*l/(R*R*.10))*.8)*a*smoothstep(0.,.006,x);
}
vec3 r2aim(vec2 q,vec2 a,vec2 b,float g){
 vec2 d=b-a;float k=clamp(dot(q-a,d)/dot(d,d),0.,1.),l=length(q-a-d*k);
 return (vec3(1.,.12,.06)*(exp(-l*l/14.)*.62+exp(-l/7.)*.20)+vec3(1.,.72,.52)*exp(-l*l/2.4)*.55)*g*(.72+.28*sin(k*34.-now*90.))*smoothstep(.0,.10,k);
}
vec4 r2light(vec4 c,vec2 q,float t){
 float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.),e=r2wave(),E=r2energy(t,e),sw=smoothstep(.15,${f3(BREAK)},L),on=step(L,${f3(BREAK)});vec2 O=vec2(${f3(OX)},${f3(OY)}),d=q-O;float l=length(d);
 vec3 blue=vec3(.10,.55,1.),s=vec3(0.),near=vec3(0.);
 // the ball in the hands
 float R=(23.+8.5*E+16.*sw)*on,G=(E+.75*sw)*on;
 if(G>.004){
  near+=vec3(.10,.62,1.1)*(G*.08+max(0.,G-.62)*.40)*exp(-l*l/22000.);float r=l/R;
  if(r<4.6){
   vec2 w=d/max(l,.01);float ray=.62+.76*r2n(w*2.7+vec2(now*1.3,-now*.8)+r*.35);s+=blue*exp(-max(r-.86,0.)*1.65)*.62*ray*G*smoothstep(4.6,2.4,r);
   if(r<1.10){
    vec2 p=d/R;float z=sqrt(max(0.,1.-r*r)),a=now*1.5+1.9*(1.-r);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p/(1.+.7*z)*1.7;
    float u=r2n(p*2.3+vec2(now*1.4,2.)),v=r2n(p*2.3+vec2(5.,-now*1.7)),f=1.-abs(2.*r2n(p*3.1+vec2(u,v)*2.6)-1.);f*=f*f;
    vec3 k=mix(vec3(.01,.12,.62),vec3(.16,.72,1.),.35*u+.75*f)*(.40+.62*z)+vec3(.75,.97,1.)*(f*.40+exp(-r*r*5.)*.95);float m=smoothstep(1.04,.94,r);
    s=mix(s,k*(.55+.60*G)+blue*pow(1.-z,2.)*.75,m);
   }
  }
 }
 // one line of aim, one shot on its way, one burst: which of them it is depends on the moment
 vec2 A=O,B=O,C=O,D=O;float aim=0.,k=-1.,x=-1.,rb=13.,rp=52.,w=0.;vec3 tb=blue,tp=vec3(.25,.75,1.);
 if(t<${f3(rest)}){
  B=C=D=r2grip(t);aim=smoothstep(.262,.270,t)*(1.-smoothstep(.296,.302,t))*(light?1.5:1.);k=(t-${f3(FIRE)})/${f3(HIT-FIRE)};rb=15.;x=(t-${f3(HIT)})*1.6;rp=86.;w=1.1;
 }else if(L<=0.){
  float n=step(${f3(FA+FL)},e),m=step(${f3(FB+FL)},e),y=e-mix(${f3(FA)},${f3(FB)},n);C=vec2(mix(${f3(XA)},${f3(XB)},n),638.);D=vec2(mix(${f3(XA)},${f3(XB)},m),638.);
  B=vec2(max(C.x,800.+44.*n-300.*e),638.);aim=smoothstep(-.15,-.12,y)*(1.-smoothstep(-.02,0.,y))*.8;k=y/${f3(FL)};x=e-mix(${f3(FA+FL)},${f3(FB+FL)},m);w=.85;
 }else{
  float n=step(.075,L),m=step(.150,L);A=mix(vec2(752.,232.),vec2(752.,428.),n);C=mix(vec2(440.,258.),vec2(418.,330.),n);D=mix(vec2(440.,258.),vec2(418.,330.),m);
  k=L/.075-n;rb=16.;tb=tp=vec3(1.,.26,.07);x=L-mix(.075,.150,m);rp=mix(58.,66.,m);w=.60;
 }
 if(aim>0.)s+=r2aim(q,O,B,aim);
 if(k>0.&&k<1.)s+=r2bolt(q,A,C,k,rb,tb)*smoothstep(0.,.10,k+step(A.x,700.));
 if(x>0.&&x<.30){s+=r2pop(q,D,x,rp,tp)*.85;near+=(L>0.?vec3(1.,.35,.12):vec3(.2,.7,1.))*w*exp(-x/.05)*exp(-dot(q-D,q-D)/14000.);}
 if(L>0.){
  float y=L-${f3(BREAK)};if(y>0.&&y<.25){float a=exp(-y/.05);s+=(blue*exp(-l/(70.+500.*y))*1.15+vec3(.8,.97,1.)*exp(-l*l/(2600.+9000.*y))*.9)*a;near+=vec3(.08,.40,.70)*a*exp(-l*l/60000.);}
  float g=smoothstep(.70,.86,L);if(g>0.)s+=vec3(.36,.80,.10)*exp(-length(q-vec2(400.,563.))/34.)*.42*g;
 }
 s*=smoothstep(0.,48.,min(min(q.x,q.y),min(800.-q.x,800.-q.y)));
 s=max(s-.007,0.);if(light)s*=.86;c.rgb+=c.rgb*near;c.rgb=min(c.rgb,vec3(c.a));c.rgb+=s*(1.-c.rgb*.55);c.a=max(c.a,max(c.r,max(c.g,c.b)));return min(c,1.);
}
float r2rim(vec2 uv){vec2 e=min(uv,1.-uv);return smoothstep(0.,.036,min(e.x,e.y));}
vec4 riftLayer(sampler2D tex,vec2 uv,float t){return r2light(texture(tex,uv)*r2rim(uv),uv*800.,t);}
vec4 riftCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float g=r2pull(t),s=exp(${f3(Math.log(SMALL))}*g),h=r2hand(q,t),m=clamp((t-${f3(PULL0)})/${f3(PULL1-PULL0)},0.,1.);
 // the lane rushes by
 float w=12.*m*(1.-m)*(1.-m)/${f3(PULL1-PULL0)}*1100.*s/${f3(SMALL)}*.0030;vec4 c;
 if(w>2.&&h>0.){vec2 b=vec2(w/800./4.,0.);c=(textureLod(liveMap,uv-b*3.5,1.)+textureLod(liveMap,uv-b*2.5,1.)+textureLod(liveMap,uv-b*1.5,1.)+textureLod(liveMap,uv-b*.5,1.)+textureLod(liveMap,uv+b*.5,1.)+textureLod(liveMap,uv+b*1.5,1.)+textureLod(liveMap,uv+b*2.5,1.)+textureLod(liveMap,uv+b*3.5,1.))*.125;}
 else c=textureLod(liveMap,uv,0.);
 c*=r2rim(uv);
 // the old logo in the grip: pinched, stretched by the pull, and fluttering
 float P=smoothstep(.066,.090,t),v=smoothstep(.096,.122,t)*(1.-smoothstep(.20,.285,t)),a=v*.10-.16*exp(-max(t-.262,0.)/.03)*sin(max(t-.262,0.)*70.);
 vec2 d=(q-r2grip(t))/s;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
 d.y-=v*16.*smoothstep(0.,-260.,d.x)*sin(d.x*.019+now*64.);if(d.x<0.)d.x/=1.+.38*v;
 // between the jaws there is only so much room: small things keep their shape, large ones are squeezed together
 vec2 room=vec2(188.,d.x<0.?37.+.0046*d.x*d.x:37.+62.*smoothstep(0.,80.,d.x))/max(P,1e-5),r=vec2(max(d.x,0.),abs(d.y))/room,f=mix(1.+.5*r,-log(max(1.-r,1e-3))/max(r,1e-3),step(.02,r)),o=vec2(425.,622.)+vec2(d.x>0.?d.x*f.x:d.x,d.y*f.y),z=min(o,800.-o);
 vec4 x=textureLod(prevMap,o/800.,-log2(s)+.5*log2(f.y))*mix(1.,smoothstep(0.,6.,min(z.x,z.y)),step(.0001,P))*step(0.,min(z.x,z.y))*smoothstep(.995,.95,max(r.x,r.y));
 x.rgb*=1.-P*(.42*exp(-d.x*d.x/1100.)+.45*exp(-max(h,0.)*8.));
 float y=clamp((t-${f3(HIT)})/${f3(overlap-HIT)},0.,1.);if(y>0.){float j=r2n(o*.021)*.7+.3*r2n(o*.055);x.rgb=mix(x.rgb,vec3(.45,.92,1.)*x.a,min(1.,y*2.6));x*=smoothstep(y*1.25-.22,y*1.25,j);}
 x*=smoothstep(-.010,.014,h);c=x+c*(1.-x.a);return r2light(c,q,t);
}`
