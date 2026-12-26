import type { CSSProperties, FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Band, Title } from './SifuBits';

const nth = (i: number) => ({ '--i': i }) as CSSProperties;
/** プロフィール：道場の壁の、名札掛け。白木の札に自分のこと、赤い札は、もっと詳しいページへの入口。赤い札は、指すと、くるりと裏返る */
export const SifuAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="sf-chapter sf-about">
      <div className="sf-stage"><Band />
        <div className="sf-in">
          <div className="sf-head"><Title>{c.aboutTitle}</Title><p className="sf-lead">{c.aboutLead}</p></div>
          <div className="sf-rack">
            <dl className="sf-names">{getSummaryRows(locale).map((row, i) => <div key={row.key} className="sf-plate" style={nth(i)}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
            <div className="sf-doors">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="sf-door" style={nth(i + 4)} onClick={() => onOpenProfile(topic)}><span className="sf-front"><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span><span className="sf-back" aria-hidden="true"><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
