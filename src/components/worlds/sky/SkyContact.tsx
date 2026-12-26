import type { FC } from 'react';
import envelope from '../../../assets/textures/sky/envelope.webp';
import flap from '../../../assets/textures/sky/flap.webp';
import seal from '../../../assets/textures/sky/seal.webp';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { SkyCrab } from './SkyEggs';
import { SkyTitle } from './SkyTitle';
import { SkySheet } from './SkyVoyage';

/** 連絡先：手紙。章に着くと、便箋が封筒から上がってくる（この物語も、1 通の手紙から始まる） */
export const SkyContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <SkySheet id="contact" className="sk-contact" eggs={<SkyCrab id="ruin" room={4} locale={locale} />}>
      <div className="sk-letter">
        <img className="sk-letter-flap" src={flap} alt="" />
        <div className="sk-letter-paper">
          <SkyTitle>{t.title}</SkyTitle>
          <p className="sk-lead">{t.lead}</p>
          {hasContact && <a className="sk-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
          {hasContact && <ContactActions locale={locale} />}
        </div>
        <img className="sk-letter-front" src={envelope} alt="" />
        <img className="sk-letter-seal" src={seal} alt="" />
      </div>
    </SkySheet>
  );
};
