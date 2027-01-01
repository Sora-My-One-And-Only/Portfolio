import type { Marks } from '../stage/projector';

let half = 0;

/** ふきだしの言葉と場所。端にいる友だちの声も、窓の外へはみ出さないように寄せて、しっぽだけを、話している子のほうへ残す。幅は画面の要素を測らないと分からないので、場面を別の所で描くときも、置くのは画面の側でする */
export function bubble({ text, x, y, size = '', opacity, egg }: NonNullable<Marks['chat']>) {
  const one = document.querySelector<HTMLElement>('.world-walk [data-chat]');
  if (!one) return;
  if (egg) one.dataset.egg = egg;
  else if (one.dataset.egg) delete one.dataset.egg;
  if (text != null && one.textContent !== text) { one.textContent = text; half = one.offsetWidth / 2; }
  if (x != null && y != null) {
    const at = Math.min(innerWidth - half - 8, Math.max(half + 8, x)), tail = Math.min(half - 24, Math.max(24 - half, x - at));
    one.style.transform = `translate(${at.toFixed(1)}px, ${y.toFixed(1)}px)${size}`;
    one.style.setProperty('--tail', `${tail.toFixed(1)}px`);
  }
  one.style.opacity = opacity;
}
