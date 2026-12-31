import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/miside/link';
import { ContactActions } from '../ContactActions';
import { Band, Title } from './MisideBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：夜の部屋。彼女は、暗い中で電話を見ている。文章は、その電話に届いた言葉のふきだし。ボタンを指すと、顔を上げて手を振る */
export const MisideContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="mi-chapter mi-contact">
      <div className="mi-stage"><Band />
        <div className="mi-in">
          <div className="mi-wall">
            <Title>{t.title}</Title>
            <div className="mi-chat"><p className="mi-bubble">{t.lead}</p>{hasContact && <div className="mi-bubble mi-reply" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="mi-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
