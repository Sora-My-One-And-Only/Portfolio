import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/pt/link';
import { ContactActions } from '../ContactActions';
import { Lap, Title } from './PtBits';

const call = (on: boolean) => () => { link.mail = on; };
/** 連絡先：灯りが赤くなった廊下。棚の上で、受話器が、外れたままになっている */
export const PtContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <Lap id="contact">
      <div className="hw-letter" data-damp>
        <Title name="contact" locale={locale}>{t.title}</Title><p className="hw-lead">{t.lead}</p>
        {hasContact && <div className="hw-call" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="hw-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
      </div>
    </Lap>
  );
};
