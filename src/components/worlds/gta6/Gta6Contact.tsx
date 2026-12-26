import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { useMedia } from '../../../hooks/useWide';
import { link, WIDE } from '../../../lib/gta6/link';
import { ContactActions } from '../ContactActions';
import { Board, Tile, Title } from './Gta6Bits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：夜。ネオンのともったホテルと、電話をかけている 2 羽 */
export const Gta6Contact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], wide = useMedia(WIDE);
  const mail = (
    <Tile id="mail" className="vi-wall vi-mail">
      <Title>{t.title}</Title><p className="vi-lead">{t.lead}</p>
      {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="vi-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
    </Tile>
  );
  return <section id="contact" className="vi-chapter vi-contact">{!wide && mail}<Board n={4}>{wide && mail}</Board></section>;
};
