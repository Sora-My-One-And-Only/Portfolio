/** 最後の問いを断るたびに、箱の向こう側で起きること */
export interface Pounding {
  /** 1 回目に叩かれるまで（ミリ秒） */
  wait: number;
  /** 続けて叩く数。0 なら叩かない */
  knocks: number;
  /** 1 回ごとの間と、続けて叩いたあとの間（ミリ秒） */
  beat: number;
  rest: number;
  force: number;
  /** 泣き声の近さ（0 = 泣いていない、1 = すぐ後ろ） */
  cry: number;
}

/**
 * 断った回数ごと（数は content/omote/plea.ts の PLEA_LIMIT と同じ）。
 * 遠慮がちに叩く → 休まず叩く → 泣き声が混ざる → 叩く音だけがぴたりと止み、泣き声がすぐ後ろで残る。
 */
export const POUNDINGS: readonly Pounding[] = [
  { wait: 1500, knocks: 3, beat: 560, rest: 2800, force: 0.65, cry: 0 },
  { wait: 800, knocks: 4, beat: 440, rest: 1100, force: 0.8, cry: 0 },
  { wait: 400, knocks: 9, beat: 340, rest: 420, force: 0.95, cry: 0 },
  { wait: 700, knocks: 6, beat: 400, rest: 640, force: 0.9, cry: 0.35 },
  { wait: 200, knocks: 14, beat: 265, rest: 330, force: 1.2, cry: 0.65 },
  { wait: 0, knocks: 0, beat: 0, rest: 0, force: 0, cry: 1 },
];
/** 断ってから泣き始めるまでと、泣き声 1 回分の長さ（ミリ秒） */
export const CRY_WAIT_MS = 1400;
export const CRY_MS = 4700;
