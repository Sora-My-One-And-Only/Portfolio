import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { DIVE_WORDS } from '../../../content/world-words/dive';
import { WORLD_COPY } from '../../../content/worlds';
import { CODES } from '../../../lib/dive/deck';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';
import { Code } from './DiveBits';

/** 上の端：角を落とした黒い帯。どの色の海報の上でも読めるように、地は、いつも黒 */
export const DiveHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="dv-header">
      <button type="button" className="dv-home" onClick={scroll.handleLogoClick} aria-label={DIVE_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="dv-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><Code of={CODES[id]} /><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
