import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/kirby/link';
import { ContactActions } from '../ContactActions';
import { Side, Title } from './KirbyBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：夕焼けの電話ボックス。アドレスやボタンを指すと、受話器が跳ねて鳴る */
export const KirbyContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <Side id="contact">
      <div className="kb-page">
        <Title>{t.title}</Title><p className="kb-lead">{t.lead}</p>
        {hasContact && <div className="kb-call" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="kb-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
      </div>
    </Side>
  );
};
