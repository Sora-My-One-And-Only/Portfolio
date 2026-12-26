/**
 * 2077 の大通りを、シェーダー（cyber-shader.ts の city・facade）と同じ決まりで、もう一度たどる。
 * 画面の 1 点の先に、どの広告があるかを知るため（彩蛋。cyber-ads.ts）。式を変えたら、両方をそろえる
 */
const CELL = 17;
type Three = readonly [number, number, number];

/** その 1 コマの、カメラの置き方。travel から tilt までは、シェーダーへ渡すものと同じ */
export interface View { clock: number; aspect: number; travel: number; lift: number; side: number; tilt: number }

/** 壁に掛かった広告 1 枚 */
export interface Board {
  /** 区画の番地・面の向き（0 なら横の通り向き、1 なら手前向き）・下から何枚目か */
  key: readonly [number, number, number, number];
  /** 真ん中の場所と、縦横の半分の大きさ（m） */
  at: Three;
  size: number;
  /** 面の向き（x・z） */
  face: readonly [number, number];
}

const f32 = Math.fround;
const fract = (v: number) => f32(v - Math.floor(v));
const mod = (v: number, by: number) => v - by * Math.floor(v / by);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** シェーダーの hash と同じ乱数。けたの落ち方もそろえるため、1 回ごとに 32 ビットへ丸める */
function hash(x: number, y: number) {
  let a = fract(f32(f32(x) * f32(0.1031))), b = fract(f32(f32(y) * f32(0.1031))), c = a;
  const d = f32(f32(f32(a * f32(b + 33.33)) + f32(b * f32(c + 33.33))) + f32(c * f32(a + 33.33)));
  [a, b, c] = [f32(a + d), f32(b + d), f32(c + d)];
  return fract(f32(f32(a + b) * c));
}

export const eyeOf = (v: View): Three => [CELL * 0.5 + 1.6 * Math.sin(v.clock * 0.11), v.lift + 0.25 * Math.sin(v.clock * 0.37), v.travel];
export const rollOf = (v: View) => 0.018 * Math.sin(v.clock * 0.17);

/** 画面の場所（左上が 0、右下が 1）の先へ伸びる線 */
function rayOf(v: View, x: number, y: number): Three {
  const [a, b, roll] = [(x * 2 - 1 - v.side) * v.aspect * 0.72, (1 - y * 2 - v.tilt) * 0.72, rollOf(v)];
  const long = Math.hypot(a, b, 1);
  return [(Math.cos(roll) * a - Math.sin(roll) * b) / long, (Math.sin(roll) * a + Math.cos(roll) * b) / long, 1 / long];
}

/** 箱（下は地面）に当たるまでの距離と、当たった面の向き */
function box(eye: Three, inv: Three, x: number, z: number, wide: number, tall: number) {
  const mid = [x, tall / 2, z], half = [wide, tall / 2, wide];
  const near = inv.map((v, i) => (mid[i] - eye[i]) * v - Math.abs(v) * half[i]);
  const away = inv.map((v, i) => (mid[i] - eye[i]) * v + Math.abs(v) * half[i]);
  const t = Math.max(...near);
  return t < 0 || t > Math.min(...away) ? null : { t, side: near.indexOf(t) };
}

/** 画面の 1 点の先にある広告。間に建物や地面があれば、見えないので null */
export function boardAt(v: View, x: number, y: number): Board | null {
  const eye = eyeOf(v), ray = rayOf(v, x, y);
  const inv = ray.map(one => 1 / (one + 1e-5)) as unknown as Three;
  const ground = ray[1] < 0 ? -eye[1] / ray[1] : 1e5;
  const go = [Math.sign(ray[0]), Math.sign(ray[2])];
  let [i, j] = [Math.floor(eye[0] / CELL), Math.floor(eye[2] / CELL)];
  let [over, on] = [((i + Math.max(go[0], 0)) * CELL - eye[0]) * inv[0], ((j + Math.max(go[1], 0)) * CELL - eye[2]) * inv[2]];
  for (let step = 0; step < 40; step++) {
    if (mod(i, 5) !== 0 && mod(j, 6) !== 0) {
      const seed = hash(i + 0.7, j + 0.7), edge = mod(i, 5) === 1 || mod(i, 5) === 4;
      const tall = 15 + 62 * seed * seed + (edge ? 9 : 24 * hash(i + 4.1, j + 4.1));
      const [cx, cz] = [(i + 0.5) * CELL, (j + 0.5) * CELL];
      const wide = CELL * mix(0.43, 0.485, hash(i + 9, j + 9)), top = tall * (1.25 + 0.5 * hash(i + 5, j + 5));
      const outer = box(eye, inv, cx, cz, wide, tall), inner = box(eye, inv, cx, cz, wide * 0.62, top);
      const hit = inner && (!outer || inner.t < outer.t) ? { ...inner, wide: wide * 0.62 } : outer && { ...outer, wide };
      if (hit) {
        if (hit.t > ground || hit.side === 1) return null;
        const p = eye.map((from, k) => from + ray[k] * hit.t);
        const across = hit.side === 0, n = -Math.sign(across ? inv[0] : inv[2]);
        const local = across ? (p[2] - cz) * -n : (p[0] - cx) * n;
        for (let slot = 0; slot < 2; slot++) {
          const k = hash(i + f32(slot * 3.3 + 0.4), j + (across ? 5 : 0));
          if (k < 0.34) continue;
          const size = mix(3.4, 5.9, fract(k * 17)), high = slot * 14 + mix(7.5, 12, fract(k * 5)), aside = (fract(k * 23) - 0.5) * 3;
          if (high + size > top || Math.max(Math.abs(local - aside), Math.abs(p[1] - high)) > size) continue;
          const at: Three = across ? [cx + n * hit.wide, high, cz - aside * n] : [cx + aside * n, high, cz + n * hit.wide];
          return { key: [i, j, across ? 0 : 1, slot], at, size, face: across ? [n, 0] : [0, n] };
        }
        return null;
      }
    }
    if (over < on) { over += Math.abs(CELL * inv[0]); i += go[0]; } else { on += Math.abs(CELL * inv[2]); j += go[1]; }
  }
  return null;
}

/** いちばん大きく見えている広告（マウスを使わずに選んだ人のため）。left は、文章の板に隠れている、左の幅 */
export function grandest(v: View, left: number): Board | null {
  const seen = new Map<string, { board: Board; much: number }>();
  for (let x = left + 0.03; x < 0.98; x += 0.045) {
    for (let y = 0.1; y < 0.86; y += 0.06) {
      const board = boardAt(v, x, y);
      if (!board) continue;
      const one = seen.get(board.key.join()) ?? { board, much: 0 };
      one.much++;
      seen.set(board.key.join(), one);
    }
  }
  return [...seen.values()].sort((a, b) => b.much - a.much)[0]?.board ?? null;
}
