import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { bring } from '../../../lib/fallout/cover';
import { HOLDS, link, WIDE } from '../../../lib/fallout/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './FalloutBits';

const MANY = PROJECTS_DATA.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="fo-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="fo-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="fo-summary">{work.summary[locale]}</p>
      <dl className="fo-facts">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：居間の、大きなテレビ。絵は、画面にぴったり映り、替えるときは、画面が縦に流れて、次のチャンネルに合う */
export const FalloutWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 620, damping: 54, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index), work = PROJECTS_DATA[now];
  useEffect(() => { link.work = index; }, [index]);
  const open: WorksProps['onOpen'] = (project, play) => { bring(area.current?.querySelector('.fo-shot img:last-child') ?? null, '.work-stage img'); onOpen(project, play); };
  return (
    <section id="works" className="fo-chapter fo-works" ref={area}>
      <div className="fo-stage"><Band />
        <div className="fo-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <Title>{c.worksTitle}</Title>
          <button type="button" className="fo-shot" data-pane data-back={way < 0 || undefined} tabIndex={-1} aria-hidden="true" onClick={() => open(work)}>{before !== now && <img key={`old-${before}-${now}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}<img key={now} data-fresh={before !== now || undefined} src={work.image} alt="" draggable={false} /></button>
          <ol className="fo-keys" data-keep aria-label={FALLOUT_WORDS[locale].channels}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale].split(/｜|: /)[0]} onClick={() => { hand(); go(i); }}><b aria-hidden="true">{i + 1}</b><span aria-hidden="true">{one.title[locale].split(/｜|: /)[0]}</span></button></li>)}</ol>
          <div className="fo-file" data-field="cream 0 9 2">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <div className="fo-foot" data-field="mint 0 9"><p className="fo-lead">{c.worksLead}</p><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        </div>
      </div>
    </section>
  );
};
