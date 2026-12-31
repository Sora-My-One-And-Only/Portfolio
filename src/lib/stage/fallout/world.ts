import { DepthTexture, Fog, HalfFloatType, type Mesh, type Object3D, PCFShadowMap, PerspectiveCamera, PointLight, Scene, type Texture, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { FalloutWord } from '../../../content/world-words/fallout';
import { tuner } from '../../fallout/cover';
import { type Egg, HOLDS, onTouch, say, WIDE } from '../../fallout/link';
import type { Staged } from '../../scene/runner';
import { aim } from '../aim';
import { glow } from '../glow';
import { journey, rest } from '../journey';
import { clamp } from '../maths';
import { nook } from '../nook';
import { plays, type Turn } from '../plays';
import { practice } from '../practice';
import { skinUrl, tiling } from '../skins';
import { SKIES } from '../skies';
import { skyArt } from '../sky';
import { box, lay as pin, seenAt, type View } from '../views';
import { holesOf, onPlane, ripped, RIPS, sheetOf, type Spread, spreadOf, stairs } from './board';
import { signboard } from './camp';
import { dresses } from './dress';
import { hero, makings } from './hero';
import { kitOf } from './kit';
import { daylight, DUSK, heaven, mirrored, NOON } from './outside';
import { edgeOf, paper } from './paper';
import { type Beat, type Place, places } from './places';
import { INK, plate, press, printed } from './print';
import { puffs } from './puffs';
import { scraps } from './scraps';
import { tray } from './tray';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5, STRIPS = 7, /** 貼り替えにかかる時間・落ちるのにかかる時間（秒） */ ROLL = 0.95, FALL = 0.95, BOARD = -1.0, TRAY = 1.1;
/** 画面が乱れきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!tuner.falling()) last = still(); return last; }; }
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<FalloutWord>> = {
  car: { long: 5.6, lines: [['tuneup', 2.7, 5.2]], still: [1.9, 3.6], chapter: 0 }, dinner: { long: 5.8, lines: [['served', 0.8, 2.4], ['stale', 2.6, 4.7]], still: [2.0, 3.6], chapter: 1 }, plush: { long: 3.6, lines: [['still', 1.0, 3.3]], still: [2.0, 3.4], chapter: 2 },
  till: { long: 5.2, lines: [['caps', 0.8, 3.4]], still: [1.6, 3.6], chapter: 3 }, mail: { long: 5.8, lines: [['sorting', 1.5, 4.3]], still: [2.4, 3.8], chapter: 4 }, dog: { long: 5.8, lines: [['paper', 1.7, 4.6]], still: [2.6, 3.8], chapter: 5 },
};
const FINDS: FalloutWord[] = ['paper', 'slipper', 'carrot'];

/** 辐射4 の世界：1 枚の大きな広告板。章が替わるたびに、新しい広告が貼られ、破れて、その向こうに、同じ場所の二百年後が見える */
export const FALLOUT_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_100_000, 800_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
    const make = await dresses(small); await rest(); const kit = kitOf(printed(), make), dome = heaven(await skyArt(SKIES.noon.seen)), airs = [await mirrored(renderer, dome, NOON), await mirrored(renderer, dome, DUSK)], creases = await tiling(skinUrl('poster-board', 'nor'), false), wall = paper(creases), me = hero(await makings(rest, make, small)), smoke = puffs(64), bits = scraps(), ads = Array.from({ length: 4 }, () => ({ value: null as Texture | null })); smoke.sun.value.copy(NOON.sun[2]);
    const set = await places({ kit, make, me, small, rest, smoke, ads }), list = set.list, scene = new Scene(), art = new Scene(), eye = new PerspectiveCamera(), day = daylight(small ? 1024 : 2048, 7.5), lamps = [new PointLight('#ffffff', 0, 5, 2), new PointLight('#ffffff', 0, 5, 2)], fog = new Fog('#ffffff', 10, 200), everything = [...new Set(list.flatMap(one => one.now))], prints = [...new Set(list.flatMap(one => one.ad))]; scene.fog = fog; scene.add(dome.one, day.sun, day.sun.target, day.sky, ...lamps, ...everything); art.add(...prints);
    const X = small ? 1.25 : 1.5, plates = plate(), sheets = list.map(() => ({ to: wall.sheet(true), spread: null as Spread | null, key: '' })), blank = wall.sheet(), seen = [wall.sheet(), wall.sheet()], raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), finish = glow(), nooks = small ? null : nook({ reach: 0.35 }), wide = matchMedia(WIDE), acts = plays(PLAYS, onTouch, say, calm); [0, 1, 3, 4].forEach((from, i) => (ads[[0, 1, 2, 3][i]].value = sheets[from].to.texture));
    let [W, H, scale, words, on, next, clock, since, board, plain] = [4, 4, 1, '', -1, -1, 0, 9, null as Object3D | null, ''], dish: Object3D | null = null; const sway: [number, number] = [0, 0], mouse: [number, number] = [0, 0], opened = IDS.map(() => 0), torn = new Set<number>(), move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; addEventListener('pointermove', move, { passive: true });
    const slim = () => !wide.matches, u = () => H / 900, bar = () => document.querySelector<HTMLElement>('.fo-header')?.offsetHeight ?? 58, inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .fo-in`), rootOf = (i: number) => (slim() ? document.querySelector<HTMLElement>(`#${IDS[i]} [data-band]`) : inner(i)), scaleOf = (view: { w: number; h: number }) => (slim() ? clamp(Math.min(view.w / 760, view.h / 560), 0.5, 1.2) : u());
    const beatOf = (dt: number, time: number): Beat => ({ time, dt, calm, slim: slim(), at: acts.at, look: acts.look, gaze: [mouse[0], mouse[1]] });

    /** 兔を、その章の所へ連れていく */
    function call({ me: role }: Place, beat: Beat | null, time: number) { if (!role) { me.now.removeFromParent(); return; } const { on: home, at, turn, size = 1 } = role; if (me.now.parent !== home) home.add(me.now); me.now.position.set(...at); me.now.rotation.y = turn; me.now.scale.setScalar(size); me.pose(role.stance(beat), time); }
    const toss = (one: Object3D | null) => { one?.removeFromParent(); one?.traverse(part => (part as Mesh).geometry?.dispose()); return null; };
    /** 夕食の皿。画面のボタンの場所に合わせて組む */
    function serve({ w, h, pane }: Spread) { dish = toss(dish); const root = inner(1), plate_ = root?.querySelector<HTMLElement>('[data-tray]'); if (!root || !plate_ || slim() || w < 200) return; const home = root.getBoundingClientRect(), at = (one: Element) => { const r = one.getBoundingClientRect(); return onPlane(eye, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height }, w, h, TRAY); }; aim(eye, list[1].shot(false), pane, w, h, [0, 0], 260); dish = tray(kit, at(plate_), [...plate_.querySelectorAll('button')].map(at), TRAY); list[1].ad[0].add(dish); }
    /** 章 i の広告を刷る */
    function print(i: number, spread: Spread) {
      const place = list[i], one = sheets[i], { w, h, pane } = spread, k = scale, shot = place.shot(slim()); place.fit?.((w - pane.x - pane.w / 2) / aim(eye, shot, pane, w, h, [0, 0], 260)); if (i === 1) serve(spread); prints.forEach(part => (part.visible = place.ad.includes(part))); place.tick(beatOf(0, 0)); call(place, null, 0.6); const twin = place.me?.print ? me.ad() : null; if (twin) { twin.position.copy(me.now.position); twin.rotation.copy(me.now.rotation); twin.scale.copy(me.now.scale); place.me!.print!.add(twin); }
      press.far.value = place.far; const unit = aim(eye, shot, pane, w, h, [0, 0], 260); plates.setSize(Math.round(w * k * X), Math.round(h * k * X)); renderer.setRenderTarget(plates); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(art, eye); one.to.setSize(Math.round(w * k), Math.round(h * k)); wall.print(renderer, plates, one.to, sheetOf(spread, place.sky, place.rays, unit), i * 3, k, scaleOf(spread), STRIPS); twin?.removeFromParent(); renderer.setClearColor(0, 1);
    }
    /** 刷り直しが要れば、刷る。割り付けは、画面の部品から読む */
    function ready(i: number) { if (i === LAST) return true; const one = sheets[i], root = rootOf(i); if (one.key === words && one.spread) return true; if (!root || root.offsetWidth < 8) return false; const spread = spreadOf(root, slim(), slim() ? 7 : bar(), u()); if (!one.spread || one.spread.key !== spread.key) print(i, spread); one.spread = spread; one.key = words; return true; }
    /** お礼の言葉を書く板。画面の題名の場所に合わせて組む */
    function nail() { board = toss(board); const root = inner(LAST), title = root?.querySelector<HTMLElement>('[data-board]'); if (!root || !title || slim()) return; const spread = spreadOf(root, false, 0, 1), r = title.getBoundingClientRect(), home = root.getBoundingClientRect(); aim(eye, list[LAST].shot(false), spread.pane, spread.w, spread.h, [0, 0], 260); board = signboard(kit, onPlane(eye, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height }, spread.w, spread.h, BOARD), BOARD); list[LAST].now[list[LAST].now.length - 1].add(board); }
    /** 章 i の、ほんとうの景色を、view の場所に描く（まだ、仕上げの前） */
    function stage(i: number, beat: Beat, view: View, pane: { x: number; y: number; w: number; h: number }, part: boolean) {
      const place = list[i], { weather } = place; everything.forEach(one => (one.visible = place.now.includes(one))); place.tick(beat); call(place, beat, beat.time); dome.set(weather); day.set(weather, place.mid); fog.color.set(weather.haze); [fog.near, fog.far] = weather.fog; scene.environment = airs[weather === DUSK ? 1 : 0].texture; scene.environmentIntensity = weather === DUSK ? 0.5 : 0.58; lamps.forEach(one => (one.intensity = 0)); place.lamps?.(lamps, beat);
      const unit = aim(eye, place.shot(beat.slim), pane, view.w, view.h, part ? [0, 0] : [sway[0] * place.sway, sway[1] * place.sway * 0.6], 260), k = [view.x * scale, (H - view.y - view.h) * scale, view.w * scale, view.h * scale] as [number, number, number, number]; raw.viewport.set(...k); raw.scissor.set(...k); raw.scissorTest = part; renderer.setRenderTarget(raw); renderer.render(scene, eye); return unit;
    }
    const full = (): View => ({ x: 0, y: 0, w: W, h: H, on: true }), settle = (to: WebGLRenderTarget, i: number, deep: boolean) => { if (deep) nooks?.draw(renderer, raw.depthTexture!, eye); finish.draw(renderer, raw.texture, to, { amount: 0.08 + (i === LAST ? 0.03 : 0), exposure: list[i].weather.expo, nook: deep ? nooks?.texture : null, shaded: 0.9 }); };
    const lay = (i: number, part: 'on' | 'now', yes: boolean) => { const one = document.getElementById(IDS[i]); if (one && one.hasAttribute(`data-${part}`) !== yes) one.toggleAttribute(`data-${part}`, yes); }, plainly = () => { [0, 1, 2, 3, 4, 5].forEach(i => { const one = inner(i); if (one) { one.style.clipPath = ''; one.style.translate = ''; } }); };
    /** 組み立てだけを裏で済ませ、そのあと小さく 1 度描いて、絵を送っておく */
    const once = () => { const view: View = { x: 0, y: 0, w: 96, h: 60, on: true }, pane = { x: 0, y: 0, w: 96, h: 60 }, beat: Beat = { time: 0, dt: 0, calm, slim: false, at: () => 1.2, look: () => 0, gaze: [0, 0] }; [W, H] = [96, 60]; list.forEach((one, i) => { if (i < LAST) { print(i, { w: 96, h: 60, pane, fields: [], keeps: [], rim: [4, 2], key: '' }); wall.tear(holesOf(one.tears(false), pane, 20, 1), [], 1); } stage(i, beat, view, pane, false); settle(seen[0], i, true); wall.paste(renderer, { sheet: sheets[0].to.texture, next: sheets[1].to.texture, now: seen[0].texture, beyond: seen[1].texture, roll: 0.4, fall: i === LAST ? 10 : -1, bar: 6, size: [96, 60], unit: 0.1, strips: STRIPS }); }); bits.burst(48, 30, 20, 20, 4, 0.1); bits.sized(96, 60); bits.draw(renderer, 0.01, 0.1); };
    raw.setSize(96, 60); finish.size(96, 60); nooks?.size(96, 60); seen.forEach(one => one.setSize(96, 60)); renderer.setSize(96, 60, false); if (!gone()) await practice(renderer, once); if (!gone()) { once(); await rest(); } bits.clear(); sheets.forEach(one => { one.spread = null; one.key = ''; });
    return {
      sized(w, h, by) { [W, H, scale] = [w, h, by]; const [a, b] = [Math.round(w * by), Math.round(h * by)]; renderer.setSize(a, b, false); [raw, ...seen].forEach(one => one.setSize(a, b)); finish.size(a, b); nooks?.size(a, b); bits.sized(a, b); words = ''; plain = ''; },
      draw({ p, dt, time, main }) {
        const name = `${W}x${H}/${document.documentElement.lang}/${slim()}`; if (!main) { if (plain !== name) { plain = name; blank.setSize(Math.round(W * scale), Math.round(H * scale)); plates.setSize(8, 8); renderer.setRenderTarget(plates); renderer.setClearColor(0, 0); renderer.clear(); renderer.setClearColor(0, 1); wall.print(renderer, plates, blank, { fields: [], sky: [INK.cream, INK.cream], rim: [-40, -40] }, 5, scale, u(), STRIPS); wall.tear([], [], 1); wall.paste(renderer, { sheet: blank.texture, now: blank.texture, size: [blank.width, blank.height], unit: u() * scale, strips: STRIPS }); } acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); words = ''; [on, next] = [-1, -1]; pin('.world-fallout', [], W, H); return; }
        plain = ''; if (words !== name) { const first = !words; words = name; nail(); if (first) void document.fonts.ready.then(() => { if (!gone()) { sheets.forEach(one => (one.key = '')); nail(); } }); } const beat = beatOf(dt, time), quick = 1 - Math.exp(-dt * 3); PLAYS.dog.lines[0][0] = acts.at('dog') < 0 ? FINDS[set.find()] : PLAYS.dog.lines[0][0]; if (calm) sway[0] = sway[1] = 0; else { sway[0] += (mouse[0] - sway[0]) * quick; sway[1] += (-mouse[1] - sway[1]) * quick; }
        const held = HOLDS && !slim(), spots: Parameters<typeof pin>[1] = [], goal = clamp(Math.round(p), 0, LAST);
        if (held) {
          // ほかのページから戻ったときは、貼り直さずに、離れたときの破れた姿で待つ
          if (on < 0 || (tuner.coming() && goal !== on)) { if (!ready(goal)) return; [on, next, since] = [goal, -1, tuner.coming() ? 9 : 0]; torn.clear(); if (since) RIPS.forEach((_, n) => torn.add(n)); plainly(); }
          const u_ = u() * scale, top = bar(); if (next >= 0) { clock += dt * (goal === next ? 1 : 2.2) / (next === LAST ? FALL : ROLL); if (clock >= 1) { [on, next, clock, since] = [next, -1, 0, 0]; torn.clear(); plainly(); } } else if (goal !== on && Math.abs(p - on) > 0.52 && ready(goal)) { [next, clock] = [goal, 0]; } if (next < 0) { since += dt; const late = sheets.findIndex((one, i) => i < LAST && one.key !== words); if (since > 1.5 && late >= 0) ready(late); else if (on < LAST) ready(on); }
          IDS.forEach((_, i) => { lay(i, 'on', i === on || i === next); lay(i, 'now', i === (next < 0 ? on : next)); }); const size: [number, number] = [raw.width, raw.height], here = on < LAST ? sheets[on].spread : null, area = document.getElementById(IDS[on])?.getBoundingClientRect(), along = area ? clamp(-area.top / Math.max(1, area.height - H)) : 0, open = ripped(since) * (1 + 0.20 * along), view = full(); let unit = 1;
          acts.tick(dt, next < 0 ? on : -9, true, egg => seenAt(list[PLAYS[egg].chapter].mouth, eye, view));
          if (next < 0 && on < LAST && here) {
            if (since > 0.12) { unit = stage(on, beat, view, here.pane, false); settle(seen[0], on, true); const holes = holesOf(list[on].tears(false), here.pane, unit, open); wall.tear(holes, here.keeps, scale); RIPS.forEach(([at, long, much], n) => { if (since > at + long * 0.4 && !torn.has(n)) { torn.add(n); holes.forEach(({ x, y, rx, ry }) => bits.burst(x * scale, y * scale, rx * open * scale, ry * open * scale, Math.round(26 * much / holes.length), u_)); } }); } else wall.tear([], [], 1);
            wall.paste(renderer, { sheet: sheets[on].to.texture, now: seen[0].texture, size, unit: u_, strips: STRIPS }); if (since > 1.1) spots.push({ camera: eye, view, spots: { [list[on].egg]: { at: list[on].spot, r: list[on].r } } });
          } else {
            const fell = next === LAST ? clock * clock * (0.35 + 0.65 * clock) * H * 1.32 : 1e6, dusk = on === LAST || next === LAST, root = inner(LAST); if (dusk && root && (next === LAST || (on === LAST && next < 0))) { const spread = spreadOf(root, false, 0, 1); stage(LAST, beat, view, spread.pane, false); settle(seen[1], LAST, true); if (next < 0 && since > 0.3) spots.push({ camera: eye, view, spots: { dog: { at: list[LAST].spot, r: list[LAST].r } } }); }
            const from = on === LAST ? 4 : on, rolling = next >= 0 && next !== LAST; wall.paste(renderer, { sheet: sheets[from].to.texture, next: rolling ? sheets[next].to.texture : null, now: seen[0].texture, beyond: seen[1].texture, roll: rolling ? clock : 0, fall: dusk ? fell * scale : -1, bar: top * scale, size, unit: u_, strips: STRIPS });
            const [old, fresh] = [inner(on), next >= 0 ? inner(next) : null]; if (rolling && old && fresh) { const edges = Array.from({ length: STRIPS }, (_, k) => edgeOf(k, STRIPS, clock, H, u())); fresh.style.clipPath = stairs(edges, W, H, false); old.style.clipPath = stairs(edges, W, H, true); } else if (next === LAST && old && fresh) { old.style.translate = `0 ${fell.toFixed(1)}px`; old.style.clipPath = `inset(${top}px 0 0 0)`; fresh.style.clipPath = `inset(0 0 ${Math.max(0, H - top - fell).toFixed(1)}px 0)`; }
          }
          bits.draw(renderer, dt, u_);
        } else {
          if (on >= 0) { [on, next] = [-1, -1]; plainly(); } IDS.forEach((_, i) => { lay(i, 'on', true); lay(i, 'now', true); }); const views = IDS.flatMap((_, i) => { const root = rootOf(i), view = root ? box(root, H) : null; return view?.on ? [{ i, view }] : []; }), nearest = views.reduce<{ i: number; view: View } | null>((best, one) => (Math.abs(one.view.y + one.view.h / 2 - H / 2) < Math.abs((best?.view.y ?? 9e9) + (best?.view.h ?? 0) / 2 - H / 2) ? one : best), null), cameras = new Map<number, PerspectiveCamera>();
          raw.scissorTest = false; raw.viewport.set(0, 0, raw.width, raw.height); renderer.setRenderTarget(raw); everything.forEach(one => (one.visible = false)); renderer.render(scene, eye); const shown = views.filter(({ i }) => ready(i)).map(({ i, view }) => { const spread = i === LAST ? (slim() ? null : spreadOf(inner(i)!, false, 0, 1)) : sheets[i].spread!, pane = spread?.pane ?? { x: 0, y: 0, w: view.w, h: view.h }, unit = stage(i, beat, view, pane, true); cameras.set(i, eye.clone()); opened[i] = calm ? 9 : opened[i] + (opened[i] > 0 || (view.y < H * 0.62 && view.y + view.h > H * 0.30) ? dt : 0); return { i, view, spread, unit }; });
          acts.tick(dt, nearest?.i ?? -9, true, egg => { const i = PLAYS[egg].chapter; return seenAt(list[i].mouth, cameras.get(i) ?? eye, views.find(one => one.i === i)?.view ?? full()); }); settle(seen[0], nearest?.i ?? 0, false); renderer.setRenderTarget(null); renderer.setClearColor(INK.cream, 1); renderer.clear(); renderer.setClearColor(0, 1);
          for (const { i, view, spread, unit } of shown) { const [x, y, w, h] = [view.x * scale, (H - view.y - view.h) * scale, view.w * scale, view.h * scale], low = Math.max(0, y); renderer.setViewport(x, y, w, h); renderer.setScissor(Math.max(0, x), low, w, Math.max(0, Math.min(raw.height, y + h) - low)); renderer.setScissorTest(true); if (i < LAST && spread) wall.tear(holesOf(list[i].tears(slim()), spread.pane, unit, ripped(opened[i])), spread.keeps, scale); wall.paste(renderer, { sheet: sheets[i === LAST ? 0 : i].to.texture, now: seen[0].texture, size: [w, h], pane: [view.x * scale, view.y * scale, raw.width, raw.height], unit: scaleOf(view) * scale, strips: slim() ? 5 : STRIPS, ...(i === LAST ? { fall: 1e6, bar: -400 } : {}) }); if (opened[i] > 1) spots.push({ camera: cameras.get(i)!, view, spots: { [list[i].egg]: { at: list[i].spot, r: list[i].r } } }); }
          renderer.setScissorTest(false); renderer.setViewport(0, 0, raw.width, raw.height);
        }
        pin('.world-fallout', spots, W, H);
      },
      drop() { removeEventListener('pointermove', move); acts.stop(); plainly(); board = toss(board); dish = toss(dish); set.drop(); kit.drop(); me.drop(); smoke.drop(); bits.drop(); wall.drop(); dome.drop(); make.drop(); [...sheets.map(one => one.to), blank, ...seen, plates, ...airs].forEach(one => one.dispose()); finish.drop(); nooks?.drop(); raw.depthTexture?.dispose(); raw.dispose(); creases.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
