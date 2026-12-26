/** 膨らんで画面をおおうまでと、割れて消えるまで（ミリ秒） */
export const BLOW_MS = 460, POP_MS = 520;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 風船と、割れたときに飛ぶかけらの色（場所ごと） */
const TINTS: Record<string, [string, string]> = {
  about: ['#ffb52e', '#ffd36b'], works: ['#2f62ff', '#19b4ff'], analysis: ['#ff5f86', '#ffa3b9'], page: ['#f4f7ff', '#ffffff'],
};
let last: { x: number; y: number } | null = null;
// 押した所から膨らませるために、最後に押した場所を覚えておく。キーボードで押したときは、その部品の真ん中
addEventListener('click', event => {
  const box = (event.target as Element | null)?.closest?.('a, button')?.getBoundingClientRect();
  last = event.detail && event.clientX ? { x: event.clientX, y: event.clientY } : box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
}, true);

let ball: HTMLElement | null = null;
const spring = 'linear(0, 0.02, 0.09, 0.22, 0.41, 0.64, 0.86, 1.03, 1.09, 1.08, 1.04, 1.01, 1)';

/** ページの切り替え：押した所から、つやつやの風船が膨らんで画面をおおい、次のページの上で、はじけて消える */
export const balloon = {
  blow(kind: string) {
    if (calm) return;
    ball?.remove();
    const { x, y } = last ?? { x: innerWidth / 2, y: innerHeight * 0.6 }, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.32;
    const [low, high] = TINTS[kind] ?? TINTS.page;
    ball = document.createElement('div');
    ball.className = 'as-balloon';
    ball.setAttribute('aria-hidden', 'true');
    ball.style.cssText = `left:${x - far}px;top:${y - far}px;width:${far * 2}px;height:${far * 2}px;--low:${low};--high:${high}`;
    document.body.append(ball);
    ball.animate([{ transform: 'scale(0.015)' }, { transform: 'scale(1)' }], { duration: BLOW_MS, easing: spring, fill: 'both' });
  },
  /** はじける。穴が、膨らんだ所から一気に広がり、ゴムのかけらが飛ぶ */
  pop() {
    const old = ball;
    ball = null;
    if (!old) return;
    const { x, y } = last ?? { x: innerWidth / 2, y: innerHeight * 0.6 }, [low, high] = [old.style.getPropertyValue('--low'), old.style.getPropertyValue('--high')];
    old.animate([{ '--hole': '0%' }, { '--hole': '76%' }] as Keyframe[], { duration: POP_MS * 0.6, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'both' }).finished.then(() => old.remove(), () => old.remove());
    for (let i = 0; i < 16; i++) {
      const bit = document.createElement('i'), a = i / 16 * Math.PI * 2 + (i % 3) * 0.2, far = Math.max(innerWidth, innerHeight) * (0.34 + (i % 4) * 0.14), size = 26 + (i % 5) * 15;
      bit.className = 'as-shred';
      bit.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * 0.72}px;background:${i % 2 ? low : high}`;
      document.body.append(bit);
      const [dx, dy] = [Math.cos(a) * far, Math.sin(a) * far];
      bit.animate([{ transform: 'translate(-50%, -50%) scale(0.2)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${(i % 2 ? 1 : -1) * 260}deg) scale(1)`, offset: 0.55, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + innerHeight * 0.5}px)) rotate(${(i % 2 ? 1 : -1) * 420}deg) scale(0.7)`, opacity: 0 }], { duration: POP_MS + (i % 4) * 90, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' }).finished.then(() => bit.remove(), () => bit.remove());
    }
  },
  clear() { ball?.remove(); ball = null; },
};
