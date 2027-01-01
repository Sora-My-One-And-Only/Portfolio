import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { SPLAT_WORDS } from '../../../content/world-words/splat';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上に貼った、白い 1 本のテープ。いまの章の名前だけ、黒い墨の上に載っている */
export const SplatHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="sp-header">
      <button type="button" className="sp-home" onClick={scroll.handleLogoClick} aria-label={SPLAT_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="sp-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
