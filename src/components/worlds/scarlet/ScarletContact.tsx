import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import { link } from '../../../lib/scarlet/link';
import { ContactActions } from '../ContactActions';
import { CutTitle, ScarletSpot, Socket, Torn } from './ScarletBits';

/** 連絡先：頭の中の、暗い場所で、2 羽が向かい合う。ボタンに触れると、両側から線が挿さる */
export const ScarletContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], hold = (near: boolean) => () => { link.near = near; };
  return (
    <section id="contact" className="sc-contact">
      <i className="sc-view" data-view="talk" aria-hidden="true" />
      <Torn className="sc-contact-words"><CutTitle>{t.title}</CutTitle><p className="sc-lead">{t.lead}</p></Torn>
      {hasContact && <div className="sc-contact-ways"><a className="sc-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><div className="sc-mail" onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} onClick={() => { link.sent = performance.now(); }}><Socket rope="left" /><ContactActions locale={locale} /><Socket rope="right" /></div></div>}
      <ScarletSpot egg="talk" label={SCARLET_WORDS[locale].eggs.talk} />
    </section>
  );
};
