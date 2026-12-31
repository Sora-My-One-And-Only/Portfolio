import { Camera, DepthTexture, HalfFloatType, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer, WebGLRenderTarget } from 'three';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import { PROJECTS_DATA } from '../../../content/works';
import type { MgsWord } from '../../../content/world-words/mgs';
import { assetUrl } from '../../asset-url';
import { lid, TALL } from '../../mgs/cover';
import { type Egg, HOLDS, link, onTouch, say, WIDE } from '../../mgs/link';
import type { Staged } from '../../scene/runner';
import { aim, type Pane } from '../aim';
import { gallery } from '../gallery';
import { glow } from '../glow';
import { journey, rest } from '../journey';
import { clamp } from '../maths';
import { nook } from '../nook';
import { plays, type Turn } from '../plays';
import { practice } from '../practice';
import { print } from '../print';
import { puffs } from '../puffs';
import { skinUrl, tiling } from '../skins';
import { studio } from '../studio';
import { box, lay as pin, seenAt, type View } from '../views';
import { heaven, lights, stars } from './air';
import { codes } from './dress';
import { inside, spanOf, step as stepOf } from './inside';
import { looks } from './looks';
import { type Beat, places } from './places';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5;
/** 箱をかぶりきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!lid.falling()) last = still(); return last; }; }
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<MgsWord>> = {
  box: { long: 5.4, lines: [['just', 1.1, 2.9], ['peek', 3.7, 5.2]], still: [1.9, 3.4], chapter: 0 }, decoy: { long: 6.4, lines: [['escape', 3.2, 5.5]], still: [1.8, 3.4], chapter: 1 }, lift: { long: 6.8, lines: [['cargo', 0.45, 1.55], ['returned', 4.8, 6.6]], still: [0.9, 3.4], chapter: 2 }, pup: { long: 5.7, lines: [['howl', 1.0, 2.7], ['good', 3.3, 5.3]], still: [1.8, 3.4], chapter: 3 },
  cigar: { long: 8.8, lines: [['time', 0.4, 2.3], ['dawn', 5.9, 8.2]], still: [0.6, 3.6], chapter: 4 }, goat: { long: 6.6, lines: [['eat', 1.1, 3.1], ['bleat', 3.6, 4.6]], still: [1.0, 3.6], chapter: 4 }, drop: { long: 6.8, lines: [['thud', 2.55, 3.4], ['inside', 4.3, 6.5]], still: [5.0, 3.8], chapter: 5 },
};

/** 合金装备5 の世界：だれにも見られない、1 つの段ボール箱の旅。章が替わるたびに、見る人も箱をかぶって、次の場所まで歩いていく */
export const MGS_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_100_000, 800_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
    const env = await studio(renderer, '#20262c', [['#ffd9a8', 4, [6, 4, 4], [5, 3, 0.1]], ['#7fa3c8', 2, [-7, 3, -2], [0.1, 5, 6]]]), make = await looks(small, env.texture); await rest();
    const smoke = puffs(80), works = gallery(PROJECTS_DATA.map(one => one.image), small ? 2 : 3), tales = gallery(GAME_ANALYSES.map(one => assetUrl(one.cover)), 3), stencil = await codes(), set = await places({ looks: make, small, rest, smoke, works, tales, codes: stencil }), { list } = set, moonFace = await tiling(skinUrl('moon-face', 'mask'), false);
    const scene = new Scene(), eye = new PerspectiveCamera(), sky = heaven(moonFace), dots = stars(small ? 900 : 1700), sun = lights(scene, small), hood = inside(make.sets.paper), front = new Scene(), flat = new Camera(), everything = [...new Set(list.flatMap(one => one.now))]; scene.environment = env.texture; scene.add(sky.one, dots.one, set.shine, ...everything); front.add(hood.one);
    const raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), finish = glow(), nooks = small ? null : nook({ reach: 0.32, power: 1.1 }), wide = matchMedia(WIDE), acts = plays(PLAYS, onTouch, say, calm);
    let [W, H, scale, words, on, next, clock, way, seen, entered] = [4, 4, 1, '', -1, -1, 0, 1, null as Element | null, false]; const sway: [number, number] = [0, 0], mouse: [number, number] = [0, 0], move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; addEventListener('pointermove', move, { passive: true });
    const slim = () => !wide.matches, inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .mg-in`), beatOf = (dt: number, time: number): Beat => ({ time, dt, calm, slim: slim(), at: acts.at, look: acts.look, gaze: [mouse[0], mouse[1]] });

    /** 章 i の場面を、view に描く（まだ、仕上げの前）。off は、箱をかぶって動いている間の、カメラのずれ */
    function stage(i: number, beat: Beat, view: View, part: boolean, off: { x: number; y: number } = { x: 0, y: 0 }) {
      const place = list[i]; everything.forEach(one => (one.visible = place.now.includes(one))); const mood = place.tick(beat); sky.set(mood, beat.time); sun.set(mood, ...place.sun); scene.environmentIntensity = mood.env; dots.one.visible = mood.stars > 0.01; dots.own.much.value = mood.stars; dots.own.spin.value = beat.time * 0.0016 + (place.spin ?? 0); dots.own.trail.value = place.trail ?? 0; dots.own.time.value = beat.time; dots.own.size.value.set(view.w * scale, view.h * scale); dots.own.unit.value = Math.max(0.8, view.h * scale / 1050); set.shine.visible = false;
      const shot = place.shot(beat.slim), [px, py] = place.pan, held = place.hold ? document.querySelector<HTMLElement>(`#${IDS[i]} [data-hold]`)?.getBoundingClientRect() : null, move_: [number, number] = part || calm ? [0, 0] : [sway[0] * place.sway, sway[1] * place.sway * 0.6]; let pane: Pane = { x: 0, y: 0, w: view.w, h: view.h }, look = shot;
      // 絵のある章は、画面の部品の大きさに、絵をぴったり合わせる
      if (place.hold && held && held.width > 8) { const { at, wide: span } = place.hold, root = part ? { left: view.x, top: view.y } : (inner(i)?.getBoundingClientRect() ?? { left: 0, top: 0 }), unit = held.width / span; pane = { x: held.left - root.left + held.width / 2 + (shot.mid[0] - at[0]) * unit - view.w / 2, y: held.top - root.top + held.height / 2 - (shot.mid[1] - at[1]) * unit - view.h / 2, w: view.w, h: view.h }; look = { ...shot, tall: view.h / unit, wide: view.w / unit }; }
      aim(eye, { ...look, mid: [look.mid[0] + px, look.mid[1] + py, look.mid[2]], eye: look.eye + py }, pane, view.w, view.h, move_, place.reach); if (off.x || off.y) { eye.position.x += off.x; eye.position.y += off.y; eye.updateMatrixWorld(true); }
      place.late?.(eye, view.w / view.h); const k = [view.x * scale, (H - view.y - view.h) * scale, view.w * scale, view.h * scale] as [number, number, number, number]; raw.viewport.set(...k); raw.scissor.set(...k); raw.scissorTest = part; renderer.setRenderTarget(raw); renderer.render(scene, eye); return mood;
    }
    const settle = (expo: number, deep: boolean) => { if (deep) nooks?.draw(renderer, raw.depthTexture!, eye); finish.draw(renderer, raw.texture, null, { amount: 0.09, exposure: expo, nook: deep ? nooks?.texture : null, shaded: 0.8 }); }, cap = () => { renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(front, flat); renderer.autoClear = true; };
    const lay = (i: number, part: 'on' | 'now' | 'day', yes: boolean) => { const one = document.getElementById(IDS[i]); if (one && one.hasAttribute(`data-${part}`) !== yes) one.toggleAttribute(`data-${part}`, yes); }, plainly = () => IDS.forEach((_, i) => { const one = inner(i); if (one) one.style.clipPath = one.style.visibility = ''; }), full = (): View => ({ x: 0, y: 0, w: W, h: H, on: true });
    const arrive = (i: number) => { list[i].enter?.(); }, spotsOf = (i: number, camera: PerspectiveCamera, view: View) => ({ camera, view, spots: list[i].spots });
    /** 組み立てだけを裏で済ませ、そのあと小さく 1 度描いて、絵を送っておく */
    const once = () => { [W, H] = [96, 60]; const beat: Beat = { time: 1, dt: 0, calm: false, slim: false, at: () => -1, look: () => 0, gaze: [0, 0] }, busy: Beat = { ...beat, at: egg => (({ decoy: 1.6, lift: 0.8, goat: 3.6, drop: 2.0 }) as Partial<Record<Egg, number>>)[egg] ?? -1 }; list.forEach((_, i) => { for (const one of [beat, busy]) stage(i, one, full(), false); settle(1, true); }); set.shine.visible = true; renderer.setRenderTarget(raw); renderer.render(scene, eye); cap(); };
    raw.setSize(96, 60); finish.size(96, 60); nooks?.size(96, 60); renderer.setSize(96, 60, false); if (!gone()) await practice(renderer, once); if (!gone()) { once(); await rest(); } list.forEach(one => one.enter?.()); if (!gone()) { hood.whole(innerWidth / innerHeight, TALL); lid.dress(print(renderer, front, flat, Math.round(Math.min(1430, innerWidth)), Math.round(Math.min(1430, innerWidth) * innerHeight / innerWidth * TALL))); }
    return {
      sized(w, h, by) { [W, H, scale] = [w, h, by]; const [a, b] = [Math.round(w * by), Math.round(h * by)]; renderer.setSize(a, b, false); raw.setSize(a, b); finish.size(a, b); nooks?.size(a, b); words = ''; },
      draw({ p, dt, time, main }) {
        if (!main) { if (words !== '-') { words = '-'; renderer.setRenderTarget(null); renderer.setClearColor(0x0a0d10, 1); renderer.clear(); } acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); [on, next] = [-1, -1]; pin('.world-mgs', [], W, H); return; }
        const name = `${W}x${H}/${slim()}`, end = document.getElementById('ending'); if (words !== name || end !== seen) { words = name; seen = end; plainly(); } const beat = beatOf(dt, time), quick = 1 - Math.exp(-dt * 3); if (calm) sway[0] = sway[1] = 0; else { sway[0] += (mouse[0] - sway[0]) * quick; sway[1] += (-mouse[1] - sway[1]) * quick; }
        works.get(link.work); tales.get(link.tale); const goal = clamp(Math.round(p), 0, LAST), spots: Parameters<typeof pin>[1] = [];
        if (HOLDS && !slim()) {
          // はじめは、かぶっていた箱を持ち上げるところから。ほかのページから戻ったときは、そのまま待つ
          if (on < 0 || (lid.coming() && goal !== on)) { const first = on < 0 && !lid.coming() && !document.querySelector('.world-passage'); /* 入口から来た人は、もう、道のり（lib/passage/mgs）の箱を持ち上げている */ on = goal; next = -1; arrive(on); if (first) { next = goal; clock = spanOf(false) - 0.42; way = 1; } plainly(); }
          const last = (next === LAST && on !== LAST), span = spanOf(last); if (next >= 0) { clock += dt * (goal === next ? 1 : 1.9); if (clock >= span) { if (on !== next) on = next; next = -1; clock = 0; plainly(); } } else if (goal !== on && Math.abs(p - on) > 0.52) { next = goal; clock = 0; way = goal > on ? 1 : -1; }
          IDS.forEach((_, i) => { lay(i, 'on', i === on || i === next); lay(i, 'now', i === (next < 0 ? on : next)); }); const view = full(); lay(LAST, 'day', next < 0 ? on === LAST : next === LAST && clock > span - 0.34);
          if (next < 0) { acts.tick(dt, on, true, egg => seenAt(list[on].mouth(egg), eye, view)); const mood = stage(on, beat, view, false); settle(mood.expo, true); spots.push(spotsOf(on, eye, view)); }
          else {
            acts.tick(dt, -9, true, () => ({ x: 0, y: 0 })); const s = stepOf(clock, last, way), i = s.over ? next : on, aspect = W / H; if (s.over && !entered) { entered = true; if (on !== next) arrive(next); } if (!s.over) entered = false; const mood = stage(i, beat, view, false, s); settle(mood.expo, true);
            hood.set(aspect, s.low, s.sway, s.shut); cap(); const [old, fresh] = [inner(on), inner(next)], edge = hood.line(aspect) * H, lean = Math.tan(s.sway[2]) * W / 2, cut = `polygon(0 ${(edge + lean).toFixed(1)}px, 100% ${(edge - lean).toFixed(1)}px, 100% 100%, 0 100%)`; if (old && old !== fresh) { old.style.clipPath = cut; old.style.visibility = s.old ? '' : 'hidden'; } if (fresh) { fresh.style.clipPath = cut; fresh.style.visibility = s.fresh ? '' : 'hidden'; }
          }
        } else {
          if (on >= 0) { [on, next] = [-1, -1]; plainly(); } lay(LAST, 'day', true); IDS.forEach((_, i) => { lay(i, 'on', true); lay(i, 'now', true); }); const views = IDS.flatMap((_, i) => { const root = slim() ? document.querySelector<HTMLElement>(`#${IDS[i]} [data-band]`) : inner(i), view = root ? box(root, H) : null; return view?.on ? [{ i, view }] : []; }), middle = ({ view }: { view: View }) => Math.abs(view.y + view.h / 2 - H / 2), nearest = views.reduce<{ i: number; view: View } | null>((best, one) => (!best || middle(one) < middle(best) ? one : best), null), eyes = new Map<number, PerspectiveCamera>();
          raw.scissorTest = false; raw.viewport.set(0, 0, raw.width, raw.height); renderer.setRenderTarget(raw); everything.forEach(one => (one.visible = false)); sky.one.visible = dots.one.visible = set.shine.visible = false; renderer.render(scene, eye); sky.one.visible = true; let expo = 1; for (const { i, view } of views) { const mood = stage(i, beat, view, true); eyes.set(i, eye.clone()); if (i === nearest?.i) expo = mood.expo; spots.push(spotsOf(i, eyes.get(i)!, view)); }
          raw.scissorTest = false; raw.viewport.set(0, 0, raw.width, raw.height); settle(expo, false); acts.tick(dt, nearest?.i ?? -9, true, egg => { const i = PLAYS[egg].chapter; return seenAt(list[i].mouth(egg), eyes.get(i) ?? eye, views.find(one => one.i === i)?.view ?? full()); });
        }
        pin('.world-mgs', spots, W, H);
      },
      drop() { removeEventListener('pointermove', move); acts.stop(); plainly(); set.drop(); works.drop(); tales.drop(); smoke.drop(); sky.drop(); dots.drop(); hood.drop(); stencil.art.dispose(); moonFace.dispose(); env.dispose(); make.drop(); finish.drop(); nooks?.drop(); raw.depthTexture?.dispose(); raw.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
