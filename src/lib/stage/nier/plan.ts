/** 複製された街の設計図。区画ごとに建物を 1 つ置き、ところどころ、角が欠けたまま複製されている */
const LOT = 7;

/** 升目ごとに、いつも同じ値になる乱数（0〜1） */
export function dice(x: number, z: number, salt = 0) {
  let n = Math.imul(Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(salt, 974634777), 1274126177);
  n = Math.imul(n ^ n >>> 13, 1274126177);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}
const mod = (n: number, by: number) => ((n % by) + by) % by;
const smooth = (x: number) => x * x * (3 - 2 * x);
/** 町ごとの、建物の高さの傾向。となりの区画と、なだらかにつながる */
function grand(x: number, z: number) {
  const [i, j] = [Math.floor(x), Math.floor(z)], [u, v] = [smooth(x - i), smooth(z - j)], at = (a: number, b: number) => dice(i + a, j + b, 5);
  return 0.55 + 0.8 * ((at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v);
}

export interface Plot {
  /** 高さ（升 1 つ分が 1） */
  tall: number;
  /** 窓の種類。0 は、窓のない面 */
  kind: number;
  /** 複製しそこねて、角が欠けている所 */
  broken: boolean;
  /** うさぎの立っている屋上 */
  held?: boolean;
}

/** 升目 1 つの、建物の高さと面 */
export function plotAt(x: number, z: number): Plot {
  const [bx, bz] = [Math.floor(x / LOT), Math.floor(z / LOT)], [fx, fz] = [mod(x, LOT), mod(z, LOT)];
  // 区画の間は道。4 つに 1 つは、広い通り
  if (fx === 6 || fz === 6 || (fx === 5 && mod(bx, 4) === 3) || (fz === 5 && mod(bz, 4) === 1)) return { tall: 0, kind: 0, broken: false };
  const type = dice(bx, bz, 1), high = grand(bx / 3, bz / 3), a = dice(bx, bz, 2), b = dice(bx, bz, 3), kind = 1 + Math.floor(dice(bx, bz, 9) * 3);
  const inner = (from: number, to: number) => fx >= from && fx <= to && fz >= from && fz <= to;
  let tall: number;
  if (type < 0.14) return { tall: fx === 2 && fz === 2 && a > 0.5 ? 2 : 0, kind: 0, broken: false };
  if (type < 0.36) tall = inner(2, 3) ? 0.5 : Math.round((2 + a * 2.4) * high);
  else if (type < 0.66) tall = Math.round((fx < 3 ? 3 + a * 6 : fz < 3 ? 2 + b * 4 : 4 + b * 7) * high);
  else if (type < 0.88) tall = inner(1, 4) ? Math.round((8 + a * 8) * high) : 2;
  else tall = inner(1, 3) ? Math.round((13 + a * 9) * high) : inner(0, 4) ? 3 : 1;
  if (dice(x, z, 4) > 0.92 && tall > 3) tall += 1;
  let broken = false;
  if (dice(bx, bz, 7) < 0.5) {
    // 欠けは、角からの近さで深くなる。升目のまま、段々に
    const cx = dice(bx, bz, 8) < 0.5 ? 0 : 5, cz = dice(bx, bz, 6) < 0.5 ? 0 : 5, near = 5.4 - Math.abs(fx - cx) - Math.abs(fz - cz);
    if (near > 0) { const lost = Math.round(near * (0.5 + dice(x, z, 11)) * tall * 0.13); broken = lost > 0; tall = Math.max(0, tall - lost); }
  }
  return { tall, kind: tall > 2 ? kind : 0, broken };
}
