import { useEffect, useRef, useState, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PT_WORDS } from '../../../content/world-words/pt';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { HOLDS, link, WIDE } from '../../../lib/pt/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Lap, Title } from './PtBits';

const MANY = PROJECTS_DATA.length;
/** 写真の下に書く、短い名前。続けて書いた英語の名前は、語の境で折れるようにする */
const shortName = (title: string) => title.split(/｜|: /)[0].replace(/([a-z])([A-Z])|(R)(P)/g, '$1$3\u200b$2$4');
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="hw-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hw-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="hw-summary">{work.summary[locale]}</p>
      <dl className="hw-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：突き当たりの壁の、大きな額。棚に立てた 5 枚の写真を選ぶと、灯りが、ふっと落ちて、点いたときには、額の中の絵が替わっている */
export const PtWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], w = PT_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLDivElement>(null), hold = useRef<HTMLElement | null>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  useEffect(() => { hold.current = area.current?.closest<HTMLElement>('[data-hold]') ?? null; }, []);
  const { hand } = usePinnedSteps(hold, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、灯りを落とす
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), 90); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { link.work = still; }, [still]);
  const near = (i: number) => { const point = () => { link.thumb = i; }, leave = () => { if (link.thumb === i) link.thumb = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Lap id="works">
      <div className="hw-works-in" ref={area} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <div className="hw-frame" data-seat="picture" {...bind}><button type="button" className="hw-picture" tabIndex={-1} aria-hidden="true" onClick={(event: MouseEvent) => { if (!event.defaultPrevented) onOpen(work); }}>{fresh && <img key={`old-${before}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={work.image} alt="" draggable={false} /></button></div>
        <ol className="hw-photos" aria-label={w.photos}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} {...near(i)} onClick={() => { hand(); go(i); }}><i data-seat={`thumb${i}`} aria-hidden="true"><img src={one.image} alt="" loading="lazy" draggable={false} /></i><span>{shortName(one.title[locale])}</span></button></li>)}</ol>
        <div className="hw-tell" data-damp><div className="hw-heading"><Title name="works" locale={locale}>{c.worksTitle}</Title><p className="hw-lead">{c.worksLead}</p></div><div className="hw-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={onOpen} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={onOpen} /></div><WorksMore locale={locale} className="hw-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </Lap>
  );
};
