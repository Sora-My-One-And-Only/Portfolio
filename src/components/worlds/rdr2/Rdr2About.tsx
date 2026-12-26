import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Drawing, Pane, Title } from './Rdr2Bits';

/** プロフィール：焚き火のそばで書いている、日記。着くと開き、離れると閉じて、下へしまわれる */
export const Rdr2About: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="rd-chapter rd-about">
      <div className="rd-stage">
        <Pane of="camp" />
        <div className="rd-journal">
          <div className="rd-leaf rd-left"><div className="rd-face">
            <Title>{c.aboutTitle}</Title><p className="rd-lead">{c.aboutLead}</p>
            <div className="rd-self"><Drawing of="portrait" /><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
          </div></div>
          <div className="rd-leaf rd-right">
            <div className="rd-face">{PROFILE_TOPICS.map(topic => <button key={topic} type="button" className="rd-note" onClick={() => onOpenProfile(topic)}><Drawing of={topic} /><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
            <i className="rd-back" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
};
