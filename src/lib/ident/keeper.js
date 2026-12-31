import { makeRenderer } from './renderer.js'

// The graphics chip can take its drawings away at any moment: a driver that starts over, a laptop
// that wakes up. Whatever had been built is gone for good then, and a new renderer has to be built.
// The waits (ms) before each try, while the chip may still be starting over.
const TRIES = [500,2500,8000]
// Once a renderer has lasted this long, the tries are counted afresh.
const STEADY_MS = 20000

// Keeps one renderer going, for pictures of this size. `project` and `sheet` (the canvas that it
// draws on) are always those of the newest one.
export function keepRenderer(size) {
  let sheet, project, born
  let tries = 0
  let timer = 0
  let away = false
  let young = false
  let gone = false
  const blank = () => Object.assign(document.createElement('canvas'), {width:size, height:size})
  const pen = () => sheet.getContext('webgl2')

  // For good without WebGL: on a canvas that is already taken for 2D the renderer is the flat player.
  function flatten(error) {
    console.warn('Sora WebGL unavailable', error)
    sheet = blank()
    sheet.getContext('2d')
    project = makeRenderer(sheet)
  }
  function build() {
    sheet = blank()
    try {
      project = makeRenderer(sheet)
    } catch (error) {
      flatten(error)
    }
    born = performance.now()
    sheet.addEventListener('webglcontextlost',lose,{once:true})
  }
  function lose() {
    if (gone) return
    if (performance.now()-born > STEADY_MS) tries = 0
    away = true
    retry()
  }
  function retry() {
    if (tries === TRIES.length) {
      flatten(Error('lost again and again'))
      away = false
      return
    }
    timer = setTimeout(() => {
      build()
      if (!pen() || pen().isContextLost()) return retry()
      away = false
      young = true
    },TRIES[tries++])
  }
  build()
  const lost = () => away || !!pen()?.isContextLost()
  return {
    get sheet() {return sheet},
    get project() {return project},
    get lost() {return lost()},
    flatten,
    // Whether logo `i` can be drawn now. A renewed renderer first builds it in the background.
    fit(i) {
      if (lost()) return false
      if (young && !project.ready(i)) {
        project.prepare([i])
        return false
      }
      young = false
      return true
    },
    dispose() {
      gone = true
      clearTimeout(timer)
      project.dispose()
    },
  }
}
