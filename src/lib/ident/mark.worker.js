import { worlds } from './catalog.js'
import { loadMark } from './single.js'
import { makeRenderer } from './renderer.js'
import { restOf } from './studio.js'

// The main page owns visibility and the clock. Draw directly to the transferred canvas.
let canvas, project, index, day
self.onmessage = async ({data}) => {
  try {
    if (data.world) {
      index = worlds.findIndex(entry => entry.key === data.world)
      day = data.day
      await loadMark(data.world, true)
      canvas = data.surface
      project = makeRenderer(canvas)
      const until = performance.now() + 10000
      while (!project.ready(index)) {
        if (performance.now() > until) throw Error('Mark preparation timeout')
        project.prepare([index])
        await new Promise(done => setTimeout(done, 18))
      }
      self.postMessage({rest: restOf(index)})
      return
    }
    project(index, data.time, 0, day, data.idle)
    self.postMessage({drawn: true})
  } catch {
    self.postMessage({failed: true})
  }
}
