import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { PT_WORDS } from '../../../content/world-words/pt';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** ヘッダー：天井ぎわに浮いた、細い字。いまの章の下に、灯りがひとつ点く */
export const PtHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="hw-header">
      <button type="button" className="hw-home" onClick={scroll.handleLogoClick} aria-label={PT_WORDS[locale].home}><StudioMark frameless className="h-7 w-7" /></button>
      <nav className="hw-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
