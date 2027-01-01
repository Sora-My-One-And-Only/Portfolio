import { useActiveSection } from '../../../hooks/useActiveSection';
import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { SIEGE_WORDS } from '../../../content/world-words/siege';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：家の間取り図。章が、そのまま部屋になっている。通り抜けた壁は、真ん中が抜け、だいだい色の点が、いまいる部屋へ動く */
export const SiegeHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', now = main ? activeSection : '', rooms = chaptersOf(locale), [out, setOut] = useState(false), at = main && out ? rooms.length : rooms.findIndex(({ id }) => id === now);
  // お礼は、家の外。いちばん下まで来たら、最後の壁も抜ける
  useEffect(() => { const look = () => setOut(scrollY > innerHeight && scrollY + innerHeight * 1.5 > document.documentElement.scrollHeight); addEventListener('scroll', look, { passive: true }); return () => removeEventListener('scroll', look); }, []);
  return (
    <header className="sg-header">
      <button type="button" className="sg-home" onClick={scroll.handleLogoClick} aria-label={SIEGE_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="sg-plan" aria-label={WORLD_COPY[locale].pages} data-away={!main || undefined} style={{ '--at': at } as CSSProperties}>
        {rooms.map(({ id, label }, i) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} data-open={i <= at || undefined} onClick={() => scroll.scrollToSection(id)}>{label}</button>)}
        <i className="sg-last" data-open={at >= rooms.length || undefined} aria-hidden="true" /><u aria-hidden="true" />
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
