import { clamp, mix } from '../maths';

/** 網の細かさ：環（背中のまんなかから、口の縁まで）・扇・くちびるの丸み */
export const RINGS = 40, ARMS = 96, LIP = 7, ROWS = RINGS + 1 + LIP;
export type V3 = [number, number, number];
/** 角の丸い箱（at はまんなか、half は半分の大きさ） */
export interface Lump { at: V3; half: V3; round: number }
/** 包まれるものの、おおよその形と、口の開きかた。長さは m、向きは x が右・y が上・z が手前 */
export interface Wrap {
  lumps: Lump[]; /** かたまりどうしのつなぎ目を、どれだけなだらかに渡すか */ melt: number; /** 皮を寄せていく芯。口のまんなかの、まっすぐ奥に置く（ずらすと、くちびるがよじれる） */ heart: V3;
  /** 口の開く向き（正面・下） */ open: 'front' | 'down';
  /** 口：開く向きから見た、角の丸い四角。まんなか（右・上。下に開くときは、右・手前）・半分の大きさ・角の丸み */ mouth: { at: [number, number]; half: [number, number]; round: number };
  /** くちびるの太さ */ lip: number; /** 右の目と、右の耳の根もとの、おおよその場所と大きさ（左は、鏡写し） */ eyes: [V3, number]; ears: [V3, number]; /** 幅の広い物を包んだときの、右の耳の垂れかた（根もとから見た 6 つの節。なければ、いつもの垂れかた） */ drape?: V3[]; /** 透けて見える、中の物の色 */ under: string;
}
/** 網の上に写し取った、包んだときの形。eyes・ears は、環の割合・扇の角度・大きさ */
export interface Shape { wrap: Wrap; at: Float32Array; eyes: V3; ears: V3 }

/** かたまりを溶け合わせた形までの、距離 */
export function distance({ lumps, melt }: Pick<Wrap, 'lumps' | 'melt'>) {
  return (x: number, y: number, z: number) => {
    let sum = 0;
    for (const { at, half, round } of lumps) {
      const dx = Math.abs(x - at[0]) - half[0] + round, dy = Math.abs(y - at[1]) - half[1] + round, dz = Math.abs(z - at[2]) - half[2] + round;
      const out = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - round; sum += Math.exp(-out / melt);
    }
    return -melt * Math.log(sum);
  };
}
/** 角の丸い四角までの、距離（内がわが負） */
export const pane = (x: number, y: number, [w, h]: [number, number], round: number) => { const [dx, dy] = [Math.abs(x) - w + round, Math.abs(y) - h + round]; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - round; };
const STEPS = 64;
/** 形のまわりへ、外から皮を寄せていって、触れた所を網に写す。環は、長さがそろうように並べ直す。扇 1 枚ごとに、手を止められる */
function* moulding(wrap: Wrap): Generator<void, Shape> {
  const { heart, mouth } = wrap, far = distance(wrap), front = wrap.open === 'front', at = new Float32Array((RINGS + 1) * ARMS * 3), path = new Float32Array((STEPS + 1) * 3), long = new Float32Array(STEPS + 1);
  // 軸：背中のまんなか（pole）から、口へ向かう。扇の角度 0 は、目のある側（正面に開くなら上、下に開くなら手前）
  const pole: V3 = front ? [0, 0, -1] : [0, 1, 0], up: V3 = front ? [0, 1, 0] : [0, 0, 1];
  for (let j = 0; j < ARMS; j++) {
    const a = (j / ARMS) * Math.PI * 2, [ca, sa] = [Math.cos(a), Math.sin(a)];
    const point = (t: number): V3 => { const [ct, st] = [Math.cos(t), Math.sin(t)], d: V3 = [st * sa, ct * pole[1] + st * ca * up[1], ct * pole[2] + st * ca * up[2]]; let r = 3.4; for (let n = 0; n < 48; n++) { const gap = far(heart[0] + d[0] * r, heart[1] + d[1] * r, heart[2] + d[2] * r); r -= gap * 0.85; if (Math.abs(gap) < 0.001 || r < 0.02) break; } return [heart[0] + d[0] * r, heart[1] + d[1] * r, heart[2] + d[2] * r]; };
    /** その点が、もう口の中か */
    const gone = (p: V3) => (front ? p[2] - heart[2] > 0 && pane(p[0] - mouth.at[0], p[1] - mouth.at[1], mouth.half, mouth.round) < 0 : p[1] - heart[1] < 0 && pane(p[0] - mouth.at[0], p[2] - mouth.at[1], mouth.half, mouth.round) < 0);
    let [low, high] = [0.05, Math.PI - 0.004]; for (let n = 0; n < 60; n++) { const t = 1.2 + (n / 60) * 1.93; if (gone(point(t))) { high = t; low = Math.max(0.05, t - 0.04); break; } }
    for (let n = 0; n < 12; n++) { const half = (low + high) / 2; if (gone(point(half))) high = half; else low = half; }
    for (let i = 0; i <= STEPS; i++) { path.set(point((low * i) / STEPS), i * 3); long[i] = i ? long[i - 1] + Math.hypot(path[i * 3] - path[i * 3 - 3], path[i * 3 + 1] - path[i * 3 - 2], path[i * 3 + 2] - path[i * 3 - 1]) : 0; }
    for (let i = 0, k = 0; i <= RINGS; i++) { const want = (long[STEPS] * i) / RINGS; while (k < STEPS - 1 && long[k + 1] < want) k++; const f = clamp((want - long[k]) / (long[k + 1] - long[k] || 1)); for (let q = 0; q < 3; q++) at[(i * ARMS + j) * 3 + q] = mix(path[k * 3 + q], path[k * 3 + 3 + q], f); }
    yield;
  }
  // 角の段を、なでてならす（口の縁は、動かさない）
  const was = new Float32Array(at.length); for (let n = 0; n < 4; n++) { was.set(at); for (let i = 1; i < RINGS; i++) for (let j = 0; j < ARMS; j++) for (let q = 0; q < 3; q++) at[(i * ARMS + j) * 3 + q] = mix(was[(i * ARMS + j) * 3 + q], (was[((i - 1) * ARMS + j) * 3 + q] + was[((i + 1) * ARMS + j) * 3 + q] + was[(i * ARMS + ((j + 1) % ARMS)) * 3 + q] + was[(i * ARMS + ((j + ARMS - 1) % ARMS)) * 3 + q]) / 4, 0.6); }
  const near = ([[x, y, z], size]: [V3, number]): V3 => { let [best, i, j] = [99, 0, 0]; for (let r = 1; r < RINGS; r++) for (let k = 0; k < ARMS / 2; k++) { const o = (r * ARMS + k) * 3, d = (at[o] - x) ** 2 + (at[o + 1] - y) ** 2 + (at[o + 2] - z) ** 2; if (d < best) [best, i, j] = [d, r, k]; } return [i / RINGS, (j / ARMS) * Math.PI * 2, size]; };
  return { wrap, at, eyes: near(wrap.eyes), ears: near(wrap.ears) };
}
export function mould(wrap: Wrap): Shape { const work = moulding(wrap); for (;;) { const step = work.next(); if (step.done) return step.value; } }
/** 同じことを、画面を止めないように、休み休み進める */
export async function softly(wrap: Wrap, rest: () => Promise<void>): Promise<Shape> { const work = moulding(wrap); for (let n = 1; ; n++) { const step = work.next(); if (step.done) return step.value; if (n % 6 === 0) await rest(); } }
/** 丸まっているときの形。口は、正面の少し下に、小さく開く */
export const BALL: Wrap = { lumps: [{ at: [0, 0, 0], half: [0.48, 0.42, 0.45], round: 0.415 }], melt: 0.01, heart: [0, -0.075, 0], open: 'front', mouth: { at: [0, -0.075], half: [0.046, 0.034], round: 0.033 }, lip: 0.022, eyes: [[0.150, 0.065, 0.43], 0.062], ears: [[0.200, 0.37, 0.06], 0.72], under: '#fff3e2' };
/** 大きく口を開けたところ */
export const GAPE: Wrap = { ...BALL, lumps: [{ at: [0, 0, -0.04], half: [0.58, 0.56, 0.36], round: 0.345 }], heart: [0, -0.10, 0], mouth: { at: [0, -0.10], half: [0.40, 0.33], round: 0.30 }, lip: 0.055, eyes: [[0.18, 0.40, 0.28], 0.066], ears: [[0.25, 0.50, 0.0], 0.76] };
/** 頭のてっぺんから、肩をすべって、正面の両わきに垂れる長い耳。root は根もと、side・front は垂れた所の横と手前、top は肩の高さ、long は肩から先の長さ（m） */
export function drape(root: V3, side: number, top: number, front: number, long: number): V3[] {
  const on = (k: number, y: number, deep: number): V3 => [(side - root[0]) * k, y - root[1], (front - root[2]) * deep];
  return [[0, 0, 0], on(0.32, root[1] + 0.055, 0.22), on(0.66, mix(root[1], top, 0.42) + 0.05, 0.52), on(0.92, top + 0.03, 0.88), on(1.02, top - long * 0.46, 1), on(1, top - long, 1)];
}
