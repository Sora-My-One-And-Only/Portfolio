import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/siege/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './SiegeBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：夕方の、家の外。うさぎが、2 階の窓の前に、逆さにぶら下がっている。ボタンを指すと、窓をたたいて、明かりがつく */
export const SiegeContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="sg-chapter sg-contact">
      <div className="sg-stage"><Band />
        <div className="sg-in">
          <div className="sg-call">
            <Title>{t.title}</Title><p className="sg-lead">{t.lead}</p>
            {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="sg-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          </div>
        </div>
      </div>
    </section>
  );
};
