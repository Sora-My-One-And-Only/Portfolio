import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { Ink, Road, Seat, Title } from './SplatBits';

/** 連絡先：バケツいっぱいの、明るい墨をぶちまけた所に、アドレスを大きく。となりの壁には、チョコの兔を、どちらから食べるかの海報 */
export const SplatContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="sp-chapter sp-contact">
      <Title>{t.title}</Title>
      <Ink ink="a bucket" className="sp-post"><p className="sp-lead">{t.lead}</p>{hasContact && <><a className="sp-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></>}</Ink>
      <Road name="contact-in" /><Road name="contact" rest /><Road name="contact-out" />
      <Seat name="ears" /><Seat name="tail" /><Seat name="vote-pool" pool />
    </section>
  );
};
