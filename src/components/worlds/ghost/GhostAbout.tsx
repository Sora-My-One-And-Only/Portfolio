import { useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { SKETCHES } from '../../../lib/ghost/sketches';
import { soundFX } from '../../../lib/sound';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { GhostInk } from './GhostInk';
import { GhostTitle } from './GhostTitle';

/**
 * プロフィール：読み進めるにつれて、上からほどけていく掛け軸（自己紹介と素性）と、となりに立ててある 4 本の巻物（くわしい話の入口）。
 * 巻物は、いつも 1 本だけ開いている。日本語と中国語は縦書き、英語は横書き
 */
export const GhostAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const [open, setOpen] = useState(0);
  const unroll = (i: number) => { if (i !== open) { setOpen(i); soundFX.playTurn(); } };
  return (
    <section id="about" className="gh-about">
      <div className="gh-kake">
        <i className="gh-cord" aria-hidden="true" />
        <div className="gh-kake-cloth">
          <i className="gh-futai" aria-hidden="true" /><i className="gh-futai" aria-hidden="true" />
          <div className="gh-kake-paper">
            <GhostTitle text={c.aboutTitle} locale={locale} vertical={locale !== 'en'} />
            <p className="gh-letter">{c.aboutLead}</p>
            <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
          </div>
        </div>
        <i className="gh-jiku" aria-hidden="true" />
      </div>
      <div className="gh-makimono">
        {PROFILE_TOPICS.map((topic, i) => (
          <div key={topic} className="gh-maki" data-open={i === open || undefined} onPointerEnter={event => { if (event.pointerType === 'mouse') unroll(i); }}>
            <button type="button" className="gh-maki-roll" aria-expanded={i === open} onClick={() => (i === open ? onOpenProfile(topic) : unroll(i))} onFocus={() => unroll(i)}>
              <span>{t.cards[topic].title}</span>
            </button>
            <div className="gh-maki-sheet" inert={i !== open} onClick={() => onOpenProfile(topic)}>
              <div>
                <h3>{t.cards[topic].title}</h3>
                <p>{t.cards[topic].lead}</p>
                <div className="gh-maki-words"><CardPreview topic={topic} locale={locale} /></div>
                <div className="gh-maki-sketch"><GhostInk ms={1100} delay={260} draw={SKETCHES[topic]} /></div>
                <button type="button" className="gh-go">{t.openCard}<ArrowRight /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
