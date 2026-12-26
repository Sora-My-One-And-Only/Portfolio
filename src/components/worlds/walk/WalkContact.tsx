import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/walk/link';
import { ContactActions } from '../ContactActions';
import { Stop, WalkTitle } from './WalkBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：日の暮れる丘の上。肩車の、いちばん上の 1 羽が、耳をアンテナにしている。メールを指すと、電波が広がる */
export const WalkContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <Stop id="contact" n={4} className="wk-contact">
      <div className="wk-sign wk-plate" data-seat="mail">
        <WalkTitle>{t.title}</WalkTitle>
        <p className="wk-lead">{t.lead}</p>
        {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="wk-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
      </div>
    </Stop>
  );
};
