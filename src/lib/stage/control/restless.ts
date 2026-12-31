import { dice } from '../maths';
import type { Wall } from './wall';

/**
 * 建物の気まぐれ：何もない壁の石が、だれも触れていないのに、ときどき、いくつかまとまって動く。
 * マウスが近づいた石は、道をあけるように、少し奥へ引っこむ。文章と絵のうしろの石は、動かさない
 */
export function restless(wall: Wall, seed: number) {
  const free = wall.slabs.map((s, i) => (s.of === null ? i : -1)).filter(i => i >= 0), goal = new Float32Array(wall.slabs.length), here = new Float32Array(wall.slabs.length), pace = new Float32Array(wall.slabs.length), give = new Float32Array(wall.slabs.length); let next = 2.5 + dice(seed, 1) * 3, n = 0;
  const mid = (i: number) => [(wall.slabs[i].x0 + wall.slabs[i].x1) / 2, (wall.slabs[i].y0 + wall.slabs[i].y1) / 2];
  return {
    /** 石が止まったら、その番号を返す */
    tick(dt: number, mouse: [number, number] | null) {
      const hits: number[] = []; if (!free.length) return hits; next -= dt;
      if (next < 0) { n++; const r = (k: number) => dice(n, k, seed), hub = mid(free[Math.floor(r(1) * free.length)]), back = n % 2 === 0; if (back) goal.fill(0); else for (const i of free) { const [x, y] = mid(i); if (Math.hypot(x - hub[0], y - hub[1]) < 2.3 && dice(i, n, 3) > 0.35) goal[i] = (dice(i, n, 4) > 0.45 ? 1 : -1) * (0.16 + 0.34 * dice(i, n, 5)); } next = back ? 1.4 + 2.6 * r(2) : 3.4 + 2 * r(3); }
      const quick = 1 - Math.exp(-dt * 7);
      for (const i of free) {
        const gap = goal[i] - here[i]; if (Math.abs(gap) > 0.0005) { pace[i] += dt * 2.4; const step = pace[i] * dt; if (step >= Math.abs(gap)) { here[i] = goal[i]; if (Math.abs(goal[i]) > 0.02) hits.push(i); pace[i] = 0; } else here[i] += Math.sign(gap) * step; } else pace[i] = 0;
        let want = 0; if (mouse) { const [x, y] = mid(i), d = Math.hypot(x - mouse[0], y - mouse[1]); if (d < 2.6) want = -0.42 * Math.exp(-(d * d) / 1.5); } give[i] += (want - give[i]) * quick; wall.push[i] = here[i] + give[i];
      } return hits;
    },
    calm() { goal.fill(0); here.fill(0); give.fill(0); wall.push.fill(0); },
  };
}
export type Restless = ReturnType<typeof restless>;
