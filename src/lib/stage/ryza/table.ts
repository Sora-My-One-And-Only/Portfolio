import { Mesh, PerspectiveCamera, Scene, SphereGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clamp, mix, ramp } from '../maths';
import { ink, type Pen } from '../pen';
import { hop } from '../reel';
import type { Point, View } from '../views';
import { burr, type Thing, THINGS } from './gear';
import { type Air, air, cast, DAY, HUES, pens } from './gouache';
import type { Closet } from './rabbit';
import { ring, rod } from './things';

const GOLD = ink('#c8943a'), DEEP = ink('#a56a34');
/** 机の上の光：左上から差して、影は右下へ落ちる */
const LIGHT = { ...DAY, sun: [-0.56, 0.62, -0.50] as [number, number, number] };

/** 真上から見下ろす、机の上のもの 1 つ。敷き布のクリーム色の上に、そのまま置く */
export function laid(thing: (sky: Air) => Thing) {
  const sky = air(LIGHT, [50, 90]), scene = new Scene(), camera = new PerspectiveCamera(22, 1, 0.5, 9), one = thing(sky); camera.up.set(0, 0, -1); camera.position.set(0, 3.5, 0); camera.lookAt(0, 0, 0); scene.add(one.all); let on = 0;
  return { scene, camera, sky, get on() { return on; }, tick(time: number, dt: number, goal: boolean, pointer: Point) { sky.time.value = time; on += (+goal - on) * (dt ? 1 - Math.exp(-dt * 7) : 1); camera.position.set(pointer.x * 0.16, 3.5, pointer.y * 0.16); camera.lookAt(0, 0, 0); one.tick(on, time); one.all.scale.setScalar(1 + on * 0.035); } };
}
export const table = () => THINGS.map(laid);

/** とげとげの実と、つつきに来る手 */
export function prickly(kit: Closet) {
  const sky = air(LIGHT, [50, 90]), scene = new Scene(), camera = new PerspectiveCamera(25.3, 2, 0.5, 9), fruit = burr(sky), draw = pens(sky, { grain: 6, rag: 0.3, thick: 0.0034 }), paw = draw(weld([rod([0, 0, 0], [1.1, 0.02, 0], 0.088, HUES.fur, 0.112, 20), part(kit.hand.clone().scale(2.3, 1.7, 2.3), HUES.fur, { at: [-0.05, 0, 0] }), ...[-1, 0, 1].map(s => part(new SphereGeometry(0.050, 12, 8), HUES.fur, { at: [-0.150, 0.004, s * 0.060], size: [1.1, 0.8, 0.8] })), ring([0.42, 0.01, 0], 0.104, 0.020, HUES.navy, [0, Math.PI / 2, 0])])), spare = new Mesh();
  fruit.position.y = 0.19; paw.position.y = 0.20; cast(paw, 0.002); scene.add(fruit, paw, spare); camera.up.set(0, 0, -1); camera.position.set(0, 3.5, 0.28); camera.lookAt(0, 0, 0.28); const at = new Vector3(), way = -1.18;
  return {
    scene, camera, sky, fruit, at,
    /** t：押してからの秒（-1 は、していない）。実は右へころがり、画面の下の端から伸びてきた手に当たる */
    tick(time: number, t: number, touch: number) {
      sky.time.value = time; const roll = t < 0 ? 0 : ramp(0, 1.35, t) * (1 - ramp(4.3, 5.5, t)), x = mix(-0.42, 0.10, roll) + (t < 0 ? 0.012 * touch * Math.sin(time * 22) : 0); fruit.position.set(x, 0.19 + (t < 0 ? 0 : hop(t, 0.0, 0.34) * 0.08), 0.02); fruit.rotation.set(0.3, 0.4, -(x + 0.42) / 0.19 + 0.05 * touch * Math.sin(time * 18));
      // 手は、そっと伸びて、刺さって、飛びのき、ぶるぶる振る
      const reach = t < 0 ? 0 : ramp(0.7, 1.75, t) * (1 - ramp(1.80, 1.98, t)), hurt = t < 0 ? 0 : clamp(1 - Math.abs(t - 2.5) / 0.8), away = t > 1.98 ? ramp(3.1, 4.0, t) : 0; paw.visible = t >= 0.6 && t < 4.1;
      const gap = mix(1.75, 0.350, reach) - (t > 1.98 ? mix(0.92, 0, away) : 0); paw.rotation.y = way + 0.16 * hurt * Math.sin(t * 34 + 1); paw.position.x = 0.10 + Math.cos(way) * gap + 0.06 * hurt * Math.sin(t * 38); paw.position.z = 0.02 - Math.sin(way) * gap; at.copy(fruit.position); fruit.updateMatrixWorld(true);
    },
  };
}

/** 金の線が、4 つの品物を、ひとつの輪につなぐ。指した品物のまわりには、採集のときのような、光る輪が描かれる */
export function thread(pen: Pen, spots: View[], ons: number[], k: number, time: number) {
  if (spots.length === 4 && spots.every(one => one.w > 1) && k > 0.002) {
    const mids = spots.map(one => ({ x: one.x + one.w / 2, y: one.y + one.h / 2 })), many = 40, at = (i: number) => mids[(i + 4) % 4]; let from: Point | null = null;
    for (let i = 0; i < 4; i++) for (let j = 0; j <= many; j++) { const t = j / many; if ((i + t) / 4 > k) return drawRings(pen, spots, ons, time); const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], f = (p: number, q: number, r: number, s: number) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t), to = { x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) }; if (from) pen.line(from.x, from.y, to.x, to.y, 1.5, GOLD, 0.85); from = to; if (j === many / 2) bead(pen, to, 4.2); if (j === many * 0.3 || j === many * 0.7) bead(pen, to, 2.4); }
  }
  drawRings(pen, spots, ons, time);
}
export function bead(pen: Pen, { x, y }: Point, r: number, c = GOLD, a = 1) { const many = 14; for (let i = 0; i < many; i++) { const [p, q] = [i / many * Math.PI * 2, (i + 1) / many * Math.PI * 2]; pen.fill([{ x, y }, { x: x + Math.cos(p) * r, y: y + Math.sin(p) * r }, { x: x + Math.cos(q) * r, y: y + Math.sin(q) * r }], c, a); } }
/** 輪を、k の分だけ描く。端は、くるりと巻いた飾りになる */
export function hoop(pen: Pen, { x, y }: Point, r: number, k: number, w: number, c = GOLD, a = 1, start = -Math.PI / 2, squash = 1) { const many = Math.max(8, Math.ceil(110 * k)); for (let i = 0; i < many; i++) { const [p, q] = [start + i / many * k * Math.PI * 2, start + (i + 1) / many * k * Math.PI * 2]; pen.line(x + Math.cos(p) * r, y + Math.sin(p) * r * squash, x + Math.cos(q) * r, y + Math.sin(q) * r * squash, w, c, a); } }
export function curl(pen: Pen, { x, y }: Point, angle: number, size: number, way: 1 | -1, k: number, c = GOLD, a = 1) { let [px, py, dir] = [x, y, angle]; const many = Math.ceil(26 * k); for (let i = 0; i < many; i++) { const t = i / 26, step = size * 0.115 * (1 - t * 0.72); dir += way * (0.06 + 0.52 * t * t); const [nx, ny] = [px + Math.cos(dir) * step, py + Math.sin(dir) * step]; pen.line(px, py, nx, ny, 2.6 * (1 - t * 0.6), c, a); px = nx; py = ny; } if (k > 0.98) bead(pen, { x: px, y: py }, size * 0.045, c, a); }
function drawRings(pen: Pen, spots: View[], ons: number[], time: number) {
  spots.forEach((one, i) => { const k = ons[i]; if (k < 0.01) return; const mid = { x: one.x + one.w / 2, y: one.y + one.h / 2 }, r = Math.min(one.w, one.h) * 0.485, spin = time * 0.16 + i; hoop(pen, mid, r, k, 2.2, GOLD, k, spin); hoop(pen, mid, r + 7, k * 0.96, 1, DEEP, k * 0.8, -spin); for (let n = 0; n < 6; n++) { const a = spin * 0.6 + n / 6 * Math.PI * 2, at = { x: mid.x + Math.cos(a) * (r + 3), y: mid.y + Math.sin(a) * (r + 3) }; if (n % 2) curl(pen, at, a + 0.7, r * 0.20, 1, k, GOLD, k); else bead(pen, at, 3.6 * k, DEEP, k); } });
}
