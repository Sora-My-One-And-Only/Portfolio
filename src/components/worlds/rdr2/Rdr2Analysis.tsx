import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { WIDE } from '../../../lib/rdr2/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Title } from './Rdr2Bits';

const ARTICLES = frontArticles('rdr2');

/** 最後に一面に載せた記事 */
let last = 0;
/** 一面の記事 */
const Front: FC<{ i: number; locale: Locale; old?: boolean; onOpen: () => void }> = ({ i, locale, old, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="rd-front" data-old={old || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="rd-game">{one.game[locale]}</p><h3>{phrase(one.title[locale])}</h3>
      <button type="button" className="rd-photo" tabIndex={-1} aria-hidden="true" onClick={onOpen}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <div className="rd-story"><p className="rd-summary">{one.summary[locale]}</p><button type="button" className="btn-3d-primary" onClick={onOpen}>{RDR2_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button></div>
    </article>
  );
};

/** ゲーム分析：1 枚の新聞。見出しを選ぶと、墨のローラーが一面を通って、その記事が刷られる */
export const Rdr2Analysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], [{ now, before }, setNow] = useState({ now: last, before: last }), wide = useMedia(WIDE);
  const open = (i: number) => { carry(document.querySelector('.rd-front:not([data-old]) .rd-photo img'), '.world-rdr2 > div .card-3d-console > button > img', { ms: 820, className: 'rd-carried' }); onOpen(ARTICLES[i].id); };
  // 縦に並ぶ版面では、一面が、見出しの列のずっと上にあるので、そのまま記事を開く
  const pick = (i: number) => { if (!wide) return onOpen(ARTICLES[i].id); if (i === now) return open(i); last = i; soundFX.playTurn(); setNow({ now: i, before: now }); };
  return (
    <section id="analysis" className="rd-chapter rd-analysis">
      <div className="rd-paper">
        <div className="rd-mast"><p className="rd-lead">{t.lead}</p><Title>{t.title}</Title><div><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div></div>
        <p className="rd-dateline"><span>{RDR2_WORDS[locale].issue.replace('{n}', `${ARTICLES.length}`)}</span></p>
        <div className="rd-news">
          <div className="rd-press">{before !== now && <Front key={`old-${before}`} i={before} locale={locale} old onOpen={() => {}} />}<Front key={now} i={now} locale={locale} onOpen={() => open(now)} />{before !== now && <i key={`roll-${now}`} className="rd-roller" aria-hidden="true" />}</div>
          <ol className="rd-heads" aria-label={RDR2_WORDS[locale].posts}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" aria-current={(wide && i === now) || undefined} onClick={() => pick(i)}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} loading="lazy" draggable={false} /><span><small>{one.game[locale]}</small><b>{phrase(one.title[locale])}</b></span></button></li>)}</ol>
        </div>
      </div>
    </section>
  );
};
