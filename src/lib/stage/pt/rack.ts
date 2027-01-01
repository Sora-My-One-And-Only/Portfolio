import { CylinderGeometry, ExtrudeGeometry, Group, Path, Shape, TorusGeometry, type Vector3Tuple } from 'three';
import { bit, fuse, lathe, slab, solid, taper } from '../parts';
import { mesh, plank } from './kit';
import type { Rect } from './shelf';
import type { Skins } from './skins';

const BRASS = '#8c6c36', IRON = '#6b6156', wheel = (r: number, thick: number, x: number, y: number, tint: string, sx = 1, sy = 1) => bit(new TorusGeometry(r, thick, 10, 36).scale(sx, sy, 1.15), tint, { at: [x, y, 0] }, 0.62, 1);
const rod = (points: Vector3Tuple[], r: number, tint: string) => bit(taper(points, () => r, points.length * 6, 10), tint, {}, 0.6, 1);
/** 古い鍵。頭のいちばん上が原点で、下へぶら下がる。頭の形は、どれも違う（最後の 1 本は、うさぎ） */
function key(i: number) {
  const tint = i % 2 ? IRON : BRASS, y = [-0.046, -0.044, -0.040, -0.052][i], end = -0.168, head = [
    () => [wheel(0.013, 0.0042, 0, -0.016, tint), wheel(0.013, 0.0042, -0.015, -0.036, tint), wheel(0.013, 0.0042, 0.015, -0.036, tint)],
    () => [wheel(0.021, 0.0048, 0, -0.023, tint, 1.12, 0.98), rod([[0, -0.006, 0], [0, -0.042, 0]], 0.0034, tint)],
    () => [wheel(0.0145, 0.0044, -0.0105, -0.018, tint, 1, 1.12), wheel(0.0145, 0.0044, 0.0105, -0.018, tint, 1, 1.12)],
    () => [wheel(0.0165, 0.0046, 0, -0.036, tint), wheel(0.0062, 0.0034, -0.0095, -0.011, tint, 1, 2.1), wheel(0.0062, 0.0034, 0.0095, -0.011, tint, 1, 2.1)],
  ][i](), collar = lathe([[0.0005, 0.010], [0.0072, 0.008], [0.0090, 0.004], [0.0066, 0], [0.0090, -0.004], [0.0066, -0.009], [0.0005, -0.010]], 20).translate(0, y - 0.012, 0);
  const teeth = [[0.018, 0.012, -0.150], [0.018, 0.0055, -0.133], [0.0095, 0.0045, -0.1405]].slice(0, i === 1 ? 2 : 3).map(([w, h, at]) => bit(slab(w, h, 0.0045, 0.0008), tint, { at: [w / 2 + 0.003, at - (i === 2 ? 0.004 : 0), 0] }, 0.55, 1));
  return [...head, bit(collar, tint, {}, 0.62, 1), bit(new CylinderGeometry(0.0044, 0.0044, end - y, 16).translate(0, (end + y) / 2, 0), tint, {}, 0.64, 1), bit(lathe([[0.0005, 0.004], [0.0056, 0.002], [0.0056, -0.003], [0.0005, -0.006]], 16).translate(0, end, 0), tint, {}, 0.6, 1), ...teeth];
}
/** 札の傾き（ラジアン）。world-pt-wide.css の .hw-key > span の rotate と、そろえる */
const LEAN = [-0.022, 0.014, -0.012, 0.024];
/** 鍵の下に、同じ釘から細いひもで下げた、紙の札。上の角が落ちていて、ひもを通す穴に、紙の輪が貼ってある */
function tag({ w, h }: Rect, i: number, up: number) {
  const [a, b, cut] = [w / 2, h / 2, Math.min(0.022, h * 0.24)], face = new Shape([[-a, -b], [a, -b], [a, b - cut], [a - cut, b], [-a + cut, b], [-a, b - cut]].map(([x, y]) => ({ x, y }) as never)), hole = new Path(); hole.absarc(0, b - 0.011, 0.0035, 0, Math.PI * 2, true); face.holes.push(hole);
  const line = up - b + 0.011; return { card: bit(new ExtrudeGeometry(face, { depth: 0.0012, bevelEnabled: false, curveSegments: 20 }), ['#d9c592', '#d3bd8b', '#dcc99b', '#d5c08c'][i], { at: [0, 0, 0] }, 0.12), eye: bit(new TorusGeometry(0.0058, 0.0021, 6, 24).scale(1, 1, 0.3), '#a5532f', { at: [0, b - 0.011, 0.0013] }, 0.2), string: bit(taper([[0, b - 0.012, 0.003], [0.0016, b + line * 0.4, 0.004], [-0.0012, b + line * 0.75, 0.006], [0, b + line, 0.012]], () => 0.0011, 16, 6), '#b9a27a', {}, 0.1) };
}
/** 鍵掛け。4 本の鍵が、4 つの入口。z = 0 が壁 */
export function rack(skin: Skins) {
  const all = new Group(), board = new Group(), hooks = new Group(), keys = [0, 1, 2, 3].map(i => { const one = new Group(); one.add(solid(fuse(key(i)), skin.bits)); return one; }), hung = [0, 0, 0, 0].map(() => ({ at: 0, speed: 0, near: false }));
  const hook = [rod([[0, 0.010, 0.016], [0, 0.004, 0.034], [0, -0.012, 0.040], [0, -0.014, 0.052], [0, -0.002, 0.058]], 0.0026, BRASS), bit(new CylinderGeometry(0.009, 0.010, 0.004, 24).rotateX(Math.PI / 2), BRASS, { at: [0, 0.008, 0.019] }, 0.6, 1)]; const hookShape = fuse(hook); let spots: number[] = [];
  for (let i = 0; i < 4; i++) hooks.add(solid(hookShape, skin.bits)); const tags = new Group(); all.add(board, hooks, ...keys, tags);
  return {
    all,
    /** 鍵 1 本ずつの横の場所と、板の幅と、札の四角（m。y は、釘の高さから） */
    fit(xs: number[], wide: number, cards: Rect[]) { const next = [...xs, wide, ...cards.flatMap(one => [one.x, one.y, one.w, one.h])]; if (next.every((v, i) => Math.abs(v - (spots[i] ?? 9)) < 0.001)) return; spots = next; board.children.forEach(one => { (one as ReturnType<typeof mesh>).geometry.dispose(); }); board.clear(); tags.children.forEach(one => { (one as ReturnType<typeof mesh>).geometry.dispose(); }); tags.clear(); cards.forEach((one, i) => { const { card, eye, string } = tag(one, i, -one.y), hang = mesh(fuse([card, eye, string]), skin.bits); hang.position.set(one.x, one.y, 0.013); hang.rotation.z = LEAN[i]; tags.add(hang); }); const mid = (xs[0] + xs[3]) / 2; board.add(mesh([plank(wide, 0.062, 0.016, { at: [mid, 0.008, 0.010] }, '#cfae98', 0.005), plank(wide - 0.05, 0.030, 0.006, { at: [mid, 0.008, 0.019] }, '#cfae98', 0.003)], skin.wood)); xs.forEach((x, i) => { hooks.children[i].position.set(x, 0, 0); keys[i].position.set(x, -0.006, 0.0455); }); },
    /** near：指している鍵。rung：鳴らしてからの秒数 */
    tick(dt: number, near: number, rung: number, calm: boolean) { hung.forEach((one, i) => { if (calm) { one.at = i === near ? 0.10 : 0; } else { if (i === near && !one.near) one.speed += 1.1 + (rung < 0.1 ? 2.6 : 0); for (let k = 0; k < 2; k++) { const h = dt / 2; one.speed += (-one.at * 62 - one.speed * 2.1) * h; one.at += one.speed * h; } } one.near = i === near; keys[i].rotation.set(0, 0.10 * one.at, one.at); }); },
  };
}
