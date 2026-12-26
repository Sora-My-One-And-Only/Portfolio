// The logos draw parts of themselves on small canvases of their own and lay those on the picture.
// Each canvas is handed to the graphics process separately, and each one waits there for the ways
// of drawing it needs. Rehearsing, only those ways matter, not the result: here every such canvas
// draws on one common sheet instead, so that they are all asked for at once and prepared side by side.
const canvases = [globalThis.HTMLCanvasElement, globalThis.OffscreenCanvas].filter(Boolean)
const pens = [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D].filter(Boolean)
// More than any logo ever saves on one canvas; restoring beyond the bottom does nothing.
const DEEPEST = 12

// Runs `paint` (synchronous) with every 2D canvas but `kept` redirected. Such a canvas stays empty,
// so wherever one is laid on the picture, `blank` (a bitmap) goes there in its place.
export function onOneSheet(kept, blank, paint) {
  // One pixel larger than any of them: whoever wipes a whole canvas would otherwise throw away
  // everything that is waiting on it, before it was ever drawn.
  const sheet = new OffscreenCanvas(kept.width+1, kept.height+1)
  const pen = sheet.getContext('2d')
  const lanes = new Map()
  let busy = null
  // Each canvas begins from an untouched state, as it would on its own.
  function enter(canvas) {
    if (busy === canvas) return
    if (busy) for (let n = 0; n < DEEPEST; n++) pen.restore()
    pen.save()
    busy = canvas
  }
  function lane(canvas) {
    if (!lanes.has(canvas)) lanes.set(canvas, new Proxy(pen, {
      get(_, name) {
        if (name === 'canvas') return canvas
        enter(canvas)
        const value = pen[name]
        return typeof value === 'function' ? value.bind(pen) : value
      },
      set(_, name, value) {
        enter(canvas)
        pen[name] = value
        return true
      },
    }))
    return lanes.get(canvas)
  }
  const undo = []
  function swap(proto, name, make) {
    const own = proto[name]
    proto[name] = make(own)
    undo.push(() => { proto[name] = own })
  }
  for (const {prototype} of canvases) swap(prototype,'getContext',own => function (kind, ...rest) {
    return kind === '2d' && this !== kept ? lane(this) : own.call(this, kind, ...rest)
  })
  const empty = image => canvases.some(kind => image instanceof kind)
  for (const {prototype} of pens) for (const name of ['drawImage','createPattern']) swap(prototype,name,own => function (image, ...rest) {
    return own.call(this, empty(image) ? blank : image, ...rest)
  })
  try {
    paint()
  } finally {
    undo.forEach(back => back())
  }
  return sheet
}
