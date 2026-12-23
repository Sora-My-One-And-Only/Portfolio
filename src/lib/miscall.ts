/**
 * 名前を続けて呼び間違えたときの積み重ね（1〜MISCALLS）。間違った名前で呼び続けると、うさぎではない別のものが返事をして、近づいてくる。
 * 最後まで来ると、うさぎが一度その姿になり、まばたきのあとは何もなかったように戻って、また 1 回目から数える（台詞は content/omote/rabbit.ts の wrong）。
 */
export const MISCALLS = 6;
/** これだけ呼び間違えずにいるたびに、1 つずつ静まる（ミリ秒）。考えながら試している人にも、積み重なる長さにする */
export const COOLS_MS = 45_000;

interface Stage {
  /** 画面の端から広がる暗がりと汚れ（omote/Decay の rage） */
  decay: number;
  /** 入力欄のマスが、うさぎの目と同じ × で縫われる */
  sewn?: boolean;
  /** ずっと鳴っていた音が、息をひそめる長さ（秒） */
  hush?: number;
  /** 返ってくる音。at は呼び間違えてから（ミリ秒）、near はどれだけ近いか（0〜1） */
  answers?: readonly { at: number; kind: 'knock' | 'step'; near: number }[];
}

/** 0 回目（まだ間違えていない）から順に */
export const MISCALL_STAGES: readonly Stage[] = [
  { decay: 0 },
  { decay: 0 },
  { decay: 0, sewn: true },
  { decay: 0.16, sewn: true, hush: 4 },
  { decay: 0.36, sewn: true, hush: 5, answers: [{ at: 1900, kind: 'knock', near: 0.4 }] },
  { decay: 0.6, sewn: true, hush: 6, answers: [1300, 2050, 2700, 3250].map((at, i) => ({ at, kind: 'step', near: 0.2 + i * 0.24 })) },
  { decay: 0.85, sewn: true, hush: 7 },
];

/** 最後まで呼び間違えてから、後ろで声がするまでと、いつもの表紙に戻るまで（ミリ秒） */
export const BEHIND_AT = 2700;
export const BEHIND_MS = 5600;

/** 「まちがえてもいい」と言いかけて止まったあと、何かが起きるまでと、その長さ（ミリ秒） */
export const BREAK_AFTER = 750;
export const BREAK_MS = 2400;
/** 話が何周するごとに起こすか。毎周だと、怖くなくなる */
export const BREAK_EVERY = 3;
