import { BoxGeometry, Mesh, type Object3D, type Vector3Tuple } from 'three';
import { dice, ramp } from '../maths';
import { bit, fuse } from '../parts';
import { type Gate, type Point, spread } from './gate';
import { type Den, stuff } from './look';
import { DOOR, HALF, HIGH } from './plan';
import { middle, rect, type Shard, slabs, splinter, STAYS } from './shards';
import { breakable, type Skins, THICK } from './walls';

const ROWS = 10, PEEK = 4, DOORWAY = rect([-DOOR.wide / 2, 0, DOOR.wide / 2, DOOR.high]);
/** 1 枚の板を、折れる所で分ける。両端の、釘で留まった切れはしは、枠に残る */
function plank(from: Point, to: Point, wide: number, seed: number, more: Partial<Shard>, stubs = true): Shard[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]], long = Math.hypot(dx, dy), [ux, uy] = [dx / long, dy / long], at = (t: number, v: number): Point => [from[0] + ux * t * long - uy * v * wide, from[1] + uy * t * long + ux * v * wide], r = (k: number) => dice(seed, k, 63);
  const cuts = [...stubs ? [0.15 + 0.10 * r(1)] : [], 0.42 + 0.16 * r(2), ...stubs ? [0.76 + 0.10 * r(3)] : []], jags = cuts.map((t, k) => splinter(at(t, -0.5), at(t, 0.5), [ux * 0.10, uy * 0.10], seed * 5 + k, 5)), ends = [[at(0, -0.5), at(0, 0.5)], ...jags, [at(1, -0.5), at(1, 0.5)]];
  return ends.slice(1).map((right, k) => {
    const poly = [...ends[k]].reverse().concat(right), hold = stubs && (k === 0 || k === ends.length - 2), [x, y] = middle(poly), side = x > 0 ? 1 : -1, near = dice(seed, k, 9) > 0.35, go: Vector3Tuple = [side * (0.5 + 1.5 * r(4 + k)), 0.4 + 1.7 * r(7 + k), near ? 0.7 + 1.7 * r(10 + k) : -(1 + 1.6 * r(10 + k))];
    return { poly, rough: true, at: hold ? STAYS : 0.02 + 0.11 * Math.hypot(x, y - 1.2) + 0.05 * r(13 + k), go, spin: [(r(15 + k) - 0.5) * 4, (near ? 1 : -1) * Math.PI * (0.5 + Math.floor(r(17 + k) * 2))], ...more };
  });
}
/** 表紙：板でふさいだ戸口。横に 10 枚、その上に、黄色い板を 2 枚、ばってんに打ってある（標志と同じ） */
export function barricade(room: Den, skins: Skins, sharp: number) {
  const wood = (i: number) => { const k = 0.78 + 0.4 * dice(i, 1, 41); return `rgb(${[158 * k, 150 * k, 140 * k].map(Math.round).join(' ')})`; }, row = (i: number) => { const y = 0.13 + i * 0.229 + 0.012 * (dice(i, 2, 41) - 0.5), lean = 0.030 * (dice(i, 3, 41) - 0.5) * 2, end = 1.44 + 0.14 * dice(i, 4, 41); return plank([-end, y - lean], [end - 0.08 * dice(i, 5, 41), y + lean], 0.188 + 0.022 * dice(i, 6, 41), i * 3 + 7, { tint: wood(i), lift: 0.115 + 0.012 * (i % 2), thick: 0.03, gloss: 0.18 }); };
  const slats = Array.from({ length: ROWS }, (_, i) => i).filter(i => i !== PEEK).flatMap(row), cross = ([[[-1.30, 0.20], [1.28, 2.26]], [[1.32, 0.16], [-1.30, 2.22]]] as [Point, Point][]).flatMap(([a, b], i) => plank(a, b, 0.17, 90 + i, { tint: '#f4d236', lift: 0.155 + 0.032 * i, thick: 0.03, gloss: 0.3 }));
  const wall: Shard[] = [rect([-HALF, 0, -DOOR.wide / 2, HIGH]), rect([DOOR.wide / 2, 0, HALF, HIGH]), rect([-DOOR.wide / 2, DOOR.high, DOOR.wide / 2, HIGH])].map(poly => ({ poly, at: STAYS }));
  // 壁は、石こう。板のほうは、頂点の色で塗り分ける（質感は、同じ材料の中で、板の木目に替える）
  const back = breakable(room, { shards: wall, skin: 'plaster', size: 2.6, bump: 0.5, core: '#cfc6b4', tint: '#7f95a4', long: 0.1 }, 0, skins, sharp), front = breakable(room, { shards: [...slats, ...cross], skin: 'plank', size: 1.3, bump: 0.7, core: '#d9b27c', tint: '#ffffff', long: 0.5, back: DOORWAY }, 0, skins, sharp, { centre: [0, 1.2], size: [3, 2.9] });
  // のぞき窓になる 1 枚。外から、はがされて、また打ちつけられる
  const own = row(PEEK), loose = new Mesh(slabs(own, 0, THICK), front.look), area = own.reduce((sum, one) => sum + spread(one.poly), 0); loose.frustumCulled = false;
  const frame = new Mesh(fuse([...[-1, 1].map(s => bit(new BoxGeometry(0.13, DOOR.high + 0.13, 0.20), '#6b5a48', { at: [s * (DOOR.wide / 2 + 0.045), (DOOR.high + 0.13) / 2, 0.01] }, 0.35)), bit(new BoxGeometry(DOOR.wide + 0.22, 0.13, 0.20), '#6b5a48', { at: [0, DOOR.high + 0.065, 0.01] }, 0.35), ...Array.from({ length: ROWS * 2 }, (_, i) => bit(new BoxGeometry(0.016, 0.016, 0.02), '#4a4d50', { at: [(i % 2 ? 1 : -1) * (1.31 + 0.03 * dice(i, 1, 3)), 0.13 + Math.floor(i / 2) * 0.229 + 0.03 * (dice(i, 2, 3) - 0.5), 0.142] }, 0.6, 0.8))]), stuff(room, { dirt: 0.35 }));
  let [pried, passer, drawn] = [0, -9, 0];
  front.overlay((to: Gate) => {
    const gone = front.burst > 0.1 ? 1 : pried; if (gone < 1) own.forEach(one => to.fill(one.poly, 0, 1 - gone));
    // 外を、だれかが通る。光の筋が、右から順に、ふっと途切れる
    if (passer > -2) { to.blur([passer, 0.95], [0.30, 0.95], 0.92); to.blur([passer + 0.05, 1.72], [0.13, 0.42], 0.9); }
    return area * (1 - gone) * 0.9 + (passer > -1.3 && passer < 1.3 ? 0.35 : 0);
  });
  return {
    all: [back.mesh, front.mesh, loose, frame] as Object3D[], gate: front.gate, front, loose, /** のぞき窓の真ん中 */ peek: [0.62, 0.13 + PEEK * 0.229, 0.13] as Vector3Tuple,
    /** t は、彩蛋の時計（始まっていなければ負）。look は、指されている強さ */
    draw(dt: number, open: boolean, t: number, look: number, walker: number) {
      front.want(open); passer = open ? -9 : walker; const off = t < 0 ? 0 : ramp(0.35, 0.75, t) * (1 - ramp(3.9, 4.1, t)); pried = off > 0.4 ? 1 : 0;
      // はがすときは、ぐらついてから、下へ落ちる。戻すときは、押し当てて、3 回たたく
      const shake = t >= 0 && t < 0.4 ? Math.sin(t * 60) * 0.02 : t > 4.1 && t < 5 ? 0.012 * Math.max(0, Math.sin((t - 4.1) * 21)) : 0; loose.position.set(0, -2.6 * ramp(0.55, 1.05, t < 0 ? 0 : t) * (1 - ramp(3.7, 3.72, t)), -0.16 * off - shake); loose.rotation.z = -0.30 * off + 0.012 * look * Math.sin(performance.now() * 0.03); loose.visible = !(t > 1.05 && t < 3.7);
      const moving = (t >= 0 && t < 5) || passer > -2; if (moving) drawn += 1; front.tick(dt, moving ? drawn : 0); back.tick(0);
    },
  };
}
