import type { Rdr2Word } from '../../../content/world-words/rdr2';
import { onTouch, say, type Egg } from '../../rdr2/link';
import { clamp } from '../maths';

/** 彩蛋ごとの、続く長さ（秒）と、ひとことの出る間。still は、動きを減らす設定のときに見せる、1 つの形（時計の、どこで止めるか）と、その長さ */
const PLAYS: Record<Egg, { long: number; line: [Rdr2Word, number, number]; still: [number, number]; chapter: number }> = {
  greet: { long: 4.0, line: ['evening', 0.4, 3.4], still: [2.35, 3.2], chapter: 0 },
  bottle: { long: 7.6, line: ['faces', 2.4, 5.8], still: [3.2, 4.2], chapter: 1 },
  rider: { long: 9.6, line: ['unseen', 7.3, 9.5], still: [2.34, 3.0], chapter: 2 },
  star: { long: 7.4, line: ['light', 5.0, 7.4], still: [3.0, 3.6], chapter: 4 },
  deer: { long: 12.4, line: ['hush', 0.4, 3.2], still: [5.6, 4.2], chapter: 5 },
};
/** 場面に隠した彩蛋の、時計とひとこと。押されると動き出し、終わると、もとに戻る */
export function play(calm: boolean) {
  const clocks = new Map<Egg, number>(), looks = new Map<Egg, number>(); let speaks: Egg | null = null;
  const stop = onTouch((egg, event) => { looks.set(egg, 0.7); if (event === 'press' && !clocks.has(egg)) clocks.set(egg, 0); });
  return {
    /** 1 コマ進める。離れた章のものは、その場で終わらせる。mouth は、話すものの頭の上（px） */
    tick(dt: number, p: number, main: boolean, mouth: (egg: Egg) => { x: number; y: number }) {
      looks.forEach((left, egg) => { if (left <= 0) looks.delete(egg); else looks.set(egg, left - dt); });
      clocks.forEach((t, egg) => { const { long, still, chapter, line: [word, from, to] } = PLAYS[egg], next = t + dt, ends = calm ? still[1] : long; if (next > ends || !main || Math.abs(p - chapter) > 0.75) { clocks.delete(egg); if (speaks === egg) { say(null); speaks = null; } return; } clocks.set(egg, next); const talks = calm ? next > 0.1 : next > from && next < to; if (talks && speaks !== egg) { say({ egg, word, ...mouth(egg) }); speaks = egg; } else if (!talks && speaks === egg) { say(null); speaks = null; } });
    },
    /** 彩蛋の時計。始まっていなければ -1 */
    at: (egg: Egg) => (clocks.has(egg) ? (calm ? PLAYS[egg].still[0] : clocks.get(egg)!) : -1),
    /** 指されている強さ */
    look: (egg: Egg) => clamp((looks.get(egg) ?? 0) * 4),
    stop() { stop(); say(null); },
  };
}
