import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/sifu/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './SifuBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = PROJECTS_DATA[i];
  return (
    <article className="sf-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="sf-role">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /><p className="sf-summary">{project.summary[locale]}</p>
      <dl className="sf-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={project} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：廊下の壁に、じかに描いた絵。うさぎが棍をひと振りするたびに、弧の形の筆あとが走って、次の作品に塗り替わる。選ぶのは、赤いひもに下がった銅銭 */
export const SifuWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { at, bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 700, damping: 56, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index);
  useEffect(() => { link.work = index; }, [index]);
  // つかんで動かしている間は、その分だけ、筆あとが進む
  useEffect(() => { const pull = (v: number) => { link.pull = held ? v - Math.round(v) : 0; }; pull(at.get()); return at.on('change', pull); }, [at, held]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.sf-shot img') ?? null, '.work-stage img', { ms: 820, className: 'sf-carried' }); onOpen(work, play); }, work = PROJECTS_DATA[now];
  return (
    <section id="works" className="sf-chapter sf-works" ref={area}>
      <div className="sf-stage"><Band />
        <div className="sf-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="sf-head"><Title>{c.worksTitle}</Title><p className="sf-lead">{c.worksLead}</p></div>
          <button type="button" className="sf-shot" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><img src={work.image} alt="" draggable={false} /></button>
          <ol className="sf-coins" aria-label={SIFU_WORDS[locale].coins}>{PROJECTS_DATA.map((one, i) => <li key={one.id} style={{ '--i': i } as CSSProperties}><button type="button" aria-current={i === index || undefined} onPointerEnter={() => { link.coin = i; }} onPointerLeave={() => { link.coin = -1; }} onClick={() => { hand(); go(i); }}><i aria-hidden="true" /><span>{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol>
          <div className="sf-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </div>
    </section>
  );
};
