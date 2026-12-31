import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { link } from '../../../lib/forest/link';
import { ContactActions } from '../ContactActions';
import { Isle, Ply, Title } from './ForestBits';

const call = (on: boolean) => () => { link.mail = on; };
/** 連絡先：浜辺の、2 本のやしの木に渡した綱に、大きな手紙を洗濯ばさみで留めて、しらたまとあずきが、番をしている */
export const ForestContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], w = FOREST_WORDS[locale];
  return (
    <Isle id="contact">
      <Ply>
        <div className="fr-letter" data-seat="letter">
          <p className="fr-to" aria-hidden="true">{w.to}</p><Title>{t.title}</Title><p className="fr-lead">{t.lead}</p>
          {hasContact && <div className="fr-call" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="fr-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></div>}
          <p className="fr-from" aria-hidden="true">{w.from}</p>
        </div>
      </Ply>
    </Isle>
  );
};
