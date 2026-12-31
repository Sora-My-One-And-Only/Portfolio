import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/mgs/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './MgsBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：夜明け前の崖。手紙を下げた小さな風船が、発つのを待っている。ボタンを指すと、早く行きたそうに引っぱる */
export const MgsContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="mg-chapter mg-contact">
      <div className="mg-stage"><Band />
        <div className="mg-in"><div className="mg-letter"><Title no={4}>{t.title}</Title><p className="mg-lead">{t.lead}</p>{hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="mg-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}</div></div>
      </div>
    </section>
  );
};
