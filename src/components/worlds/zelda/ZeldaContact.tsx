import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { deck } from '../../../lib/zelda/deck';
import { ContactActions } from '../ContactActions';
import { Brushed } from './Brushed';
import { ZeldaSpot } from './ZeldaSpot';

/** 連絡先：夕暮れの塔の足もと。ボタンに触れると、塔の線が、足もとから上へ、橙から青に変わり、空へ光がのびる */
export const ZeldaContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], on = () => { deck.tower = true; }, off = () => { deck.tower = false; };
  return (
    <section id="contact" className="ze-contact">
      <div className="ze-contact-words">
        <Brushed>{t.title}</Brushed>
        <div className="ze-slate"><p>{t.lead}</p>
        {hasContact && <div onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off}><a className="ze-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}</div>
      </div>
      <ZeldaSpot egg="dragon" label={ZELDA_WORDS[locale].eggs.dragon} />
    </section>
  );
};
