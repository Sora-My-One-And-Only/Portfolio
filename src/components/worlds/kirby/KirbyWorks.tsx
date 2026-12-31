import { useEffect, useRef, useState, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { HOLDS, link, WIDE } from '../../../lib/kirby/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Side, Title } from './KirbyBits';

const MANY = PROJECTS_DATA.length;
/** 垣根の板に書く短い名前。続けて書いた英語の名前は、語の境で折れるようにする */
const shortName = (title: string) => title.split(/｜|: /)[0].replace(/([a-z])([A-Z])|(R)(P)/g, '$1$3\u200b$2$4');
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="kb-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="kb-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="kb-summary">{work.summary[locale]}</p>
      <dl className="kb-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：通りに置き去りの、絵の映る物が 5 つ。もちが飛び移ると、画面が点く。左下の白い垣根が、作品の一覧 */
export const KirbyWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], w = KIRBY_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLDivElement>(null), chapter = useRef<HTMLElement | null>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  useEffect(() => { chapter.current = area.current?.closest('section') ?? null; }, []);
  const { hand } = usePinnedSteps(chapter, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、飛び移る
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), 90); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { link.work = still; }, [still]);
  const open: WorksProps['onOpen'] = (project, play) => { onOpen(project, play); };
  return (
    <Side id="works" seat={<div className="kb-grab" {...bind}><button type="button" className="kb-picture" tabIndex={-1} aria-hidden="true" onPointerDown={hand} onClick={(event: MouseEvent) => { if (!event.defaultPrevented) open(work); }}><img key={now} src={work.image} alt="" draggable={false} /></button></div>}>
      <div className="kb-works-in" ref={area} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <Title>{c.worksTitle}</Title><p className="kb-lead kb-works-lead">{c.worksLead}</p>
        <div className="kb-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></div>
        <ol className="kb-fence" aria-label={w.fence}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><span>{shortName(one.title[locale])}</span></button></li>)}</ol>
        <WorksMore locale={locale} className="kb-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div>
    </Side>
  );
};
