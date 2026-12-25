import type { FC, MouseEvent, PointerEvent } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { STRAND_WORDS } from '../../../content/world-words/strand';
import { wade } from '../../../lib/scene/strand-hands';
import { Egg } from '../Egg';
import { useCopyEmail } from '../useCopyEmail';

/** 海の上で動いた分を、景色へ知らせる（沖から来るものが、これを聞いている。lib/scene/strand-hands.ts） */
const stir = ({ clientX, clientY }: MouseEvent, splash?: number) => wade(clientX / innerWidth * 2 - 1, 1 - clientY / innerHeight * 2, splash);
const moved = (event: PointerEvent) => { if (event.pointerType === 'mouse') stir(event); };

/** 連絡先：陸の終わり。水平線の上に題名、黒い海の上に宛先を置く */
export const StrandContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { copied, copy } = useCopyEmail();
  return (
    <section id="contact" className="st-shore" onPointerMove={moved} onClick={event => stir(event, 0.8)}>
      <div className="st-shore-sky">
        <h2>{t.title}</h2>
        <p>{t.lead}</p>
      </div>
      <div className="st-shore-sea">
        {hasContact && (
          <>
            <a className="st-shore-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>
            <div className="world-actions">
              <a className="btn-3d-primary" href={`mailto:${PERSONAL.email}`}>{t.send}</a>
              <button type="button" className="btn-3d-secondary" onClick={copy} aria-live="polite">{copied ? t.copied : t.copy}</button>
            </div>
          </>
        )}
      </div>
      <Egg name="sea" label={STRAND_WORDS[locale].sea} room={4} size={220} />
    </section>
  );
};
