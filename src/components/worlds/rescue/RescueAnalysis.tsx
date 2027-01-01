import { useState, type CSSProperties, type FC } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { allArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { RESCUE_WORDS } from '../../../content/world-words/rescue';
import { WORLD_COPY } from '../../../content/worlds';
import { assetUrl } from '../../../lib/asset-url';
import { phrase } from '../../../lib/phrase';
import { shortGame } from '../../../lib/short-game';
import { soundFX } from '../../../lib/sound';
import { Egg } from '../Egg';
import type { AnalysisProps } from '../props';
import { useTold } from '../useTold';
import { Caption } from './Caption';

const ARTICLES = allArticles('rescue'), MANY = ARTICLES.length, /** 棚に一度に並ぶ行（world-rescue-sections.css の .rs-shelf とそろえる） */ ROWS = 6, MOST = Math.max(0, MANY - ROWS);
const within = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
/** 最後に手に取っていた記事。記事から戻ったときに、同じ所を見せる */
let last = 0;

/** ゲーム分析：青い火の灯る、武器商人の屋台。左が品書き（6 行ずつ見えて、右の滑り金で送る）、右が、いま手に取っている 1 本 */
export const RescueAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], w = WORLD_COPY[locale];
  // at は手に取っている記事、top は、棚のいちばん上に見えている行
  const [at, setAt] = useState(last), [top, setTop] = useState(() => within(last - 1, 0, MOST));
  const article = ARTICLES[at];
  const take = (i: number) => { last = i; setAt(i); };
  // Tab で棚の外の行へ移ったときは、棚のほうを追わせる
  const reach = (i: number) => { take(i); setTop(from => within(from, i - ROWS + 1, i)); };
  // 送ったあと、手に取っているものが棚から消えていたら、見えている中でいちばん近い行に持ちかえる
  const slide = (to: number) => { const from = within(to, 0, MOST); if (from === top) return; soundFX.playTurn(); setTop(from); take(within(at, from, from + ROWS - 1)); };
  // 青い火に触れると、武器商人が出てくる（lib/stage/rescue/merchant.ts）。何回目のひとことかが届く
  const words = RESCUE_WORDS[locale], said = Number(useTold('dealer'));
  return (
    <section id="analysis" className="rs-screen">
      <div className="rs-stage rs-stall">
        <div className="rs-wares">
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
          <div className="rs-goods">
            <div className="rs-shelf">
              <ol style={{ '--top': top } as CSSProperties}>
                {ARTICLES.map((one, i) => (
                  <li key={one.id}>
                    <button type="button" data-on={i === at || undefined} onPointerEnter={() => take(i)} onFocus={() => reach(i)} onClick={() => onOpen(one.id)}>
                      <img src={assetUrl(one.cover)} alt="" width={1920} height={620} loading="lazy" />
                      <span>{phrase(one.title[locale])}</span><small>{shortGame(one.game[locale])}</small>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            {MOST > 0 && (
              <div className="rs-slide" style={{ '--part': ROWS / MANY } as CSSProperties}>
                <button type="button" aria-label={w.prevLeaf} aria-disabled={top === 0} onClick={() => slide(top - ROWS)}><ChevronUp /></button>
                <input type="range" min={0} max={MOST} step={1} value={top} aria-label={w.leaves} aria-valuetext={`${top + 1}–${top + ROWS} / ${MANY}`} onChange={event => slide(Number(event.target.value))} />
                <button type="button" aria-label={w.nextLeaf} aria-disabled={top === MOST} onClick={() => slide(top + ROWS)}><ChevronDown /></button>
              </div>
            )}
          </div>
          <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
        </div>
        <button key={at} type="button" className="rs-ware" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(article.id)}>
          <img src={assetUrl(article.cover)} alt="" width={1920} height={620} />
          <em>{article.game[locale]}</em>
          <strong>{phrase(article.title[locale])}<ArrowUpRight /></strong>
          <span>{article.summary[locale]}</span>
        </button>
        <Egg name="flame" label={words.flame} room={3} size={110} wide />
        {said > 0 && <Egg name="dealer" label={words.dealer} room={3} size={300} wide />}
        <Caption line={said ? words.deals[(said - 1) % words.deals.length] : ''} turn={said} />
      </div>
    </section>
  );
};
