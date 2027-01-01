import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WORLD_COPY } from '../../../content/worlds';
import type { Section } from '../../../lib/navigation';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import { WAY_ID } from './StrandStops';

/** 画面の 1px を何メートルとして数えるか */
const METRES = 0.25;
const metres = new Intl.NumberFormat('en');

/**
 * 道のり。広い画面では左の縦の線、狭い画面では下の横の線。章が中継地点で、歩いた分だけ橙色になる。
 * 専用ページ（away）では、章の印を出さず、そのページをどこまで進んだかだけを示す。記事では、見出しが中継地点になる（StrandStops）
 */
export const StrandRoute: FC<{
  locale: Locale;
  current: string;
  away: boolean;
  onTop: () => void;
  onNavigate: (id: Section) => void;
}> = ({ locale, current, away, onTop, onNavigate }) => {
  const t = WORLD_COPY[locale];
  const chapters = chaptersOf(locale);
  const left = useRef<HTMLSpanElement>(null);
  const way = useRef<HTMLDivElement>(null);
  const measure = () => {
    const length = document.documentElement.scrollHeight - innerHeight;
    const rest = length - window.scrollY;
    if (away) way.current?.style.setProperty('--gone', String(length > 0 ? Math.min(1, window.scrollY / length) : 0));
    const distance = metres.format(Math.max(0, Math.round(rest * METRES / 5) * 5));
    if (left.current && left.current.textContent !== distance) left.current.textContent = distance;
  };
  // 開いた直後や、書体・言語が替わったときは、スクロールしなくてもページの長さが変わる
  useEffect(() => {
    // 携帯の版面では、距離計も専用ページの縦の線も表示しない。
    const narrow = matchMedia('(max-width: 1023px)');
    const watch = new ResizeObserver(measure);
    const stop = () => { watch.disconnect(); window.removeEventListener('scroll', measure); };
    const fit = () => {
      if (narrow.matches) return stop();
      measure();
      watch.observe(document.body);
      window.addEventListener('scroll', measure, { passive: true });
    };
    fit();
    narrow.addEventListener('change', fit);
    return () => { stop(); narrow.removeEventListener('change', fit); };
  }, [away]);
  const reached = chapters.findIndex(({ id }) => id === current) + 1;

  return (
    <nav className="st-route" data-away={away || undefined} aria-label={t.pages} style={{ '--walked': reached / chapters.length } as CSSProperties}>
      <button type="button" className="st-route-home" onClick={onTop} aria-label="Sora">
        <StudioMark frameless className="h-9 w-9" />
      </button>
      <div ref={way} id={WAY_ID} className="st-way" />
      <ol className="st-stations">
        {chapters.map(({ id, num, label }, i) => (
          <li key={id} data-state={i + 1 === reached ? 'here' : i + 1 < reached ? 'passed' : 'ahead'}>
            <button type="button" onClick={() => onNavigate(id)} aria-current={i + 1 === reached ? 'true' : undefined}>
              <i aria-hidden="true" />
              <span><b>{num}</b>{label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="st-route-left" aria-hidden="true"><small>{t.left}</small><span ref={left} /><small>m</small></p>
    </nav>
  );
};
