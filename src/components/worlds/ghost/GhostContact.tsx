import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { hasContact, PERSONAL } from '../../../content/personal';
import { CONTACT_COPY } from '../../../content/section-copy';
import { ContactActions } from '../ContactActions';
import { GhostBamboo } from './GhostBamboo';
import { GhostTitle } from './GhostTitle';
import { watchView } from '../../../lib/in-view';

/** 連絡先：三つに折った手紙。画面に来ると、上と下の折りが開き、メールを書き始めると、また折りたたまれて、風に乗って飛んでいく。左の竹は、押すと斬れる */
export const GhostContact: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const letter = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false), [sent, setSent] = useState(false);
  useEffect(() => {
    const view = watchView(entry => { if (entry.isIntersecting) setOpen(true); }, { threshold: 0.45 });
    view.observe(letter.current!);
    return () => view.disconnect();
  }, []);
  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => setSent(false), 2600);
    return () => clearTimeout(timer);
  }, [sent]);
  return (
    <section id="contact" className="gh-contact">
      <GhostBamboo locale={locale} />
      <div className="gh-fumi" ref={letter} data-open={(open && !sent) || undefined} data-sent={sent || undefined} onClick={event => { if ((event.target as Element).closest('a[href^="mailto:"]')) setSent(true); }}>
        <div className="gh-fold">
          <GhostTitle text={t.title} locale={locale} />
        </div>
        <div className="gh-fold">
          <p>{t.lead}</p>
          {hasContact && <a className="gh-address" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a>}
        </div>
        <div className="gh-fold">{hasContact && <ContactActions locale={locale} />}</div>
      </div>
    </section>
  );
};
