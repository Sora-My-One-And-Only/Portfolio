import { useChapterChoice } from '../../../hooks/useChapterChoice';
import { useState, type CSSProperties, type FC } from 'react';
import inked from '../../../assets/textures/ring/map-ink.webp';
import painted from '../../../assets/textures/ring/map.webp';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { ProjectSpec } from '../../../content/works';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Discovered } from './Discovered';

/** 地図の上の、作品ごとの祝福の場所（左上が 0、右下が 1）。湖の学び舎・闘技場・石の環・草原の城・雪山の大かがり火の、手前に置く */
const PLACES = [[0.152, 0.548], [0.506, 0.822], [0.2335, 0.256], [0.2225, 0.828], [0.5395, 0.300]] as const;

/** 次の祝福を指す、導きの光の向き（度） */
const toward = (from: number) => {
  const [ax, ay] = PLACES[from], [bx, by] = PLACES[(from + 1) % PLACES.length];
  return Math.atan2((by - ay) * 9, (bx - ax) * 16) * 180 / Math.PI;
};

/** 作品：古い地図。インクだけの地図に、選んだ祝福のまわりから色がにじみ、見て回るほど、地図ができあがっていく */
export const RingWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale];
  const [active, setActive] = useChapterChoice('works');
  const [known, setKnown] = useState<readonly number[]>([0]);
  const project = FRONT_WORKS[active];
  const nameOf = (one: ProjectSpec) => one.title[locale].split(/｜|: /)[0];
  const go = (i: number) => {
    if (i === active) return;
    soundFX.playTurn();
    setActive(i);
    setKnown(list => (list.includes(i) ? list : [...list, i]));
  };
  const seen = Object.fromEntries(PLACES.map((_, i) => [`--k${i}`, known.includes(i) ? 1 : 0])) as CSSProperties;
  return (
    <section id="works" className="rg-works">
      <i className="rg-torn" aria-hidden="true" />
      <div className="rg-table">
        <div className="rg-map">
          <img src={inked} alt="" width={2560} height={1440} />
          <img src={painted} alt="" width={2560} height={1440} className="rg-wash" style={seen} />
          <i className="rg-ray" key={active} aria-hidden="true" style={{ left: `${PLACES[active][0] * 100}%`, top: `${PLACES[active][1] * 100}%`, rotate: `${toward(active)}deg` }} />
          <nav aria-label={c.worksTitle}>
            {FRONT_WORKS.map((one, i) => (
              <button key={one.id} type="button" className="rg-grace" aria-current={i === active || undefined} style={{ left: `${PLACES[i][0] * 100}%`, top: `${PLACES[i][1] * 100}%` }} onClick={() => go(i)}>
                <span>{nameOf(one)}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="rg-notes">
          <header>
            <Discovered>{c.worksTitle}</Discovered>
            <p className="rg-lead">{c.worksLead}</p>
          </header>
          <article key={project.id} aria-live="polite">
            <button type="button" className="rg-view" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(project)}><img src={project.image} alt="" /></button>
            <p className="rg-role">{project.roleTag[locale]}</p>
            <WorkTitle title={project.title[locale]} as="h3" />
            <p>{project.summary[locale]}</p>
            <dl>{project.metrics.map(metric => <div key={metric.label.en}><dt>{metric.label[locale]}</dt><dd>{phrase(metric.value[locale], locale)}</dd></div>)}</dl>
            <WorkActions project={project} locale={locale} onOpen={onOpen} />
            <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
          </article>
        </div>
      </div>
      <i className="rg-torn" aria-hidden="true" />
    </section>
  );
};
