import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { SeasonCard } from './SeasonCard';
import { useTuning } from './useTuning';

/** 連絡先：春の通りに置かれた無線機。章に着くと、針が動いて周波数が合い、雑音に埋もれていたアドレスが、読めるようになる */
export const LastContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { box, heard, tuned } = useTuning(PERSONAL.email);
  return (
    <section id="contact" className="lt-screen">
      <div className="lt-stage">
        <SeasonCard locale={locale} at={3} />
        <div ref={box} className="lt-call" data-tuned={tuned || undefined}>
          <h2>{t.title}</h2>
          <p>{t.lead}</p>
          <div className="lt-dial" aria-hidden="true"><i /></div>
          {hasContact && <a href={`mailto:${PERSONAL.email}`}><span className="sr-only">{PERSONAL.email}</span><span aria-hidden="true">{heard}</span></a>}
          {hasContact && <ContactActions locale={locale} />}
        </div>
      </div>
    </section>
  );
};
