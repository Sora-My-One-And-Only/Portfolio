import type { FC } from 'react';
import { ANALYSIS_COPY, GAME_ANALYSES } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { AnalysisProps } from '../props';
import { RiftTitle } from './RiftTitle';

/** ゲーム分析：試合の読みこみ画面。12 本の記事の札が並び、指した札の輪が 100% まで満ちる */
export const RiftAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  return (
    <section id="analysis" className="rf-section rf-analysis">
      <header>
        <RiftTitle>{t.title}</RiftTitle>
        <p className="rf-lead">{t.lead}</p>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </header>
      <ul className="rf-loading">
        {GAME_ANALYSES.map(article => (
          <li key={article.id}>
            <button type="button" onClick={() => onOpen(article.id)}>
              <img src={assetUrl(article.cover)} alt="" loading="lazy" />
              <span><small>{article.game[locale]}</small><strong>{phrase(article.title[locale])}</strong></span>
              <i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
