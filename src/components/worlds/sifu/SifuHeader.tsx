import { useActiveSection } from '../../../hooks/useActiveSection';
import { useEffect, useRef, type FC } from 'react';
import { SIFU_WORDS } from '../../../content/world-words/sifu';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：太い墨のひとはけ。左のうさぎの印は、ページを読み進めるほど、白いひげが伸びる（どこまで来たかの目印） */
export const SifuHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', now = main ? activeSection : '', beard = useRef<HTMLElement>(null);
  useEffect(() => {
    const grow = () => { const all = document.documentElement.scrollHeight - innerHeight; beard.current?.style.setProperty('--grown', main && all > 0 ? Math.min(1, scrollY / all).toFixed(3) : '0'); };
    grow(); addEventListener('scroll', grow, { passive: true }); return () => removeEventListener('scroll', grow);
  }, [main]);
  return (
    <header className="sf-header">
      <button type="button" className="sf-home" onClick={scroll.handleLogoClick} aria-label={SIFU_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /><i ref={beard} className="sf-beard" aria-hidden="true" /></button>
      <nav className="sf-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>{label}</button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
