import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { clay } from '../clay';
import { grid, loose, part, weld } from '../forge';
import { clamp, mix, ramp } from '../maths';
import { type Air, HUES, paint, pens } from './gouache';

const { fur: FUR, navy: NAVY, blue: BLUE, leather: LEATHER, bark: BARK, yellow: YELLOW, gem: GEM, cream: CREAM, gold: GOLD } = HUES;

/** 標志と同じ、雲のように丸いうさぎ。耳に見えるのは、髪飾りの、藍色のリボン。前は +z、足もとが原点、頭のてっぺんまでが約 0.92 */
export async function closet(rest: () => Promise<void>) {
  const head = await clay([{ a: [0, 0.70, 0], r: 0.235, size: [1.18, 0.93, 1], color: FUR }, { a: [0.120, 0.650, 0.115], r: 0.108, color: FUR, twin: true, k: 0.09 }], 0.0125, rest);
  const body = await clay([{ a: [0, 0.175, 0], b: [0, 0.44, 0], r: 0.160, r2: 0.112, color: FUR }, { a: [0.080, 0.036, 0.060], r: 0.064, size: [0.9, 0.62, 1.35], color: FUR, twin: true, k: 0.03 }, { a: [0, 0.150, -0.165], r: 0.062, color: FUR, k: 0.02 }], 0.0135, rest);
  // 前掛け：革を巻いて、うしろで留める。帯とポケット付き
  const ring = [[0.176, 0.075], [0.181, 0.150], [0.176, 0.230], [0.160, 0.310], [0.138, 0.385]].map(([r, y]) => new Vector2(r, y)), hip = 0.162;
  const apron = weld([part(new LatheGeometry(ring, 34, -1.9, 3.8), LEATHER), part(new TorusGeometry(hip, 0.0135, 8, 40).rotateX(Math.PI / 2), BARK, { at: [0, 0.300, 0] }), part(new BoxGeometry(0.120, 0.080, 0.026), '#c98a52', { at: [0, 0.200, 0.180] }), part(new BoxGeometry(0.126, 0.026, 0.030), BARK, { at: [0, 0.238, 0.182] }), part(new SphereGeometry(0.0095, 10, 8), GOLD, { at: [0, 0.230, 0.199] }), part(new BoxGeometry(0.034, 0.040, 0.016), GOLD, { at: [0, 0.300, 0.162] })]);
  const tie = weld([part(await clay([{ a: [0.030, 0, 0], b: [0.082, 0, 0], r: 0.020, r2: 0.046, size: [1, 1, 0.5], color: YELLOW, twin: true, k: 0.01 }], 0.008, rest).then(loose), YELLOW, { size: [1, 1, 0.55] }), part(new SphereGeometry(0.026, 16, 12), GEM, { at: [0, -0.004, 0.022], size: [0.86, 1.18, 0.8] }), part(new SphereGeometry(0.006, 8, 6), '#ffffff', { at: [-0.007, 0.008, 0.042] })]);
  // 髪飾り：頭のまわりの帯と、結び目
  const band = grid((u, v) => { const a = (u - 0.5) * 3.5, z = 0.062 + (v - 0.5) * 0.074, k = Math.sqrt(1 - (z / 0.235) ** 2) * 1.035 + 0.012 * Math.sin(v * Math.PI); return [0.277 * k * Math.sin(a), 0.70 + 0.2186 * k * Math.cos(a), z]; }, 40, 6, (_, v) => (Math.abs(v - 0.5) < 0.1 ? BLUE : NAVY));
  const knot = weld([part(new SphereGeometry(0.050, 20, 14), NAVY, { size: [1.18, 0.80, 1] }), part(new TorusGeometry(0.044, 0.006, 6, 20), BLUE, { turn: [0, 1.25, 0], at: [-0.018, 0, 0] }), part(new TorusGeometry(0.044, 0.006, 6, 20), BLUE, { turn: [0, 1.25, 0], at: [0.020, 0, 0] })]);
  const ear = grid((u, v) => { const s = u * 2 - 1, w = 0.024 * (1 - v) + 0.088 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.03 + 0.97 * Math.pow(v, 0.76))), 0.86); return [s * w, v * 0.50, 0.021 * Math.cos(s * Math.PI * 1.5) * (1 - v * 0.7)]; }, 26, 26, (u, v) => { const s = Math.abs(u * 2 - 1); return v > 0.86 ? '#a9604c' : v > 0.72 && s > 0.3 ? '#5b3a62' : s < 0.10 || Math.abs(s - 0.64) < 0.08 ? BLUE : NAVY; });
  // 目：ばってんに縫った、藍色のボタン
  const eye = weld([part(new CylinderGeometry(0.0365, 0.0385, 0.015, 26).rotateX(Math.PI / 2), NAVY), part(new TorusGeometry(0.0350, 0.0062, 8, 28), BLUE, { at: [0, 0, 0.006] }), ...[-1, 1].map(s => part(new BoxGeometry(0.041, 0.0088, 0.006), CREAM, { at: [0, 0, 0.0095], turn: [0, 0, s * 0.785] }))]);
  const sleeve = part(new CylinderGeometry(0.044, 0.040, 1, 16).translate(0, 0.5, 0), FUR), hand = new SphereGeometry(0.052, 18, 14);
  // 目は、できあがった顔の表面に、縫い付ける
  const skin = head.getAttribute('position'), [ex, ey] = [0.104, 0.682]; let face = 0; for (let i = 0; i < skin.count; i++) if (Math.hypot(skin.getX(i) - ex, skin.getY(i) - ey) < 0.030) face = Math.max(face, skin.getZ(i));
  return { at: [ex, ey, face] as const, head, body, apron, tie, band, knot, ear, eye, sleeve, hand: part(hand, FUR) };
}
export type Closet = Awaited<ReturnType<typeof closet>>;

const UP = new Vector3(0, 1, 0), q = new Quaternion(), d = new Vector3(), REST = [new Vector3(-0.185, 0.215, 0.075), new Vector3(0.185, 0.215, 0.075)];
export interface Pose { turn?: number; nod?: number; tilt?: number; /** 手の届く先（体を基準にした場所）。なければ、わきに下ろす */ hands?: [Vector3 | null, Vector3 | null]; /** 耳のリボンの、傾きと曲がり */ perk?: number; droop?: number; /** 目を閉じる（1 で閉じきる） */ shut?: number; breath?: number }

export function rabbit(kit: Closet, sky: Air) {
  const soot = { value: 0 }, bends = [{ value: 0.2 }, { value: -0.4 }], speed = [0, 0], fur = pens(sky, { grain: 5, rag: 0.34, soot }), gear = pens(sky, { grain: 9, rag: 0.26, soot, thick: 0.0012 }), cloth = pens(sky, { grain: 8, rag: 0.20, thin: false, soot, thick: 0.0011 });
  const all = new Group(), body = new Group(), neck = new Group(), head = new Group(), eyes = [0, 1].map(() => new Group()), ears = [0, 1].map(() => new Group()), arms = [0, 1].map(i => ({ sleeve: fur(kit.sleeve), hand: fur(kit.hand), from: new Vector3((i ? 1 : -1) * 0.118, 0.415, 0.010), at: REST[i].clone() }));
  const tie = gear(kit.tie), apron = new Mesh(kit.apron, paint(sky, { grain: 9, rag: 0.26, thin: true, soot })); tie.position.set(0, 0.488, 0.122); tie.rotation.x = -0.22; body.add(fur(kit.body), apron, gear(kit.apron).children[1], tie, ...arms.flatMap(one => [one.sleeve, one.hand]));
  const band = new Mesh(kit.band, paint(sky, { grain: 9, rag: 0.18, thin: true, soot })), knot = cloth(kit.knot); knot.position.set(0, 0.930, 0.062); head.add(fur(kit.head), band, knot);
  eyes.forEach((one, i) => { const s = i ? 1 : -1, [x, y, z] = kit.at; one.position.set(s * x, y, z - 0.004); one.rotation.set(0.06, s * 0.44, 0); one.add(new Mesh(kit.eye, paint(sky, { grain: 9, rag: 0.06 }))); head.add(one); });
  ears.forEach((one, i) => { const s = i ? 1 : -1, look = { grain: 7, rag: 0.22, thin: true, bend: bends[i], reach: 0.5, root: 0.05, soot }; one.position.set(s * 0.018, 0.935, 0.062 - i * 0.012); one.add(new Mesh(kit.ear, paint(sky, look))); const rim = pens(sky, { ...look, thin: false, thick: 0.0012 })(kit.ear).children[1]; one.add(rim); one.scale.setScalar(1.04); head.add(one); });
  neck.position.y = 0.50; head.position.y = -0.50; neck.add(head); body.add(neck); all.add(body);
  return {
    all, head, neck, soot,
    pose({ turn = 0, nod = 0, tilt = 0, hands = [null, null], perk = 0, droop = 0, shut = 0, breath = 1 }: Pose, time: number, dt: number, seed = 0) {
      const b = Math.sin(time * 1.6 + seed) * breath; body.scale.set(1 - 0.006 * b, 1 + 0.010 * b, 1 - 0.006 * b); neck.rotation.set(nod + 0.014 * b, turn, tilt);
      ears.forEach((one, i) => { const s = i ? 1 : -1, goal = mix(mix(i ? 0.52 : 0.16, -s * 0.10, perk), s * 2.1, droop) + 0.06 * Math.sin(time * 1.25 + i * 1.7 + seed) + tilt * 0.8; one.rotation.z = -(i ? mix(0.62, 0.30, perk) : mix(-0.10, -0.26, perk)) * (1 + droop * 0.6); if (dt <= 0 || dt > 0.049) { bends[i].value = goal; speed[i] = 0; return; } speed[i] += ((goal - bends[i].value) * 150 - speed[i] * 9) * dt; bends[i].value += speed[i] * dt; });
      const wink = Math.max(shut, ramp(0.975, 0.99, Math.sin(time * 0.83 + seed * 3)) ); eyes.forEach(one => { one.scale.y = Math.max(0.10, 1 - 0.9 * wink); });
      arms.forEach((one, i) => { const goal = hands[i] ?? REST[i]; if (dt <= 0) one.at.copy(goal); else one.at.lerp(goal, 1 - Math.exp(-dt * 16)); d.copy(one.at).sub(one.from); const long = clamp(d.length(), 0.05, 0.50); d.normalize(); one.sleeve.position.copy(one.from); one.sleeve.quaternion.copy(q.setFromUnitVectors(UP, d)); one.sleeve.scale.set(1, long, 1); one.hand.position.copy(one.from).addScaledVector(d, long); });
    },
  };
}
export type Rabbit = ReturnType<typeof rabbit>;
