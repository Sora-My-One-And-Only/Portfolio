import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { RiftTitle } from './RiftTitle';

/** 連絡先：試合が見つかったときの、承諾の円盤。金の輪の溝を、青い光が、待ち時間のようにゆっくりめぐる */
export const RiftContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="rf-contact">
      <div className="rf-dial">
        <i aria-hidden="true" />
        <div>
          <RiftTitle>{t.title}</RiftTitle>
          <p>{t.lead}</p>
          {hasContact && <a href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
          {hasContact && <ContactActions locale={locale} />}
        </div>
      </div>
    </section>
  );
};
