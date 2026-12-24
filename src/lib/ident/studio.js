import { makeRenderer } from './renderer.js'
import { worlds } from './catalog.js'
import { playlist } from './sequence.js'
import { editions } from './editions.js'

// Import these only after the inner cover mounts. Editions own their whole image
// and transition. The projector deals only in transparent, registered exposures.
export function programme(palette = '') {
  return playlist(palette).filter(i => i <= 6 || editions[worlds[i].key])
    .filter((i,n,tape) => i !== 6 || (tape[n-1] !== 6 && tape[n-1] !== 0))
}

export function projector(canvas) {
  let buffer = document.createElement('canvas')
  buffer.width = buffer.height = canvas.width
  const screen = canvas.getContext('2d')
  let project
  let drawn = false
  function flatten(error) {
    console.warn('Sora WebGL unavailable', error)
    buffer = document.createElement('canvas')
    buffer.width = buffer.height = canvas.width
    buffer.getContext('2d')
    project = makeRenderer(buffer)
  }
  try {
    project = makeRenderer(buffer)
  } catch (error) {
    flatten(error)
  }
  // Endings can register details to the studio emblem itself. Store both
  // exposures for the duration of this cut only, in either rendering mode.
  let ends
  function expose(which,day) {
    const c = document.createElement('canvas')
    c.width = c.height = canvas.width
    project(which,1,0,day)
    c.getContext('2d').drawImage(buffer,0,0)
    return c
  }
  return Object.assign(function draw(i,time,prev=0,day=false) {
    screen.clearRect(0,0,canvas.width,canvas.height)
    const departure = i===6 && editions[worlds[prev].key]
    const span=departure?.returnSpan ?? .4
    const resolve = time<span && departure?.returnToStudio
    if (resolve) {
      if (!ends || ends.prev!==prev || ends.day!==day) {
        ends = {prev, day, outgoing:expose(prev,day), original:expose(6,day)}
      }
      screen.save()
      resolve(screen,ends.outgoing,ends.original,time/span,day)
      screen.restore()
      return
    }
    ends=undefined
    project(i,time,prev,day)
    screen.drawImage(buffer,0,0)
    drawn = true
  }, {
    // Whether edition `i` can be drawn at once, without stopping the page to build it.
    ready: i => project.ready(i),
    // Keep building the editions on this tape in the background. Call it again and again.
    prepare(tape) {
      try {
        project.prepare(tape)
      } catch (error) {
        if (drawn) throw error
        flatten(error)
      }
    },
    dispose: () => project.dispose(),
  })
}
// Every edition on the cover runs for this long (ms). Each is played evenly slower or
// faster as a whole: no added hold, no added motion.
const COVER_MS = 2500
const STUDIO = 6
const same = (a,b) => a === b || (a === 0 && b === STUDIO) || (a === STUDIO && b === 0)
// The cover deals its editions in rounds. A round holds every edition once, the studio
// logo included, in a new random order. The same logo never follows itself.
export function deal(palette = '', after = 0) {
  const round = [...new Set(programme(palette))].filter(i => i !== 0)
  for (let n = round.length-1; n > 0; n--) {
    const pick = Math.floor(Math.random()*(n+1))
    ;[round[n],round[pick]] = [round[pick],round[n]]
  }
  if (same(round[0],after)) round.push(round.shift())
  return round
}
// `night` keeps the night colours, for a cover that is dark in either theme.
export function playCover(canvas, onChange, fail, night = false) {
  const root = document.documentElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const project = projector(canvas)
  const isDay = () => !night && !root.classList.contains('dark')
  const selected = () => root.dataset[isDay() ? 'light' : 'dark'] || ''
  let day = isDay()
  let palette = selected()
  // It opens on the studio logo; everything after that is dealt.
  let reel = [0, ...deal(palette)]
  // With reduced motion the reel never moves on, so it stays on the studio logo:
  // a dealt one may have no page yet, which would leave the visitor stuck here.
  let pos = 0
  let previous = 0
  let time = motion.matches ? .7 : 0
  let paused = motion.matches
  let held = false
  let visible = true
  let raf = 0
  let last = 0
  let opening = 0
  let opened = false
  let disposed = false

  function draw(changed = false) {
    if (disposed || !opened) return
    const index = reel[pos]
    try {
      project(index, time, previous, day)
      if (changed) {
        canvas.dataset.edition = worlds[index].key
        onChange(worlds[index].name)
      }
    } catch (error) {
      dispose()
      fail(error)
    }
  }
  function advance() {
    previous = reel[pos]
    if (++pos >= reel.length) {
      reel = deal(palette,previous)
      pos = 0
    }
    // One that is still being built would stop the page: another of this round goes first.
    if (project.ready(reel[pos])) return
    const other = reel.findIndex((i,n) => n > pos && project.ready(i) && !same(i,previous))
    if (other > 0) [reel[pos],reel[other]] = [reel[other],reel[pos]]
  }
  function prepare() {
    try {
      project.prepare(opened ? reel.slice(pos+1) : reel)
    } catch (error) {
      dispose()
      fail(error)
    }
  }
  // The first exposure waits for its build, with the page free to run meanwhile.
  function open() {
    prepare()
    if (disposed) return
    if (!project.ready(reel[pos])) {
      opening = setTimeout(open,60)
      return
    }
    opened = true
    draw(true)
    resume()
  }
  function frame(now) {
    if (disposed || !visible || document.hidden || paused || held) return
    raf = requestAnimationFrame(frame)
    prepare()
    if (last && now-last < 1000/30-1) return
    const delta = last ? Math.min(82, now-last) : 0
    last = now
    time += delta / COVER_MS
    const changed = time >= 1
    if (changed) {advance(); time = 0}
    draw(changed)
  }
  function resume() {
    cancelAnimationFrame(raf)
    last = 0
    if (opened && !disposed && visible && !document.hidden && !paused && !held) raf = requestAnimationFrame(frame)
  }
  function setMotion() {
    paused = motion.matches
    if (paused) time = .7
    draw(true)
    resume()
  }
  function select() {
    if (day === isDay() && palette === selected()) return
    day = isDay()
    palette = selected()
    previous = reel[pos]
    // A new colour theme shows its own logo first.
    const own = worlds.findIndex(w => palette && w.palette === palette && (w.index < STUDIO || editions[w.key]))
    reel = deal(palette,previous)
    if (own > 0) reel = [own, ...reel.filter(i => i !== own)]
    pos = 0
    time = paused ? .7 : .01
    draw(true)
    resume()
  }
  const watcher = new MutationObserver(select)
  watcher.observe(root, {attributes:true,attributeFilter:['class','data-light','data-dark']})
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    resume()
  })
  view.observe(canvas)
  document.addEventListener('visibilitychange',resume)
  motion.addEventListener('change',setMotion)
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(raf)
    clearTimeout(opening)
    view.disconnect()
    watcher.disconnect()
    motion.removeEventListener('change',setMotion)
    document.removeEventListener('visibilitychange',resume)
    project.dispose()
  }
  open()
  return {
    dispose,
    // Behind the finale's curtain the reel waits on its first frame.
    hold(on) {
      held = on
      resume()
    },
    // The finished drawing of one edition, for the passage that leads into its world.
    portrait(key) {
      const still = document.createElement('canvas')
      still.width = still.height = canvas.width
      const index = worlds.findIndex(w => w.key === key)
      try {
        project(index, 1, index, day)
        still.getContext('2d').drawImage(canvas,0,0)
        draw()
      } catch (error) {
        console.warn('Sora portrait unavailable', error)
        still.getContext('2d').drawImage(canvas,0,0)
      }
      return still
    },
  }
}
