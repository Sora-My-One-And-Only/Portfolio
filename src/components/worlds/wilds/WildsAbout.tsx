import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Prop, Title } from './WildsBits';

/** プロフィール：キャンプで見せてもらう、ハンターカード。窓の中の半身像は、場面のほうが描く。下に、4 枚の木札がつるしてある */
export const WildsAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="mw-chapter mw-about">
      <div className="mw-stage"><Band />
        <div className="mw-hunter">
          <div className="mw-card" data-hung>
            <div className="mw-card-head"><Title>{c.aboutTitle}</Title><p className="mw-lead">{c.aboutLead}</p></div>
            <div className="mw-window"><i data-view="portrait" aria-hidden /><span>{WILDS_WORDS[locale].hunter}</span></div>
            <dl className="mw-self">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
            <Prop of="seal" className="mw-seal" />
          </div>
          <div className="mw-plates">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="mw-plate" data-hung style={{ '--i': i } as object} onClick={() => onOpenProfile(topic)}><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></button>)}</div>
        </div>
      </div>
    </section>
  );
};
