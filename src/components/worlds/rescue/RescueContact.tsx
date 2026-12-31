import { useEffect, useRef, useState, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { Typewriter } from './Typewriter';
import { watchView } from '../../../lib/in-view';

/** 1 文字を打つ間（ミリ秒） */
const KEY_MS = 34;

/** 打たれていく文字。読み上げには、はじめから全文を渡す */
const Typed: FC<{ text: string; from: number }> = ({ text, from }) => (
  <><span className="sr-only">{text}</span><span aria-hidden="true">{[...text].map((char, i) => <i key={i} style={{ '--t': `${(from + i) * KEY_MS}ms` } as CSSProperties}>{char}</i>)}</span></>
);

/** 連絡先：記録を残すタイプライター。章に着くと、紙に、連絡先が 1 文字ずつ打たれる */
export const RescueContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const paper = useRef<HTMLDivElement>(null);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const seen = watchView(entry => { if (entry.isIntersecting) setTyping(true); }, { threshold: 0.9 });
    seen.observe(paper.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <section id="contact" className="rs-screen">
      <div className="rs-stage rs-desk">
        <div ref={paper} className="rs-page" data-sheet="page" data-typing={typing || undefined}>
          <h2><Typed text={t.title} from={6} /></h2>
          <p><Typed text={t.lead} from={12 + t.title.length} /></p>
          {hasContact && <a href={`mailto:${PERSONAL.email}`}><Typed text={PERSONAL.email} from={20 + t.title.length + t.lead.length} /></a>}
        </div>
        {hasContact && <ContactActions locale={locale} />}
        <Typewriter arrived={typing} />
      </div>
    </section>
  );
};
