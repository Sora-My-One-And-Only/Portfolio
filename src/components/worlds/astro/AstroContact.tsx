import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { cue, deck } from '../../../lib/stage/astro/deck';
import { ContactActions } from '../ContactActions';
import { AstroSecret } from './AstroSecret';

/** 連絡先：星球から伸びた、橙のケーブルの先に、ボタンの差し込み口。触れると、プラグが差しこまれて、ロボットたちが喜ぶ */
export const AstroContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const call = (on: boolean) => { if (on && !deck.calling) cue('cheer'); deck.calling = on; };
  return (
    <section id="contact" className="as-contact">
      <i className="as-ball" data-seat aria-hidden="true" />
      <div className="as-contact-words">
        <h2 className="as-title">{t.title}</h2>
        <p className="as-lead">{t.lead}</p>
        {hasContact && <a className="as-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        {hasContact && (
          <div className="as-socket" onPointerEnter={() => call(true)} onPointerLeave={() => call(false)} onFocus={() => call(true)} onBlur={() => call(false)}>
            <i data-plug="5" aria-hidden="true" />
            <ContactActions locale={locale} />
          </div>
        )}
      </div>
      <AstroSecret id="tree" locale={locale} />
    </section>
  );
};
