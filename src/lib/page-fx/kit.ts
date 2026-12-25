import type { Locale } from '../../content/interface-copy';

export interface Spot { x: number; y: number }

/** ページぜんたいの故障（index.ts）が、外の世界に頼むこと */
export interface PageKit {
  /** 表版のいちばん外側。2 階層目が開いていれば、その中身だけを相手にする */
  root: HTMLElement;
  locale: Locale;
  /** 何回目か（1〜）。回を重ねるほど、近く、はっきりする */
  round: number;
  /** いまのマウスの場所。指で触る端末と、画面の外にいるときは null */
  pointer: () => Spot | null;
  scratch: (ms: number, force: number, pan?: number) => void;
  crackle: (force: number) => void;
  thump: (force: number) => void;
  /** ひとりでに済んで、すっかり元に戻った。remove で途中でやめさせたときは呼ばない。seen が false なら、見せる前に引っこめた */
  done: (seen?: boolean) => void;
}

/** 起きている間、訪問者のすることを伝える */
export interface PageFx {
  /** 動いた・送った・窓に戻ってきた。見つかった、と思わせて、しまいにする */
  noticed?: () => void;
  move?: (at: Spot) => void;
  /** 見せ場は済んで、名残だけが残っているか。残っている間も、最後まで押した人への答えには場所をゆずる */
  quiet?: () => boolean;
  /** 後始末をして、何もなかったことにする。途中でも、終わったあとでも呼べる */
  remove: () => void;
}

/** 画面いっぱいに重ねる、押しても通り抜ける紙。ヘッダーより手前、2 階層目へ出入りする故障より後ろ（styles/omote-page-fx.css） */
export function createPane(kind: string) {
  const pane = document.createElement('div');
  pane.className = 'omote-page-fx';
  pane.dataset.kind = kind;
  pane.setAttribute('aria-hidden', 'true');
  pane.inert = true;
  document.body.append(pane);
  document.documentElement.dataset.pageFx = kind;
  return {
    pane,
    remove() {
      pane.remove();
      if (document.documentElement.dataset.pageFx === kind) delete document.documentElement.dataset.pageFx;
    },
  };
}

/** まとめて止められる時計 */
export function createClock() {
  const timers = new Set<number>();
  return {
    later(ms: number, act: () => void) {
      const timer = window.setTimeout(() => { timers.delete(timer); act(); }, ms);
      timers.add(timer);
    },
    stop() { timers.forEach(timer => window.clearTimeout(timer)); timers.clear(); },
  };
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const ease = (from: number, to: number, at: number) => { const t = clamp((at - from) / (to - from)); return t * t * (3 - 2 * t); };
export const between = (low: number, high: number) => low + Math.random() * (high - low);
