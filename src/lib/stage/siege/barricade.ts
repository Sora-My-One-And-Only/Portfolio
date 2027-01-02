import { BoxGeometry, type BufferGeometry, CylinderGeometry, Mesh, type Object3D, type Vector3Tuple } from 'three';
import { dice, ramp } from '../maths';
import { bit, fuse } from '../parts';
import { olive, YELLOW, YOLK } from './coats';
import { type Gate, type Point, spread } from './gate';
import { type Layer, THICK } from './kinds';
import { coat, type Den, stuff } from './look';
import { DOOR, HALF, HIGH } from './plan';
import { middle, rect, type Shard, slabs, splinter, STAYS } from './shards';
import type { Skins } from './surfaces';
import { CASING, moulding } from './trims';
import { breakable } from './walls';

const ROWS = 10, PEEK = 4, STEP = 0.229, DOORWAY = rect([-DOOR.wide / 2, 0, DOOR.wide / 2, DOOR.high]);
/** 釘の場所：戸口の枠の上（横）と、板の真ん中からの上下のずれ */
const NAIL = { x: 1.315, off: 0.052 };
/** ばってんの板 2 枚の、両端と、幅 */
const CROSS: [Point, Point][] = [[[-1.30, 0.20], [1.28, 2.26]], [[1.32, 0.16], [-1.30, 2.22]]], BROAD = 0.17;
/** 1 枚の板を、折れる所で分ける。両端の、釘で留まった切れはしは、枠に残る。木目は、板に沿って流れる（lay の 3 つめは、板の真ん中で、ちょうど整数になる。塗りのはげた縁を決めるのに使う） */
function plank(from: Point, to: Point, wide: number, seed: number, more: Partial<Shard>, stubs = true): Shard[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]], long = Math.hypot(dx, dy), [ux, uy] = [dx / long, dy / long], at = (t: number, v: number): Point => [from[0] + ux * t * long - uy * v * wide, from[1] + uy * t * long + ux * v * wide], r = (k: number) => dice(seed, k, 63), lay: Shard['lay'] = [Math.atan2(uy, ux), 3 * r(20), Math.floor(13 * r(21)) + uy * from[0] - ux * from[1]];
  const cuts = [...stubs ? [0.15 + 0.10 * r(1)] : [], 0.42 + 0.16 * r(2), ...stubs ? [0.76 + 0.10 * r(3)] : []], jags = cuts.map((t, k) => splinter(at(t, -0.5), at(t, 0.5), [ux * 0.13, uy * 0.13], seed * 5 + k, 11)), ends = [[at(0, -0.5), at(0, 0.5)], ...jags, [at(1, -0.5), at(1, 0.5)]];
  return ends.slice(1).map((right, k) => {
    const left = ends[k], poly = [...left].reverse().concat(right), hold = stubs && (k === 0 || k === ends.length - 2), [x, y] = middle(poly), side = x > 0 ? 1 : -1, near = dice(seed, k, 9) > 0.35, go: Vector3Tuple = [side * (0.5 + 1.5 * r(4 + k)), 0.4 + 1.7 * r(7 + k), near ? 0.7 + 1.7 * r(10 + k) : -(1 + 1.6 * r(10 + k))];
    return { poly, rough: true, whole: [left.length - 1, poly.length - 1], lay, metal: wide / 2, at: hold ? STAYS : 0.02 + 0.11 * Math.hypot(x, y - 1.2) + 0.05 * r(13 + k), go, spin: [(r(15 + k) - 0.5) * 4, (near ? 1 : -1) * Math.PI * (0.5 + Math.floor(r(17 + k) * 2))], ...more };
  });
}
/** ばってんの板の両端と、幅の半分を、GLSL の数に */
const ENDS = CROSS.map(ends => `vec4(${ends.flat().map(v => v.toFixed(2)).join()})`), SIDE = (BROAD / 2).toFixed(3);
/** ばってんの板から、下の板へはみ出して、垂れた黄色い塗り。縦のすじごとに、長さも太さも違う */
const DRIPS = `float drip(vec2 p) { float k = 0.0; for (int i = 0; i < 2; i++) { vec4 e = i == 0 ? ${ENDS[0]} : ${ENDS[1]}; vec2 d = normalize(e.zw - e.xy), q = p - e.xy; float salt = float(i);
      k = max(k, smoothstep(0.0015, -0.0015, abs(d.x * q.y - d.y * q.x) - ${SIDE} - 0.018 * max(0.0, n3(vec3(p * 9.0, salt * 5.0)) - 0.42)));
      float id = floor(p.x / 0.031), x = (id + 0.3 + 0.4 * h1(vec2(id, 3.0 + salt))) * 0.031, top = e.y + (x - e.x) * d.y / d.x - ${SIDE} / abs(d.x), run = 0.015 + 0.13 * pow(h1(vec2(id, 7.0 + salt)), 2.0), down = top - p.y, thin = (0.0036 + 0.0044 * h1(vec2(id, 11.0))) * (1.0 - 0.45 * clamp(down / run, 0.0, 1.0));
      if (h1(vec2(id, 17.0 + salt)) > 0.66) k = max(k, smoothstep(0.0012, -0.0012, length(vec2(p.x - x, max(0.0, down - run))) - thin) * step(-0.02, down)); } return k; }`;

/** 表紙：板でふさいだ戸口。横に 10 枚、その上に、黄色い板を 2 枚、ばってんに打ってある（標志と同じ） */
export function barricade(room: Den, skins: Skins, sharp: number) {
  const wood = (i: number) => { const k = 0.82 + 0.34 * dice(i, 1, 41); return `rgb(${[255 * k, 255 * k, 250 * k].map(v => Math.round(Math.min(255, v))).join()})`; }, height = (i: number) => 0.13 + i * STEP + 0.012 * (dice(i, 2, 41) - 0.5), lean = (i: number) => 0.060 * (dice(i, 3, 41) - 0.5), row = (i: number) => { const y = height(i), end = 1.44 + 0.14 * dice(i, 4, 41); return plank([-end, y - lean(i)], [end - 0.08 * dice(i, 5, 41), y + lean(i)], 0.188 + 0.022 * dice(i, 6, 41), i * 3 + 7, { tint: wood(i), lift: 0.115 + 0.012 * (i % 2), thick: 0.03, gloss: 0.20 }); };
  const slats = Array.from({ length: ROWS }, (_, i) => i).filter(i => i !== PEEK).flatMap(row), cross = CROSS.flatMap(([a, b], i) => plank(a, b, BROAD, 90 + i, { lift: 0.155 + 0.032 * i, thick: 0.03, gloss: 0.32 }));
  const wall: Shard[] = [rect([-HALF, 0, -DOOR.wide / 2, HIGH]), rect([DOOR.wide / 2, 0, HALF, HIGH]), rect([-DOOR.wide / 2, DOOR.high, DOOR.wide / 2, HIGH])].map(poly => ({ poly, at: STAYS }));
  const plaster: Layer = { shards: wall, skin: 'plaster', size: 1.93, bump: 0.5, core: '#cfc8ba', tint: '#a9afb0', paint: coat('#a9afb0', '#566a72') }, timber = { skin: 'plank', size: 1.3, bump: 1.2, core: '#c79d62', tint: '#ffffff', lay: true } as const;
  const back = breakable(room, { layers: [plaster], long: 0.1 }, 0, skins, sharp), front = breakable(room, { long: 0.5, back: DOORWAY, layers: [
    // 横の板：くすんだ緑がかった黄色の塗り。釘のまわりは、さびがにじむ
    { ...timber, shards: slats, lib: DRIPS, paint: olive(`length(vec2(abs(vSpot.x) - ${NAIL.x}, abs(across) - ${NAIL.off}))`, `base = mix(base, ${YOLK} * (0.6 + 0.4 * grain7), drip(vSpot.xy) * step(0.5, rest.z));`) },
    // ばってんの板：刷毛で塗った黄色。刷毛の跡の薄い所は、木が透ける
    { ...timber, shards: cross, paint: YELLOW },
  ] }, 0, skins, sharp, { centre: [0, 1.2], size: [3, 2.9] });
  // のぞき窓になる 1 枚。外から、はがされて、また打ちつけられる
  const own = row(PEEK), loose = new Mesh(slabs(own, 0, THICK), front.look), area = own.reduce((sum, one) => sum + spread(one.poly), 0); loose.frustumCulled = false;
  const nail = (x: number, y: number, z: number) => bit(new CylinderGeometry(0.0058, 0.0066, 0.008, 8).rotateX(Math.PI / 2), '#6d6a66', { at: [x, y, z] }, 0.5, 0.7), nails = Array.from({ length: ROWS }, (_, i) => i).flatMap(i => [-1, 1].flatMap(s => [-1, 1].map(v => nail(s * (NAIL.x + 0.018 * (dice(i, s * v + 4, 3) - 0.5)), height(i) + s * lean(i) * NAIL.x / 1.47 + v * NAIL.off, 0.115 + 0.012 * (i % 2) + 0.017))));
  const gap = DOOR.wide / 2 + 0.006, trim = '#8a8f8c', casing: BufferGeometry[] = [...moulding([[0, 0], ...CASING], [-gap, 0, 0.06], [-gap, DOOR.high + 0.13, 0.06], [0, 0, 1], [-1, 0, 0], trim), ...moulding([[0, 0], ...CASING], [gap, 0, 0.06], [gap, DOOR.high + 0.13, 0.06], [0, 0, 1], [1, 0, 0], trim), ...moulding([[0, 0], ...CASING], [-gap - 0.126, DOOR.high + 0.006, 0.06], [gap + 0.126, DOOR.high + 0.006, 0.06], [0, 0, 1], [0, 1, 0], trim)];
  const frame = new Mesh(fuse([...casing, ...[-1, 1].map(s => bit(new BoxGeometry(0.03, DOOR.high, 0.17), trim, { at: [s * (DOOR.wide / 2 + 0.010), DOOR.high / 2, -0.01] }, 0.35)), bit(new BoxGeometry(DOOR.wide + 0.05, 0.03, 0.17), trim, { at: [0, DOOR.high + 0.010, -0.01] }, 0.35), ...nails]), stuff(room, { dirt: 0.14 }));
  let [pried, passer, drawn] = [0, -9, 0];
  front.overlay((to: Gate) => {
    const gone = front.burst > 0.1 ? 1 : pried; if (gone < 1) own.forEach(one => to.fill(one.poly, 0, 1 - gone));
    // 外を、だれかが通る。光の筋が、右から順に、ふっと途切れる
    if (passer > -2) { to.blur([passer, 0.95], [0.30, 0.95], 0.92); to.blur([passer + 0.05, 1.72], [0.13, 0.42], 0.9); }
    return area * (1 - gone) * 0.9 + (passer > -1.3 && passer < 1.3 ? 0.35 : 0);
  });
  return {
    all: [back.mesh, front.mesh, loose, frame] as Object3D[], gate: front.gate, front, loose, /** のぞき窓の真ん中 */ peek: [0.62, 0.13 + PEEK * STEP, 0.13] as Vector3Tuple,
    /** t は、彩蛋の時計（始まっていなければ負）。look は、指されている強さ */
    draw(dt: number, open: boolean, t: number, look: number, walker: number) {
      front.want(open); passer = open ? -9 : walker; const off = t < 0 ? 0 : ramp(0.35, 0.75, t) * (1 - ramp(3.9, 4.1, t)); pried = off > 0.4 ? 1 : 0;
      // はがすときは、ぐらついてから、下へ落ちる。戻すときは、押し当てて、3 回たたく
      const shake = t >= 0 && t < 0.4 ? Math.sin(t * 60) * 0.02 : t > 4.1 && t < 5 ? 0.012 * Math.max(0, Math.sin((t - 4.1) * 21)) : 0; loose.position.set(0, -2.6 * ramp(0.55, 1.05, t < 0 ? 0 : t) * (1 - ramp(3.7, 3.72, t)), -0.16 * off - shake); loose.rotation.z = -0.30 * off + 0.012 * look * Math.sin(performance.now() * 0.03); loose.visible = !(t > 1.05 && t < 3.7);
      const moving = (t >= 0 && t < 5) || passer > -2; if (moving) drawn += 1; front.tick(dt, moving ? drawn : 0); front.dress(room); back.tick(0);
    },
  };
}
