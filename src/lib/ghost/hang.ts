import { wind } from './wind';
import { watchView } from '../in-view';

/** 吊るした紙を、風でなびかせる。1 枚ずつ、重さと、風の当たり方が違う。戻り値を呼ぶと、止まる */
export function hang(papers: readonly HTMLElement[]) {
  if (!papers.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const swing = papers.map((_, i) => ({ a: 0, v: 0, k: 26 + (i * 7) % 11, lag: i * 0.13 }));
  let raf = 0, last = 0;
  const step = (now: number) => {
    raf = requestAnimationFrame(step);
    wind.tick(now);
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    swing.forEach((s, i) => {
      const push = wind.blow * (5.4 + 3 * Math.sin(now / 1000 * 1.7 + s.lag * 6)) - s.a;
      s.v += (push * s.k - s.v * 3.4) * dt;
      s.a += s.v * dt;
      papers[i].style.rotate = `${-s.a.toFixed(2)}deg`;
    });
  };
  const view = watchView(entry => { cancelAnimationFrame(raf); if (entry.isIntersecting) raf = requestAnimationFrame(step); });
  view.observe(papers[Math.floor(papers.length / 2)]);
  return () => { cancelAnimationFrame(raf); view.disconnect(); };
}
