import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { call } from '../../../lib/doctor/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './DoctorBits';

const on = () => call(true), off = () => call(false);
/** 連絡先：病院の 1 階の、夜どおし開いている喫茶。ボタンを指すと、灯りの看板の線が、速く打つ */
export const DoctorContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="hb-chapter hb-contact">
      <div className="hb-stage"><Band />
        <div className="hb-in"><div className="hb-win">
          <div className="hb-letter">
            <Title>{t.title}</Title><p className="hb-lead">{t.lead}</p>
            {hasContact && <div onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off}><a className="hb-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          </div>
        </div></div>
      </div>
    </section>
  );
};
