import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { ZELDA_WORDS } from '../../../content/world-words/zelda';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：左に、がんばりの輪に囲まれたうさぎ（輪は、読んだ分だけ減っていく）。右に、1 本の地平線に並んだ、行き先 */
export const ZeldaHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="ze-header">
      <button type="button" className="ze-home" onClick={scroll.handleLogoClick} aria-label={ZELDA_WORDS[locale].home}><i aria-hidden="true" /><StudioMark frameless className="h-7 w-7" /></button>
      <nav className="ze-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => (
          <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span></button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
