import { modest } from './device.js'
import { editions } from './editions.js'
import { fitted } from './fit.js'

// A direct visit uses only one mark. The cover and finale still call load() for
// their full programme. The first five flat marks live in the renderer itself.
const builtIn = new Set(['sora', 'return', 'strand', 'cyber', 'portal', 'ring', 'sky'])
export async function loadMark(key, flat = modest()) {
  if (editions[key] || (flat && builtIn.has(key))) return
  const mark = flat
    ? await import(`./flat/${key}.js`)
    : await import(`./editions/${key}.js`)
  // The full programme may have arrived while this module was loading.
  editions[key] ??= fitted(key, mark)
}
