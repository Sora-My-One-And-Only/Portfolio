// Final Fantasy VII, second version. "Materia": a sword as broad as a door in a bed of yellow lilies under a broken floor. S O R A are slots in the blade, each filled with a stone of light;
// the two round slots by the hilt are the eyes of a rabbit, the pink ribbon tied above them its ears. One stone after another casts its spell. A single black wing takes the sword away; one lily stays.
import {TAU,lerp,clamp,S,ramp,rnd,rad,lin,sprites,chip,through} from '../kit.js'
import {table} from '../tables/rebirth.js'
export const maps={sheet:new URL('../../../assets/marks/rebirth.webp',import.meta.url).href}
export const notes={
 idea:'一把门板宽的大剑横在黄百合花床里，地板破开，光从屋顶漏下来。SORA 是剑身上的四个魔晶石孔，嵌着发绿光的玻璃，每个字母会放一种魔法：风、冰、雷、火。剑柄旁两个圆孔也嵌着魔晶石，外面压着叉形卡扣，正好是兔子的叉眼；剑上系着粉色缎带，两个环就是耳朵。STUDIO 刻在磨亮的刀刃上。',
 research:'魔晶石是凝结的魔晄，分五色，绿色的是魔法，嵌在武器的孔里才能用；破坏剑有两个孔，教堂地板下长着黄百合，粉色缎带是爱丽丝的。标志不用标题字，也不用老版的蓝色对话框，只用这几样东西：上一个标志被抽成一缕缕光，沿地面流开又落回剑孔里结成字；离场是一只黑翼从剑后张开，盖下来，散成羽毛，只剩一枝百合。',
 sources:['https://giantbomb.com/wiki/Objects/Materia','https://steelseries.com/fr-ch/blog/what-do-materia-colors-mean-final-fantasy-7-remake-300','https://finalfantasy.fandom.com/wiki/Final_Fantasy_VII_weapons','https://www.square-enix-games.com/news/final-fantasy-vii-remake-revisited-chapter-8','https://en.wikipedia.org/wiki/Aerith_Gainsborough','https://www.wikipedia.org/wiki/One_Winged_Angel']
}
export const overlap=.178,legibleAt=.380,rest=.640
const {sin,cos,min,max,abs,exp,PI,floor,hypot,ceil,atan2,sqrt}=Math
const f3=v=>Number(v).toFixed(4),mod=(a,b)=>((a%b)+b)%b,hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),back=(k,o=1.6)=>1+(o+1)*(k-1)**3+o*(k-1)**2
// ---- times. The sword falls, lands; the stones light up; in the loop each casts its spell
const FALL=.180,LAND=.272,LIT={S:.292,O:.311,R:.330,A:.349},EYES=.366,P=2.4,CAST={S:.12,O:.72,R:1.30,A:1.86},HOLD={S:.20,O:.36,R:.20,A:.26}
const BOX={S:[385,460],O:[466,460],R:[551,460],A:[640,460]},TINT={S:[70,255,150],O:[70,170,255],R:[140,96,255],A:[255,84,8]}
const spline=(p,n)=>{const o=[],g=i=>p[clamp(i,0,p.length-1)];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++){const u=j/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u)))}o.push(p[p.length-1]);return o}
const along=(l,u)=>{const x=clamp(u,0,1)*(l.length-1),i=min(l.length-2,floor(x)),k=x-i;return [lerp(l[i][0],l[i+1][0],k),lerp(l[i][1],l[i+1][1],k)]}
// ---- threads of light: from the old logo out over the floor, round, and down into the slots
const FLOW=Array.from({length:36},(_,i)=>{
 const s=i%2?1:-1,ch='SORA'[(i*7>>1)%4],r=k=>rnd(i,k),to=i>27?(i%2?[297,463]:[221,463]):[BOX[ch][0]+(r(1)-.5)*34,430+r(2)*70],e=(i>27?EYES:LIT[ch])-.012+r(3)*.022,x=s>0?1:-1
 return {l:spline([[400+(r(4)-.5)*60,628+(r(5)-.5)*70],[400+x*(110+r(6)*90),640-r(7)*36],[400+x*(255+r(8)*70),560-r(9)*110],[400+x*(230+r(10)*90),340-r(11)*120],[lerp(400+x*150,to[0],.55)+x*20,250-r(12)*70],[to[0]+x*8,330],to],9),a:max(.035,e-.215-r(13)*.05),e,w:2.2+r(14)*3.2,n:.17+r(15)*.12}
})
// ---- the plants: stalk, foot, height, mirror, flower and its size, when it comes up, lean
const PLANTS=[['sa',398,590,238,-1,'h3',.72,.301,-4],['sa',470,592,262,-1,'h1',.92,.316,-14],['sa',552,590,316,1,'h0',1.10,.328,-6],['sa',638,590,274,1,'h2',.95,.346,6],['sb',112,606,208,1,'h1',.95,.368,-2],['sb',716,602,166,-1,'h0',.80,.366,10],
 ['sc',318,654,42,1,'h3',.60,.316,0],['sc',150,650,47,-1,'h2',.80,.356,0],['sc',660,654,43,1,'h0',.68,.351,0],['sc',92,640,68,1,'h0',.94,.372,-2],['sc',712,642,74,-1,'h1',.90,.368,2]]
const TIP={sa:219,sb:118.5,sc:53}
// ---- the wing: every feather by its place on the arm, its length, and which way it points when the wing is open or shut
const ARM={in:[[168,392],[186,372],[214,372],[244,392]],open:[[176,392],[228,214],[372,146],[486,150]],shut:[[82,402],[272,340],[516,340],[706,398]]}
const PLUMES=[];for(const [n,k,l,row] of [[19,'long',1.0,0],[17,'long',.80,1],[17,'fc',1.12,2],[14,'fc',.86,3],[15,'fc',.66,4],[17,'fc',.52,5]])for(let i=0;i<n;i++){const a=(i+(row%2)*.5)/(n-(row%2?0:1));PLUMES.push({a:min(1,a),k:k==='long'?((i+row)%2?'fa':'fb'):k,l:l*(row<2?lerp(.62,1,S(a,0,.75)):1)*(.96+.08*rnd(i,row+3)),row,out:lerp(1.95,-.02,a**1.15)*(row>3?.35:1)+(row>3?-.62*(1-a)*(6-row)*.5:0)+(rnd(i,row)-.5)*.05,shut:lerp(PI/2,row>4?.12:row>3?.62:PI/2,1)+lerp(.16,-.16,a)+(rnd(i,row+9)-.5)*.10,f:i%2?1:-1,b:.415+.16*rnd(i,row+21)+.05*max(0,3-row)/3,s:rnd(i,row+31)})}
const bez=(p,u)=>{const v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;return [0,1].map(i=>a*p[0][i]+b*p[1][i]+c*p[2][i]+d*p[3][i])}
const zig=(a,b,seed,amp)=>{let l=[a,b];for(let d=0;d<5;d++){const o=[l[0]];for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],n=hypot(q[0]-p[0],q[1]-p[1]),h=(rnd(seed+d*7,i)-.5)*amp*n;o.push([(p[0]+q[0])/2-(q[1]-p[1])/n*h,(p[1]+q[1])/2+(q[0]-p[0])/n*h],q)}l=o}return l}
let cloth=[null,null]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0);if(t<.030)return
 const day=T.light,spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,glow=day?.62:1,add='lighter',calm=1-S(L,0,.10),e=first?-1:mod(now-rest,P)
 const piece=(k,x,y,sx,sy,r,a=1,mode)=>{if(a<.004)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);spr(k,a,mode);c.restore()}
 const round=(x,y,r,sx,sy,...s)=>{c.save();c.translate(x,y);c.scale(sx,sy);c.fillStyle=rad(c,0,0,r,...s);c.fillRect(-r,-r,2*r,2*r);c.restore()}
 const wisp=(P,w,s1,s2)=>{const n=P.length,l=[],r=[];for(let i=0;i<n;i++){const a=P[max(0,i-1)],b=P[min(n-1,i+1)],d=hypot(b[0]-a[0],b[1]-a[1])||1,k=i/(n-1),h=(k**1.4)*(1-max(0,(k-.90)/.10)**2)*.5;l.push([-(b[1]-a[1])/d*h,(b[0]-a[0])/d*h])}
  for(const [z,s] of [[w,s1],[w*.36,s2]]){c.fillStyle=s;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0]+l[i][0]*z,p[1]+l[i][1]*z):c.moveTo(p[0]+l[i][0]*z,p[1]+l[i][1]*z));for(let i=n-1;i>=0;i--)c.lineTo(P[i][0]-l[i][0]*z,P[i][1]-l[i][1]*z);c.fill()}}
 // ---- what blows: a breath all the time, a gust when the first stone casts, the beat of the wing
 const gust=(e>=0?S(e,CAST.S-.02,CAST.S+.10)*exp(-max(0,e-CAST.S-.14)/.20)*(1-S(e,1.1,1.5))*calm:0),beat=S(L,.02,.16)*(1-S(L,.24,.40))
 const wind=(i,k=1)=>.026*sin(now*2.3+i*1.7)+.012*sin(now*4.1+i*2.6)+k*(gust*(.17+.035*sin(now*15+i*2))+beat*(.20+.05*sin(now*22+i*2)))
 // ---- the floor and the bed, first seen where the light spreads
 const bare=S(L,.30,.52),reach=first?470*S(t,.070,.190):0,shake=(first?hit(t,LAND,.020,140)*7:0)
 const bedAt=S(L,.36,.60)*26
 if(t>.070&&L<1.01){
  c.save();c.translate(0,shake+bedAt)
  if(first&&reach<469)through(c,x=>{x.save();x.translate(400,612);x.scale(1,.42);x.fillStyle=rad(x,0,0,reach,[0,'#000'],[.72,'rgba(0,0,0,.96)'],[1,'rgba(0,0,0,0)']);x.fillRect(-reach,-reach,2*reach,2*reach);x.restore()},x=>sprites(x,img,table)('bed'))
  else if(bare<=0){spr('bed');spr('shade',.95*(first?S(t,LAND-.03,LAND):1))}
  else{const r=lerp(480,66,S(L,.30,.58));through(c,x=>{x.save();x.translate(400,622);x.scale(1,.55);x.fillStyle=rad(x,0,0,r,[0,'#000'],[.5,'rgba(0,0,0,.95)'],[1,'rgba(0,0,0,0)']);x.fillRect(-r,-r,2*r,2*r);x.restore()},x=>sprites(x,img,table)('bed'))}
  c.restore()
  const pool=first?S(t,.050,.120)*(1-S(t,.220,.380)):0;if(pool>.01){c.save();c.globalCompositeOperation=add;round(400,618,lerp(120,330,S(t,.05,.19)),1,.24,[0,day?`rgba(20,190,120,${.42*pool})`:`rgba(120,255,190,${.62*pool})`],[.5,`rgba(20,190,120,${.26*pool})`],[1,'rgba(10,120,80,0)']);c.restore()}
 }
 // ---- one plant: it shoots up, opens, and leans with the wind
 const plant=(i)=>{
  const [k,x,y,h,m,f,s,d,ln]=PLANTS[i],g=first?ramp(t,d,d+.115):1;if(g<=0)return;const rise=back(1-(1-g)**2.2,1.1),low=i<6?S(L,.17+.012*i,.31):0,a=1-S(L,i<6?.27:.34,i<6?.36:.46);if(a<.01)return
  const w=wind(i)+low*(i===4?.5:.28),H=h*(.10+.90*rise)*(1-.82*low),sy=H/TIP[k],sw=clamp(h/TIP[k],.75,1.15)*(.5+.5*min(1,rise))
  c.save();c.globalAlpha=a;c.translate(x,y+shake*.5);c.save();c.transform(m*sw,0,-w,sy,0,0);c.translate(0,0);spr(k);c.restore()
  // the shear moves the tip by w * the height of the picture, the flower rides on it
  const X=m*6*sw+w*TIP[k]+ln*rise*.0,Y=-TIP[k]*sy,o=first?ramp(g,.34,.98)*4.2:9,n=min(4,floor(o)),z=s*(.55+.45*S(g,.25,1)),face=(q,b)=>{if(b<.01)return;c.save();c.translate(X,Y);c.rotate(w*.9*(.6+.4*s)+.05*sin(now*1.9+i));c.scale(m*z,z);spr(q,b);c.restore()}
  if(first&&n<4){face('o'+n,1);face(n<3?'o'+(n+1):f,S(o-n,.35,1))}else face(f,1);c.restore()
 }
 // ---- how the wing stands, and which side of the sword it is on
 const grow=S(L,.0,.17),wing=front=>{
  if(L<=0||L>=1)return
  for(const p of PLUMES){
   const q=S(L,.185+.045*p.a,.335+.045*p.a),f=q>.5;if(f!==front)continue;const up=clamp((grow*1.35-(1-p.a)*.35),0,1),A=bez(ARM.in,p.a),B=bez(ARM.open,p.a),C=bez(ARM.shut,p.a),loose=max(0,L-p.b),X0=lerp(lerp(A[0],B[0],up),C[0],q),Y0=lerp(lerp(A[1],B[1],up),C[1]+(p.row>3?-18:p.row>1?-6+(3-p.row)*16:p.row*-10),q)
   const out=lerp(1.5,p.out,up)+.05*sin(now*9+p.a*5)*grow*(1-q),r0=lerp(out,p.shut,q),turn=1-.70*sin(PI*q),size=p.l*lerp(.34,1,up)*lerp(1,1.06,q)*turn
   const sway=sin(loose*17+p.s*TAU)-sin(p.s*TAU),x=X0+loose*110*(p.s-.5)-loose*(X0-400)*.35+sway*30*S(loose,0,.1),y=Y0+loose*230*(.6+.8*p.s)+420*loose*loose,r=r0+S(loose,0,.22)*((p.s-.5)*2.6+.5*sway),len=(p.k==='fc'?112:p.k==='fa'?312:252)*size,ex=x+cos(r)*len,ey=y+sin(r)*len,edge=min(x,ex,800-x,800-ex,800-y,800-ey),a=S(grow,.02,.14)*(1-S(loose,.10+.10*p.s,.24+.14*p.s))*S(edge,12,62)
   piece(p.k,x,y,size,size*p.f*lerp(1,.92,q),r,a)
  }
 }
 wing(false);for(let i=0;i<6;i++)plant(i)
 // ---- the ends of the ribbon stream out behind the sword
 const knot=first?back(S(t,.354,.386)):1,tied=1-S(L,.20,.33),tails=first?S(t,.366,.446):1
 if(knot>.02&&tied>.01&&t>.354)for(const i of [0,1]){
  const q=table.tail,fw=q[6],fh=q[7],ln=(i?.86:1.06)*fw,W=ceil(210*u),H=ceil(130*u);let v=cloth[i];if(!v||v.width!==W||v.height!==H){v=cloth[i]=document.createElement('canvas');v.width=W;v.height=H}
  const g=v.getContext('2d'),n=56,amp=(1+1.3*gust+1.2*beat),w=now*5.2+i*2.1,bend=s=>s**1.2*(13*sin(w-s*4.6)+4*sin(w*1.7-s*9))*amp+(i?30:-14)*s-(i?10:22)*s*s;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.setTransform(u,0,0,u,200*u,65*u)
  for(let j=n-1;j>=0;j--){const s=(j+.5)/n;if(s>tails)continue;const y=bend(s),dy=(bend(s+.02)-bend(s-.02))/.04/ln;g.save();g.translate(-s*ln,y);g.rotate(-dy*.72);const z=i?.80:.92;g.drawImage(img,q[0]+q[2]*(1-(j+1)/n),q[1],q[2]/n,q[3],-ln/n/2-1.6,-fh*z/2,ln/n+3.2,fh*z);g.restore()}
  g.globalCompositeOperation='source-atop';g.setTransform(1,0,0,1,0,0);const G=g.createLinearGradient(200*u,0,(200-ln)*u,0);for(let j=0;j<=10;j++){const s=j/10,l=cos(w-s*4.6)*.7+.3*cos(w*1.7-s*9);G.addColorStop(s,l>0?`rgba(255,226,236,${(.34*l*s**.5).toFixed(3)})`:`rgba(74,6,34,${min(.6,-.50*l*s**.5+.10).toFixed(3)})`)}g.fillStyle=G;g.fillRect(0,0,W,H)
  c.save();c.globalAlpha=tied;c.translate(246,351+shake*.4);c.rotate(i?-.02:.06);c.drawImage(v,-200,-65,W/u,H/u);c.restore()
 }
 // ---- petals torn off by the gust sink behind the blade
 if(e>=0)for(let i=0;i<5;i++){const b=e-.20-.035*i,H=PLANTS[[1,2,3,2,1][i]];if(b<=0||b>1.7)continue;const X=H[1]+H[4]*6+30+b*(90+60*rnd(i,3))*exp(-b*.35)+15*sin(b*5+i),Y=H[2]-H[3]+(64+22*rnd(i,4))*b*(1+.25*b)+9*sin(b*7+i*2);piece('pt'+i%2,X,Y,.62+.2*rnd(i,5),(.62+.2*rnd(i,5))*(.55+.45*cos(b*6+i)),b*2.6+i,S(b,0,.06)*(1-S(b,1.2,1.65))*(1-S(X,690,738))*calm)}
 // ---- the sword
 const fall=ramp(t,FALL,LAND),there=t>FALL&&L<.420,drop=-860*(1-fall**1.75),spin=-2.35*(1-fall)**1.15,jolt=first?hit(t,LAND,.018,150):0
 const carried=f=>{c.save();c.translate(0,drop+jolt*3+shake*.3);c.translate(430,474);c.rotate(spin+jolt*.010);c.translate(-430,-474);f();c.restore()}
 const charge=k=>{const E=CAST[k];return e<0?0:S(e,E-.17,E-.01)*(1-S(e,E+HOLD[k],E+HOLD[k]+.17))*calm}
 if(there){
  if(fall<1)for(let i=8;i>0;i--){const f=ramp(t-i*.0021,FALL,LAND);c.save();c.translate(0,-860*(1-f**1.75));c.translate(430,474);c.rotate(-2.35*(1-f)**1.15);c.translate(-430,-474);spr('sw',.20-.018*i);c.restore()}
  const off=1-S(L,.10,.34);let sum=0
  const dark=S(L,.265,.345)
  carried(()=>{
   if(dark>=1){through(c,x=>sprites(x,img,table)('sw'),x=>{x.fillStyle='#07090f';x.fillRect(40,340,720,262)});return}
   spr('sw')
   for(const k of 'SORA'){
    spr('g'+k);const i='SORA'.indexOf(k),b=(first?S(t,LIT[k],LIT[k]+.014)*(.86+1.0*exp(-max(0,t-LIT[k]-.014)/.030)):.86+.09*(sin(now*2.4-i*1.1)-sin(rest*2.4-i*1.1)*exp(-(now-rest)*4)))*off,h=charge(k),f=now*1.7+i*1.9;sum+=b;if(b<.01)continue
    for(let j=0;j<3;j++)spr(`l${j}${k}`,min(1,b*(1-S(h,0,.55))*max(0,cos(f-j*TAU/3)+.5)/1.5*.78),add)
    spr('h'+k,min(1,b*(1-S(h,0,.55))*(.24+.05*sin(now*2-i)))*glow,add)
    if(h>.01){const [R,Q,B]=TINT[k];through(c,x=>sprites(x,img,table)('l0'+k),x=>{x.fillStyle=`rgba(${R},${Q},${B},${min(1,S(h,.38,1)*.80).toFixed(3)})`;x.fillRect(300,340,460,240)},add);c.save();c.globalCompositeOperation=add;round(BOX[k][0],BOX[k][1],104,.8,1,[0,`rgba(${R},${Q},${B},${(.26*h*glow).toFixed(3)})`],[.5,`rgba(${R},${Q},${B},${(.10*h*glow).toFixed(3)})`],[1,`rgba(${R},${Q},${B},0)`]);c.restore()}
   }
   const any=max(charge('S'),charge('O'),charge('R'),charge('A')),ey=(first?S(t,EYES,EYES+.014)*(.8+.9*exp(-max(0,t-EYES-.014)/.03)):.80+.10*sin(now*2.4)-.10*sin(rest*2.4)*exp(-(now-rest)*4)+.35*any)*off
   spr('eyes_g',min(1,ey),add);if(ey>.01)for(const x of [221,297]){c.save();c.globalCompositeOperation=add;round(x,463,52,1,1,[0,`rgba(40,240,160,${(.22*ey*glow).toFixed(3)})`],[1,'rgba(20,160,110,0)']);c.restore()}
   spr('sw_l',min(1,sum/4*.40),add)
   // light runs along the steel
   const s=first?ramp(t,.445,.560):e>=0?ramp(e,.40,.66):0;if(s>0&&s<1&&L<=0){const x=lerp(120,860,s);through(c,x=>sprites(x,img,table)('sw'),q=>{q.fillStyle=lin(q,x-44,0,x+44,26,[0,'rgba(255,255,255,0)'],[.42,'rgba(214,236,255,.30)'],[.5,'rgba(255,255,255,.80)'],[.58,'rgba(214,236,255,.30)'],[1,'rgba(255,255,255,0)']);q.fillRect(44,340,714,260)},add)}
   if(dark>0){for(const k of 'SORA')void k;c.save();c.globalAlpha=dark;through(c,x=>{const p=sprites(x,img,table);p('sw')},x=>{x.fillStyle='#07090f';x.fillRect(40,340,720,262)});c.restore()}
  })
 }
 // ---- the ears
 if(knot>.02&&tied>.01&&t>.354){
  const a=first?back(S(t,.370,.422),2.1):1,b=first?back(S(t,.386,.442),2.1):1,w=wind(3,1.0)*1.1,down=S(L,.20,.33)
  c.save();c.translate(0,shake*.4)
  for(const [k,x,y,g,r] of [['earR',275,351,b,(1-min(1,b))*1.3+w*.95+.012*sin(now*3.1)+down*1.5],['earL',243,351,a,-(1-min(1,a))*1.3+w*.8+.012*sin(now*2.7+1)-down*1.2]]){c.save();c.translate(x,y);c.rotate(r);c.scale(max(.05,.35+.65*g),max(.04,g)*(1-.55*down)*(1+.012*sin(now*2.6+x)));c.translate(-x,-y);spr(k,tied);c.restore()}
  c.translate(259,349);c.scale(knot,knot);c.translate(-259,-349);spr('knot',tied);c.restore()
 }
 if(t>.075&&L<.50&&(!first||reach>380)){c.save();c.globalAlpha=(first?S(t,.17,.20):1)*(1-S(L,.34,.46));c.translate(0,shake);c.translate(0,590);c.transform(1,0,-wind(9,.8)*.9,1,0,0);c.translate(0,-590);spr('tufts',1);c.restore()}
 for(let i=6;i<11;i++)plant(i)
 // ---- earth thrown up by the blow
 if(first&&t>LAND&&t<LAND+.2){const a=t-LAND;for(let i=0;i<13;i++){const x=190+rnd(i,1)*520,vx=(x-440)*1.4+(rnd(i,2)-.5)*260,vy=-(330+rnd(i,3)*620),y=592+vy*a*2.4+17000*a*a;if(y<640)piece('cl'+i%3,x+vx*a*1.6,y,.8+rnd(i,4)*.8,.8+rnd(i,4)*.8,i+a*(20+i),(1-S(y,612,640))*S(400-abs(x+vx*a*1.6-400),40,80))}
  for(let i=0;i<6;i++){const x=200+i*98,s=S(a,0,.12);c.save();round(x+(x-440)*.35*s,606-16*s,34+46*s,1.5,.62,[0,`rgba(150,128,108,${.34*(1-S(a,.02,.17))})`],[1,'rgba(150,128,108,0)']);c.restore()}}
 // ---- the threads of light
 if(first&&t<.42){c.save();c.globalCompositeOperation=add;for(const f of FLOW){const k=(t-f.a)/(f.e-f.a);if(k<=0||k>1+f.n)continue;const q=k<.5?2*k*k*.9+.1*k:1-(1-k)*(1-k)*1.8-.0,h=min(1,k<1?.35*k+.65*q:1),o=max(0,min(1,k<1?h-f.n*S(k,0,.35):h-f.n+(k-1)));if(h-o<.004)continue;const l=[];for(let j=0;j<15;j++)l.push(along(f.l,lerp(o,h,j/14)));const a=S(k,0,.08)*(day?.8:1);wisp(l,f.w*5.2,day?`rgba(10,170,104,${.10*a})`:`rgba(30,220,140,${.13*a})`,'rgba(0,0,0,0)');wisp(l,f.w*2.3,day?`rgba(10,170,104,${.42*a})`:`rgba(40,230,150,${.42*a})`,day?`rgba(60,220,150,${.8*a})`:`rgba(214,255,236,${.92*a})`)}c.restore()}
 // ---- the four spells
 if(e>=0&&calm>.01){
  const q=k=>e-CAST[k],flare=(k,a)=>{const [R,Q,B]=TINT[k];through(c,x=>sprites(x,img,table)('sw'),x=>{const [X]=BOX[k];x.fillStyle=rad(x,X,376,190,[0,`rgba(${R},${Q},${B},${a.toFixed(3)})`],[.45,`rgba(${R},${Q},${B},${(a*.34).toFixed(3)})`],[1,`rgba(${R},${Q},${B},0)`]);x.fillRect(X-190,350,380,250)},add)}
  let a=q('S');if(a>-.02&&a<.52){                         // wind: a ring of green round the first letter, then a gust across the bed
   c.save();c.globalCompositeOperation=add;const m=S(a,-.02,.05)*(1-S(a,.22,.40))*calm*(day?.8:1)
   for(let i=0;i<7;i++){const l=[],R=lerp(50,136,S(a,0,.36))*(.72+.09*i),w=a*13+i*TAU/7*3;for(let j=0;j<16;j++){const z=w+j*.13,r=R*(1-.012*(15-j));l.push([385+cos(z)*r,500-23*i+sin(z)*r*.26])}wisp(l,12,`rgba(40,235,140,${(.56*m).toFixed(3)})`,`rgba(200,255,224,${(.85*m).toFixed(3)})`)}
   for(let i=0;i<9;i++){const b=(a-.05-.022*i)/.26;if(b<=0||b>=1)continue;const y=322+rnd(i,5)*150-20*i%30,x=300+b*620*(.8+.4*rnd(i,6)),n=120+rnd(i,7)*110,l=[];for(let j=0;j<14;j++){const X=x-n*(1-j/13);l.push([X,y+16*sin(X*.013+i)-26*S(X,430,760)])}const v=sin(PI*b)**.8*calm*glow*(1-S(x,640,745));wisp(l,5,`rgba(60,230,150,${(.34*v).toFixed(3)})`,`rgba(214,255,232,${(.62*v).toFixed(3)})`)}c.restore()}
  a=q('O');if(a>-.02&&a<.95){                              // ice grows out of the back of the blade, holds, breaks
   const g=back(S(a,0,.060),1.5),cr=S(a,.40,.43),m=S(a,-.02,.03)*(1-S(a,.10,.55))*calm;if(m>.01)flare('O',.30*m*glow)
   if(a>0&&cr<1){c.save();c.beginPath();c.rect(330,200,260,177);c.clip();piece('ice',466-400,377-400,1,1,0,0);c.translate(466,378);c.scale(.55+.45*g,g);c.translate(-400,-404);spr('ice',calm*(1-cr));const f=exp(-max(0,a-.03)/.05);if(f>.02)spr('ice',f*.42*calm,add);c.restore()}
   c.save();c.globalCompositeOperation=day?'source-over':add;round(466,372,118,1,.42,[0,`rgba(${day?'150,200,235':'190,232,255'},${(.20*m).toFixed(3)})`],[1,'rgba(120,190,255,0)']);c.restore()
   const b=a-.40;if(b>0)for(let i=0;i<13;i++){const x=466+(rnd(i,1)-.5)*76,y=366-rnd(i,2)*70,X=x+(x-466)*b*3.4+(rnd(i,3)-.5)*60*b,Y=y-(70+130*rnd(i,4))*b*1.6+1150*b*b;piece('sh'+i%3,X,Y,.42+.55*rnd(i,5),.42+.55*rnd(i,5),i*1.3+b*(rnd(i,6)-.5)*22,(1-S(Y,560,612))*(1-S(b,.36,.54))*calm)}}
  a=q('R');if(a>-.01&&a<.60){                               // lightning strikes the back of the blade and crawls along it
   const k0=a>=0&&a<.16?exp(-a/.034):0,k1=a>=.085?exp(-(a-.085)/.045):0,f=min(1,k0+k1)*calm,bolt=(p,q,s,w,v)=>{const l=zig(p,q,s,.62);for(const [z,r] of [[w*4.4,`rgba(${day?'96,70,235':'130,96,255'},${(.26*v).toFixed(3)})`],[w*1.9,`rgba(${day?'110,86,250':'176,156,255'},${(.62*v).toFixed(3)})`],[w*.75,`rgba(${day?'150,132,255':'246,242,255'},${v.toFixed(3)})`]]){c.strokeStyle=r;c.lineWidth=z;c.beginPath();l.forEach((o,i)=>i?c.lineTo(...o):c.moveTo(...o));c.stroke()}return l}
   c.save();c.globalCompositeOperation=day?'source-over':add;c.lineJoin='round';c.lineCap='round'
   for(const [v,s,x] of [[k0,3,592],[k1,11,520]])if(v>.03){const l=bolt([x,58],[551,373],s,3.2,min(1,v*1.1)*calm);for(const [i,X,Y] of [[9,-78,74],[15,66,70],[21,-40,52]])bolt(l[i],[l[i][0]+X*(s>5?-1:1),l[i][1]+Y],s+i,1.5,v*.8*calm)}
   const w=S(a,0,.02)*(1-S(a,.26,.48))*calm;if(w>.02)for(let i=0;i<4;i++){const j=floor(a*16)+i*5,x=551+(rnd(j,1)-.5)*210,X=x+(rnd(j,2)-.5)*120;bolt([x,373+rnd(j,5)*6],[clamp(X,350,684),376+rnd(j,3)*rnd(j,4)*150],j+40,1.1,w*.75)}
   c.restore();if(f>.01||w>.02)flare('R',min(.5,f*.42+w*.16)*glow);if(f>.01){c.save();c.globalCompositeOperation=add;round(551,356,230,1,.9,[0,`rgba(176,156,255,${(.22*f*glow).toFixed(3)})`],[1,'rgba(120,90,255,0)']);c.restore()}}
  a=q('A');if(a>-.02&&a<.62){                              // fire bursts over the last letter
   const m=S(a,-.01,.05)*(1-S(a,.16,.50))*calm;flare('A',.52*m*glow)
   for(const [x,s,d,r] of [[560,.62,.055,-.12],[676,.66,.040,.14],[624,1.12,0,0]]){const b=(a-d)/.42;if(b<=0||b>=1)continue;const f=5*b**.8,i=min(4,floor(f));c.save();c.translate(x,376);c.rotate(r);c.scale(s,s);c.globalAlpha=calm*(1-S(b,.72,1));spr('b'+i,i>3?1-(f-i)*.5:1);spr('b'+(i+1),f-i);if(!day&&b<.6)spr('b'+i,.16*(1-b/.6),add);c.restore()}
   c.save();c.globalCompositeOperation=add;round(622,350,210,1,.85,[0,`rgba(255,150,50,${(.26*m*glow).toFixed(3)})`],[1,'rgba(255,90,10,0)']);c.restore()}
 }
 // ---- the lily that stays, in the last of the light
 if(L>.36){const g=S(L,.36,.52),w=.05*sin(now*2.3)*(1-S(L,.80,1));c.save();c.translate(396,672);c.globalAlpha=S(L,.36,.42);c.save();c.transform(1,0,-w,(.35+.65*g)*1.12,0,0);spr('sc');c.restore();c.translate(6+w*53,-59*(.35+.65*g));c.rotate(w);c.scale(.80,.80);spr('h0');c.restore()}
 wing(true)
}
export const shader=`
float b2n(vec2 p){
 vec2 g=floor(p),f=p-g;f=f*f*(3.-2.*f);vec4 a=vec4(g.x,g.x+1.,g.x,g.x+1.),b=vec4(g.y,g.y,g.y+1.,g.y+1.),x=fract(a*.1031),y=fract(b*.1030),z=fract(a*.0973),d=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
 vec4 h=fract((x+y+2.*d)*(z+d));vec2 m=mix(h.xz,h.yw,f.x);return mix(m.x,m.y,f.y);
}
vec4 b2light(vec4 c,vec2 q,float t){
 float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.),on=smoothstep(.415,.610,t);
 // a shaft of light falls through the hole in the roof; when the wing has gone, what is left of it rests on the lily
 vec2 A=mix(vec2(640.,-60.),vec2(470.,300.),smoothstep(.30,.62,L)),d=mix(vec2(-.300,.954),vec2(-.18,.984),smoothstep(.30,.62,L)),r=q-A;float s=dot(r,d),x=dot(r,vec2(d.y,-d.x)),w=mix(70.+.15*s,18.+.16*s,smoothstep(.30,.62,L));
 float ray=.52+.62*b2n(vec2(x/w*3.1+now*.16,now*.21))+.22*b2n(vec2(x/w*8.-now*.22,3.));
 float beam=exp(-x*x/(w*w))*smoothstep(0.,200.,s)*(1.-smoothstep(430.,740.,s))*ray*on*mix(1.,.80,smoothstep(.20,.60,L)),e=smoothstep(0.,56.,min(min(q.x,q.y),min(800.-q.x,800.-q.y)));
 c.rgb*=1.+.30*beam;vec3 g=(light?vec3(.105,.098,.050):vec3(.150,.146,.112))*beam*e;c.rgb=min(c.rgb,vec3(c.a));c.rgb+=g*(1.-c.rgb);c.a=max(c.a,max(c.r,max(c.g,c.b)));return min(c,1.);
}
float b2rim(vec2 uv){vec2 e=min(uv,1.-uv);return smoothstep(0.,.030,min(e.x,e.y));}
vec4 b2glow(vec2 uv){vec4 c=textureLod(liveMap,uv,0.);if(!light){vec3 b=textureLod(liveMap,uv,3.2).rgb*.55+textureLod(liveMap,uv,4.6).rgb*.45;c.rgb+=max(b-.42,0.)*.30;c.a=max(c.a,max(c.r,max(c.g,c.b)));c=min(c,1.);}return c*b2rim(uv);}
vec4 rebirthLayer(sampler2D tex,vec2 uv,float t){return b2light(b2glow(uv),uv*800.,t);}
vec4 rebirthCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 c=b2glow(uv);
 // the old logo is spun out into threads: every fifth of a line goes its own way, thinner and brighter the farther it is drawn
 float A=smoothstep(.012,.120,t),y=q.y-.16*abs(q.x-400.)*A*A+A*(7.*sin(q.x*.0125+t*26.)+3.*sin(q.x*.031-t*40.)),j=floor(y/5.),h=fract(sin(j*91.7)*4375.5),v=fract(y/5.)-.5,g=max(0.,t-.012-.074*h)/.060,s=mod(j,2.)<.5?1.:-1.;
 float D=g*g*330.,Z=1.+2.2*g*g,X=400.+(q.x-400.-s*D)/Z,w=mix(.62,.085,smoothstep(.0,.42,g)),m=mix(1.,smoothstep(w,w-.10-.10*smoothstep(0.,.3,g),abs(v)),step(.0001,g));
 vec4 o=textureLod(prevMap,vec2(X,mix(q.y,(j+.5+v)*5.,A))/800.,log2(Z)*.6)*step(0.,X)*step(X,800.);float u=smoothstep(.03,.55,g),a=max(o.r,max(o.g,o.b));
 vec3 thread=(light?vec3(.05,.62,.38):vec3(.42,1.,.74))*o.a*(.95+.75*a);o.rgb=mix(o.rgb,min(thread,vec3(1.)),u);o.a=mix(o.a,max(o.a*.55,max(o.r,max(o.g,o.b))),u);o*=m*(1.-smoothstep(.95,1.50,g))*mix(1.,smoothstep(0.,30.,min(min(q.x,800.-q.x),min(q.y,800.-q.y))),smoothstep(0.,.25,g));
 o.rgb=min(o.rgb,vec3(o.a));c=o+c*(1.-o.a);return b2light(c,q,t);
}`
