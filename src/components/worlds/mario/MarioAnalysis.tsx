import { useEffect, useState, type FC } from 'react';
import { ArrowRight, RotateCw } from 'lucide-react';
import hats from '../../../assets/scenes/mario/hats.webp';
import { allArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { useSwap } from '../../../hooks/useSwap';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { link, SIDES, TIERS, WIDE } from '../../../lib/mario/link';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { useLeaves } from '../useLeaves';
import { Photo, Seat, Side, Title } from './MarioBits';

/** 棚に挿せるのは 12 枚まで。それより増えた記事は「すべて読む」の先で見せる */
const ARTICLES = allArticles('mario').slice(0, SIDES * TIERS), MANY = ARTICLES.length;
/** 最後に見ていた記事 */
let last = 0;
const Tale: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: () => void; onAll?: () => void }> = ({ i, locale, old, fresh, onOpen, onAll }) => {
  const one = ARTICLES[i];
  return (
    <article className="mo-tale" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mo-role">{one.game[locale]}</p><h3>{phrase(one.title[locale]).replaceAll('』', '』\u2060')}</h3><p className="mo-summary">{one.summary[locale]}</p>
      <div className="mo-reads"><button type="button" className="btn-3d-primary" onClick={onOpen}>{MARIO_WORDS[locale].read}<ArrowRight className="h-4 w-4 shrink-0" /></button><button type="button" className="btn-3d-secondary" onClick={onAll}>{ANALYSIS_COPY[locale].readAll}</button></div>
    </article>
  );
};

/** ゲーム分析：帽子屋の前の、くるくる回る絵はがきの棚。1 枚が 1 本の記事で、手前の面の 4 枚だけが右の一覧に出る。「つぎの面へ」で、棚ごと回る。選ぶと、その 1 枚を抜き出す */
export const MarioAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = MARIO_WORDS[locale], [index, setIndex] = useState(last), { now, before, way } = useSwap(index, MANY), one = ARTICLES[now], fresh = before !== now;
  useEffect(() => { link.tale = index; last = index; }, [index]);
  const pick = (i: number) => { if (i !== index) { soundFX.playTurn(); setIndex(i); } }, open = () => { carry(document.querySelector('.mo-card > span:last-child img'), '.world-mario > div .card-3d-console > button > img', { ms: 840, className: 'mo-carried' }); onOpen(ARTICLES[now].id); };
  const { page, pages, from, to, turn, list, keys } = useLeaves<HTMLOListElement>(MANY, TIERS, index, pick);
  return (
    <Side id="analysis">
      <Photo name="hats" src={hats} size={[1500, 1200]} />
      <Title>{t.title}</Title><p className="mo-lead mo-analysis-lead">{t.lead}</p>
      <Seat name="rack" />
      <button type="button" className="mo-card" tabIndex={-1} aria-hidden="true" onClick={open}>{fresh && <span key={`old-${before}-${now}`} data-old data-way={way}><img src={assetUrl(ARTICLES[before].cover)} alt="" width={1920} height={620} draggable={false} /></span>}<span key={now} data-fresh={fresh || undefined} data-way={way}><img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} /></span></button>
      <div className="mo-tales">{fresh && <Tale key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={() => {}} />}<Tale key={now} i={now} locale={locale} fresh={fresh} onOpen={open} onAll={() => onOpen()} /></div>
      <div className="mo-picks">
        <ol key={page} className="mo-list" ref={list} start={from + 1} aria-label={w.cards} onKeyDown={keys}>{ARTICLES.slice(from, to).map((item, k) => { const i = from + k; return <li key={item.id}><button type="button" aria-current={i === index || undefined} aria-label={item.game[locale]} onClick={() => (i === index ? open() : matchMedia(WIDE).matches ? pick(i) : onOpen(item.id))}><span>{shortGame(item.game[locale])}</span></button></li>; })}</ol>
        {pages > 1 && <button type="button" className="btn-3d-secondary mo-turn" onClick={() => turn((page + 1) % pages)}><RotateCw className="h-4 w-4 shrink-0" />{w.turn}<i aria-hidden="true">{Array.from({ length: pages }, (_, side) => <b key={side} data-on={side === page || undefined} />)}</i><span className="sr-only" aria-live="polite">{page + 1} / {pages}</span></button>}
      </div>
    </Side>
  );
};
