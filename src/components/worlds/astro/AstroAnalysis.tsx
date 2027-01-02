import { useEffect, useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { deck } from '../../../lib/stage/astro/deck';
import type { AnalysisProps } from '../props';
import { AstroSecret } from './AstroSecret';

const ARTICLES = frontArticles('astro');

/** 最後に見ていた記事。戻ったときに、同じ絵を映しておく */
let last = 0;
deck.covers = ARTICLES.map(one => assetUrl(one.cover));

/** ゲーム分析：砂から顔だけを出した、大きなロボット。左のゲームの名前を指すと、面罩に、その記事の絵が映る。題名は、器に印刷してある */
export const AstroAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = ASTRO_WORDS[locale];
  const [now, setNow] = useState(last), one = ARTICLES[now];
  const show = (i: number) => { if (i === now) return; last = i; setNow(i); soundFX.playTurn(); };
  useEffect(() => { deck.article = now; }, [now]);
  const open = () => { carry(document.querySelector('.as-visor img'), '.world-astro > div .card-3d-console > button > img', { ms: 760, className: 'as-carried' }); onOpen(one.id); };
  return (
    <section id="analysis" className="as-analysis">
      <i className="as-ball" data-seat aria-hidden="true" />
      <div className="as-shelf">
        <h2 className="as-title">{t.title}</h2>
        <p className="as-lead">{phrase(t.lead, locale)}</p>
        <ul className="as-games" data-scroll-strip>
          {ARTICLES.map((item, i) => (
            <li key={item.id}><button type="button" aria-current={i === now || undefined} onPointerEnter={event => { if (event.pointerType === 'mouse') show(i); }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) show(i); }} onClick={() => (i === now ? open() : show(i))}>{item.game[locale]}</button></li>
          ))}
        </ul>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </div>
      <button type="button" className="as-visor" data-pin-to="visor" tabIndex={-1} aria-hidden="true" onClick={open}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></button>
      <article className="as-caption" key={now}>
        <div className="as-print">
          <p className="as-kind">{one.game[locale]}</p>
          <h3>{phrase(one.title[locale], locale)}</h3>
        </div>
        <button type="button" className="btn-3d-primary" onClick={open}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
      </article>
      <AstroSecret id="knock" locale={locale} />
    </section>
  );
};
