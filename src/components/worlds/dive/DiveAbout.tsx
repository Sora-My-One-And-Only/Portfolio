import type { FC } from 'react';
import { Gamepad2, MessageCircle, UserRound, Wrench } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { CODES } from '../../../lib/dive/deck';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Code, DiveTape, DiveTitle, Dropped } from './DiveBits';

const ICONS = { intro: UserRound, qa: MessageCircle, playlog: Gamepad2, skills: Wrench };

/** プロフィール：落ちている最中に書く、志願書。4 つの話題は、呼べる支援の一覧 */
export const DiveAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale], words = DIVE_WORDS[locale];
  const counts: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <section id="about" className="dv-about">
      <DiveTape n={1} />
      <Dropped className="dv-about-head"><DiveTitle>{c.aboutTitle}</DiveTitle><p className="dv-lead">{c.aboutLead}</p></Dropped>
      <Dropped className="dv-form" wait={110}>
        <p aria-hidden="true">{words.form}</p>
        <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        <b className="dv-stamp" aria-hidden="true">{words.stamp}</b>
      </Dropped>
      <Dropped className="dv-orders" wait={220}>
        <ul>
          {PROFILE_TOPICS.map(topic => { const Icon = ICONS[topic]; return <li key={topic}><button type="button" onClick={() => onOpenProfile(topic)}><i className="dv-icon" aria-hidden="true"><Icon /></i><span><b>{t.cards[topic].title}</b><small>{counts[topic]}</small></span><Code of={CODES[topic]} /></button></li>; })}
        </ul>
      </Dropped>
    </section>
  );
};
