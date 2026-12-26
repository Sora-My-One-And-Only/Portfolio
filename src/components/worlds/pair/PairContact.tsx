import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { Lecturer } from './PairEggs';
import { PairTitle } from './PairTitle';

/** 連絡先：左右の大きなボタンが 1 本の糸でつながり、真ん中の織りネームに、アドレスが縫い付けてある */
export const PairContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="pr-contact">
      <svg className="pr-thread" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M150 205C260 420 330 60 500 235S740 20 850 205" /></svg>
      <header><PairTitle>{t.title}</PairTitle><p className="pr-lead">{t.lead}</p></header>
      {hasContact && <a className="pr-label" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
      {hasContact && <ContactActions locale={locale} />}
      <Lecturer locale={locale} />
    </section>
  );
};
