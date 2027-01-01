import { useState, type CSSProperties, type FC } from 'react';
import { allArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import { Leafer } from '../Leafer';
import type { AnalysisProps } from '../props';
import { useLeaves } from '../useLeaves';
import { Ascii } from './Ascii';

const ARTICLES = allArticles('portal'), /** 1 画面に出す行（world-portal-sections.css の .pt-list ol とそろえる） */ ROWS = 6;
/** 最後に見ていた記事。記事から戻ったときに、同じ画面を出す */
let last = 0;

/** ゲーム分析：明かりの落ちた部屋の、琥珀色の文字の端末。左に題名の一覧（6 行で 1 画面。送ると、打ち直される）、右上に、文字で描いた記事の絵、右下に、選んだ記事 */
export const PortalAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale];
  const [active, setActive] = useState(last);
  const show = (i: number) => { last = i; setActive(i); };
  const { page, pages, from, to, leaves, list, keys } = useLeaves<HTMLOListElement>(ARTICLES.length, ROWS, active, i => { soundFX.playTurn(); show(i); });
  const article = ARTICLES[active];
  return (
    <section id="analysis" className="pt-room-section">
      <div className="pt-stage pt-analysis">
        <div className="pt-terminal" data-sheet="terminal">
          <div className="pt-list">
            <h2>{t.title}</h2>
            <p>{t.lead}</p>
            <ol key={page} ref={list} start={from + 1} onKeyDown={keys}>
              {ARTICLES.slice(from, to).map((one, row) => (
                <li key={one.id} style={{ '--i': row } as CSSProperties}>
                  <button type="button" aria-current={from + row === active || undefined} onClick={() => onOpen(one.id)} onPointerEnter={() => show(from + row)} onFocus={() => show(from + row)}>
                    <i aria-hidden="true">{String(from + row + 1).padStart(2, '0')}</i>{phrase(one.title[locale])}<small>{shortGame(one.game[locale])}</small>
                  </button>
                </li>
              ))}
            </ol>
            <div className="pt-foot">
              <Leafer leaves={leaves} locale={locale} prev="[ < ]" next="[ > ]">PAGE {page + 1}/{pages}</Leafer>
              <button type="button" className="pt-all" onClick={() => onOpen()}>&gt; {t.readAll}<b aria-hidden="true" /></button>
            </div>
          </div>
          <div className="pt-record" key={article.id} aria-hidden="true">
            <p>{article.game[locale]}</p>
            <strong>{phrase(article.title[locale])}</strong>
            <p>{article.summary[locale]}</p>
          </div>
          <Ascii src={assetUrl(article.cover)} />
        </div>
      </div>
    </section>
  );
};
