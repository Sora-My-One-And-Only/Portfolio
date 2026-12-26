import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { call } from '../../../lib/ori/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './OriBits';

const on = () => call(true), off = () => call(false);
/** 連絡先：湖の底の、石の門。ボタンを指すと、門に彫られた文字が、順に灯る */
export const OriContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="or-chapter or-contact">
      <div className="or-stage"><Band />
        <div className="or-in">
          <div className="or-letter">
            <Title>{t.title}</Title><p className="or-lead">{t.lead}</p>
            {hasContact && <div onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off}><a className="or-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          </div>
        </div>
      </div>
    </section>
  );
};
