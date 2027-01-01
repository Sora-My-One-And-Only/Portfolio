import { useRef, useState, type CSSProperties, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { useInView } from 'motion/react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { useWide } from '../../../hooks/useWide';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import type { AnalysisProps } from '../props';
import { OuterEggs } from './OuterEggs';

const ARTICLES = frontArticles('outer');

/** 航行記録の、記事ごとの場所（板の幅と高さを 100 とした、札の真ん中）と、つながる記事。記事は ARTICLES の並び順。右側は、割れた星を見せるために空けておく */
const PLACES = [[12, 15], [38.5, 22], [20.5, 50], [47.5, 57], [11, 85], [37, 90]];
/** 縦に長い画面では、左右へずらしながら、1 列に並べる */
const SLIM = [[40, 8], [60, 25], [40, 42], [60, 59], [40, 76], [60, 93]];
const LINKS = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]];
/** 札の色。星ごとに違う色で、同じ種類の記事をまとめる */
const HUES = ['#e2824a', '#6fc28b', '#d8b25c', '#7fb9d8', '#b18fe0', '#d8695f'];

/** ゲーム分析：航行記録。記事どうしが線でつながり、1 つを指すと、つながっている記事だけが明るく残る */
export const OuterAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], places = useWide() ? PLACES : SLIM;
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
      <div className="ow-log" data-scroll-strip tabIndex={-1}>
        <div ref={board} className="ow-log-board" data-seen={seen || undefined}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {LINKS.map(([a, b], i) => (
              <line key={i} x1={places[a][0]} y1={places[a][1]} x2={places[b][0]} y2={places[b][1]} vectorEffect="non-scaling-stroke"
                data-lit={held !== null && (a === held || b === held) || undefined} data-dim={held !== null && a !== held && b !== held || undefined} />
            ))}
          </svg>
          {ARTICLES.map((article, i) => (
            <button
              key={article.id}
              type="button"
              className="ow-note"
              data-dim={!touches(i) || undefined}
              style={{ left: `${places[i][0]}%`, top: `${places[i][1]}%`, '--hue': HUES[i], '--n': i } as CSSProperties}
              onPointerEnter={() => setHeld(i)}
              onFocus={() => setHeld(i)}
              onBlur={() => setHeld(null)}
              onClick={() => onOpen(article.id)}
            >
              <small>{shortGame(article.game[locale])}</small>
              <img src={assetUrl(article.cover)} alt="" width={1920} height={620} loading="lazy" />
              <strong>{phrase(article.title[locale])}</strong>
            </button>
          ))}
        </div>
      </div>
      <OuterEggs locale={locale} room={3} names={['banjo']} />
    </section>
  );
};
