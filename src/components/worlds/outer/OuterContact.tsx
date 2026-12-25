import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { OuterEggs } from './OuterEggs';

/** 連絡先：左に、旅してきた 5 つの星の太陽系儀（うしろの 3D の場面が、.ow-chart の枠に合わせて置く）、右に宛先 */
export const OuterContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="ow-section ow-contact">
      <div className="ow-chart" aria-hidden="true" />
      <div>
        <h2>{t.title}</h2>
        <p className="ow-lead">{t.lead}</p>
        {hasContact && <a className="ow-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        {hasContact && <ContactActions locale={locale} />}
      </div>
      <OuterEggs locale={locale} room={4} names={['flute', 'harmonica']} />
    </section>
  );
};
