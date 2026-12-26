import { type Egg, onTouch, say } from '../../gta6/link';
import type { Gta6Word } from '../../../content/world-words/gta6';
import { clamp, dice } from '../maths';
import type { Pen } from '../pen';
import { ink } from '../pen';
import { reel } from '../reel';
import type { Point } from '../views';

const ALL: Egg[] = ['gator', 'neon', 'horn', 'blimp'], PINK = ink('#ff86ac'), DEEP = ink('#e0447c'), PLUM = ink('#1d002e');
/** いつからいつまで、どのひとことを出すか（秒） */
const LINES: Record<Egg, [number, number, Gta6Word][]> = { gator: [[0.7, 2.6, 'look'], [3.5, 5.6, 'yum']], neon: [[1.1, 3.2, 'borrow'], [10.4, 12.4, 'back']], horn: [[0.05, 1.5, 'beep']], blimp: [[1.4, 7.6, 'lost']] };
interface Feather { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; age: number; far: number }

/** 場面に隠した 4 つの出来事：ワニ・ネオンの文字・車のクラクション・飛行船の広告 */
export function eggs(calm: boolean) {
  const reels = { gator: reel(10.6, 1.4), neon: reel(12.6, 4.4), horn: reel(5.0, 0.9), blimp: reel(9.4, 4) }, t: Record<Egg, number> = { gator: -1, neon: -1, horn: -1, blimp: -1 }, near: Record<Egg, number> = { gator: 0, neon: 0, horn: 0, blimp: 0 }, feathers: Feather[] = [];
  const drop = onTouch((egg, event) => { near[egg] = 1; if (event === 'press') reels[egg].start(); }); let shed = false;
  return {
    t, near,
    /** クラクションの強さ：短く 1 回、長く 1 回 */
    get honk() { const k = t.horn; return k < 0 ? 0 : (k > 0.02 && k < 0.24) || (k > 0.42 && k < 1.05) ? 1 : 0; },
    clock(dt: number) {
      let word: { egg: Egg; word: Gta6Word } | null = null;
      for (const egg of ALL) { t[egg] = reels[egg].go(dt, calm); near[egg] = Math.max(0, near[egg] - dt * 0.9); const now = t[egg] < 0 ? undefined : LINES[egg].find(([a, b]) => t[egg] >= a && t[egg] < b); if (now) word = { egg, word: now[2] }; }
      say(word);
    },
    /** おどろいたフラミンゴの羽が、升のすき間を越えて、ひらひらと落ちていく。from は、フラミンゴの升の真ん中 */
    plume(pen: Pen, from: Point | null, size: number, dt: number, high: number) {
      if (t.horn > 0.12 && !shed && from && !calm) { shed = true; for (let i = 0; i < 17; i++) { const d = (k: number) => dice(i, k, 77); feathers.push({ x: from.x + (d(1) - 0.5) * size * 0.9, y: from.y + (d(2) - 0.4) * size * 0.7, vx: (d(3) * 1.5 + 0.1) * size * 0.9, vy: -(0.4 + d(4)) * size * 1.1, turn: d(5) * 6.28, spin: (d(6) - 0.5) * 5, size: size * (0.10 + 0.07 * d(7)), age: -d(8) * 0.35, far: d(9) * 6.28 }); } }
      if (t.horn < 0) shed = false;
      for (let i = feathers.length - 1; i >= 0; i--) {
        const f = feathers[i]; f.age += dt; if (f.age < 0) continue; const drag = Math.exp(-dt * 2.6); f.vx *= drag; f.vy = f.vy * drag + size * 0.92 * dt; const sway = Math.sin(f.age * 2.6 + f.far); f.x += (f.vx + sway * size * 0.28) * dt; f.y += f.vy * dt; f.turn += (f.spin * drag + Math.cos(f.age * 2.6 + f.far) * 1.5) * dt; f.spin *= drag;
        if (f.y > high + 60 || f.age > 9) { feathers.splice(i, 1); continue; }
        const [cx, cy, bend] = [Math.cos(f.turn), Math.sin(f.turn), 0.34 * sway], at = (k: number): [number, number] => { const [a, b] = [(k - 0.5) * f.size * 2, bend * (0.25 - (k - 0.5) ** 2) * f.size * 2]; return [f.x + a * cx - b * cy, f.y + a * cy + b * cx]; }, fat = (k: number) => f.size * 0.62 * Math.sin(Math.PI * clamp(k * 0.92 + 0.08)) ** 0.8, N = 6;
        for (const [color, more] of [[PLUM, 5], [PINK, 0]] as const) for (let n = 0; n < N; n++) { const [a, b] = [n / N, (n + 1) / N]; pen.line(...at(a), ...at(b), fat(a) + more, color, 1, { to: fat(b) + more }); }
        pen.line(...at(-0.12), ...at(0.86), Math.max(1.4, f.size * 0.07), DEEP);
      }
    },
    stop() { drop(); say(null); },
  };
}
