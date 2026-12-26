import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/wilds/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './WildsBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：雨あがりの救難信号。メールのボタンを指すと、赤い煙が濃くなる */
export const WildsContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="mw-chapter mw-contact"><Band />
      <div className="mw-call">
        <Title>{t.title}</Title><p className="mw-lead">{t.lead}</p>
        {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="mw-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
      </div>
    </section>
  );
};
