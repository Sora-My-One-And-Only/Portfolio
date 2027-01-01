import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { MISIDE_WORDS } from '../../../content/world-words/miside';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上に並ぶ、飴のような札。携帯のゲームの、部屋を選ぶ所と同じ形。いまの章だけ、色が付いて膨らんでいる */
export const MisideHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="mi-header">
      <button type="button" className="mi-home" onClick={scroll.handleLogoClick} aria-label={MISIDE_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="mi-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
