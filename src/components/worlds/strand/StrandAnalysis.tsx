import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { StrandHead } from './StrandHead';

const ARTICLES = frontArticles('strand');

/** ゲーム分析：左に題名の一覧、右に、いま指している記事の絵と要約が留まる */
export const StrandAnalysis: FC<{ locale: Locale; onOpen: (id?: string) => void }> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [active, setActive] = useChapterChoice('analysis');

  return (
    <section id="analysis" className="st-section st-analysis">
      <StrandHead num="03" title={t.title} lead={t.lead} />
      <div className="st-log">
        <ol className="st-fog">
          {ARTICLES.map((article, i) => (
            <li key={article.id} data-on={i === active || undefined}>
              <button type="button" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => onOpen(article.id)}>
                <img src={assetUrl(article.cover)} alt="" loading="lazy" className="st-log-thumb" />
                <span><small>{article.game[locale]}</small>{phrase(article.title[locale])}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="st-log-view" aria-hidden="true">
          <div className="st-log-frame">
            {ARTICLES.map((article, i) => <img key={article.id} src={assetUrl(article.cover)} alt="" loading="lazy" data-on={i === active || undefined} />)}
            <i key={active} />
          </div>
          <p className="st-fog">{ARTICLES[active].summary[locale]}</p>
        </div>
      </div>
      <div className="st-more st-fog">
        <button type="button" onClick={() => onOpen()}>{t.readAll}<ArrowRight className="h-5 w-5" strokeWidth={1.3} /></button>
      </div>
    </section>
  );
};
