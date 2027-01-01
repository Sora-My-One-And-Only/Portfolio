import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { DOCTOR_WORDS } from '../../../content/world-words/doctor';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：下の端が、そのまま 1 本の心電線になっている。いまいる章の所で、線が打つ */
export const DoctorHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="hb-header">
      <button type="button" className="hb-home" onClick={scroll.handleLogoClick} aria-label={DOCTOR_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="hb-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>{label}</button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
