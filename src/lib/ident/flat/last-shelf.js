import { surface } from '../surface.js'
// One shelf of the growth. It is built from nested copies of its own rippled lip: painted,
// they run from rust at the root to cream at the edge; raised, they swell into a thick,
// rolled rim that hangs over whatever has grown before it.
// How far each copy reaches towards the lip, its colour, and its height above the root:
// the rim rolls over at the very edge and every growth ring leaves a swell.
const RINGS=[
 [1,'e2cda2',.11],[.975,'f7dfab',.222],[.95,'f7d08c',.262],[.915,'e68a36',.27],[.865,'d0651f',.248],
 [.815,'a63e17',.205],[.775,'f0b875',.21],[.757,'b5491b',.205],[.7,'cf6222',.185],[.64,'a33d17',.15],
 [.59,'8a2f14',.133],[.56,'dd9650',.145],[.543,'a03c17',.138],[.49,'b84a1b',.12],[.43,'8c3115',.09],
 [.375,'c4733a',.078],[.36,'6f2612',.073],[.29,'571d11',.055],[.18,'35120c',.018],
]
const TINTS=[[1,1,1],[.93,.82,.78],[1.05,1.04,.9],[.86,.74,.7]]
const PAINT=TINTS.map(tint=>RINGS.map(([,hex])=>'#'+hex.match(/../g)
  .map((v,j)=>Math.min(255,Math.round(parseInt(v,16)*tint[j])).toString(16).padStart(2,'0')).join('')))
const FROM=-1.27,SPAN=2.55
// The outline has a corner every two to four pixels.
const pointsOf=r=>Math.round(Math.max(28,Math.min(56,r*.7)))
// A grown cap keeps its shape and only breathes. It is drawn once and then laid down as a picture, a
// little wider or narrower. Twelve caps of nineteen rings, painted and raised, on every frame were
// too much for a modest device. The pictures are finer than the canvas, as they lie at an angle.
// At most one is made for each frame, or they would all fall into the same one.
const grown=new Map(),FINER=2
let madeAt
// The tools of plates.js, for another canvas and with colours that are mixed already.
const brush=(pen,dye)=>({
  fill(path,colour){pen.fillStyle=dye(colour);pen.fill(path,'evenodd')},
  stroke(path,colour,width){pen.lineWidth=width;pen.strokeStyle=dye(colour);pen.stroke(path)},
  clip(path,draw){pen.save();pen.clip(path);draw();pen.restore()},
  fade(a,draw){pen.save();pen.globalAlpha*=a;draw();pen.restore()},
})
const NONE=new Path2D()
// The outlines of a cap. Those of the last picture are kept: its paint and its relief share them.
const latest=new Map()
function outlines(t,now,id,r,w,curl,gill){
  const cap=id+'/'+r,kept=latest.get(cap)
  if(kept?.t===t&&kept.now===now&&kept.gill===gill)return kept
  const {sin,cos,abs,PI}=Math
  // The outline once; every copy inside it is the same outline, drawn in.
  const lip=[],POINTS=pointsOf(r)
  for(let i=0;i<=POINTS;i++){
    const a=FROM+SPAN*i/POINTS
    // Rounded lobes with narrow notches between them, large ones carrying small ones.
    const fringe=.95+.15*abs(sin(2.35*a+id*1.9))+.062*abs(sin(5.3*a+id*.7))+.024*abs(sin(12.7*a+id))+.05*cos(3*a-id)
    lip.push([r*w*sin(a*(1-.47*curl))*fringe*gill+curl*r*.23,-r*cos(a)*fringe-.12*r,.12*r+r*curl*.225*sin(2*a+id),sin(6*a+id),cos(6*a+id)])
  }
  // The zones wander a little between the root and the rim: k*(1+.055*sin(6*a+id+k*5)*sin(PI*k)), with the sum taken apart.
  const wander=k=>[.055*sin(PI*k)*cos(k*5),.055*sin(PI*k)*sin(k*5)]
  const reach=(i,k)=>{
    const [X,Y,C,sa,ca]=lip[i],[u,v]=wander(k),q=k*(1+sa*u+ca*v)
    return [q*X,q*Y+C]
  }
  const rings=RINGS.map(([k])=>{
    const p=new Path2D(),[u,v]=wander(k),[ax,ay]=reach(0,k),[bx]=reach(POINTS,k)
    p.moveTo(0,3)
    p.bezierCurveTo(-r*.24*k,0,ax*.82,3,ax,ay)
    for(let i=1;i<=POINTS;i++){
      const o=lip[i],q=k*(1+o[3]*u+o[4]*v)
      p.lineTo(q*o[0],q*o[1]+o[2])
    }
    p.bezierCurveTo(bx*.84,1,r*.17*k,r*.08*k,0,3)
    return p
  })
  const made={t,now,gill,rings,reach,POINTS}
  latest.set(cap,made)
  return made
}

export function shelf(tools,t,now,[x,y,angle,r,w,id,delay],root,{raised,flinch,pulse}){
  const {c,at,s}=tools
  const begin=.212+delay*.663
  if(t<begin)return
  const {sin,PI}=Math
  const age=s(t,begin,begin+.138+.046*(id%3))
  const curl=1-s(t,begin+.01,begin+.213)
  const lift=.05+age*(.95+.14*sin(age*PI))
  const gill=1+.036*sin(now*12+id)+.074*flinch
  // While the logos are rehearsed (onesheet.js) any picture made here would stay empty: none is kept.
  const still=age===1&&curl===0&&!tools.maps?.rehearsal
  const place=draw=>at(x,y,angle+curl*.42*sin(id*11)+.051*sin(10*now+id),draw,lift*pulse,lift)
  // In light colours, for a browser without WebGL, every ink is mixed anew: ask for the mixture.
  const dye=colour=>{tools.fill(NONE,colour);return c.fillStyle}
  const {a:ax,b:ay}=c.getTransform(),fine=FINER*Math.hypot(ax,ay)
  const name=[id,r,raised,fine.toFixed(3),still&&dye(PAINT[0][0])].join()
  const left=-r*1.36,top=-r*1.5,wide=r*2.72,high=r*1.5+6
  const lay=picture=>place(()=>c.drawImage(picture,left*gill,top,wide*gill,high))
  if(still&&grown.has(name))return lay(grown.get(name))
  const moment=[t,now,raised].join(),keep=still&&madeAt!==moment
  // The picture is made unbreathed: it is stretched whenever it is laid down.
  const {rings,reach,POINTS}=outlines(t,now,id,r,w,curl,keep?1:gill)
  const draw=({fill,stroke,clip,fade})=>{
    RINGS.forEach(([,,rise],j)=>{
      fill(rings[j],raised?`rgb(${Math.round((root+rise*(.55+r/190))*255)},255,0)`:PAINT[id%4][j])
    })
    clip(rings[0],()=>{
      // The cap buckles a little between the lobes, and fine fibres run out to the lip.
      const count=raised?8:34,pair=[new Path2D(),new Path2D()]
      for(let j=0;j<count;j++){
        const [xx,yy]=reach(Math.round((j+.5)/count*POINTS),.95+.05*sin(j*2.3)),p=pair[raised?j%2:+(j%3===0)]
        p.moveTo(xx*.16,3)
        p.quadraticCurveTo(xx*.42+r*.05*sin(j*3.1),yy*.5,xx,yy)
      }
      pair.forEach((p,j)=>fade(raised?.06:.15,()=>stroke(p,raised?['#ffff00','#00ff00'][j]:['#4d1b10','#ffc277'][j],r*(raised?.11:.014))))
    })
  }
  if(!keep)return place(()=>draw(tools))
  madeAt=moment
  const picture=surface(),pen=picture.getContext('2d')
  picture.width=Math.ceil(wide*fine);picture.height=Math.ceil(high*fine)
  pen.scale(picture.width/wide,picture.height/high);pen.translate(-left,-top);pen.lineCap=pen.lineJoin='round'
  draw(brush(pen,dye))
  grown.set(name,picture)
  lay(picture)
}
