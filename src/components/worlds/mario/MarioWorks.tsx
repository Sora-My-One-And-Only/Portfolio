import { useEffect, useRef, useState, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/mario/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Side, Title } from './MarioBits';

const MANY = PROJECTS_DATA.length;
/** 停留所に書く短い名前。続けて書いた英語の名前は、語の境で折れるようにする */
const shortName = (title: string) => title.split(/｜|: /)[0].replace(/([a-z])([A-Z])/g, '$1\u200b$2');
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="mo-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mo-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="mo-summary">{work.summary[locale]}</p>
      <dl className="mo-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：電球のついた、巻き取り式の広告箱。替えると、箱が踏んばって、中の広告が、上下に巻き取られる。下は、5 つの停留所の路線図 */
export const MarioWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], w = MARIO_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLDivElement>(null), chapter = useRef<HTMLElement | null>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  useEffect(() => { chapter.current = area.current?.closest('section') ?? null; }, []);
  const { hand } = usePinnedSteps(chapter, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before, way } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、巻き取る
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), 90); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { if (link.work !== still) { link.way = still > link.work ? 1 : -1; link.work = still; link.rolled = performance.now(); } }, [still]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.mo-bill:last-of-type img') ?? null, '.work-stage img', { ms: 840, className: 'mo-carried' }); onOpen(project, play); };
  return (
    <Side id="works">
      <div className="mo-works-in" ref={area} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <Title>{c.worksTitle}</Title><p className="mo-lead mo-works-lead">{c.worksLead}</p>
        <div className="mo-grab" {...bind}><button type="button" className="mo-hold" data-place="hold" tabIndex={-1} aria-hidden="true" onClick={(event: MouseEvent) => { if (!event.defaultPrevented) open(work); }}><span className="mo-reel" data-glue="hold">
          {fresh && <span key={`old-${before}-${now}`} className="mo-bill" data-old data-way={way}><img src={PROJECTS_DATA[before].image} alt="" draggable={false} /></span>}
          <span key={now} className="mo-bill" data-fresh={fresh || undefined} data-way={way}><img src={work.image} alt="" draggable={false} /></span>
        </span></button></div>
        <div className="mo-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></div>
        <ol className="mo-stops" aria-label={w.roll}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><i aria-hidden="true" /><span>{shortName(one.title[locale])}</span></button></li>)}</ol>
        <WorksMore locale={locale} className="mo-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div>
    </Side>
  );
};
