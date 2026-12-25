/** 世界を取り巻く大蛇：胴のうろこと帯、横顔。どの板でも、同じ手で彫る */
import { BAND, clamp, curled, curve, move, step } from './board.mjs';

/** うろこ。s は胴に沿った長さ（しっぽの方へ増える）、a は横の位置。1 枚の幅を 1 とする。頭に近い列ほど、上に重なる */
function scale(s, a) {
  const row = 0.86;
  for (let k = 1; k >= 0; k--) {
    const i = Math.floor(s / row) - k, u = a + (((i % 2) + 2) % 2) * 0.5, x = (u - Math.round(u)) * 2, v = s / row - i, end = 1.0 + 0.66 * Math.sqrt(Math.max(0, 1 - x * x)), left = end - v;
    if (left <= 0) continue;
    // 先へ行くほど浮き、先のふちで丸く落ちる。真ん中に、細い峰
    return (0.05 + 0.115 * v + 0.05 * Math.max(0, 1 - Math.abs(x) * 5)) * Math.sqrt(1 - (1 - step(0, 0.26, left)) ** 2) + 0.02;
  }
  return 0;
}

/** 胴の模様がひと回りする長さ（u）。つなげて貼るときの、絵の長さ */
export const ROUND_TRIP = 0.86 * 12;

/** 胴。両わきに、ふち取りの帯と、粒の列 */
export function body(board, path, { high = 2.05, period = 0, from = 0, bands = [], gap = 0.55 } = {}) {
  board.ribbon(path, {
    high, gap, shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)),
    skin(s, t, w, o) {
      const a = Math.abs(t), thin = clamp(w / 6.2, 0.25, 1);
      s = s + from;
      if (a < 0.735) o.h += scale(s / thin, Math.asin(clamp(t, -1, 1)) * w / thin / 2 / 1.02) * thin * 1.15 * step(0.735, 0.68, a);
      // 溝・粒の列・ふちの帯
      o.h -= 0.26 * thin * Math.exp(-(((a - 0.735) / 0.030) ** 2));
      if (a > 0.76) {
        const bead = 0.86 * 2 / 3 * thin, u = s / bead - Math.round(s / bead), v = (a - 0.845) * w / 2 / bead * 1.0;
        o.h += 0.20 * thin * Math.sqrt(Math.max(0, 1 - (u * u + v * v) * 4.6)) - 0.05 * thin;
      }
      for (const [at, wide] of bands) {
        const d = (period ? ((s - at) % period + period * 1.5) % period - period / 2 : s - at) / wide;
        if (Math.abs(d) > 1) continue;
        // 胴を締める輪：両わきに金のふち、真ん中に、2 本のひもが交わる
        const v = Math.asin(clamp(t, -1, 1)) * 2.1, x = Math.abs(d) / 0.62;
        const wave = k => 0.60 * Math.sin(v * 3 + k * Math.PI), over = Math.cos(v * 3) > 0 ? 0 : 1;
        o.h = 0.30 * Math.sqrt(Math.max(0, 1 - Math.abs(d) ** 8));
        if (x < 1) {
          const y = d / 0.62, one = Math.abs(y - wave(over)), two = Math.abs(y - wave(1 - over));
          o.h -= 0.20;
          if (two < 0.36) o.h += 0.15 * Math.sqrt(1 - (two / 0.36) ** 2);
          if (one < 0.36) o.h = 0.30 - 0.20 + 0.26 * Math.sqrt(1 - (one / 0.36) ** 2);
          else if (one < 0.50) o.h = 0.08;
        } else { o.gold = 0.95; }
        o.h -= 0.16 * Math.exp(-(((x - 1) / 0.10) ** 2));
        o.red = x < 0.94 ? 0.85 : 0;
      }
    },
  });
}

/** 横顔。鼻先が左（flip を -1 にすると右）。長さは 30 ほど。首の付け根が原点 */
export function head(board, place) {
  const p = (points, options) => move(curve(points, options), place), k = place.size ?? 1, S = v => v * k;
  // 後ろへなびく、たてがみの帯。頭の下から出るので、先に彫る。先は、うずを巻く
  const mane = (points, r, turns, hand, high = 1.0) => board.ribbon(move(curled(points, r, turns, hand, { tip: 0.22 }), place), { high: S(high), gap: S(0.4), skin(s, t, w, o) { o.red = Math.abs(t) < 0.42 ? 0.9 : 0; } });
  mane([[-7, -6, 2.4], [-1, -10.2, 2.7], [6, -10.6, 2.4], [11, -13.4, 2.0]], 2.6, 1.05, -1);
  mane([[-9, -6, 2.0], [-6.5, -11.4, 2.2], [-1.4, -14.4, 1.9], [3.4, -17.0, 1.5]], 1.9, 1.05, -1, 0.85);
  mane([[-8, 5, 2.2], [-4, 9.8, 2.4], [2.4, 11.2, 2.2], [7.0, 14.0, 1.9]], 2.5, 1.05, 1);
  mane([[-10, 4, 1.9], [-10.4, 9.6, 2.0], [-7.0, 13.6, 1.8], [-7.4, 17.4, 1.5]], 1.8, 1.0, 1, 0.8);
  // 下あご
  board.solid(p([[-4, 5.4], [-9, 6.6], [-15, 7.4], [-21, 7.6], [-25.4, 6.6], [-28.2, 4.4], [-28.4, 2.8], [-26.6, 3.4], [-23, 4.6], [-17, 4.3], [-11, 3.2], [-6, 1.6], [-2, 1]], { closed: true }), { high: S(1.5), puff: S(1.5), gap: S(0.5) });
  // 舌：先の分かれた帯
  board.ribbon(p([[-9, 2.3, 1.5], [-17, 2.6, 1.2], [-24, 1.6, 0.95], [-30.5, 2.6, 0.8], [-34, 0.8, 0.12]]), { high: S(0.7), gap: S(0.3), red: 0.95, shape: t => Math.sqrt(Math.max(0, 1 - t * t)) });
  board.ribbon(p([[-29.6, 2.4, 0.7], [-32.6, 3.6, 0.55], [-34.6, 5.2, 0.1]]), { high: S(0.7), gap: S(0.3), red: 0.95, shape: t => Math.sqrt(Math.max(0, 1 - t * t)) });
  // 上あごと頭
  board.solid(p([[1.6, -6.2], [-3, -8.2], [-8, -9.3], [-12.6, -8.6], [-16, -6.7], [-21, -5.9], [-25.4, -6.7], [-28.9, -6.3], [-31, -4.0], [-31.2, -1.4], [-29.6, 0.3], [-26.4, 0.1], [-21, 0.3], [-15, 1.4], [-10, 3.4], [-6.6, 6.4], [-2, 7.6], [2, 6.6]], { closed: true }), {
    high: S(2.9), puff: S(4.4), gap: S(0.6),
    skin(x, y, e, o) {
      // ほおと首の、小さなうろこ
      const u = (x - place.x) * (place.flip ?? 1) / k, v = (y - place.y) / k, m = step(-9.6, -7.2, u) * step(0.3, 1.5, e / k);
      if (m > 0) o.h += m * S(scale(u + 60, v / 1.05) * 1.1);
    },
  });
  // 牙
  for (const [x, y, long, wide, lean] of [[-27.4, 0.0, 3.7, 1.25, 0.5], [-23.8, 0.0, 2.0, 0.85, 0.3], [-20.6, 0.3, 1.7, 0.8, 0.2], [-17.6, 0.8, 1.5, 0.75, 0.2], [-14.8, 1.5, 1.2, 0.7, 0.1]]) {
    board.ribbon(p([[x, y - 0.5, wide], [x + lean * 0.4, y + long * 0.5, wide * 0.7], [x + lean, y + long, 0.08]]), { high: S(0.9), level: S(0.5), gap: S(0.22), shape: t => Math.sqrt(Math.max(0, 1 - t * t)) });
  }
  for (const [x, y, long, wide] of [[-25.6, 4.6, -3.0, 1.1], [-21.8, 5.2, -1.6, 0.8], [-18.6, 5.0, -1.4, 0.75]]) {
    board.ribbon(p([[x, y, wide], [x - 0.1, y + long * 0.5, wide * 0.7], [x - 0.5, y + long, 0.08]]), { high: S(0.8), level: S(0.7), gap: S(0.2), shape: t => Math.sqrt(Math.max(0, 1 - t * t)) });
  }
  const rim = (points, wide, high = 0.5, level = 2.2, more = {}) => board.ribbon(p(points, { wide }), { high: S(high), level: S(level), gap: S(0.22), shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3)), caps: true, ...more });
  const curl = (points, r, turns, hand, high, level, more = {}) => board.ribbon(move(curled(points, r, turns, hand), place), { high: S(high), level: S(level), gap: S(0.22), shape: t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3)), caps: true, ...more });
  // くちびるの帯。口の奥で、うずを巻く
  curl([[-30.3, -1.6, 0.5], [-28.4, -1.2, 1.0], [-22, -1.3, 1.15], [-15.4, -0.4, 1.25], [-10.4, 1.4, 1.35], [-7.4, 3.9, 1.3], [-5.4, 4.6, 1.25]], 1.9, 1.2, -1, 0.6, 1.8);
  // 鼻のうず
  curl([[-20.0, -3.4, 0.3], [-23.4, -4.5, 0.8], [-26.6, -5.35, 1.0]], 1.65, 1.15, -1, 0.55, 1.7);
  // まゆ：目の上から後ろへ流れ、角のように反る
  rim([[-19.6, -4.4, 0.4], [-16, -5.5, 1.3], [-12.2, -7.2, 1.9], [-7.4, -7.6, 2.0], [-2, -6.0, 1.8], [2.6, -6.6, 1.4], [6.4, -9.4, 0.8], [8.4, -12.6, 0.12]], 1, 0.9, 2.1, { skin(s, t, w, o) { o.gold = Math.abs(t) < 0.40 ? 0.9 : 0; o.h -= S(0.16) * Math.exp(-(((Math.abs(t) - 0.48) / 0.09) ** 2)); } });
  // 目：木の葉の形のふちと、縦に細いひとみ
  const eye = [[-16.6, -2.9], [-14, -4.6], [-11, -4.7], [-8.2, -3.0], [-10.6, -1.9], [-13.6, -1.7]];
  board.solid(p(eye, { closed: true }), { high: S(0.6), level: S(2.2), puff: S(0.6), gap: S(0.3) });
  board.solid(p([[-15.4, -2.95], [-13.6, -4.0], [-11.2, -4.05], [-9.4, -3.0], [-11.0, -2.35], [-13.4, -2.2]], { closed: true }), {
    // ひとみは彫らない。ページの中で、たいまつを追って動かす
    high: S(0.9), level: S(1.9), puff: S(1.0), gap: S(0.12), glow: 1,
  });
}
