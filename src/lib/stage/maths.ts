export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 整数の組から、いつも同じ乱数（0〜1）。地面を作るとき、何百万回も呼ぶので、掛け算だけで済ませる */
export const dice = (x: number, z: number, salt = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(salt | 0, 2147483059) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x: number, z: number, salt = 0) {
  const [i, j] = [Math.floor(x), Math.floor(z)], [f, g] = [x - i, z - j], u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(dice(i, j, salt), dice(i + 1, j, salt), u), mix(dice(i, j + 1, salt), dice(i + 1, j + 1, salt), u), v);
}
export function fbm(x: number, z: number, many = 4, salt = 0) { let [sum, w, all] = [0, 1, 0]; for (let i = 0; i < many; i++) { sum += noise(x * 2 ** i, z * 2 ** i, salt + i) * w; all += w; w *= 0.5; } return sum / all; }
