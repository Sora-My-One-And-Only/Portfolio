import type { SiegeWord } from '../../../content/world-words/siege';
import { type Egg, onTouch, say } from '../../siege/link';
import { clamp } from '../maths';

/** 彩蛋ごとの、続く長さ（秒）と、ひとことの出る間。still は、動きを減らす設定のときに見せる、1 つの形（時計の、どこで止めるか）と、その長さ */
const PLAYS: Record<Egg, { long: number; line: [SiegeWord, number, number]; still: [number, number]; chapter: number }> = {
  plank: { long: 5.4, line: ['inside', 2.0, 3.9], still: [2.8, 3.4], chapter: 0 },
  drone: { long: 8.4, line: ['follow', 3.4, 6.2], still: [4.6, 3.6], chapter: 1 },
  plush: { long: 6.6, line: ['mine', 2.8, 4.9], still: [2.5, 3.4], chapter: 2 },
  camera: { long: 8.6, line: ['nap', 3.0, 5.6], still: [4.2, 3.6], chapter: 3 },
  rope: { long: 7.4, line: ['dizzy', 3.3, 6.0], still: [4.4, 3.4], chapter: 4 },
  knock: { long: 7.2, line: ['notme', 2.6, 4.9], still: [3.6, 3.4], chapter: 5 },
};
/** 場面に隠した彩蛋の、時計とひとこと。押されると動き出し、終わると、もとに戻る */
export function play(calm: boolean) {
  const clocks = new Map<Egg, number>(), looks = new Map<Egg, number>(); let speaks: string | null = null;
  const stop = onTouch((egg, event) => { looks.set(egg, 0.7); if (event === 'press' && !clocks.has(egg)) clocks.set(egg, 0); });
  return {
    /** 1 コマ進める。離れた章のものは、その場で終わらせる。mouth は、話すものの頭の上（px） */
    tick(dt: number, p: number, main: boolean, mouth: (egg: Egg) => { x: number; y: number }) {
      looks.forEach((left, egg) => { if (left <= 0) looks.delete(egg); else looks.set(egg, left - dt); }); let line: [Egg, SiegeWord] | null = null;
      clocks.forEach((t, egg) => { const { long, still, chapter, line: [word, from, to] } = PLAYS[egg], next = t + dt; if (next > (calm ? still[1] : long) || !main || Math.abs(p - chapter) > 0.55) { clocks.delete(egg); return; } clocks.set(egg, next); if (calm || (next > from && next < to)) line = [egg, word]; });
      const [egg, word] = line ?? [null, null]; if (word === speaks) return; speaks = word; say(egg && word ? { egg, word, ...mouth(egg) } : null);
    },
    /** 彩蛋の時計。始まっていなければ -1 */
    at: (egg: Egg) => (clocks.has(egg) ? (calm ? PLAYS[egg].still[0] : clocks.get(egg)!) : -1),
    /** 指されている強さ */
    look: (egg: Egg) => clamp((looks.get(egg) ?? 0) * 4),
    stop() { stop(); say(null); },
  };
}
export type Play = ReturnType<typeof play>;
