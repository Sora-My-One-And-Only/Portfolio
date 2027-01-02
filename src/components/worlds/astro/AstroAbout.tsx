import { useEffect, type FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { phrase } from '../../../lib/phrase';
import { deck } from '../../../lib/stage/astro/deck';
import type { AboutProps } from '../props';
import { AstroSecret } from './AstroSecret';

/** プロフィール：右の星球に、カプセル自販機が 1 台。左に、自己紹介と、押しこめる 4 つの大きなキー。キーを指すと、同じ色のカプセルが、自販機の中で跳ねる */
export const AstroAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  useEffect(() => () => { deck.card = -1; }, []);
  return (
    <section id="about" className="as-about">
      <i className="as-ball" data-seat aria-hidden="true" />
      <div className="as-about-words">
        <h2 className="as-title">{c.aboutTitle}</h2>
        <p className="as-lead">{phrase(c.aboutLead, locale)}</p>
        <dl className="as-facts">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
        <ul className="as-keys">
          {PROFILE_TOPICS.map((topic, i) => (
            <li key={topic}>
              <button type="button" onClick={() => onOpenProfile(topic)} onPointerEnter={() => { deck.card = i; }} onPointerLeave={() => { deck.card = -1; }} onFocus={() => { deck.card = i; }} onBlur={() => { deck.card = -1; }}>
                <b>{t.cards[topic].title}</b><span>{phrase(t.cards[topic].lead, locale)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <AstroSecret id="crank" locale={locale} />
    </section>
  );
};
