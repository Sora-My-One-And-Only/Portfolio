import { useEffect, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { summon } from '../../../lib/scene/ring-land';
import { ContactActions } from '../ContactActions';
import { Discovered } from './Discovered';
import { RingSign } from './RingEggs';

const reach = () => { summon.near = 1; };
const leave = () => { summon.near = 0; };

/** 連絡先：石畳に書かれた、呼びだしのサイン。サインそのものは背景に描いてあり、ここには、押せる所と、下に出る案内だけを置く */
export const RingContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  useEffect(() => leave, []);
  return (
    <section id="contact" className="rg-contact">
      <header>
        <Discovered>{t.title}</Discovered>
        <p className="rg-lead">{t.lead}</p>
      </header>
      <RingSign id="mail" room={4} locale={locale} />
      <RingSign id="bug" room={4} locale={locale} />
      {hasContact && <a className="rg-sign" href={`mailto:${PERSONAL.email}`} aria-label={t.send} onPointerEnter={reach} onPointerLeave={leave} onFocus={reach} onBlur={leave} />}
      {hasContact && (
        <div className="rg-prompt" onPointerEnter={reach} onPointerLeave={leave}>
          <a href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>
          <ContactActions locale={locale} />
        </div>
      )}
    </section>
  );
};
