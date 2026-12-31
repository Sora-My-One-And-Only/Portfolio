// Kirby and the Forgotten Land, second version. A flat rabbit of pink balloon foil inhales the old logo, is blown up by it, and spits out the name.
// Foil, welded rims and creases come from a cloth solver in Blender (paint/kirby_set.py), in five steps from flat to full. Everything else happens here.
import {TAU,lerp,clamp,S,ramp,out,back,since,sprites,put} from '../kit.js'
import {table} from '../tables/kirby.js'
export const maps={sheet:new URL('../../../assets/marks/kirby.webp',import.meta.url).href}
export const notes={
 idea:'一只还没充气的粉色锡箔兔子飘下来，张大嘴把旧标志整个吸进去，一格一格鼓成圆球；咽下去以后把 S、O、R、A 一个个吐出来，落地“嘭”地撑开，最后吐出一颗星，正好嵌进 O 的星形洞里。草地长出来，STUDIO 从草里冒头。停住后它飘着，隔几秒把那颗星吸回嘴里再吐一次。离场时领结松开，漏了气，满屏乱窜着飞走。',
 research:'取的是这一作的“吸进去、鼓起来、吐出来”，白到金黄的胖字、蓝边白边和 b 里的星形洞，还有副标题那条草地。蓝白描边在这里是气球的压边。兔子、字形和版面都是自己做的。',
 sources:['https://www.nintendo.com/us/store/products/kirby-and-the-forgotten-land-switch/']
}
export const overlap=.335
export const legibleAt=.6
export const rest=.76
const {sin,cos,PI,abs,exp,max,min,floor,hypot}=Math
const HEAD=[400,212],MOUTH=[400,246],mid=k=>{const q=table[k];return [q[4]+q[6]/2,q[5]+q[7]/2]}
const KNOT=[403.8,346.6],HS=[310.2,498.3],HT=.194                        // the star, and the hole in the O with its slant
const W=['S','O','R','A'],SHOT=[.375,.418,.461,.504]
// the way of something spat out: from the mouth in an arc to its place
const arc=(a,b,k,h)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)-h*4*k*(1-k)]
// how the rabbit is at time t: place, size, turn, how full (0 flat .. 4), how open the mouth
export function body(t){
 const k=ramp(t,.105,.30),full=t<.1?0:t<.30?min(4,.6+k*3.6):4,down=out(ramp(t,0,.075))
 let x=HEAD[0]+70*sin(t*46)*(1-S(t,.05,.10)),y=lerp(-150,HEAD[1],down),r=.42*cos(t*46)*(1-S(t,.05,.10)),s=lerp(.86,1.17,k*k),m=S(t,.07,.105)*(1-S(t,.295,.315))
 s*=1+.02*sin(t*300)*k*(t<.30?1:0);y+=4*sin(t*210)*k*(t<.30?1:0)
 if(t>.30){const d=t-.30;s=lerp(1.17,1,S(t,.36,.55))+.085*exp(-d/.035)*sin(d*75)}
 SHOT.concat(.565).forEach(a=>{const d=t-a;if(d>-.03&&d<.12){m=max(m,.62*S(d,-.03,-.004)*(1-S(d,.012,.035)));if(d>0){y-=20*exp(-d/.03)*sin(d*50);r+=.05*exp(-d/.03)*sin(d*50)}else s*=1+.04*S(d,-.03,0)}})
 return {x,y,r,s,full,m}
}
const LOOSE=[[[400,212],[300,206],[196,340],[350,410],[590,280],[640,130]],[[0,0],[-60,-90],[60,-170],[20,-300]],[[0,0],[70,-120],[-90,-230],[40,-330]],[[0,0],[-50,-140],[90,-190],[60,-340]],[[0,0],[14,-70],[-100,-200],[-120,-330]]]
const along=(P,k)=>{const n=P.length-1,f=clamp(k)*n,i=min(n-1,floor(f)),q=f-i,g=j=>P[clamp(j,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return [0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*q+(2*a[e]-5*b[e]+4*c[e]-d[e])*q*q+(3*b[e]-a[e]-3*c[e]+d[e])*q*q*q))}

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet,u=c.canvas.width/800;if(!img)return
 c.setTransform(u,0,0,u,0,0)
 const spr=sprites(c,img,table),L=ramp(t,rest,1),first=t<rest,live=first?0:now-rest,calm=1-S(L,0,.12)
 // the breath of the loop: the star goes back into the mouth and is spat out again
 const b=since(now,rest+.8,2.5),suck=b<0?0:S(b,0,.10)*(1-S(b,.20,.225)),spat=b<.30?-1:b-.30,kick=spat<0?0:exp(-spat/.035)*sin(spat*48),mouthB=b<0?0:max(S(b,.0,.06)*(1-S(b,.20,.23)),S(b,.27,.297)*(1-S(b,.315,.34))),puffed=b<0?0:S(b,.05,.22)*(1-S(b,.30,.36))
 // ---- the meadow and the second word
 const grow=a=>back(ramp(t,.53+a*.05,.60+a*.05),1.6)*(1-S(L,.42+.2*(1-a),.72+.2*(1-a)))
 const land=k=>{const q=table[k];if(!q)return;const n=40;for(let i=0;i<n;i++){const x0=i/n,m=abs((x0+.5/n)-.5)*2,g=grow(m),w=q[2]/n;if(g<=.01)continue;const sway=sin(live*2.3+i*.22)-sin(i*.22);c.save();c.translate(0,742);c.transform(1,0,-.03*sway,g,0,0);c.translate(0,-742);c.drawImage(img,q[0]+i*w,q[1],w+(i<n-1?.6:0),q[3],q[4]+i*q[6]/n,q[5],q[6]/n+(i<n-1?.6/q[2]*q[6]:0),q[7]);c.restore()}}
 land('turf');for(let i=0;i<6;i++){const a=.585+.017*i,k=back(ramp(t,a,a+.05),2.2)*(1-S(L,.30+.03*i,.46+.03*i));if(k>.01){const [x]=mid('t'+i);c.save();c.beginPath();c.rect(150,560,500,160);c.clip();put(c,spr,'t'+i,{y:62*(1-k)-3*abs(sin(live*2.6+i))*(first?0:S(live,0,.3))*calm,o:[x,690]});c.restore()}}
 land('front')
 // ---- the name: four balloons
 const name=flying=>W.forEach((ch,i)=>{const a=SHOT[i],[mx,my]=mid(ch+'3');if(t<a||flying!==t<a+.075)return
  const k=ramp(t,a,a+.075),land=t-a-.075,[x,y]=arc(MOUTH,[mx,my],k,70+20*i),pop=land<0?0:back(ramp(land,0,.045),2.4),wob=land<0?0:exp(-land/.05)*sin(land*60)
  const hit=i===1&&b>=.42&&b<1?exp(-(b-.42)/.07)*sin((b-.42)*55):i===1&&t>.61&&t<.9?exp(-(t-.61)/.05)*sin((t-.61)*60):0,w=live*(1.7+.23*i),f=1.9*i,bob=(sin(w+f)-sin(f))*calm,lean=suck*(400-mx)*.00022
  let X=x-mx,Y=y-my+3.2*bob-9*wob,r=(1-k)*(i%2?-3:3)+.016*bob+.05*wob+lean+.05*hit,s=lerp(.34,.62,k)+pop*.38,st=pop<.25?0:pop<.8?1:3,al=S(t,a,a+.008)
  s*=1+.05*wob+.03*hit
  if(L>.05+.05*i){const q=ramp(L,.05+.05*i,.72+.07*i),[dx,dy]=along(LOOSE[i+1],q*q*.4+q*.6);X+=dx;Y+=dy;r+=(i%2?-1:1)*5.5*q*q;s*=(1-q)**.8;st=q<.14?3:q<.45?1:0;al*=1-S(q,.9,1)}
  if(s>.01)put(c,spr,ch+st,{x:X,y:Y,r,s,o:[mx,my],a:al})
 })
 name(false)
 // ---- the star in the O; what comes out of the mouth is drawn in front of the rabbit
 let flown=null
 {const sx=HS[0]-KNOT[0],sy=HS[1]-KNOT[1],fit=1.08,star=(x,y,r,s,a=1)=>put(c,spr,'star',{x:x-KNOT[0],y:y-KNOT[1],r,s,o:KNOT,a})
  const f=ramp(t,.565,.61);if(t>=.565&&L<.02&&b<0||b>=.42){const g=b>=.42?exp(-(b-.42)/.05)*sin((b-.42)*60):exp(-max(0,t-.61)/.05)*sin(max(0,t-.61)*60);if(b<0&&f<1){const [x,y]=arc(MOUTH,HS,f,60);flown=()=>star(x,y,HT-6*(1-f),lerp(.4,fit,f))}else if(L<=0){const bob=sin(live*1.93+1.9)-sin(1.9);star(HS[0],HS[1]+3.2*bob,HT+.016*bob,fit*(1+.25*g))}}
  if(b>=0&&b<.42&&L<=0){if(b<.20){const q=ramp(b,.06,.19),e=q*q;star(lerp(HS[0],MOUTH[0],e),lerp(HS[1],MOUTH[1],e)-30*sin(PI*e),HT+e*7,fit*(1-.75*e))}else if(b>=.30){const q=ramp(b,.30,.42),[x,y]=arc(MOUTH,HS,q,70);flown=()=>star(x,y,HT-6.2832*(1-q),lerp(.3,fit,q))}}
  if(L>0){const q=ramp(L,.05,.6);if(q<1)star(HS[0]+90*q,HS[1]-330*q+190*q*q,HT+9*q,fit*(1-q*q))}}
 // ---- the rabbit
 {const B=body(t);let {x,y,r,s,full,m}=B;const fl=sin(live*2.05)*calm;y+=6.5*fl-22*kick;r+=.02*(sin(live*1.35))*calm+.05*kick;s*=1+.085*puffed;m=max(m,mouthB*.8*calm)
  if(L>0){const q=ramp(L,.08,.97),e=q*q*.35+q*.65,[X,Y]=along(LOOSE[0],e),[X2,Y2]=along(LOOSE[0],min(1,e+.02));x=X;y=Y+6.5*fl;const face=Math.atan2(Y2-Y,X2-X);r=lerp(r,sin(q*26)*.5+q*q*9,S(q,0,.12));s=lerp(s,.05,q**1.5);full=4-3.8*S(q,.05,.8);m=max(m*calm,.6*S(q,0,.08))}
  const st=full>=3.7?4:floor(full),show=(k,o={})=>put(c,spr,k,{x:0,y:0,o:HEAD,...o}),fade=S(t,0,.012)*(1-S(L,.93,1))
  if(s>.02&&fade>0){c.save();c.globalAlpha=fade;c.translate(x,y);c.rotate(r);c.scale(s,s);c.translate(-HEAD[0],-HEAD[1])
   const flap=t<.30?.16*sin(t*70)*(1-.6*ramp(t,.1,.3))+.22*m:0,ear=(k,q)=>{const swing=.05*(sin(live*2.05-.7)-sin(-.7))*calm-.16*kick+.20*suck+(L>0?.5*sin(L*40)*S(L,.05,.2):0)+flap;put(c,spr,k+st,{o:[400+q*62,122],r:-q*swing})}
   ear('earL',-1);ear('earR',1);spr('head'+st)
   const w=since(now,rest+.45,1.62),lid=w<0?0:S(w,0,.012)*(1-S(w,.04,.055)),shut=max(lid*calm,S(m,.70,.80));if(st===4&&shut>0)spr('blink',shut)
   if(m>.02)put(c,spr,'mouth',{o:MOUTH,s:[m*(1+.03*sin(now*90)),m*(1-.03*sin(now*90))]})
   c.restore()}
  // the bow ties the balloon shut; when it comes loose, the air goes
  const k=back(ramp(t,.325,.375),2.6),go=ramp(L,0,.5);if(k>0&&go<1){c.save();c.translate(KNOT[0]+(x-HEAD[0])*(L>0?0:1),KNOT[1]+(L>0?6.5*fl:(y-HEAD[1])*.8)+go*go*330-60*go);c.rotate(r*(L>0?0:.6)+2.4*go*go);const a=1-S(go,.6,1),z=(1-.5*go);c.scale(k*z*(1+.05*sin(live*2.05+1)-.05*sin(1)),k*z);c.translate(-KNOT[0],-KNOT[1]);spr('bow',a);spr('star',a);c.restore()}}
 if(flown)flown();name(true)
}
export const shader=`
vec4 kirbyLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.;
 // the window behind the viewer runs over the foil
 float hi=max(a.r,max(a.g,a.b))/max(.001,a.a),run=q.x*.8+q.y*.6-(-200.+1500.*lap(.35,2.6)/2.6);
 a.rgb+=a.a*vec3(1.,.97,.92)*(.30*streak(run,.022)+.14*streak(run-70.,.05))*smoothstep(.45,.95,hi)*(1.-smoothstep(622.,640.,q.y))*step(.765,t);
 return vec4(min(a.rgb,vec3(a.a)),a.a);
}
// The mouth draws the old logo in: everything runs toward it, long and thin, and turns a little on the way.
vec4 kirbyCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float g=smoothstep(.03,.095,t),sw=sin(t*46.)*(1.-smoothstep(.05,.10,t));
 vec2 M=vec2(400.,246.),d=q-M;float r=length(d)+.001,pull=sat((t-.085)/.215),s=690.*pow(pull,1.9)*(1.+.02*sin(t*210.)),n=1.55;
 float R=pow(pow(r,n)+pow(s,n),1./n),tw=1.5*pow(pull,1.2)*exp(-r/170.)+.35*pull*exp(-r/420.),c=cos(tw),z=sin(tw);
 vec2 e=mat2(c,-z,z,c)*(d/r),nrm=vec2(-e.y,e.x);float wide=R/r,lod=max(0.,.5*log2(wide)-.2),step_=min(10.,.5*(wide-1.)*1.2);
 vec2 o=M+e*R,j=nrm*step_*1.6;
 vec4 old=.30*textureLod(prevMap,o/800.,lod)+.22*textureLod(prevMap,(o+j)/800.,lod)+.22*textureLod(prevMap,(o-j)/800.,lod)+.13*textureLod(prevMap,(o+2.*j)/800.,lod)+.13*textureLod(prevMap,(o-2.*j)/800.,lod);
 old*=step(0.,o.x)*step(o.x,800.)*step(0.,o.y)*step(o.y,800.)*smoothstep(20.,70.,r+200.*(1.-pull))*(1.-smoothstep(.295,.318,t));
 // air that runs in with it
 float an=atan(d.y,d.x)/6.283185+.5,air=0.;
 for(int i=0;i<2;i++){float N=i==0?34.:23.,b=an*N+(i==0?2.2:-1.6)*log(r/100.)+float(i)*.4,id=mod(floor(b),N),h=hash(vec2(id,float(i)+3.)),x=fract(b)-.5,y=fract(log(r)*.85+t*(9.+5.*h)+h*7.);
  air+=smoothstep(.16+.10*h,0.,abs(x-.3*(h-.5)))*smoothstep(0.,.55,y)*smoothstep(1.,.72,y)*step(.42,h);}
 air*=smoothstep(.07,.12,t)*(1.-smoothstep(.265,.30,t))*smoothstep(80.,150.,r)*(1.-smoothstep(230.,370.,r))*.5;air=min(air,.7);
 vec4 next=kirbyLayer(liveMap,uv,t);vec3 ac=mix(vec3(1.),vec3(.45,.62,.92),light?1.:0.);
 old=old+vec4(ac*air,air)*(1.-old.a);
 return vec4(next.rgb+old.rgb*(1.-next.a),next.a+old.a*(1.-next.a));
}`
