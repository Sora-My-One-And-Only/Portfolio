import { test } from 'node:test'
// Some logos cut their outlines as soon as they load. Node has no Path2D and no DOMMatrix: ones that take anything will do.
import 'data:text/javascript,class Any { constructor() { return new Proxy(this, { get: (_, __, self) => () => self }) } } globalThis.Path2D ??= Any; globalThis.DOMMatrix ??= Any'
import { deal, lineup, programme, restOf, playCover } from '../src/lib/ident/studio.js'
import { editions, use } from '../src/lib/ident/editions.js'
import * as drawn from '../src/lib/ident/drawn.js'
import * as flat from '../src/lib/ident/flat.js'
import assert from 'node:assert/strict'
import history from '../src/content/generated/play-history.json' with {type:'json'}
import { rankedRecords } from '../src/lib/playlog/rules.mjs'
import { variants, worlds } from '../src/lib/ident/catalog.js'
import { playlist, duration } from '../src/lib/ident/sequence.js'
import { readFileSync } from 'node:fs'
import { transformSync } from 'esbuild'

use(drawn)
// The same checks for the drawn logos and for the flat ones.
const each = check => { for (const set of [flat, drawn]) { use(set); check(set) } }
const load = path => readFileSync(new URL('../src/content/' + path, import.meta.url), 'utf8')
const choice = new Set(variants.map(w => w.key))
const ranks = {
  steam: 'siege ring wildlands hunt dive factory obelisk city strand tether arc rain forza scarlet knights tales finals huntworld pair hell anno nomans farm origins ryza cyber souls pubg split king',
  playstation: 'sky crimson ring rebirth horizon ghost xvi xv strand rebirth ghost kratos oni last chaos strand wolong wukong last dance walk blade astro sifu magic horizon kratos ratchet last rice',
}
const explicit = {
  siege: /Rainbow Six Siege/, ring: /ELDEN RING/, wildlands: /Wildlands/, hunt: /Hunt: Showdown/,
  dive: /HELLDIVERS/, factory: /Satisfactory/, obelisk: /Across the Obelisk/, city: /Grand Theft Auto V/,
  strand: /DEATH STRANDING/, tether: /ASTRONEER/, arc: /ARC Raiders/, rain: /Risk of Rain 2/,
  forza: /Forza Horizon 4/, scarlet: /SCARLET NEXUS/, knights: /Portal Knights/, tales: /Tales of ARISE/,
  finals: /THE FINALS/, huntworld: /Monster Hunter: World/, pair: /It Takes Two/, hell: /Green Hell/,
  anno: /Anno 1800/, nomans: /No Man.s Sky/, farm: /The Farmer Was Replaced/, origins: /Creed Origins/,
  ryza: /Atelier Ryza/, cyber: /Cyberpunk 2077/, souls: /DARK SOULS/, pubg: /PUBG/, split: /Split Fiction/,
  king: /For The King/, sky: /Granblue Fantasy/, crimson: /Crimson Desert/, rebirth: /VII (REBIRTH|REMAKE)/,
  horizon: /Horizon (Forbidden West|Zero Dawn)/, ghost: /Ghost of (Tsushima|Yōtei)/, xvi: /XVI$/, xv: /XV$/,
  kratos: /God of War/, oni: /Onimusha/, last: /The Last of Us/, chaos: /STRANGER OF PARADISE/,
  wolong: /Wo Long/, wukong: /Black Myth: Wukong/, dance: /Just\sDance/, walk: /Big Walk/, blade: /Phantom Blade/,
  astro: /ASTRO BOT/, sifu: /Sifu/, magic: /Hogwarts Legacy/, ratchet: /Ratchet & Clank/, rice: /Sakuna/,
}
test('Time-ranked platform picks, series collapse and VII grouped into one entry', () => {
  const covered = new Set()
  for (const platform of Object.keys(ranks)) {
    const eligible = history.platforms[platform].records.filter(r => !/ヘブンバーンズレッド|Heaven Burns Red|炽焰天穹/i.test(r.title))
    const top = rankedRecords(eligible,'hours')
    const keys = ranks[platform].split(' ')
    assert.equal(top.length,30)
    // A daily play-time refresh can reorder the same titles without changing coverage.
    for (const game of top) {
      const key = keys.find(k => explicit[k].test(game.title))
      assert.ok(key && choice.has(key), 'Review new top-30 game ' + game.title)
      covered.add(key)
    }
    for (const key of keys) assert.ok(covered.has(key),key)
  }
  assert.ok(history.platforms.playstation.records.some(r => /CRISIS CORE.*REUNION/.test(r.title)))
  assert.deepEqual(variants.filter(w => w.palette === 'g14').map(w=>w.key).sort(),
    ['chaos','rebirth','xv','xvi'])
})

test('The catalogue includes each palette and the ten personal picks are playable', async () => {
  const js = transformSync(load('themes.ts'),{loader:'ts',format:'esm'}).code
  const { THEMES } = await import('data:text/javascript,'+encodeURIComponent(js))
  const ids = new Set(variants.map(w=>w.palette).filter(Boolean))
  assert.deepEqual(ids, new Set(THEMES.filter(t=>t.id!=='g02').map(t=>t.id)))
  const favorites = load('profile/interests.ts').split('const FAVORITE_GAMES:')[1].split('];')[0]
  const games = [...favorites.matchAll(/en: '([^']+)'/g)].map(m=>m[1].toLowerCase())
  assert.equal(games.length,10)
  for (const game of games) assert.ok(programme().some(i=>worlds[i].name.toLowerCase()===game),game)
  assert.equal(variants.filter(w=>/^[cmt]/.test(w.palette)).length,24)
  assert.equal(choice.size,102)
  assert.equal(choice.size,variants.length)
})

test('Planned reels index each title once and start at the active palette', () => {
  for(const palette of new Set(['g02', ...variants.map(w=>w.palette)])){
    const ids = playlist(palette)
    assert.equal(ids[0],0)
    assert.equal(ids.at(-1),6)
    if(palette && palette!=='g02')assert.equal(worlds[ids[1]].palette,palette)
    const picks = ids.filter(i=>i!==0&&i!==6)
    assert.equal(picks.length,variants.length)
    assert.deepEqual(new Set(picks),new Set(variants.map(w=>w.index)))
    for(const i of ids)assert.ok(duration(i,i)>500)
  }
})
test('Both sets hold the same logos', () => {
  // The first seven are drawn by the classics' shader in the flat set, the studio logo ('sora', and 'return' within the reel) among them.
  const flown = new Set([...worlds.slice(0,7).map(w=>w.key), ...Object.keys(flat.editions)])
  assert.deepEqual([...flown].sort(), Object.keys(drawn.editions).sort())
  // The flat ones are for those who should not have to fetch pictures.
  for (const edition of Object.values(flat.editions)) assert.equal(edition.maps, undefined)
})

test('Every released world can be reached from the logo sequence', async () => {
  const source = readFileSync(new URL('../src/lib/worlds.ts', import.meta.url), 'utf8')
  const js = transformSync(source, { loader: 'ts', format: 'esm' }).code
  const { WORLD_IDS } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'))
  // The studio's own logo belongs to the original site, not to a world.
  assert.deepEqual([...WORLD_IDS].sort(), Object.keys(drawn.editions).filter(key => key !== 'sora' && key !== 'return').sort())
  for (const id of WORLD_IDS) assert.ok(choice.has(id), id)
})

test('The live player only programmes complete editions and plays each exactly once', () => each(() => {
  const ready = [...new Set([...worlds.slice(1,6).map(w=>w.key), ...Object.keys(editions)])].filter(key => key!=='sora' && key!=='return')
  for (const [key,edition] of Object.entries(editions)) {
    assert.equal(typeof edition.paint,'function',key)
    for (const suffix of ['Layer','Cut']) assert.ok(edition.shader.includes(key+suffix+'('),key)
    assert.ok(edition.notes.idea && edition.notes.research, key)
  }
  for (const id of new Set(variants.map(w=>w.palette))){
    const tape = programme(id)
    const playing = tape.filter(i=>i!==0 && i!==6).map(i=>worlds[i].key)
    assert.deepEqual(playing.sort(),ready.slice().sort())
    if (id && id !== 'g02' && variants.some(w=>w.palette===id && ready.includes(w.key))) assert.equal(worlds[tape[1]].palette,id)
    assert.ok(tape.every((i,n)=>i!==6 || tape[n-1]!==6))
  }
}))

test('The three new treatments stage the transfer and supply their own canvas entry', () => {
  const cuts=['rescue','last','rift'].map(key=>flat.editions[key])
  assert.equal(new Set(cuts.map(c=>c.enter2d)).size,3)
  for(const cut of cuts){
    assert.equal(typeof cut.enter2d,'function')
    assert.ok(cut.overlap>0 && cut.overlap<cut.legibleAt)
    assert.ok(cut.legibleAt<=.67)
  }
  // Every mark stays itself to the end of its turn, whichever one follows it.
  assert.equal(flat.editions.rift.returnToStudio,undefined)
})

test('The cover shows every logo once before any of them returns, in a new order each round', () => {
  const all = [...lineup().slice(1), 6].sort((a,b)=>a-b)
  assert.equal(lineup()[0],0)
  let recent = []
  const orders = new Set(), tape = []
  for (let n=0; n<200; n++) {
    const round = deal(recent)
    assert.deepEqual([...round].sort((a,b)=>a-b),all)
    orders.add(round.join())
    tape.push(...round)
    recent = round.slice(-4)
  }
  assert.ok(orders.size>190)
  tape.forEach((i,n)=>assert.ok(!tape.slice(Math.max(0,n-4),n).includes(i),'too soon: '+worlds[i].key))
})

test('Every logo has a rest to live on at, between forming and coming loose', () => each(() => {
  for (const i of [...lineup(), 6]) {
    const {key} = worlds[i], rest = restOf(i), edition = editions[key]
    assert.ok(rest > .4 && rest < .9, key)
    // It has let go of the logo before it before it settles.
    if (edition) assert.ok((edition.overlap ?? .3) < rest && (edition.legibleAt ?? 0) < rest, key)
    // The part that lives on runs on the clock that never stops. The light may leave it alone.
    if (edition) assert.ok(/\bnow\b/.test(String(edition.paint)), key)
  }
}))

// Run the real 2D player on a manual clock. Stub only the individual paintings
// so both edition lists can be checked without decoding their texture sheets.
function theatre(set, reduced = false, formed = false) {
  use(set)
  const ids = lineup()
  let callback, clock = 0
  const sound = [], frames = []
  const entries = ids.concat(6).map(i => {
    const key = worlds[i].key
    return [key, {
      rest: restOf(i), presentThrough: editions[key]?.presentThrough,
      paint(_, t) { frames.push([key, t]) },
    }]
  })
  use({ editions: Object.fromEntries(entries), firsts: [] })
  // Also takes listeners: the keeper waits for the moment when the chip takes a canvas away.
  const canvas = () => Object.assign(new EventTarget(), {
    dataset: {}, width: 100, height: 100,
    getContext(kind) { return kind === '2d' ? new Proxy({}, {get: () => () => {}}) : null },
  })
  const observer = class { observe() {} disconnect() {} }
  const globals = {
    document: Object.assign(new EventTarget(), { createElement: canvas, documentElement: {} }),
    MutationObserver: observer, IntersectionObserver: observer,
    matchMedia: () => Object.assign(new EventTarget(), { matches: reduced }),
    requestAnimationFrame(fn) { callback = fn; return 1 },
    cancelAnimationFrame() { callback = null },
  }
  const original = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const screen = canvas()
  const player = playCover(screen, () => {}, error => { throw error }, true, formed, {
    frame(key, _, at) { sound.push([key, at]) }, stopMark() {}, prepareMark() {},
  })
  function step(count, interval = 40) { for (let i = 0; i < count; i++) callback(clock += interval) }
  function close() {
    player.dispose()
    use(drawn)
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  }
  return { player, screen, sound, frames, ids, step, close }
}

test('The gate follows a smooth display clock and parks the finished chart preview', () => {
  for (const hz of [60, 120, 165]) {
    const { player, frames, sound, step, close } = theatre(drawn)
    try {
      step(hz, 1000 / hz)
      assert.ok(sound.length >= 58, `Only ${sound.length} frames per second on ${hz} Hz`)
      assert.ok(Math.abs(sound.at(-1)[1] - 1) < .03, 'A higher frame rate must not speed up the score')
      player.show('hifi')
      step(3)
      assert.equal(frames.at(-1)[0], 'hifi')
      const held = frames.length
      step(60, 1000 / 60)
      assert.equal(frames.length, held)
      player.show(null)
      step(5)
      assert.ok(frames.length > held)
    } finally { close() }
  }
})

test('Choosing any globe plays its own entrance, holds it, and never splices in another logo', async () => {
  for (const set of [flat, drawn]) {
    const { player, screen, sound, frames, ids, step, close } = theatre(set)
    try {
      for (const i of ids) {
        const key = worlds[i].key
        player.show(key)
        step(2)
        frames.length = sound.length = 0
        const ready = player.present(key, true)
        step(44)
        assert.equal(screen.dataset.edition, key)
        assert.equal(sound[0][0], key)
        if (i !== 0) assert.equal(sound[0][1], 0, key)
        assert.ok(frames.every(([k]) => k === key), key)
        step(66)
        assert.ok(await ready)
        const rest = restOf(i)
        if (set === drawn && key === 'hifi') {
          assert.ok(sound.at(-1)[1] > 3.11, 'All six strings must sound')
        } else {
          assert.ok(frames.filter(([,t]) => t === rest).length >= 11, key)
          assert.equal(frames.at(-1)[1], rest, key)
        }
        assert.ok(sound.every(([k,at], n) => k === key && (!n || at > sound[n-1][1])), key)
        const seen = frames.length
        step(3)
        assert.equal(frames.length, seen, 'Do not restart the reel during the handoff')
        player.show(null)
      }
    } finally { close() }
  }
})

test('A logo that stands there formed is silent until it leaves', () => {
  for (const set of [flat, drawn]) {
    const { player, sound, step, close } = theatre(set, false, true)
    try {
      step(1)
      assert.deepEqual(sound, [], 'The first frame comes before the clock has moved')
      player.hold(true)
      player.hold(false)
      step(1)
      assert.deepEqual(sound, [], 'Nor when the curtain of the finale lets it go')
      step(40)
      assert.deepEqual(sound, [], 'It lingers in silence')
      step(20)
      assert.ok(sound.length && sound[0][1] > restOf(0) * 3.75, 'Its leaving may be heard')
    } finally { close() }
  }
})

test('Centre clicks continue in place, repeat presses skip, disposal cancels, and reduced motion stays silent', async () => {
  const { player, screen, step, sound, close } = theatre(flat)
  try {
    step(104)
    const key = screen.dataset.edition
    const start = sound.at(-1)[1]
    const ready = player.present(key, false)
    assert.equal(await player.present('hifi', true), false)
    step(2)
    assert.equal(sound.at(-1)[0], key)
    assert.ok(sound.at(-1)[1] >= start)
    player.skip()
    step(1)
    assert.equal(await ready, true)
    player.show(null)
    const closed = player.present('splat', true)
    player.dispose()
    assert.equal(await closed, false)
  } finally { close() }
  const calm = theatre(drawn, true)
  try {
    assert.equal(await calm.player.present('hifi', true), true)
    assert.equal(calm.screen.dataset.edition, 'hifi')
    assert.deepEqual(calm.sound, [])
  } finally { calm.close() }
})
