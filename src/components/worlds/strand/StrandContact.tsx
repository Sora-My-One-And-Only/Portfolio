import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { useCopyEmail } from '../useCopyEmail';

/** 連絡先：陸の終わり。水平線の上に題名、黒い海の上に宛先を置く */
export const StrandContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { copied, copy } = useCopyEmail();
  return (
    <section id="contact" className="st-shore">
      <div className="st-shore-sky">
        <h2>{t.title}</h2>
        <p>{t.lead}</p>
      </div>
      <div className="st-shore-sea">
        {hasContact && (
          <>
            <a className="st-shore-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>
            <div className="world-actions">
              <a className="btn-3d-primary" href={`mailto:${PERSONAL.email}`}>{t.send}</a>
              <button type="button" className="btn-3d-secondary" onClick={copy} aria-live="polite">{copied ? t.copied : t.copy}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
