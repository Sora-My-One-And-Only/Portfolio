import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/control/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './ControlBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="ct-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="ct-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="ct-summary">{work.summary[locale]}</p>
      <dl className="ct-facts">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：壁のくぼみに、絵が 1 枚。替えるときは、絵を映した石が、波のように引っこんで、次の絵になって出てくる。となりに、タイプで打った綴じこみ */
export const ControlWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 620, damping: 54, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index), work = PROJECTS_DATA[now];
  useEffect(() => { link.work = index; link.way = way; }, [index, way]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.ct-shot img') ?? null, '.work-stage img', { ms: 840, className: 'ct-carried' }); onOpen(project, play); };
  return (
    <section id="works" className="ct-chapter ct-works" ref={area}>
      <div className="ct-stage"><Band />
        <div className="ct-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <Title locale={locale}>{c.worksTitle}</Title>
          <button type="button" className="ct-shot" data-slab="pic" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><img key={now} src={work.image} alt="" draggable={false} data-fresh={before !== now || undefined} /></button>
          <div className="ct-file" data-slab="folder">
            <ol className="ct-tabs" aria-label={CONTROL_WORDS[locale].files}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}>{one.title[locale].split(/｜|: /)[0].replace(/([a-z])([A-Z])/g, '$1\u200b$2')}</button></li>)}</ol>
            <div className="ct-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          </div>
          <div className="ct-foot" data-slab="foot"><p className="ct-lead">{c.worksLead}</p><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        </div>
      </div>
    </section>
  );
};
