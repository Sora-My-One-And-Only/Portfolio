import { useEffect, useRef, useState, type FC } from 'react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { WIDE } from '../../../lib/scarlet/wide';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { CutTitle, Socket, Torn } from './ScarletBits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MANY = FRONT_WORKS.length;
/** 最後に開いていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
/** 真ん中が 0。左右に 2 枚ずつ並び、端を越えたら、反対側から出てくる */
const around = (i: number, at: number) => { const d = (((i - at) % MANY) + MANY) % MANY; return d > MANY / 2 ? d - MANY : d; };
/** 閉じた 1 枚の幅・開いた 1 枚の幅・開いた 1 枚の左端（どれも vw。world-scarlet-sections.css の --shut, --mid, --from と、必ずそろえる） */
const [SHUT, MID, FROM] = [17.5, 62.5, 18.75], edge = (d: number) => (d <= 0 ? FROM + d * SHUT : d < 1 ? FROM + d * MID : FROM + MID + (d - 1) * SHUT);

/** 作品：斜めに切られた、画面の高さいっぱいのコマ。1 枚が左右を押し広げて、中から、絵の全体と文章が出てくる */
export const ScarletWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], pinned = useMedia(WIDE) && !calm, area = useRef<HTMLElement>(null), slices = useRef<HTMLDivElement>(null), [ready, setReady] = useState(true);
  const glide = useGlide({ count: MANY, start: last, loop: true, unit: () => Math.min(700, innerWidth * 0.6), spring: { stiffness: 105, damping: 20, mass: 1 }, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index, at } = glide, project = FRONT_WORKS[index], { hand } = usePinnedSteps(area, { count: MANY, index, go: glide.go, on: pinned, held: glide.held });
  useEffect(() => {
    const place = (value: number) => {
      const box = slices.current; if (!box) return; const off = Math.abs(value - Math.round(value));
      [...box.children].forEach((one, i) => { const { style } = one as HTMLElement, d = around(i, value), far = Math.abs(d); style.setProperty('--s', `${edge(d).toFixed(3)}vw`); style.setProperty('--w', `${(edge(d + 1) - edge(d)).toFixed(3)}vw`); style.setProperty('--seen', Math.min(1, far * 1.7, (MANY / 2 - far) * 5).toFixed(3)); style.setProperty('--name', Math.max(0, 1 - Math.abs(far - 1) * 3).toFixed(3)); });
      area.current?.style.setProperty('--here', Math.max(0, 1 - off * 2.7).toFixed(3)); setReady(off < 0.03);
    };
    place(at.get());
    return at.on('change', place);
  }, [at]);
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.sc-shot img') ?? null, '.work-stage img', { ms: 820, className: 'sc-carried' }); onOpen(work, play); };
  return (
    <section id="works" className="sc-works" ref={area} data-pinned={pinned || undefined}>
      <div className="sc-works-view" {...glide.bind} data-held={glide.held || undefined} onPointerDownCapture={hand} onKeyDownCapture={hand}>
        <Torn className="sc-works-head"><CutTitle>{c.worksTitle}</CutTitle><p className="sc-lead">{c.worksLead}</p></Torn>
        <div className="sc-slices" ref={slices} role="group" aria-label={SCARLET_WORDS[locale].slices}>
          {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" className="sc-slice" tabIndex={i === index ? -1 : 0} aria-current={i === index || undefined} aria-label={one.title[locale]} onClick={() => { hand(); glide.go(i); }}><u><img loading="lazy" decoding="async" src={one.image} alt="" draggable={false} style={{ objectPosition: one.focus }} /></u><span><b>{one.title[locale].split(/｜|: /)[0]}</b></span></button>)}
        </div>
        <Socket rope="work" live={ready} className="sc-work-socket" />
        <button type="button" key={`shot-${project.id}`} className="sc-shot" aria-label={project.title[locale]} onClick={() => open(project)}><img loading="lazy" decoding="async" src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} /></button>
        <article className="sc-work" key={project.id}>
          <p className="sc-kind">{project.roleTag[locale]}</p>
          <WorkTitle title={project.title[locale]} as="h3" />
          <p className="sc-summary">{project.summary[locale]}</p>
          <dl className="sc-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{phrase(item.value[locale], locale)}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="sc-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
      </div>
    </section>
  );
};
