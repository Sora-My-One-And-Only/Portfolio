/**
 * 名前を探し始めると、作品の章の、カードの列の向こうに、表紙のうさぎと同じ形の影がいる。見ている間は動かず、音もしない。
 * 章を離れて戻るたびに、少しだけ近い。いちばん近くまで来た次には、もういない（components/omote/FarFigure.tsx）。
 * うさぎは、このことを決して話さない。
 */
export interface Stand {
  /** 大きさ（画面の高さに対する割合） */
  height: number;
  /** 右の端からの距離（%） */
  right: number;
  /** 濃さ。明かりがある間と、割れたあと */
  lit: number;
  dark: number;
}

export const STANDS: readonly Stand[] = [
  { height: 0.09, right: 26, lit: 0.13, dark: 0.5 },
  { height: 0.13, right: 23, lit: 0.14, dark: 0.55 },
  { height: 0.18, right: 18, lit: 0.15, dark: 0.6 },
  { height: 0.24, right: 11, lit: 0.17, dark: 0.68 },
  { height: 0.31, right: 2, lit: 0.2, dark: 0.78 },
];
/** これだけ画面に入っていたら、見たと数える（ミリ秒）。通り過ぎただけでは近づかない */
export const NOTICED_MS = 700;

/** 画面の外にある間に、次に立つ所を決める。0 は、まだだれもいない。STANDS の数を超えたら、いなくなる */
export const comeCloser = (step: number, noticed: boolean) => (step === 0 || noticed ? Math.min(STANDS.length + 1, step + 1) : step);
