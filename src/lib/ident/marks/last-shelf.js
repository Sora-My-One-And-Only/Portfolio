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
const POINTS=64,FROM=-1.27,SPAN=2.55

export function shelf({at,clip,fill,stroke,fade,s},t,now,[x,y,angle,r,w,id,delay],root,{raised,flinch,pulse}){
  const begin=.212+delay*.663
  if(t<begin)return
  const {sin,cos,abs,PI}=Math
  const age=s(t,begin,begin+.138+.046*(id%3))
  const curl=1-s(t,begin+.01,begin+.213)
  const lift=.05+age*(.95+.14*sin(age*PI))
  const gill=1+.036*sin(now*12+id)+.074*flinch
  // The outline once; every copy inside it is the same outline, drawn in.
  const lip=[]
  for(let i=0;i<=POINTS;i++){
    const a=FROM+SPAN*i/POINTS
    // Rounded lobes with narrow notches between them, large ones carrying small ones.
    const fringe=.95+.15*abs(sin(2.35*a+id*1.9))+.062*abs(sin(5.3*a+id*.7))+.024*abs(sin(12.7*a+id))+.05*cos(3*a-id)
    lip.push([a,r*w*sin(a*(1-.47*curl))*fringe*gill+curl*r*.23,-r*cos(a)*fringe-.12*r,r*curl*.225*sin(2*a+id)])
  }
  const reach=(i,k)=>{
    const [a,X,Y,C]=lip[i]
    // The zones wander a little between the root and the rim.
    const q=k*(1+.055*sin(6*a+id+k*5)*sin(PI*k))
    return [q*X,q*Y+.12*r+C]
  }
  const copy=k=>{
    const p=new Path2D(),[ax,ay]=reach(0,k),[bx]=reach(POINTS,k)
    p.moveTo(0,3)
    p.bezierCurveTo(-r*.24*k,0,ax*.82,3,ax,ay)
    for(let i=1;i<=POINTS;i++)p.lineTo(...reach(i,k))
    p.bezierCurveTo(bx*.84,1,r*.17*k,r*.08*k,0,3)
    return p
  }
  at(x,y,angle+curl*.42*sin(id*11)+.051*sin(10*now+id),()=>{
    const whole=copy(1)
    RINGS.forEach(([k,,rise],j)=>{
      const p=j?copy(k):whole
      fill(p,raised?`rgb(${Math.round((root+rise*(.55+r/190))*255)},255,0)`:PAINT[id%4][j])
    })
    clip(whole,()=>{
      // The cap buckles a little between the lobes, and fine fibres run out to the lip.
      const count=raised?8:34,pair=[new Path2D(),new Path2D()]
      for(let j=0;j<count;j++){
        const [xx,yy]=reach(Math.round((j+.5)/count*POINTS),.95+.05*sin(j*2.3)),p=pair[raised?j%2:+(j%3===0)]
        p.moveTo(xx*.16,3)
        p.quadraticCurveTo(xx*.42+r*.05*sin(j*3.1),yy*.5,xx,yy)
      }
      pair.forEach((p,j)=>fade(raised?.06:.15,()=>stroke(p,raised?['#ffff00','#00ff00'][j]:['#4d1b10','#ffc277'][j],r*(raised?.11:.014))))
    })
  },lift*pulse,lift)
}
