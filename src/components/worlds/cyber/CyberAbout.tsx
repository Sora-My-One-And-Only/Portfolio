import { useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { TOPIC_ICONS } from '../../profile/icons';
import { CardPreview } from '../../profile/ProfileCards';
import { CyberHead } from './CyberHead';

/** プロフィール：名前を大きく出し、下に、指した 1 枚だけが広がる斜めの札を並べる */
export const CyberAbout: FC<{ locale: Locale; onOpenProfile: (topic: ProfileTopic) => void }> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [active, setActive] = useState<ProfileTopic>('intro');
  const [name, ...rows] = getSummaryRows(locale);

  return (
    <section id="about" className="cy-section">
      <CyberHead title={c.aboutTitle} lead={c.aboutLead} />
      <div className="cy-id">
        <p className="cy-id-name">{name.value}{name.sub && <small>{name.sub}</small>}</p>
        <dl>
          {rows.map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
        </dl>
      </div>
      <div className="cy-panels">
        {PROFILE_TOPICS.map(topic => {
          const Icon = TOPIC_ICONS[topic];
          const on = topic === active;
          return (
            <button
              key={topic}
              type="button"
              className="cy-panel"
              data-on={on || undefined}
              onPointerEnter={event => { if (event.pointerType === 'mouse') setActive(topic); }}
              onFocus={() => setActive(topic)}
              onClick={() => onOpenProfile(topic)}
            >
              <Icon className="cy-panel-icon" strokeWidth={1.6} />
              <strong>{t.cards[topic].title}</strong>
              <span className="cy-panel-body">
                <span className="cy-panel-lead">{t.cards[topic].lead}</span>
                <CardPreview topic={topic} locale={locale} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
