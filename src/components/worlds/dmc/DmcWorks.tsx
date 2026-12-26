import { useEffect, useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/dmc/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, CutPicture, Rank, Title } from './DmcBits';

const MANY = PROJECTS_DATA.length, /** 作品ごとの、切る線の傾き（%） */ TILT = [24, -34, 40, -18, 30];
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = PROJECTS_DATA[i];
  return (
    <article className="dm-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="dm-role">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /><p className="dm-summary">{project.summary[locale]}</p>
      <dl className="dm-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={project} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：古い流しの機械。5 つの鍵盤で選ぶと、窓の絵が斜めに切れて、次の作品が現れる */
export const DmcWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 700, damping: 56, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index), work = PROJECTS_DATA[now];
  useEffect(() => { link.work = index; }, [index]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.dm-cut > img') ?? null, '.work-stage img', { ms: 820, className: 'dm-carried' }); onOpen(project, play); };
  return (
    <section id="works" className="dm-chapter dm-works" ref={area}>
      <div className="dm-stage"><Band />
        <div className="dm-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <button type="button" className="dm-screen" data-window tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><CutPicture now={work.image} before={before !== now ? PROJECTS_DATA[before].image : null} tilt={TILT[now]} wide={1376} high={774} /></button>
          <ol className="dm-keys" aria-label={DMC_WORDS[locale].keys}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}>{one.title[locale].split(/｜|: /)[0].replace(/([a-z])([A-Z])/g, '$1\u200b$2')}</button></li>)}</ol>
          <div className="dm-head"><Rank mark="B" /><Title locale={locale}>{c.worksTitle}</Title><p className="dm-lead">{c.worksLead}</p></div>
          <div className="dm-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </div>
    </section>
  );
};
