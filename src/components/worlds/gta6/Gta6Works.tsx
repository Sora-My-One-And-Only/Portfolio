import { useRef, type FC } from 'react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { PROJECTS_DATA } from '../../../content/works';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { WIDE } from '../../../lib/gta6/link';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Board, Tile, Title, usePlace } from './Gta6Bits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, MANY = PROJECTS_DATA.length;
/** 最後に開いていた作品。作品のページから戻ったときに、同じものを見せる */
let last = 0;
const Shot: FC<{ i: number; slot: number; label: string; name: string; onPick: () => void }> = ({ i, slot, label, name, onPick }) => {
  const project = PROJECTS_DATA[i];
  return <button type="button" className="vi-tile vi-shot" style={{ ...usePlace(`shot-${slot}`), '--late': `${(i * 37) % 90}ms` } as object} data-tile={`shot-${slot}`} data-slot={slot} aria-current={slot === 0 || undefined} aria-label={label} onClick={onPick}><img src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} /><b aria-hidden="true">{name}</b></button>;
};

/** 作品：5 枚の絵で組んだ表紙。選んだ 1 枚が、全体が見える大きさまで広がり、ほかは下へ押しやられる */
export const Gta6Works: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], wide = useMedia(WIDE), pinned = wide && !calm, area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: MANY, start: last, loop: true, unit: () => Math.min(620, innerWidth * 0.5), onTurn: i => { last = i; soundFX.playTurn(); } }), { index } = glide, project = PROJECTS_DATA[index], { hand } = usePinnedSteps(area, { count: MANY, index, go: glide.go, on: pinned, held: glide.held });
  const open: WorksProps['onOpen'] = (work, play) => { carry(area.current?.querySelector('.vi-shot[data-slot="0"] img') ?? null, '.work-stage img', { ms: 860, className: 'vi-carried' }); onOpen(work, play); };
  const head = <Tile id="works" className="vi-wall vi-works-head"><Title>{c.worksTitle}</Title><p className="vi-lead">{c.worksLead}</p></Tile>, more = <div className="vi-more"><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>;
  const story = (
    <Tile id="story" className="vi-story">
      <article key={project.id}>
        <p className="vi-kind">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p className="vi-summary">{project.summary[locale]}</p>
        <dl className="vi-facts">{project.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={open} />
      </article>
    </Tile>
  );
  return (
    <section id="works" className="vi-chapter vi-works" ref={area}>
      {!wide && head}
      <Board n={2}>
        {wide && head}
        <div className="vi-shots" role="group" aria-label={GTA6_WORDS[locale].shots} {...glide.bind} onPointerDownCapture={hand} onKeyDownCapture={hand}>{PROJECTS_DATA.map((one, i) => { const slot = (i - index + MANY) % MANY; return <Shot key={one.id} i={i} slot={slot} label={one.title[locale]} name={one.title[locale].split(/｜|: /)[0]} onPick={() => { if (slot === 0) open(one); else { hand(); glide.go(i); } }} />; })}</div>
        {wide && story}{wide && <Tile id="palms" className="vi-more-tile">{more}</Tile>}
      </Board>
      {!wide && story}{!wide && more}
    </section>
  );
};
