import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { link } from '../../../lib/rdr2/link';
import { ContactActions } from '../ContactActions';
import { Pane, Title } from './Rdr2Bits';

/** 電報の紙に打たれている符号：SORA STUDIO */
const CODE = '... --- .-. .- / ... - ..- -.. .. ---'.split('');
const call = (on: boolean) => () => { link.call = on; };
/** 連絡先：電報。ボタンを指すと、電線の上を、符号が走っていく */
export const Rdr2Contact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  return (
    <section id="contact" className="rd-chapter rd-contact">
      <div className="rd-stage">
        <Pane of="wires" />
        <div className="rd-wire">
          <Title>{t.title}</Title><p className="rd-lead">{t.lead}</p>
          {hasContact && <div onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><p className="rd-tape"><i aria-hidden="true">{CODE.map((one, i) => <u key={i} data-one={one} style={{ '--i': i } as object} />)}</i><a href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a></p><ContactActions locale={locale} /></div>}
        </div>
      </div>
    </section>
  );
};
