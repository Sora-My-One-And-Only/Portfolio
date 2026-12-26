import { useRef, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { Boss } from './Boss';
import { Knot } from './KratosEggs';
import { KratosTitle } from './KratosTitle';
import { Relief } from './Relief';

/** 連絡先：湖の大蛇を呼ぶ、大きな角笛。触れると、刻んだ文字が光り、音の輪が壁に広がる */
export const KratosContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const horn = useRef<HTMLAnchorElement>(null);
  const [held, setHeld] = useState(false);
  const call = () => {
    setHeld(true);
    const relief = horn.current?.querySelector<HTMLElement>('[data-relief]');
    // 鳴り終わるまでは、鳴らし直さない
    if (relief && performance.now() - Number(relief.dataset.call ?? -9999) > 2600) relief.dataset.call = String(performance.now());
  };
  return (
    <section id="contact" className="kr-section kr-contact">
      <header data-soot="0.62">
        <KratosTitle runes="ᚱᛁᛞᚨ">{t.title}</KratosTitle>
        <p className="kr-lead">{t.lead}</p>
      </header>
      {hasContact && (
        <a ref={horn} className="kr-horn" href={`mailto:${PERSONAL.email}`} onPointerEnter={call} onPointerLeave={() => setHeld(false)} onFocus={call} onBlur={() => setHeld(false)}>
          <Relief piece="horn" lit={held} />
          <span data-soot="0.62">{PERSONAL.email}</span>
        </a>
      )}
      {hasContact && <ContactActions locale={locale} />}
      <Boss rune="rune-d" />
      <Knot locale={locale} />
    </section>
  );
};
