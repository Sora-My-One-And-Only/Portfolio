import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Prop, Title } from './SiegeBits';

/** 入口ごとの装備：隊員証・無線機・偵察の車の操縦機・大きな槌 */
const GEAR: Record<ProfileTopic, string> = { intro: 'badge', qa: 'radio', playlog: 'pad', skills: 'hammer' };
/** プロフィール：装備の部屋。隊員証の横に、持っていくものを 4 つ選ぶ欄がある */
export const SiegeAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale], w = SIEGE_WORDS[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="sg-chapter sg-about">
      <div className="sg-stage"><Band />
        <div className="sg-in">
          <div className="sg-file">
            <div className="sg-head"><Title>{c.aboutTitle}</Title><p className="sg-lead">{c.aboutLead}</p></div>
            <div className="sg-card"><p className="sg-tab"><span>{w.card}</span></p><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></div>
            <div className="sg-kit"><p className="sg-tab"><span>{w.kit}</span></p><div className="sg-slots">{PROFILE_TOPICS.map(topic => <button key={topic} type="button" className="sg-slot" onClick={() => onOpenProfile(topic)}><Prop of={GEAR[topic]} /><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div></div>
          </div>
        </div>
      </div>
    </section>
  );
};
