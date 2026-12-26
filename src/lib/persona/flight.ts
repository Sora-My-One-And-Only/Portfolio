import { BEAT } from './burst';
import { jitter } from './letters';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const POSES = 5, STEP = BEAT * 0.8;
/** 手札を離れてから、刺さるまで（ミリ秒） */
export const FLIGHT = POSES * STEP;
const homes = new WeakMap<HTMLElement, DOMRect>();
/** 手札にある間の、札の場所を覚えておく。投げた瞬間は、もう刺さった所の版面になっているため */
export const remember = (cards: Iterable<HTMLElement>) => { for (const one of cards) if (one.dataset.sent === undefined) homes.set(one, one.getBoundingClientRect()); };

/** 札を、手札の場所から、いまの場所（刺さる所）まで投げる：抜いて、手前を大きく回りながら渡り、刺さる。動かせないときは false */
export function fly(card: HTMLElement) {
  const from = homes.get(card), to = card.getBoundingClientRect(), turn = card.querySelector<HTMLElement>('.ps-card-turn');
  if (calm || !from || !to.width || !turn) return false;
  const [dx, dy, k] = [from.left + from.width / 2 - to.left - to.width / 2, from.top + from.height / 2 - to.top - to.height / 2, from.width / to.width], hold = { easing: 'steps(1, end)' };
  const at = (x: number, y: number, size: number, spin: number) => ({ transform: `translate(${(dx * x).toFixed(1)}px, ${(dy * x + y).toFixed(1)}px) rotate(${spin}deg) scale(${size.toFixed(2)})`, ...hold });
  card.animate([at(1, -innerHeight * 0.06, k * 1.12, -8), at(0.9, -innerHeight * 0.17, k * 1.45, 24), at(0.56, -innerHeight * 0.2, k * 1.9, 150), at(0.2, -innerHeight * 0.07, 1.5, 300), at(0, 0, 0.86, 352), { transform: 'none' }], { duration: FLIGHT + STEP });
  turn.animate([0, 0, 180, 180, 0, 0].map(a => ({ transform: `rotateY(${a}deg)`, ...hold })), { duration: FLIGHT + STEP });
  return true;
}

/** 刺さった所から、紙くずが飛び散る。落ちたら、消える */
export function scatter(box: HTMLElement, x: number, y: number, many = 14) {
  if (calm) return;
  const base = box.getBoundingClientRect(), [px, py] = [x - base.left, y - base.top], seed = performance.now() % 997;
  for (let i = 0; i < many; i++) {
    const bit = document.createElement('i'), a = i / many * Math.PI * 2 + jitter(seed, i) * 0.5, far = 90 + (jitter(seed, i + 20) + 1) * 110, size = 9 + (jitter(seed, i + 40) + 1) * 12, spin = jitter(seed, i + 60) * 400;
    bit.className = 'ps-bit';
    bit.style.cssText = `left:${px}px;top:${py}px;width:${size}px;height:${size * (0.6 + Math.abs(jitter(seed, i + 80)) * 0.8)}px;background:${['#fff', '#070607', '#ee1f1f', '#fff'][i % 4]}`;
    box.append(bit);
    const pose = (k: number, drop: number) => ({ transform: `translate(${(Math.cos(a) * far * k).toFixed(1)}px, ${(Math.sin(a) * far * k + drop).toFixed(1)}px) rotate(${(spin * k).toFixed(0)}deg)`, easing: 'steps(1, end)' });
    bit.animate([pose(0.2, 0), pose(0.55, 0), pose(0.8, 8), pose(0.94, 34), pose(1, 78), pose(1.04, 140), pose(1.06, 220)], { duration: BEAT * 7 }).finished.then(() => bit.remove(), () => bit.remove());
  }
}
