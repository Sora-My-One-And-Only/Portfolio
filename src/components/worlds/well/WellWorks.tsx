import { useState, type FC } from 'react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { HiddenEgg } from './eggs';
import { PixelImage } from './PixelImage';
import { PixelText } from './PixelText';
import { Candles } from './WellSecrets';

/** 作品：部屋の壁画。隣の部屋へ移ると、絵が粗いドットから組み上がる */
export const WellWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useState(0);
  const project = PROJECTS_DATA[active];
  const go = (i: number) => { soundFX.playTurn(); setActive((i + PROJECTS_DATA.length) % PROJECTS_DATA.length); };
  return (
    <section id="works" className="wl-section wl-works">
      <header>
        <h2><PixelText text={c.worksTitle} /></h2>
        <p className="wl-lead">{c.worksLead}</p>
      </header>
      <div className="wl-mural">
        <button type="button" className="wl-mural-frame" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}><PixelImage key={project.id} src={project.image} focus={project.focus} /></button>
        <nav className="wl-rooms" aria-label={c.worksTitle}>
          <button type="button" onClick={() => go(active - 1)} aria-label="←">◀</button>
          {PROJECTS_DATA.map((one, i) => <button key={one.id} type="button" className="wl-room" aria-pressed={i === active} aria-label={one.title[locale]} title={one.title[locale]} onClick={() => go(i)} />)}
          <button type="button" onClick={() => go(active + 1)} aria-label="→">▶</button>
        </nav>
      </div>
      <article className="wl-box" aria-live="polite">
        <p className="wl-role">{project.roleTag[locale]}</p>
        <WorkTitle title={project.title[locale]} as="h3" />
        <p>{project.summary[locale]}</p>
        <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{metric.value[locale]}</dd></div>)}</dl>
        <WorkActions project={project} locale={locale} onOpen={onOpen} />
        <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </article>
      <Candles room={2} locale={locale} />
      <HiddenEgg n={2} locale={locale} />
    </section>
  );
};
