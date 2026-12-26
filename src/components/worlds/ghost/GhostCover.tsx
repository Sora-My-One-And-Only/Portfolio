import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { GHOST_WORDS } from '../../../content/world-words/ghost';
import { useWide } from '../../../hooks/useWide';
import { mountain, PEAK } from '../../../lib/ghost/mountain';
import { rabbit } from '../../../lib/ghost/rabbit';
import { wind } from '../../../lib/ghost/wind';
import { soundFX } from '../../../lib/sound';
import { WorldMark } from '../WorldMark';
import { GhostInk } from './GhostInk';
import { GhostTitle } from './GhostTitle';

/** 表紙：何もない紙の左に標志、右に 2 筆の山。その手前に、笠をかぶったうさぎが座って、山を見ている */
export const GhostCover: FC<{ locale: Locale }> = ({ locale }) => {
  const wide = useWide();
  return (
    <section id="top" className="gh-cover">
      <h1 className="sr-only">Sora Studio</h1>
      {/* 景色を描けない端末だけで見える、山（ふだんは、うしろの画布が描く） */}
      <GhostInk className="gh-peak" ms={2600} draw={(ctx, w, h) => { ctx.scale(w / PEAK.width, h / PEAK.height); mountain(ctx); }} />
      <WorldMark world="ghost" day className="gh-cover-mark" />
      <div className="gh-job">
        <GhostTitle as="p" text={EDITORIAL_COPY[locale].titleMain} locale={locale} vertical={wide} wrap={!wide} delay={1500} />
        <i className="gh-seal" aria-hidden="true">{GHOST_WORDS[locale].seal}</i>
      </div>
      <GhostRabbit label={GHOST_WORDS[locale].rabbit} />
    </section>
  );
};

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 座っているうさぎ。押すと、笠を傾けて、おじぎを返す。続けて 3 度挨拶すると、深く頭を下げて、風が吹く */
const GhostRabbit: FC<{ label: string }> = ({ label }) => {
  const [bow, setBow] = useState(0);
  const raf = useRef(0), bows = useRef<number[]>([]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const greet = () => {
    const from = performance.now();
    bows.current = [...bows.current.filter(at => from - at < 7000), from];
    const third = bows.current.length >= 3;
    if (third) { bows.current = []; wind.gust(2.4); } else soundFX.playBlip(520);
    if (calm) return;
    cancelAnimationFrame(raf.current);
    const step = (now: number) => {
      const t = (now - from) / (third ? 2600 : 1500);
      setBow(t >= 1 ? 0 : Math.sin(Math.min(1, t / 0.36) * Math.PI / 2) * (t < 0.6 ? 1 : 1 - ((t - 0.6) / 0.4) ** 2));
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  return (
    <button type="button" className="gh-rabbit" data-quiet aria-label={label} onClick={greet}>
      <GhostInk ms={1500} delay={2100} draw={(ctx, w) => { ctx.scale(w / 300, w / 300); rabbit(ctx, bow); }} />
    </button>
  );
};
