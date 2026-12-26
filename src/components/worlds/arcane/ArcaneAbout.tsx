import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ARCANE_EGGS } from '../../../content/world-words/arcane';
import { blot } from '../../../lib/scene/arcane-blot';
import type { AboutProps } from '../props';
import { ArcaneEgg } from './ArcaneEgg';
import { Heading } from './Heading';

/** プロフィール（火の区画）：4 つの項目は、小さな陣。指すと、外の輪が書き足され、紙に色がにじむ */
export const ArcaneAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  return (
    <section id="about" className="ac-chapter ac-about">
      <div className="ac-stage">
        <Heading>{c.aboutTitle}</Heading>
        <p className="ac-lead ac-ink">{c.aboutLead}</p>
        <dl className="ac-facts">
          {getSummaryRows(locale).map((row, i) => (
            <div key={row.key} className="ac-ink" data-ink="rule" style={{ '--n': i } as React.CSSProperties}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
        <ul className="ac-topics">
          {PROFILE_TOPICS.map((topic, i) => (
            <li key={topic}>
              <button type="button" data-slot={i + 1} onClick={() => onOpenProfile(topic)}>
                <i data-ink="seal" data-slot={i + 1} data-wash="0.16" aria-hidden="true" />
                <strong className="ac-ink" style={{ '--n': i } as React.CSSProperties}>{t.cards[topic].title}</strong>
                <span className="ac-ink" style={{ '--n': i } as React.CSSProperties}>{t.cards[topic].lead}</span>
              </button>
            </li>
          ))}
        </ul>
        <ArcaneEgg name="blot" label={ARCANE_EGGS[locale].blot} make={blot} locale={locale} />
      </div>
    </section>
  );
};
