import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { SeasonCard } from './SeasonCard';

/** プロフィール：夏の大通り。見つけた物に近づくと出る、三角の印が、町のあちこちに浮かぶ */
export const LastAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  return (
    <section id="about" className="lt-screen">
      <div className="lt-stage">
        <SeasonCard locale={locale} at={0} />
        <div className="lt-self">
          <h2>{c.aboutTitle}</h2>
          <p>{c.aboutLead}</p>
          <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        </div>
        <ul className="lt-prompts">
          {/* 印の場所は、街の中の物に合わせて、背景のほうが動かす（lib/stage/last/street.ts の pins） */}
          {PROFILE_TOPICS.map(topic => (
            <li key={topic} data-pin={topic} data-panel-pin>
              <button type="button" onClick={() => onOpenProfile(topic)}>
                <i aria-hidden="true" /><strong>{t.cards[topic].title}</strong><span>{t.cards[topic].lead}</span>
              </button>
              <div aria-hidden="true"><CardPreview topic={topic} locale={locale} /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
