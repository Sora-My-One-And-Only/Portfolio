import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { type FC } from 'react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import type { Piece } from '../../../lib/scene/kratos-pieces';
import { soundFX } from '../../../lib/sound';
import { shortGame } from '../../../lib/short-game';
import type { AnalysisProps } from '../props';
import { Boss } from './Boss';
import { Raven } from './KratosEggs';
import { KratosTitle } from './KratosTitle';
import { Relief } from './Relief';

const ARTICLES = frontArticles('kratos');

/** 記事に付けるルーン。古い文字の並びの、はじめの 6 文字 */
const LETTERS: readonly Piece[] = ['rune-f', 'rune-u', 'rune-th', 'rune-a', 'rune-r', 'rune-k'];

/** ゲーム分析：世界の樹。枝から下がる 6 枚の板を指すと、幹のうろに、その記事の景色が映る */
export const KratosAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [open, setOpen] = useChapterChoice('analysis', 1);
  const look = (i: number) => {
    if (i === open) return;
    soundFX.playBlip();
    setOpen(i);
  };
  const article = ARTICLES[open];
  return (
    <section id="analysis" className="kr-section kr-analysis">
      <Relief piece="tree" className="kr-tree" />
      <div className="kr-hollow">
        <header data-soot="0.6">
          <KratosTitle runes="ᚱᚢᚾᚨ">{t.title}</KratosTitle>
          <p className="kr-lead">{t.lead}</p>
        </header>
        <figure key={article.id} aria-hidden="true" onClick={() => onOpen(article.id)}>
          <img src={assetUrl(article.cover)} alt="" />
          <figcaption data-soot="0.6"><small>{article.game[locale]}</small>{phrase(article.title[locale])}</figcaption>
        </figure>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </div>
      <ul className="kr-leaves">
        {ARTICLES.map((one, i) => (
          <li key={one.id} data-open={i === open || undefined}>
            <Relief piece="slab" lit={i === open} /><Relief piece={LETTERS[i]} className="kr-letter" lit={i === open} />
            <button type="button" data-soot="0.58" onPointerEnter={() => look(i)} onFocus={() => look(i)} onClick={() => onOpen(one.id)}>
              <small>{shortGame(one.game[locale])}</small><strong>{phrase(one.title[locale])}</strong>
            </button>
          </li>
        ))}
      </ul>
      <Boss rune="rune-r" />
      <Raven at="analysis" locale={locale} />
    </section>
  );
};
