import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/control/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './ControlBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：壁のくぼみに、赤い電話が 1 台。ボタンを指すと、ガラスの管を、手紙の筒が走る */
export const ControlContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="ct-chapter ct-contact">
      <div className="ct-stage"><Band />
        <div className="ct-in">
          <Title locale={locale}>{t.title}</Title>
          <div className="ct-text" data-slab="text"><p className="ct-lead">{t.lead}</p>{hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="ct-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}</div>
        </div>
      </div>
    </section>
  );
};
