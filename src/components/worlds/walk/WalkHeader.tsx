import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { WALK_WORDS } from '../../../content/world-words/walk';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：横に渡した 1 枚の板。通ってきた所には、足あとの丸が残る */
export const WalkHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', chapters = chaptersOf(locale), here = main ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  return (
    <header className="wk-header">
      <button type="button" className="wk-home" onClick={scroll.handleLogoClick} aria-label={WALK_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="wk-way" aria-label={WORLD_COPY[locale].pages}>
        {chapters.map(({ id, label }, i) => <button key={id} type="button" data-done={i <= here || undefined} aria-current={i === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
