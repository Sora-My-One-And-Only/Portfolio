import { editions } from './editions.js'

// Pictures that an edition is painted with: it names them in `maps` ({ name: address }) and finds
// them as `T.maps.name`. They are fetched and decoded away from the page's own thread, once for all
// projectors, and nobody draws a logo before its pictures are there.
const sets = new Map()
const none = { images: {}, done: true, all: Promise.resolve() }
// A decoded sheet takes some 16 MB, so only the logos that were on lately or come next keep theirs:
// the two of a cut, the three after them, and one to spare. For the next round the browser still
// has the files at hand.
const KEPT = 6
// A visitor who was offline for a moment gets another try, but not on every frame.
const RETRY_MS = 4000

// The file itself is handed over, not an <img>: from an element the browser unpacks the picture once
// more on the page's own thread, and a large sheet froze the gate just as the next logo came in.
async function fetched(address) {
  const answer = await fetch(address)
  if (!answer.ok) throw new Error(`${answer.status} ${address}`)
  return createImageBitmap(await answer.blob())
}

// Asking for them starts the loading.
export function picturesOf(key) {
  const maps = editions[key]?.maps
  if (!maps) return none
  let set = sets.get(key)
  if (set) {
    // Whoever is asked for moves to the end of the line.
    sets.delete(key)
    sets.set(key, set)
    return set
  }
  set = { images: {}, done: false, all: undefined }
  set.all = Promise.all(Object.entries(maps).map(async ([name, address]) => {
    set.images[name] = await fetched(address)
  })).then(() => { set.done = true }, error => {
    console.warn('Sora pictures unavailable', key, error)
    setTimeout(() => { if (sets.get(key) === set) sets.delete(key) }, RETRY_MS)
  })
  sets.set(key, set)
  for (const [oldest, one] of sets) {
    if (sets.size <= KEPT) break
    sets.delete(oldest)
    one.all.then(() => Object.values(one.images).forEach(image => image.close()))
  }
  return set
}
