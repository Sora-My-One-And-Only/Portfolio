import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { SeasonCard } from './SeasonCard';

const ARTICLES = frontArticles('last');

/** ゲーム分析：吹雪で真っ白になった通り。白い中に、題名の一覧と、指した 1 本の絵と書き出しだけが見える */
export const LastAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [at, setAt] = useChapterChoice('analysis');
  const article = ARTICLES[at];
  return (
    <section id="analysis" className="lt-screen">
      <div className="lt-stage">
        <SeasonCard locale={locale} at={2} />
        <div className="lt-leaf">
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
          <ol>
            {ARTICLES.map((one, i) => (
              <li key={one.id}>
                <button type="button" data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => onOpen(one.id)}>
                  <span>{phrase(one.title[locale])}</span><small>{one.game[locale]}</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="lt-leaf-right">
          <button key={at} type="button" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(article.id)}>
            <img loading="lazy" decoding="async" src={assetUrl(article.cover)} alt="" width={1920} height={620} />
            <small>{article.game[locale]}</small>
            <strong>{phrase(article.title[locale])}</strong>
            <span>{article.summary[locale]}</span>
          </button>
          <button type="button" className="lt-all" onClick={() => onOpen()}>{t.readAll}</button>
        </div>
      </div>
    </section>
  );
};
