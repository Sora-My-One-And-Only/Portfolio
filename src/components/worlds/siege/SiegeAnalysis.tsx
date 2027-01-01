import { useEffect, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { useGlide } from '../../../hooks/useGlide';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { link } from '../../../lib/siege/link';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Band, Title } from './SiegeBits';

const ARTICLES = frontArticles('siege');
const MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Report: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: () => void }> = ({ i, locale, old, way, onOpen }) => {
  const one = ARTICLES[i];
  return (
    <article className="sg-report" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="sg-game">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="sg-summary">{one.summary[locale]}</p>
      <button type="button" className="btn-3d-primary" onClick={onOpen}>{SIEGE_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button>
    </article>
  );
};

/** ゲーム分析：監視カメラの部屋。小さな画面を押すと、大きな画面へ映り、部屋の明かりも、その絵の色になる */
export const SiegeAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = SIEGE_WORDS[locale], { bind, go, index } = useGlide({ count: MANY, start: last, loop: true, unit: () => Math.min(420, innerWidth * 0.5), spring: { stiffness: 220, damping: 28, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { now, before, way } = useSwap(index, MANY);
  useEffect(() => { link.feed = index; }, [index]);
  const open = (i: number) => { carry(document.querySelector('.sg-screen img'), '.world-siege > div .card-3d-console > button > img', { ms: 820, className: 'sg-carried' }); onOpen(ARTICLES[i].id); };
  return (
    <section id="analysis" className="sg-chapter sg-analysis">
      <div className="sg-stage"><Band />
        <div className="sg-in">
          <div className="sg-head"><Title>{t.title}</Title><p className="sg-lead">{t.lead}</p><button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button></div>
          <div className="sg-reports">{before !== now && <Report key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={() => {}} />}<Report key={now} i={now} locale={locale} way={way} onOpen={() => open(now)} /></div>
          <div className="sg-feeds" {...bind}>
            <button type="button" className="sg-screen" tabIndex={-1} aria-hidden="true" onClick={() => open(now)}><img src={assetUrl(ARTICLES[now].cover)} alt="" width={1920} height={620} draggable={false} /></button>
            <ol aria-label={w.feeds}>{ARTICLES.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.game[locale]} onPointerEnter={() => { link.hover = i; }} onPointerLeave={() => { link.hover = -1; }} onClick={() => (i === index ? open(i) : go(i))}><span>{one.game[locale].split(/ \/ |・/)[0]}</span></button></li>)}</ol>
          </div>
        </div>
      </div>
    </section>
  );
};
