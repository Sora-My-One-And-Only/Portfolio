import { modest } from './device.js'

// Every logo exists twice, under the same name: drawn, with pictures of objects made in 3D, and flat,
// of lines and shapes only, for modest devices. A visitor fetches one of the two sets, never both, and
// nobody but this file has to know which. The list is empty until `load` has been waited for.
export const editions = {}
// The moments to rehearse, see `rehearse` in studio.js. They belong to the set.
export const firsts = []
export function use(set) {
  for (const key in editions) delete editions[key]
  Object.assign(editions, set.editions)
  firsts.splice(0, firsts.length, ...set.firsts)
}
let loading
export function load() {
  return loading ??= (modest() ? import('./flat.js') : import('./drawn.js')).then(use, error => {
    // Offline for a moment: whoever asks again gets another try.
    loading = undefined
    throw error
  })
}
