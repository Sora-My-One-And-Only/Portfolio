import { useActiveSection } from '../../../hooks/useActiveSection';
import type { CSSProperties, FC } from 'react';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 章の一覧：星球のまわりを回る、4 つの小さな衛星。いまの章の衛星だけが、青い羽を開いて、目をともす。狭い画面では、下の受け皿に並べる */
export const AstroHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="as-header">
      <button type="button" className="as-home" onClick={scroll.handleLogoClick} aria-label={ASTRO_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="as-orbit" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }, i) => (
          <button key={id} type="button" style={{ '--n': i - 1.5 } as CSSProperties} aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>
            <i aria-hidden="true"><b /></i><span>{label}</span>
          </button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
