import { keepRenderer } from './keeper.js'
import { worlds } from './catalog.js'
import { playlist } from './sequence.js'
import timing from './timing.json' with { type: 'json' }
import { editions, firsts } from './editions.js'
export { load } from './editions.js'
export { finest } from './device.js'

// A logo has three parts. It forms (its pose runs from 0 to its rest), it lives on at rest
// for as long as it is shown (the pose stands still, only the living clock goes on), and it
// comes loose (from its rest to 1) while the next one takes over from it.
// Everything below needs the logos to be there: wait for `load` first.
const RESTS = [.7,.76,.76,.7,.76,.72,.7]
export const restOf = i => editions[worlds[i].key]?.rest ?? RESTS[i]

// Import these only after the inner cover mounts. Editions own their whole image
// and transition. The projector deals only in transparent, registered exposures.
export function programme(palette = '') {
  return playlist(palette).filter(i => i <= 6 || editions[worlds[i].key])
    .filter((i,n,tape) => i !== 6 || (tape[n-1] !== 6 && tape[n-1] !== 0))
}

export function projector(canvas) {
  const screen = canvas.getContext('2d')
  const keeper = keepRenderer(canvas.width)
  let drawn = false
  // Endings can register details to the studio emblem itself. Store both
  // exposures for the duration of this cut only, in either rendering mode.
  let ends
  // How long each logo had been living at rest when it was last drawn: the next one has to
  // take over from that picture, not from one it never showed.
  const lived = new Map()
  function expose(which,day,pose=1,idle=lived.get(which) ?? 0) {
    const c = document.createElement('canvas')
    c.width = c.height = canvas.width
    keeper.project(which,pose,0,day,idle)
    c.getContext('2d').drawImage(keeper.sheet,0,0)
    return c
  }
  function show(i,time,prev,day,idle) {
    const departure = i===6 && prev>=0 && editions[worlds[prev].key]
    const span=departure?.returnSpan ?? .4
    const resolve = time<span && departure?.returnToStudio
    if (resolve) {
      if (!ends || ends.prev!==prev || ends.day!==day) {
        ends = {prev, day, outgoing:expose(prev,day), original:expose(6,day,editions.return?.rest,0)}
      }
      if (keeper.lost) return
      screen.clearRect(0,0,canvas.width,canvas.height)
      screen.save()
      resolve(screen,ends.outgoing,ends.original,time/span,day)
      screen.restore()
      return
    }
    ends=undefined
    const spent = prev === i ? 0 : lived.get(prev) ?? 0
    keeper.project(i,time,prev,day,idle,spent)
    if (keeper.lost) return
    lived.set(i,idle)
    screen.clearRect(0,0,canvas.width,canvas.height)
    screen.drawImage(keeper.sheet,0,0)
    drawn = true
  }
  return Object.assign(function draw(i,time,prev=0,day=false,idle=0) {
    // While there is nothing to draw with, the last picture stays.
    if (!keeper.fit(i)) return
    try {
      show(i,time,prev,day,idle)
    } catch (error) {
      if (!keeper.lost) throw error
    }
  }, {
    // Whether edition `i` can be drawn at once, without stopping the page to build it.
    ready: i => !keeper.lost && keeper.project.ready(i),
    // Start a selected edition from the emblem in its own globe.
    capture(i, day) {
      if (keeper.lost) return
      keeper.project(i, restOf(i), i, day)
      keeper.project.hold()
    },
    // Keep building the editions on this tape in the background. Call it again and again.
    prepare(tape) {
      if (keeper.lost) return
      try {
        keeper.project.prepare(tape)
      } catch (error) {
        if (keeper.lost) return
        if (drawn) throw error
        keeper.flatten(error)
      }
    },
    // Draw the moments of `firsts` once, unseen, so that no logo stops in the middle for a way of
    // drawing that the browser meets for the first time. All at once: spread out it would stop the page.
    rehearse: () => keeper.project.rehearse?.(firsts.map(([key,t,now]) => [worlds.findIndex(w => w.key === key), t, now])),
    dispose: () => keeper.dispose(),
  })
}
// Scene animation, its rendered score and the quiet backdrop use the same clock.
export const COVER_MS = timing.coverMs
// Keep the breathing pose visible before handing it to the world passage.
const READ_MS = 440
const STUDIO = 6
// Every logo on the cover once: the studio logo, then each world in the order of the programme.
export function lineup() {
  return [...new Set(programme())].filter(i => i !== STUDIO)
}
// A logo that somebody saw arrive in its finished form stays for this long before it leaves (in turns).
const LINGER = .55
// A logo that has been on stays away for at least this many others.
const APART = 4
function shuffled(list) {
  const mixed = [...list]
  for (let n = mixed.length-1; n > 0; n--) {
    const m = Math.floor(Math.random()*(n+1))
    ;[mixed[n], mixed[m]] = [mixed[m], mixed[n]]
  }
  return mixed
}
// One round in a random order: every world and the studio logo, each exactly once. The ones
// that closed the round before (`recent`) never open this one.
export function deal(recent = []) {
  const mixed = shuffled([...lineup().slice(1), STUDIO])
  const first = mixed.filter(i => !recent.includes(i)).slice(0,APART)
  return [...first, ...mixed.filter(i => !first.includes(i))]
}
// `night` keeps the night colours, for a cover that is dark in either theme.
// `formed` opens on the finished studio logo: it has already formed above this canvas.
export function playCover(canvas, onChange, fail, night = false, formed = false, audio) {
  const root = document.documentElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const project = projector(canvas)
  const isDay = () => !night && !root.classList.contains('dark')
  let day = isDay()
  // The logo that is on, and what is still to come in this round. The first round opens on the
  // studio logo. With reduced motion the reel never moves on, so it stays there.
  let here = 0
  let previous = 0
  let queue = shuffled(lineup().slice(1))
  let recent = [STUDIO]
  // The logo that was asked for, or -1 while the reel simply runs.
  let wanted = -1
  let entrance = null
  let presented = false
  // The one it opens on is the same studio logo.
  const there = () => wanted === here || (here === 0 && wanted === STUDIO)
  let time = motion.matches || formed ? restOf(0) : 0
  let idle = 0
  let linger = formed ? LINGER : 0
  let paused = motion.matches
  let held = false
  let visible = true
  let raf = 0
  let last = 0
  let opening = 0
  let settling = 0
  let opened = false
  let disposed = false

  function draw(changed = false) {
    if (disposed || !opened) return
    try {
      project(here, Math.min(1,time), previous, day, idle)
      if (changed) {
        // Whoever has to get ready for the next logo (its piece of world, the way into it) reads it here.
        canvas.dataset.next = worlds[queue[0]].key
        canvas.dataset.edition = worlds[here].key
        onChange(worlds[here].name)
      }
    } catch (error) {
      dispose()
      fail(error)
    }
  }
  function take(next) {
    previous = here
    here = next
    queue = queue.filter(i => i !== next)
    recent = [...recent, next].slice(-APART)
    if (!queue.length) queue = deal(recent)
  }
  function prepare() {
    try {
      // Limit compilation to the same window as decoded artwork. A chart
      // selection goes straight to the front instead of waiting for the reel.
      project.prepare(wanted >= 0 ? [wanted, here, queue[0]] : [here, ...queue.slice(0, 2)])
    } catch (error) {
      dispose()
      fail(error)
    }
  }
  // The first exposure waits for its build, with the page free to run meanwhile.
  function open() {
    if (!opening) project.rehearse()
    prepare()
    if (disposed) return
    if (!project.ready(here)) {
      opening = setTimeout(open,60)
      return
    }
    opened = true
    draw(true)
    resume()
  }
  function frame(now) {
    if (disposed || (!visible && !entrance) || document.hidden || paused || held) return
    raf = requestAnimationFrame(frame)
    // Keep the actual frame interval as the audio clock, including on 120/165 Hz displays.
    if (last && now-last < 8) return
    const delta = last ? Math.min(82, now-last) : 0
    last = now
    if (presented) return
    prepare()
    if (disposed) return
    if (entrance) return presentFrame(delta)
    // A logo that was asked for takes its place finished: the galaxy map hides the cover meanwhile.
    if (wanted >= 0 && !there() && project.ready(wanted)) return stand()
    // Keep one completed exposure behind the globes. Selection, closing the
    // chart and the entrance above all resume without a second animation loop.
    if (wanted >= 0 && time === restOf(here) && project.ready(here)) return
    // One that is still being built would stop the page: until it is done the logo lives on at
    // rest. It never waits for more than one more turn.
    const step = delta / COVER_MS, rest = restOf(here)
    if (wanted >= 0 && time > rest) time = Math.max(rest, time-step*2)
    else if (time <= rest && time+step > rest && (wanted >= 0 || idle < linger || idle < 1 && !project.ready(queue[0]))) {
      idle += time+step-rest
      time = rest
    } else time += step
    const changed = time >= 1
    if (changed) {take(queue[0]); time = idle = linger = 0}
    draw(changed)
    // Follow the displayed pose, including a delayed build. Never play a map preview
    // or an offscreen portrait as a new entrance. A logo that stood there formed from the start
    // is at rest before its clock has moved: not even its first frame may sound.
    if (disposed || wanted >= 0 || time === rest) audio?.stopMark()
    else audio?.frame(worlds[here].key, worlds[queue[0]].key, time * COVER_MS / 1000)
  }
  function stand() {
    take(wanted)
    previous = here
    time = restOf(here)
    idle = 0
    draw(true)
  }
  function finishEntrance(ok) {
    const pending = entrance
    entrance = null
    presented = ok
    audio?.stopMark(ok ? .047 : .012)
    pending?.resolve(ok)
  }
  function presentFrame(delta) {
    const shot = entrance
    const key = worlds[wanted].key
    const rest = restOf(wanted)
    const end = editions[key]?.presentThrough ?? rest
    if (!project.ready(wanted)) {
      shot.wait += delta
      // An unavailable image must not keep the map locked.
      if (shot.wait > 4000) finishEntrance(false)
      return
    }
    if (shot.begin) {
      shot.begin = false
      const changed = here !== wanted
      if (changed) take(wanted)
      if (shot.fromMap && here !== 0 && !shot.skip) {
        try { project.capture(here, day) }
        catch (error) { dispose(); fail(error); return }
        previous = -1
        time = 0
        idle = 0
      } else if (changed || time > end && end === rest) {
        // A click just as the reel turns still belongs to the pressed logo.
        previous = here
        time = rest
        idle = 0
      }
      if (here === 0 && shot.fromMap) time = .32
      delta = 0
    }
    if (shot.skip) time = rest
    else if (time < end) {
      time = Math.min(end, time + delta / COVER_MS)
      audio?.frame(key, key, time * COVER_MS / 1000)
    } else {
      if (!shot.read) audio?.stopMark(.045)
      shot.read += delta
      idle += delta / COVER_MS
    }
    draw(canvas.dataset.edition !== key)
    // A playable coda already gives us the extra time to read this mark.
    if (!disposed && (shot.skip || shot.read >= READ_MS || (end > rest && time >= end))) finishEntrance(true)
  }
  // With reduced motion no frame comes by: the one that was asked for is put up as soon as it is built.
  function settle() {
    clearTimeout(settling)
    if (paused && entrance && !disposed) {
      prepare()
      if (disposed) return
      entrance.skip = true
      presentFrame(60)
      if (entrance) settling = setTimeout(settle,60)
      return
    }
    if (disposed || !paused || wanted < 0 || there()) return
    prepare()
    if (disposed) return
    if (project.ready(wanted)) stand()
    else settling = setTimeout(settle,60)
  }
  function resume() {
    cancelAnimationFrame(raf)
    last = 0
    if (opened && !disposed && (visible || entrance) && !document.hidden && !paused && !held) raf = requestAnimationFrame(frame)
    else audio?.stopMark()
  }
  function setMotion() {
    paused = motion.matches
    if (paused) time = restOf(here)
    settle()
    draw(true)
    resume()
  }
  function select() {
    if (day === isDay()) return
    day = isDay()
    previous = here
    time = paused ? restOf(here) : .01
    draw(true)
    resume()
  }
  const watcher = new MutationObserver(select)
  watcher.observe(root, {attributes:true,attributeFilter:['class']})
  const view = new IntersectionObserver(entries => {
    // Busy pages get this news in bundles: the newest one counts.
    const entry = entries[entries.length-1]
    visible = entry.isIntersecting
    resume()
  })
  view.observe(canvas)
  document.addEventListener('visibilitychange',resume)
  motion.addEventListener('change',setMotion)
  function dispose() {
    if (disposed) return
    disposed = true
    if (entrance) finishEntrance(false)
    audio?.stopMark()
    cancelAnimationFrame(raf)
    clearTimeout(opening)
    clearTimeout(settling)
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
    // Show one finished logo and keep it, for someone who is choosing a world. null lets the
    // reel run on from it.
    show(key) {
      if (entrance) return
      presented = false
      if (key !== null) audio?.stopMark()
      wanted = key === null ? -1 : key === 'sora' ? STUDIO : lineup().find(i => worlds[i].key === key) ?? -1
      settle()
    },
    // Fly in and form the mark concurrently. A click on the running reel
    // finishes the current entrance without replaying the part already seen.
    present(key, fromMap) {
      const index = worlds.findIndex(world => world.key === key)
      if (disposed || entrance || index < 0) return Promise.resolve(false)
      wanted = index
      if (fromMap) audio?.stopMark()
      audio?.prepareMark(key)
      return new Promise(resolve => {
        entrance = { fromMap, resolve, begin:true, skip:false, wait:0, read:0 }
        if (!visible) resume()
        settle()
      })
    },
    skip() { if (entrance) entrance.skip = true },
    // The formed drawing of one edition, for the passage that leads into its world. Not its last
    // pose: by then many of them have flown apart or left altogether.
    portrait(key) {
      const still = document.createElement('canvas')
      still.width = still.height = canvas.width
      const index = worlds.findIndex(w => w.key === key)
      try {
        // Keep a completed coda in the passage instead of undoing its action.
        if (!(presented && index === here && time > restOf(here))) {
          project(index, restOf(index), index, day, index === here ? idle : 0)
        }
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
