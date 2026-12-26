import { clamp } from './maths';

/** はじめから終わりまでの時計。動きを減らす設定では、いちばんの見どころ（key）の形のまま、しばらく見せて終わる */
export function reel(long: number, key: number) {
  let [t, age] = [-1, 0];
  return { get on() { return t >= 0; }, start() { if (t < 0) { t = 0; age = 0; return true; } return false; }, stop() { t = -1; }, go(dt: number, calm: boolean) { if (t < 0) return -1; age += dt; t = calm ? key : t + dt; if ((calm ? age > 4 : t > long)) t = -1; return t; } };
}
export const hop = (t: number, a: number, b: number) => { const k = clamp((t - a) / (b - a)); return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
