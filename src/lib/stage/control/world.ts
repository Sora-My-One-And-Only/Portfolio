import { DepthTexture, HalfFloatType, HemisphereLight, PCFShadowMap, PerspectiveCamera, PointLight, Scene, SpotLight, WebGLRenderer, WebGLRenderTarget } from 'three';
import { GAME_ANALYSES } from '../../../content/game-analysis';
import { PROJECTS_DATA } from '../../../content/works';
import type { ControlWord } from '../../../content/world-words/control';
import { assetUrl } from '../../asset-url';
import { shutter } from '../../control/cover';
import { type Egg, HOLDS, link, onTouch, say, WIDE } from '../../control/link';
import type { Staged } from '../../scene/runner';
import { aim, type Pane } from '../aim';
import { gallery } from '../gallery';
import { glow } from '../glow';
import { journey, rest } from '../journey';
import { practice } from '../practice';
import { clamp } from '../maths';
import { nook } from '../nook';
import { plays, type Turn } from '../plays';
import { studio } from '../studio';
import { box, lay as pin, seenAt, type View } from '../views';
import { depthLook, dropStone, shared, stones } from './concrete';
import { director, makings } from './director';
import { dust } from './dust';
import { field } from './field';
import { FORMS, lay } from './forms';
import { mooded } from './moods';
import { duck, looks } from './props';
import { type Restless, restless } from './restless';
import type { Beat, Room, Stock } from './room';
import { blank, dark, hotline } from './rooms-back';
import { lobby, niche, watch } from './rooms-front';
import { boxOf, sign } from './signs';
import type { Rect } from './tiles';
import { type Wall, wall } from './wall';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], PLAIN = 6, FAR = 17, [WIDTH, HEIGHT] = [17.857, 10.382];
/** 石の戸が閉まるまでは、前の部屋のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!shutter.falling()) last = still(); return last; }; }
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<ControlWord>> = {
  loose: { long: 6.3, lines: [['borrow', 1.1, 2.7], ['give', 3.5, 5.5]], still: [2.0, 3.4], chapter: 0 }, fridge: { long: 6.8, lines: [['relief', 0.5, 2.3], ['blink', 3.1, 5.0]], still: [4.0, 3.4], chapter: 1 }, duck: { long: 5.3, lines: [['quack', 2.75, 4.6]], still: [3.6, 3.4], chapter: 2 },
  slide: { long: 6.0, lines: [['inside', 1.9, 3.9]], still: [3.4, 3.4], chapter: 3 }, hotline: { long: 6.4, lines: [['await', 1.9, 5.0]], still: [3.4, 4.2], chapter: 4 }, board: { long: 5.8, lines: [['leave', 1.5, 4.5]], still: [2.6, 4.2], chapter: 5 },
};
/** 金物・靴・ほうろうに映りこむ、石の部屋：天井の細長い灯りと、奥の赤い光 */
const mirror = (renderer: WebGLRenderer) => studio(renderer, '#191a1c', [['#fff6e6', 10, [-2, 5.7, 1], [7, 0.1, 0.9]], ['#fff6e6', 7, [3, 5.7, -3], [5, 0.1, 0.7]], ['#dfe6f2', 3.6, [-6, 2.2, 9], [2.4, 5, 0.1]], ['#ffffff', 5, [3.4, 1.8, 9.2], [0.5, 6, 0.1]], ['#ff1a20', 0.9, [9.4, 0.4, -2], [0.1, 4, 4]], ['#3a3b3e', 1, [0, -5.9, 0], [18, 0.1, 18]]]);
/** CONTROL の世界：1 枚の、ひとりでに動く石の壁。章が変わるたびに、何百もの石が出入りして、次の部屋になる */
export const CONTROL_WORLD: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_100_000, 800_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
    const stone = await stones(), map = field(), common = shared(stone, map.map), depth = depthLook(), scene = new Scene(), eye = new PerspectiveCamera(), rays = small ? 6 : 8, wideScreen = matchMedia(WIDE), raw = new WebGLRenderTarget(4, 4, { samples: small ? 2 : 4, type: HalfFloatType, ...(small ? {} : { depthTexture: new DepthTexture(4, 4) }) }), finish = glow(), nooks = small ? null : nook({ reach: 0.55 }), smoke = dust(); scene.add(smoke.one);
    const key = new SpotLight('#ffffff', 1, 60, 0.62, 0.85, 2), dome = new HemisphereLight('#ffffff', '#000000', 1), lamp = new PointLight('#ffffff', 0, 14, 2); key.castShadow = true; key.shadow.mapSize.setScalar(small ? 1024 : 2048); key.shadow.camera.near = 6; key.shadow.camera.far = 46; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 3; scene.add(key, key.target, dome, lamp);
    const env = await mirror(renderer), make = await makings(rest, small, env.texture), kinds = looks(make.edge, make.wear, env.texture), works = gallery(PROJECTS_DATA.map(one => one.image), 5), covers = gallery(GAME_ANALYSES.map(one => assetUrl(one.cover)), 4), stock: Stock = { looks: kinds, edge: make.edge, me: [director(make), director(make)], pictures: works.get, covers: covers.get }; await rest();
    const rooms: Room[] = [lobby(stock), watch(stock), niche({ ...stock, duck: await duck(kinds, rest) }), dark(stock), hotline(stock), blank(stock)]; rooms.forEach(one => scene.add(one.group));
    let walls: Wall[] = [], whims: Restless[] = [], [W, H, scale, at, seen, jolt, was] = [4, 4, 1, 0, '', 0, true]; const sway: [number, number] = [0, 0], mouse: [number, number] = [-9, 0], mood = mooded({ key, dome, lamp, common, edge: make.edge, renderer }), acts = plays(PLAYS, onTouch, say, calm), pulls = [0, 0, 0, 0], move = (event: PointerEvent) => { if (event.pointerType === 'mouse') { mouse[0] = event.clientX / innerWidth * 2 - 1; mouse[1] = event.clientY / innerHeight * 2 - 1; } }; addEventListener('pointermove', move, { passive: true });
    const slim = () => !wideScreen.matches, metre = () => Math.max(8, Math.min(H / HEIGHT, W / WIDTH)), inner = (i: number) => document.querySelector<HTMLElement>(`#${IDS[i]} .ct-in`);
    /** 画面の部品（data-slab）の場所を、壁の上の場所（m）に直す */
    function places(i: number) { const root = inner(i), out: Record<string, Rect> = {}; if (!root || slim()) return out; const m = metre(), high = root.offsetHeight; for (const one of root.querySelectorAll<HTMLElement>('[data-slab]')) { const r = boxOf(one, root); if (r.width > 4) out[one.dataset.slab!] = { x0: (r.left - W / 2) / m, x1: (r.right - W / 2) / m, y0: (high / 2 - r.bottom) / m, y1: (high / 2 - r.top) / m }; } return out; }
    const wipeSign = (one: Wall) => { (one.own.signs.value as { dispose(): void } | null)?.dispose(); one.own.signs.value = null; one.own.signOn.value = 0; };
    function build() { const [ups, thin] = [walls.map(one => one.up), slim()]; walls.forEach(one => { scene.remove(one.mesh); wipeSign(one); one.drop(); }); walls = FORMS.map((form, i) => { const own = places(i), one = wall(lay(form, i + 3, own, thin), common, depth, rays); scene.add(one.mesh); rooms[i]?.place?.({ ...form.rects, ...(thin ? form.slim.rects : own) }, thin); one.show(ups[i] ?? i === 0); one.tick(0, true); return one; }); whims = walls.map((one, i) => restless(one, i + 1)); letters(); }
    /** 題名を、その場所の石に塗る。書体が届いてから、もう一度塗り直す */
    function letters() { walls.forEach((one, i) => { const root = inner(i), title = root?.querySelector<HTMLElement>('.ct-title'), made = title && !slim() ? sign(title, root!, W, root!.offsetHeight, metre()) : null; wipeSign(one); if (made) { one.own.signs.value = made.map; one.own.signOn.value = 1; one.own.signAt.value.set(made.at.x0, made.at.y0, made.at.x1, made.at.y1); } }); }
    const fonts = () => { const titles = [...document.querySelectorAll<HTMLElement>('.ct-title')]; void Promise.all(titles.map(one => { const { fontWeight, fontFamily } = getComputedStyle(one); return document.fonts.load(`${fontWeight} 40px ${fontFamily}`, one.textContent ?? ''); })).then(() => { if (!gone() && walls.length && titles[0]?.isConnected) build(); }).catch(() => {}); };
    const thud = (x: number, y: number, z: number, many = 2) => { if (calm) return; smoke.burst(x, y, z, many); jolt = Math.min(1, jolt + many * 0.12); };
    /** 出てきた石の面に載っている部品（data-rides）を、石と一緒に動かす。手前へ出た分だけ、大きく、外へずれる */
    function rides(i: number, m: number) { const root = inner(i); if (!root || slim()) return; const [cx, cy] = [eye.position.x, eye.position.y]; for (const one of root.querySelectorAll<HTMLElement>('[data-rides]')) { const name = one.dataset.rides!, spot = walls[i].slabs[walls[i].names.get(name)?.[0] ?? -1]; if (!spot) continue; const k = FAR / (FAR - Math.max(-2, walls[i].height(name))), [x, y] = [(spot.x0 + spot.x1) / 2 - cx, (spot.y0 + spot.y1) / 2 - cy]; one.style.setProperty('--ds', k.toFixed(4)); one.style.setProperty('--dx', `${(x * (k - 1) * m).toFixed(1)}px`); one.style.setProperty('--dy', `${(-y * (k - 1) * m).toFixed(1)}px`); } }
    /** 引き出し：指されたものだけ、手前へ滑り出て、すき間から赤い光がもれる */
    function drawers(dt: number) { const one = walls[1]; pulls.forEach((k, i) => { const goal = link.topic === i ? 1 : 0, next = calm ? goal : goal > k ? Math.min(1, k + dt * 5.2) : Math.max(0, k - dt * 3.4); pulls[i] = next; for (const at2 of one.names.get(`drawer${i}`) ?? []) one.push[at2] = 0.62 * (goal ? next * next : 1 - (1 - next) ** 2); }); const hot = pulls.indexOf(Math.max(...pulls)), k = pulls[hot], s = one.slabs[one.names.get(`drawer${hot}`)?.[0] ?? 0]; for (const i of one.names.get('rack') ?? []) { const r = one.slabs[i]; one.swap[i] = k * (r.x1 > s.x0 - 0.3 && r.x0 < s.x1 + 0.3 ? 0.9 : 0.02); } common.glowAt.value[1].set(s.x0 - 0.2, s.y0 - 0.18, s.x1 + 0.2, s.y1 + 0.18); common.glowIs.value[1].set(-0.95, 3.6, 0.9 * k * one.risen); }
    /** 壁 i と、その部屋を、1 コマ進める */
    function step(i: number, dt: number, time: number, fast: boolean, loose: boolean) {
      const one = walls[i], hits = one.tick(dt, fast); if (one.mesh.visible && one.up && !fast) { let n = 0; for (const k of hits) { const s = one.slabs[k]; if (s.z > -0.5 && s.x1 - s.x0 > 0.4 && ++n < 4 && k % 3 === 0) thud((s.x0 + s.x1) / 2, s.y0, s.z, 1); } }
      if (loose && one.up && !calm) for (const k of whims[i].tick(dt, mouse[0] < -2 || i === 5 ? null : [mouse[0] * W / 2 / metre(), -mouse[1] * H / 2 / metre()])) { const s = one.slabs[k]; smoke.burst((s.x0 + s.x1) / 2, s.y0, s.z + one.push[k], 1); }
      const room = rooms[i]; if (!room) return; if (!one.mesh.visible) { room.group.visible = false; room.hide?.(); return; } const beat: Beat = { time, dt, calm, slim: slim(), wall: one, at: acts.at, look: acts.look, thud }; if (i === 1) drawers(dt); room.tick(beat); room.group.visible &&= one.mesh.visible; if (i === 5) one.tick(0, false);
    }
    function look(i: number) { const g = FORMS[0].mood.glow!; common.glowAt.value[0].set(...g.at); common.glowIs.value[0].set(g.z, g.reach, i === 0 || walls[0].mesh.visible ? g.power * walls[0].risen ** 3 : 0); }
    const chart = () => { map.clear(); walls.forEach((one, i) => { if (one.mesh.visible && i !== 5) one.chart(map); }); map.done(); };
    build(); mood.set(FORMS[0].mood, 1); aim(eye, { mid: [0, 0, 0], tall: HEIGHT, wide: WIDTH, far: FAR, eye: 0 }, { x: 0, y: 0, w: 96, h: 60 }, 96, 60, [0, 0], 90); rooms.forEach((room, i) => { walls[i].show(true); step(i, 0.016, 0, true, false); room.group.visible = true; }); chart(); raw.setSize(96, 60); finish.size(96, 60);
    // はじめに、組み立てだけを裏で済ませ、そのあと小さく 1 度描いて、絵を送っておく
    const once = () => { renderer.setRenderTarget(raw); renderer.render(scene, eye); finish.draw(renderer, raw.texture, null); }; if (!gone()) await practice(renderer, once); if (!gone()) { once(); await rest(); }
    walls.forEach((one, i) => { one.show(i === 0); one.tick(0, true); }); PROJECTS_DATA.forEach((_, i) => setTimeout(() => { if (!gone()) works.get(i); }, 900 + i * 500));
    return {
      sized(wide, high, by) { [W, H, scale] = [wide, high, by]; const [w, h] = [Math.round(wide * by), Math.round(high * by)]; renderer.setSize(w, h, false); raw.setSize(w, h); finish.size(w, h); nooks?.size(w, h); smoke.unit.value = metre() * by; seen = ''; },
      draw({ p, dt, time, main }) {
        const words = `${W}x${H}/${document.documentElement.lang}/${main}`; if (words !== seen) { seen = words; if (main) { build(); fonts(); } } const quick = 1 - Math.exp(-dt * 3), first = main !== was; was = main; sway[0] += ((mouse[0] < -2 ? 0 : mouse[0]) * 0.42 - sway[0]) * quick; sway[1] += (-mouse[1] * 0.22 - sway[1]) * quick; if (calm) sway[0] = sway[1] = 0; jolt *= Math.exp(-dt * 11);
        const held = main && HOLDS && !slim(), full: View = { x: 0, y: 0, w: W, h: H, on: true }, m = metre(); at = main ? (first || Math.abs(p - at) > 0.52 ? clamp(Math.round(p), 0, 5) : at) : at;
        IDS.forEach((id, i) => { const one = document.getElementById(id), now = !held || i === at; if (one && one.hasAttribute('data-now') !== now) one.toggleAttribute('data-now', now); });
        const views = held || !main ? null : IDS.map((id, i) => { const one = document.querySelector(slim() ? `#${id} [data-band]` : `#${id} .ct-stage`); return { i, view: one ? box(one, H) : { ...full, on: false } }; }).filter(one => one.view.on && one.view.w > 1), nearest = views?.reduce<{ i: number; view: View } | null>((best, one) => (Math.abs(one.view.y + one.view.h / 2 - H / 2) < Math.abs((best?.view.y ?? 9e9) + (best?.view.h ?? 0) / 2 - H / 2) ? one : best), null);
        acts.tick(dt, nearest ? nearest.i : at, main, egg => { const i = PLAYS[egg].chapter; return seenAt(rooms[i].mouth, eye, views?.find(one => one.i === i)?.view ?? full); });
        const spots: Parameters<typeof pin>[1] = [], draw = (view: View, i: number) => { const k = [view.x * scale, (H - view.y - view.h) * scale, view.w * scale, view.h * scale] as [number, number, number, number]; raw.viewport.set(...k); raw.scissor.set(...k); raw.scissorTest = true; renderer.setRenderTarget(raw); chart(); look(i); mood.aim(); renderer.render(scene, eye); };
        if (!views) {
          const goal = main ? at : PLAIN; walls.forEach((one, i) => one.show(i === goal)); walls.forEach((_, i) => step(i, dt, time, calm || first || !main, main)); mood.set(FORMS[goal].mood, calm || first ? 1 : 1 - Math.exp(-dt * 4.2)); const { eye: [vx, vy] } = mood.now, pane: Pane = { x: vx * m, y: Math.sin(time * 90) * jolt * 3.2, w: W, h: H }; if (!main) sway[0] = sway[1] = 0;
          aim(eye, { mid: [vx, 0, 0], tall: HEIGHT, wide: WIDTH, far: FAR, eye: vy }, pane, W, H, sway, 90); smoke.tick(dt); draw(full, goal); if (main) { rides(at, m); spots.push({ camera: eye, view: full, spots: { [rooms[at].egg]: { at: rooms[at].spot, r: rooms[at].r } } }); }
        } else {
          raw.scissorTest = false; raw.viewport.set(0, 0, raw.width, raw.height); renderer.setClearColor(0, 1); renderer.setRenderTarget(raw); rooms.forEach(one => (one.group.visible = false)); walls.forEach((one, i) => { one.show(views.some(v => v.i === i)); one.mesh.visible = false; }); smoke.one.visible = false; renderer.render(scene, eye);
          views.forEach(({ i, view }) => {
            walls.forEach((one, k) => { if (k !== i) one.mesh.visible = false; }); rooms.forEach((one, k) => { if (k !== i) { one.group.visible = false; one.hide?.(); } }); step(i, dt, time, calm, false); if (!walls[i].mesh.visible) return; mood.set(FORMS[i].mood, 1); const thin = slim(), { view: area, eye: gaze } = FORMS[i].slim, [vx, vy] = thin ? (gaze ?? [(area.x0 + area.x1) / 2, (area.y0 + area.y1) / 2]) : FORMS[i].mood.eye, bar = thin && i < 5 && i > 0 ? Math.max(56, H * 0.07) : 0;
            const unit = thin ? (i === 0 || i === 5 ? Math.max(view.w / (area.x1 - area.x0), view.h / (area.y1 - area.y0)) : view.w / (area.x1 - area.x0)) : m, wide = view.w / unit, tall = view.h / unit, [cx, cy] = thin ? [(area.x0 + area.x1) / 2, (area.y0 + area.y1) / 2] : [0, 0], pane: Pane = { x: (vx - cx) * unit, y: -(0 - cy) * unit * 1 + bar / 2, w: view.w, h: view.h };
            aim(eye, { mid: [vx, 0, 0], tall, wide, far: thin ? 13 : FAR, eye: vy }, pane, view.w, view.h, [0, 0], 90); draw(view, i); if (!thin) rides(i, m); const camera = eye.clone(); camera.updateMatrixWorld(true); spots.push({ camera, view, spots: { [rooms[i].egg]: { at: rooms[i].spot, r: rooms[i].r } } });
          });
        }
        if (!views) nooks?.draw(renderer, raw.depthTexture!, eye);
        finish.draw(renderer, raw.texture, null, { amount: 0.10 * (1 - 0.86 * mood.now.void), exposure: mood.now.expo ?? 1, nook: views ? null : nooks?.texture, shaded: 0.85 * (1 - mood.now.void) }); pin('.world-control', spots, W, H);
      },
      drop() { removeEventListener('pointermove', move); acts.stop(); walls.forEach(one => { wipeSign(one); one.drop(); }); rooms.forEach(one => one.drop?.()); stock.me.forEach(one => one.drop()); works.drop(); covers.drop(); smoke.drop(); dropStone(stone); depth.dispose(); map.drop(); finish.drop(); nooks?.drop(); make.wear.drop(); [make.hair, make.paw, make.down].forEach(one => one.dispose()); env.dispose(); raw.depthTexture?.dispose(); raw.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
