import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { link } from '../../../lib/forest/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Isle, Ply, Title } from './ForestBits';
import { useIslandDate } from './ForestCover';

/** プロフィール：船着き場で開いた、大きな旅券。右のページの 4 つのスタンプが、4 つの入口。指すと、係のソーダが、はんこを持ち上げる */
export const ForestAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale], now = useIslandDate();
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const near = (i: number) => { const point = () => { link.topic = i; }, leave = () => { if (link.topic === i) link.topic = -1; }; return { onPointerEnter: point, onPointerLeave: leave, onFocus: point, onBlur: leave }; };
  return (
    <Isle id="about">
      <Ply>
        <div className="fr-pass" data-seat="pass">
          <div className="fr-leaf fr-self">
            <Title>{c.aboutTitle}</Title><i className="fr-photo" aria-hidden="true" />
            <dl className="fr-facts">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
            <p className="fr-code" aria-hidden="true">P&lt;SORA&lt;&lt;STUDIO&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
          </div>
          <div className="fr-leaf fr-visa">
            <p className="fr-lead">{c.aboutLead}</p>
            <div className="fr-stamps">{PROFILE_TOPICS.map((topic, i) => <button key={topic} type="button" className="fr-stamp" data-kind={topic} {...near(i)} onClick={() => { link.stamped = performance.now(); onOpenProfile(topic); }}><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>)}</div>
            <p className="fr-issued" aria-hidden="true">{FOREST_WORDS[locale].issued}<b>{`${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`}</b></p>
          </div>
        </div>
      </Ply>
    </Isle>
  );
};
