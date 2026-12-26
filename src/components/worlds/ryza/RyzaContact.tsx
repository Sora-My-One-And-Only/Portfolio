import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { ContactActions } from '../ContactActions';
import { InkTitle, RyzaSpot } from './RyzaBits';

/** 連絡先：隠れ家の戸口に下がった、木の看板。風で、少しだけ揺れる */
export const RyzaContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="rz-contact">
      <i className="rz-view" data-view="gate" aria-hidden="true" />
      <div className="rz-sign" data-sheet="sign">
        <InkTitle>{t.title}</InkTitle>
        <p className="rz-lead">{t.lead}</p>
        {hasContact && <><a className="rz-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></>}
      </div>
      <RyzaSpot egg="barrel" label={RYZA_WORDS[locale].eggs.barrel} />
    </section>
  );
};
