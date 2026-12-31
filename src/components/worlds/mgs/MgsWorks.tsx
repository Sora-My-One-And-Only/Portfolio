import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/mgs/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './MgsBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="mg-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mg-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="mg-summary">{work.summary[locale]}</p>
      <dl className="mg-facts">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：夜の置き場の、海の貨物の箱。絵は、横に張った幌に刷ってある。替えると、箱ごと風船に引き上げられ、次の箱が空から降りてくる */
export const MgsWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。箱と文章は、番号が止まってから替える
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), 110); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { link.work = still; }, [still]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.mg-shot img:last-child') ?? null, '.work-stage img', { ms: 900, className: 'mg-carried' }); onOpen(project, play); };
  return (
    <section id="works" className="mg-chapter mg-works" ref={area}>
      <div className="mg-stage"><Band />
        <div className="mg-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <button type="button" className="mg-shot" data-hold tabIndex={-1} aria-hidden="true" onClick={() => open(work)}>{fresh && <img key={`old-${before}-${now}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={work.image} alt="" draggable={false} /></button>
          <div className="mg-side">
            <Title no={2}>{c.worksTitle}</Title><p className="mg-lead">{c.worksLead}</p>
            <div className="mg-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></div>
          </div>
          <div className="mg-foot"><ol className="mg-cargo" aria-label={MGS_WORDS[locale].cargoes}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><i aria-hidden="true">{String(i + 1).padStart(2, '0')}</i><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        </div>
      </div>
    </section>
  );
};
