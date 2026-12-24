import { useEffect, useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { getSummaryRows } from '../../../content/personal-rows';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { StrandFigure } from './StrandFigure';
import { StrandHead } from './StrandHead';

/** 触らずにいると、次の形へ替わるまでの長さ */
const NEXT_MS = 6000;

/** プロフィール：左に事実を並べ、右の谷に、4 つの入口を立体映像で順に映す。題名を指すと、その形に替わる */
export const StrandAbout: FC<{ locale: Locale; onOpenProfile: (topic: ProfileTopic) => void; onScan: () => void }> = ({ locale, onOpenProfile, onScan }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const [topic, setTopic] = useState<ProfileTopic>('intro');
  const [chosen, setChosen] = useState(false);
  const pick = (next: ProfileTopic) => {
    setChosen(true);
    if (next === topic) return;
    setTopic(next);
    onScan();
  };

  // 自分で選んだ人には、勝手に替えない
  useEffect(() => {
    if (chosen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setTopic(now => PROFILE_TOPICS[(PROFILE_TOPICS.indexOf(now) + 1) % PROFILE_TOPICS.length]), NEXT_MS);
    return () => window.clearInterval(timer);
  }, [chosen]);

  return (
    <section id="about" className="st-section st-about">
      <div className="st-about-facts">
        <StrandHead num="01" title={c.aboutTitle} lead={c.aboutLead} />
        <dl className="st-facts">
          {getSummaryRows(locale).map(row => (
            <div key={row.key}>
              <dt>{row.label}</dt>
              <dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="st-cast">
        <StrandFigure topic={topic} />
        <ul>
          {PROFILE_TOPICS.map(id => (
            <li key={id} data-on={id === topic || undefined}>
              <button type="button" onPointerEnter={event => { if (event.pointerType === 'mouse') pick(id); }} onFocus={() => pick(id)} onClick={() => onOpenProfile(id)}>
                <strong>{t.cards[id].title}<ArrowRight strokeWidth={1.4} /></strong>
                <span>{t.cards[id].lead}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
