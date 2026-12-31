// The ears hang as folded steel, then snap open into the winged V when the style rank reaches S.
export const notes={
 idea:'旧标志先被八道刀痕定住：画面褪成蓝黑、沿刀口错位，收刀一声才碎落，碎片翻面变成钢羽。黑影里的兔子垂着一对合拢的刀羽耳，四刀划出两只 X 眼，胸前的评价跟着从 D 跳到 A；S 落下，双耳弹开成青红双翼，整行哥特字从 S 里抽出来。静置时名字里的两个 S 先后点燃，就是 SS。',
 research:'标题按官方预告逐帧看：双翼先是带划痕的灰金属，青色从羽尖灌入，红色从中心星光漫开，字最后才被照亮。量得字宽约为翼展的 1.24 倍，小写高约为大写的三分之二，首尾字母带长刺，末位是红色。碎裂取自追加内容预告里维吉尔的大招：先静止错位，后崩落。评价靠连击从 D 升到 SSS；作曲者说战斗曲到 S 才进副歌，导演在 GDC 讲过重击会让动作短暂停住，所以 S 落下时先停一拍再全部展开。没有查到官方对双翼含义的说明，这里不作解释。字母和羽毛都是重新画的。',
 sources:['https://store.steampowered.com/app/601150/','https://gamewith.net/devil-may-cry-5/article/show/8284','https://www.feed4gamers.com/game-news/188309/interview-lead-composer-kota-suzuki-on-music-that-rocks-in-devil-may-cry-5.htm','https://kotaku.com/devil-may-cry-5s-director-tells-us-how-they-made-combat-1833642299']
}
export const overlap=.332
export const legibleAt=.6
export const fit=.92
const {sin,cos,abs,min,max,hypot,atan2,exp,PI}=Math
const rnd=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const lerp=(a,b,k)=>a+(b-a)*k

// Letters. Baseline 0, x-height 100, stem 27, capital stem 31, straight cuts only.
const glyph={
 S:{o:[[-72,-180],[20,-136],[48,-157],[100,-127],[100,-100],[72,-80],[69,-112],[47,-126],[31,-116],[31,-96],[100,-62],[100,-20],[56,8],[-74,46],[40,-22],[69,-34],[69,-46],[0,-80],[0,-121]]},
 Z:{o:[[-46,-168],[20,-136],[48,-157],[100,-127],[100,-100],[72,-80],[69,-112],[47,-126],[31,-116],[31,-96],[100,-62],[100,-20],[56,8],[-46,36],[40,-22],[69,-34],[69,-46],[0,-80],[0,-121]]},
 o:{o:[[0,-74],[46,-107],[84,-80],[84,-22],[38,7],[0,-21]],i:[[[27,-64],[45,-78],[57,-69],[57,-29],[39,-18],[27,-27]]]},
 r:{o:[[-24,-84],[27,-103],[31,-87],[56,-107],[86,-80],[66,-58],[40,-70],[27,-62],[27,-5],[0,7],[0,-73]]},
 a:{o:[[-10,-62],[42,-107],[80,-81],[80,-22],[98,-12],[66,7],[53,-8],[31,8],[0,-13],[0,-42],[53,-62],[53,-73],[39,-83]],i:[[[27,-33],[53,-43],[53,-25],[38,-15],[27,-22]]]},
 t:{o:[[0,-116],[27,-142],[27,-98],[68,-108],[27,-76],[27,-28],[39,-19],[72,-32],[34,8],[0,-19],[0,-73],[-24,-81],[0,-92]]},
 u:{o:[[-20,-82],[27,-103],[27,-28],[40,-18],[57,-29],[57,-76],[40,-82],[84,-102],[84,-22],[101,-12],[68,7],[56,-8],[33,8],[0,-19],[0,-73]]},
 d:{o:[[0,-71],[42,-102],[57,-93],[57,-120],[36,-128],[84,-151],[84,-22],[101,-12],[68,7],[56,-8],[34,8],[0,-19]],i:[[[27,-62],[43,-74],[57,-66],[57,-29],[40,-18],[27,-27]]]},
 i:{o:[[-20,-82],[27,-103],[27,-23],[45,-13],[14,8],[0,-16],[0,-73]],x:[[-2,-113],[4,-133],[40,-154],[31,-128]]},
 O:{o:[[0,-74],[46,-107],[84,-80],[112,-110],[192,-206],[134,-98],[84,-44],[84,-22],[38,7],[0,-21]],i:[[[27,-64],[45,-78],[57,-69],[57,-29],[39,-18],[27,-27]]]},
 D:{o:[[-40,-166],[20,-140],[50,-154],[100,-118],[100,-26],[42,10],[-42,30],[0,-18],[0,-122]],i:[[[31,-112],[48,-122],[69,-106],[69,-40],[42,-24],[31,-28]]]},
 C:{o:[[-46,-168],[20,-136],[48,-157],[100,-127],[100,-98],[72,-80],[69,-112],[47,-126],[31,-116],[31,-36],[48,-22],[106,-56],[46,14],[0,-20],[0,-121]]},
 B:{o:[[-40,-166],[20,-140],[48,-155],[94,-126],[94,-98],[78,-84],[100,-66],[100,-24],[44,10],[-42,30],[0,-18],[0,-122]],i:[[[31,-114],[47,-122],[64,-111],[64,-100],[31,-88]],[[31,-62],[54,-68],[69,-56],[69,-40],[43,-25],[31,-29]]]},
 A:{o:[[-44,-164],[22,-138],[54,-160],[100,-124],[100,-18],[118,-8],[84,11],[69,-6],[69,-46],[31,-46],[31,-4],[-36,30],[0,-20],[0,-121]],i:[[[31,-112],[50,-126],[69,-111],[69,-73],[31,-73]]]},
}
const line=[['S',0],['o',110],['r',208],['a',300],['Z',438],['t',548],['u',634],['d',744],['i',854],['O',908]]
const K=.64,X0=78.3,BASE=630

// Feathers are torn blades. [across, along]: leading edge going up, trailing edge coming down.
const torn=[
 {l:[[-.55,.03],[-.98,.2],[-1,.44],[-.8,.62],[-.62,.6],[-.6,.74],[-.3,.9]],r:[[.3,.84],[.2,.66],[.62,.8],[.74,.62],[.52,.4],[1.12,.6],[1.18,.34],[.86,.1]]},
 {l:[[-.5,.03],[-.95,.24],[-.9,.5],[-.72,.47],[-.66,.68],[-.36,.86]],r:[[.34,.8],[.42,.7],[.24,.5],[.92,.74],[.98,.5],[.8,.36],[1.02,.32],[.8,.08]]},
 {l:[[-.5,.03],[-1,.3],[-.84,.66],[-.44,.84]],r:[[.24,.88],[.16,.74],[.5,.86],[.62,.66],[.36,.46],[.86,.62],[.96,.46],[.62,.24],[1.2,.4],[1.1,.18],[.7,.05]]},
 {l:[[-.5,.03],[-.9,.18],[-1.05,.4],[-.76,.42],[-.8,.64],[-.42,.82]],r:[[.4,.72],[.26,.56],[.8,.66],[.96,.42],[.66,.26],[1.05,.3],[.7,.06]]},
]
// Root x,y, tip x,y, half width, bend, cut, tone (0 teal, 1 shaded teal, 2 red). Right ear, bottom to top.
const plan=[
 [80,478,170,408,15,-4,0,1],[92,446,204,358,18,-6,1,1],[100,412,232,306,22,-8,2,1],[106,378,262,250,26,-10,3,0],
 [112,338,288,184,28,-12,0,0],[118,294,302,110,29,-12,2,0],[114,256,220,44,25,8,1,1],[126,262,282,22,30,-8,2,0],
 [66,478,128,392,17,5,1,2],[78,424,154,316,19,6,0,2],[88,372,174,238,20,6,3,2],[92,334,186,162,20,6,2,2],[90,314,140,160,18,8,1,2],
]
const collar=[[12,664,142,508,17,0,3],[5,660,114,440,25,-6,2]]

// Judgement: eight cuts [direction in degrees, distance from the middle, slip along the cut].
const cuts=[[15.6,113,15],[27.8,-106,-12],[61.5,138,13],[80,-145,-14],[98.4,34,17],[130.1,-163,12],[150.9,57,-16],[159.6,195,13]]
const order=[5,1,6,3,0,7,2,4]
const strike=j=>.004+.0052*order[j]
const CLICK=.128
const HITS=[.34,.372,.404,.436],TOP=.476,FLICK=.765
const ribbon=[
 ['M3 -10L44 -24L102 -27L154 -21L206 -2L172 1L194 24L148 17L158 40L104 27L56 24L4 8Z','M4 8L56 24L104 27L158 40L148 17L112 6L52 4Z'],
 ['M3 -10L46 -25L108 -26L160 -17L202 6L168 6L184 30L142 20L146 42L98 28L54 25L4 8Z','M4 8L54 25L98 28L146 42L142 20L106 8L50 4Z'],
 ['M2 4L32 22L62 56L86 98L64 86L66 110L42 82L34 98L20 54L4 20Z','M4 20L20 54L34 98L42 82L36 56L18 26Z'],
 ['M2 4L34 24L60 60L78 104L58 88L56 108L38 80L28 92L18 52L4 20Z','M4 20L18 52L28 92L38 80L34 56L18 26Z'],
]
// Long tears that follow the cloth.
const weave=Array.from({length:15},(_,i)=>{const x=20+rnd(i*3.3)*130,y=-20+i*8.6*(.7+.6*rnd(i*7.7)),l=22+34*rnd(i*5.9);return `M${x.toFixed(1)} ${y.toFixed(1)}L${(x+l).toFixed(1)} ${(y-l*.2).toFixed(1)}`}).join('')
const area=p=>p.reduce((s,[x,y],i)=>{const [X,Y]=p[(i+1)%p.length];return s+x*Y-X*y},0)
// Mitred offset of a straight-edged outline: the inner edge of the chisel cut.
function inset(p,d){
 const n=p.length,sg=area(p)>0?1:-1
 return p.map((b,i)=>{
  const a=p[(i+n-1)%n],c=p[(i+1)%n]
  let ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-b[0],vy=c[1]-b[1]
  const lu=hypot(ux,uy),lv=hypot(vx,vy);ux/=lu;uy/=lu;vx/=lv;vy/=lv
  const nx=-(uy+vy)*sg,ny=(ux+vx)*sg,k=max(.3,1+ux*vx+uy*vy)
  return [b[0]+nx*d/k,b[1]+ny*d/k]
 })
}
const poly=(q,p)=>{p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();return q}
function quill(L,W,bend,kind,both,phi=0,dir=1,seed=1){
 const P=([v,s])=>[bend*s*s+v*W,-L*s],T=torn[kind%4]
 const half=(list,dir)=>{
  const q=new Path2D();q.moveTo(0,0);list.forEach(([v,s])=>q.lineTo(...P([v*dir,s])));q.lineTo(...P([0,1]))
  for(let s=.8;s>0;s-=.2)q.lineTo(...P([0,s]));q.closePath();return q
 }
 const lines=new Path2D()
 for(const [v,s,V,S] of [[.3,.1,.62,.36],[.12,.2,.3,.52],[-.34,.12,-.62,.5],[-.14,.3,-.42,.72],[-.55,.2,-.72,.42]]){lines.moveTo(...P([v,s]));lines.lineTo(...P([V,S]))}
 // Graver marks: bundles of parallel strokes that all run the same way across the open wing.
 const a=-.40*dir-phi,ux=cos(a),uy=sin(a),dark=new Path2D(),pale=new Path2D(),hair=new Path2D()
 const mark=(q,v,s,l)=>{const [x,y]=P([v,s]);q.moveTo(x-ux*l,y-uy*l);q.lineTo(x+ux*l,y+uy*l)}
 const n=Math.round(L/34)
 for(let j=0;j<n;j++){
  const s0=(j+.25+.5*rnd(seed*3.7+j))/n,v0=(rnd(seed*9.1+j*2.3)-.5)*1.5,l=W*(.5+.75*rnd(seed*1.9+j*5.1)),m=3+Math.round(3*rnd(seed*4.3+j))
  for(let i=0;i<m;i++)mark(i%3===1?hair:dark,v0+(rnd(seed+j*7+i*1.7)-.5)*.5,s0+i*2.6/L,l*(1-.16*abs(i-m/2+.5)*(1+rnd(i+seed))))
 }
 for(let j=0;j<3;j++){const s0=.2+.27*j+.1*rnd(seed*6.1+j),[x,y]=P([0,s0]),b=.55*dir-phi,l=W*1.5;pale.moveTo(x-cos(b)*l,y-sin(b)*l);pale.lineTo(x+cos(b)*l,y+sin(b)*l)}
 return {L,bend,dark,hair,pale,lead:both?half([...torn[(kind+1)%4].r].reverse(),-1):half(T.l,1),trail:half([...T.r].reverse(),1),lines}
}
// The arrangement of the cuts gives 28 large shards: 26 become ear blades, two the halves of the head.
// A few slivers in the corners only fall.
const shards=(()=>{
 const ln=cuts.map(([deg,off])=>{const a=deg*PI/180,n=[-sin(a),cos(a)];return {d:[cos(a),sin(a)],n,o:n[0]*400+n[1]*390+off}})
 const side=(p,r,k)=>p.flatMap((a,i)=>{
  const b=p[(i+1)%p.length],A=(a[0]*r.n[0]+a[1]*r.n[1]-r.o)*k,B=(b[0]*r.n[0]+b[1]*r.n[1]-r.o)*k,m=A/(A-B)
  return [...(A>=0?[a]:[]),...((A>=0)!==(B>=0)?[[lerp(a[0],b[0],m),lerp(a[1],b[1],m)]]:[])]
 })
 const split=base=>{
  let cells=[{p:base,sign:[]}]
  for(const r of ln)cells=cells.flatMap(({p,sign})=>[1,-1].map(k=>({p:side(p,r,k),sign:[...sign,k]}))).filter(q=>q.p.length>2&&abs(area(q.p))>1)
  return cells
 }
 const round=split(Array.from({length:20},(_,i)=>[400+350*cos(i*PI/10),385+365*sin(i*PI/10)])),known=round.map(q=>q.sign.join())
 const square=split([[0,0],[800,0],[800,800],[0,800]])
 const all=[...round.map(q=>({...q,whole:square.find(w=>w.sign.join()===q.sign.join()).p})),...square.filter(q=>!known.includes(q.sign.join())).map(q=>({...q,whole:q.p,spare:1}))]
 return all.map(({p,whole,sign,spare},i)=>{
  const ar=area(p),mid=[0,0];p.forEach((a,k)=>{const b=p[(k+1)%p.length],w=(a[0]*b[1]-b[0]*a[1])/(3*ar);mid[0]+=(a[0]+b[0])*w;mid[1]+=(a[1]+b[1])*w})
  let far=0,axis=0;for(const a of p)for(const b of p){const l=hypot(b[0]-a[0],b[1]-a[1]);if(l>far){far=l;axis=atan2(b[0]-a[0],a[1]-b[1])}}
  const slip=ln.reduce((q,r,j)=>[q[0]+sign[j]*(r.d[0]*cuts[j][2]*.5+r.n[0]*1.3),q[1]+sign[j]*(r.d[1]*cuts[j][2]*.5+r.n[1]*1.3)],[0,0])
  // It waits for the click, drops, and is edge-on at `turn`.
  const wait=CLICK+.004+.05*rnd(i*3.1+2),turn=wait+.05+.02*rnd(i*1.7)
  return {whole,spare,mid,size:abs(ar),axis,sign,slip,wait,turn,push:[(mid[0]-400)*.10+30*(rnd(i*9.7)-.5),(mid[1]-390)*.05+46+30*rnd(i*4.3)],spin:(rnd(i*2.9)-.5)*1.1}
 })
})()
const rays=cuts.map(([deg,off],j)=>{
 // Each slash is a spindle that ends inside the picture. `dir` tells from which end it was struck.
 const a=deg*PI/180,d=[cos(a),sin(a)],o=[400-sin(a)*off,390+cos(a)*off],ends=[-1e4,1e4]
 for(const i of [0,1]){const p=[(14-o[i])/d[i],(786-o[i])/d[i]].sort((x,y)=>x-y);ends[0]=max(ends[0],p[0]);ends[1]=min(ends[1],p[1])}
 return {n:[-sin(a),cos(a)],d,o:-sin(a)*o[0]+cos(a)*o[1],f:d[0]*o[0]+d[1]*o[1],ends:j%2?ends:ends.reverse()}
})
let kit
function forge(){
 const letters={}
 for(const [k,g] of Object.entries(glyph)){
  const body=new Path2D(),face=new Path2D(),facets=new Map()
  for(const [ring,hole] of [[g.o,0],...(g.x?[[g.x,0]]:[]),...(g.i||[]).map(r=>[r,1])]){
   poly(body,ring)
   const sg=(area(ring)>0?1:-1)*(hole?-1:1),q=inset(ring,hole?-5.8:5.8)
   poly(face,q)
   ring.forEach((a,i)=>{
    const j=(i+1)%ring.length,b=ring[j],l=hypot(b[0]-a[0],b[1]-a[1])
    const nx=(b[1]-a[1])/l*sg,ny=-(b[0]-a[0])/l*sg,key=Math.round(atan2(ny,nx)*8)
    if(!facets.has(key))facets.set(key,{nx,ny,p:new Path2D()})
    poly(facets.get(key).p,[a,b,q[j],q[i]])
   })
  }
  letters[k]={body,face,facets:[...facets.values()]}
 }
 // Every shard is spent once: big ones become long blades. Two middle ones become the head.
 const pool=shards.filter(q=>!q.spare).sort((p,q)=>p.mid[0]-q.mid[0])
 const near=(x,y)=>pool.splice(pool.reduce((k,q,i)=>q.size>1.8e4&&hypot(q.mid[0]-x,q.mid[1]-y)<hypot(pool[k].mid[0]-x,pool[k].mid[1]-y)?i:k,0),1)[0]
 const halves=[near(300,330),near(470,410)]
 const wing=[pool.slice(13),pool.slice(0,13)].map(l=>l.sort((p,q)=>p.size-q.size))
 const ears=[1,-1].map((dir,f)=>{
  const blades=plan.map(([x,y,X,Y,W,b,k,tone],i)=>{
   const L=hypot(X-x,Y-y)*(1+.045*(rnd(i*5+10)-.5)*f)
   const phi=atan2(X-x,y-Y)+.035*(rnd(i*7+10)-.5)*f;return {i,x,y,tone,L,phi,...quill(L,W,b,k+f*2,0,phi,dir,i*1.31+f*17+2)}
  })
  ;[...blades].sort((p,q)=>p.L-q.L).forEach((q,i)=>{
   // Hanging, the blades lie in each other like a closed fan: the longest in the middle.
   const slot=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6][12-i],from=wing[f][i],phi=(from.axis+from.spin)*dir,hang=(151-slot*2.1)*PI/180
   q.hang=hang;q.hx=84+slot*3.1*cos(hang)+abs(slot)*1.2;q.hy=312+slot*3.1*sin(hang)+abs(slot)*3
   q.turn=from.turn
   q.fx=(from.mid[0]+from.slip[0]+from.push[0]-400)*dir;q.fy=from.mid[1]+from.slip[1]+from.push[1]
   // Of the two ends of the shard, the one that leads to the hanging ear becomes the tip.
   q.fphi=phi+PI*Math.round((hang-phi)/PI)
  })
  return {dir,blades,collar:collar.map(([x,y,X,Y,W,b,k])=>{const L=hypot(X-x,Y-y),phi=atan2(X-x,y-Y);return {x,y,L,phi,...quill(L,W,b,k+f*2,0,phi,dir,W+f*5)}})}
 })
 return {letters,ears,halves,tail:quill(118,25,0,2,1,PI,1,5)}
}
const hx=n=>Math.round(max(0,min(255,n))).toString(16).padStart(2,'0')
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const mix=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>hx(lerp(v,B[i],k))).join('')}
// A metal is three tones: shadow, body, light.
const ramp=(m,v)=>v<.5?mix(m[0],m[1],max(0,v)*2):mix(m[1],m[2],min(1,v)*2-1)
const silver=['#2c3548','#93a0b8','#ffffff'],ruby=['#4f060d','#d3141f','#ffb49c'],gold=['#8a3206','#ff9d1c','#fff3b8'],iron=['#11161f','#3a4454','#93a0b4']
const FACE='#b9c4d8'
const teal=[['#0b2b36','#0f5963','#1a9ba0','#38d2cd'],['#081d26','#0b434d','#127a82','#24adad']]
const shadow=[['#0a242e','#0c3944','#0e4a55','#177b83'],['#081a22','#082b36','#0a3640','#105f68']]
const red=[['#6b0710','#94101a','#c6121e','#e8202a'],['#4a050c','#6e0812','#940b16','#c3131f']]
// Polished steel is not a soft gradient: hard-edged reflections that slide along the blade as it turns.
const STEEL=[[0,.14],[.30,.36],[.50,.62],[.505,.28],[.70,.46],[.80,.70],[.805,.98],[1,.84]]
const greys=['#0a0f16','#3c4754','#8f9ba6','#f1f6f9']
const grey=(v,h)=>{const x=max(0,min(.999,v*(h?.62:1)))*3,i=Math.floor(x);return mix(greys[i],greys[i+1],x-i)}
const steelAt=(h,turn)=>STEEL.map(([v,l],i)=>[i&&i<7?max(.002*i,min(.998-.002*(7-i),v+.10*sin(turn))):v,grey(l,h)])
const even=l=>l.map((h,i)=>[i/(l.length-1),h])
const tone=(list,v)=>{for(let i=1;i<list.length;i++)if(v<=list[i][0]){const [p,a]=list[i-1],[q,b]=list[i];return mix(a,b,q>p?(v-p)/(q-p):1)}return list[list.length-1][1]}
// Zero before 0, one after a dampened overshoot.
const spring=(x,w,d)=>x<=0?0:1-exp(-d*x)*(cos(w*x)+d/w*sin(w*x))
const out=k=>1-(1-max(0,min(1,k)))**3
const kick=(t,h,r=52)=>t<h?0:exp(-(t-h)*r)

export const rest=.73
export function paint(tools,t,now=t){
 const {c,at,fill,stroke,cut,oval,seg,fade,clip,s}=tools
 kit??=forge()
 const u=c.canvas.width/800
 c.setTransform(u,0,0,u,0,0);c.lineJoin='miter';c.miterLimit=4;c.lineCap='butt'
 // Without WebGL the day page darkens every grey itself; then nothing pale may be laid on dark.
 oval(-99,-99,1,1,'#ffffff');const ink=c.fillStyle!=='#ffffff'
 const jolt=HITS.reduce((q,h,i)=>q+kick(t,h)*(i%2?-1:1),0),land=kick(t,TOP,34)
 const go=t-TOP-.012
 const rest=s(t,.585,.68),swing=x=>x<=0?0:sin(x*78)*exp(-x*25)
 // Every five seconds an ear flicks its blades and a cut of light runs through the S; f is the time since then.
 const f0=now-FLICK,since=f0<0?f0:f0%1.95,bye=s(t,.79,.86)*(1-s(t,.92,.995))
 const flare=(a,b=.05,d=.09)=>s(since,a,a+.012)*(1-s(since,a+b,a+b+d))
 const pass=(own,a,d,v=t)=>{const x=own-lerp(-.45,1.5,(v-a)/d);return exp(-x*x*34)}
 // The colour runs along a blade: q=0 all steel, q=1 all colour; `end` tells from which end.
 const paintBlade=(f,cols,mark,q,end,glint,turn=0)=>{
  cut(()=>{stroke(f.lead,'#ffffff',3.2);stroke(f.trail,'#ffffff',3.2)})
  ;[f.lead,f.trail].forEach((p,h)=>{
   const g=c.createLinearGradient(0,0,f.bend,-f.L),lift=h?glint*.35:glint,hue=cols===red?'#ff9a86':'#c9fffb'
   const metal=q<1?steelAt(h,turn+h*.7):0,dye=q>0?even(cols[h]):0
   if(q<=0||q>=1)for(const [v,k] of q<=0?metal:dye)g.addColorStop(v,lift>.01?mix(k,q<=0?'#ffffff':hue,lift*(.25+.6*v)):k)
   else{
    // A bright front separates the colour from the bare metal.
    const e=end?q:1-q,[low,high]=end?[dye,metal]:[metal,dye],lo=max(0,e-.05),hi=min(1,e+.05)
    for(const [v,k] of low)if(v<lo)g.addColorStop(v,k)
    g.addColorStop(lo,tone(low,lo));g.addColorStop(e,end?'#ff6a55':'#b8fff8');g.addColorStop(hi,tone(high,hi))
    for(const [v,k] of high)if(v>hi)g.addColorStop(v,k)
   }
   c.fillStyle=g;c.fill(p)
  })
  stroke(f.lines,q>.5?mark:'#10161e',1.1)
  c.save();c.globalCompositeOperation='source-atop'
  c.globalAlpha*=.34;stroke(f.dark,'#02090e',1.5);stroke(f.hair,'#02090e',.8)
  c.globalAlpha*=.62;stroke(f.pale,cols===red&&q>.5?'#ffb0a0':'#c8fbf6',.9);c.restore()
 }
 // Red leaves the star when S lands and climbs; teal enters at the tips.
 const redAt=d=>s(t,TOP+.006+d*.00013,TOP+.03+d*.00016)
 for(const e of kit.ears)at(400,0,0,()=>{
  for(const f of e.blades){
   const fly=out((t-f.turn)/.085)
   if(t<=f.turn)continue
   const roll=abs(cos(PI/2+1.5*PI*min(1,(t-f.turn)/.085)))
   const own=f.i<8?f.i/7:(f.i-8)/4,lag=(f.i<8?(1-own)*.020:.006+(1-own)*.012)+(e.dir<0?.004:0)
   const open=spring(go-lag,58,30),rise=s(go-lag,.022,.115)
   const hang=f.hang+.05*jolt*(.4+own)*(e.dir>0?1:-1)+.09*land*(1-open)+.012*sin(t*19+f.i*.5)
   const alive=rest*(.026*sin((now-.6)*8.5-own*2.2-(e.dir<0?.7:0))+(f.tone===2?.016*sin((now-.6)*11-own*2):0)-.05*bye*(.3+own))
   const flick=e.dir>0?.27*swing(since-(f.i<8?own*.012:.004+own*.01)):.07*swing(since-.02-own*.01)
   const phi=lerp(lerp(f.fphi,hang,fly),f.phi,open)+alive+flick
   const glint=max(max(pass(own,.575,.115),.9*pass(own,.035,.12,since))*rest,.85*exp(-(((t-f.turn-.075)/.014)**2)))
   const cx=f.fx-sin(f.fphi)*f.L*.5,cy=f.fy+cos(f.fphi)*f.L*.5
   const x=lerp(lerp(cx,f.hx,fly),f.x,rise),y=lerp(lerp(cy,f.hy,fly)-46*sin(PI*fly)*(1-fly*.4),f.y,rise)
   const q=f.tone===2?redAt(hypot(f.x,664-f.y)+f.L*.5):s(t,TOP+.028+lag,TOP+.095+lag)
   if(f.i>3&&f.i<8&&go>lag&&go<.075){
    const past=spring(go-lag-.013,58,30),back=lerp(f.hang,f.phi,past)-phi,R=f.L*.997,p=new Path2D()
    if(abs(back)>.09){
     const wide=min(21,abs(back)*R*.13)
     for(let j=0;j<=12;j++)p.lineTo(sin(back*j/12)*R,-cos(back*j/12)*R)
     for(let j=12;j>=0;j--){const r=R-wide*min(1,j/2.4)*(1-j/12)**.6;p.lineTo(sin(back*j/12)*r,-cos(back*j/12)*r)}
     at(x,y,phi,()=>{
      const g=c.createLinearGradient(0,-R,sin(back)*R,-cos(back)*R);g.addColorStop(0,'#f2ffff');g.addColorStop(.35,'#9fe9ee99');g.addColorStop(1,'#5fc8d400')
      c.globalAlpha*=1-(go/.075)**2;c.fillStyle=g;c.fill(p)
     })
    }
   }
   at(x,y,phi,()=>paintBlade(f,[teal,shadow,red][f.tone],['#0a3d47','#1c6a73','#5a060e'][f.tone],q,f.tone===2,glint,phi*1.7+f.i*.2+t*9),roll,1)
  }
 },e.dir,1)
 for(const e of kit.ears)at(400,0,0,()=>{
  e.collar.forEach((f,i)=>{const k=out((t-TOP-.004-i*.008)/.05);if(k>0)at(f.x,f.y,f.phi+.024*sin(now*8+i),()=>paintBlade(f,red,'#5a060e',1,1,0),.4+.6*k,k)})
 },e.dir,1)
 // Bow: two torn ribbon tails on each side and a long spike, tied by the star.
 const rip=out((t-TOP-.004)/.045)
 const flap=(d,j)=>.065*rest*sin((now-.6)*9.5+d+j*1.3)+.16*d*swing(since-.012-j*.008)+(t>TOP?.3*d*kick(t,TOP+.02,30):0)
 if(rip>0)for(const j of [1,0])for(const d of [1,-1])at(400,664,0,()=>{
  c.transform(1,flap(d,j),0,1,0,0)
  const [cloth,under]=ribbon[j*2+(d>0?0:1)]
  cut(()=>stroke(cloth,'#ffffff',5));fill(cloth,j?'#a80d19':'#cf1220');fill(under,j?'#6d0710':'#860a15');fade(.34,()=>clip(cloth,()=>stroke(weave,'#2a0206',1.1)))
 },d*rip,.5+.5*rip)
 const stab=out((t-TOP)/.03)
 if(stab>0)at(400,660,PI,()=>paintBlade(kit.tail,red,'#5a060e',1,1,0),.6+.4*stab,stab)
 // Head: a dark sewn doll, seen by its edge. Two halves close along the seam.
 const nodX=2.6*jolt,nodY=2*abs(jolt)+7*land
 const seam=[[4,-130],[4,-50],[-2,10],[5,60],[1,130]]
 const head='M0 -104C64 -104 107 -66 107 -12C107 38 62 70 14 100Q0 108 -14 100C-62 70 -107 38 -107 -12C-107 -66 -64 -104 0 -104Z'
 at(400+nodX,392+nodY+2.4*rest*sin((now-.6)*8.5+.5),.016*jolt-.035*swing(since-.006),()=>{
  [-1,1].forEach((d,i)=>{
   const from=kit.halves[i];if(t<=from.turn)return
   const k=out((t-from.turn)/.09),roll=sin(PI/2*min(1,(t-from.turn)/.055)),shut=spring(t-.305,90,46)
   const qx=from.mid[0]+from.slip[0]+from.push[0]-400,qy=from.mid[1]+from.slip[1]+from.push[1]-392
   at(lerp(qx-50*d,0,k)+3*d*(1-shut),lerp(qy,0,k)+17*d*(1-shut),(1-k)*from.spin,()=>{
    const half=new Path2D();seam.forEach(([x,y],j)=>j?half.lineTo(x,y):half.moveTo(x,y));half.lineTo(130*d,130);half.lineTo(130*d,-130);half.closePath()
    clip(half,()=>{
     cut(()=>stroke(head,'#ffffff',12));fill(head,d<0?'#a3b4cc':'#5b6d8a')
     clip(head,()=>{
      at(d<0?2.6:-1.5,2.4,0,()=>{if(d<0)c.transform(1,-.03,0,1,0,0);fill(head,d<0?'#0d141e':'#090e16')})
      fill('M107 -12C107 38 62 70 14 100Q0 108 -14 100C-62 70 -107 38 -107 -12C-103 33 -60 63 -12 93Q0 100 12 93C60 63 103 33 107 -12Z',mix('#a3b4cc','#b5121d',redAt(260)))
     })
    })
   },max(.02,roll),1)
  })
  const sewn=s(t,.312,.33)
  if(sewn>0){
   stroke('M4 -99L4 -50L-2 10L5 60L1 98','#2b3848',2*sewn)
   const spark=s(t,.312,.32)*(1-s(t,.324,.342));if(spark>0)fill(`M4 -112L${(4+3.4*spark).toFixed(1)} -50L${(-2+4*spark).toFixed(1)} 10L${(5+3*spark).toFixed(1)} 60L1 112L${(5-3*spark).toFixed(1)} 60L${(-2-4*spark).toFixed(1)} 10L${(4-3.4*spark).toFixed(1)} -50Z`,'#eef4fb')
   for(const y of [-80,-62,66,82])seg(-6*sewn,y+3*sewn,10*sewn,y-3*sewn,'#3a495c',2.2)
  }
  // Four hits cut the two crosses, one stroke each; every hit raises the rank.
  ;[-1,1].forEach((d,i)=>at(48*d,-8,0,()=>{
   const ring=s(t,HITS[i*2]-.004,HITS[i*2]+.01)
   if(ring>0)oval(0,0,26*(1.5-.5*ring),26*(1.5-.5*ring),'#6d7d96',3.4*ring)
   ;[PI/4,-PI/4].forEach((r,j)=>{
    if(t<HITS[i*2+j])return
    at(0,0,r+.04*d,()=>{
     const slash='M0 -43L4.8 -13L4.8 13L0 43L-4.8 13L-4.8 -13Z'
     cut(()=>{stroke(slash,'#ffffff',5);fill(slash)});if(!ink)fill(slash,'#eef4fb')
    },1+.8*kick(t,HITS[i*2+j],90),1+4.2*kick(t,HITS[i*2+j],150))
   })
  }))
 })
 // Letters
 const letter=(name,metal,face,lit=1)=>{
  const L=kit.letters[name]
  cut(()=>stroke(L.body,'#ffffff',17))
  fill(L.body,metal[1])
  for(const f of L.facets)fill(f.p,ramp(metal,(.44-.5*(f.nx*.5+f.ny*.86))*lit))
  fill(L.face,face)
 }
 const burn=k=>silver.map((h,i)=>mix(h,gold[i],k))
 // The rank stands on the chest, larger than the word will be; each new one cuts the last.
 const RX=400,RY=644,RK=.92
 'DCBA'.split('').forEach((name,i)=>{
  const from=HITS[i],to=HITS[i+1]??TOP,last=i>2?.011:.018;if(t<from||t>=to+last)return
  const metal=[iron,['#1a2230','#5d6a7e','#c3cfe0'],silver,silver][i],face=['#4a5566','#7d8a9f','#a7b3c8',FACE][i]
  const big=1+.5*kick(t,from,150)
  const draw=()=>at(RX-50*RK*big,RY+(big-1)*70,0,()=>letter(name,metal,face),RK*big)
  if(t<to){draw();return}
  const k=(t-to)/last
  const flat=cos(PI/2*k);for(const d of [1,-1])at(d*76*k*.94+400*(1-flat),-d*76*k*.34+30*k*k,0,()=>{
   const p=new Path2D();p.moveTo(200,641);p.lineTo(600,497);p.lineTo(600,d>0?200:900);p.lineTo(200,d>0?200:900);p.closePath()
   clip(p,draw)
  },flat,1)
 })
 if(t>=TOP){
  const settle=s(t,TOP+.012,TOP+.05),hot=max(1-s(t,TOP+.05,TOP+.15),flare(.012)),hot2=flare(.034),big=1+.55*kick(t,TOP,170)
  const S0=line[4][1],k=lerp(RK*big,K,settle),x=lerp(RX-50*RK*big,X0+S0*K,settle),y=lerp(RY+(big-1)*70,BASE,settle)
  // The rest of the name is drawn out of the S like a blade, the upper half ahead of the lower.
  for(const d of [-1,1])for(const h of [1,-1]){
   const away=1-out((t-TOP-.013-(h<0?.016:0))/.068);if(away>=1)continue
   const p=new Path2D(),X=d<0?0:800,Y=v=>592-(v-400)*.158
   p.moveTo(394,Y(394));p.lineTo(X,Y(X));p.lineTo(X,h>0?380:800);p.lineTo(394,h>0?380:800);p.closePath()
   clip(p,()=>at(-d*350*away,d*350*away*.158,0,()=>at(X0,BASE,0,()=>{
    for(const [name,x] of line)if(name!=='Z'&&(x>438)===(d>0)){const on=s(t-abs(x-438)*.00011,TOP+.034,TOP+.062);at(x,0,0,()=>letter(name,(name==='O'?ruby:name==='S'?burn(hot2):silver).map((h,i)=>mix(iron[i],h,on)),mix('#39434f',name==='O'?'#b5101b':name==='S'?mix(FACE,'#ffc24a',hot2):FACE,on)))}
   },K)))
  }
  at(x,y,0,()=>letter('Z',burn(hot),mix(FACE,'#ffc24a',hot)),k)
 }
 {const a=s(since,.016,.036),b=s(since,.026,.05);if(a>b)at(lerp(352,128,a),lerp(556,548,a),0,()=>{const w=224*(a-b);fill(`M0 0L${(w*.35).toFixed(1)} -2.4L${w.toFixed(1)} 0L${(w*.35).toFixed(1)} 2.4Z`,'#ffe6a0')})}
 const star=t<TOP?0:out((t-TOP)/.02)*(1+rest*.07*sin((now-.6)*13)+.10*flare(.01,.02,.07)+.12*bye)
 if(star>0)at(400,666,0,()=>{
  fill('M0 -16L4 -3L34 0L4 4L2.4 40L0 104L-2.4 40L-4 4L-34 0L-4 -3Z','#ffffff')
  for(const r of [.62,1.15,1.95,2.5])for(const d of [-1,1])at(0,0,d*r,()=>fill('M0 -26L1.6 0L-1.6 0Z','#ffffff'))
  oval(0,0,7,7,'#ffffff')
 },star*(1+1.1*kick(t,TOP,40)+.5*flare(.01,.02,.07)),star)
}
const F=v=>{const n=+v.toFixed(4);return Number.isInteger(n)?n+'.':String(n)}
const V=l=>'vec4('+l.map(F).join(',')+')'
const pairOf=(name,get)=>`const vec4 dmc${name}a=${V(rays.slice(0,4).map(get))},dmc${name}b=${V(rays.slice(4).map(get))};`
const list=(name,get)=>`const vec4 dmc${name}[${shards.length}]=vec4[${shards.length}](${shards.map(q=>V(get(q))).join(',')});`
export const shader=`
${pairOf('Nx',r=>r.n[0])}${pairOf('Ny',r=>r.n[1])}${pairOf('O',r=>r.o)}
${pairOf('Dx',r=>r.d[0])}${pairOf('Dy',r=>r.d[1])}${pairOf('S',(r)=>r.ends[0]+r.f)}${pairOf('E',r=>r.ends[1]+r.f)}
const vec4 dmcTa=${V([0,1,2,3].map(strike))},dmcTb=${V([4,5,6,7].map(strike))};
const vec4 dmcLa=${V(cuts.slice(0,4).map(q=>q[2]*.5))},dmcLb=${V(cuts.slice(4).map(q=>q[2]*.5))};
${list('G',q=>q.sign.slice(0,4))}
${list('H',q=>q.sign.slice(4))}
${list('A',q=>[...q.mid,...q.push])}
${list('B',q=>[q.spin,q.axis,q.wait,q.turn])}
vec4 dmcLayer(sampler2D tex,vec2 uv,float t){
 vec2 p=uv*800.;
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
 float teal=smoothstep(.45,.33,c.r/max(c.b,.02))*step(c.r,c.g);
 float red=smoothstep(.62,.42,c.b/max(c.r,.02))*step(c.g,c.r);
 float gold=red*smoothstep(.35,.55,c.g/max(c.r,.02));
 float word=(1.-teal)*(1.-red)*step(480.,p.y);
 // Long whetstone scratches, two directions.
 vec2 q=mat2(.92,.39,-.39,.92)*p,w=mat2(.86,-.51,.51,.86)*p;
 float s1=noise(vec2(q.x*.021,q.y*.83)),s2=noise(vec2(w.x*.013,w.y*.61)+7.);
 float dark=smoothstep(.70,.86,s1),pale=smoothstep(.80,.93,s2);
 // Silver: a slate horizon runs through the letters and shifts as they are turned to the light.
 float h=(p.y-532.)/98.;
 float wave=h+.07*sin(p.x*.031+now*4.5)+.10*(noise(p*vec2(.022,.06))-.5)+.05*sin(now*6.);
 float band=smoothstep(.30,.60,wave)*(1.-smoothstep(.66,.98,wave));
 float face=1.-smoothstep(.03,.09,distance(c,vec3(.725,.769,.847)));
 vec3 chrome=mix(vec3(.93,.96,1.),vec3(.42,.51,.71),band);
 chrome=mix(chrome,chrome*.68,dark*.6)+pale*.14;
 float glint=streak(p.x+.36*(p.y-600.)-mix(-160.,1000.,(t-.63)/.12),.045)+streak(p.x+.36*(p.y-600.)-mix(960.,-160.,lap(.79,1.95)*27.),.045);
 vec3 ink=mix(c,chrome,face*word);
  ink=mix(ink,c*(1.-.16*dark)+vec3(.2,.13,.03)*pale,gold);
 ink+=glint*word*vec3(.42,.46,.55)*smoothstep(.25,.6,hi);
 if(light){
  // By day the silver is gunmetal and the feathers are enamel.
  float lum=dot(c,vec3(.3,.55,.15)),grey=(1.-teal)*(1.-red);
  vec3 gun=mix(vec3(.085,.115,.185),vec3(.35,.45,.68),band);gun=gun*(1.-.35*dark)+pale*.22;
  vec3 metal=vec3(.04,.055,.10)+lum*vec3(.46,.54,.70);
  metal=mix(metal,gun,face*word);
  ink=mix(ink*mix(1.,.90,teal),mix(c,metal,smoothstep(.12,.26,hi)*(1.-smoothstep(.86,.90,lo)*(1.-word))),grey);
  ink+=glint*word*grey*vec3(.30,.36,.50)*smoothstep(.2,.6,hi);
 }
 vec4 o=vec4(ink*a.a,a.a);
 vec3 g=textureLod(tex,uv,4.6).rgb*(light?.45:1.);
 o=energy(o,mix(vec3(1.,.06,.07),vec3(1.,.42,.05),smoothstep(.35,.6,g.g/max(g.r,.02))),max(0.,g.r-g.b-.05)*.40*(1.-a.a));
 float r=length(p-vec2(400.,666.)),on=smoothstep(${F(TOP)},${F(TOP+.008)},t)*smoothstep(800.,752.,p.y),hit=exp(-max(t-${F(TOP)},0.)*38.);
 o=energy(o,vec3(1.,.72,.92),on*((.62+.3*hit)*exp(-r*r/(900.+2600.*hit))+(.2+.34*hit)*exp(-r*r/(7000.+9000.*hit))));
 return o;
}
// Frozen time: the picture turns to blue steel, stands displaced along the cuts, and falls after the click.
vec4 dmcOld(vec2 p,float t){
 vec4 g1=smoothstep(dmcTa+.004,dmcTa+.013,vec4(t))*dmcLa,g2=smoothstep(dmcTb+.004,dmcTb+.013,vec4(t))*dmcLb;
 vec4 w1=smoothstep(dmcTa+.004,dmcTa+.013,vec4(t))*1.3,w2=smoothstep(dmcTb+.004,dmcTb+.013,vec4(t))*1.3;
 vec4 mx1=dmcDxa*g1+dmcNxa*w1,mx2=dmcDxb*g2+dmcNxb*w2,my1=dmcDya*g1+dmcNya*w1,my2=dmcDyb*g2+dmcNyb*w2;
 vec2 hit=vec2(-1.);float turn=1.,edge=99.;
 for(int i=0;i<${shards.length};i++){
  vec4 a=dmcA[i],b=dmcB[i],G=dmcG[i],H=dmcH[i];
  float k=clamp((t-b.z)/(b.w-b.z),0.,1.),n=k*k;
  vec2 d=p-a.xy-a.zw*n-vec2(dot(G,mx1)+dot(H,mx2),dot(G,my1)+dot(H,my2));
  float cs=cos(b.x*n),sn=sin(b.x*n);d=vec2(d.x*cs+d.y*sn,d.y*cs-d.x*sn);
  vec2 ax=vec2(sin(b.y),-cos(b.y));
  float f=cos(1.5708*k*sqrt(k)),v=dot(d,vec2(-ax.y,ax.x));
  vec2 q=a.xy+ax*dot(d,ax)+vec2(-ax.y,ax.x)*v/max(f,.012);
  vec4 e1=(dmcNxa*q.x+dmcNya*q.y-dmcOa)*G,e2=(dmcNxb*q.x+dmcNyb*q.y-dmcOb)*H;
  vec4 m=min(e1,e2);float e=min(min(m.x,m.y),min(m.z,m.w));
  if(e>0.&&k<1.){hit=q;turn=f;edge=e;}
 }
 if(hit.x<0.||hit.y<0.||hit.x>800.||hit.y>800.)return vec4(0.);
 vec4 o=textureLod(prevMap,hit/800.,0.);
 float cold=smoothstep(.006,.05,t),lum=dot(o.rgb,vec3(.3,.55,.15))/max(o.a,.001);
 vec3 blue=light?mix(vec3(.07,.10,.26),vec3(.62,.70,.92),lum):mix(vec3(.03,.05,.13),vec3(.74,.85,1.),lum*lum*.5+lum*.5);
 o.rgb=mix(o.rgb,blue*o.a,cold);
 float near=1.-smoothstep(250.,385.,length(hit-vec2(400.,385.)));
 float film=cold*near*(.62*exp(-edge/2.)+.13*exp(-edge/24.));
 vec3 glass=light?vec3(.16,.24,.62):vec3(.42,.56,1.);
 o=vec4(o.rgb+glass*film*(1.-o.a*.6),max(o.a,film+o.a*(1.-film)));
 float gleam=exp(-sq((turn-.62)/.13))*step(turn,.999);
 o.rgb=o.rgb*(1.+.5*gleam)+(light?vec3(-.1,-.05,.1):vec3(.5,.62,.9))*gleam*o.a*.5;
 return o;
}
vec4 dmcSlashes(vec4 o,vec2 p,float t){
 vec4 e1=abs(dmcNxa*p.x+dmcNya*p.y-dmcOa),e2=abs(dmcNxb*p.x+dmcNyb*p.y-dmcOb);
 vec4 x1=(dmcDxa*p.x+dmcDya*p.y-dmcSa)/(dmcEa-dmcSa),x2=(dmcDxb*p.x+dmcDyb*p.y-dmcSb)/(dmcEb-dmcSb);
 vec4 h1=clamp((t-dmcTa)/.011,0.,1.),h2=clamp((t-dmcTb)/.011,0.,1.);
 vec4 l1=max(4.*x1*(1.-x1),0.)*step(x1,h1)*step(.001,h1),l2=max(4.*x2*(1.-x2),0.)*step(x2,h2)*step(.001,h2);
 float gone=1.-smoothstep(${F(CLICK-.004)},${F(CLICK+.012)},t);
 vec4 b1=mix(vec4(1.),vec4(5.5),exp(-max(t-dmcTa,0.)*34.))*sqrt(l1)*gone,b2=mix(vec4(1.),vec4(5.5),exp(-max(t-dmcTb,0.)*34.))*sqrt(l2)*gone;
 vec4 c1=1.-smoothstep(b1*.5,b1+.7,e1),c2=1.-smoothstep(b2*.5,b2+.7,e2);
 vec4 g1=exp(-e1/(b1*2.6+.5))*step(.01,b1),g2=exp(-e2/(b2*2.6+.5))*step(.01,b2);
 c1*=step(.01,b1);c2*=step(.01,b2);
 float core=max(max(max(c1.x,c1.y),max(c1.z,c1.w)),max(max(c2.x,c2.y),max(c2.z,c2.w)));
 float glow=max(max(max(g1.x,g1.y),max(g1.z,g1.w)),max(max(g2.x,g2.y),max(g2.z,g2.w)));
 o=energy(o,light?vec3(.10,.16,.72):vec3(.24,.36,1.),glow*(light?.75:.6));
 o=mix(o,light?vec4(.05,.07,.34,1.):vec4(1.),core);
 // The sword is home: one small glint where the star will be.
 vec2 z=abs(p-vec2(400.,666.));float n=smoothstep(${F(CLICK-.012)},${F(CLICK)},t)*(1.-smoothstep(${F(CLICK+.004)},${F(CLICK+.03)},t));
 float ray=n*(exp(-z.y*.55-z.x*z.x/2600.)+exp(-z.x*.55-z.y*z.y/5200.)+1.4*exp(-dot(z,z)/90.));
 return energy(o,light?vec3(.05,.07,.34):vec3(.86,.92,1.),ray);
}
vec4 dmcCut(vec2 uv,float t,vec2 p,float k){
 vec2 v=uv*800.;
 vec4 o=dmcSlashes(dmcOld(v,t),v,t),n=dmcLayer(liveMap,uv,t);
 return n+o*(1.-n.a);
}
`
// The eight slashes as plain shapes, for the two transitions that are drawn on a canvas.
function slashes(c,u,t,gone,light){
 if(gone>0)rays.forEach((r,j)=>{
  const h=max(0,min(1,(t-strike(j))/.011));if(h<=0)return
  const w=(1.1+4*exp(-max(0,t-strike(j))*34))*gone,p=v=>[r.n[0]*r.o+r.d[0]*(r.f+v),r.n[1]*r.o+r.d[1]*(r.f+v)]
  const [a,b]=r.ends,A=p(a),B=p(lerp(a,b,h)),M=p(lerp(a,b,h*.5))
  c.save();c.setTransform(u,0,0,u,0,0)
  for(const [wide,col,al] of [[w*3.2,light?'#3a55e0':'#4668ff',.30],[w,light?'#111a55':'#ffffff',1]]){
   c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(...A);c.lineTo(M[0]+r.n[0]*wide,M[1]+r.n[1]*wide);c.lineTo(...B);c.lineTo(M[0]-r.n[0]*wide,M[1]-r.n[1]*wide);c.fill()
  }
  c.restore()
 })
}
export function enter2d(c,from,to,k,light){
 const t=k*overlap,u=c.canvas.width/800,lim=(a,b)=>max(0,min(1,(t-a)/(b-a))),set=lim(.008,.05),cold=lim(.006,.05)
 for(const q of shards){
  const n=lim(q.wait,q.turn),m=n*n;if(n>=1)continue
  c.save();c.setTransform(u,0,0,u,0,0)
  c.translate(q.mid[0]+q.slip[0]*set+q.push[0]*m,q.mid[1]+q.slip[1]*set+q.push[1]*m)
  c.rotate(q.spin*m+q.axis);c.scale(cos(PI/2*n*Math.sqrt(n)),1);c.rotate(-q.axis);c.translate(-q.mid[0],-q.mid[1])
  c.beginPath();q.whole.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()
  c.drawImage(from,0,0,800,800)
  c.globalCompositeOperation='source-atop';c.globalAlpha=.55*cold;c.fillStyle=light?'#1c2a66':'#33488f';c.fillRect(0,0,800,800)
  c.restore()
 }
 slashes(c,u,t,1-lim(CLICK,CLICK+.012),light)
 c.drawImage(to,0,0)
}
// The way back: the same cuts, but every shard turns on its own edge and carries the studio mark on its back.
export const returnSpan=.5
export function returnToStudio(c,from,home,k,day){
 const u=c.canvas.width/800,t=k*.36,lim=(v,a,b)=>max(0,min(1,(v-a)/(b-a))),soft=v=>v*v*(3-2*v)
 if(t<.0045){c.drawImage(from,0,0);return}
 const whole=soft(lim(k,.84,.95))
 if(whole<1)for(const q of shards){
  const start=.36+.24*min(1,hypot(q.mid[0]-400,q.mid[1]-390)/420)+.05*rnd(q.mid[0]),n=lim(k,start,start+.2),v=soft(n)
  const turn=abs(cos(PI*v)),back=v>.5,off=soft(lim(t,.008,.05))*(1-v)
  const cold=.55*lim(t,.006,.05)*(1-lim(k,start+.1,start+.24)),gleam=n>0&&n<1?.55*exp(-(((turn-.62)/.16)**2)):0
  c.save();c.setTransform(u,0,0,u,0,0)
  c.translate(q.mid[0]+q.slip[0]*off,q.mid[1]+q.slip[1]*off-26*sin(PI*v));c.rotate(q.axis);c.scale(max(.004,turn),1+.05*sin(PI*v));c.rotate(-q.axis);c.translate(-q.mid[0],-q.mid[1])
  c.beginPath();q.whole.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()
  c.drawImage(back?home:from,0,0,800,800)
  c.globalCompositeOperation='source-atop'
  if(cold>0){c.globalAlpha=cold;c.fillStyle=day?'#1c2a66':'#33488f';c.fillRect(0,0,800,800)}
  if(gleam>.01){c.globalAlpha=gleam;c.fillStyle=day?'#5f7ff0':'#e6eeff';c.fillRect(0,0,800,800)}
  c.restore()
 }
 slashes(c,u,t,1-lim(k,.35,.41),day)
 if(whole>0){c.globalAlpha=whole;c.drawImage(home,0,0);c.globalAlpha=1}
}
