import type { Vector3Tuple } from 'three';
import { between, STAND, type Stance } from '../doll';
import { clamp, mix, ramp } from '../maths';
import { hop } from '../reel';

export type Pose = Stance & { sit?: number };
/** 彼女のしていること：場所（窓のまわりの座標）・向き・姿勢・手に持っているもの */
export interface Act { at: Vector3Tuple; turn: number; pose: Pose; hold?: 'phone' | 'play' | null }
/** その瞬間の様子。egg は、彩蛋の時計（始まっていなければ -1）、swap は、作品を替えてからの時計（秒） */
export interface Mind { time: number; calm: boolean; at(egg: string): number; look(egg: string): number; gaze: [number, number]; topic: number; call: boolean; swap: number }

const FRONT = Math.PI, flat: Vector3Tuple = [0, 0, 0], key = (t: number, rows: [number, number][]) => { let i = 0; while (i < rows.length - 1 && t > rows[i + 1][0]) i++; if (i >= rows.length - 1) return rows[rows.length - 1][1]; const [[a, x], [b, y]] = [rows[i], rows[i + 1]]; return mix(x, y, ramp(a, b, t)); };
const SIT: Pose = { ...STAND, hip: [0, 0.62, 0.02], lean: -0.04, feet: [[-0.11, 0.17, -0.44], [0.12, 0.15, -0.42]], heel: [0.1, -0.05], knee: [[0, 1, -0.6], [0, 1, -0.6]], hands: [[-0.33, 0.630, -0.08], [0.33, 0.630, -0.08]], elbow: [0.3, 0.3], wind: flat, sit: 1 };
const UP: Pose = { ...STAND, wind: flat, sit: 0 };
const blend = (a: Pose, b: Pose, t: number): Pose => ({ ...between(a, b, t), sit: mix(a.sit ?? 0, b.sit ?? 0, clamp(t)) });
/** 足をぶらぶらさせる */
const swing = (p: Pose, time: number, much = 1): Pose => { const [a, b] = [Math.sin(time * 2.1), Math.sin(time * 2.1 + 2.2)].map(n => n * 0.055 * much); return { ...p, feet: [[p.feet[0][0], p.feet[0][1] + Math.abs(a) * 0.5, p.feet[0][2] - a], [p.feet[1][0], p.feet[1][1] + Math.abs(b) * 0.5, p.feet[1][2] - b]], heel: [p.heel[0] + a * 3, p.heel[1] + b * 3] }; };
/** 小走り：phase が 1 進むと、2 歩 */
const stride = (phase: number, much = 1): Pose => { const w = phase * Math.PI * 2, s = Math.sin(w), c = Math.cos(w); return { ...UP, hip: [0, 0.70 + 0.030 * Math.abs(c) * much, 0], lean: 0.16 * much, feet: [[-0.09, 0.06 + 0.10 * Math.max(0, c) * much, -0.20 * s * much], [0.09, 0.06 + 0.10 * Math.max(0, -c) * much, 0.20 * s * much]], hands: [[-0.30, 0.74, 0.16 * s * much - 0.06], [0.30, 0.74, -0.16 * s * much - 0.06]], elbow: [0.5, 0.5], wind: [0, 0, 0.35 * much] }; };
/** マウスのほうを、少しだけ見る */
const watch = (p: Pose, [x, y]: [number, number], k = 1): Pose => ({ ...p, look: p.look - x * 0.30 * k, nod: p.nod + y * 0.14 * k });
const wave = (time: number, y = 1.10): Vector3Tuple => [0.40 + 0.055 * Math.sin(time * 5.2), y, -0.20];

/** 表紙：戸口から身を乗り出して、手招きする。k が進むと、部屋の中へ引っこむ。原点は、戸口の下の真ん中 */
export function peeking({ time, at, look, gaze }: Mind, k: number): Act {
  const t = at('glass'), beckon = Math.sin(time * 3.1), press = t < 0 ? 0 : ramp(0, 0.45, t) * (1 - ramp(4.3, 4.9, t)), idle: Pose = { ...UP, hip: [0.05, 0.69, -0.02], roll: 0.26 + 0.012 * Math.sin(time * 1.1), lean: 0.12, twist: -0.12, tip: 0.10 + 0.05 * Math.sin(time * 0.8), look: 0.04, nod: 0.02, hands: [[-0.40, 0.98, 0.02], [0.50, 1.02 + 0.045 * beckon, -0.34 + 0.05 * beckon]], elbow: [0.8, -0.2], feet: [[-0.15, 0.06, 0.05], [0.12, 0.06, -0.10]], toes: [0.5, 0.2] };
  const palm: Pose = { ...idle, lean: 0.30, hip: [0.05, 0.69, -0.10], hands: [[-0.40, 0.98, 0.02], [0.43, 1.06, -0.50]], nod: -0.02, elbow: [0.8, 0.1] }, p = watch(blend(idle, palm, press), gaze, 1 - press * 0.6), g = look('glass') * (1 - press); p.hands = [p.hands[0], [p.hands[1][0], p.hands[1][1] + 0.05 * g, p.hands[1][2] - 0.06 * g]];
  const away = ramp(0.04, 0.34, k); return { at: [0.10 + 0.95 * away, 0, 0.06 - 0.75 * away], turn: FRONT + 0.16 - 1.5 * away, pose: blend(p, stride(time * 1.7), away), hold: null };
}
/** 部屋へ走ってきて、腰かけに飛び乗る。k は、表紙からの道のり（0〜1） */
export function arriving(mind: Mind, k: number): Act {
  const sit = seated(mind), run = ramp(0.44, 0.80, k), jump = ramp(0.80, 0.97, k), x = mix(1.70, sit.at[0], run), z = mix(1.60, 0.98, run); if (k >= 0.97) return sit; const p = blend(stride(x * 2.4), sit.pose, jump), up = Math.sin(jump * Math.PI) * 0.20; p.hip = [p.hip[0], p.hip[1] + up, p.hip[2]]; p.feet = p.feet.map(([a, b, c]) => [a, b + up * 0.9, c]) as Pose['feet']; return { at: [x, 0, mix(z, sit.at[2], jump)], turn: mix(FRONT / 2 * 1.02 + FRONT * 0, sit.turn, ramp(0.76, 0.90, k)), pose: p, hold: null };
}
/** 履歴：腰かけで足をぶらぶら。写真を指されると、そちらを見る。戸棚が開くと、飛んでいって閉める */
export function seated({ time, at, gaze, topic, calm }: Mind): Act {
  const t = at('closet'), hello = 0.5 + 0.5 * Math.sin(time * 0.35), base = swing({ ...SIT, tip: 0.07 * Math.sin(time * 0.7), look: -0.10 }, time), high: Pose = { ...base, hands: [base.hands[0], wave(time, 1.04)], elbow: [0.3, 0.2] }, see: Pose = { ...base, look: -0.52, tip: -0.08, nod: 0.06, hands: [[-0.42, 0.92, -0.16], base.hands[1]], elbow: [0.4, 0.3] }, idle = watch(topic >= 0 ? see : blend(base, high, ramp(0.62, 0.80, hello)), gaze, topic >= 0 ? 0.2 : 1), home: Act = { at: [-0.98, 0, 0.36], turn: FRONT - 0.12, pose: idle, hold: null };
  if (t < 0) return home;
  const HIDE: Pose = { ...UP, hands: [[-0.16, 0.70, 0.17], [0.16, 0.70, 0.17]], elbow: [0.6, 0.6], tip: 0.16 + 0.05 * Math.sin(time * 1.6), look: -0.10, lean: -0.05, hip: [0, 0.70, 0] }; if (calm) return { at: [-1.98, 0, 0.92], turn: FRONT - 0.10, pose: HIDE, hold: null };
  // 気づく → 飛び降りる → 走る → 背中で閉める → とぼける → 戻る
  const x = key(t, [[0, -0.98], [1.45, -0.98], [2.0, -1.98], [5.0, -1.98], [5.55, -0.98]]), down = ramp(1.05, 1.42, t) * (1 - ramp(5.7, 6.1, t)), run = clamp(ramp(1.35, 1.5, t) * (1 - ramp(1.98, 2.12, t)) + ramp(4.98, 5.1, t) * (1 - ramp(5.55, 5.7, t))), hide = ramp(2.0, 2.25, t) * (1 - ramp(4.95, 5.1, t)), back = t > 4 ? -1 : 1, spy: Pose = { ...base, look: 0.62, nod: 0.36, tip: 0.10 }, first = blend(idle, spy, ramp(0.40, 0.70, t) * (1 - ramp(5.4, 5.8, t))), leap = Math.sin(clamp(ramp(1.02, 1.42, t)) * Math.PI) * 0.12 + Math.sin(ramp(5.68, 6.1, t) * Math.PI) * 0.16;
  let p = blend(first, UP, down); p = blend(p, stride(x * 2.6), run); p = blend(p, HIDE, hide); p.hip = [p.hip[0], p.hip[1] + leap - 0.03 * hop(t, 2.12, 2.4), p.hip[2]]; p.feet = p.feet.map(([a, b, c]) => [a, b + leap, c]) as Pose['feet']; return { at: [x, 0, mix(0.36, 0.94, down)], turn: FRONT - 0.12 * (1 - hide) + run * 1.42 * back, pose: p, hold: null };
}
/** 作品：腰かけの右の端で、カーテンの尾を持っている。作品が替わると、引いて、また開ける */
export function drawing({ time, at, look, gaze, swap }: Mind): Act {
  const t = at('curtain'), pull = Math.max(swap < 1.1 ? hop(swap, 0.0, 1.0) : 0, t < 0 ? 0 : hop(t, 2.0, 3.4)), fear = t < 0 ? 0 : ramp(0.5, 0.9, t) * (1 - ramp(2.3, 2.7, t)), turned = 0.5 + 0.5 * Math.sin(time * 0.42 + 0.6), base = swing({ ...SIT, twist: -0.06, look: mix(-0.46, 0.16, ramp(0.62, 0.86, turned)), tip: 0.06, hands: [[-0.17, 0.66, -0.25], [0.31, 1.08 + 0.05 * look('curtain'), 0.03]], elbow: [0.3, 0.5] }, time, 0.8);
  const tug: Pose = { ...base, twist: -0.20, roll: -0.10, look: -0.10, hands: [[-0.30, 0.96, -0.30], [0.10, 1.04, -0.30]], elbow: [0.5, 0.6] }, stare: Pose = { ...base, twist: 0.30, look: 0.62, tip: 0.02, hands: [[-0.12, 0.80, -0.26], [0.14, 0.80, -0.26]] }; return { at: [0.22, 0, 0.47], turn: FRONT - 0.62, pose: watch(blend(blend(base, stare, fear), tug, pull), gaze, 0.5 * (1 - fear)), hold: null };
}
/** 分析：敷物に腹ばいで、携帯機を遊んでいる。札のないカセットが滑り出ると、つかまえて、差し出す。左右を返した部屋なので、x も返る */
export function lying({ time, at, gaze }: Mind): Act {
  const t = at('blank'), k = t < 0 ? 0 : ramp(0.9, 1.4, t) * (1 - ramp(5.6, 6.1, t)), kick = (i: number) => Math.sin(time * 2.3 + i * 2.6), low: Pose = { ...STAND, hip: [0, 0.165, 0.10], lean: 1.24, twist: 0, roll: 0, hands: [[-0.135, 0.245, -0.93], [0.135, 0.245, -0.93]], elbow: [0.9, 0.9], feet: [[-0.10, 0.44 + 0.07 * kick(0), 0.52 + 0.07 * kick(0)], [0.10, 0.44 + 0.07 * kick(1), 0.52 + 0.07 * kick(1)]], knee: [[0, -1, 0.3], [0, -1, 0.3]], heel: [-1.4, -1.4], toes: [0, 0], nod: -0.86, tip: 0.05 * Math.sin(time * 0.9), look: 0, wind: flat, sit: 0 };
  const show: Pose = { ...low, nod: -1.18, tip: 0.14, hands: [[-0.16, 0.22, -0.92], [0.30, 0.52, -0.88]], elbow: [0.9, 0.4] }; return { at: [-1.36, 0, 1.04], turn: FRONT + 0.92, pose: watch(blend(low, show, k), gaze, 0.5), hold: 'play' };
}
/** 連絡先：夜。画面の明かりに照らされて、電話を見ている。写真を撮るときは、腕をいっぱいに伸ばす */
export function texting({ time, at, gaze, call, look }: Mind): Act {
  const t = at('selfie'), k = t < 0 ? 0 : ramp(0.1, 0.6, t) * (1 - ramp(4.6, 5.2, t)), type = 0.008 * Math.sin(time * 9) * (Math.sin(time * 1.3) > -0.2 ? 1 : 0), base = swing({ ...SIT, hands: [[-0.085, 0.86 + type, -0.30], [0.085, 0.86 - type, -0.30]], elbow: [0.15, 0.15], nod: 0.24 - 0.16 * look('selfie'), tip: 0.06 * Math.sin(time * 0.6), look: 0 }, time, 0.7), hail: Pose = { ...base, nod: -0.02, look: -0.34, tip: -0.10, hands: [[-0.42 - 0.05 * Math.sin(time * 7), 1.10, -0.18], [0.085, 0.84, -0.28]], elbow: [0.4, 0.15] }, pose: Pose = { ...base, nod: -0.10, look: 0.30, tip: 0.24, lean: -0.08, hands: [[-0.30, 0.98, -0.24], [0.36, 1.16, -0.36]], elbow: [0.5, 0.3] };
  return { at: [-0.98, 0, 0.36], turn: FRONT - 0.10, pose: watch(blend(call ? hail : base, pose, k), gaze, call ? 0.3 : 0.4 * (1 - k)), hold: 'phone' };
}
/** お礼：画面のガラスのすぐ内側まで来て、手を振る。k は、部屋から机までの道のり */
export function closing(mind: Mind, k: number): Act {
  const { time, at, gaze } = mind, seat = texting(mind), t = at('tap'), stand = ramp(0.04, 0.20, k), walk = ramp(0.16, 0.62, k), near = ramp(0.60, 0.74, k), press = t < 0 ? 0 : ramp(0.05, 0.35, t) * (1 - ramp(4.4, 4.9, t)), z = mix(mix(0.36, 0.95, stand), 4.55, walk), x = mix(-0.98, -0.02, walk);
  const bye: Pose = { ...UP, hands: [[-0.26, 0.72, -0.12], wave(time, 1.16)], elbow: [0.2, 0.3], tip: 0.10 * Math.sin(time * 1.2), lean: 0.06 }, tap: Pose = { ...bye, lean: 0.24, hands: [[-0.20, 0.96, -0.36], [0.24 - gaze[0] * 0.10, 1.16 - gaze[1] * 0.06, -0.46]], tip: 0.12, look: 0, nod: -0.04 }; let p = blend(seat.pose, UP, stand); p = blend(p, stride(z * 1.05, 0.8), clamp(ramp(0.18, 0.26, k) * (1 - near))); p = blend(p, blend(watch(bye, gaze, 0.8), tap, press), near); return { at: [x, 0, z], turn: FRONT, pose: p, hold: null };
}
/** 履歴の写真 4 枚と、自撮りの 1 枚。どれも、部屋の外の、色紙の前で撮った */
export const SNAPS: { ground: string; turn: number; pose: Pose; hold: Act['hold']; zoom: number; y: number }[] = [
  { ground: '#f9b9ac', turn: FRONT - 0.18, pose: { ...UP, tip: 0.14, hands: [[-0.28, 0.72, -0.10], [0.36, 1.16, -0.22]], elbow: [0.4, 0.3] }, hold: null, zoom: 1, y: 0.98 },
  { ground: '#a9d6f2', turn: FRONT + 0.24, pose: { ...UP, tip: 0.26, look: 0.12, nod: -0.04, hands: [[-0.20, 0.72, -0.22], [0.13, 0.90, -0.33]], elbow: [0.4, 0.2] }, hold: null, zoom: 1, y: 0.98 },
  { ground: '#cdb2e6', turn: FRONT + 0.06, pose: { ...UP, nod: 0.20, tip: 0.04, hands: [[-0.135, 0.86, -0.31], [0.135, 0.86, -0.31]], elbow: [0.25, 0.25] }, hold: 'play', zoom: 0.94, y: 0.94 },
  { ground: '#f6cf86', turn: FRONT - 0.28, pose: { ...UP, look: -0.06, tip: -0.10, lean: -0.03, hands: [[-0.40, 1.06, -0.16], [0.30, 0.80, 0.00]], elbow: [0.6, 1.0] }, hold: null, zoom: 1, y: 0.98 },
  { ground: '#8f79c4', turn: FRONT - 0.10, pose: { ...UP, tip: 0.20, look: 0.05, hands: [[-0.30, 1.02, -0.20], [0.38, 1.10, -0.30]], elbow: [0.5, 0.3] }, hold: null, zoom: 1.02, y: 1.00 },
];
