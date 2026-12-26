import type { CSSProperties, FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/dmc/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Rank, Title } from './DmcBits';

const point = (i: number) => () => { link.topic = i; };
/** プロフィール：水平に構えた大剣の刀身に、4 つの入口が刻んである。指した所が、赤く焼ける */
export const DmcAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="dm-chapter dm-about">
      <div className="dm-stage"><Band />
        <div className="dm-in">
          <div className="dm-head"><Rank mark="C" /><Title locale={locale}>{c.aboutTitle}</Title><p className="dm-lead">{c.aboutLead}</p></div>
          <div className="dm-gates">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" style={{ '--i': i } as CSSProperties} onPointerEnter={point(i)} onPointerLeave={point(-1)} onFocus={point(i)} onBlur={point(-1)} onClick={() => { link.topic = -1; onOpenProfile(topic); }}><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
          <dl className="dm-rows">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
};
