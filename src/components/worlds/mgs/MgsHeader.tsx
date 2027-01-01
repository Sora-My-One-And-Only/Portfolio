import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { MGS_WORDS } from '../../../content/world-words/mgs';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：字幕と同じ、細い字だけ。いまの章には、赤い線が 1 本、重なっている */
export const MgsHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="mg-header">
      <button type="button" className="mg-home" onClick={scroll.handleLogoClick} aria-label={MGS_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="mg-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
