import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { HIFI_WORDS } from '../../../content/world-words/hifi';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 題字の帯：斜めに切った、白い紙の札。いまの章の名前だけ、墨の上に載る */
export const HifiHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="hf-header">
      <button type="button" className="hf-home" onClick={scroll.handleLogoClick} aria-label={HIFI_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="hf-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
