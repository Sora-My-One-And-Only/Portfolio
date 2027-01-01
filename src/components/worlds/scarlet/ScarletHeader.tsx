import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { SCARLET_WORDS } from '../../../content/world-words/scarlet';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：いまいる所は、斜めに切れた黒い札になる。下の縁を、読み進めた分だけ、赤い線が伸びて、先に差し込みが付いている */
export const ScarletHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="sc-header">
      <button type="button" className="sc-home" onClick={scroll.handleLogoClick} aria-label={SCARLET_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="sc-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
      <i className="sc-cord" aria-hidden="true"><b /></i>
    </header>
  );
};
