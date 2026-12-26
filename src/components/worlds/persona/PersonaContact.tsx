import { useRef, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { PERSONA_WORDS } from '../../../content/world-words/persona';
import { soundFX } from '../../../lib/sound';
import { ContactActions } from '../ContactActions';
import { CutText } from './CutText';
import { PersonaRabbit } from './PersonaRabbit';
import { useArrived } from './useArrived';

/** 仮面が外れるまでに、押す回数 */
const TUGS = 3;

/** 連絡先：仮面をつけた相手との、短いやりとり。吹き出しは、太い折れ線でつながっている。右の返事が、そのまま「メールを送る」「コピー」になる */
export const PersonaContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale], words = PERSONA_WORDS[locale];
  const ref = useRef<HTMLElement>(null), here = useArrived(ref, 0.3), [tugs, setTugs] = useState(0), bare = tugs >= TUGS;
  const tug = () => {
    if (bare) { setTugs(0); return; }
    setTugs(tugs + 1);
    soundFX.playBlip(240 + tugs * 90);
  };
  return (
    <section id="contact" ref={ref} className="ps-sheet ps-contact" data-here={here || undefined}>
      <i className="ps-tear" aria-hidden="true" />
      {here ? <CutText as="h2" text={t.title} locale={locale} seed={7} /> : <h2 className="ps-cut"><span className="sr-only">{t.title}</span></h2>}
      <div className="ps-chat">
        <i className="ps-chat-line" aria-hidden="true" />
        <div className="ps-chat-row">
          <button type="button" className="ps-chat-face" data-tugs={bare ? undefined : tugs} onClick={tug} aria-label={words.chat.face}><PersonaRabbit key={tugs} bare={bare} /></button>
          <p className="ps-bubble">{bare ? words.chat.bare : t.lead}</p>
        </div>
        {hasContact && (
          <div className="ps-chat-row" data-second>
            <span className="ps-chat-face" aria-hidden="true"><PersonaRabbit bare={bare} /></span>
            <p className="ps-bubble"><i className="ps-typing" aria-hidden="true"><i /><i /><i /></i><a href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a></p>
          </div>
        )}
        {hasContact && <div className="ps-chat-reply"><ContactActions locale={locale} /></div>}
      </div>
    </section>
  );
};
