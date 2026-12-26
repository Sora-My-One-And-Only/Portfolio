import { BufferGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, type Material, SphereGeometry, TorusGeometry } from 'three';
import { clay, type Lump } from '../clay';
import { grid, loose, part, weld } from '../forge';
import { mix } from '../maths';

/** 足の運び。1 で 1 周。late は、前左・前右・後左・後右の、ずれ */
interface Gait { duty: number; reach: number; lift: number; late: [number, number, number, number]; /** 1 周で進む長さ（m）と、かかる時間（秒） */ stride: number; beat: number }
export const WALK: Gait = { duty: 0.62, reach: 0.40, lift: 0.13, late: [0.25, 0.75, 0, 0.5], stride: 1.55, beat: 1.12 };
export const GALLOP: Gait = { duty: 0.27, reach: 0.66, lift: 0.34, late: [0.50, 0.66, 0.02, 0.16], stride: 5.2, beat: 0.50 };
const [UP, LOW, THIGH, GASKIN, SHANK, HOOF] = [0.47, 0.40, 0.34, 0.42, 0.41, 0.13];

/** 2 本の棒を、根もとから的まで曲げてつなぐ。bend が 1 なら、ふしが前へ出る。返すのは、下向きから前へ測った、2 本の角度 */
function reachTo(z: number, y: number, a: number, b: number, bend: number): [number, number] {
  const d = Math.min(a + b - 0.002, Math.max(Math.abs(a - b) + 0.01, Math.hypot(z, y))), base = Math.atan2(z, -y), open = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * bend, one = base + open, [kz, ky] = [Math.sin(one) * a, -Math.cos(one) * a], [tz, ty] = [Math.sin(base) * d, -Math.cos(base) * d];
  return [one, Math.atan2(tz - kz, -(ty - ky))];
}

/** 馬の形。前が +z、横が x。胴・首と頭・足は、別の部品で、つけ根で重なる */
export async function stable(rest: () => Promise<void>) {
  const W = '#ffffff';
  const trunk: Lump[] = [
    { a: [0, 1.19, 0.36], b: [0, 1.17, -0.20], r: 0.255, r2: 0.258, color: W, k: 0.12 }, { a: [0, 1.22, -0.20], b: [0, 1.27, -0.58], r: 0.240, r2: 0.222, color: W, k: 0.12 },
    { a: [0.09, 1.13, 0.50], r: 0.185, color: W, k: 0.12, twin: true }, { a: [0.085, 1.25, -0.64], r: 0.190, color: W, k: 0.12, twin: true }, { a: [0.075, 1.12, -0.74], r: 0.140, color: W, k: 0.12, twin: true }, { a: [0, 1.42, 0.32], b: [0, 1.36, 0.02], r: 0.090, r2: 0.07, color: W, k: 0.16 },
    { a: [0, 1.27, 0.44], b: [0, 1.39, 0.60], r: 0.215, r2: 0.170, color: W, k: 0.12 },
    { a: [0.13, 0.98, 0.44], r: 0.115, color: W, k: 0.10, twin: true }, { a: [0.14, 0.99, -0.60], r: 0.150, color: W, k: 0.10, twin: true } ];
  const top: Lump[] = [
    { a: [0, 0, 0], b: [0, 0.33, 0.26], r: 0.200, r2: 0.152, color: W, k: 0.10 }, { a: [0, 0.33, 0.26], b: [0, 0.61, 0.40], r: 0.152, r2: 0.118, color: W, k: 0.08 },
    { a: [0, 0.63, 0.44], r: 0.116, color: W, k: 0.06 }, { a: [0.020, 0.50, 0.53], r: 0.108, color: W, k: 0.06, twin: true }, { a: [0, 0.54, 0.54], b: [0, 0.275, 0.80], r: 0.092, r2: 0.066, color: W, k: 0.06 }, { a: [0, 0.250, 0.825], r: 0.072, size: [0.95, 0.9, 1], color: W, k: 0.05 }, { a: [0, 0.36, 0.62], b: [0, 0.225, 0.775], r: 0.056, r2: 0.040, color: W, k: 0.05 } ];
  const body = await clay(trunk, 0.036, rest), head = weld([loose(await clay(top, 0.028, rest)), ...[-1, 1].map(s => loose(part(new ConeGeometry(0.036, 0.16, 6), W, { at: [0.062 * s, 0.785, 0.42], turn: [0.10, 0, -0.16 * s] })))]);
  const joint = (r: number, y: number) => part(new SphereGeometry(r, 9, 7), W, { at: [0, y, 0] });
  const limb = (a: number, b: number, long: number) => weld([part(new CylinderGeometry(b, a, long, 9, 1), W, { at: [0, -long / 2, 0], turn: [Math.PI, 0, 0] }), joint(a, 0), joint(b, -long)]);
  const foot = weld([part(new CylinderGeometry(0.036, 0.040, 0.10, 8), W, { at: [0, -0.045, 0.012], turn: [-0.35, 0, 0] }), part(new CylinderGeometry(0.042, 0.064, 0.075, 10), '#2a1512', { at: [0, -0.115, 0.038] })]);
  // たてがみ：首の上に、ばらばらの長さの房が、片側へ垂れる
  const lock = (i: number, n: number) => { const t = i / (n - 1), [y, z] = [0.08 + 0.64 * t, -0.13 + 0.45 * t], long = 0.25 + 0.10 * Math.sin(i * 2.7) - 0.07 * t; return grid((u, v) => [0.035 + 0.075 * v + 0.02 * Math.sin(i), y - long * v * (0.8 + 0.2 * v) + 0.045 * (1 - v), z + (u - 0.5) * 0.115 * (1 - v * 0.92) - 0.085 * v], 2, 4, () => W); };
  const mane = weld([...Array.from({ length: 11 }, (_, i) => loose(lock(i, 11))), loose(part(new ConeGeometry(0.042, 0.20, 5), W, { at: [0, 0.67, 0.555], turn: [2.35, 0, 0] }))]);
  const tail = weld([-1, 0, 1, 2].map(i => loose(grid((u, v) => [(u - 0.5) * 0.11 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.16)) + i * 0.022, -0.70 * v * (1 - 0.06 * i), -0.16 * Math.sin(v * 2.4) - 0.04 * i * v + (u - 0.5) * 0.10 * (1 - v)], 3, 8, () => W))));
  // 鞍・毛布・寝袋・あぶみ
  const tack = weld([
    loose(grid((u, v) => { const a = (u - 0.5) * 2.7; return [Math.sin(a) * 0.325, 1.20 + Math.cos(a) * 0.30 * (1 + 0.02 * Math.cos(a)), 0.16 - 0.60 * v]; }, 12, 2, (_, v) => (v < 0.5 ? '#c4141b' : '#8a1d12'))),
    loose(grid((u, v) => { const a = (u - 0.5) * 1.9, z = v * 2 - 1; return [Math.sin(a) * 0.345, 1.215 + Math.cos(a) * 0.315 + 0.075 * z * z * Math.cos(a), -0.10 - 0.25 * z]; }, 10, 6, () => '#23100c')),
    loose(part(new CylinderGeometry(0.018, 0.026, 0.11, 7), '#23100c', { at: [0, 1.63, 0.15], turn: [0.2, 0, 0] })), loose(part(new CylinderGeometry(0.075, 0.075, 0.56, 10), '#f3efe6', { at: [0, 1.60, -0.43], turn: [0, 0, Math.PI / 2] })),
    ...[-1, 1].flatMap(s => [loose(part(new CylinderGeometry(0.012, 0.012, 0.42, 5), '#23100c', { at: [0.335 * s, 1.08, -0.02] })), loose(part(new TorusGeometry(0.055, 0.013, 5, 10), '#23100c', { at: [0.335 * s, 0.86, -0.02], turn: [0, Math.PI / 2, 0] }))]) ]);
  const bridle = weld([loose(part(new TorusGeometry(0.092, 0.012, 5, 14), '#23100c', { at: [0, 0.365, 0.715], turn: [0.80, 0, 0] })), ...[-1, 1].flatMap(s => [loose(part(new CylinderGeometry(0.009, 0.009, 0.32, 4), '#23100c', { at: [0.105 * s, 0.50, 0.60], turn: [-0.72, 0, 0] })), loose(part(new CylinderGeometry(0.008, 0.008, 0.80, 4), '#23100c', { at: [0.12 * s, 0.300, 0.38], turn: [1.38, 0, 0] }))])]);
  const eye = weld([-1, 1].map(s => part(new SphereGeometry(0.017, 7, 6), '#0c0707', { at: [0.112 * s, 0.575, 0.565] })));
  await rest();
  const legs = { up: limb(0.088, 0.054, UP), low: limb(0.052, 0.036, LOW), thigh: limb(0.155, 0.098, THIGH), gaskin: limb(0.096, 0.050, GASKIN), shank: limb(0.050, 0.037, SHANK), foot };

  /** 1 頭。coat は毛、hair はたてがみ、gear は鞍など */
  return (coat: Material, hair: Material, gear: Material, saddled = true) => {
    const root = new Group(), frame = new Group(), crest = new Group(), dock = new Group(), put = (shape: BufferGeometry, m: Material, to: Group) => { const one = new Mesh(shape, m); to.add(one); return one; };
    root.add(frame); frame.add(crest, dock); put(body, coat, frame); crest.position.set(0, 1.30, 0.52); put(head, coat, crest); put(mane, hair, crest); put(eye, hair, crest); dock.position.set(0, 1.32, -0.86); put(tail, hair, dock); if (saddled) { put(tack, gear, frame); put(bridle, gear, crest); }
    const chain = (at: [number, number, number], parts: [BufferGeometry, number][]) => { let to: Group = frame; const joints: Group[] = []; let spot: [number, number, number] = at; for (const [shape, long] of parts) { const g = new Group(); g.position.set(...spot); to.add(g); put(shape, shape === legs.foot ? gear : coat, g); joints.push(g); to = g; spot = [0, -long, 0]; } return joints; };
    const front = [1, -1].map(s => chain([0.145 * s, 1.00, 0.44], [[legs.up, UP], [legs.low, LOW], [legs.foot, HOOF]])), hind = [1, -1].map(s => chain([0.150 * s, 1.06, -0.60], [[legs.thigh, THIGH], [legs.gaskin, GASKIN], [legs.shank, SHANK], [legs.foot, HOOF]]));
    /** 足先の場所（前が正・上が正）と、浮いている割合 */
    const step = (gait: Gait, u: number): [number, number, number] => { u -= Math.floor(u); if (u < gait.duty) return [mix(gait.reach, -gait.reach, u / gait.duty), 0, 0]; const s = (u - gait.duty) / (1 - gait.duty), e = s * s * (3 - 2 * s); return [mix(-gait.reach, gait.reach, e), gait.lift * Math.sin(Math.PI * s) ** 1.2, Math.sin(Math.PI * s)]; };
    const turn = (g: Group, angle: number, above = 0) => { g.rotation.x = -(angle - above); };
    return {
      root, frame, crest, dock,
      /** 歩く・駆ける。u は、足の運びの進み具合。amount が 0 なら、立ち止まる */
      go(gait: Gait, u: number, amount = 1) {
        const fast = gait === GALLOP, bob = Math.sin(u * Math.PI * 2 * (fast ? 1 : 2) + 0.6); frame.position.y = bob * (fast ? 0.085 : 0.016) * amount - (fast ? 0.03 : 0); frame.rotation.x = (fast ? 0.075 * Math.sin(u * Math.PI * 2 + 2.3) : 0) * amount;
        crest.rotation.x = (fast ? 0.34 + 0.14 * Math.sin(u * Math.PI * 2 + 0.4) : 0.05 + 0.045 * Math.sin(u * Math.PI * 4 + 1.6)) * amount; dock.rotation.x = fast ? 1.12 - 0.14 * bob : 0.12; dock.rotation.z = 0.14 * Math.sin(u * Math.PI * (fast ? 2 : 1));
        front.forEach(([a, b, c], i) => { const [z, y, up] = step(gait, u + gait.late[i]), [one, two] = reachTo(z * amount * 0.92 + 0.03, -(1.00 - HOOF) - frame.position.y * 0.6 + y * amount, UP, LOW, up > 0 ? 1 : 0.35); turn(a, one); turn(b, two, one); turn(c, 0.12 - up * 1.1 * amount, two); });
        hind.forEach(([t, a, b, c], i) => { const [z, y, up] = step(gait, u + gait.late[i + 2]), hip = 0.42 + (z * 0.50 + up * 0.22) * amount, [sz, sy] = [Math.sin(hip) * THIGH, -Math.cos(hip) * THIGH], [one, two] = reachTo(z * amount * 0.95 - 0.05 - sz, -(1.06 - HOOF) - frame.position.y * 0.6 + y * amount - sy, GASKIN, SHANK, -1); turn(t, hip); turn(a, one, hip); turn(b, two, one); turn(c, 0.10 - up * 0.9 * amount, two); });
      },
    };
  };
}
export type Horse = ReturnType<Awaited<ReturnType<typeof stable>>>;
