import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { PortalEggs } from './PortalEggs';
import { PortalSign } from './PortalSign';
import { TurretSay } from './TurretSay';

/** 連絡先：最後の試験室。立方体がボタンに落ちると、出口への印が点く。宛先は、左の札に */
export const PortalContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="pt-room-section">
      <div className="pt-stage pt-contact">
        <div className="pt-plate pt-plate-contact" data-sheet="sign4">
          <PortalSign index={4} title={t.title} lead={t.lead} />
          {hasContact && <a className="pt-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
          {hasContact && <ContactActions locale={locale} />}
        </div>
      </div>
      <PortalEggs locale={locale} room={4} names={['turret']} />
      <TurretSay locale={locale} />
    </section>
  );
};
