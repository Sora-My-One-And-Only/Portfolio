import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/fallout/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Pane, Title } from './FalloutBits';

const point = (i: number) => () => { link.topic = i; };
/** プロフィール：給仕ロボットの広告。4 つの項目は、仕切りの付いた、テレビの前で食べる夕食の皿に載っている */
export const FalloutAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="fo-chapter fo-about">
      <div className="fo-stage"><Band />
        <div className="fo-in"><Pane />
          <Title>{c.aboutTitle}</Title>
          <div className="fo-text" data-field="cream 0 9 2"><p className="fo-lead">{c.aboutLead}</p><dl className="fo-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
          <div className="fo-tray" data-tray data-keep>{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" onPointerEnter={point(i)} onPointerLeave={point(-1)} onFocus={point(i)} onBlur={point(-1)} onClick={() => { link.topic = -1; onOpenProfile(topic); }}><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
        </div>
      </div>
    </section>
  );
};
