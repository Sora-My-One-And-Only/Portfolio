import { useEffect, useRef, useState, type FC } from 'react';
import { useInView } from 'motion/react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';

/** 1 文字を出す間隔（ミリ秒） */
const LETTER_MS = 38;

/** 連絡先：会話の場面。画面の下に字幕が 1 文字ずつ出て、右に選択肢が並ぶ */
export const RebirthContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true, amount: 1 });
  const [said, setSaid] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setSaid(t.lead.length);
    setSaid(0);
    const timer = window.setInterval(() => setSaid(n => {
      if (n >= t.lead.length) window.clearInterval(timer);
      return Math.min(n + 1, t.lead.length);
    }), LETTER_MS);
    return () => window.clearInterval(timer);
  }, [seen, t.lead]);
  return (
    <section id="contact" className="rb-contact">
      <h2 className="rb-window">{t.title}</h2>
      <div className="rb-window rb-talk">
        <p className="rb-name">Sora</p>
        <p ref={ref} className="rb-line">
          <span className="sr-only">{t.lead}</span>
          <span aria-hidden="true">{t.lead.slice(0, said)}<span className="rb-unsaid">{t.lead.slice(said)}</span></span>
        </p>
        {hasContact && <a href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        {hasContact && <ContactActions locale={locale} />}
      </div>
    </section>
  );
};
