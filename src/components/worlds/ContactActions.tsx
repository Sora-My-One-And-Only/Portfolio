import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { PERSONAL } from '../../content/personal';
import { CONTACT_COPY } from '../../content/section-copy';
import { useCopyEmail } from './useCopyEmail';

/** 連絡先の 2 つのボタン：メールを送る・アドレスを写す */
export const ContactActions: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { copied, copy } = useCopyEmail();
  return (
    <div className="world-actions">
      <a className="btn-3d-primary" href={`mailto:${PERSONAL.email}`}>{t.send}</a>
      <button type="button" className="btn-3d-secondary" onClick={copy} aria-live="polite">{copied ? t.copied : t.copy}</button>
    </div>
  );
};
