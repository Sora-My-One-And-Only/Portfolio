import '../styles/world-carry.css';

/** 行き先の絵が現れるのを待つ、いちばん長い時間（ミリ秒） */
const PATIENCE = 1800;

export interface CarryOptions {
  /** 飛んでいる長さ（ミリ秒） */
  ms?: number;
  /** 進み具合（0〜1）を、道のりの割合に直す。その世界らしい重さにする */
  ease?: (x: number) => number;
  /** 飛んでいるものに付ける class。縁・影・材質は、その世界の CSS で決める */
  className?: string;
  /** 途中の形。x は 0〜1。傾き・反り・切り抜きを足したいときに使う */
  shape?: (x: number, ghost: HTMLElement) => void;
  /** 着いた瞬間 */
  onLand?: () => void;
}

const ease = (x: number) => 1 - (1 - x) ** 4;

/**
 * 押した品物を、そのまま次のページの絵の場所まで運ぶ（戻るときは、もとの場所へ）。
 * ページの入れ替わりは PageStage に任せ、その上に、写し 1 枚だけを重ねて飛ばす。行き先は動いていてもよく、着くまで追いかける。
 * from は運ぶもの（写真なら img）、to は、次のページの中の行き先（CSS の選び方）。ページを開く直前に呼ぶ。
 */
export function carry(from: Element | null, to: string, { ms = 760, ease: pace = ease, className = '', shape, onLand }: CarryOptions = {}) {
  if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  if (!start.width || !start.height) return;
  const ghost = document.createElement('div');
  ghost.className = `world-carry ${className}`;
  ghost.setAttribute('aria-hidden', 'true');
  const copy = from.cloneNode(true) as HTMLElement;
  copy.removeAttribute('id');
  ghost.append(copy);
  const put = (x: number, y: number, w: number, h: number) => { ghost.style.transform = `translate(${x}px, ${y}px)`; ghost.style.width = `${w}px`; ghost.style.height = `${h}px`; };
  put(start.left, start.top, start.width, start.height);
  document.body.append(ghost);
  const begun = performance.now();
  let target: HTMLElement | null = null, since = 0, spent = 0;
  const frame = (now: number) => {
    target = target?.isConnected ? target : document.querySelector<HTMLElement>(to);
    const box = target?.getBoundingClientRect();
    if (!target || !box?.width) {
      if (now - begun < PATIENCE) return void requestAnimationFrame(frame);
      ghost.remove();
      return;
    }
    if (!since) { since = now; target.style.opacity = '0'; }
    // ページの入れ替えで手が止まっても、飛んでいるところを飛ばさない（1 コマで進むのは、40 ミリ秒まで）
    spent += Math.min(40, now - since);
    since = now;
    const x = Math.min(1, spent / ms), k = pace(x), mix = (a: number, b: number) => a + (b - a) * k;
    put(mix(start.left, box.left), mix(start.top, box.top), mix(start.width, box.width), mix(start.height, box.height));
    shape?.(x, ghost);
    if (x < 1) return void requestAnimationFrame(frame);
    target.style.opacity = '';
    ghost.remove();
    onLand?.();
  };
  requestAnimationFrame(frame);
}
