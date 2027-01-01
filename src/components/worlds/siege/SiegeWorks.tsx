import { useEffect, useRef, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { HOLDS, link, WIDE } from '../../../lib/siege/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Band, Title } from './SiegeBits';

const MANY = FRONT_WORKS.length;
/** 最後に見ていた壁。作品のページから戻ったときに、同じものを見せる */
let last = 0;

/** 壁に、白いペンキで書いた説明。old は、通りすぎていくほう */
const Note: FC<{ i: number; locale: Locale; old?: boolean; way: number; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, way, onOpen }) => {
  const project = FRONT_WORKS[i];
  return (
    <article className="sg-note" data-old={old || undefined} data-back={way < 0 || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="sg-role">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /><p className="sg-summary">{project.summary[locale]}</p>
      <dl className="sg-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={project} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：1 つにつき 1 枚の壁。どの壁も、違うやり方で破れて、穴の中に、作品の絵が立っている。次へ進むと、絵が戸板のように倒れて、その上を通っていく */
export const SiegeWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLElement>(null);
  const { at, bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(520, innerWidth * 0.6), spring: { stiffness: 38, damping: 13.5, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } }), { hand } = usePinnedSteps(area, { count: MANY, index, go, on: pinned, held }), { now, before, way } = useSwap(index);
  useEffect(() => { link.work = at.get(); return at.on('change', v => { link.work = v; }); }, [at]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.sg-shot img') ?? null, '.work-stage img', { ms: 860, className: 'sg-carried' }); onOpen(work, play); }, work = FRONT_WORKS[now];
  return (
    <section id="works" className="sg-chapter sg-works" ref={area}>
      <div className="sg-stage"><Band />
        <div className="sg-in" {...bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="sg-head"><Title>{c.worksTitle}</Title><p className="sg-lead">{c.worksLead}</p></div>
          <button type="button" className="sg-shot" tabIndex={-1} aria-hidden="true" onClick={() => open(work)}><img src={work.image} alt="" draggable={false} /></button>
          <div className="sg-notes">{before !== now && <Note key={`old-${before}-${now}`} i={before} locale={locale} old way={way} onOpen={open} />}<Note key={now} i={now} locale={locale} way={way} onOpen={open} /></div>
          <div className="sg-route">
            <ol className="sg-walls" aria-label={SIEGE_WORDS[locale].walls}>{FRONT_WORKS.map((one, i) => <li key={one.id} data-open={i <= index || undefined}><button type="button" aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => { hand(); go(i); }}>{one.title[locale].split(/｜|: /)[0]}</button></li>)}</ol>
            <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
          </div>
        </div>
      </div>
    </section>
  );
};
