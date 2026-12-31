import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/fallout/link';
import { StudioMark } from '../../common/StudioMark';
import { ContactActions } from '../ContactActions';
import { Band, Pane, Title } from './FalloutBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：雑誌の隅の、切り取って送る券。となりの郵便受けは、ボタンを指すと、旗が立つ */
export const FalloutContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="fo-chapter fo-contact">
      <div className="fo-stage"><Band />
        <div className="fo-in"><Pane />
          <Title>{t.title}</Title>
          <div className="fo-coupon" data-field="cream 0 0 0"><i className="fo-stamp" aria-hidden="true"><StudioMark frameless /></i><p className="fo-lead">{t.lead}</p>{hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="fo-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}</div>
        </div>
      </div>
    </section>
  );
};
