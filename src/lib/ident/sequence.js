import { variants, worlds } from './catalog.js'

// Match cuts by what stays on screen. A thread becomes a scanline, the
// rifle sight becomes a dial, a petal becomes a piece of confetti.
const reels = [
 'strand cyber portal ring sky outer well kratos',
 'pair rescue last rift',
 'scarlet finals city wave',
 'ghost rice ink blade sifu',
 'siege wildlands hunt dive pubg nocturne',
 'xv forza gt dusk forest',
 'factory farm bauhaus knights obelisk king',
 'tether arc rain nomans aurora cobbles',
 'xvi tales hell huntworld souls lacquer',
 'magic glass nouveau ryza berry',
 'rebirth split horizon astro ratchet klein',
 'crimson wukong wolong oni tea clay',
 'kirby pocket dance paper nordic walk',
 'anno origins rembrandt morandi quiet diner',
 'chaos zelda reef lavender impression rothko',
 'rdr2 gta6 dmc persona',
 'wilds ori arcane doctor nier',
 'mario splat hifi miside',
 'mgs control pt fallout',
].map(reel => reel.split(' '))

export function playlist(palette = '') {
  const start = variants.filter(w => palette && w.palette === palette)
  const ordered = [0]
  const included = new Set(start.map(w => w.key))
  const byKey = new Map(variants.map(w => [w.key,w.index]))
  const groups = reels.map(keys => keys.filter(key => !included.has(key)).map(key => byKey.get(key)))
  if (start.length > 1) groups.unshift(start.map(w => w.index))
  if (start.length === 1) groups[0].unshift(start[0].index)
  groups.forEach(group => {if (group.length) ordered.push(...group,6)})
  return ordered
}

export function duration(i,beat) {
  if (i <= 6) return [810, 920, 730, 880, 860, 860, 1170][i]
  const key = worlds[i].key
  if (key === 'outer') return 1410
  if (key === 'rescue') return 1520
  if (key === 'last') return 2070
  if (key === 'rift') return 1820
  if (key === 'rebirth') return 2120
  // Held pose, quick succession, held pose, then resolve to the studio.
  return [1210,910,735,960,1080,869][beat%6]
}
