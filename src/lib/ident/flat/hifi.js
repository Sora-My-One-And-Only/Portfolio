export const notes={
 idea:'兔子就是那把用废铁拼出来的 V 形吉他：两只长耳朵是琴身的两翼，脸是白色护板，眼睛是带黄色 X 的音量旋钮，蝴蝶结是一颗蝶形螺母，中间嵌着播放器。琴颈从 SORA STUDIO 中间穿过，白色裂纹大字压在青色爆炸形上。2.5 秒正好六拍：旧标志先被敲成一块块钢板，播放器放出闪电，把钢板按拍吸过来，拼成吉他和字；静一下，第三拍一记扫弦，标题裂开，颜色像半调网点一样从播放器铺出去。之后一直跟着拍子：字母轮流跳，旋钮和齿轮每拍转一格，爆炸形像均衡器，每两小节钢板飞出去翻一圈再被吸回来。',
 research:'标题是白色粗重的斜体漫画字，两行错落，裂纹从左下往右上、越往右越平，右下有硬黑影；预告片片尾里标题先完整出现，再被一鞭打裂，后面喷出黄色。主角用原本捡垃圾的磁力杆吸来废铁，成了他的吉他；世界和战斗都跟着节拍动；光和雾画成半调网点。取舍：不画主角和猫，不描原标题的字。',
 sources:['https://news.xbox.com/en-us/2023/10/04/hi-fi-rush-exclusive-oral-history/','https://www.techradar.com/gaming/the-making-of-hi-fi-rush-with-director-john-johanas','https://en.wikipedia.org/wiki/Hi-Fi_Rush','https://www.gcores.com/articles/181912','https://gdcvault.com/play/1034330/3D-Toon-Rendering-in-Hi'],
}
export const overlap=.445
export const legibleAt=.58
export const rest=.75
export const fit=.92
const ink='#0b0a14',paper='#ffffff',sky='#00dcf2',deep='#00a9c9',sun='#ffdf2b',red='#ee2a24'
const steel='#c3dbe8',gold='#ffd21c',wine='#a80f22',mist='#b4c6de',wood='#2a1a22',cream='#ffe9a0',coral='#ff7a55'
const {sin,cos,PI,abs,min,max,exp,floor,hypot,pow}=Math,D=PI/180
// ---- geometry, worked out once ----
// Paths become plain rings of points, so that a slash can really cut them.
const rings=d=>{
 const all=[];let ring,x=0,y=0
 for(const [,op,args] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)){
  const n=(args.match(/-?[\d.]+/g)||[]).map(Number)
  if(op==='M')all.push(ring=[[x=n[0],y=n[1]]])
  else if(op==='L')for(let i=0;i<n.length;i+=2)ring.push([x=n[i],y=n[i+1]])
  else if(op==='H')ring.push([x=n[0],y])
  else if(op==='V')ring.push([x,y=n[0]])
  else if(op==='C')for(let i=0;i<n.length;i+=6){
   const [a,b,c,e,f,g]=n.slice(i,i+6)
   for(let j=1;j<=14;j++){const v=j/14,w=1-v;ring.push([w*w*w*x+3*w*w*v*a+3*w*v*v*c+v*v*v*f,w*w*w*y+3*w*w*v*b+3*w*v*v*e+v*v*v*g])}
   x=f;y=g
  }
 }
 return all
}
const map=(shape,f)=>shape.map(r=>r.map(f))
const text=shape=>shape.map(r=>'M'+r.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z').join('')
const wild=i=>{const v=sin(i*127.1+3.7)*43758.5453;return v-floor(v)}
// The part of a shape on one side (-1 above, 1 below) of a cut [x,y,angle]. Loose ends are joined along the cut,
// so holes and separate pieces come out right; `rough` bites small chips out of the edge.
const half=(shape,[x,y,a],side,rough=0)=>{
 const r=a*D,nx=-sin(r)*side,ny=cos(r)*side,tx=cos(r),ty=sin(r),out=[],run=[]
 for(const ring of shape){
  const d=ring.map(p=>(p[0]-x)*nx+(p[1]-y)*ny),n=ring.length
  if(d.every(v=>v>=0)){out.push(ring);continue}
  const first=d.findIndex((v,i)=>v<0&&d[(i+1)%n]>=0);let go
  if(first>=0)for(let j=0;j<n;j++){
   const i=(first+j)%n,k=(i+1)%n,p=ring[i],q=ring[k]
   if(d[i]<0===d[k]<0){if(go)go.p.push(q);continue}
   const m=d[i]/(d[i]-d[k]),c=[p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m],s=(c[0]-x)*tx+(c[1]-y)*ty
   if(d[k]>=0)run.push(go={p:[c,q],s:[s]});else{go.p.push(c);go.s.push(s);go=null}
  }
 }
 const ends=run.flatMap(c=>c.s.map((s,e)=>({s,c,e}))).sort((p,q)=>p.s-q.s)
 ends.forEach((e,i)=>{e.c['to'+e.e]=ends[i^1]})
 const edge=(p,q)=>{
  const pts=[];if(rough)for(let i=floor(min(p,q)/11)+1;i*11<max(p,q);i++){const s=i*11+wild(i+.5+a)*7-3.5,h=wild(i+a*2)*rough;if(s>min(p,q)+3&&s<max(p,q)-3)pts.push([x+tx*s+nx*h,y+ty*s+ny*h])}
  return p<q?pts:pts.reverse()
 }
 for(const c of run)if(!c.done){
  const ring=[];let now=c,end=1
  do{now.done=1;ring.push(...(end?now.p:[...now.p].reverse()));const next=now['to'+end];ring.push(...edge(now.s[end],next.s));now=next.c;end=1-next.e}while(!now.done)
  out.push(ring)
 }
 return out
}
// Parts of a shape from top to bottom. cut: [x,y,angle,rough]; move of every part: [slip along the cut, lift, degrees].
const carve=(whole,cuts,moves)=>{
 let rest=whole;const parts=[]
 for(const cut of cuts){parts.push(half(rest,cut,-1,cut[3]));rest=half(rest,cut,1,cut[3])}
 parts.push(rest)
 return parts.map((p,i)=>{const [x,y,a]=cuts[max(0,i-1)]||[0,0,0],[slip,lift,turn]=moves[i]||[0,0,0]
  return {d:text(p),shape:p,x,y,turn:turn*D,dx:slip*cos(a*D)+lift*sin(a*D),dy:slip*sin(a*D)-lift*cos(a*D)}})
}
// The piece of a shape inside a triangle or any other convex region (points clockwise).
const inside=(shape,pts)=>pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return half(s,[p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])/D],1)},shape)

const glyph={
 S:'M202 -8 L186 68 L108 55 L105 69 L156 90 C216 114 208 206 114 208 C66 209 26 203 -6 190 L13 112 L98 137 L102 123 L48 100 C-12 74 2 -4 94 -9 C132 -11 170 -11 202 -8 Z',
 O:'M108 -9 C184 -9 212 42 206 100 C199 170 160 209 96 209 C28 209 -7 162 0 96 C7 32 44 -9 108 -9 Z M90 56 L128 49 L115 143 L78 150 Z',
 R:'M-2 3 L122 -7 C214 -12 222 92 164 118 L212 204 L108 201 L97 140 L90 203 L4 201 Z M90 50 L122 46 L118 89 L87 93 Z',
 A:'M62 -5 L164 -10 L226 202 L128 200 L120 160 L92 162 L80 203 L-12 201 Z M94 114 L108 52 L121 111 Z',
 T:'M-6 -2 L198 -12 L184 66 L136 64 L126 204 L32 200 L44 68 L-2 72 Z',
 U:'M-2 -2 L94 3 L86 134 L108 133 L118 -3 L212 -12 L198 118 C188 222 0 226 1 118 Z',
 D:'M-3 1 L108 -8 C236 -10 230 206 98 204 L5 200 Z M88 54 L110 52 L128 72 L122 128 L104 148 L84 149 Z',
 I:'M-6 -3 L108 -12 L92 204 L2 200 Z',
}
// letter, left edge, top, width scale, height scale, turn, cuts, moves of the parts, splinters, scratches
const word=[
 ['S',72,444,.68,.705,-4,[[64,605,-36.4,1.4]],[[4,1,-1.4],[-4,-1,1]],
  [[0,[[176,456],[214,434],[210,466]],7,-4,3]],[[176,428,130,492,6],[60,520,96,486,4]]],
 ['O',222,438,.655,.675,0,[[234,578,-31.5,1.8]],[[4,1,-1.7],[-5,-1,1.2]],
  [[0,[[318,530],[376,482],[376,496]],9,-5,-1.5]],[[218,540,262,474,6],[362,446,312,502,5]]],
 ['R',424,443,.665,.70,2,[[420,573,-29,2]],[[4,1,-1.6],[-4,-1,1]],
  [[0,[[520,517],[592,468],[592,484]],9,-6,-1.5]],[[534,422,460,526,6],[434,440,444,516,4]]],
 ['A',572,412,.715,.785,4,[[560,553,-20,1.8]],[[5,1,-1.4],[-5,-1,1]],
  [[0,[[730,380],[752,380],[739,492]],8,-5,1.5]],[[750,420,684,456,6],[600,466,594,520,5]]],
 ['S',56,612,.49,.515,-4,[[54,671,-17,1]],[[3,.6,-1.8],[-3,-.6,.6]],[[1,[[56,692],[66,684],[72,742]],-5,2,-2]],[[164,684,116,716,5]]],
 ['T',165,600,.475,.53,-2,[[172,705,-20,1]],[[3,.6,-2],[-4,-.6,1.4]],[[0,[[240,658],[256,586],[272,640]],4,-4,2]],[[206,590,190,644,5]]],
 ['U',268,602,.445,.505,0,[[262,669,-15,1.2]],[[3,.6,-1.4],[-4,-.6,1]],[[0,[[344,602],[374,584],[368,618]],6,-5,3]],[[290,592,280,644,4]]],
 ['D',413,602,.485,.52,2,[[398,697,-5,.8]],[[3,.6,-.8],[-4,-.6,1.4]],[],[[512,616,470,640,5],[430,590,420,644,4]]],
 ['I',526,605,.45,.52,4,[[505,688,-5,.8]],[[3,.6,-1],[-4,-.6,1.4]],[[0,[[556,608],[592,582],[582,622]],6,-5,3]],[[528,650,542,612,4]]],
 ['O',588,599,.575,.55,6,[[574,682,-5,1.4]],[[3,.6,-1.4],[-5,-.6,1.4]],[[0,[[640,681],[714,662],[714,674]],9,-3,-1]],[[596,602,584,656,6],[700,592,666,626,5]]],
]
// Verticals fan out from a point far below the word, as in a title drawn with a wide lens.
const fan=([x,y])=>[x+((x-350)/400*.17+.07)*(620-y),y-.045*(x-400)]
const place=([ch,x,y,kx,ky,turn])=>{const a=turn*D;return map(rings(glyph[ch]),([X,Y])=>{const u=(X-100)*kx,v=(Y-100)*ky;return fan([x+100*kx+u*cos(a)-v*sin(a),y+100*ky+u*sin(a)+v*cos(a)])})}
// chips: [part, triangle, dx, dy, degrees]; scratches: wide at the edge of the letter, running out inside it
const letters=word.map(w=>{
 const whole=place(w),parts=carve(whole,w[6],w[7])
 const box=whole[0],mid=j=>(min(...box.map(p=>p[j]))+max(...box.map(p=>p[j])))/2
 return {whole:text(whole),hole:text(whole.slice(1)),x:mid(0),y:mid(1),parts,
  chips:(w[8]||[]).map(([part,tri,dx,dy,turn])=>{const s=inside(parts[part].shape,tri),p=s.flat(),x=p.reduce((a,q)=>a+q[0],0)/p.length,y=p.reduce((a,q)=>a+q[1],0)/p.length
   return {part,d:text(s),x,y,dx,dy,turn:turn*D}}),
  nicks:(w[9]||[]).map(([x,y,X,Y,b])=>{const l=hypot(X-x,Y-y),nx=(y-Y)/l*b*.5,ny=(X-x)/l*b*.5;return text(inside(whole,[[x+nx,y+ny],[x-nx,y-ny],[X,Y]]))})}
})
// ---- the guitar, drawn upright around the middle of the face, then seen from slightly above ----
const lens=y=>1-y*.0005,sink=y=>y*(1-y*.00022)
const tilt=d=>map(rings(d),([x,y])=>[x*lens(y),sink(y)]),G=d=>text(tilt(d))
const wing='M-106 -30 L-150 -160 L-166 -212 C-170 -226 -166 -234 -155 -237 L-116 -246 C-105 -248 -97 -244 -92 -234 L-74 -196 L0 -62 L0 -20 Z'
const mirror=s=>map(s,([x,y])=>[-x,y])
const ears={
 L:carve(tilt(wing),[[-150,-96,12]],[[2,2,-2],[0,0,0]]),
 R:carve(mirror(tilt(wing)),[[60,-146,-17]],[[4,3,-2.5],[-2,-1,0]]),
}
const g={
 face:G('M-114 -50 C-116 -66 -102 -78 -86 -82 L-42 -88 L0 -60 L42 -88 L86 -82 C102 -78 116 -66 114 -50 L123 -8 C125 4 121 18 113 28 L93 57 C85 68 73 78 59 85 L24 104 H-24 L-59 85 C-73 78 -85 68 -93 57 L-113 28 C-121 18 -125 4 -123 -8 Z'),
 faceShade:G('M114 -50 L123 -8 C125 4 121 18 113 28 L93 57 C85 68 73 78 59 85 L24 104 H-24 L-52 89 C40 98 108 40 104 -60 Z'),
 mask:G('M-93 -48 C-94 -57 -88 -63 -79 -65 L-45 -69 L0 -39 L45 -69 L79 -65 C88 -63 94 -57 93 -48 L103 -8 C104 2 101 12 95 20 L78 44 C71 53 62 60 51 66 L20 82 H-20 L-51 66 C-62 60 -71 53 -78 44 L-95 20 C-101 12 -104 2 -103 -8 Z'),
 maskShade:G('M79 -65 C88 -63 94 -57 93 -48 L103 -8 C104 2 101 12 95 20 L78 44 C71 53 62 60 51 66 L20 82 H-20 L-46 69 C28 66 80 30 79 -65 Z'),
 lightL:G('M-152 -190 L-143 -192 L-98 -62 L-105 -52 Z'),
 shadeL:G('M-104 -256 L-60 -272 L10 -76 L0 -20 L-30 -40 Z'),
 plate:G('M-178 -194 L-174 -242 L-156 -258 L-102 -266 L-76 -208 L-88 -198 L-100 -208 Z'),
 plateShade:G('M-118 -264 L-102 -266 L-76 -208 L-88 -198 L-100 -208 L-110 -207 Z'),
 plateLight:G('M-156 -258 L-144 -260 L-158 -198 L-172 -196 Z'),
 shadeR:G('M150 -276 L200 -276 L116 -20 L86 -20 L94 -66 Z'),
 guard:G('M22 -72 L99 -221 L106 -227 H131 L137 -216 L90 -66 Z'),
 neck:G('M-23 86 L23 86 L23 510 L-23 510 Z'),
 wood:G('M-17.5 86 L17.5 86 L17.5 506 L-17.5 506 Z'),
 head:G('M-23 490 L23 490 L58 540 L42 586 L0 632 L-42 586 L-58 540 Z'),
 headShade:G('M8 490 L23 490 L58 540 L42 586 L0 632 Z'),
 bow:'M8 -9L58 -35L78 -27L72 2L81 31L64 39L8 11Z',
 bowShade:'M8 11L64 39L81 31L72 2L40 8Z',
}
// Printed shade: a 45 degree screen, the dots shrink away from the line x,y -> X,Y (to its left) over the width w.
const screenDots=(x,y,X,Y,w,step=9)=>{
 const l=hypot(X-x,Y-y),tx=(X-x)/l,ty=(Y-y)/l;let d=''
 for(let i=-60;i<60;i++)for(let j=-60;j<60;j++){
  const px=(i+j)*step*.7071,py=(i-j)*step*.7071,s=(px-x)*tx+(py-y)*ty,q=(px-x)*ty-(py-y)*tx
  if(s<0||s>l||q<-step||q>w)continue
  const r=step*.62*(1-max(0,q)/w);if(r>.9)d+='M'+(px+r).toFixed(1)+' '+py.toFixed(1)+'A'+r.toFixed(1)+' '+r.toFixed(1)+' 0 1 0 '+(px-r).toFixed(1)+' '+py.toFixed(1)+'A'+r.toFixed(1)+' '+r.toFixed(1)+' 0 1 0 '+(px+r).toFixed(1)+' '+py.toFixed(1)+'Z'
 }
 return d
}
const tone={L:screenDots(-26,-30,-122,-300,34),mask:screenDots(-30,70,82,-60,14,9)}
const wheel=(r,n,h,deep=.78)=>{let s='';for(let i=0;i<n;i++){const a=i*2*PI/n,w=PI/n,q=(k,b)=>(r*k*cos(a+b)).toFixed(1)+' '+(r*k*sin(a+b)).toFixed(1);s+=(i?'L':'M')+q(deep,-w*.9)+'L'+q(deep,-w*.52)+'L'+q(1,-w*.36)+'L'+q(1,w*.36)+'L'+q(deep,w*.52)}return s+'Z'+(h?`M${h} 0A${h} ${h} 0 1 0 ${-h} 0A${h} ${h} 0 1 0 ${h} 0Z`:'')}
const gear=wheel(46,10,15),knurl=wheel(36,18,0,.92)
// ---- the ground: a burst whose spikes are the bars of an equaliser. tip x, tip y, share of the beat, notch after it x, y
// tip x, tip y, share of the beat, notch after it x, y, reach of the yellow echo
const spikes=[[238,196,.7,232,300,.62],[108,226,1,204,350,1],[70,336,.5,158,414,1],[28,440,.9,96,506,1],[56,560,.5,88,622,1],[26,668,1,84,712,1],[82,774,.6,170,724,.9],[214,768,.8,264,724,1],[318,780,1,352,728,.93],[478,780,.7,510,724,.97],[594,768,1,640,722,1],[728,778,.6,712,688,.9],[772,672,1,716,628,1],[744,596,.5,738,560,1],[774,494,.9,742,456,1],[748,392,.6,716,388,1],[772,240,1,634,336,1],[700,184,.6,586,274,1],[608,152,.9,536,230,1],[500,200,.4,428,214,.8],[356,206,.5,300,262,.7]]
const rays=[[-172,-164],[-153,-148],[-139,-128],[-116,-111],[-64,-57],[-46,-41],[-33,-23],[-14,-9],[2,11],[24,29],[40,50],[66,72],[104,110],[126,137],[150,155],[166,177]]
const C=[404,500]
const burst=(push,turn=0,grow=1,echo=0)=>{
 const a=turn*D,go=(x,y,l)=>{const X=x-C[0],Y=y-C[1],h=hypot(X,Y),k=(h+l)/h*grow;return (C[0]+(X*cos(a)-Y*sin(a))*k).toFixed(1)+' '+(C[1]+(X*sin(a)+Y*cos(a))*k).toFixed(1)}
 return 'M'+spikes.map(([x,y,k,X,Y,e],i)=>go(x,y,push(i)*k-(echo?(1-e)*hypot(x-C[0],y-C[1]):0))+'L'+go(X,Y,0)).join('L')+'Z'
}
// ---- time. 144 beats a minute: the 2.5 seconds are exactly six beats, everything happens on a sixteenth of them ----
const N=1/24
const ring=(t,n,life,speed)=>{const a=t-n*N;return a<0?0:exp(-a/life)*cos(a*speed)}     // swings and dies away
const thump=(t,n,life=.035)=>{const a=t-n*N;return a<0?0:exp(-a/life)*min(1,.4+a*70)}    // jumps up, dies away
const snap=(t,n)=>{const a=t-n*N;return a<0?0:1-exp(-a*60)*cos(a*85)}                    // clicks over to 1
const jump=(t,n)=>{const a=(t-n*N)/.066;return a<0?0:a<1?4*a*(1-a):a<1.5?.8*(a-1)*(1.5-a):0}
// After the strum the groove runs on the second clock: time since the last start of something that comes back every few sixteenths.
const loop=(now,n,every)=>{const a=now-n*N;return a<0?-1:a%(every*N)}
const clicks=(now,n,every)=>{const a=(now/N-n)/every;return a<0?0:floor(a+1e-9)+snap(loop(now,n,every),0)}
const span=(t,a,b)=>{const k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
const kept=new Map()
const shape=d=>{if(typeof d!=='string')return d;let p=kept.get(d);if(!p)kept.set(d,p=new Path2D(d));return p}
// step on which every letter clicks into place, the side it comes from, its height on the beat and on the offbeat
const cue=[[7,-26,6,11,3],[8,4,-28,4,12],[9,-6,-28,7,14],[10,30,-8,16,4],[10.2,-20,16,5,10],[10.4,-8,24,12,3],[10.6,0,26,3,12],[10.8,0,26,9,4],[11,8,24,4,11],[11.2,24,14,13,5]]
const heart=[409.7,383.9]
// a flash of lightning between two points; it is redrawn every sixtieth, like a drawing on twos
const bolt=(x,y,X,Y,seed,wide=16)=>{let d='M'+x+' '+y;const l=hypot(X-x,Y-y),nx=(y-Y)/l,ny=(X-x)/l,n=max(3,floor(l/34));for(let i=1;i<n;i++){const k=i/n+(wild(seed+i*3.1)-.5)*.5/n,h=(wild(seed*1.7+i*5.3)-.5)*2*wide*(i%2?1:-.55);d+='L'+(x+(X-x)*k+nx*h).toFixed(1)+' '+(y+(Y-y)*k+ny*h).toFixed(1)}return new Path2D(d+'L'+X+' '+Y)}
export function paint({c,at},t,now=t){
 const u=c.canvas.width/800;c.setTransform(u,0,0,u,0,0)
 c.lineJoin='miter';c.lineCap='butt';c.miterLimit=4
 // The comic keeps its own ink and paper by day as well, so these colours are set directly.
 const fill=(d,k)=>{c.fillStyle=k;c.fill(shape(d),'evenodd')}
 const stroke=(d,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(shape(d))}
 const disc=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,max(0,r),0,2*PI);c.fill()}
 const seg=(x,y,X,Y,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const clip=(d,fn)=>{c.save();c.clip(shape(d));fn();c.restore()}
 const move=(p,fn,k=1)=>at(p.x+p.dx*k,p.y+p.dy*k,p.turn*k,()=>{c.translate(-p.x,-p.y);fn(p.d)})
 const part=(d,k,w=13)=>{stroke(d,ink,w);fill(d,k)}
 const screw=(x,y,r,a=.4,k=steel)=>at(x,y,a,()=>{disc(0,0,r+2.6,ink);disc(0,0,r,k);seg(-r*.66,0,r*.66,0,ink,r*.36);seg(0,-r*.66,0,r*.66,ink,r*.36)})
 // Something arrives on step n: it is there at once, a little too far out, and clicks home.
 const land=(n,x,y,dx,dy,turn,fn)=>{const a=t-(n-1)*N;if(a<0)return;const k=exp(-a*44)*cos(a*92);at(x+dx*k,y+dy*k,turn*k,()=>{c.translate(-x,-y);fn()})}
 const twos=floor(t*60+1e-6),strum=t-.5,lo=loop(now,16,4),hi=loop(now,18,4),bar=floor((now/N-16)/4+1e-9)&3
 const beat=max(thump(t,0),thump(t,4),thump(t,8),thump(t,12,.05),thump(lo,0)),bye=span(t,.79,.86)-span(t,.93,1)
 // ---- the ground jumps out on the third beat and then plays like an equaliser
 if(strum>=0){
  const grow=min(1.018,1-exp(-strum*52)*cos(strum*44)*.93)
  const push=i=>13*max(thump(lo,0)*(.35+.65*wild(i+40*bar)),.6*thump(hi,0)*wild(i+200+40*bar),.5*thump(t,14)*wild(i+160))+10*bye*wild(i+9)
  const d=new Path2D(burst(push,0,grow)),y=new Path2D(burst(i=>push(i)*.6,4.6,.99*grow,1))
  fill(y,sun);stroke(d,ink,9);fill(d,sky)
  clip(d,()=>{let r='';for(const [a,b] of rays){const p=(r,q)=>(420+r*cos(q*D)).toFixed(1)+' '+(388+r*sin(q*D)).toFixed(1);r+='M'+p(90,(a+b)/2)+'L'+p(640,a)+'L'+p(640,b)+'Z'}
   fill(r,deep)
   // speed lines of the strum
   const k=strum/.11;if(k<1)for(let i=0;i<26;i++){const a=(i+wild(i+7)*.8)/26*2*PI,v=70+k*520*(.7+.6*wild(i+3)),l=(150+120*wild(i+11))*(1-k),w=5*(1-k)+1,x=404+v*cos(a),y=452+v*sin(a),nx=-sin(a)*w/2,ny=cos(a)*w/2
     fill(new Path2D('M'+x+' '+y+'L'+(x+l*cos(a)+nx)+' '+(y+l*sin(a)+ny)+'L'+(x+l*1.5*cos(a))+' '+(y+l*1.5*sin(a))+'L'+(x+l*cos(a)-nx)+' '+(y+l*sin(a)-ny)+'Z'),ink)}
  })
 }
 // ---- the magnet: lightning from the player in the bow to whatever comes next
 const flash=(d,w)=>{stroke(d,'#12c8ff',w);stroke(d,'#f2feff',w*.42)}
 if(t<.46)for(const [n,x,y] of [[4,318,96],[4,548,112],[5,292,214],[6,420,268],[7,140,520],[8,296,512],[9,505,508],[10,655,478],[10.4,190,664],[10.8,460,654],[11,640,646]]){
  const a=(t-(n-2.9)*N)/(1.9*N);if(a<0||a>1.12)continue
  flash(bolt(...heart,heart[0]+(x-heart[0])*min(1,.35+a),heart[1]+(y-heart[1])*min(1,.35+a),twos+n*9,20),7*(1-abs(a-.7)*.8))
 }
 // ---- the guitar
 const cocked=span(t,.452,.496)*(strum<0),spread=-3.4*cocked+7*ring(t,12,.055,150)+3*ring(lo,0,.04,120)+1.6*ring(hi,0,.03,130)+4*bye
 const nod=1.2*cocked-3.4*ring(t,12,.05,62)-2*ring(lo,0,.05,70)-2.5*bye,open=1+1.8*thump(t,12,.05)+.9*thump(lo,0)
 const trip=loop(now,20,32),a1=trip<0?-1:trip/(2*N),away=a1>0&&a1<1?sin(PI*a1):0
 at(420,281,.1,()=>{
  c.scale(.915,.915)
  // neck, frets, strings and headstock shoot down out of the player on step 7
  const out=t<6*N?0:min(1,(t-6*N)/.03+.25)
  if(out)clip(new Path2D('M-140 70H140V'+(90+out*640).toFixed(0)+'H-140Z'),()=>{
   for(const e of [-1,1])for(const [y,x,a] of [[560,49,.12],[592,34,.5]])at(e*lens(y)*x,sink(y),e*(a+.5*ring(y===560?lo:hi,0,.03,130)),()=>{part('M-6 -3.5H12V3.5H-6Z',steel,9);part('M11 -9H22C27 -9 27 9 22 9H11Z',steel,9)},e,1)
   stroke(g.neck,ink,11);fill(g.neck,red);fill(g.wood,wood)
   for(let i=0;i<12;i++){const y=134+i*31;seg(-17.5*lens(y),sink(y),17.5*lens(y),sink(y),'#c9b58e',3)}
   const loud=strum<0?0:6.5*exp(-strum/.075)+2.4*thump(lo,0,.05)
   for(let i=0;i<4;i++){const x=(i-1.5)*8.6,X=x*lens(500),y0=sink(100),y1=sink(506),m=(y0+y1)/2,q=(y0+m)/2,r=(m+y1)/2,w=loud*(i%2?1:.8)
    const line=e=>i%2?`M${x} ${y0}Q${(x+X)/2+e*w*2} ${m} ${X} ${y1}`:`M${x} ${y0}Q${x*.95+e*w*2} ${q} ${(x+X)/2} ${m}Q${X*1.04-e*w*2} ${r} ${X} ${y1}`
    if(w>.4){stroke(new Path2D(line(1)),'#f4f8fb',1.8);stroke(new Path2D(line(-1)),'#f4f8fb',1.8)}else stroke(new Path2D(line(0)),'#f4f8fb',2.5)}
   part(g.head,red,12);fill(g.headShade,wine)
  })
  at(0,113,nod*D,()=>{c.translate(0,-113)
   // gear at the root of the left ear: one tooth further on every offbeat
   land(5,-124*lens(-60),-62,-30,-6,-1.4,()=>at(-124*lens(-60),-62,.1+.6283*clicks(now,14,4),()=>{part(gear,cream,12);stroke('M26 17A31 31 0 0 1 -26 17','#d9a53c',6)}))
   const ear=(e,fn)=>land(4,e*62,-50,e*24,-30,e*.3,()=>at(e*62,-50,e*spread*D,()=>{c.translate(-e*62,50);fn()}))
   ear(-1,()=>at(10,11,0,()=>{for(const p of ears.L)move(p,d=>{fill(d,ink);stroke(d,ink,14)},open);if(t>=4*N&&!away){fill(g.plate,ink);stroke(g.plate,ink,14)}}))
   ear(1,()=>at(10,11,0,()=>{for(const p of ears.R)move(p,d=>{fill(d,ink);stroke(d,ink,14)},open)}))
   land(6,0,20,0,-34,0,()=>at(10,11,0,()=>{fill(g.face,ink);stroke(g.face,ink,14)}))
   ear(-1,()=>{
    for(const p of ears.L)move(p,d=>stroke(d,ink,16),open)
    for(const p of ears.L)move(p,d=>{fill(d,red);clip(d,()=>{fill(g.shadeL,wine);fill(tone.L,wine);fill(g.lightL,coral)})},open)
   })
   ear(1,()=>{
    for(const p of ears.R)move(p,d=>stroke(d,ink,16),open)
    for(const p of ears.R)move(p,d=>{fill(d,red);clip(d,()=>{fill(g.shadeR,wine);stroke(g.guard,ink,8);fill(g.guard,paper)})},open)
    ;[[114,-198,-.5,13],[98,-154,.4,15],[82,-110,1.2,17]].forEach(([x,y,a,n],i)=>at(x*lens(y),sink(y),a+(i%2?-.9:.9)*(snap(loop(now,n,12),0)-snap(loop(now,n,12),6)),()=>{disc(0,0,13,ink);seg(0,-3,0,-10,paper,3.4)}))
   })
   // the bolted plate: on the fifth beat it jumps off, turns over in the air and is pulled back
   ear(-1,()=>land(5,-127,-240,-20,-26,-.5,()=>{
    const a=a1,k=ring(trip,2,.03,110),x=-127-84*away,y=-238+6*away
    if(away&&a>.3)flash(bolt(-112,-236,x+20,y,twos,9),5)
    at(x+5*k,y,-2*PI*(a>0&&a<1?a*a*(3-2*a):0)+.07*k,()=>{c.translate(127,238)
     part(g.plate,steel,11);fill(g.plateShade,'#8ea8c6');fill(g.plateLight,paper)
     screw(-153*lens(-218),sink(-218),7.8,.5,paper);screw(-105*lens(-229),sink(-229),7.8,1.1,paper)})
   }))
   // head
   land(6,0,20,0,-34,0,()=>{
    part(g.face,red,16);fill(g.faceShade,wine)
    stroke(g.mask,ink,9);fill(g.mask,paper);fill(g.maskShade,mist);clip(g.mask,()=>fill(tone.mask,mist))
    for(const e of [-1,1]){const turn=PI/2*(e<0?clicks(now,16,4):-clicks(now,18,4))
     at(48*e,-2,turn,()=>{fill(knurl,ink);stroke('M-13 -13L13 13M13 -13L-13 13',sun,10);at(0,0,e<0?-.9:.5,()=>seg(0,-25,0,-32,paper,4))},1+.07*thump(e<0?lo:hi,0))}
    // the pickup counts the six beats
    const lamp=floor(now*6+1e-6)%6
    at(0,55,-.09,()=>{part('M-36 -9H36V9H-36Z',ink,3);for(let i=0;i<6;i++)disc((i-2.5)*11,0,i===lamp?4.6:3.4,i===lamp?sun:steel)})
    for(const [x,y,a] of [[-82,-51,.2],[82,-51,.9],[-62,49,.6],[62,49,.1]])at(x,y,a,()=>{disc(0,0,4.6,ink);disc(0,0,2.9,steel);seg(-2.6,0,2.6,0,ink,1.6)})
   })
  })
  // bow: a wing nut around the player, whose light starts everything
  const wide=1+.13*beat
  land(6,0,113,0,20,0,()=>{for(const e of [-1,1])at(0,113,e*.12*ring(t,12,.05,120),()=>{part(g.bow,gold,12);fill(g.bowShade,'#f59a00')},e*wide,1+.06*beat)})
  at(0,113,0,()=>{disc(0,0,25,ink);disc(0,0,18,t<.5?'#7ff3ff':paper);disc(0,0,7.5,ink)},min(1,t/.035)*(1+.2*beat))
 })
 // ---- the name
 const cracks=letters.map((l,i)=>{const a=strum-.0045*[3,1,1,3,4,3,1,1,2,4][i];return a<0?0:1+1.1*exp(-a*30)*cos(a*70)+.8*(thump(lo,0)*(cue[i][3]>8)+thump(hi,0)*(cue[i][4]>8))})
 const hop=i=>{const v=(i%4)*.002;return cue[i][3]*jump(lo-v,0)+.85*cue[i][4]*jump(hi-v,0)}
 const all=fn=>letters.forEach((l,i)=>{const [n,dx,dy]=cue[i];land(n,l.x,l.y,dx,dy,(i%2?1:-1)*.12,()=>fn(l,cracks[i],i))})
 const bits=(l,k,fn)=>{for(const q of l.chips)move(l.parts[q.part],()=>at(q.x+q.dx*k,q.y+q.dy*k,q.turn*k,()=>{c.translate(-q.x,-q.y);fn(q.d)}),k)}
 const depth=strum<0?8:8+5*snap(t,12)
 all((l,k)=>at(depth,depth,0,()=>{const f=d=>{fill(d,ink);stroke(d,ink,6)};fill(l.whole,ink);for(const p of l.parts)move(p,f,k);if(k)bits(l,k,f)}))
 all((l,k,i)=>at(0,-hop(i),0,()=>{fill(l.whole,ink);if(l.hole)fill(l.hole,ink);stroke(l.whole,ink,5);for(const p of l.parts)move(p,d=>stroke(d,ink,6.5),k);if(k)bits(l,k,d=>stroke(d,ink,6))}))
 all((l,k,i)=>at(0,-hop(i),0,()=>{
  for(const p of l.parts)move(p,d=>fill(d,paper),k)
  if(!k)return
  for(const q of l.chips)move(l.parts[q.part],()=>{fill(q.d,ink);stroke(q.d,ink,3)},k)
  for(const d of l.nicks)fill(d,ink)
  bits(l,k,d=>stroke(d,ink,6));bits(l,k,d=>fill(d,paper))
 }))
 // ---- the strum: a lash across the word, a star on the strings, splinters
 const lash=(x0,y0,cx,cy,x1,y1,a,b,wide,k)=>{const p=[],r=[];for(let i=0;i<=24;i++){const v=a+(b-a)*i/24,w=1-v,x=w*w*x0+2*w*v*cx+v*v*x1,y=w*w*y0+2*w*v*cy+v*v*y1,dx=w*(cx-x0)+v*(x1-cx),dy=w*(cy-y0)+v*(y1-cy),l=hypot(dx,dy),h=wide*pow(sin(PI*i/24),.8);p.push([x-dy/l*h*.25,y+dx/l*h*.25]);r.unshift([x+dy/l*h,y-dx/l*h])}
  const d=text([[...p,...r]]);stroke(d,ink,11);fill(d,k)}
 if(t>.47&&t<.56){const a=span(t,.496,.552),b=span(t,.474,.507);if(b-a>.02){lash(60,712,330,640,742,300,a,b,30,'#a23bff');lash(84,690,340,610,728,318,min(b,a+.05),b,9,'#f0d9ff')}}
 if(strum>=0&&strum<.075){const k=strum/.075,r=(60+110*k)*(1-k**4),q=[];for(let i=0;i<20;i++){const v=i/20*2*PI+.2,z=i%2?.42:i%4?.78:1;q.push([398+r*z*cos(v),470+r*z*sin(v)])}const d=text([q]);stroke(d,ink,10);fill(d,k<.35?paper:sun)}
 if(strum>=0&&strum<.15)for(let i=0;i<18;i++){const k=strum/(.10+.05*wild(i+60));if(k>=1)continue;const l=letters[i%10],a=Math.atan2(l.y-470,l.x-398)+(wild(i)-.5)*1.3,v=(150+190*wild(i+20))*(1-(1-k)**2),z=(16+16*wild(i+30))*(1-k*k),x=l.x+v*cos(a),y=l.y+v*sin(a)+60*k*k
  if(x>30&&x<770&&y>30&&y<770)at(x,y,i+k*9,()=>{const d='M'+(-z)+' '+z*.3+'L'+z*.9+' '+(-z*.5)+'L'+z*.3+' '+z*.6+'Z';stroke(d,ink,7);fill(d,i%5?paper:'#ff9df0')})}
 // ---- knocks: short strokes around the place where something has just clicked in
 for(const [n,x,y,r] of [[4,330,118,74],[4,536,126,74],[6,424,268,150],[7,138,520,96],[8,295,510,96],[9,505,506,96],[10,655,478,104],[22,300,50,58]]){
  const k=n>12?(trip-2*N)/.05:(t-(n-1)*N)/.05;if(k<0||k>=1)continue
  for(let i=0;i<9;i++){const a=(i+.35*wild(i+n))/9*2*PI,v=r*(.8+.45*k),l=r*.5*(1-k)*(i%2?1:.6),w=(1-k)*7,X=x+v*cos(a),Y=y+v*sin(a),nx=-sin(a)*w/2,ny=cos(a)*w/2
   const d=new Path2D('M'+(X+nx)+' '+(Y+ny)+'L'+(X+l*cos(a))+' '+(Y+l*sin(a))+'L'+(X-nx)+' '+(Y-ny)+'Z');stroke(d,ink,5);fill(d,paper)}
 }
}
// Where the plates of the old logo go (800 grid) and on which sixteenth they click in.
const GOAL=[[312,50,4],[322,110,3],[545,120,3],[572,90,4],[290,215,4],[400,250,5],[450,290,5],[655,478,9],[138,522,6],[295,512,7],[505,508,8],[456,650,9.8],[107,674,9.2],[262,655,9.5],[546,647,10],[641,643,10.2]]
// The same without WebGL: the plates keep the colours of the old logo.
export function enter2d(c,from,to,k){
 const w=c.canvas.width,t=k*overlap
 c.save();c.scale(w/800,w/800)
 GOAL.forEach(([X,Y,n],i)=>{
  let f=max(0,min(1,(t/N-n+2.2)/2.2));f*=f*f;if(f>=1)return
  const y=floor(i/4)*200+100,x=(i%4)*200+100-.16*(y-400),off=span(t,.03,.07),z=1-.7*f
  c.save();c.translate(x+(X-x)*f+(wild(i)-.5)*12*off,y+(Y-y)*f+(wild(i+7)-.5)*12*off);c.rotate(((wild(i+3)-.5)*.12*off)+f*(wild(i+5)-.5)*3);c.scale(z,z)
  c.beginPath();c.moveTo(-84,-100);c.lineTo(116,-100);c.lineTo(84,100);c.lineTo(-116,100);c.closePath();c.clip()
  c.drawImage(from,-x,-y,800,800);c.restore()
 })
 c.restore();c.drawImage(to,0,0)
}
export const shader=`
// A 45 degree screen of dots: 0 in the middle of a dot, .7 between four of them.
float hifiDot(vec2 p,float size){vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/size;return length(fract(q)-.5);}
vec4 hifiLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);vec3 c=a.rgb/max(a.a,.001);
 vec2 p=uv*192.-vec2(36.,11.);float d=length(p-vec2(62.4,81.2)),top=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b));
 // sound: with every beat a ring of printed dots runs out over the blue
 float sky=smoothstep(.45,.65,top-low)*smoothstep(.45,.6,c.g)*smoothstep(.5,.7,c.b)*(1.-smoothstep(.25,.45,c.r));
 float b=fract((now*24.-16.)/4.),ring=22.+118.*b,on=step(.66,now)*(1.-b);
 c=mix(c,vec3(.62,.98,1.),sky*on*.8*smoothstep(.05,-.05,hifiDot(p,3.4)-.52*exp(-sq((d-ring)/15.))));
 // before the strum everything is cold steel; the colour spreads from the player as dots
 float spark=max(smoothstep(.35,.55,c.b-c.r),smoothstep(.45,.65,c.b-c.g))*smoothstep(.75,.9,c.b),grey=dot(c,vec3(.30,.55,.15));
 vec3 cold=mix(vec3(.045,.045,.085),vec3(.84,.90,.95),smoothstep(.03,1.,grey*(1.+.35*(top-low))));
 float wave=(t-.5)*2300.-d,dye=smoothstep(.06,-.06,hifiDot(p,4.2)-.80*sat(wave/34.));
 c=mix(mix(cold,c,max(dye,spark*(1.-sky*step(.5,t)))),c,step(60.,wave));
 return vec4(c*a.a,a.a);
}
const vec3 hifiGoal[16]=vec3[16](vec3(312.,50.,4.),vec3(322.,110.,3.),vec3(545.,120.,3.),vec3(572.,90.,4.),vec3(290.,215.,4.),vec3(400.,250.,5.),vec3(450.,290.,5.),vec3(655.,478.,9.),vec3(138.,522.,6.),vec3(295.,512.,7.),vec3(505.,508.,8.),vec3(456.,650.,9.8),vec3(107.,674.,9.2),vec3(262.,655.,9.5),vec3(546.,647.,10.),vec3(641.,643.,10.2));
vec4 hifiCut(vec2 uv,float t,vec2 p,float k){
 vec4 live=hifiLayer(liveMap,uv,t);
 if(t>.428)return live;
 vec2 q=uv*800.,st=uv,m=vec2(0.);float hold=0.,rim=100.,lod=log2(float(textureSize(prevMap,0).x)/800.*20.),off=smoothstep(.03,.07,t);
 for(int i=0;i<16;i++){
  vec3 g=hifiGoal[i];float f=sat((t*24.-g.z+2.2)/2.2);f*=f*f;
  if(f<1.){
   vec2 cell=vec2(float(i%4),float(i/4)),home=cell*200.+100.;home.x-=.16*(home.y-400.);
   float h1=hash(cell+3.),h2=hash(cell+17.),a=(h1-.5)*.14*off+f*(h2-.5)*3.;
   vec2 v=q-mix(home,g.xy,f)-(vec2(h2,h1)-.5)*14.*off;
   v=vec2(cos(a)*v.x+sin(a)*v.y,cos(a)*v.y-sin(a)*v.x)/(1.-.7*f);
   vec2 e=vec2(v.x+.16*v.y,v.y);float inner=100.-max(abs(e.x),abs(e.y));
   if(inner>0.){
    vec2 s=(home+v)/800.;float b=textureLod(prevMap,s,lod).a;
    if(b>.06||f>hold){st=s;m=e;rim=inner;hold=max(hold,f+.0001);}
   }
  }
 }
 vec4 base=textureLod(prevMap,uv,0.);float form=smoothstep(.006,.05,t);
 if(hold<=0.||t<.006)return live+base*(1.-form)*(1.-live.a);
 // the old logo is stamped on steel: light stays light, a plate grows around it, with an ink line and screws
 vec4 old=textureLod(prevMap,st,0.);float lum=dot(old.rgb,vec3(.3,.59,.11))/max(old.a,.001);
 float b=textureLod(prevMap,st,lod).a,th=mix(.95,.10,form),plate=smoothstep(th,th+.05,b),edge=smoothstep(th-.07,th-.02,b);
 vec3 ink=vec3(.043,.039,.078),steel=mix(vec3(.36,.45,.55),vec3(.58,.68,.77),smoothstep(90.,-90.,m.y+.4*m.x));
 steel=mix(steel,vec3(.72,.81,.88),smoothstep(10.,7.,abs(m.x-m.y*.5+40.)));
 steel=mix(steel,vec3(.28,.35,.45),smoothstep(.05,-.05,hifiDot(st*192.,2.6)-.55*smoothstep(10.,100.,m.y+.5*m.x)));
 vec2 corner=abs(m)-80.;float r=length(corner);
 vec3 own=mix(mix(ink,vec3(.90,.95,.99),smoothstep(.05,.72,lum)),old.rgb/max(old.a,.001),1.-form);
 vec3 col=mix(steel,own,smoothstep(.15,.85,old.a));
 col=mix(col,ink,off*smoothstep(10.,8.5,r));col=mix(col,vec3(.90,.94,.97),off*smoothstep(7.,5.5,r)*smoothstep(1.2,2.2,abs(corner.x+corner.y)));
 col=mix(ink,col,plate);col=mix(col,ink,off*smoothstep(5.,3.5,rim));
 float solid=max(edge,plate);vec4 body=mix(old,vec4(col,1.),solid)*mix(1.,solid,form);
 return live+body*(1.-live.a);
}
`
