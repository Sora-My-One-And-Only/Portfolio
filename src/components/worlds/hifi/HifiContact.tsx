import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { link } from '../../../lib/hifi/link';
import { ContactActions } from '../ContactActions';
import { Cell, Leaf, Sfx, Title } from './HifiBits';

const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：うさぎが、大きなラッパで叫ぶ。叫び声の、とげとげの吹き出しの中に、アドレス */
export const HifiContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <Leaf id="contact">
      <Cell name="horn" quad="0,0.006 1,0 1,0.99 0.005,1" />
      <i className="hf-singer" data-place="singer" aria-hidden="true" />
      <Title land={1}>{t.title}</Title><Sfx className="hf-blare" land={2}>{HIFI_WORDS[locale].horn}</Sfx>
      <div className="hf-shout" data-shout data-land={2} onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><p className="hf-shout-lead">{t.lead}</p>{hasContact && <><a className="hf-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a><ContactActions locale={locale} /></>}</div>
      <Cell name="card" land={3} quad="0.03,0 1,0.03 1,1 0,0.97" />
    </Leaf>
  );
};
