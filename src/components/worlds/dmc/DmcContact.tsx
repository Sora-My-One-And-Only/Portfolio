import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/dmc/link';
import { ContactActions } from '../ContactActions';
import { Band, Rank, Title } from './DmcBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：閉店まぎわの事務所。ボタンを指すと、机の黒い電話が、鳴り出しそうにふるえる */
export const DmcContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="dm-chapter dm-contact">
      <div className="dm-stage"><Band />
        <div className="dm-in">
          <div className="dm-letter">
            <div className="dm-head"><Rank mark="S" metal="gold" /><Title locale={locale}>{t.title}</Title></div><p className="dm-lead">{t.lead}</p>
            {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="dm-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          </div>
        </div>
      </div>
    </section>
  );
};
