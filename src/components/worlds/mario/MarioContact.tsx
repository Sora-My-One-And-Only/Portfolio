import type { FC } from 'react';
import post from '../../../assets/scenes/mario/post.webp';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/mario/link';
import { ContactActions } from '../ContactActions';
import { Photo, Seat, Side, Title } from './MarioBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：郵便局の前の郵便箱と、縁に赤と青の筋が入った、航空便の封筒。宛名が、アドレス */
export const MarioContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <Side id="contact">
      <Photo name="post" src={post} size={[1500, 1200]} />
      <Title>{t.title}</Title>
      <Seat name="post" />
      <div className="mo-letter" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><i className="mo-stamp" aria-hidden="true" /><i className="mo-postmark" aria-hidden="true" /><p className="mo-letter-lead">{t.lead}</p>{hasContact && <><a className="mo-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></>}</div>
    </Side>
  );
};
