import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { ContactActions } from '../ContactActions';
import { XviSpot } from './XviSpot';
import { XviTitle } from './XviTitle';

/** 連絡先：砕けた結晶を見上げる所。柱の先に、声を運ぶふくろうがとまっている */
export const XviContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="xv-contact">
      <div className="xv-contact-words">
        <XviTitle>{t.title}</XviTitle>
        <p className="xv-lead">{t.lead}</p>
        {hasContact && <><a className="xv-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}<i className="xv-fuse" aria-hidden="true" /></a><ContactActions locale={locale} /></>}
      </div>
      <XviSpot egg="owl" label={XVI_WORDS[locale].eggs.owl} />
    </section>
  );
};
