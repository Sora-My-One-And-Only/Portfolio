import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { useCopyEmail } from '../useCopyEmail';
import { CyberVendor } from './CyberVendor';

/** 連絡先：画面を斜めに断ち切る黄色い板に、宛先をいっぱいに刷る */
export const CyberContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { copied, copy } = useCopyEmail();
  return (
    <section id="contact" className="cy-contact">
      <h2>{t.title}</h2>
      <p>{t.lead}</p>
      {hasContact && (
        <>
          <div className="cy-contact-address">
            <a className="cy-contact-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>
            <CyberVendor locale={locale} />
          </div>
          <div className="world-actions">
            <a className="btn-3d-primary" href={`mailto:${PERSONAL.email}`}>{t.send}</a>
            <button type="button" className="btn-3d-secondary" onClick={copy} aria-live="polite">{copied ? t.copied : t.copy}</button>
          </div>
        </>
      )}
    </section>
  );
};
