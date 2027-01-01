import { Color, DepthTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, PCFShadowMap, PerspectiveCamera, Scene, type Texture, Vector3, type Vector3Tuple, WebGLRenderer, WebGLRenderTarget } from 'three';
import { FRONT_WORKS, frontArticles } from '../../../content/front-page';
import type { MisideWord } from '../../../content/world-words/miside';
import { assetUrl } from '../../asset-url';
import { curtain } from '../../miside/cover';
import { type Egg, HOLDS, link, onTouch, say, WIDE } from '../../miside/link';
import type { Staged } from '../../scene/runner';
import { aim } from '../aim';
import { gallery } from '../gallery';
import { glow } from '../glow';
import { journey, rest } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { nook } from '../nook';
import { plays, type Turn } from '../plays';
import { prepared } from '../send';
import { studio } from '../studio';
import { box, lay as pin, seenAt, type View } from '../views';
import { desk, SCREEN } from './desk';
import { glass } from './glass';
import { makings } from './host';
import { EYE, layouts, MID, type Plan } from './layout';
import { looks } from './looks';
import { MOODS } from './moods';
import { DOOR } from './porch';
import type { Mind } from './poses';
import { type Frame, rooms } from './rooms';
import { drape, snapshots } from './snaps';
import { FAR, PANE, ROOM } from './tones';
import { walker } from './walk';

const ARTICLES = frontArticles('miside');

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = 5, NEAR = FAR / (FAR - ROOM.deep), HALF = ROOM.wide / 2;
/** 表紙の戸口：画面に収める高さ（m）と、戸までの遠さ。画角は、部屋と同じ */
const PORCH = { tall: 2.45, far: 2.45 / 3.3 * FAR, y: 1.15 } as const, DIM = new Color(0.30, 0.10, 0.12);
/** 縦に長い画面の、帯の中の構え：真ん中と、収める高さ・幅（m）。作品の章は、窓そのものを作品の絵にするので、窓の場所を画面の部品（world-miside-phone.css の .mi-pane）とそろえる */
const BANDS: Record<number, [Vector3Tuple, number, number]> = { 1: [[-0.98, 1.18, 0], 2.25, 2.9], 3: [[1.30, 0.45, 0], 1.8, 2.8], 4: [[-0.98, 1.16, 0], 2.15, 2.7] }, SHOP = { mid: -1.02, wide: 3.1, top: 66 } as const;
const framed = (i: number, { w, h }: View): [Vector3Tuple, number, number] => { if (i !== 2) return BANDS[i]; const u = w / SHOP.wide; return [[SHOP.mid, PANE.y + PANE.h / 2 - (h / 2 - SHOP.top) / u, 0], h / u, SHOP.wide]; };
/** カーテンが閉まりきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!curtain.falling()) last = still(); return last; }; }
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<MisideWord>> = {
  glass: { long: 5.4, lines: [['glass', 0.8, 4.4]], still: [2.0, 3.8], chapter: 0 }, closet: { long: 6.5, lines: [['closet', 2.5, 4.8]], still: [3.0, 3.6], chapter: 1 }, curtain: { long: 5.6, lines: [['curtain', 2.4, 4.9]], still: [2.0, 3.6], chapter: 2 },
  blank: { long: 6.4, lines: [['blank', 1.5, 5.4]], still: [2.6, 3.8], chapter: 3 }, selfie: { long: 5.6, lines: [['selfie', 2.2, 4.8]], still: [2.6, 3.8], chapter: 4 }, tap: { long: 5.4, lines: [['tap', 1.6, 4.8]], still: [2.4, 3.8], chapter: 5 },
};

/** 米塔の世界：同じ部屋が、横にどこまでも並んでいる。壁をすべり抜けるたびに、時間と、置いてあるものだけが、少しずつ変わる。最後に、部屋ごと、1 台の電話の中にあったと分かる */
export const MISIDE_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_100_000, 800_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.setClearColor('#2a1030', 1);
    const env = await studio(renderer, '#c9a9a4', [['#fff4ea', 7, [-9.4, 1.5, 0], [0.1, 5, 6]], ['#ffe6dc', 2.2, [0, 5.8, 0], [12, 0.1, 12]], ['#ffd9d2', 1.6, [6, 1, 9], [6, 5, 0.1]], ['#ffffff', 5, [-3, 3, 9], [2.6, 2.6, 0.1]]]), look = await looks(small, env.texture); await rest();
    const scene = new Scene(), eye = new PerspectiveCamera(), lens = new PerspectiveCamera(), atlas = { value: null as Texture | null }, works = gallery(FRONT_WORKS.map(one => one.image), 5), covers = gallery(ARTICLES.map(one => assetUrl(one.cover)), 3), set = rooms({ scene, looks: look, make: await makings(rest, look, small), small, atlas, works: works.get, covers: covers.get }); scene.environment = env.texture; await rest();
    const opts = { samples: small ? 2 : 4, type: HalfFloatType } as const, raw = new WebGLRenderTarget(4, 4, { ...opts, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), phone = new WebGLRenderTarget(4, 4, { ...opts, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter }), table = desk(look, { value: phone.texture }), haze = glass(), finish = glow(), measure = layouts(set, look), nooks = small ? null : nook({ reach: 0.34, power: 1.15 }), wide = matchMedia(WIDE), acts = plays(PLAYS, onTouch, say, calm), way = walker(LAST); scene.add(table.all);
    let seen: Element | null = null, [W, H, scale, words, shown, change, tale, turning] = [4, 4, 1, '', link.work, 9, link.tale, 9], sheet: Plan = measure.take(false, 4, 4, 1); const sway: [number, number] = [0, 0], mouse: [number, number] = [0, 0], over = [0, 0, 0, 0], at = new Vector3(), move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; addEventListener('pointermove', move, { passive: true });
    const slim = () => !wide.matches, inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .mi-in`), full = (): View => ({ x: 0, y: 0, w: W, h: H, on: true }), mindOf = (time: number): Mind => ({ time, calm, at: egg => acts.at(egg as Egg), look: egg => acts.look(egg as Egg), gaze: calm ? [0, 0] : [mouse[0], mouse[1]], topic: link.topic, call: link.call, swap: change }), frame = (i: number, more: Frame = {}): Frame => ({ shown, tale, pick: i === 2 ? link.work : link.tale, slim: slim(), ...more });
    /** これから描く所を決める。view は px */
    function onto(target: WebGLRenderTarget, x: number, y: number, w: number, h: number, cut: [number, number] | null = null, high = H) { target.viewport.set(x * scale, (high - y - h) * scale, w * scale, h * scale); const [a, b] = cut ?? [x, x + w]; target.scissor.set(Math.max(0, a) * scale, (high - y - h) * scale, Math.max(0, b - Math.max(0, a)) * scale, h * scale); target.scissorTest = true; renderer.setRenderTarget(target); }
    const film = (camera: PerspectiveCamera, light: { env: number }, fresh = true) => { scene.environmentIntensity = light.env; renderer.autoClear = fresh; if (!fresh) renderer.clearDepth(); renderer.render(scene, camera); renderer.autoClear = true; };
    const calmly = () => { table.all.visible = false; haze.own.much.value = 0; };
    /** 章 i の部屋を、横に dx（m）ずれた所から撮る。cut は、描く横の範囲（px） */
    function room(i: number, mind: Mind, view: View, dx: number, cut: [number, number] | null, more: Frame) { calmly(); const light = set.set(i, mind, frame(i, more)), { unit, mid } = sheet; aim(eye, { mid: [mid + dx, MID, 0], tall: view.h / unit, wide: view.w / unit, far: FAR, eye: EYE }, { x: 0, y: 0, w: view.w, h: view.h }, view.w, view.h, sway, 60); onto(raw, view.x, view.y, view.w, view.h, cut); film(eye, light); return light; }
    /** 戸口：k が進むと、戸をくぐる。返すのは、画面の部品の動かし方 */
    function door(i: number, k: number, mind: Mind, view: View, band: boolean) {
      const u0 = band ? Math.min(view.h / 2.9, view.w / 1.75) : view.h / PORCH.tall, grow = Math.exp(Math.log(5.4) * ramp(0, 1, k * 1.28) ** 1.25), u = u0 * grow, x = sheet.door, y = band ? (view.h / 2 - Math.max(66, view.h * 0.10)) / u0 : PORCH.y, e = ramp(0.02, 1, k), w = ramp(0, 0.62, k), cx = x - x / grow * (1 - w), cy = mix(y, 1.10, w), { unit, mid } = sheet, base = band ? view.h / 3.1 : unit, far = mix(FAR * 1.243, FAR, e), un = base * FAR / far, px = view.w / 2 + (x - cx) * u, goal = band ? [-0.62, 1.30] : [mid, MID], mx = mix(-0.72 - (view.w / 2 + x * u0 - view.w / 2) / (base / 1.243), goal[0], e), my = mix(1.30, goal[1], e);
      calmly(); let light = set.set(i, mind, frame(i, { enter: k })); aim(eye, { mid: [mx, my, 0], tall: view.h / un, wide: view.w / un, far, eye: EYE }, { x: 0, y: 0, w: view.w, h: view.h }, view.w, view.h, [sway[0] * 0.5, sway[1] * 0.5], 60); onto(raw, view.x, view.y, view.w, view.h); film(eye, light);
      const open = grow < 4.9, dim = 0.8 * (open ? 1 - ramp(2.4, 3.6, grow) : ramp(4.9, 5.35, grow)); if (open) { light = set.outside(mind, k); set.door.all.position.set(x, 0, 0); const t = acts.at('glass'); haze.own.heart.value = 0; haze.own.much.value = t < 0 ? 0 : ramp(0.30, 0.8, t) * (1 - ramp(3.9, 5.2, t)); haze.own.drawn.value = ramp(0.35, 0.5, t); haze.own.time.value = mind.time; aim(lens, { mid: [cx, cy, 0], tall: view.h / u, wide: view.w / u, far: PORCH.far / grow, eye: cy + 0.10 / grow }, { x: 0, y: 0, w: view.w, h: view.h }, view.w, view.h, [sway[0] * 0.7, sway[1] * 0.7], 40); lens.near = 0.03; lens.updateProjectionMatrix(); if (haze.one.parent !== set.door.all) set.door.all.add(haze.one); haze.one.position.set(-0.232, 1.03, 0.62); haze.one.scale.setScalar(0.40); film(lens, light, false); }
      return { open, dim, top: { x: -cx * u, y: (cy - PORCH.y) * u, by: grow }, room: { x: (mid - mx) * un, y: (my - MID) * un, by: un / unit }, hole: open ? [px - DOOR.w / 2 * u, view.h / 2 - (DOOR.h - cy) * u, px + DOOR.w / 2 * u, view.h / 2 + cy * u] : [-1e4, -1e4, 1e5, 1e5] };
    }
    /** 机：k が進むと、部屋が、電話の画面になって遠ざかる */
    function away(i: number, k: number, mind: Mind, view: View, band: boolean) {
      const { unit, mid } = sheet, [rw, rh] = band ? [view.w, view.w / 2] : view.w > view.h * 2 ? [view.w, view.w / 2] : [view.h * 2, view.h], /* 縦に長い窓では、遠ざかる間に、部屋の真ん中へ寄る（電話の画面の中で、彼女が小さくなりすぎないように） */ un = band ? rh / 3.0 : unit * mix(1, Math.max(1, rh / 3.33 / unit), ramp(0.22, 0.80, k)); calmly(); let light = set.set(i, mind, frame(i, { leave: k, slim: true })); aim(eye, { mid: [mid, MID, 0], tall: rh / un, wide: rw / un, far: FAR, eye: EYE }, { x: 0, y: 0, w: rw, h: rh }, rw, rh, [0, 0], 60);
      const [a, b] = [Math.round(rw * scale), Math.round(rh * scale)]; if (phone.width !== a || phone.height !== b) phone.setSize(a, b); phone.viewport.set(0, 0, a, b); phone.scissorTest = false; renderer.setRenderTarget(phone); film(eye, light);
      const e = ramp(0.03, 0.96, k), u0 = rh / SCREEN.h, { x, y, w } = band ? { x: view.w / 2, y: view.h * 0.59, w: Math.min(view.w * 0.90, view.h * 1.52) } : sheet.phone, u1 = w / (SCREEN.w + 0.24), u = u0 ** (1 - e) * u1 ** e, g = (1 / u - 1 / u0) / (1 / u1 - 1 / u0), [px, py] = [mix(view.w / 2, x, g), mix(view.h / 2, y, g)];
      set.nothing(MOODS.night); table.all.visible = true; table.phone.rotation.x = -0.085 * e; table.vase.position.x = 1.62 + 0.10 * ramp(1.55, 1.35, view.w / view.h); light = set.sun.set(look, MOODS.night, { b: MOODS.desk, k: e }); set.sun.phone.position.set(0, 0.02, 0.75); set.sun.phone.intensity = 1.15 * e; const t = acts.at('tap'); haze.own.heart.value = 1; haze.own.much.value = t < 0 ? 0 : ramp(0.30, 0.9, t) * (1 - ramp(4.2, 5.3, t)); haze.own.drawn.value = ramp(0.9, 2.3, t); if (haze.one.parent !== table.phone.children[0]) table.phone.children[0].add(haze.one); haze.one.position.set(0.04, 0.03, 0.004); haze.one.scale.setScalar(0.24);
      aim(lens, { mid: [0, 0, 0], tall: 1, wide: 1, far: 2.25 * view.h / u, eye: 0.42 * e }, { x: px - u / 2, y: py - u / 2, w: u, h: u }, view.w, view.h, [sway[0] * 0.16 * e, sway[1] * 0.16 * e], 30); lens.near = 0.05; lens.updateProjectionMatrix(); onto(raw, view.x, view.y, view.w, view.h); film(lens, light); return { x: px - view.w / 2, y: py - view.h / 2, by: u / u0 };
    }
    const settle = (camera: PerspectiveCamera | null, much = 0.8) => { if (camera && much > 0.01) nooks?.draw(renderer, raw.depthTexture!, camera); finish.draw(renderer, raw.texture, null, { amount: 0.07, nook: camera && much > 0.01 ? nooks?.texture : null, shaded: much, dusk: DIM }); };
    const flag = (i: number, name: string, yes: boolean) => { const one = document.getElementById(IDS[i]); if (one && one.hasAttribute(name) !== yes) one.toggleAttribute(name, yes); };
    /** 章 i の文章を、壁と一緒に動かす。hole は、見えている四角（画面の px） */
    function shift(i: number, { x = 0, y = 0, by = 1, hole = null, fade = 1 }: { x?: number; y?: number; by?: number; hole?: number[] | null; fade?: number }) { const one = inner(i); if (!one) return; const still_ = !x && !y && by === 1; one.style.transform = still_ ? '' : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${by.toFixed(5)})`; one.style.opacity = fade < 0.999 ? fade.toFixed(3) : ''; one.style.setProperty('--slide', x.toFixed(1)); const back = (n: number, half: number, d: number) => (n - half - d) / by + half; one.style.clipPath = hole ? `inset(${Math.max(0, back(hole[1], H / 2, y)).toFixed(1)}px ${Math.max(0, W - back(hole[2], W / 2, x)).toFixed(1)}px ${Math.max(0, H - back(hole[3], H / 2, y)).toFixed(1)}px ${Math.max(0, back(hole[0], W / 2, x)).toFixed(1)}px)` : ''; }
    const plainly = () => IDS.forEach((_, i) => { shift(i, {}); flag(i, 'data-on', false); flag(i, 'data-now', false); });
    /** 作品と記事の入れ替え：カーテンが閉まりきった所・日よけが巻き上がった所で、絵を替える */
    function swap(dt: number, near: number) {
      change = Math.min(9, change + dt); turning = Math.min(9, turning + dt); if (!works.get(link.work) && shown !== link.work && change > 0.36 && change < 0.44) change = 0.36; if (shown !== link.work) { if (calm || Math.abs(near - 2) > 0.5) { shown = link.work; change = 9; } else if (change > 0.98) change = 0; else if (change > 0.44) change = 0.34 * clamp(1 - (change - 0.44) / 0.54); else if (change > 0.36 && works.get(link.work)) shown = link.work; }
      if (tale !== link.tale) { if (calm || Math.abs(near - 3) > 0.5) { tale = link.tale; turning = 9; } else if (turning > 0.82) turning = 0; else if (turning > 0.34) turning = 0.28 * clamp(1 - (turning - 0.34) / 0.48); else if (turning > 0.28 && covers.get(link.tale)) tale = link.tale; else turning = Math.min(turning, 0.30); } const open = turning < 0.28 ? 1 - ramp(0, 0.28, turning) : ramp(0.32, 0.82, turning); set.roll.set(Math.max(0.001, open)); for (const one of document.querySelectorAll<HTMLElement>('.mi-tale')) { const on = Number(one.dataset.tale) === tale; if (one.hasAttribute('data-shown') !== on) one.toggleAttribute('data-shown', on); one.style.clipPath = open > 0.995 ? '' : `inset(0 -4% ${((1 - open) * 100).toFixed(1)}% -4%)`; }
      over.forEach((n, k) => { over[k] = mix(n, link.topic === k ? 1 : 0, calm ? 1 : 1 - Math.exp(-dt * 9)); });
    }
    const spotsOf = (i: number): Record<string, { at: Vector3; r: number }> => ({ 0: { glass: { at: at.set(sheet.door - 0.34, 0.90, 0.36).clone(), r: 0.17 } }, 1: { closet: { at: set.out([-2.02, 0.24, 0.62]), r: 0.19 } }, 2: { curtain: { at: set.out([0.405, 2.44, 0.20]), r: 0.13 } }, 3: { blank: { at: set.blank.position.clone(), r: 0.14 } }, 4: { selfie: { at: set.out([-0.98, 0.76, 0.66]), r: 0.17 } }, 5: { tap: { at: new Vector3(0.0, 0, 0.02), r: 0.27 } } })[i]!;
    const mouth = (i: number) => (i === 5 ? at.set(-0.05, 0.30, 0) : i === 0 ? (slim() ? at.set(0, -0.12, 0.3) : at.set(sheet.door - 0.42, 1.66, 0.2)) : i === 3 ? at.set(1.10, 0.80, 1.4) : (set.me.head.getWorldPosition(at), at.set(at.x - (i === 4 ? 0.30 : 0), at.y + 0.34, at.z)));
    /** 組み立てだけを裏で済ませ、そのあと小さく 1 度描いて、絵を送っておく */
    const once = () => { const mind: Mind = { ...mindOf(0), at: () => 1.9 }, view: View = { x: 0, y: 0, w: 96, h: 54, on: true }; [W, H] = [96, 54]; for (const i of [1, 2, 3, 4]) room(i, mind, view, 0, null, {}); settle(eye); door(1, 0.1, mind, view, false); door(1, 0.7, mind, view, false); away(4, 0.9, mind, view, false); settle(lens); };
    raw.setSize(96, 54); finish.size(96, 54); nooks?.size(96, 54); renderer.setSize(96, 54, false); sheet = measure.take(!slim(), 96, 54, 1); const tools = { renderer, scene, set, looks: look, finish }, book = { value: null as ReturnType<typeof snapshots> | null }, shoot = () => { calmly(); book.value?.drop(); book.value = snapshots(tools); atlas.value = book.value.texture; }; await rest(); if (!gone()) { const room = prepared(renderer, once); await rest(); await Promise.all([room, prepared(renderer, () => { shoot(); drape(tools); })]); } if (!gone()) { shoot(); await rest(); once(); await rest(); calmly(); curtain.cloth(drape(tools)); set.fresh(); await rest(); }
    return {
      sized(w, h, by) { [W, H, scale] = [w, h, by]; const [a, b] = [Math.round(w * by), Math.round(h * by)]; renderer.setSize(a, b, false); raw.setSize(a, b); finish.size(a, b); nooks?.size(a, b); words = ''; },
      draw({ p, dt, time, main }) {
        canvas.style.opacity = main ? '' : '0'; if (!main) { acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); way.reset(); words = ''; pin('.world-miside', [], W, H); return; }
        // 専用ページから戻ると、章の部品は作り直される。最後の章まで並んでから、測り直す
        const name = `${W}x${H}/${document.documentElement.lang}/${slim()}`, end = document.getElementById('ending'); if (end && (words !== name || end !== seen)) { const first = !words || end !== seen; words = name; seen = end; const take = () => { sheet = measure.take(!slim(), W, H, scale); if (slim()) document.querySelectorAll<HTMLElement>('.mi-photo').forEach((one, i) => { const url = book.value?.urls()[i]; if (url) one.style.setProperty('--snap', `url(${url})`); }); }; take(); if (first) void document.fonts.ready.then(() => { if (!gone() && words === name) take(); }); }
        const held = HOLDS && !slim(), quick = 1 - Math.exp(-dt * 3), spots: Parameters<typeof pin>[1] = [], view = full(); set.cord.tick(time, over);
        if (held) {
          const { a, b, f } = way.go(p, dt, curtain.coming()), moving = b >= 0, near = f < 0.5 || !moving ? a : b, { unit, mid } = sheet; [0, 1].forEach(k => { sway[k] += (moving || calm ? 0 - sway[k] : (k ? mouse[1] * -0.05 : mouse[0] * 0.10) - sway[k]) * quick; }); swap(dt, near); const mind = mindOf(time); IDS.forEach((_, i) => { flag(i, 'data-on', i === a || i === b); flag(i, 'data-now', i === near); });
          if (a === 0 || b === 0) { const j = a === 0 ? (moving ? b : 1) : a, k = !moving ? 0 : a === 0 ? f : 1 - f, one = door(j, k, mind, view, false); shift(0, { ...one.top, fade: 1 - ramp(0.45, 0.72, k) }); if (moving) shift(j, { ...one.room, hole: one.hole, fade: ramp(0.10, 0.40, k) }); settle(one.open ? lens : eye, one.dim); }
          else if (a === LAST || b === LAST) { const j = a === LAST ? (moving ? b : 4) : a, k = !moving ? 1 : b === LAST ? f : 1 - f; if (k < 0.03) { room(j, mind, view, 0, null, { leave: k }); settle(eye, 0.8 * (1 - ramp(0, 0.03, k))); if (moving) shift(j, {}); } else { const one = away(j, k, mind, view, false); if (moving) shift(j, { ...one, fade: 1 - ramp(0.04, 0.24, k) }); settle(lens, 0.8 * ramp(0.3, 0.7, k)); } shift(LAST, { x: (1 - ramp(0.45, 1, k)) * W * 0.10, fade: ramp(0.55, 0.95, k) }); }
          else if (!moving) { room(a, mind, view, 0, null, {}); shift(a, {}); settle(eye); }
          else {
            // となりの部屋へ、壁をすべり抜ける。壁の切り口の真ん中で、2 つの部屋を分ける
            const s = Math.sign(b - a), da = s * f * ROOM.pitch, db = -s * (1 - f) * ROOM.pitch, on = (x: number, d: number) => W / 2 + (x - mid - d) * NEAR * unit, edge = on(s * ROOM.pitch / 2, da), left = s > 0 ? a : b, right = s > 0 ? b : a, [dl, dr] = s > 0 ? [da, db] : [db, da];
            if (edge > 0) room(left, mind, view, dl, [0, Math.min(W, edge)], {}); if (edge < W) room(right, mind, view, dr, [Math.max(0, edge), W], {}); shift(left, { x: -dl * unit, hole: [-1e4, 0, on(HALF, dl), H] }); shift(right, { x: -dr * unit, hole: [on(-HALF, dr), 0, 1e5, H] }); settle(eye);
          }
          if (!moving) spots.push({ camera: a === 0 || a === LAST ? lens : eye, view, spots: spotsOf(a) }); acts.tick(dt, moving ? -9 : a, true, egg => seenAt(mouth(PLAYS[egg].chapter), a === 0 || a === LAST ? lens : eye, view));
        } else {
          way.reset(); sway[0] = sway[1] = 0; swap(dt, p); IDS.forEach((_, i) => { if (inner(i)?.style.transform) shift(i, {}); flag(i, 'data-on', true); flag(i, 'data-now', true); }); renderer.setRenderTarget(raw); raw.scissorTest = false; raw.viewport.set(0, 0, raw.width, raw.height); set.room.visible = set.plain.visible = set.door.all.visible = table.all.visible = false; renderer.render(scene, eye); const mind = mindOf(time), band = slim();
          IDS.forEach((id, i) => {
            const root = document.querySelector<HTMLElement>(band ? `#${id} [data-band]` : `#${id} .mi-stage`), one = root ? box(root, H) : null; if (!one?.on) return; let camera = eye;
            if (i === 0) { door(1, 0, mind, one, band); camera = lens; } else if (i === LAST) { away(4, 1, mind, one, band); camera = lens; } else if (band) { calmly(); const light = set.set(i, mind, frame(i)), [center, tall, across] = framed(i, one); aim(eye, { mid: center, tall, wide: across, far: FAR, eye: EYE }, { x: 0, y: 0, w: one.w, h: one.h }, one.w, one.h, [0, 0], 60); onto(raw, one.x, one.y, one.w, one.h); film(eye, light); } else room(i, mind, one, 0, null, {});
            const seen = camera.clone(); spots.push({ camera: seen, view: one, spots: spotsOf(i) }); if (Math.abs(p - i) < 0.55) acts.tick(dt, i, true, () => seenAt(mouth(i), seen, one));
          }); settle(null);
        }
        pin('.world-miside', spots, W, H);
      },
      drop() { removeEventListener('pointermove', move); acts.stop(); plainly(); measure.drop(); set.drop(); table.drop(); haze.drop(); look.drop(); works.drop(); covers.drop(); book.value?.drop(); env.dispose(); phone.dispose(); finish.drop(); nooks?.drop(); raw.depthTexture?.dispose(); raw.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
