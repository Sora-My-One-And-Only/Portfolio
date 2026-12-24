import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { cue } from '../../../lib/stage/cue';
import { TOPIC_ICONS } from '../../profile/icons';
import type { AboutProps } from '../props';
import { PortalSign } from './PortalSign';

/** プロフィール：腕の先の札と、4 枚のパネル。文字は、うしろの 3D のパネルに貼ってある。指した 1 枚が、こちらへ出てくる */
export const PortalAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  return (
    <section id="about" className="pt-room-section">
      <div className="pt-stage pt-about">
        <div className="pt-plate pt-plate-about" data-sheet="sign1">
          <PortalSign index={1} title={c.aboutTitle} lead={c.aboutLead} />
          <dl className="pt-facts">
            {getSummaryRows(locale).map(row => (
              <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
            ))}
          </dl>
        </div>
        {PROFILE_TOPICS.map((topic, i) => {
          const Icon = TOPIC_ICONS[topic];
          return (
            <button key={topic} type="button" className="pt-plate pt-arm" data-sheet={`arm${i}`} onClick={() => onOpenProfile(topic)}
              onPointerEnter={cue(i)} onPointerLeave={cue(-1)} onFocus={cue(i)} onBlur={cue(-1)}>
              <Icon strokeWidth={1.4} /><strong>{t.cards[topic].title}</strong><span>{t.cards[topic].lead}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
