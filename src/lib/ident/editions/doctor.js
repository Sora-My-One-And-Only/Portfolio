// Rhythm Doctor, second version. Pixel art with one button: the button is the O of the name and the rabbit's head; the heartbeat over it is its ears.
// Every piece is a hand-sized pixel picture (paint/doctor_*.py). They are put together on a canvas of 200 x 200 pixels, always at whole pixels,
// and then enlarged. Nothing happens off the beat: six beats bring six pieces, the seventh presses the button.
import {TAU,lerp,clamp,rnd,ramp,S,out,back,fract} from '../kit.js'
import {table} from '../tables/doctor.js'
export const maps={sheet:new URL('../../../assets/marks/doctor.webp',import.meta.url).href}
export const notes={
 idea:'只有一个按钮的游戏，按钮就是 O，也是兔子的头。旧标志先碎成大颗像素，被心电图一列一列压成平线；前六拍每拍来一样东西：S、按钮、R、A、听诊器、手臂；第七拍手指按下去，平线弹成两只耳朵。停住后一直在数拍：灯亮六盏，第七拍再按一次。离场是漏了一拍：心裂开，耳朵落回平线，颜色跟着光点一列列褪掉。',
 research:'第七拍按一下、心电图、听诊器和袖子里伸出来的手都是游戏里的东西；像素画的画法也照游戏来。没有用角色和标题字。',
 sources:['https://rhythmdr.com/']
}
export const overlap=.22
export const legibleAt=.47
export const rest=.7
const {sin,cos,PI,min,max,round,floor,ceil,hypot,abs}=Math
// the count: quavers while the logo is put together, the seventh at .61, from there on crotchets, seven of them and a rest
const Q=.075,SEVENTH=.61,BEAT=.15,quaver=i=>SEVENTH-Q*(6-i)
// ---- canvases that are kept: the small picture, its enlargement, one piece on its own
const G=200;let small,big,own
const page=(o,n)=>{if(!o||o.width!==n)o=new OffscreenCanvas(n,n);const x=o.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,n,n);x.imageSmoothingEnabled=false;return [o,x]}
// ---- half-tones of a pixel picture: 17 patterns, from nothing to everything
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];let TILES,ink
const dots=(x,k)=>{TILES=TILES||Array.from({length:17},(_,n)=>{const o=new OffscreenCanvas(4,4),y=o.getContext('2d');BAYER.forEach((b,i)=>{if(b<n)y.fillRect(i%4,i>>2,1,1)});return x.createPattern(o,'repeat')});return TILES[clamp(round(k*16),0,16)]}
// ---- the heartbeat, as in the pictures: heights of the two ears
const EARS=[[0,0],[.45,.12],[1.16,.60],[.94,1.15],[1,1],[1.08,.93],[.90,1.07],[.62,.72],[.26,.34]]
const wave=x=>[1,2,3,4,5,6,7].map(i=>[x+9*i/8,70-16*i/8*(1-i/8)])
const trace=([a,b])=>[[13,70],[30,70],...wave(30),[39,70],[64,70],[72.5,70-57*a],[81,70],[86,70],[96,70-55*b],[127,70-32*b],[110,70-29.5*b],[106.5,70],[134,70],...wave(134),[143,70],[165,70]]
const WHEN=[4.2,4.72,...[1,2,3,4,5,6,7].map(i=>4.72+.05*i),5.12,6,6.13,6.26,6.31,6.44,6.55,6.63,6.7,7.3,...[1,2,3,4,5,6,7].map(i=>7.3+.05*i),7.7,8.05]
const TUBE=[[46,163],[54,166],[64,166],[73,163],[80,157],[84,150],[82,143],[80,138]]
const LETTERS=[['S',0,[17,121,15],[23,124,24],[29,122,11]],['R',2,[121,124,13],[152,125,20]],['A',3,[156,124,18],[185,124,12]]]
const LAMPS=Array.from({length:7},(_,j)=>{const q=-PI/2+(j+1)/7*TAU;return [round(80+27.6*cos(q)-1),round(101+27.6*sin(q)-1)]})
const step=(v,...list)=>{for(const [to,what] of list)if(v<to)return what}

export function paint(T,t,now=t){
 const c=T.c,img=T.maps.sheet;if(!img)return
 if(ink!==img){ink=img;TILES=null}
 let g,h;[small,g]=page(small,G)
 const L=ramp(t,rest,1),n=now<SEVENTH?-1:(6+(now-SEVENTH)/BEAT)%8,b=fract(n),after=n<0?-1:(n+2)%8 // beats since the last press
 // leaving: what is under way runs out, but nothing new begins. `then`: the beats since the press when it was time to go
 const gone=L>0?(t-rest)/BEAT:0,mine=after>=gone,then=L>0?(after-gone+16)%8:after,lit=(then+6)%8
 const put=(k,dx=0,dy=0,sx=1,sy=sx,ax=0,ay=0,x=g)=>{const q=table[k];if(!q)return;if(sx===1&&sy===1)x.drawImage(img,q[0],q[1],q[2],q[3],q[4]+round(dx),q[5]+round(dy),q[2],q[3]);else{const l=round(ax+(q[4]-ax)*sx),r=round(ax+(q[4]+q[2]-ax)*sx),o=round(ay+(q[5]-ay)*sy),u=round(ay+(q[5]+q[3]-ay)*sy);if(r>l&&u>o)x.drawImage(img,q[0],q[1],q[2],q[3],l+round(dx),o+round(dy),r-l,u-o)}}
 const dot=(k,x,y,w=1,v=w)=>{g.fillStyle=k;g.fillRect(round(x),round(y),w,v)}
 // ---- the line, and the two beats in it that are the ears
 const X=-10+1180*t
 const f=L>.17?step(L,[.20,5],[.225,7],[.25,8],[9,0]):!mine?4:n<0?0:now<SEVENTH+4*BEAT?step(after,[.05,1],[.13,2],[.24,3],[.34,5],[.46,6],[99,4]):step(after,[.05,7],[.12,1],[.20,2],[.30,3],[.40,5],[.52,6],[3,4],[3.10,5],[3.18,6],[5,4],[5.10,6],[5.18,5],[99,4])
 if(X>12){g.save();if(X<170){g.beginPath();g.rect(0,0,floor(X),G);g.clip()}put('t'+f);g.restore()}
 if(X>12&&X<172){for(let i=0;i<9;i++)dot(i<5?'#ffffff':'#dcffb4',X-2-i*2,69,2);dot('#ffffff',X-2,68,4)}
 // a bright beat runs along the line: it sets out before the seventh, goes over the ears as the button goes down, and ends in the heart
 const P=trace(EARS[f]),run=(s,len,k1,k2,head)=>{let i=0;const all=[0];for(let j=1;j<P.length;j++)all.push(all[j-1]+hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));const spot=l=>{l=clamp(l,0,all[all.length-1]);i=0;while(i<P.length-2&&all[i+1]<l)i++;const q=(l-all[i])/(all[i+1]-all[i]||1);return [lerp(P[i][0],P[i+1][0],q),lerp(P[i][1],P[i+1][1],q)]}
  let j=0;while(j<WHEN.length-2&&WHEN[j+1]<s)j++;const l=lerp(all[j],all[j+1],ramp(s,WHEN[j],WHEN[j+1]));for(let d=len;d>0;d-=.7){if(l-d<0)continue;const [x,y]=spot(l-d);dot(d<len*.5?k1:k2,round(x)-1,round(y)-1,2)}const [x,y]=spot(l);if(head){dot('#ffffff',round(x)-2,round(y)-1,4,2);dot('#ffffff',round(x)-1,round(y)-2,2,4)}}
 if(L<.13&&n>=0){const s=n<1?n+8:n;if(s>WHEN[0]&&s<8.3&&(s<8.1||n<1)&&t>=SEVENTH)run(s,(n>=6&&n<6.8?44:15)*(1-ramp(L,0,.13)),'#ffffff','#dcffb4',s<8.05&&L<=0)}
 // ---- S R A, thrown on with a loaded brush; on the seventh beat they hop one after the other; at last the paint runs
 for(const [k,i,...drips] of LETTERS){const w=(t-quaver(i)+.014)/.012;if(w<0)continue;const u=(after-.12-.14*(i?i-1:0))/.62,hop=mine&&u>0&&u<1?-round(16*u*(1-u)):0,sag=L>0?round(2*S(L,.3+.05*i,.6+.05*i)):0
  put(k+min(3,floor(w)),0,hop+sag)
  if(L>.2)for(const [x,y,l] of drips){const v=round(l*ramp(L,.2+.2*rnd(x),.95)**1.4);if(v>1){dot('#120b33',x-1,y+sag,4,v+1);dot('#ff1c49',x,y+sag,2,v);dot('#ff6d85',x,y+sag,1,max(1,v-2))}}
  // drops that fly off the end of the brush
  const a=(t-quaver(i)-.02)/.09;if(a>0&&a<1){const [ex,ey]=k==='S'?[12,120]:k==='R'?[152,128]:[186,116];for(let j=0;j<6;j++){const A=-.3-2.4*rnd(j,i),v=14+18*rnd(j,i+5),z=j%3?1:2;dot(a<.5?'#ff1c49':'#a8063f',ex+cos(A)*v*a,ey+sin(A)*v*a+30*a*a,z)}}}
 // ---- the stethoscope: the knot lands on its beat and the tube runs out to both sides
 {const w=(t-quaver(4)+.006)/.05;if(w>0){const e=out(w),drop=L>0?round(13*ramp(L,.40,.8)**2):0,fade=ramp(L,.52,.84);if(fade>0&&fade<1){let a;[own,a]=page(own,G);put('bow',0,drop,1,1,0,0,a);a.globalCompositeOperation='destination-out';a.fillStyle=dots(a,fade);a.fillRect(0,0,G,G);g.drawImage(own,0,0)}g.save();if(w<1){g.beginPath();g.rect(80-round(62*e),118,round(62*e)+round(38*e),round(20+48*e));g.clip()}if(fade<=0)put('bow',0,drop);g.restore()
   // each beat is heard: a glint runs from the disc to the knot
   if(L<.12&&n>=0&&n<6.6&&b<.62){if(b<.16)for(const [x,y] of [[30,164],[31,163],[29,165]])dot('#ffffff',x,y,2);const s=b/.62*(TUBE.length-1);for(let d=0;d<1.3;d+=.12){const v=s-d;if(v<0||v>=TUBE.length-1)continue;const i=floor(v),q=v-i;dot(d<.6?'#ffffff':'#d5e0ff',lerp(TUBE[i][0],TUBE[i+1][0],q)-1,lerp(TUBE[i][1],TUBE[i+1][1],q)-1,2)}}}}
 // ---- the button
 {const w=(t-quaver(1)+.012)/.012;if(w>0){const s=step(w,[1,.4],[2,.8],[3,1.14],[4,.95],[1e9,1]),x=then,key=L>.1?'dead':n<0?(t>.40&&t<.416||t>.50&&t<.512?'blink':'b0'):step(x,[.06,'b1'],[.36,'b2'],[.48,'b3'],[.60,'b1'],[1.6,'glad'],[3.5,'b0'],[3.62,'blink'],[3.74,'b0'],[3.84,'blink'],[6.5,'b0'],[6.6,'blink'],[99,'b0'])
   put(key,0,L>0?round(2*S(L,.45,.7)):0,s,s,80,101)
   if(s===1)LAMPS.forEach(([x,y],i)=>{const q=n<0?(t-quaver(i))/Q:i<=lit&&lit<7.4?(L>0?1:n-i):-1;if(q<0||L>.14+.045*(6-i))return;if(q<.28){dot('#45dc58',x-1,y,4,2);dot('#45dc58',x,y-1,2,4)}dot('#b4ff7d',x,y,2);dot('#ffffff',x,y)})}}
 // ---- the seventh beat: a ring of dots and sparks
 if(mine&&after>=0&&after<.62&&n>=0){const k=after/.62,e=out(k),R=33+13*e;for(let i=0;i<36;i++){if(k>.35&&(i+floor(k*8))%2)continue;const a=i/36*TAU;dot(k<.3?'#dcffb4':k<.65?'#35f04f':'#0a8f3e',80+R*cos(a),101+R*sin(a))}
  for(let i=0;i<16;i++){const a=(i+.4+.4*rnd(i,3))/16*TAU,r=34+(16+16*rnd(i,1))*e,z=k<.55?2:1;if(k>.7+.3*rnd(i,2))continue;dot(['#ffffff','#dcffb4','#ff6d85'][i%3],80+r*cos(a)-1,101+r*sin(a)-1+7*k*k,z)}}
 // ---- the arm comes out of its half-tone at the edge; it counts along and strikes on seven
 {const w=ramp(t,.505,quaver(5));if(w>0){let x,y,k='arm';const hover=[2,6];if(n<0){const e=out(w);x=lerp(84,1,e);y=lerp(20,4,e);if(w>=1){[x,y]=step(t,[.548,[1,4]],[.578,hover],[.598,[3,9]],[.606,[1,3]],[9,[0,-1]])}}
    else[x,y]=step(then,[.05,[0,0]],[.36,[-1,-2]],[.5,[0,0]],[.62,[1,2]],[.74,[1,4]],[1,hover],[7.3,b<.16?[1,5]:hover],[7.45,[2,7]],[7.86,[3,9]],[7.94,[1,3]],[99,[0,0]])
    if(then>=0&&then<.36&&L<.05)k='armP';if(L>0){const e=ramp(L,.10,.62)**2;x+=S(L,.05,.2)+100*e;y+=3*S(L,.03,.16)+20*e}
    let a;[own,a]=page(own,G);put(k,x,y,1,1,0,0,a);a.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){a.fillStyle=dots(a,(i+1)/9);a.fillRect(185+i,0,i===8?30:1,G)}g.drawImage(own,0,0)}}
 // ---- the heart at the end of the line. It beats twice in every beat; when a beat is missed it breaks
 if(n>=0){const first=now<SEVENTH+BEAT,q=(now-SEVENTH)/.012;if(L<.07)put('h'+(first&&q<5?[0,1,4,4,3][floor(q)]:step(b,[.07,3],[n>=6?.26:.19,4],[.27,3],[.38,2],[.47,3],[9,2])))
   else{const s=round(3*out(ramp(L,.07,.16))),f=ramp(L,.17,.62),y=round(74*f*f),k=ramp(L,.40,.62);if(k<1){let a;for(const [q,d] of [['hL',-1],['hR',1]]){[own,a]=page(own,G);put(q,d*(s+round(7*f)),y+(d>0?round(5*f):0),1,1,0,0,a);if(k>0){a.globalCompositeOperation='destination-out';a.fillStyle=dots(a,k);a.fillRect(0,0,G,G)}g.drawImage(own,0,0)}}}}
 // the beam goes on over the flat line, and takes the colours with it
 if(L>.3){const x=13+159*ramp(L,.3,.94);for(let i=0;i<14;i++)if(x-i*2>12&&x-i*2<168)dot(i<7?'#ffffff':'#dcffb4',x-2-i*2,69,2);if(x<168){dot('#ffffff',x-2,68,4);dot('#ffffff',x-1,67,2,6)}}
 // ---- the small picture is enlarged by a whole number, then fitted
 const N=c.canvas.width,m=ceil(N*.95/G);[big,h]=page(big,G*m);h.drawImage(small,0,0,G*m,G*m)
 c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.drawImage(big,N*.025,N*.025,N*.95,N*.95) // one pixel is 3.8 units
}
export const shader=`
vec3 doctorFew(vec3 c){float l=dot(c,vec3(.36,.46,.18));return l>.62?vec3(.75,.8,1.):l>.36?vec3(.46,.46,.80):l>.17?vec3(.27,.20,.56):vec3(.11,.07,.26);}
vec2 doctorDot(vec2 q){return (floor((q-20.)/3.8)+.5)*3.8+20.;}
vec4 doctorLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec2 q=uv*800.,b=doctorDot(q);float more=log2(res/800.);
 float beat=now<.61?-1.:mod(now-.61,1.2),kick=beat<0.?0.:exp(-beat*15.);
 vec3 c=a.rgb/max(a.a,.003);
 // wet paint: a band of light goes over the red in whole pixels
 float red=step(.6,c.r)*step(c.g,.5)*step(300.,q.y),run=b.x+b.y*.5-(-120.+1500.*fract((now-.70)/1.2));
 c+=red*vec3(.0,.24,.22)*(step(abs(run),14.)+step(abs(run-34.),5.))*step(.70,now)*step(t,.7001);
 // behind the beam of the missed beat only four colours are left
 float X=70.+604.*sat((t-.79)/.192),gone=step(b.x,X-10.)*step(.79,t);
 c=mix(c,doctorFew(c),gone);a.rgb=min(c,vec3(1.))*a.a;
 if(light)return a;
 vec4 n=textureLod(tex,uv,3.+more),f=vec4(0.);
 for(int i=0;i<4;i++){float r=float(i)*1.5708+.5;f+=.25*textureLod(tex,uv+vec2(cos(r),sin(r))*.012,4.4+more);}
 float glow=(.50*max(0.,n.g-n.r-.03)+.9*max(0.,f.g-max(f.r,f.b)-.012))*(1.-gone);
 float ember=(.10+.42*kick)*smoothstep(.235,.27,t)*(1.-smoothstep(.70,.76,t))*exp(-sq(max(0.,length(q-vec2(324.,404.))-118.)/34.));
 float dark=1.-a.a;vec3 add=vec3(.20,1.,.36)*glow*(dark+.18*a.a)+vec3(.30,1.,.42)*ember*dark*.5;
 return a+vec4(add,(glow*.6+ember*.32)*dark);
}
// The monitor reads the old logo: ahead of the beam it falls into large pixels, behind it every column is pressed into the flat line.
vec4 doctorCut(vec2 uv,float t,vec2 p,float k){
 vec2 q=uv*800.;float X=-18.+4484.*t,s=(X-doctorDot(q).x)/114.;vec4 old=vec4(0.),next=doctorLayer(liveMap,uv,t);
 if(s<1.2){
  float size=s<-1.1?0.:s<-.55?1.9:3.8,h=max(.014,1.+.11*exp(-sq((s+.14)/.16))-smoothstep(0.,1.,s));
  vec2 b=size>0.?(floor((q-20.)/size)+.5)*size+20.:q;float y=286.+(b.y-286.)/h;
  if(y>0.&&y<800.)old=textureLod(prevMap,vec2(b.x,y)/800.,size>0.?max(0.,log2(size/h*res/800.)-.3):0.);
  if(size>3.){float on=step(mix(.42,.16,smoothstep(.3,1.,s)),old.a);vec3 c=old.rgb/max(old.a,.01);float l=dot(c,vec3(.34,.46,.2)),g=floor(smoothstep(0.,.55,s)*4.)/4.;
   vec3 e=l>.6?vec3(.863,1.,.706):l>.25?vec3(.208,.94,.31):vec3(.04,.56,.243);old=vec4(mix(floor(c*7.+.5)/7.,e,g),1.)*on;}
  old*=step(s,1.05);
 }
 return next+(1.-next.a)*old;
}`
