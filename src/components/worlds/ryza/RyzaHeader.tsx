import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { RYZA_WORDS } from '../../../content/world-words/ryza';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：章の名前が、調合の材料のように、1 本の金の線でつながっている。読み終えた所まで、玉に色が入る */
export const RyzaHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', chapters = chaptersOf(locale), here = main ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  return (
    <header className="rz-header">
      <button type="button" className="rz-home" onClick={scroll.handleLogoClick} aria-label={RYZA_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="rz-way" aria-label={WORLD_COPY[locale].pages}>
        {chapters.map(({ id, label }, i) => <button key={id} type="button" data-done={i <= here || undefined} aria-current={i === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
