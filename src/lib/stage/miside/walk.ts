import { clamp } from '../maths';

/** いまいる部屋 a から、となりの部屋 b（-1 なら、止まっている）へ、f だけ進んだ所 */
export interface Step { a: number; b: number; f: number }
/**
 * スクロールの場所 p から、部屋の移り方を決める。部屋と部屋の間では、しばらくは少し引っぱられるだけで、半分を過ぎると、となりへすべり抜ける（切り口の真ん中で止まらないように）。
 * 表紙の戸口と、最後の机との間だけは、スクロールにぴったり合わせて進む。遠くの章へ飛ぶときは、同じ部屋を、いくつも駆けぬける
 */
export function walker(last = 5) {
  let [a, b, f, v] = [-1, -1, 0, 0];
  return {
    reset() { a = b = -1; f = v = 0; },
    go(p: number, dt: number, jump: boolean): Step {
      if (a < 0 || jump) { a = Math.round(p); b = -1; f = v = 0; }
      const d = p - a; if (b < 0) { if (Math.abs(d) < 0.003) return { a, b, f }; b = a + Math.sign(d); f = v = 0; }
      const far = (p - a) * (b - a), t = clamp(far), free = Math.min(a, b) === 0 || Math.max(a, b) === last, goal = free ? t : t < 0.5 ? 0.075 * (2 * t) ** 2 : 1 - 0.075 * (2 * (1 - t)) ** 2;
      // ばねで追いかける：動き出しも、止まり際も、なめらか
      const w = free ? 13 : far > 1.03 ? 19 : 8.6, e = Math.exp(-w * dt), x = f - goal, c = v + w * x; f = goal + (x + c * dt) * e; v = (v - w * c * dt) * e;
      if (t > 0.997 && f > 0.9965) { a = b; b = -1; f = v = 0; } else if (t < 0.003 && f < 0.0035) { b = -1; f = v = 0; }
      return { a, b, f: clamp(f) };
    },
  };
}
