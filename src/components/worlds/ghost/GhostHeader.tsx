import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/**
 * 章の一覧：画面の右端に立ててある、巻いたままの巻物。いまの章にだけ、朱の印が押してある。
 * 狭い画面では、横に寝かせて、下の端に置く。
 */
export const GhostHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="gh-header">
      <div className="gh-roll">
        <i className="gh-rod" aria-hidden="true" />
        <button type="button" className="gh-home" onClick={scroll.handleLogoClick} aria-label="Sora"><StudioMark frameless className="h-8 w-8" /></button>
        <nav aria-label={WORLD_COPY[locale].pages}>
          {chaptersOf(locale).map(({ id, label }) => (
            <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>
          ))}
        </nav>
        <i className="gh-rod" aria-hidden="true" />
      </div>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
