import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { FALLOUT_WORDS } from '../../../content/world-words/fallout';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：海報の、刷っていない白い縁。章の名前は、斜めに切った札で、いまの章だけ、赤く刷ってある */
export const FalloutHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="fo-header">
      <button type="button" className="fo-home" onClick={scroll.handleLogoClick} aria-label={FALLOUT_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="fo-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
