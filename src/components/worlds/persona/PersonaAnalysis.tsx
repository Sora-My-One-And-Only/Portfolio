import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { frontArticles } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { PERSONA_WORDS } from '../../../content/world-words/persona';
import { assetUrl } from '../../../lib/asset-url';
import { carry } from '../../../lib/carry';
import { beaten } from '../../../lib/persona/burst';
import { tear } from '../../../lib/persona/sheet';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { AnalysisProps } from '../props';
import { CutText } from './CutText';
import { useArrived } from './useArrived';

const ARTICLES = frontArticles('persona');
const MANY = ARTICLES.length;
/** 最後に見ていた日。戻ったときに、同じ 1 枚を出しておく */
let kept = 0;
interface Leaf { i: number; way: 1 | -1; late: number; start: [number, number]; key: number }

/** 日めくりの 1 枚。最後の 1 枚の先に、もう 1 枚だけ、黒い紙がある */
const Sheet: FC<{ i: number; locale: Locale; onRead?: () => void; onFirst?: () => void }> = ({ i, locale, onRead, onFirst }) => {
  const words = PERSONA_WORDS[locale], one = ARTICLES[i];
  return (
    <div className="ps-leaf-face" data-last={!one || undefined}>
      <p className="ps-leaf-day"><CutText text={String(i + 1).padStart(2, '0')} locale="en" seed={i} quiet /><span>{words.day}</span></p>
      {one ? (
        <>
          <p className="ps-leaf-game">{one.game[locale]}</p>
          <img src={assetUrl(one.cover)} alt="" width={1920} height={620} draggable={false} />
          <h3>{phrase(one.title[locale])}</h3>
          {onRead && <button type="button" className="btn-3d-primary" onClick={onRead}>{words.read}<ArrowRight className="h-4 w-4 shrink-0" /></button>}
        </>
      ) : (
        <>
          <CutText as="p" className="ps-leaf-blank" text={words.blank} locale={locale} ransom seed={3} quiet />
          {onFirst && <button type="button" className="btn-3d-primary" onClick={onFirst}>{words.first}</button>}
        </>
      )}
    </div>
  );
};

/**
 * ゲーム分析：記事の数だけの日めくり。左の 1 枚を破ると、次の日の記事が出てくる。右の 1 か月は、黒 1 色で刷ってあり、選んだ日だけが、もとの色に戻る。
 * 札を引っぱる・矢印・右の 1 か月のどれでもめくれる
 */
export const PersonaAnalysis: FC<AnalysisProps> = ({ locale, onOpen }) => {
  const t = ANALYSIS_COPY[locale], words = PERSONA_WORDS[locale];
  const section = useRef<HTMLElement>(null), pad = useRef<HTMLDivElement>(null), here = useArrived(section, 0.25), count = useRef(0);
  const [at, setAt] = useState(Math.min(kept, MANY - 1)), [leaves, setLeaves] = useState<Leaf[]>([]);

  const turn = (to: number, start: [number, number] = [0, 0]) => {
    const next = Math.min(MANY, Math.max(0, to));
    if (next === at) return;
    const way = next > at ? 1 : -1, many = Math.min(4, Math.abs(next - at));
    // 何日も飛ぶときは、続けて何枚か破る。戻るときは、戻ってきた 1 枚が、上にかぶさる
    setLeaves(way > 0 ? Array.from({ length: many }, (_, n) => ({ i: at + n, way, late: n * 90, start: n ? [0, 0] : start, key: count.current += 1 })) : [{ i: next, way, late: 0, start: [0, 0], key: count.current += 1 }]);
    if (next < MANY) kept = next;
    setAt(next);
    soundFX.playPageTurn('open');
  };
  const open = () => { carry(pad.current!.querySelector('.ps-leaf-face:not([data-flying] *) img'), '.world-persona > div .card-3d-console > button > img', { ms: 700, ease: beaten, className: 'ps-carried' }); onOpen(ARTICLES[at].id); };

  // つまんで引っぱると、紙がついてくる。左か下へ引ききると、破れる
  const pull = useRef<{ x: number; y: number; id: number } | null>(null);
  const top = () => pad.current!.querySelector<HTMLElement>('.ps-leaf:not([data-flying])')!;
  const drag = {
    onPointerDown(event: PointerEvent) {
      if (event.button || !event.isPrimary || (event.target as Element).closest('button')) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pull.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    },
    onPointerMove(event: PointerEvent) {
      const one = pull.current;
      if (!one || one.id !== event.pointerId) return;
      const [dx, dy] = [event.clientX - one.x, event.clientY - one.y];
      if (Math.hypot(dx, dy) < 6) return;
      top().style.transform = `translate(${dx * 0.5}px, ${Math.max(0, dy) * 0.4}px) rotate(${(Math.hypot(dx, dy) * 0.02 * (dx > 0 ? -1 : 1)).toFixed(1)}deg)`;
    },
    onPointerUp(event: PointerEvent) {
      const one = pull.current;
      if (!one || one.id !== event.pointerId) return;
      pull.current = null;
      const [dx, dy] = [event.clientX - one.x, event.clientY - one.y];
      top().style.transform = '';
      if (dx > 90 && dx > Math.abs(dy)) turn(at - 1); else if (dx < -70 || dy > 90) turn(at + 1, [dx * 0.5, Math.max(0, dy) * 0.4]);
    },
    onPointerCancel() { pull.current = null; top().style.transform = ''; },
  };

  return (
    <section id="analysis" ref={section} className="ps-sheet ps-analysis">
      <i className="ps-tear" aria-hidden="true" />
      <i className="ps-analysis-black" aria-hidden="true" />
      <div className="ps-pad" ref={pad} {...drag}>
        <i className="ps-pad-under" aria-hidden="true" />
        <div className="ps-leaf" key={at}><Sheet i={at} locale={locale} onRead={open} onFirst={() => turn(0)} /></div>
        {[...leaves].reverse().map(leaf => <Flying key={leaf.key} leaf={leaf} locale={locale} onGone={() => setLeaves(all => all.filter(one => one !== leaf))} />)}
        <i className="ps-pad-band" aria-hidden="true" />
        <button type="button" className="ps-step" data-way="prev" aria-label={words.back} disabled={at === 0} onClick={() => turn(at - 1)}><ChevronLeft /></button>
        <button type="button" className="ps-step" data-way="next" aria-label={words.tear} disabled={at === MANY} onClick={() => turn(at + 1)}><ChevronRight /></button>
      </div>
      <div className="ps-month">
        {here ? <CutText as="h2" text={t.title} locale={locale} seed={9} /> : <h2 className="ps-cut"><span className="sr-only">{t.title}</span></h2>}
        <p>{t.lead}</p>
        <ol>
          {ARTICLES.map((one, i) => (
            <li key={one.id} style={{ '--n': i } as CSSProperties}>
              <button type="button" aria-current={i === at || undefined} aria-label={`${one.game[locale]}: ${one.title[locale]}`} onClick={() => turn(i)}>
                <span className="ps-tone"><img src={assetUrl(one.cover)} alt="" loading="lazy" style={{ objectPosition: one.focus }} draggable={false} /></span><b>{i + 1}</b>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn-3d-secondary" onClick={() => onOpen()}>{t.readAll}<ArrowRight className="h-4 w-4 shrink-0" /></button>
      </div>
    </section>
  );
};

/** 破り取られて、飛んでいく 1 枚（戻ってくるときは、上からかぶさって、着いたら消える） */
const Flying: FC<{ leaf: Leaf; locale: Locale; onGone: () => void }> = ({ leaf, locale, onGone }) => {
  const ref = useRef<HTMLDivElement>(null), gone = useRef(onGone);
  useEffect(() => { gone.current = onGone; });
  useLayoutEffect(() => {
    let live = true;
    void tear(ref.current!, leaf.way, leaf.late, leaf.start).then(() => { if (live) gone.current(); });
    return () => { live = false; };
  }, [leaf]);
  return <div ref={ref} className="ps-leaf" data-flying="" aria-hidden="true"><Sheet i={leaf.i} locale={locale} /></div>;
};
