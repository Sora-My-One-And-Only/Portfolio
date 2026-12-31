import type { FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { PAGE } from '../../content/artbook/pages';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../content/game-analysis';
import type { Locale } from '../../content/interface-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { usePointedArticle } from '../../hooks/usePointedArticle';
import { assetUrl } from '../../lib/asset-url';
import { phrase } from '../../lib/phrase';
import { soundFX } from '../../lib/sound';
import { Spread } from '../home/book/Spread';

const READ: Record<Locale, string> = { ja: 'この記事を読む', zh: '读这篇', en: 'Read this article' };

/**
 * ゲーム分析の章 (`#analysis`)。見開きの端から端までの絵と、右のページの目次。
 * 目次の題名を指すと、絵と、左のページの紹介が、その記事のものに替わる。狭い画面では、絵の付いた目次を縦に並べる
 */
export const GameAnalysisSection: FC<{
  locale: Locale;
  onOpen: (analysisId?: string) => void;
}> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const { now, before, point } = usePointedArticle(GAME_ANALYSES);
  const chapter = EDITORIAL_COPY[locale].nav.analysis;

  return (
    <section id="analysis" className="bk bk-analysis">
      <Spread page={PAGE.analysis} left={chapter} right={chapter}>
        <button type="button" className="bk-panorama" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(now.id)}>
          {[before, now].map((article) => article && (
            <img key={article.id} src={assetUrl(article.cover)} width={1920} height={620} alt="" loading="lazy" decoding="async" draggable={false} data-over={(before && article === now) || undefined} />
          ))}
        </button>

        <div className="bk-leaf bk-article">
          <h2>{t.title}</h2>
          <p className="bk-lead">{t.lead}</p>
          <div key={now.id} className="bk-article-now">
            <p className="bk-article-game">{now.game[locale]}</p>
            <h3>{phrase(now.title[locale])}</h3>
            <p className="bk-text">{now.summary[locale]}</p>
          </div>
          <div className="bk-actions">
            <button type="button" className="bk-btn" data-main onMouseEnter={() => soundFX.playBlip(580)} onClick={() => onOpen(now.id)}>
              {READ[locale]}<ArrowRight aria-hidden="true" />
            </button>
            <button type="button" className="bk-btn" onMouseEnter={() => soundFX.playBlip(620)} onClick={() => onOpen()}>
              {t.readAll}<ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="bk-leaf bk-titles">
          <ol>
            {GAME_ANALYSES.map((article) => (
              <li key={article.id}>
                <button
                  type="button"
                  data-now={article.id === now.id || undefined}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && point(article)}
                  onFocus={() => point(article)}
                  onClick={() => onOpen(article.id)}
                >
                  <img src={assetUrl(article.cover)} width={1920} height={620} alt="" loading="lazy" decoding="async" draggable={false} />
                  <span>{phrase(article.title[locale])}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </Spread>
    </section>
  );
};
