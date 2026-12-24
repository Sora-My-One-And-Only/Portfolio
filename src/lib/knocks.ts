/** 中から叩かれる調子（ミリ秒）。いつも 3 回と決めておき、数え慣れたころに、1 回だけ足りなくする（SHORT） */
export const RHYTHMS: readonly (readonly number[])[] = [
  [0, 340, 680],
  [0, 290, 580],
  [0, 420, 840],
  [0, 380, 700],
];
/** 何度目に、2 回で止まるか。3 回目の音は、忘れたころに、別のカードから 1 回だけする */
export const SHORT_ON = 3;
export const SHORT: readonly number[] = [0, 380];
export const LATE_MS = [50_000, 85_000] as const;

/** 訪問者が押した時刻から、中のものが真似て叩く調子を作る。最後の 6 回だけにし、速すぎる所と長すぎる間は聞き取れる長さに直す */
export function echoOf(presses: readonly number[]): number[] {
  const recent = presses.slice(-6);
  let at = 0;
  return recent.map((time, i) => (at += i ? Math.min(1100, Math.max(170, time - recent[i - 1])) : 0));
}

/** 画面の左右のどこで叩かれたか（-1〜1）。音の聞こえる向きに使う */
export function panOf(item: Element) {
  const { left, width } = item.getBoundingClientRect();
  return Math.min(1, Math.max(-1, ((left + width / 2) / window.innerWidth) * 2 - 1)) * 0.7;
}

/**
 * 内側から 1 回叩かれて、跳ねる。ホバーやガタつきの transform とぶつからないよう、translate と scale を動かす。
 * 横に長い行は、少し広げるだけで大きく動くので、幅に合わせて控えめにする。
 */
export function thump(item: HTMLElement, force: number, nth: number) {
  const swell = 1 + Math.min(0.022, 9 / item.offsetWidth) * force;
  const rest = { translate: '0px 0px', scale: '1' };
  item.animate([
    { ...rest, easing: 'ease-out' },
    { translate: `${(nth % 2 ? -2.5 : 2.5) * force}px ${-6 * force}px`, scale: String(swell), offset: 0.2, easing: 'ease-in' },
    { translate: `0px ${1.5 * force}px`, scale: '1', offset: 0.6, easing: 'ease-out' },
    rest,
  ], { duration: 230 });
}

/** item を、決まった調子で内側から叩く。onEnd は叩き終わったとき。戻り値を呼ぶと、途中でやめる */
export function knockFrom(item: HTMLElement, onKnock: (force: number) => void, onEnd: () => void,
  rhythm: readonly number[] = RHYTHMS[Math.floor(Math.random() * RHYTHMS.length)]) {
  const timers = rhythm.map((at, i) => window.setTimeout(() => {
    // だんだん強く叩く。
    const force = 0.75 + (i / Math.max(1, rhythm.length - 1)) * 0.35;
    onKnock(force);
    thump(item, force, i);
    if (i === rhythm.length - 1) onEnd();
  }, at));
  return () => timers.forEach(timer => window.clearTimeout(timer));
}
