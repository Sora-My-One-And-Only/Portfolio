// It Takes Two, second version: two dolls, one whittled from limewood, one kneaded from modelling clay. Each has one ear, half a nose, one tooth, half a bow tie; nose to nose they are one rabbit seen from the front, and the two ears are the halves of a horseshoe magnet. Every letter takes two as well: a wooden piece and a clay piece that hold each other. STUDIO is printed on a steel tape.
// Modelled in Blender (paint/pair2_set.py) with carved limewood and thumb-printed clay painted by GPT.
import {clamp,lerp,ramp,S,out,back,since,rad,lin,rnd,sprites} from '../kit.js'
import {table} from '../tables/pair.js'
export const maps={sheet:new URL('../../../assets/marks/pair.webp',import.meta.url).href}
export const notes={
 idea:'两只兔子玩偶，一只是椴木削的，一只是橡皮泥捏的。每只都只有一只耳朵、半个鼻子、一颗门牙、半个领结；鼻尖碰到一起，正好拼成一张正面的兔子脸，两只耳朵也合成一块马蹄形磁铁。SORA 的每个字母都由一块木头和一块橡皮泥互相搭着，少一块就不成字；A 的横杠是一根钉穿两边的铁钉。STUDIO 印在卷尺上。',
 research:'这款游戏讲的是一对闹离婚的夫妻变成了两个玩偶，一个是木头的，一个是黏土的，只有两个人一起才走得下去。所以这里什么都要两半才完整：循环里他们会赌气背过身去，偷看对方，再被磁铁吸回来。进场是万花筒，离场是收进雪花球，这两样东西在游戏里都有。玩偶的样子、字形和磁铁耳朵都是自己设计的，没有照游戏里的人物，也没有照原来的标题。',
 sources:['https://www.ea.com/games/it-takes-two','https://store.steampowered.com/app/1426210/It_Takes_Two/']
}
export const overlap=.256
export const legibleAt=.540
export const rest=.640
const {sin,cos,PI,abs,min,max,exp,pow,floor,hypot}=Math,TAU=PI*2
const hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w),knock=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*abs(sin((t-a)*w)),bump=(m,a,b)=>m<=a||m>=b?0:sin(PI*(m-a)/(b-a))
const MID={S:[131,676],O:[294,676],R:[466,676],A:[644,676]},ALL='SORA'
// ---- how they stand. turn: 0 nose to nose ... 8 back to back; s: -1 wood, 1 clay
const BONK=.412,CLAP=[.442,.468,.494,.520],MEET=1.60
const turnIn=(t,s)=>8*(1-S(t,.278+(s>0?.014:0),.374+(s>0?.014:0))),gapIn=t=>54*(1-pow(ramp(t,.322,BONK),2.3))+7*knock(t,BONK,.020,75)
const turnOf=(e,s)=>{if(e<0||e>2)return 0;const o=s<0?0:.04,home=S(e,1.41+o*.3,1.57),peep=s<0?S(e,.60,.71)*(1-S(e,.84,.92)):S(e,.95,1.06)*(1-S(e,1.13,1.21));return max(0,(8*S(e,.13+o,.31+o)-2*peep-2*S(e,1.25+o,1.35+o))*(1-home))}
const gapOf=e=>e<0||e>2.3?0:lerp(22,46,S(e,.14,.32))*out(ramp(e,0,.06))*(1-pow(ramp(e,1.44,MEET),2.4))+8*knock(e,MEET,.055,27)
const globe=L=>{const a=S(L,.03,.33),b=S(L,.30,.66),f=ramp(L,.36,.66),h=ramp(L,.66,.81),i=ramp(L,.81,.89);return [lerp(lerp(520,300,a),46,b),lerp(lerp(400,384,a),604,f*f)-26*4*h*(1-h)-7*4*i*(1-i)]}
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),day=T.light,L=ramp(t,rest,1),first=t<rest,w=first?0:now-rest,calm=1-S(L,0,.10),left=now-(L>0?t-rest:0),lw=first?0:left-rest,sway=(f,p)=>(sin(w*f+p)-sin(p))*calm
 if(t<.045)return
 const e=first?-1:since(lw,.22,2.9),back_=1-S(L,0,.17)
 const turn=s=>first?turnIn(t,s):turnOf(e,s)*back_,gap=first?gapIn(t):gapOf(e)*back_
 // ---- leaving: all of it stands in a ball of glass that gets smaller
 const [R,Y]=globe(L),k=R/520
 if(L>0){
  const a=1-S(R,320,420);c.save()
  if(a>.003){c.globalAlpha=a;c.beginPath();c.arc(400,Y,R,0,TAU);c.fillStyle=day?lin(c,0,Y-R,0,Y+R,[0,'#a9cbea'],[.55,'#d9eaf7'],[1,'#f3f8fd']):lin(c,0,Y-R,0,Y+R,[0,'#0f1c3c'],[.6,'#26406e'],[1,'#4a6b9c']);c.fill()}
  c.restore();c.save();c.translate(400,Y);c.scale(k,k);c.translate(-400,-400)
 }
 // ---- small things that fly off when they bump
 const burst=(x,y,age,n,seed,pw=1)=>{if(age<=0||age>=.34)return;for(let i=0;i<n;i++){const r=rnd(seed,i),q=rnd(seed+7,i),v=(130+420*q)*pw,an=-PI/2+(r-.5)*2.7,X=x+cos(an)*v*age*1.5,Y=y+sin(an)*v*age*1.35+2050*age*age,s=(.42+.5*rnd(seed+3,i))*(1-S(age,.20,.34)),wood=i%2,j=wood?floor(q*2.99):floor(q*1.99),cx=wood?360+40*j:490+30*j;if(s<=.01)continue;c.save();c.translate(X,Y);c.rotate(r*6+(q-.5)*46*age);c.scale(s,s);c.translate(-cx,-400);spr((wood?'chip':'crumb')+j);c.restore()}}
 // ---- the two of them
 const lean=first?-.05*bump(t,.336,BONK)+.040*hit(t,BONK,.026,62):e<0?0:(.075*S(e,0,.05)*(1-S(e,.10,.30))+.030*S(e,.30,.42)*(1-S(e,1.34,1.48))-.05*bump(e,1.45,MEET)+.07*hit(e,MEET,.07,25))*back_
 const squash=first?hit(t,BONK,.026,62):hit(e,MEET,.06,26),pair=.0125*sway(2.15,.3)
 const view=(n,a)=>{const b=min(16,a*2),i=floor(b+1e-6),f=b-i,key=j=>(j%2?'h':'v')+n+(j>>1);spr(key(i));if(f>.02&&i<16)spr(key(i+1),S(f,.12,.88))}
 const doll=(s,head)=>{const n=s<0?'L':'R',X=400+80*s,a=turn(s),o=s<0?0:.04,hop=first?16*bump(t,.278+(s>0?.014:0),.374+(s>0?.014:0)):e<0?0:(13*bump(e,.13+o,.31+o)+11*bump(e,1.41+o*.3,1.57))*back_,hm=e<0?0:(hit(e,s<0?.37:.48,.055,34)-.7*hit(e,s<0?.92:1.21,.05,34))*back_
  c.save();c.translate(X+gap*s,690-hop);c.rotate(s*lean);c.scale(1+.035*squash,1-.030*squash);c.translate(-X,-690)
  if(!head)spr('body'+n);else{c.translate(X,466-6*hm);c.rotate(-s*.045*hm+.010*s*sway(3.1,s*.9));c.scale(1-.045*squash+.004*sway(3.3,0),1+.040*squash-.006*sway(3.3,0));c.translate(-X,-466);view(n,a)}
  c.restore()}
 c.save();c.translate(400,690);c.rotate(pair);c.translate(-400,-690);doll(-1,0);doll(1,0)
 // what lies in shade behind the letters
 c.save();c.globalCompositeOperation='source-atop';c.fillStyle=lin(c,0,470,0,600,[0,'rgba(6,5,12,0)'],[1,'rgba(6,5,12,.42)']);c.fillRect(150,470,500,260);c.restore()
 doll(-1,1);doll(1,1)
 // ---- paper clips on the end of the folded ear
 const tip=(q,s)=>first?486+gapIn(q)+67*cos(turnIn(q,1)*PI/8):486+(e<0?0:gapOf(q)*back_)+67*cos(turnOf(q,1)*back_*PI/8),q0=first?t:e,TX=tip(q0),drag=clamp((TX-tip(q0-(first?.012:.03)))*.014,-.7,.7)
 {let x=TX+(first?0:66*s0(lean)),y=122+(first?0:0),a=0;for(let i=0;i<3;i++){const f=first?ramp(t,.470+.024*i,.512+.024*i):1;if(f<=0)break;a+=drag*(1-.18*i)+.050*sway(3.4-.3*i,i*.8)+.035*sway(5.1,i*1.7)+(first?.30*hit(t,.512+.024*i,.030,70):.10*hit(e,MEET+.03*i,.10,24)*back_)
  const g=1-out(f),X=x+190*g,Y=y-60*g*(1-g)*4*.5+70*g;c.save();c.translate(X,Y);c.rotate(a+2.4*g);c.scale(.80,.80);c.translate(-400,-396);spr('clip');c.restore();x-=sin(a)*30;y+=cos(a)*30}}
 c.restore()
 // ---- letters: every one of them needs two
 const part=i=>first?0:e<0?0:back_*(9.5*S(e,.15+.02*i,.30+.02*i)*(1-pow(ramp(e,MEET-.08+.04*i,MEET+.04+.04*i),2.4))+4*knock(e,MEET+.04+.04*i,.05,30))
 const piece=(ch,i,n)=>{const s=n===1?-1:1,[mx,my]=MID[ch],j=i*2+(n-1);let x=0,y=0,r=0
  if(first){const o=s<0?i:3-i,ax=400+s*(292-44*(o%2)+10*sin(t*26+j))-mx,ay=168+142*o+9*sin(t*22+j*2)-(my-88),q=S(t,.262+.014*i,CLAP[i]-.036),b=pow(ramp(t,CLAP[i]-.042,CLAP[i]),2.2);x=lerp(ax,s*(j===0||j===7?34:70),q)*(1-b)+s*5*knock(t,CLAP[i],.020,80);y=lerp(ay,-22,S(q,0,.72))*(1-b);r=lerp((rnd(j,3)-.5)*3+s*(t-.06)*7,s*.30,q)*(1-b)+s*.05*hit(t,CLAP[i],.022,85)}
  else{const d=part(i);x=s*d;r=s*(.0030*d+.010*sway(2.6+.14*i,i*1.3+(n-1)*.7));y=-.35*d}
  c.save();c.translate(mx+x,my-88+y);c.rotate(r);c.translate(-mx,-(my-88));spr(ch+n);if(n===1)spr(ch+3,near(i));c.restore()}
 const near=i=>first?S(t,CLAP[i]-.016,CLAP[i]):1-clamp(part(i)/9,0,1)
 {const f=first?ramp(t,.528,.552):1;if(f>0){const sh=first?hit(t,.552,.022,130):hit(e,MEET+.16,.05,40)*back_;c.save();c.translate(644-400*(1-f),617);c.rotate(.028*sh);c.translate(-644,-617);spr('nail');c.restore()}}
 for(let i=0;i<4;i++){piece(ALL[i],i,1);piece(ALL[i],i,2)}
 // ---- the steel tape
 {const f=first?ramp(t,.520,.592):1,o=first?back(ramp(t,.478,.530),1.8):1,run=first?1-(1-f)*(1-f)+.018*hit(t,.592,.014,120):1,x=-(1-run)*492,q=(first?1.2*hit(t,.592,.02,110):0)+(e<0?0:1.6*hit(e,MEET+.02,.09,34)*back_)
  if(o>.01){if(f>0){c.save();c.beginPath();c.rect(170,640,640,130);c.clip();c.translate(x,0);c.translate(170,713);c.rotate(.0035*q);c.translate(-170,-713);spr('tape');spr('hook');c.restore()}
   c.save();c.translate(140,707);c.rotate((first?-.5*(1-min(1,o)):0)+.02*q+.010*sway(2.2,2));c.scale(o,o);c.translate(-140,-707);spr('case');c.restore()}}
 // ---- crumbs and shavings
 if(first){burst(400,352,t-BONK,14,3,2.6);for(let i=0;i<4;i++)burst(MID[ALL[i]][0],575,t-CLAP[i],7,11+i*5,1.9)}
 else if(e>=0&&back_>.5){burst(400,352,(e-MEET)*.9,12,31,1.5);for(let i=0;i<4;i++)burst(MID[ALL[i]][0],575,(e-MEET-.04-.04*i)*.9,5,41+i*5,1.1)}
 if(L<=0)return
 c.restore()
 // ---- the ball: snow on the ground, snow in the air, glass, and a foot that is half wood, half clay
 const g=R/150,on=1-S(R,360,470),ball=f=>{c.save();c.translate(400,Y);c.scale(g,g);c.translate(-400,-400);f();c.restore()}
 ball(()=>spr('snow',on))
 {const n=64,fade=S(L,.16,.30)*(1-S(L,.84,.95));if(fade>.01)for(let i=0;i<n;i++){const z=.35+.65*rnd(i,2),f=(L-.16)*(.9+.5*z)+rnd(i,4)*1.05-.55,yy=-.86+1.65*f,an=rnd(i,5)*TAU+5*(1-S(L,.4,.95))*L*(rnd(i,6)-.3)*3,xx=(rnd(i,1)*2-1)*.86+.16*sin(an);if(yy>.62||yy<-.95||hypot(xx,yy)>.93)continue;c.globalAlpha=fade*(.5+.5*z)*S(yy,-.95,-.75)*(1-S(yy,.52,.62));c.beginPath();c.arc(400+xx*R,Y+yy*R,max(.8,R*.0135*z*(1+1.2*S(L,.35,.66))),0,TAU);c.fillStyle='#fff';c.fill()}c.globalAlpha=1}
 if(on>.003){c.save();c.globalAlpha=on;c.fillStyle=(()=>{const q=c.createRadialGradient(400,Y,R*.70,400,Y,R),o=day?'70,104,158':'160,200,255';q.addColorStop(0,`rgba(${o},0)`);q.addColorStop(.72,`rgba(${o},.10)`);q.addColorStop(.965,`rgba(${o},.42)`);q.addColorStop(1,`rgba(${o},.70)`);return q})();c.beginPath();c.arc(400,Y,R,0,TAU);c.fill();c.restore();ball(()=>spr('glass',on*(day?.85:1),day?undefined:'lighter'))}
 ball(()=>spr('stand',1-S(R,430,480)))
}
const s0=v=>0
const f3=v=>v.toFixed(4)
export const shader=`
vec4 pairLayer(sampler2D tex,vec2 uv,float t){
 vec2 e=min(uv,1.-uv);float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.);
 if(L>.0){
  float a=smoothstep(.03,.33,L),b=smoothstep(.30,.66,L),f=clamp((L-.36)/.30,0.,1.),h=clamp((L-.66)/.15,0.,1.),i=clamp((L-.81)/.08,0.,1.),R=mix(mix(520.,300.,a),46.,b);
  vec2 c=vec2(400.,mix(mix(400.,384.,a),604.,f*f)-104.*h*(1.-h)-28.*i*(1.-i)),d=uv*800.-c;float r=length(d)/R;
  if(r<1.)uv=(c+d*(1.-.15*smoothstep(.06,.34,L)*(1.-r*r*r*r)))/800.;
 }
 return texture(tex,uv)*mix(1.,smoothstep(.002,.030,min(e.x,e.y)),smoothstep(.36,.44,t));
}
// A kaleidoscope: two mirrors that meet in the middle close like a fan, the old picture is seen six times, the new one grows out of the middle, the mirrors open again.
vec4 pairCut(vec2 uv,float t,vec2 p,float k){
 if(t>${f3(overlap)})return pairLayer(liveMap,uv,t);
 vec2 c=vec2(400.,372.),d=uv*800.-c;float m=smoothstep(.010,.076,t)*(1.-smoothstep(.166,.250,t)),r=length(d);
 float T=6.2894*exp(-1.7928*m),D=2.2*smoothstep(.030,.250,t),O=1.5*sin(3.14159*smoothstep(.05,.250,t));
 vec2 from=mix(vec2(mix(262.,540.,smoothstep(.092,.166,t)),326.),c,smoothstep(.160,.250,t));
 float a=mod(atan(d.x,d.y)-D+3.14159,6.28318)-3.14159,n=floor(a/T+.5),b=a-n*T,o=mod(abs(n),2.);b=mix(b,-b,o);
 float q=D+O+b;vec2 z=m<.0005?uv:(c+r*(1.+.10*m)*vec2(sin(b),cos(b)))/800.,l=m<.0005?uv:(from+r*vec2(sin(q),cos(q)))/800.;
 vec2 iz=step(vec2(0.),z)*step(z,vec2(1.)),il=step(vec2(0.),l)*step(l,vec2(1.));
 float N=mix(-60.,980.,smoothstep(.074,.132,t)),x=smoothstep(10.,-10.,r-N*(1.-.42*abs(b)/(T*.5)));
 vec4 A=textureLod(prevMap,z,0.)*iz.x*iz.y,B=textureLod(liveMap,l,0.)*il.x*il.y,C=mix(A,B,x);
 float s=pow(mix(1.,.90,m),abs(n)),g=(T*.5-abs(b))*r;C.rgb*=s;
 C*=mix(1.,smoothstep(368.,346.,r),smoothstep(.45,1.,m));
 vec4 j=vec4(light?vec3(.55,.66,.80):vec3(.72,.84,1.),1.)*smoothstep(2.2,.5,g)*m*.10*smoothstep(20.,110.,r)*smoothstep(350.,280.,r);
 return C+j*(1.-C.a*.5);
}`
