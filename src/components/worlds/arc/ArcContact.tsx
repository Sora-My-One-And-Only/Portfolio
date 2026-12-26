import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { ContactActions } from '../ContactActions';
import { ArcSpot, Slid } from './ArcBits';

/** 連絡先：黄昏の荒れ地。4 本の帯がレールになり、昇降機でうさぎが待っている */
export const ArcContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="ar-contact">
      <Slid className="ar-contact-words"><h2 className="ar-title">{t.title}</h2><p className="ar-lead">{t.lead}</p></Slid>
      {hasContact && <Slid className="ar-contact-ways" wait={140}><a className="ar-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></Slid>}
      <i className="ar-cage" data-run="cage" aria-hidden="true" />
      <ArcSpot egg="eye" label={ARC_WORDS[locale].eggs.eye} />
    </section>
  );
};
