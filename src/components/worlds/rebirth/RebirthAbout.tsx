import { useState, type FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';

/** プロフィール：メニュー画面。左に 4 つの行き先の列、右に自分の状態、下に選んでいる項目の中身。選んでいる間、行の下の計器が満ちる */
export const RebirthAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [at, setAt] = useState(0);
  return (
    <section id="about" className="rb-about">
      <div className="rb-window rb-status">
        <h2>{c.aboutTitle}</h2>
        <p>{c.aboutLead}</p>
        <dl>
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
      </div>
      <div className="rb-window rb-command">
        {PROFILE_TOPICS.map((one, i) => (
          <button key={one} type="button" data-on={i === at || undefined} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => onOpenProfile(one)}>
            <span>{t.cards[one].title}</span><i aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="rb-window rb-help">
        {/* 4 つとも、同じ所に重ねておく。1 つだけ入れておくと、選び直すたびに窓の高さが変わって、まわりが動く */}
        {PROFILE_TOPICS.map((one, i) => (
          <div key={one} data-on={i === at || undefined} aria-hidden={i !== at}>
            <p>{t.cards[one].lead}</p>
            <div aria-hidden="true"><CardPreview topic={one} locale={locale} /></div>
          </div>
        ))}
      </div>
    </section>
  );
};
