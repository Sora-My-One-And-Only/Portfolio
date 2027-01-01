import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { ARCANE_WORDS } from '../../../content/world-words/arcane';
import { useMedia } from '../../../hooks/useWide';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { hang } from '../../../lib/scene/arcane-plates';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { Heading } from './Heading';
import { useStay } from './useStay';
import { withEnd } from './withEnd';

const ARTICLES = frontArticles('arcane');
const MANY = ARTICLES.length, order = (n: number) => ({ '--n': n }) as CSSProperties, covers = ARTICLES.map(one => assetUrl(one.cover));
/** 名前の列と記事を、左右に並べる窓。world-arcane-flow.css の .ac-analysis の @media と、同じ条件にする（紙を回して読む広い画面は、いつもこの中に入る）。
    これより狭い窓では、選んだ行の下に記事がひらいて、ほかの行がずれる。だから、指しただけ・焦点が来ただけではひらかず、押したときだけひらく */
const BESIDE = '(min-width: 1000px) and (min-aspect-ratio: 1/1)';
/** マウスが通りすぎただけの行では、絵を替えない（ミリ秒） */
const PAUSE = 90;
/** 最後に見ていた記事。戻ったときに、同じ所を見せる。
    押すと、先に focus が来て記事が替わるので、「もう選んであったか」（押したら開くか）は、押した瞬間に見ておく */
let last = 0;

/** ゲーム分析（雷の区画）：記事を選ぶと、名前から稲妻の幹をつたって絵へ雷が走り、当たった所から、絵の具がぬられていく */
export const ArcaneAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = ARCANE_WORDS[locale], area = useRef<HTMLElement>(null), beside = useMedia(BESIDE), [now, setNow] = useState(last), timer = useRef(0), aimed = useRef(-1), held = useRef(false), kept = useRef<{ row: Element; top: number } | null>(null);
  const go = (i: number) => { if (i === last) return; last = i; setNow(i); soundFX.playTurn(); };
  const { hand } = useStay(area, { count: MANY, index: now, go });
  const pick = (i: number) => {
    clearTimeout(timer.current);
    hand();
    const row = area.current?.querySelector(`.ac-games > li:nth-child(${i + 1})`);
    if (!beside && row && i !== last) kept.current = { row, top: row.getBoundingClientRect().top };
    go(i);
  };
  /** マウスが動いて着いた行だけを選ぶ。ページを送ったり、紙が回ったりして、行のほうがマウスの下へ来たときは、選ばない（送っている途中で、記事や、スクロールの位置が、勝手に変わるため） */
  const aim = (event: PointerEvent, i: number) => {
    if (!beside || event.pointerType !== 'mouse' || !(event.movementX || event.movementY) || aimed.current === i) return;
    aimed.current = i;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(pick, PAUSE, i);
  };
  const leave = () => { aimed.current = -1; clearTimeout(timer.current); };
  // 行の下に記事がひらく窓では、前の記事が閉じた分だけ、行が上へずれる。押した行が、指の下から動かないようにする
  useLayoutEffect(() => {
    const was = kept.current;
    kept.current = null;
    if (was) scrollBy({ top: was.row.getBoundingClientRect().top - was.top, behavior: 'instant' });
  }, [now]);
  useEffect(() => { hang(3, covers[now], [covers[Math.min(MANY - 1, now + 1)], covers[Math.max(0, now - 1)]]); }, [now]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const one = ARTICLES[now], open = () => { carry(area.current?.querySelector('.ac-cover-art img') ?? null, '.world-arcane .card-3d-console > button > img', { ms: 760, className: 'ac-carried' }); onOpen(one.id); };
  const panel = (
    <div className="ac-article">
      <button type="button" className="ac-cover-art" data-slot="14" tabIndex={-1} aria-hidden="true" onClick={open}><img key={one.id} src={covers[now]} alt="" width={1920} height={620} draggable={false} data-ink="cover" /></button>
      {/* 左右に並べる窓では、どの記事の文章も同じ所に重ねて、いちばん長いものの高さを空けておく。記事を替えても、下のボタンが上下に動かない */}
      <div className="ac-texts">
        {(beside ? ARTICLES : [one]).map(item => (
          <div key={item.id} data-now={item === one || undefined} aria-hidden={item !== one || undefined}>
            <p className="ac-kind ac-ink">{item.category[locale]}</p>
            <h3 className="ac-ink" style={order(0.5)}>{phrase(item.title[locale])}</h3>
            <p className="ac-summary ac-ink" style={order(1.4)}>{withEnd(item.summary[locale], locale)}</p>
          </div>
        ))}
      </div>
      <div className="world-actions">
        <button type="button" className="btn-3d-primary" onClick={open}><span>{words.read}</span><ArrowRight className="h-4 w-4 shrink-0" /></button>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}</button>
      </div>
    </div>
  );
  return (
    <section id="analysis" className="ac-chapter ac-analysis" ref={area}>
      <div className="ac-stage">
        <Heading>{t.title}</Heading>
        <p className="ac-lead ac-ink">{t.lead}</p>
        <ol className="ac-games">
          {ARTICLES.map((item, i) => (
            <li key={item.id}>
              <button type="button" data-slot={i + 1} data-kept={i === now || undefined} aria-current={i === now || undefined} aria-expanded={beside ? undefined : i === now} aria-label={`${item.game[locale]}：${item.title[locale]}`} style={order(i * 0.6)}
                onPointerMove={event => aim(event, i)} onPointerLeave={leave} onPointerDown={() => { held.current = i === last; }} onFocus={() => { if (beside) pick(i); }}
                onClick={event => ((event.detail ? held.current : i === last) ? open() : pick(i))}>
                <span className="ac-ink" data-ink="twig" data-wash="0" data-slot={i + 1}>{item.game[locale]}</span>
              </button>
              {!beside && i === now && panel}
            </li>
          ))}
        </ol>
        <i className="ac-bolt" data-ink="bolt" aria-hidden="true" />
        {beside && panel}
      </div>
    </section>
  );
};
