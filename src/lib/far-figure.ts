/**
 * 名前を探し始めると、作品の章の終わりの暗がりに、だれかが立っている。見ている間は動かず、音もしない。
 * 章を離れて戻るたびに、少しだけ近い。いちばん近くまで来た次には、もういない（components/omote/FarFigure.tsx）。
 * うさぎは、このことを決して話さない。
 */
export interface Stand {
  /** 背の高さ（画面の高さに対する割合） */
  height: number;
  /** 右の端からの距離（%） */
  right: number;
  /** 足もとの高さ（画面の高さに対する割合）。遠いほど、床の奥に立っているように見せる */
  floor: number;
  /** 濃さ。明かりがある間と、割れたあと */
  lit: number;
  dark: number;
}

export const STANDS: readonly Stand[] = [
  { height: 0.08, right: 26, floor: 0.27, lit: 0.13, dark: 0.5 },
  { height: 0.13, right: 23, floor: 0.23, lit: 0.14, dark: 0.55 },
  { height: 0.23, right: 18, floor: 0.16, lit: 0.15, dark: 0.6 },
  { height: 0.42, right: 11, floor: 0.07, lit: 0.17, dark: 0.68 },
  { height: 0.8, right: 1, floor: 0, lit: 0.2, dark: 0.78 },
];
/** これだけ画面に入っていたら、見たと数える（ミリ秒）。通り過ぎただけでは近づかない */
export const NOTICED_MS = 700;

/** 画面の外にある間に、次に立つ所を決める。0 は、まだだれもいない。STANDS の数を超えたら、いなくなる */
export const comeCloser = (step: number, noticed: boolean) => (step === 0 || noticed ? Math.min(STANDS.length + 1, step + 1) : step);
