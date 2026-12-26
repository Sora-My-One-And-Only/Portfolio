import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/sifu/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './SifuBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：明るい部屋で、年をとったうさぎが茶をいれている。ボタンを指すと、茶わんを、こちらへ、すっと押し出す */
export const SifuContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="sf-chapter sf-contact">
      <div className="sf-stage"><Band />
        <div className="sf-in">
          <div className="sf-letter">
            <Title>{t.title}</Title><p className="sf-lead">{t.lead}</p>
            {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="sf-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          </div>
        </div>
      </div>
    </section>
  );
};
