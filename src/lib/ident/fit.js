// Two things the site asks of every edition, wrapped round the ones that do not do them themselves.
//
// Room: the cover fades the outer edge of its canvas (styles/cover-stage.css). An edition drawn up to
// the border names a `fit`: its finished picture is shown at that size, and its cut zooms out to it.
// Every picture handed on (the old logo of the next cut, the way back) is taken from the finished
// canvas, so nothing else has to know. The plain canvas path stays at full size.
//
// Life: a logo rests at `rest` and lives on with the second clock, `now`. An edition that names no
// `rest` moves with one clock only: its hold is then played to and fro, slowly, for as long as it rests.
const REST = .78, REACH = .1
export function fitted(key, m) {
  const size = m.fit ?? 1, own = m.rest !== undefined
  if (size === 1 && own) return m
  const f = size.toFixed(4)
  const time = own ? 't' : `min(1.,t+${REACH.toFixed(2)}*sin((now-phase)/${REACH.toFixed(2)}))`
  const shader = m.shader.replace(new RegExp(`\\b${key}(Layer|Cut)\\b`, 'g'), `${key}Own$1`)
  const paint = own ? m.paint : (T, t, now = t) => m.paint(T, Math.min(1, t + REACH * Math.sin((now - t) / REACH)), now)
  // Around the smaller picture there is nothing: without this the outermost pixels would be drawn out into streaks.
  return { ...m, paint, rest: m.rest ?? REST, shader: `${shader}
    float ${key}Room(vec2 q){vec2 a=min(q,1.-q);return smoothstep(0.,.02,min(a.x,a.y));}
    vec4 ${key}Layer(sampler2D tex,vec2 uv,float t){vec2 q=(uv-.5)/${f}+.5;return ${key}OwnLayer(tex,q,${time})*${size === 1 ? '1.' : `${key}Room(q)`};}
    vec4 ${key}Cut(vec2 uv,float t,vec2 p,float k){
      vec2 q=(uv-.5)/mix(1.,${f},smoothstep(0.,1.,k))+.5;
      return ${key}OwnCut(q,t,q*192.-vec2(36.,11.),k)*${size === 1 ? '1.' : `mix(1.,${key}Room(q),smoothstep(0.,.3,k))`};
    }` }
}
