import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { part, weld } from '../forge';
import { dice, mix } from '../maths';
import { type Air, paint, TONE } from './cel';

const box = (w: number, h: number, d: number, tint: string, at: Vector3Tuple, turn?: Vector3Tuple) => part(new BoxGeometry(w, h, d), tint, { at, turn });
const pipe = (points: Vector3Tuple[], r: number, tint: string, many = 24) => part(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), many, r, 8), tint);

/** 看板と張り出しの多い、積み重なった街。霧の中なので、うすい灰色の濃淡だけ */
export function city(seed: number, { many = 30, wide = 3.4, from = -5, to = -26, tall = 4.6, tints = ['#b9c2cf', '#c9d0db', '#d6dce5'], signs = ['#dfe4eb', '#e6b7ae', '#c3cbd7'] }: { many?: number; wide?: number; from?: number; to?: number; tall?: number; tints?: string[]; signs?: string[] } = {}) {
  const all: BufferGeometry[] = [], r = (i: number, n: number) => dice(i, n, seed);
  for (let i = 0; i < many; i++) {
    const s = i % 2 ? 1 : -1, z = mix(from, to, Math.floor(i / 2) / (many / 2 - 1)), w = 1.1 + 1.3 * r(i, 1), d = 1.2 + 1.2 * r(i, 2), h = tall * (0.45 + 0.75 * r(i, 3)), x = s * (wide + w * 0.35 + 1.5 * r(i, 4) + Math.floor(i / 2) * 0.13), tint = tints[Math.floor(r(i, 5) * tints.length)];
    all.push(box(w, h, d, tint, [x, h / 2, z]));
    for (let k = 0; k < 5; k++) { const y = h * (0.16 + 0.18 * k + 0.08 * r(i * 9 + k, 6)); all.push(box(w * (0.55 + 0.55 * r(i * 9 + k, 7)), 0.06 + 0.10 * r(i * 9 + k, 8), d * 1.12, tints[k % tints.length], [x - s * 0.10 * r(i * 9 + k, 9), y, z + 0.06])); }
    for (let k = 0; k < 4; k++) { const tallSign = r(i * 7 + k, 10) > 0.5, sw = tallSign ? 0.20 : 0.52, sh = tallSign ? 0.80 : 0.30; all.push(box(sw, sh * (0.8 + 0.6 * r(i * 7 + k, 12)), 0.05, signs[Math.floor(r(i * 7 + k, 11) * signs.length)], [x - s * (w / 2 + sw * 0.4 - 0.18), h * (0.18 + 0.70 * r(i * 7 + k, 13)), z + d * (0.52 - 0.3 * r(i * 7 + k, 14))])); }
    if (r(i, 15) > 0.45) all.push(box(0.03, 0.9 * r(i, 16) + 0.3, 0.03, tints[0], [x + 0.2, h + 0.3, z])); if (r(i, 17) > 0.55) all.push(box(w * 0.35, 0.30, d * 0.35, tints[1], [x - 0.2, h + 0.15, z]));
  }
  // 通りを渡る、電線
  for (let i = 0; i < 7; i++) { const z = mix(from, to * 0.6, i / 6), y = tall * (0.52 + 0.36 * r(i, 20)); all.push(pipe([[-wide * 1.2, y + 0.5 * r(i, 21), z], [0, y - 0.35, z], [wide * 1.2, y + 0.5 * r(i, 22), z]], 0.012, tints[0], 14)); }
  return weld(all);
}

export function cone() {
  const band = (y: number) => new Color(y > 0.19 && y < 0.27 ? '#ffffff' : y > 0.07 && y < 0.13 ? '#ffffff' : '#ff5a1c');
  return weld([part(new CylinderGeometry(0.022, 0.125, 0.40, 40, 40, true).translate(0, 0.21, 0), (_, y) => band(y)), part(new CylinderGeometry(0.022, 0.022, 0.012, 20), '#ff5a1c', { at: [0, 0.413, 0] }), box(0.33, 0.028, 0.33, '#c93a10', [0, 0.014, 0])]);
}

/** 宙に浮く三角のかけら */
export function shards(many: number, seed: number, [w, h, d]: Vector3Tuple, tints: string[], size: [number, number]) {
  const spot: number[] = [], ink: number[] = [], c = new Color(), v = new Vector3(), turn = new Vector3();
  for (let i = 0; i < many; i++) {
    const r = (n: number) => dice(i, n, seed), s = mix(size[0], size[1], r(1) ** 3), at = [(r(2) - 0.5) * w, (r(3) - 0.5) * h, (r(4) - 0.5) * d], long = 0.7 + 0.9 * r(8); turn.set(r(5) * 6.28, r(6) * 6.28, r(7) * 6.28); c.set(tints[Math.floor(r(9) * tints.length)]);
    for (let k = 0; k < 3; k++) { const a = k * 2.094; v.set(Math.cos(a) * s * (k ? 1 : long), Math.sin(a) * s, 0).applyAxisAngle(new Vector3(1, 0, 0), turn.x).applyAxisAngle(new Vector3(0, 1, 0), turn.y).applyAxisAngle(new Vector3(0, 0, 1), turn.z); spot.push(v.x + at[0], v.y + at[1], v.z + at[2]); ink.push(c.r, c.g, c.b); }
  }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(ink), 3)); one.computeVertexNormals(); return one;
}

/** 植木鉢に見えるが、椅子の脚で歩く。押すと脚をしまって、ただの植木鉢のふりをする */
export function potted(air: Air) {
  const skin = paint(air, { thin: true }), pot = weld([part(new LatheGeometry([[0, 0], [0.115, 0], [0.160, 0.20], [0.182, 0.20], [0.182, 0.25], [0.150, 0.25], [0.140, 0.21], [0, 0.21]].map(p => new Vector2(...p as [number, number])), 36), '#c4583a'), part(new CylinderGeometry(0.142, 0.142, 0.01, 28), '#4a2c22', { at: [0, 0.225, 0] })]);
  const flower = weld([pipe([[0, 0.22, 0], [0.018, 0.36, 0.01], [-0.010, 0.50, 0], [0, 0.60, 0.02]], 0.013, '#3f7a4c'), ...[-1, 1].map(s => part(new SphereGeometry(1, 16, 10), '#4f935c', { at: [s * 0.085, 0.36, 0], turn: [0, 0, s * 0.7], size: [0.080, 0.026, 0.040] })), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return part(new SphereGeometry(1, 16, 12), i % 2 ? '#e8354a' : '#f4596a', { at: [Math.cos(a) * 0.105, 0.64 + Math.sin(a) * 0.105, 0.03], turn: [0, 0, a], size: [0.080, 0.045, 0.022] }); }), part(new SphereGeometry(1, 20, 14), '#ffb23a', { at: [0, 0.64, 0.045], size: [0.062, 0.062, 0.030] })]);
  const leg = weld([pipe([[0, 0, 0], [0.028, -0.10, 0.010], [0.012, -0.21, 0.022], [0.026, -0.30, 0.030]], 0.0145, '#6d4630'), part(new SphereGeometry(0.022, 12, 8), '#4b2f20', { at: [0.026, -0.305, 0.030] })]);
  const all = new Group(), body = new Group(), bloom = new Mesh(flower, skin), legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => { const one = new Group(), mesh = new Mesh(leg, skin); mesh.rotation.y = -Math.atan2(z, x); one.position.set(x * 0.068, 0.03, z * 0.068); one.add(mesh); body.add(one); return one; });
  body.add(new Mesh(pot, skin), bloom); all.add(body);
  /** walk：歩いた長さ、hide：植木鉢のふり（0〜1） */
  return { all, pose(walk: number, hide: number, time: number) { const up = 1 - hide; body.position.y = 0.29 * up + 0.012 * Math.abs(Math.sin(walk * 9)) * up; body.rotation.z = 0.05 * Math.sin(walk * 9) * up; legs.forEach((one, i) => { one.scale.setScalar(Math.max(0.001, up)); one.rotation.x = 0.42 * Math.sin(walk * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * up; }); bloom.rotation.set(0.10 * Math.sin(time * 0.9) * up + 0.16 * hide, 0.5 * Math.sin(time * 0.5) * up, 0.06 * Math.sin(walk * 9) * up); } };
}

/** 贈り物の箱と、中のぬいぐるみ */
export function present(air: Air) {
  const skin = paint(air), base = new Mesh(weld([box(0.36, 0.26, 0.36, '#f6f1ea', [0, 0.13, 0]), box(0.366, 0.262, 0.062, TONE.red, [0, 0.13, 0]), box(0.062, 0.262, 0.366, TONE.red, [0, 0.13, 0])]), skin);
  const loop = (s: number) => pipe([[0, 0, 0], [s * 0.05, 0.075, 0.01], [s * 0.125, 0.070, 0], [s * 0.105, 0.012, 0], [0, 0.004, 0]], 0.015, TONE.red), lid = new Mesh(weld([box(0.39, 0.060, 0.39, '#fffaf3', [0, 0.03, 0]), box(0.396, 0.062, 0.064, TONE.red, [0, 0.03, 0]), box(0.064, 0.062, 0.396, TONE.red, [0, 0.03, 0]), loop(1).translate(0, 0.06, 0), loop(-1).translate(0, 0.06, 0)]), skin);
  const doll = new Mesh(weld([part(new SphereGeometry(1, 26, 18), TONE.fur, { at: [0, 0.10, 0], size: [0.105, 0.095, 0.095] }), part(new SphereGeometry(1, 20, 14), TONE.fur, { at: [0, -0.03, 0], size: [0.080, 0.090, 0.070] }), ...[-1, 1].flatMap(s => [part(new SphereGeometry(1, 16, 14), TONE.fur, { at: [s * 0.050, 0.255, 0], turn: [0, 0, -s * 0.16], size: [0.027, 0.105, 0.018] }), part(new SphereGeometry(1, 12, 10), TONE.pink, { at: [s * 0.052, 0.250, 0.010], turn: [0, 0, -s * 0.16], size: [0.014, 0.078, 0.012] }), part(new SphereGeometry(1, 10, 8), TONE.ink, { at: [s * 0.038, 0.110, 0.086], size: [0.012, 0.016, 0.008] }), part(new ConeGeometry(0.024, 0.050, 4), TONE.red, { at: [s * 0.028, 0.020, 0.082], turn: [0, 0, s * Math.PI / 2] })]), part(new TorusGeometry(0.008, 0.004, 6, 12), TONE.gold, { at: [0, 0.020, 0.092] })]), skin), all = new Group();
  lid.position.y = 0.26; all.add(base, doll, lid);
  return { all, pose(open: number, time: number) { lid.position.set(0.30 * open, 0.26 + 0.42 * Math.sin(open * Math.PI) - 0.235 * open, 0.08 * open); lid.rotation.z = -1.95 * open; doll.position.y = mix(0.02, 0.36, open) + 0.012 * Math.sin(time * 3) * open; doll.rotation.y = 0.5 * Math.sin(time * 1.4) * open; doll.visible = open > 0.01; } };
}
