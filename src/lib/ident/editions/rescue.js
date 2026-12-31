// Resident Evil 4, second version. "What are you buying?": a hooded pedlar, a hare with cross eyes, holds his long coat open; S O R A hang in the lining like four weapons for sale, the name of the studio is on the case at his feet.
// The old logo is an item: turned by a quarter, put into the grid of the case, lid shut. Your red dot picks among the letters until it rests on his forehead. In the end he shuts the coat and walks off with his pack.
import {TAU,lerp,clamp,S,ramp,rad,lin,sprites,through} from '../kit.js'
import {table} from '../tables/rescue.js'
export const maps={sheet:new URL('../../../assets/marks/rescue.webp',import.meta.url).href}
export const notes={
 idea:'武器商人：一只戴兜帽的野兔，花布蒙着口鼻，叉眼在黑暗里发光，背包上插着蓝紫色的火把。他把长大衣拉开，SORA 就是挂在酒红色内衬里的四件武器：S 是带滑套的手枪，O 是左轮的弹巢，R 是双管猎枪，A 是折刀架着瞄准镜；脚边的手提箱写着 STUDIO。',
 research:'他总在路上突然出现，货就藏在大衣和背包里；手提箱是格子背包，东西要转个方向才塞得下。所以上一个标志被当成一件道具：转 90 度、放进格子、合上箱盖。循环是买家在挑货：红色激光点扫过四个字，最后停到他脑门上，他吓得合拢大衣，又从缝里偷看。离场是合上大衣，转身背着包走远。',
 sources:['https://en.wikipedia.org/wiki/Merchant_(Resident_Evil)','https://www.sportskeeda.com/esports/who-is-the-merchant-in-resident-evil-4','https://progametalk.com/resident-evil-4-remake/the-merchant-locations-items-requests/','https://sportskeeda.com/esports/all-attache-cases-resident-evil-4-remake-unlock','https://game8.co/games/Resident-Evil-4-Remake/archives/408819']
}
export const overlap=.215,legibleAt=.430,rest=.640
const {sin,cos,min,max,abs,exp,PI,floor,hypot}=Math
const f3=v=>Number(v).toFixed(4),mod=(a,b)=>((a%b)+b)%b,hit=(t,a,d,w)=>t<a?0:exp(-(t-a)/d)*sin((t-a)*w)
// ---- times: the case, the old logo in it, the lid; he comes, he opens; a round of looking at the goods; he goes
const IN=.058,GRAB0=.044,GRAB1=.098,TURN0=.094,TURN1=.126,DROP=.140,LID0=.152,CLICK=.205,UP=.288,COME0=.216,COME1=.326,OPEN=.346,P=2.6
const Q=2.2,TY=554,LH=308,FAR=1500,END=.1653,HOR=675.3
const step=k=>1-(1-k)**2.2,lidAt=t=>PI*(1-ramp(t,LID0,CLICK)**1.9)
// how large he is: he comes out of the dark, and in the end he walks back into it
const size=(t,L)=>t<rest?lerp(.26,1,step(ramp(t,COME0,COME1))):L>.36?1/(1+(1/END-1)*(k=>k*(.35+.65*k))(ramp(L,.36,.90))):1
const strides=(t,L)=>t<rest?ramp(t,COME0,COME1)*2.5:ramp(L,.36,.90)*4
const bump=k=>k<=0||k>=1?0:sin(PI*k)**2
const track=(e,v,K)=>{for(const [a,b,x] of K)v=lerp(v,x,S(e,a,b));return v}
const YAW=[[.46,.57,4],[.80,.90,3],[1.00,1.12,1],[1.24,1.34,0],[1.45,1.56,2],[1.79,1.85,1],[1.88,1.96,3],[2.02,2.10,2]]
const DOT=[[.44,.57,650,466],[.80,.90,503,452],[1.00,1.11,286,416],[1.24,1.35,135,452],[1.45,1.57,400,214]]
const HOOK={S:[137,358,0],O:[285.4,358,0],R:[496.4,358,1],A:[649,358,1]},TOUCH={A:.56,R:.89,O:1.10,S:1.34},TAGS=[[207,362,0],[361,368,0],[574,364,1],[714,356,1]]
export function paint(T,t,now){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return;c.setTransform(u,0,0,u,0,0);if(t<=0)return
 const day=T.light,spr=sprites(c,img,table),first=t<rest,L=ramp(t,rest,1),w=first?0:now-rest,calm=1-S(L,0,.10),glow=day?.62:1,e=mod(w,P),add='lighter'
 const sway=(f,p)=>sin(w*f+p)*(1-exp(-w*4))*calm
 // ---- the case lies open, seen from above: a grid of cells, and its lid
 if(t<CLICK){
  const y=732*(1-ramp(t,0,IN))**2.4+hit(t,IN,.011,140)*5+hit(t,DROP,.010,150)*6,a=lidAt(t),big=k=>{c.save();c.translate(400,TY+y);c.scale(Q,Q);c.translate(-400,-664);k();c.restore()}
  big(()=>{spr('tray')
   const g=S(t,.066,.092)*(1-S(t,DROP,.168)),f=t>DROP?exp(-(t-DROP)/.010):0;if(g>.01){c.save();c.globalCompositeOperation=add;for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=400+(i-3)*21.04,z=664+(j-3)*21.04,b=.17+.08*sin(t*190-(i+j)*.7)+.32*f;c.fillStyle=`rgba(70,235,140,${(g*max(0,b)*(day?.8:1)).toFixed(3)})`;c.fillRect(x+1,z+1,19,19)}c.restore()}})
  const dark=S(-cos(a),1,-.9)*.55;if(dark>.01){c.save();c.globalAlpha=dark;c.fillStyle='rgba(4,3,8,1)';c.beginPath();c.roundRect(400-236,TY-LH/2+18+y,472,LH-36,14);c.fill();c.restore()}
  const out=cos(a)>0,q=table[out?'case':'lidin'],f=q[3]/q[7],top=min(LH*(out?1.2:1.02),(734-q[5])*Q),n=out?52:30,p=r=>FAR/(FAR-r*sin(a)),h=abs(cos(a))
  c.save();c.translate(400,400+y);if(out)c.scale(-1,-1);for(let i=0;i<n;i++){const r=i/n*top,R=(i+1)/n*top,Y=-r*h*p(r),y1=-R*h*p(R),m=p((r+R)/2)*Q;if(Y-y1<.02)continue;c.drawImage(img,q[0],q[1]+(734-R/Q-q[5])*f,q[2],(R-r)/Q*f,(q[4]-400)*m,y1-.3,q[6]*m,Y-y1+.6)}
  c.restore();return
 }
 // ---- him
 const s=size(t,L),W=strides(t,L),walk=(first?1-S(t,.306,COME1):1-S(L,.84,.90))*(W>0?1:0),bob=-abs(sin(W*PI))*9*s*walk,roll=sin(W*PI)*.045*walk,seen=first?S(t,COME0,.236):1,dark=first?1-S(t,.258,.338):0,turn=22.5*floor(8*S(L,.20,.36)+.5)
 const chuck=first?0:[0,1,2,3].reduce((a,i)=>a+bump(ramp(e,.06+.080*i,.140+.080*i))*(1-.14*i),0)*calm
 const fright=first?0:(S(e,1.585,1.712)-S(e,1.945,2.095))*(1-S(L,0,.16)),x0=t-OPEN,shutting=S(L,0,.17)
 const open=first?x0<=0?0:1-abs(exp(-x0/.034)*cos(x0*27)):max(0,(1-.33*fright-(e>2.09?.035*abs(hit(e,2.09,.05,34)):0))*(1-shutting)),phi=PI*(1-open)
 const V=first?2:lerp(track(e,2,YAW),2,S(L,0,.14)),yaw=(V-2)*8*PI/180
 const hy=1.6*sway(2.7,.4)-4.6*chuck+12*fright+hit(t,.404,.03,70)*4*(first?1:0)+5*S(L,.05,.16),hr=.013*sway(1.9,1.2)+(first?0:.020*sin(e*39)*S(e,.05,.09)*(1-S(e,.34,.42)))*calm
 const swing=ch=>{const i='SORA'.indexOf(ch),d=i<2?1:-1;return first?hit(t,.400+.005*i,.052,62)*.150*d:.017*sway(2.7+.23*i,i*1.9)+(hit(e,TOUCH[ch],.13,25)*.050+hit(e,1.66,.10,27)*.070*d-hit(e,2.06,.15,24)*.085*d+hit(e,.10+.02*i,.16,34)*.014)*calm+hit(L,.04,.06,30)*.05*d}
 const spin=first?-25*(1-ramp(t,.395,.600))**3:30*(1-(1-ramp(e,TOUCH.O,TOUCH.O+.62))**3)
 // a wing of the coat: upright strips, turned about the seam beside his chest; a letter turns with it
 const E=2500,EY=280,seam=side=>side?[428+72*sin(min(phi,PI/2))**1.5,1,428]:[372-72*sin(min(phi,PI/2))**1.5,-1,372]
 const wings=g=>{
  const sp=sprites(g,img,table),cf=max(0,cos(phi)),sf=sin(phi)
  for(const side of [0,1]){
   const key=side?'wr':'wl',q=table[key],[H,d,H0]=seam(side)
   if(phi<.004)sp(key);else if(cf>.15){const n=phi<.35?24:80,fx=q[2]/q[6],X=x=>{const D=(x-H0)*d;return H+d*D*cf*E/(E-max(0,D)*sf)};for(let i=0;i<n;i++){const a=q[4]+q[6]*i/n,b=q[4]+q[6]*(i+1)/n,A=X(a),B=X(b),D=((a+b)/2-H0)*d,p=E/(E-max(0,D)*sf);if(B-A>.05)g.drawImage(img,q[0]+(a-q[4])*fx,q[1],(b-a)*fx,q[3],A-.35,EY+(q[5]-EY)*p,B-A+.7,q[7]*p)}}
   const place=(x,y,near,f)=>{const D=(x-H0)*d,p=E/(E-D*sf);g.save();g.translate(H+d*D*cf*p-d*near*sf*p,EY+(y-EY)*p);g.scale(max(.02,cf*p),p);f();g.restore()}
   if(cf>.15)for(const ch of side?'RA':'SO'){const [x,y]=HOOK[ch];place(x,y,26,()=>{g.rotate(swing(ch));g.translate(-x,-y);g.translate(5,9);sp('s'+ch);g.translate(-5,-9);if(ch==='O'){const a=mod(spin,5),i=floor(a),f=a-i;sp('c'+i);if(f>.02)sp('c'+(i+1)%5,f)}sp(ch)})}
   if(cf>.15)TAGS.forEach(([x,y,o],i)=>{if(o===side)place(x,y,12,()=>{g.rotate((first?hit(t,.405,.07,52)*.42*-d:.075*sway(3.3+.3*i,i*2.1)+(hit(e,1.67,.12,30)*.30*d-hit(e,2.05,.18,26)*.34*d+hit(e,.12,.16,30)*.06)*calm)+(i%2?.05:-.06));sp('tag')})})
  }
 }
 const halves=(g,k)=>{const q=table.sh0,f=q[2]/q[6];for(const [a,b,h] of [[q[4],400,300],[400,q[4]+q[6],500]])g.drawImage(img,q[0]+(a-q[4])*f,q[1],(b-a)*f,q[3],h+(a-h)*k,q[5],(b-a)*k,q[7])}
 const round=(g,x,y,r,sx,sy,f)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);g.translate(-x,-y);f();g.restore()}
 const lamp=(first?S(t,.224,.300):1)*(.86+.09*sin(now*4.3)+.05*sin(now*7.1+1))*glow
 const flick=(a,d)=>first?0:hit(e,a,.055,46)*d*calm
 const man=g=>{
  const sp=sprites(g,img,table),main=g===c;sp('pack')
  round(g,368,222+hy,hr-.035*sway(2.3,.8)+flick(.72,.16)+flick(1.42,-.14)-.62*fright-.10*chuck,1,1-.34*fright,()=>{g.translate(0,hy);sp('earL');if(main)sp('ear_b',lamp*.7*(1-S(L,.10,.18)),add)});round(g,436,222+hy,hr+.030*sway(2.05,2.2)+flick(.30,.13)+flick(2.30,-.15)+.42*fright+.08*chuck,1,1-.34*fright,()=>{g.translate(0,hy);sp('earR')})
  if(open>0)sp('body')
  const cape=k=>round(g,400,390,hr*.4,1,1,()=>{g.translate(0,hy*.55);sp(k)});if(open>=.5)cape('mantle')
  if(open<=0)sp('sh0');else if(open<.5)halves(g,max(.02,cos(open*PI)));else{wings(g);const k=.62*sin(phi)**1.4;if(main&&k>.01)through(c,wings,x=>{x.fillStyle=`rgba(5,3,9,${k.toFixed(3)})`;x.fillRect(-200,-200,1200,1200)})}
  cape(open>=.5?'mf':'mantle')
  round(g,400,372,hr,1,1,()=>{g.translate(0,hy);const i=min(4,floor(V)),f=V-i;sp('h'+i);if(f>.01)sp('h'+(i+1),f)})
 }
 const feet=HOR+(752-HOR)*s
 if(day){c.save();c.translate(400,feet-6);c.scale(190*s,20*s);c.globalAlpha=.34*seen;c.fillStyle=rad(c,0,0,1,[0,'rgba(20,16,30,1)'],[.5,'rgba(20,16,30,.55)'],[1,'rgba(20,16,30,0)']);c.fillRect(-1,-1,2,2);c.restore()}
 const stand=f=>{c.save();c.translate(400,feet+bob);c.rotate(roll);c.scale(s,s);c.translate(-400,-752);f();c.restore()}
 if(seen>.003)stand(()=>{
  c.globalAlpha=seen
  const n=turn/22.5;if(n===0){man(c);if(turn<1){c.save();c.save();c.translate(0,hy*.6);spr('up_b',lamp*.62*(1-S(L,.10,.18)),add);c.restore();if(open>.6)spr('wg_b',lamp*.7*clamp((open-.6)/.4)**2*(1-dark),add);c.restore()}}else spr('t'+n)
  if(dark>.01)through(c,man,x=>{x.fillStyle=`rgba(4,5,15,${(dark*.94).toFixed(3)})`;x.fillRect(-300,-300,1400,1400)})
  // the eyes: two crosses in the dark of the hood
  const lit=(first?S(t,.326,.342):1)*(turn>0?0:1);if(lit>.01){
   const look=first?0:S(e,1.44,1.55)*(1-S(e,1.64,1.70))*calm,wide=1+(first?.35*exp(-max(0,t-.334)/.03)*S(t,.326,.336):.55*look*S(e,1.52,1.57)*(1-S(e,1.60,1.66)));c.save();c.translate(400,372);c.rotate(hr);c.translate(-400,-372+hy);c.globalCompositeOperation=add
   for(const m of [-1,1]){
    const x=m*.27*cos(yaw)+.76*sin(yaw),y=.10+m*.27*sin(yaw)-.76*cos(yaw),k=1+y/16,shut=first?0:S(e,1.60,1.645)*(1-S(e,m<0?1.745:1.835,m<0?1.775:1.865))*calm,sq=(1-.46*min(1,chuck*1.4))*(1-.94*shut)*wide
    c.save();c.translate(400+x/k*100-m*5.5*look,250.4-5*look);c.fillStyle=rad(c,0,0,25,[0,`rgba(255,96,30,${.50*lit})`],[.42,`rgba(255,56,12,${.19*lit})`],[1,'rgba(255,30,0,0)']);c.globalAlpha=1-.8*shut;c.fillRect(-25,-25,50,50);c.globalAlpha=lit;c.scale(wide*(1-.10*abs(yaw)*4*(m*yaw>0?1:0)),sq);c.lineCap='round'
    for(const [z,b] of [['#ff4a12',5.6],['#ffb26a',2.4]]){c.strokeStyle=z;c.lineWidth=b;c.beginPath();c.moveTo(-7.6,-7.6);c.lineTo(7.6,7.6);c.moveTo(7.6,-7.6);c.lineTo(-7.6,7.6);c.stroke()}c.restore()}
   c.restore()}
 })
 // ---- light that runs over one piece after the other
 if(turn<=0&&open>.9){const k=first?(t-.462)/.150:e>2.18?(e-2.18)/.36:-1;if(k>0&&k<1){const i=min(3,floor(k*4)),q=k*4-i,ch='SORA'[i],[x,y]=HOOK[ch];stand(()=>through(c,g=>{const sp=sprites(g,img,table);g.translate(x,y);g.rotate(swing(ch));g.translate(-x,-y);if(ch==='O')sp('c'+floor(mod(spin,5)));sp(ch)},g=>{const X=lerp(-130,130,q);g.fillStyle=lin(g,x+X-34,y+70,x+X+34,y+104,[0,'rgba(255,240,220,0)'],[.42,'rgba(255,240,220,.34)'],[.5,'rgba(255,252,246,.78)'],[.58,'rgba(255,240,220,.34)'],[1,'rgba(255,240,220,0)']);g.fillRect(-100,200,1000,500)},add))}}
 // ---- the case, shut: it is set upright, later he takes it up
 {const k=ramp(t,CLICK+.012,UP),z=k*k*(3-2*k),up=S(L,.10,.19),b=turn*PI/180;if(turn<90){
  const h=hit(t,CLICK,.0055,150)*3.4,x=400+92*sin(b),y=lerp(TY,664,z)-52*sin(PI*k)-108*up,k0=lerp(Q,1,z)*(1-.20*up);c.save();c.translate(x,y+h+hit(t,UP,.013,140)*4-1.3*chuck);c.rotate(PI*(1-z)+hit(L,.12,.06,30)*.03);c.scale(k0*max(.10,cos(b)),k0);c.translate(-400,-664);spr('case');c.restore()}}
 // ---- your red dot
 if(!first&&e>.40&&e<1.80&&calm>.01){
  const [x,y]=[2,3].map(j=>track(e,j===2?708:676,DOT.map(k=>[k[0],k[1],k[j]]))+(j===2?2.1*sin(e*21+1):1.7*sin(e*17))),a=S(e,.40,.47)*(1-S(e,1.70,1.79))*calm,X=700,Y=768;c.save();c.globalCompositeOperation=day?'source-over':add
  c.strokeStyle=lin(c,X,Y,x,y,[0,'rgba(255,30,24,0)'],[.18,'rgba(255,30,24,0)'],[.55,`rgba(255,40,30,${.42*a})`],[1,`rgba(255,60,44,${.90*a})`]);c.lineWidth=1.9;c.beginPath();c.moveTo(X,Y);c.lineTo(x,y);c.stroke()
  c.globalCompositeOperation=add;c.fillStyle=rad(c,x,y,30,[0,`rgba(255,44,32,${.95*a})`],[.28,`rgba(255,24,18,${.42*a})`],[1,'rgba(255,0,0,0)']);c.fillRect(x-30,y-30,60,60);c.fillStyle=rad(c,x,y,6.4,[0,`rgba(255,235,225,${a})`],[.5,`rgba(255,120,100,${a})`],[1,'rgba(255,40,30,0)']);c.fillRect(x-7,y-7,14,14);c.restore()
 }
}
export const shader=`
float r3n(vec2 p){
 vec2 g=floor(p),f=p-g;f=f*f*(3.-2.*f);vec4 a=vec4(g.x,g.x+1.,g.x,g.x+1.),b=vec4(g.y,g.y,g.y+1.,g.y+1.),x=fract(a*.1031),y=fract(b*.1030),z=fract(a*.0973),d=x*(y+33.33)+y*(z+33.33)+z*(x+33.33);
 vec4 h=fract((x+y+2.*d)*(z+d));vec2 m=mix(h.xz,h.yw,f.x);return mix(m.x,m.y,f.y);
}
// where the torch on his back burns, and how large
vec3 r3at(float t){
 float L=clamp((t-${f3(rest)})/${f3(1-rest)},0.,1.),a=.39269908*floor(8.*smoothstep(.20,.36,L)+.5),s=1.,w=0.,g=0.;
 if(t<${f3(rest)}){float k=clamp((t-${f3(COME0)})/${f3(COME1-COME0)},0.,1.);w=k*2.5;g=1.-smoothstep(.306,${f3(COME1)},t);s=mix(.26,1.,1.-pow(1.-k,2.2));}
 else{float k=clamp((L-.36)/.54,0.,1.);w=k*4.;g=1.-smoothstep(.84,.90,L);s=1./(1.+${f3(1/END-1)}*k*(.35+.65*k));}
 float c=cos(a),n=sin(a),x=-1.84*c-.39*n,y=.35-1.84*n+.39*c,k=1.+y/16.,r=sin(w*3.14159265)*.045*g;
 vec2 p=vec2(x/k*100.,400.-(1.2+1.14/k)*100.-752.)*s;p=vec2(p.x-r*p.y,p.y+r*p.x);
 return vec3(400.+p.x,${f3(HOR)}+${f3(752-HOR)}*s-abs(sin(w*3.14159265))*9.*s*g+p.y,s);
}
vec4 r3light(vec4 c,vec2 q,float t){
 float on=smoothstep(${f3(COME0)},.240,t);if(on<=0.)return c;
 vec3 b=r3at(t);vec2 d=(q-b.xy)/(b.z*40.);d.y=-d.y;float h=(d.y+.42)/2.95,r=length(d-vec2(0.,.55));vec3 s=vec3(.13,.13,.50)*exp(-r*r*.34)*.55+vec3(.10,.09,.34)*exp(-r*.72)*.34;s*=smoothstep(6.5,3.,r);
 if(abs(d.x)<1.7&&h>0.&&h<1.12){
  float y=d.y;d.x+=h*h*(.20*sin(now*4.7-y*.9)+.11*sin(now*7.9+1.3-y*1.6));
  float n=r3n(vec2(d.x*1.7,y*1.35-now*11.))*.60+r3n(vec2(d.x*3.9+7.,y*2.7-now*17.))*.40,k=(n-.5)*(.35+1.1*h);
  float w=1.02*pow(h+.02,.40)*pow(max(1.-h,0.),.78)*1.30,f=w-abs(d.x+(r3n(vec2(3.,y*1.3-now*9.))-.5)*.7*h)+k*.62*smoothstep(1.02,.66,h)-.5*smoothstep(.86,1.06,h);
  float o=smoothstep(-.03,.17,f),m=smoothstep(.12,.42,f),i=smoothstep(.34,.72,f)*(1.-.55*h);
  vec3 z=mix(vec3(.40,.12,.96),vec3(.13,.34,1.),smoothstep(.0,.26,f));z=mix(z,vec3(.42,.72,1.),m);z=mix(z,vec3(.90,.97,1.),i);s=max(s,z*o*smoothstep(0.,.10,h));
 }
 s*=on;s*=smoothstep(0.,48.,min(min(q.x,q.y),min(800.-q.x,800.-q.y)));if(light)s*=.92;
 c.rgb+=s*(1.-c.rgb*.75);c.a=max(c.a,max(c.r,max(c.g,c.b)));return min(c,1.);
}
float r3rim(vec2 uv){vec2 e=min(uv,1.-uv);return smoothstep(0.,.036,min(e.x,e.y));}
vec4 rescueLayer(sampler2D tex,vec2 uv,float t){return r3light(texture(tex,uv)*r3rim(uv),uv*800.,t);}
float r3hit(float t,float a,float d,float w){return t<a?0.:exp(-(t-a)/d)*sin((t-a)*w);}
vec4 rescueCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;vec4 c=textureLod(liveMap,uv,0.)*r3rim(uv);
 // a small thing keeps its size, a large logo is made to fit the free cells
 float l=log2(float(textureSize(prevMap,0).x)/8.),big=smoothstep(.015,.05,textureLod(prevMap,vec2(.5,.3125),l).a+textureLod(prevMap,vec2(.3125,.4375),l).a+textureLod(prevMap,vec2(.6875,.4375),l).a);
 float g=smoothstep(${f3(GRAB0)},${f3(GRAB1)},t),x=clamp((t-${f3(TURN0)})/${f3(TURN1-TURN0)},0.,1.)-1.,a=1.5707963*(1.+2.4*x*x*x+1.4*x*x),v=clamp((t-.128)/${f3(DROP-.128)},0.,1.),e=mix(.95,.36,big),s=mix(mix(1.,e*1.17,g),e,v*v),jolt=r3hit(t,${f3(DROP)},.010,150.)*6.;
 vec2 O=mix(vec2(400.,628.),vec2(400.),big),C=mix(O,vec2(400.,${f3(TY)}-22.*(1.-v*v)),g)+vec2(0.,jolt);mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));
 float th=3.14159265*(1.-pow(clamp((t-${f3(LID0)})/${f3(CLICK-LID0)},0.,1.),1.9)),edge=400.+${f3(LH)}*cos(th)/(1.-${f3(LH/FAR)}*sin(th)),under=t>${f3(LID0)}&&cos(th)>0.?smoothstep(edge-1.,edge+1.,q.y):1.;
 vec2 o=O+m*(q-C)/s,z=min(o,800.-o);vec4 y=textureLod(prevMap,o/800.,-log2(s))*step(0.,min(z.x,z.y))*mix(1.,smoothstep(0.,6.,min(z.x,z.y)),step(.0001,g));
 vec2 h=O+m*(q-C-vec2(-7.,13.)*(.35+(1.-v)))/s;z=min(h,800.-h);float sh=textureLod(prevMap,h/800.,3.4-log2(s)).a*step(0.,min(z.x,z.y))*g*under;c.rgb*=1.-.62*sh;
 y.rgb*=1.-.18*g*v;y*=under;c=y+c*(1.-y.a);return r3light(c,q,t);
}`
