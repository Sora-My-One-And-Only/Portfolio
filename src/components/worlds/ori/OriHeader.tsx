import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { ORI_WORDS } from '../../../content/world-words/ori';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：枝の影だけを敷いて、枠は付けない。いまいる章の下に、小さな光が灯る */
export const OriHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="or-header">
      <button type="button" className="or-home" onClick={scroll.handleLogoClick} aria-label={ORI_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="or-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>{label}</button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
