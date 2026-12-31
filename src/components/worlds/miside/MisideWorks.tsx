import { useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/miside/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './MisideBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="mi-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="mi-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="mi-summary">{work.summary[locale]}</p>
      <dl className="mi-facts">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：昼の部屋。窓の外に、作品の景色が見えている。替えるときは、彼女がカーテンを引き、また開けると、外が別の景色になっている */
export const MisideWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。文章は、番号が止まってから替える
  useEffect(() => { link.work = index; const timer = window.setTimeout(() => setStill(index), 110); return () => clearTimeout(timer); }, [index]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.mi-pane img:last-child') ?? null, '.work-stage img', { ms: 860, className: 'mi-carried' }); onOpen(project, play); };
  return (
    <section id="works" className="mi-chapter mi-works" ref={area}>
      <div className="mi-stage"><Band />
        <div className="mi-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <button type="button" className="mi-pane" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}>{fresh && <img key={`old-${before}-${now}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={work.image} alt="" draggable={false} /></button>
          <ol className="mi-carts" aria-label={MISIDE_WORDS[locale].carts}>{PROJECTS_DATA.map((one, i) => <li key={one.id} style={{ '--i': i } as CSSProperties}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale].split(/｜|: /)[0]} onClick={() => { hand(); go(i); }}><img src={one.image} alt="" draggable={false} style={{ objectPosition: one.focus }} /></button></li>)}</ol>
          <div className="mi-wall">
            <Title>{c.worksTitle}</Title>
            <div className="mi-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></div>
            <div className="mi-foot"><p className="mi-lead">{c.worksLead}</p><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
          </div>
        </div>
      </div>
    </section>
  );
};
