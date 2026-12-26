import type { MotionValue } from 'motion/react';
import { clamp } from '../stage/maths';

/** 車両 1 つ分ずつ、引っ張られるのが遅れる（ミリ秒）。連結器の遊び（すき間の割合） */
const [LAG, SLACK] = [44, 0.42];
/** 機関車と炭水車の長さ（車両 1 両を 1 とする）。入ってくるときに、先に通る */
const PULLER = 1.52;
/** 章に入るスクロールの、どこから列車が見え始めるか */
const ENTERS = 0.50;

/** 貨車を 1 両ずつ動かす。先頭が動くと、連結器がのびて、うしろの車両が、順に引かれて動き出す。enters なら、章に入る間に、画面の右から走りこんでくる */
export function coupling(track: HTMLElement, at: MotionValue<number>, enters: boolean) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cars = [...track.querySelectorAll<HTMLElement>('[data-car]')], section = track.closest('section')!, trail: [number, number][] = []; let raf = 0;
  const then = (now: number, ms: number) => { const goal = now - ms; for (let i = trail.length - 1; i > 0; i--) if (trail[i - 1][0] <= goal) { const [[a, x], [b, y]] = [trail[i - 1], trail[i]]; return x + (y - x) * clamp((goal - a) / Math.max(1, b - a)); } return trail[0][1]; };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame); trail.push([now, at.get()]); while (trail.length > 3 && now - trail[1][0] > LAG * cars.length + 60) trail.shift();
    const box = section.getBoundingClientRect(); if (box.top > innerHeight * 1.2 || box.bottom < -200) return;
    const wide = track.clientWidth, long = cars[0].offsetWidth, gap = long * 0.062, k = enters ? clamp((1 - box.top / innerHeight - ENTERS) / (1 - ENTERS)) : 1, off = (1 - k) ** 2.1 * ((wide + long) / 2 + long * PULLER); let front = 0;
    cars.forEach((one, i) => { const want = (long + gap) * (i - (calm ? at.get() : then(now, i * LAG))); front = i ? Math.min(front + long + gap * (1 + SLACK), Math.max(front + long + gap * (1 - SLACK), want)) : want; one.style.transform = `translate3d(${((wide - long) / 2 + front + off).toFixed(2)}px, 0, 0)`; });
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
