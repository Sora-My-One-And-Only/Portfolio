import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { ContactActions } from '../ContactActions';
import { DiveSpot, DiveTape, DiveTitle, Dropped } from './DiveBits';

/** 連絡先：募集の海報。うさぎの兵士が、こちらを指さしている */
export const DiveContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="dv-contact">
      <DiveTape n={4} />
      <Dropped className="dv-contact-words"><DiveTitle>{t.title}</DiveTitle><p className="dv-lead">{t.lead}</p></Dropped>
      {hasContact && <Dropped className="dv-contact-ways" wait={120}><a className="dv-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></Dropped>}
      <DiveSpot egg="rabbit" label={DIVE_WORDS[locale].eggs.rabbit} />
    </section>
  );
};
