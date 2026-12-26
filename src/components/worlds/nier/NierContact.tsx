import { useRef, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { cue } from '../../../lib/nier/unit';
import { ContactActions } from '../ContactActions';
import { WorldCanvas, type Pen } from '../WorldCanvas';
import { NierSpot } from './NierSpot';

/** 連絡先：街でいちばん高い塔のとなりに、濃い色の通信の窓。ボタンに触れると、方形の波が大きくなる */
export const NierContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], loud = useRef({ on: false, now: 0.3 });
  const wave = ({ ctx, w, h, t: time, dt }: Pen) => {
    const { on, now } = loud.current, s = Math.max(4, Math.round(h / 13)), many = Math.floor(w / (s * 1.5));
    loud.current.now = now + ((on ? 1 : 0.3) - now) * Math.min(1, dt * 7);
    for (let i = 0; i < many; i++) {
      const x = i / many, tall = Math.round((0.12 + now * (0.5 + 0.5 * Math.sin(x * 19 - time * 4.2)) * (0.45 + 0.55 * Math.sin(x * 7.3 + time * 1.7) ** 2) * Math.sin(Math.PI * x) ** 0.6) * 6);
      for (let j = -tall; j <= tall; j++) { ctx.fillStyle = Math.abs(j) === tall && tall > 1 ? '#8d8674' : '#d8d3be'; ctx.fillRect(Math.round(i * s * 1.5), Math.round(h / 2 + (j - 0.5) * s * 1.02), s - 1, s - 1); }
    }
  };
  return (
    <section id="contact" className="ni-contact">
      <i className="ni-tower" data-stand="tower" data-tall="28" aria-hidden="true" />
      <div className="ni-comm" data-clear>
        <WorldCanvas draw={wave} className="ni-wave" />
        <h2 className="ni-heading">{t.title}</h2>
        <p className="ni-lead">{t.lead}</p>
        {hasContact && <a className="ni-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        {hasContact && <div onPointerEnter={() => { loud.current.on = true; }} onPointerLeave={() => { loud.current.on = false; }} onFocus={() => { loud.current.on = true; }} onBlur={() => { loud.current.on = false; }}><ContactActions locale={locale} /></div>}
      </div>
      <i className="ni-mate" data-stand="eater" data-tall="1" aria-hidden="true" />
      <NierSpot id="fish" tall={1} label={NIER_WORDS[locale].fish} onPress={() => cue('eat')} />
    </section>
  );
};
