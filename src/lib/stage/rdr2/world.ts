import { compactGraphics } from '../../graphics';
import { type Camera, type Material, type Mesh, type PerspectiveCamera, type Scene, type Vector3, WebGLRenderer } from 'three';
import { express } from '../../rdr2/express';
import { type Egg, HOLDS, link, WIDE } from '../../rdr2/link';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp, mix, ramp } from '../maths';
import { compiled } from '../practice';
import { box, lay, seenAt, type View, viewsIn } from '../views';
import { camp, type Sitter } from './camp';
import { dawn } from './dawn';
import { gang } from './folk';
import { stable, WALK } from './horse';
import { logo } from './logo';
import { play } from './play';
import { washInks } from './plates';
import { air, cut, type Light } from './print';
import { type Mount, ridge } from './ridge';
import { heaven } from './sky';
import { type Sketch, sketches } from './sketch';
import { railway } from './train';
import { wires } from './wires';

const HERE = '.world-rdr2', CARS = [0, 1, 2, 3, 4, 5];
/** 目の前の列車が画面をふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!express.falling()) last = still(); return last; }; }
/** 部品がまだない間や、専用ページのうしろでも使う、画面いっぱいの場所 */
const whole = (w: number, h: number): View => ({ x: 0, y: 0, w, h, on: true });

/** レッド・デッド・リデンプション 2 の世界：日の沈む尾根から、焚き火、列車、電線、日の出まで。章ごとの場面を、画面の部品（data-view）の場所に刷る */
export const RDR2_WORLD: Staged = {
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [3_200_000, 1_300_000], chase: Infinity }, async ({ calm, gone }) => {
    const lite = compactGraphics();
    const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.setPixelRatio(1); renderer.autoClear = false;
    const herd = await stable(rest), crowd = await gang(rest), known = new Map<Light, Map<string, Material>>(); await rest();
    const ink = (lamp: Light, tone = '', teeth = 24) => { const key = `${tone}${teeth}`, all = known.get(lamp) ?? known.set(lamp, new Map()).get(lamp)!; return (all.get(key) ?? all.set(key, cut(lamp, { ...(tone && { tone }), teeth })).get(key)!) as ReturnType<typeof cut>; };
    const sit: Sitter = ({ coat, fur, hero }, lamp) => crowd({ coat: ink(lamp, coat), fur: ink(lamp, fur), hat: ink(lamp, hero ? '#1a0e0c' : '#23130e'), ears: ink(lamp, hero ? '#c4141b' : fur), bits: ink(lamp) }, !!hero);
    const mount: Mount = (coat, look, lamp, saddled = true) => { const horse = herd(ink(lamp, coat, 12), ink(lamp, '#23100c'), ink(lamp), saddled), man = sit(look, lamp); if (saddled) { man.root.position.set(0, 1.6, -0.1); horse.frame.add(man.root); } return { horse, man }; };
    const drawn: Record<Sketch, HTMLCanvasElement[]> = await sketches(renderer, { herd, crowd }, rest); if (gone()) throw new Error('gone');
    const sky = heaven(), mark = logo(), hill = ridge(mount); await rest(); const night = camp(sit, mount); await rest(); const line = railway(mount); await rest(); const poles = wires(mount); await rest(); const morning = dawn(sit, mount, (coat, hair, gear, saddled) => herd(coat, hair, gear, saddled)); await rest();
    const scenes: [Scene, Camera][] = [[sky.scene, sky.camera], [hill.scene, hill.camera], [night.scene, night.camera], [line.scene, line.camera], [poles.scene, poles.camera], [morning.scene, morning.camera]]; if (!gone()) await compiled(renderer, scenes);

    const broad = matchMedia(WIDE), eggs = play(calm), { uniforms: own } = sky; let [wide, high, unit, slow, clock, call, flips]: number[] = [2, 2, 1, 0, 0, 0, 0];
    /** これから描く所。clip を渡すと、絵の場所はそのままに、見せる所だけを狭める */
    const pane = (view: View, clip = view, camera?: PerspectiveCamera) => { const [x, y, w, h] = [view.x, high - view.y - view.h, view.w, view.h].map(n => n * unit), [l, b, r, t] = [Math.max(0, clip.x), Math.max(0, high - clip.y - clip.h), Math.min(wide, clip.x + clip.w), Math.min(high, high - clip.y)].map(n => n * unit); renderer.setViewport(x, y, w, h); renderer.setScissor(l, b, Math.max(0, r - l), Math.max(0, t - b)); renderer.setScissorTest(true); air.pane.value.set(x, y, w, h); if (camera) camera.aspect = view.w / view.h; };
    const print = (scene: Scene, camera: Parameters<WebGLRenderer['render']>[1]) => { renderer.clearDepth(); renderer.render(scene, camera); };
    const visible = (view?: View) => !!view && view.on;

    function sunset(view: View, dt: number) {
      const held = calm ? view : whole(wide, view.h), tall = view.w / view.h < 1.1, canvasMark = document.querySelector<HTMLCanvasElement>(`${HERE} .rd-mark`), seat = canvasMark ? box(canvasMark, high) : null, x = (seat?.x ?? 0) - view.x, y = (seat?.y ?? 0) - view.y, size = seat?.w ?? 0, sun = { x: (x + size * 0.633) / view.h, y: 1 - (y + size * 0.545) / view.h, r: tall ? Math.min(0.46, view.w / view.h * 0.62) : 0.47 };
      pane(held, view); sky.tint('#c4141b', '#c4141b', '#a81018', 0.12, 0.5); own.sun.value.set(sun.x, sun.y, sun.r, 1); own.spin.value = clock * 0.012; sky.paint(renderer);
      if (size > 2) mark.paint(renderer, canvasMark, dt, x / view.w, 1 - (y + size) / view.h, size / view.w, size / view.h);
      pane(view, view, hill.camera); hill.draw(view, tall ? 0.245 : 0.262, { miles: clock * WALK.stride / WALK.beat * 0.96, beat: clock / WALK.beat, greet: eggs.at('greet'), tall }); print(hill.scene, hill.camera);
    }
    function fireside(view: View, k: number, tall: boolean) {
      pane(view, view, night.camera); renderer.setClearColor('#0c0707', 1); own.reveal.value = -1; night.draw(view, { time: clock, shift: tall ? 0 : 0.272, near: eggs.look('bottle'), drunk: eggs.at('bottle'), calm }); renderer.clear(); print(night.scene, night.camera); if (k <= 0) return;
      // 焚き火の明かりが、そのまま広がって、次の章の空になる
      const { x, y } = seenAt(night.heat, night.camera, view), r = ramp(0.12, 0.50, k) ** 1.7 * 2.9; if (r < 0.02) return; noon(); own.from.value.set((x - view.x) / view.h, 1 - (y - view.y) / view.h); own.reveal.value = r; sky.paint(renderer);
    }
    const noon = () => sky.tint('#ffab0a', '#ffab0a', '#f79a0c', 0.16, 0.42);
    function rails(view: View, seats: View[], dt: number, k: number, empty: boolean) { pane(view); noon(); sky.paint(renderer); line.draw(view, seats, { dt, time: clock, unitWide: broad.matches ? 8.6 : 4.4, spill: eggs.at('rider'), rise: ramp(0.40, 0.68, k), empty }); print(line.scene, line.camera); }
    function wired(view: View, dt: number, tall: boolean) {
      pane(view, view, poles.camera); sky.tint('#1d0709', '#5d0d12', '#a5181a', tall ? 0.10 : 0.12, 0.66); own.stars.value = 1; const visit = eggs.at('star'); poles.draw(view, { time: clock, dt, call, visit, shift: tall ? 0 : -0.13 }); const at = poles.spark(view); own.wild.value.set(at.x, at.y, 0.012 + 0.006 * Math.sin(clock * 2.1) + 0.012 * eggs.look('star'), visit < 0 || visit > 6.6 ? 1 : 0); sky.paint(renderer); print(poles.scene, poles.camera);
    }
    function sunrise(view: View, tall: boolean) {
      const rise = calm ? 1 : clamp((high - view.y) / Math.max(1, Math.min(high, view.h))), up = ramp(0.35, 1.15, rise); pane(view, view, morning.camera); sky.tint('#0c0707', '#5d0d12', '#d8421a', tall ? 0.16 : 0.19, 0.74); morning.draw(view, { time: clock, walk: eggs.at('deer'), look: eggs.look('deer') });
      // 日は、いつも、主役の背中の向こうから昇る
      const back = seenAt(morning.face, morning.camera, view), slim = clamp((0.82 - view.w / view.h) / 0.30); own.sun.value.set((back.x - view.x) / view.h + (tall ? 0.03 : 0), mix(0.12, 1 - (back.y - view.y) / view.h + (tall ? mix(0.03, 0.12, slim) : 0.03), up), tall ? mix(0.15, 0.13, slim) : 0.215, 1); own.spin.value = clock * 0.012; sky.paint(renderer); print(morning.scene, morning.camera);
    }
    /** 日記の絵を、紙に貼る。指している間は、描き直し続けているように、3 枚を順に見せる */
    function journal(dt: number) {
      flips += dt * 6; for (const one of document.querySelectorAll<HTMLCanvasElement>(`${HERE} canvas[data-sketch]`)) { const name = one.dataset.sketch as Sketch, hot = !calm && !!one.closest(':is(button:hover, button:focus-visible)'), n = hot ? Math.floor(flips) % 3 : +(one.dataset.shown ?? 0); if (one.dataset.shown === `${n}`) continue; const from = drawn[name][n]; if (one.width !== from.width) { one.width = from.width; one.height = from.height; } const pen = one.getContext('2d')!; pen.clearRect(0, 0, one.width, one.height); pen.drawImage(from, 0, 0); one.dataset.shown = `${n}`; }
    }
    /** 彩蛋で話すものの、頭の上 */
    const mouth = (views: Record<string, View>) => (egg: Egg) => { const at = (point: Vector3, camera: PerspectiveCamera, view?: View) => (view ? seenAt(point, camera, view) : { x: wide / 2, y: high / 2 }); return egg === 'greet' ? at(hill.last.clone().setY(hill.last.y + 1.9), hill.camera, views.ridge) : egg === 'bottle' ? at(night.voice, night.camera, views.camp) : egg === 'star' ? at(poles.voice, poles.camera, views.wires) : egg === 'deer' ? at(morning.voice, morning.camera, views.dawn) : { x: (views.train?.x ?? 0) + line.at.x, y: (views.train?.y ?? 0) + line.at.y - line.at.r * 1.1 }; };
    return {
      sized(w, h, scale) { [wide, high, unit] = [w, h, scale]; renderer.setSize(Math.round(w * scale), Math.round(h * scale), false); },
      draw({ p, dt, main }) {
        // 押せるものを指している間は、時間がゆっくりになり、赭色に褪せる
        slow += ((link.aim && main ? 1 : 0) - slow) * (1 - Math.exp(-dt * 8)); const pace = dt * mix(1, 0.20, slow), held = main && HOLDS && broad.matches; if (!calm) clock += pace; air.time.value = clock; air.eye.value = calm ? 0 : slow * 0.52; call += ((link.call ? 1 : 0) - call) * (1 - Math.exp(-dt * 5));
        const views = main ? viewsIn(HERE, high) : {}, tall = !broad.matches, seats = CARS.map(i => views[`car-${i}`]).filter(Boolean), flow = calm ? 0 : pace; renderer.setScissorTest(false); renderer.setViewport(0, 0, wide * unit, high * unit); renderer.setClearColor('#0c0707', 1); renderer.clear();
        if (!main) rails(whole(wide, high), [], flow, 1, true);
        else {
          journal(dt); const k = held ? clamp(p - 1) : 0; if (visible(views.ridge)) sunset(views.ridge, dt);
          if (visible(views.camp) && !(held && k > 0.52)) fireside(views.camp, k, tall); if (visible(views.train) && (!held || (k > 0.50 && p < 3))) rails(views.train, seats, flow, held ? k : 1, false);
          if (visible(views.wires) && (!held || p >= 3)) wired(views.wires, flow, tall); if (visible(views.dawn)) sunrise(views.dawn, tall);
        }
        const away = { ...whole(wide, high), on: false }, calmP = Math.abs(p - Math.round(p)) < 0.3; lay(HERE, [{ spots: { greet: { at: hill.last, r: 1.5 } }, camera: hill.camera, view: views.ridge ?? away }, { spots: { bottle: { at: night.at, r: 0.30 } }, camera: night.camera, view: (!held || p < 1.12) && views.camp || away }, { spots: { star: { at: poles.home, r: 1.7 } }, camera: poles.camera, view: (!held || p > 3.6) && views.wires || away }, { spots: { deer: { at: morning.branch, r: 3.4 } }, camera: morning.camera, view: views.dawn ?? away }], wide, high);
        eggs.tick(dt, p, main, mouth(views));
        const spot = main && calmP && visible(views.train) && (!held || (p > 1.9 && p < 2.25)) ? document.querySelector<HTMLElement>(`${HERE} [data-spot='rider']`) : null; if (spot) { const { x, y, r } = line.at, view = views.train; spot.style.transform = `translate(${(view.x + x - r).toFixed(1)}px, ${(view.y + y - r).toFixed(1)}px)`; spot.style.width = spot.style.height = `${(r * 2).toFixed(0)}px`; spot.toggleAttribute('data-away', view.y + y > high || view.y + y < 60); }
        renderer.setScissorTest(false);
      },
      drop() { eggs.stop(); mark.drop(); washInks(); for (const [scene] of scenes) scene.traverse(one => { (one as Mesh).geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
