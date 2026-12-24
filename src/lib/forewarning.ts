/**
 * うさぎが、何でもないことのように「明かりが三回鳴ったら」と言っておく。
 * しばらくして、明かりは二回だけ鳴る。三回目は、いつまでも来ない（言葉は content/omote/forewarning.ts、進め方は hooks/useForewarning.ts）。
 * 何かが来ると知らされてから待つ時間のほうが、来た瞬間より怖いため。
 */
/** 名前を探し始めて本文を読み出してから、言い出すまで（ミリ秒） */
export const WARN_AFTER = [16_000, 28_000] as const;
/** 言い終えてから、鳴るまで。忘れかけたころにする */
export const BUZZ_AFTER = [20_000, 34_000] as const;
/** 1 回目と 2 回目の間。画面も一緒に暗くなるので、光に敏感な人のために、1.2 秒より縮めない（lib/lamp.ts） */
export const BUZZ_GAP_MS = 2100;
/** 三回目を待つ間。ほかのことを起こすと、それが答えに見えてしまう */
export const WAIT_FOR_THIRD_MS = 30_000;

const bulbs = new Set<() => void>();
/** 点いている明かりに、音に合わせて明滅させる。明かりが無ければ（割れたあと）false */
export function buzz() {
  bulbs.forEach(flicker => flicker());
  return bulbs.size > 0;
}
export function onBuzz(flicker: () => void) {
  bulbs.add(flicker);
  return () => { bulbs.delete(flicker); };
}
