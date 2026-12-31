import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { buildSync } from 'esbuild'

const load = async contents => {
  const { outputFiles: [{ text }] } = buildSync({ stdin: { contents, resolveDir: 'src', loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'error' })
  return import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'))
}
const { WORLD_IDS, GROUPS, CLUSTERS, SPOTS, MANY, axesOf, footOf, outOf, basisOf, framing, project, RING } = await load(`
  export { WORLD_IDS } from './lib/worlds';
  export * from './components/cover/starmap/places';
  export { MANY } from './components/cover/starmap/galaxy-shader';
  export { basisOf, framing, project } from './components/cover/starmap/camera';
`)
const { flips, FLIP_FROM, LANDS, LOGO, END, MOST_FLIPS } = await load("export * from './lib/finale/score'")

test('Every world hangs in exactly one galaxy, and no galaxy is crowded', () => {
  const placed = GROUPS.flatMap(group => group.places)
  assert.deepEqual([...placed].sort(), [...WORLD_IDS].sort())
  for (const { places } of GROUPS) assert.ok(places.length >= 2 && places.length <= 4, places.join())
  assert.equal(SPOTS.length, WORLD_IDS.length + 1)
  assert.deepEqual(SPOTS.filter(spot => spot.home === 0).map(spot => spot.id), ['sora'])
  assert.equal(CLUSTERS.length, MANY)
})
test('Every place on the map has its emblems and the backdrop of its own page', () => {
  const inUse = new Set(SPOTS.map(spot => `${spot.id}.webp`))
  // 標志は、ふつうの組と、2D の組（flat）の両方
  for (const kind of ['large', 'small', 'scenes', 'flat/large', 'flat/small']) {
    for (const name of inUse) assert.ok(existsSync(`src/assets/emblems/${kind}/${name}`), `${kind}/${name}`)
    // 使わなくなった絵を、置いたままにしない
    assert.deepEqual(readdirSync(`src/assets/emblems/${kind}`).filter(name => !inUse.has(name)), [])
  }
})
test('Galaxies keep apart, and the one in front stays whole on every screen', () => {
  for (const [i, a] of CLUSTERS.entries()) for (const b of CLUSTERS.slice(i + 1)) {
    assert.ok(Math.hypot(...a.at.map((v, k) => v - b.at[k])) > a.size + b.size)
  }
  for (const [width, height] of [[1600, 900], [1280, 720], [2560, 1440], [1280, 1400], [1024, 768], [768, 1024], [390, 844], [360, 640]]) {
    const frame = framing(width, height, RING, CLUSTERS[1].size)
    for (const [i, { ring }] of CLUSTERS.entries()) {
      if (!i) continue
      const eye = basisOf({ azimuth: ring, elevation: frame.elevation, distance: frame.distance, target: [Math.sin(ring) * frame.reach, 0, Math.cos(ring) * frame.reach], lift: 0 })
      for (const spot of SPOTS.filter(one => one.home === i || one.home === 0)) for (let spin = 0; spin < 6.3; spin += 0.35) {
        const home = CLUSTERS[spot.home]
        const [x, , z] = footOf(spot, spin)
        const at = project(outOf(home, axesOf(home, 1), [x, spot.rise, z]), eye, frame.lift, width, height)
        const radius = at.size * home.size * frame.globe
        assert.ok(at.x - radius > 0 && at.x + radius < width && at.y - radius > 0 && at.y + radius < height, `${width}x${height} ${spot.id} ${Math.round(at.x)},${Math.round(at.y)}`)
      }
    }
  }
})
test('The marks in the big bang come up one after another and settle on the studio', () => {
  // めくりきれないほど多いときは、その数だけ選んで渡す（lib/finale/run.ts）
  const count = Math.min(WORLD_IDS.length, MOST_FLIPS)
  assert.ok(MOST_FLIPS >= 20)
  const run = flips(count)
  assert.equal(run[0].at, FLIP_FROM)
  assert.ok(Math.abs(run.at(-1).at - LANDS) < 1e-6 && LANDS < LOGO && LOGO < END)
  assert.equal(run.at(-1).mark, count)
  assert.equal(new Set(run.map(flip => flip.mark)).size, count + 1)
  // 速すぎると、何の標志か見えず、点滅にも見える
  for (const [i, { at }] of run.entries()) if (i) assert.ok(at - run[i - 1].at > 0.1, `${i}`)
})
