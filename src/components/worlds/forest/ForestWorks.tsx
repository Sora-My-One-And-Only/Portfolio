import { useEffect, useRef, useState, type FC, type MouseEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useSwap } from '../../../hooks/useSwap';
import { useMedia } from '../../../hooks/useWide';
import { HOLDS, link, WIDE } from '../../../lib/forest/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Isle, Ply, Talk, Title } from './ForestBits';

const MANY = PROJECTS_DATA.length;
/** 葉っぱの名札に書く、短い名前。続けて書いた英語の名前は、語の境で折れるようにする */
const shortName = (title: string) => title.split(/｜|: /)[0].replace(/([a-z])([A-Z])|(R)(P)/g, '$1$3\u200b$2$4');
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Note: FC<{ i: number; locale: Locale; old?: boolean; fresh?: boolean; onOpen: WorksProps['onOpen'] }> = ({ i, locale, old, fresh, onOpen }) => {
  const work = PROJECTS_DATA[i];
  return (
    <article className="fr-note" data-old={old || undefined} data-fresh={fresh || undefined} inert={old} aria-hidden={old || undefined}>
      <p className="fr-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="fr-summary">{work.summary[locale]}</p>
      <dl className="fr-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
      <WorkActions project={work} locale={locale} onOpen={onOpen} />
    </article>
  );
};

/** 作品：芝生に落ちた 5 枚の葉っぱ。押すと、ぽんと、画架に変わる。きなこが、横で話してくれる */
export const ForestWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], w = FOREST_WORDS[locale], pinned = useMedia(WIDE) && HOLDS, area = useRef<HTMLDivElement>(null), hold = useRef<HTMLElement | null>(null);
  const { bind, go, held, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  useEffect(() => { hold.current = area.current?.closest<HTMLElement>('[data-hold]') ?? null; }, []);
  const { hand } = usePinnedSteps(hold, { count: MANY, index, go, on: pinned, held }), [still, setStill] = useState(index), { now, before } = useSwap(still), work = PROJECTS_DATA[now], fresh = before !== now;
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、葉っぱを開ける
  useEffect(() => { const timer = window.setTimeout(() => setStill(index), 90); return () => clearTimeout(timer); }, [index]);
  useEffect(() => { link.work = still; }, [still]);
  const open: WorksProps['onOpen'] = (project, play) => { onOpen(project, play); }, near = (i: number) => { const point = () => { link.leaf = i; }, leave = () => { if (link.leaf === i) link.leaf = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Isle id="works">
      <Ply>
        <div className="fr-works-in" ref={area} onPointerDownCapture={hand} onKeyDownCapture={hand}>
          <div className="fr-heading" data-seat="heading"><Title>{c.worksTitle}</Title><p className="fr-lead">{c.worksLead}</p></div>
          <div className="fr-easel" data-seat="easel" {...bind}><button type="button" className="fr-picture" tabIndex={-1} aria-hidden="true" onClick={(event: MouseEvent) => { if (!event.defaultPrevented) open(work); }}>{fresh && <img key={`old-${before}`} data-old src={PROJECTS_DATA[before].image} alt="" draggable={false} />}<img key={now} data-fresh={fresh || undefined} src={work.image} alt="" draggable={false} /></button></div>
          <Talk who="biscuit" locale={locale} className="fr-tell"><div className="fr-notes">{fresh && <Note key={`old-${before}-${now}`} i={before} locale={locale} old onOpen={open} />}<Note key={now} i={now} locale={locale} fresh={fresh} onOpen={open} /></div></Talk>
          <ol className="fr-leaves" aria-label={w.leaves}>{PROJECTS_DATA.map((one, i) => <li key={one.id} data-seat={`leaf${i}`}><button type="button" aria-current={i === index || undefined} {...near(i)} onClick={() => { hand(); go(i); }}><span>{shortName(one.title[locale])}</span></button></li>)}</ol>
          <WorksMore locale={locale} className="fr-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </div>
      </Ply>
    </Isle>
  );
};
