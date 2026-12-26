import { useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ANALYSIS_COPY } from '../../../content/game-analysis';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { CONTACT_COPY } from '../../../content/section-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { SectionScroll } from '../../../hooks/useSectionScroll';
import { chaptersOf } from '../chapters';
import { WorldMark } from '../WorldMark';
import { CutText } from './CutText';
import { PersonaWords } from './PersonaWords';

/** 表紙：左に、星形の穴の前に立つ標志と、脅迫状の字で貼った肩書き。右に、斜めに積んだ大きなメニュー */
export const PersonaCover: FC<{ locale: Locale; scroll: SectionScroll }> = ({ locale, scroll }) => {
  const [at, setAt] = useState(1), [dizzy, setDizzy] = useState(0);
  const chapters = chaptersOf(locale), words = chapters.map(({ id, label }) => ({ id, label, open: () => scroll.scrollToSection(id) }));
  const leads = { about: PROFILE_TOPICS.map(id => PROFILE_COPY[locale].cards[id].title).join(locale === 'en' ? ', ' : '、'), works: EDITORIAL_COPY[locale].worksLead, analysis: ANALYSIS_COPY[locale].lead, contact: CONTACT_COPY[locale].lead };
  return (
    <section id="top" className="ps-stage ps-cover">
      <div className="ps-rail"><div className="ps-hold">
        <h1 className="sr-only">Sora Studio</h1>
        <WorldMark world="persona" className="ps-cover-mark" />
        <CutText as="p" className="ps-job" text={EDITORIAL_COPY[locale].titleMain} locale={locale} ransom seed={4} />
        <PersonaWords key={dizzy} className={`ps-cover-words${dizzy ? ' ps-dizzy' : ''}`} words={words} at={at} onAt={setAt} locale={locale} onShake={() => setDizzy(n => n + 1)}
          note={i => <p key={i} className="ps-cover-note"><CutText text={chapters[i].num} locale="en" seed={i} /><span>{leads[chapters[i].id]}</span></p>} />
      </div></div>
    </section>
  );
};
