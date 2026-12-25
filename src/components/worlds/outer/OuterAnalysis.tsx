import { useRef, useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { useInView } from 'motion/react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { OuterEggs } from './OuterEggs';

/** 航行記録の、記事ごとの場所（板の幅と高さを 100 とした、札の真ん中）と、つながる記事。記事は GAME_ANALYSES の並び順 */
const PLACES = [[9, 21], [34, 15], [58, 26], [83, 17], [42, 50], [15, 54], [66, 60], [91, 52], [28, 84], [8, 86], [52, 86], [82, 84]];
const LINKS = [[0, 1], [1, 2], [2, 3], [1, 4], [0, 5], [4, 5], [2, 4], [4, 6], [6, 7], [3, 7], [5, 9], [8, 5], [8, 10], [10, 6], [11, 7], [11, 6], [9, 8]];
/** 札の色。星ごとに違う色で、同じ種類の記事をまとめる */
const HUES = ['#e2824a', '#6fc28b', '#d8b25c', '#7fb9d8', '#b18fe0', '#d8695f', '#e2824a', '#7fb9d8', '#6fc28b', '#d8b25c', '#d8695f', '#b18fe0'];

/** ゲーム分析：航行記録。記事どうしが線でつながり、1 つを指すと、つながっている記事だけが明るく残る */
export const OuterAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const board = useRef<HTMLDivElement>(null);
  const seen = useInView(board, { once: true, amount: 0.2 });
  const [held, setHeld] = useState<number | null>(null);
  const touches = (i: number) => held === null || i === held || LINKS.some(link => link.includes(i) && link.includes(held));

  return (
    // 札のすき間は、うしろの景色に押す手を渡している（world-outer-eggs.css）ので、板の外へ出たかは、場所で見る
    <section id="analysis" className="ow-section ow-analysis" onPointerMove={event => { if (held !== null && event.clientY < (board.current?.getBoundingClientRect().top ?? 0)) setHeld(null); }} onPointerLeave={() => setHeld(null)}>
      <header>
        <h2>{t.title}</h2>
        <p className="ow-lead">{t.lead}</p>
        <button type="button" onClick={() => onOpen()}>{t.readAll}<ArrowRight className="h-4 w-4" /></button>
      </header>
      <div className="ow-log" tabIndex={-1}>
        <div ref={board} className="ow-log-board" data-seen={seen || undefined}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {LINKS.map(([a, b], i) => (
              <line key={i} x1={PLACES[a][0]} y1={PLACES[a][1]} x2={PLACES[b][0]} y2={PLACES[b][1]} pathLength={1} vectorEffect="non-scaling-stroke"
                data-lit={held !== null && (a === held || b === held) || undefined} data-dim={held !== null && a !== held && b !== held || undefined} style={{ '--n': i } as CSSProperties} />
            ))}
          </svg>
          {GAME_ANALYSES.map((article, i) => (
            <button
              key={article.id}
              type="button"
              className="ow-note"
              data-dim={!touches(i) || undefined}
              style={{ left: `${PLACES[i % PLACES.length][0]}%`, top: `${PLACES[i % PLACES.length][1]}%`, '--hue': HUES[i % HUES.length], '--n': i } as CSSProperties}
              onPointerEnter={() => setHeld(i)}
              onFocus={() => setHeld(i)}
              onBlur={() => setHeld(null)}
              onClick={() => onOpen(article.id)}
            >
              <small>{article.game[locale]}</small>
              <img src={assetUrl(article.cover)} alt="" loading="lazy" />
              <strong>{phrase(article.title[locale])}</strong>
            </button>
          ))}
        </div>
      </div>
      <OuterEggs locale={locale} room={3} names={['banjo']} />
    </section>
  );
};
