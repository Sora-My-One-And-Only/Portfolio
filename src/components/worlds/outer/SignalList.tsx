import { useEffect, useRef, useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { CardPreview } from '../../profile/ProfileCards';
import { watchView } from '../../../lib/in-view';

const [WIDTH, HEIGHT, POINTS] = [320, 44, 80];

/** 楽器ごとに違う、信号の波の形 */
const VOICES: ((x: number, t: number) => number)[] = [
  (x, t) => Math.sin(x * 9 - t * 2.1) * Math.sin(x * 2 + t * 0.4),
  (x, t) => Math.asin(Math.sin(x * 13 - t * 2.6)) * 0.6 * (0.6 + 0.4 * Math.sin(x * 3 - t)),
  (x, t) => Math.sin(x * 21 - t * 3.4) * Math.exp(-((x * 2.2 - t * 0.7) % 2.1 + 2.1) % 2.1 * 1.4),
  (x, t) => Math.sin(x * 6 - t * 1.7) * 0.6 + Math.sin(x * 17 + t * 2.2) * 0.35,
];

const wave = (voice: number, t: number, loud: number) => Array.from({ length: POINTS + 1 }, (_, i) => {
  const x = i / POINTS;
  const y = HEIGHT / 2 + VOICES[voice](x * 2, t) * loud * Math.sin(x * Math.PI) * HEIGHT / 2;
  return `${i ? 'L' : 'M'}${(x * WIDTH).toFixed(1)} ${y.toFixed(1)}`;
}).join('');

/** 信号探知機に入る、4 つの音。合わせた信号だけが大きく波打ち、中身が聞こえてくる */
export const SignalList: FC<{ locale: Locale; onOpen: (topic: ProfileTopic) => void }> = ({ locale, onOpen }) => {
  const t = PROFILE_COPY[locale];
  const [tuned, setTuned] = useState(0);
  const now = useRef(tuned);
  now.current = tuned;
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const paths = [...list.current!.querySelectorAll<SVGPathElement>('.ow-wave')];
    const loud = paths.map((_, i) => (i === now.current ? 0.9 : 0.16));
    const draw = (time: number) => paths.forEach((path, i) => {
      loud[i] += ((i === now.current ? 0.9 : 0.16) - loud[i]) * 0.08;
      path.setAttribute('d', wave(i, time, loud[i]));
    });
    draw(1);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const loop = (ms: number) => { draw(ms / 1000); raf = requestAnimationFrame(loop); };
    const view = watchView(entry => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(loop);
    });
    view.observe(list.current!);
    return () => { cancelAnimationFrame(raf); view.disconnect(); };
  }, []);

  return (
    <ul ref={list} className="ow-signals">
      {PROFILE_TOPICS.map((topic, i) => (
        <li key={topic} data-on={i === tuned || undefined}>
          <button type="button" onPointerEnter={() => setTuned(i)} onFocus={() => setTuned(i)} onClick={() => onOpen(topic)}>
            <strong>{t.cards[topic].title}</strong>
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true"><path className="ow-wave" fill="none" vectorEffect="non-scaling-stroke" /></svg>
            <ArrowRight className="h-4 w-4 shrink-0" />
            <span className="ow-signal-more"><span><CardPreview topic={topic} locale={locale} /></span></span>
          </button>
        </li>
      ))}
    </ul>
  );
};
