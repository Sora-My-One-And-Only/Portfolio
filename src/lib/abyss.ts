/** 暗くなり始める所と、暗くなりきる所。画面何枚分か */
const FROM = 3.4;
const UNTIL = 1.15;

/**
 * 連絡先と最後の問いの間の余白を下りるにつれて、画面が真っ暗になっていく度合い（0〜1）。
 * away は、最後の問いの章の上端が、画面の上端から画面何枚分だけ下にあるか。
 * 連絡先を読み終えるまでは暗くせず、問いの箱が画面に入る前に、暗くなりきる。
 */
export function darknessAt(away: number) {
  const t = Math.min(1, Math.max(0, (FROM - away) / (FROM - UNTIL)));
  return t * t * (3 - 2 * t);
}

/** 明かりが息をする深さ。本文では、読んでいて気づかないくらいにし、真っ暗へ向かう所で深くする */
export const breathAt = (depth: number, dark: number) => 0.07 * Math.min(1, depth * 1.6) + 0.33 * dark;
/** 真っ暗へ向かっている途中か。ここだけ、電球が続けて調子を崩す（暗くなりきったら、音も止む） */
export const isSinking = (dark: number) => dark > 0.02 && dark < 0.97;
