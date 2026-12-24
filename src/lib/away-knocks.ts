/**
 * ほかのタブへ行ったまま戻らない人を呼ぶ、扉を叩く音。回を重ねるほど、数が増え、速く、強くなる。
 * 戻ってくると止まり、次に離れたときは、また 1 回目から数える（鳴らすのは hooks/useAwayKnocks.ts）。
 */
/** 離れてから、最初に叩くまで（ミリ秒） */
export const AWAY_MS = 25_000;
/** ここまで叩いても戻らなければ、あきらめる。開いたまま忘れている人の部屋で、いつまでも鳴らさない */
export const MOST_ROUNDS = 12;

export interface KnockRound {
  /** 叩く時刻（秒） */
  beats: number[];
  force: number;
  /** 次の回まで（ミリ秒） */
  rest: number;
}

/** nth（1〜MOST_ROUNDS）回目の叩き方 */
export function knockRound(nth: number): KnockRound {
  const heat = Math.min(1, (nth - 1) / (MOST_ROUNDS - 1));
  const beat = 0.62 * (0.17 / 0.62) ** heat;
  return {
    beats: Array.from({ length: nth + 1 }, (_, i) => i * beat),
    force: 0.4 + 0.85 * heat,
    rest: 15_000 - 9_000 * heat,
  };
}
