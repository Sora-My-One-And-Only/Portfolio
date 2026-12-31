import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { HiddenEgg } from './eggs';
import { PixelText } from './PixelText';
import { WellPhone } from './WellPhone';
import { Candles } from './WellSecrets';

/** 連絡先：洞窟の奥で鳴っている電話 */
export const WellContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="wl-section wl-contact">
      {hasContact && <WellPhone />}
      <div className="wl-box">
        <h2><PixelText text={t.title} /></h2>
        <p className="wl-lead">{t.lead}</p>
        {hasContact && <a className="wl-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        {hasContact && <ContactActions locale={locale} />}
      </div>
      <Candles room={4} locale={locale} />
      <HiddenEgg n={4} locale={locale} />
    </section>
  );
};
