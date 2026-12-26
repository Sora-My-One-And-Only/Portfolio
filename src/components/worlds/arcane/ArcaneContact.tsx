import { useRef, type FC, type MouseEvent, type PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ARCANE_EGGS } from '../../../content/world-words/arcane';
import { bird } from '../../../lib/scene/arcane-bird';
import { blow, send } from '../../../lib/scene/arcane-wind';
import { soundFX } from '../../../lib/sound';
import { ContactActions } from '../ContactActions';
import { ArcaneEgg } from './ArcaneEgg';
import { Heading } from './Heading';

/** 連絡先（風の区画）：つむじ風の真ん中に、封をした手紙が 1 通。メールを送ると、風に乗って飛んでいく。風は、マウスでなでた向きに速くなる */
export const ArcaneContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], before = useRef<[number, number] | null>(null);
  const stroke = (event: PointerEvent<HTMLElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect(), u = event.clientX - left - width / 2, v = event.clientY - top - height / 2, was = before.current;
    before.current = [u, v];
    if (was) blow(((was[0] * (v - was[1]) - was[1] * (u - was[0])) / Math.max(u * u + v * v, (width * 0.2) ** 2)) * 0.5);
  };
  const sent = (event: MouseEvent) => { if ((event.target as Element).closest('a[href^="mailto:"]') && send()) soundFX.playWorld('special'); };
  return (
    <section id="contact" className="ac-chapter ac-contact">
      <div className="ac-stage">
        <div className="ac-whirl" data-ink="whirl" data-wash="0.34" onPointerMove={stroke} onPointerLeave={() => { before.current = null; }}>
          <i data-ink="letter" aria-hidden="true" />
          <ArcaneEgg name="bird" label={ARCANE_EGGS[locale].bird} make={bird} locale={locale} />
        </div>
        <div className="ac-words" onClick={sent}>
          <Heading>{t.title}</Heading>
          <p className="ac-lead ac-ink">{t.lead}</p>
          {hasContact && (
            <>
              <p className="ac-address"><a className="ac-ink" data-ink="address" data-slot="1" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email.split('@')[0]}<wbr />@{PERSONAL.email.split('@')[1]}</a></p>
              <ContactActions locale={locale} />
            </>
          )}
        </div>
      </div>
    </section>
  );
};
