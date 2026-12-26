import { clamp } from './maths';

/** 彩蛋 1 つの、続く長さ（秒）・ひとことの出る間・動きを減らす設定のときに見せる形（時計を、どこで止めるか）と、その長さ・ある章 */
export interface Turn<Word extends string> { long: number; lines: [Word, number, number][]; still: [number, number]; chapter: number }
interface Line<Egg, Word> { egg: Egg; word: Word; x: number; y: number }
/** 場面に隠した彩蛋の、時計とひとこと。押されると動き出し、終わると、もとに戻る */
export function plays<Egg extends string, Word extends string>(list: Record<Egg, Turn<Word>>, onTouch: (hear: (egg: Egg, event: 'press' | 'look') => void) => () => void, say: (line: Line<Egg, Word> | null) => void, calm: boolean) {
  const clocks = new Map<Egg, number>(), looks = new Map<Egg, number>(); let speaks: string | null = null;
  const stop = onTouch((egg, event) => { looks.set(egg, 0.7); if (event === 'press' && !clocks.has(egg)) clocks.set(egg, 0); });
  return {
    /** 1 コマ進める。離れた章のものは、その場で終わらせる。mouth は、話すものの頭の上（px） */
    tick(dt: number, p: number, main: boolean, mouth: (egg: Egg) => { x: number; y: number }) {
      looks.forEach((left, egg) => { if (left <= 0) looks.delete(egg); else looks.set(egg, left - dt); }); let line: [Egg, Word] | null = null;
      clocks.forEach((t, egg) => { const { long, still, chapter, lines } = list[egg], next = t + dt; if (next > (calm ? still[1] : long) || !main || Math.abs(p - chapter) > 0.55) { clocks.delete(egg); return; } clocks.set(egg, next); const word = lines.find(([, from, to]) => next > from && next < to)?.[0]; if (calm) line = [egg, lines[0][0]]; else if (word) line = [egg, word]; });
      const [egg, word] = line ?? [null, null]; if (word === speaks) return; speaks = word; say(egg && word ? { egg, word, ...mouth(egg) } : null);
    },
    /** 彩蛋の時計。始まっていなければ -1 */
    at: (egg: Egg) => (clocks.has(egg) ? (calm ? list[egg].still[0] : clocks.get(egg)!) : -1),
    /** 指されている強さ */
    look: (egg: Egg) => clamp((looks.get(egg) ?? 0) * 4),
    stop() { stop(); say(null); },
  };
}
