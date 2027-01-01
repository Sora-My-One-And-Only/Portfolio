import { useEffect, useRef, useState, type CSSProperties, type FC, type KeyboardEvent, type MouseEvent } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { useGlide } from '../../../hooks/useGlide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { flood } from '../../../lib/splat/cover';
import { link, PAIRS } from '../../../lib/splat/link';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Ink, Road, Seat, Title } from './SplatBits';

const MANY = FRONT_WORKS.length;
/** 最後に見ていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const middle = (el: Element | null): [number, number] | null => { const r = el?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; };

/** 作品：大きなシール。選ぶと、墨が 5 発、絵に当たり、流れ落ちると、次の作品になっている。同じときに、壁じゅうの墨の色も、その作品の色に替わる */
export const SplatWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], plate = useRef<HTMLDivElement>(null), [shown, setShown] = useState(last), rows = useRef<HTMLOListElement>(null);
  const { bind, go, index } = useGlide({ count: MANY, start: last, unit: () => Math.min(560, innerWidth * 0.7), spring: { stiffness: 520, damping: 50, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  // 離れた作品を選ぶと、番号は間の作品を通りすぎる。番号が止まってから、墨を当てる
  useEffect(() => {
    if (index === shown) return;
    const timer = window.setTimeout(() => { link.from = middle(rows.current?.children[index] ?? plate.current); link.work = index; flood.wash(plate.current, () => setShown(index)); }, 90);
    return () => clearTimeout(timer);
  }, [index, shown]);
  useEffect(() => { link.work = last; }, []);
  const open: WorksProps['onOpen'] = (project, play) => { carry(plate.current?.querySelector('img[data-now]') ?? null, '.work-stage img', { ms: 860, className: 'sp-carried' }); onOpen(project, play); };
  const keys = (event: KeyboardEvent) => { const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]; if (!by || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); const next = (index + by + MANY) % MANY; go(next); (rows.current?.children[next]?.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true }); };
  return (
    <section id="works" className="sp-chapter sp-works">
      <Title>{c.worksTitle}</Title><p className="sp-lead sp-works-lead sp-tape">{c.worksLead}</p>
      <Ink ink="a shots" className="sp-notes">{FRONT_WORKS.map((work, i) => (
        <article key={work.id} className="sp-note" data-now={i === shown || undefined} inert={i !== shown} aria-hidden={i !== shown || undefined}>
          <p className="sp-role">{work.roleTag[locale]}</p><WorkTitle title={work.title[locale]} as="h3" /><p className="sp-summary">{work.summary[locale]}</p>
          <dl className="sp-metrics">{work.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={work} locale={locale} onOpen={open} />
        </article>
      ))}</Ink>
      <div className="sp-big" data-keep {...bind}>
        <button type="button" className="sp-plate" tabIndex={-1} aria-hidden="true" onClick={(event: MouseEvent) => { if (!event.defaultPrevented) open(FRONT_WORKS[shown]); }}><div ref={plate}>{FRONT_WORKS.map((work, i) => <img key={work.id} data-now={i === shown || undefined} src={work.image} alt="" draggable={false} />)}</div></button>
        <i className="sp-curl" aria-hidden="true" />
      </div>
      <ol className="sp-chips" data-keep ref={rows} aria-label={SPLAT_WORDS[locale].stickers} onKeyDown={keys}>{FRONT_WORKS.map((work, i) => <li key={work.id} style={{ '--i': i, '--one': PAIRS[i].a, '--two': PAIRS[i].b } as CSSProperties}><button type="button" aria-current={i === index || undefined} aria-label={work.title[locale].split(/｜|: /)[0]} onClick={() => go(i)}><img src={work.image} alt="" draggable={false} style={{ objectPosition: work.focus }} /></button></li>)}</ol>
      <WorksMore className="sp-more" locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      <Road name="works-in" /><Road name="works" rest /><Road name="works-mid" /><Road name="works-out" />
      <Seat name="spray" /><Seat name="spray-pool" pool />
    </section>
  );
};
