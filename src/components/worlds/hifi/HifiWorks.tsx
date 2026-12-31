import { useEffect, useRef, useState, type CSSProperties, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { landing } from '../../../lib/hifi/beat';
import { HOLDS, link, WIDE } from '../../../lib/hifi/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Cap, Cell, Leaf, Split, Title } from './HifiBits';

const MANY = PROJECTS_DATA.length;
/** 帯に書く短い名前。細い窓では 2 行になるので、続けて書いた英語の名前（GSParticleStudio）は、語の境で折れるようにする */
const shortName = (title: string) => title.split(/｜|: /)[0].replace(/([a-z])([A-Z])/g, '$1\u200b$2');
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="hf-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="hf-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="hf-summary">{work.summary[locale]}</p>
      <dl className="hf-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：大きな 1 コマに、絵を丸ごと。替えると、擬音がぶつかって前の絵を割り、次の絵が、4 枚に分かれて、拍の上に 1 枚ずつ落ちてくる */
export const HifiWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], w = HIFI_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLDivElement>(null), chapter = useRef<HTMLElement | null>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  useEffect(() => { chapter.current = area.current?.closest('section') ?? null; }, []);
  const { hand } = usePinnedSteps(chapter, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、次の 8 分音符で替える
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), Math.max(0, landing(2, 80) - performance.now())); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { if (link.work !== still) { link.work = still; link.smash = performance.now(); } }, [still]);
  const open: WorksProps['onOpen'] = (project, play) => { carry(area.current?.querySelector('.hf-shot img:last-of-type') ?? null, '.work-stage img', { ms: 820, className: 'hf-carried' }); onOpen(project, play); };
  return (
    <Leaf id="works">
      <div className="hf-works-in" ref={area} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <Title>{c.worksTitle}</Title><Cap className="hf-lead hf-works-lead" land={1}><p>{c.worksLead}</p></Cap>
        <div className="hf-grab" data-land={1} {...bind}><button type="button" className="hf-shot" tabIndex={-1} aria-hidden="true" onClick={(event: MouseEvent) => { if (!event.defaultPrevented) open(work); }}>
          {fresh && <img key={`old-${before}-${now}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}
          {fresh && <span key={`cuts-${before}-${now}`} className="hf-cuts">{[0, 1, 2, 3].map(i => <img key={i} style={{ '--i': i } as CSSProperties} src={work.image} alt="" draggable={false} />)}</span>}
          <img key={now} data-fresh={fresh || undefined} src={work.image} alt="" draggable={false} />
          {fresh && <span key={`bang-${before}-${now}`} className="hf-bang" data-hue={now}><Split>{w.bangs[now]}</Split></span>}
        </button></div>
        <Cell name="solo" land={3} quad="0.08,0 1,0.02 0.94,1 0,0.98" />
        <Cap className="hf-notes" land={2}>{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></Cap>
        <ol className="hf-set" data-land={4} aria-label={w.set}>{PROJECTS_DATA.map((one, i) => <li key={one.id}><button type="button" aria-current={i === index || undefined} onClick={() => { hand(); go(i); }}><img src={one.image} alt="" draggable={false} style={{ objectPosition: one.focus }} /><span>{shortName(one.title[locale])}</span></button></li>)}</ol>
        <i className="hf-road" data-place="road" aria-hidden="true" />
        <div className="hf-more" data-land={5}><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </Leaf>
  );
};
