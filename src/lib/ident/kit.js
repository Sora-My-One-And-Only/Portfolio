// Small drawing helpers for the second version (800 x 800 units). Only tools: every logo has its own forms, letters and materials.
export const TAU=Math.PI*2,lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
export const rgba=(h,a)=>`rgba(${rgb(h).join()},${a})`
export const blend=(a,b,k)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],clamp(k))).toString(16).padStart(2,'0')).join('')}
export const rnd=(a,b=0)=>{const z=Math.sin(a*127.1+b*311.7)*43758.5453;return z-Math.floor(z)}
// a smooth line through points [x,y,width]; gives [x,y,width,tangent x,tangent y]
export function sample(P,n=14,closed=false){
 const N=P.length,at=i=>closed?P[(i+N)%N]:P[clamp(i,0,N-1)],out=[],S=closed?N:N-1
 for(let i=0;i<S;i++)for(let j=0;j<n+(!closed&&i===S-1?1:0);j++){
  const t=j/n,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
  const g=k=>.5*((c[k]-a[k])+2*(2*a[k]-5*b[k]+4*c[k]-d[k])*t+3*(3*b[k]-a[k]-3*c[k]+d[k])*t*t),dx=g(0),dy=g(1),l=Math.hypot(dx,dy)||1
  out.push([f(0),f(1),Math.max(0,P[0].length>2?f(2):0),dx/l,dy/l])
 }
 return out
}
// the outline of a stroke whose width changes (a brush, a blade, a letter)
export function brush(P,{n=14,closed=false,round=false}={}){
 const S=sample(P,n,closed),p=new Path2D(),L=S.map(([x,y,w,a,b])=>[x+b*w/2,y-a*w/2]),R=S.map(([x,y,w,a,b])=>[x-b*w/2,y+a*w/2])
 if(closed){L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();R.reverse().forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}
 L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q))
 const e=S[S.length-1],s=S[0];if(round&&e[2]>.5){const a=Math.atan2(-e[3],e[4]);p.arc(e[0],e[1],e[2]/2,a,a+Math.PI)}
 R.reverse().forEach(q=>p.lineTo(...q))
 if(round&&s[2]>.5){const a=Math.atan2(s[3],-s[4]);p.arc(s[0],s[1],s[2]/2,a,a+Math.PI)}
 p.closePath();return p
}
// a closed smooth outline through points
export function blob(P,n=12){const p=new Path2D();sample(P,n,true).forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p}
export const poly=(...P)=>{const p=new Path2D();P.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p}
export const lin=(c,x,y,X,Y,...S)=>{const g=c.createLinearGradient(x,y,X,Y);S.forEach(([o,k])=>g.addColorStop(o,k));return g}
export const rad=(c,x,y,r,...S)=>{const g=c.createRadialGradient(x,y,0,x,y,r);S.forEach(([o,k])=>g.addColorStop(o,k));return g}
export const fill=(c,p,k,rule)=>{c.fillStyle=k;rule?c.fill(p,rule):c.fill(p)}
export const line=(c,p,k,w,cap='round',join='round')=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=cap;c.lineJoin=join;c.stroke(p)}
export const inside=(c,p,f,rule)=>{c.save();rule?c.clip(p,rule):c.clip(p);f();c.restore()}
export const at=(c,x,y,r,s,f)=>{c.save();c.translate(x,y);c.rotate(r);Array.isArray(s)?c.scale(...s):c.scale(s,s);f();c.restore()}
export const soft=(c,px,f)=>{c.save();c.filter=`blur(${px*c.canvas.width/800}px)`;f();c.restore()}
// draws on a sheet of its own, then lays the sheet on the picture
export function sheet(c,f,{alpha=1,mode='source-over'}={}){
 const o=new OffscreenCanvas(c.canvas.width,c.canvas.height),x=o.getContext('2d');x.setTransform(c.getTransform());f(x)
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=alpha;c.globalCompositeOperation=mode;c.drawImage(o,0,0);c.restore()
}
// ---- time
export const ramp=(t,a,b)=>clamp((t-a)/(b-a)),S=(t,a,b)=>{const k=ramp(t,a,b);return k*k*(3-2*k)},out=k=>1-(1-clamp(k))**3
export const back=(k,o=1.7)=>{k=clamp(k)-1;return 1+(o+1)*k*k*k+o*k*k}
// a push that rings out: 0 before the moment, swings round 1 after it
export const spring=(t,at,d=.03,w=70)=>t<=at?0:1-Math.exp(-(t-at)/d)*Math.cos((t-at)*w)
export const fract=x=>x-Math.floor(x)
// something that comes back every `every` units, first at `from`: the time since it last began, or -1
export const since=(now,from,every)=>now<from?-1:(now-from)%every
// ---- paths
export const many=list=>{const p=new Path2D();list.forEach(q=>p.addPath(q));return p}
export const moved=(p,x,y,s=1,r=0)=>{const q=new Path2D(),a=Math.cos(r)*s,b=Math.sin(r)*s;q.addPath(typeof p==='string'?new Path2D(p):p,{a,b,c:-b,d:a,e:x,f:y});return q}
export const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p}
export const pill=(x,y,w,h,r=h/2)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p}
export const erase=(c,f)=>{c.save();c.globalCompositeOperation='destination-out';f();c.restore()}
// ---- pictures: `spr(key, alpha)` lays a piece of the sheet where it belongs; table: key -> [x, y, w, h on the sheet, x, y, w, h on the stage]
export const sprites=(c,img,table)=>{
 const spr=(k,a=1,mode)=>{const q=table[k];if(!img||!q||a<=.003)return;const was=c.globalAlpha,m=c.globalCompositeOperation;c.globalAlpha=was*Math.min(1,a);if(mode)c.globalCompositeOperation=mode;c.drawImage(img,...q);c.globalAlpha=was;if(mode)c.globalCompositeOperation=m}
 return spr
}
// ---- a second canvas that is kept: `where(x)` draws a mask, `what(x)` is only seen inside it
let veil
export const through=(c,where,what,mode)=>{const n=c.canvas.width;if(!veil||veil.width!==n)veil=new OffscreenCanvas(n,n);const x=veil.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.setTransform(c.getTransform());where(x);x.globalCompositeOperation='source-in';what(x);c.save();c.setTransform(1,0,0,1,0,0);if(mode)c.globalCompositeOperation=mode;c.drawImage(veil,0,0);c.restore()}
// a sprite turned and scaled about a place of the stage, and moved
export const put=(c,spr,k,{x=0,y=0,r=0,s=1,o=[400,400],a=1,mode}={})=>{if(a<=.003||s===0)return;c.save();c.translate(o[0]+x,o[1]+y);if(r)c.rotate(r);Array.isArray(s)?c.scale(...s):s!==1&&c.scale(s,s);c.translate(-o[0],-o[1]);spr(k,a,mode);c.restore()}
// one of the pictures of something turning, small, its middle at x, y; the pictures are cut out around 0, 0
export const chip=(c,spr,k,x,y,s=1,r=0,a=1)=>{if(a<=.003||s<=.01)return;c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,s);spr(k,a);c.restore()}
// a piece that flutters: drawn in upright slices two device pixels wide, f(x) -> how far each one is moved down (null: not there yet)
export const wave=(c,img,table,k,u,f,a=1)=>{
 const q=table[k];if(!img||!q||a<=.003)return;const [sx,sy,sw,sh,x,y,w,h]=q;c.save();c.globalAlpha*=a
 for(let X=Math.floor(x*u);X<(x+w)*u;X+=2){const p=Math.max(x,X/u),e=Math.min(x+w,(X+2)/u),d=e>p?f((p+e)/2):null;if(d!==null)c.drawImage(img,sx+(p-x)/w*sw,sy,(e-p)/w*sw,sh,p,y+d,e-p,h)}
 c.restore()
}
