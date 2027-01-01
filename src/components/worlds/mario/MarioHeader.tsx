import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { MARIO_WORDS } from '../../../content/world-words/mario';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 手引きの耳：白い紙の札に、章の名前。いまの章の札は、青く刷られて、帽子をかぶる */
export const MarioHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="mo-header">
      <button type="button" className="mo-home" onClick={scroll.handleLogoClick} aria-label={MARIO_WORDS[locale].home}><StudioMark frameless className="h-7 w-7" /></button>
      <nav className="mo-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
