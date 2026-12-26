import type { WildsWord } from '../../../content/world-words/wilds';
import { type Egg, onTouch, say } from '../../wilds/link';
import { clamp } from '../maths';

/** 彩蛋ごとの、続く長さ（秒）と、ひとことの出る間。still は、動きを減らす設定のときに見せる、1 つの形（時計の、どこで止めるか）と、その長さ */
const PLAYS: Record<Egg, { long: number; lines: [WildsWord, number, number][]; still: [number, number]; chapter: number }> = {
  sneeze: { long: 9.4, lines: [['achoo', 0.15, 1.5], ['grassy', 3.3, 6.4]], still: [4.6, 3.6], chapter: 0 },
  roast: { long: 8.2, lines: [['tasty', 3.7, 7.2]], still: [4.8, 3.6], chapter: 1 },
  post: { long: 8.8, lines: [['late', 5.9, 8.5]], still: [7.0, 3.6], chapter: 2 },
  roar: { long: 12.2, lines: [['loud', 3.0, 5.0], ['carried', 7.0, 9.6]], still: [3.6, 3.6], chapter: 3 },
  flare: { long: 9.2, lines: [['friends', 3.2, 6.2]], still: [4.6, 3.6], chapter: 4 },
  barrel: { long: 11.4, lines: [['kicked', 7.0, 9.8]], still: [8.0, 3.6], chapter: 5 },
};
/** 場面に隠した彩蛋の、時計とひとこと。押されると動き出し、終わると、もとに戻る */
export function play(calm: boolean) {
  const clocks = new Map<Egg, number>(), looks = new Map<Egg, number>(), times = new Map<Egg, number>(); let speaks: string | null = null;
  const stop = onTouch((egg, event) => { looks.set(egg, 0.7); if (event === 'press' && !clocks.has(egg)) { clocks.set(egg, 0); times.set(egg, (times.get(egg) ?? 0) + 1); } });
  return {
    /** 1 コマ進める。離れた章のものは、その場で終わらせる。mouth は、話すものの頭の上（px） */
    tick(dt: number, p: number, main: boolean, mouth: (egg: Egg) => { x: number; y: number }) {
      looks.forEach((left, egg) => { if (left <= 0) looks.delete(egg); else looks.set(egg, left - dt); });
      let line: [Egg, WildsWord] | null = null;
      clocks.forEach((t, egg) => {
        const { long, still, chapter, lines } = PLAYS[egg], next = t + dt; if (next > (calm ? still[1] : long) || !main || Math.abs(p - chapter) > 0.62) { clocks.delete(egg); return; }
        clocks.set(egg, next); const at = calm ? still[0] : next, now = lines.find(([, from, to]) => at > from && at < to); if (now) line = [egg, now[0]];
      });
      const [egg, word] = line ?? [null, null]; if (word === speaks) return;
      speaks = word; say(egg && word ? { egg, word: egg === 'roast' && times.get('roast')! % 2 === 0 ? 'burnt' : word, ...mouth(egg) } : null);
    },
    /** 彩蛋の時計。始まっていなければ -1 */
    at: (egg: Egg) => (clocks.has(egg) ? (calm ? PLAYS[egg].still[0] : clocks.get(egg)!) : -1),
    /** 指されている強さ */
    look: (egg: Egg) => clamp((looks.get(egg) ?? 0) * 4),
    /** 何回目か */
    times: (egg: Egg) => times.get(egg) ?? 0,
    stop() { stop(); say(null); },
  };
}
export type Play = ReturnType<typeof play>;
