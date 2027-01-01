import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { FOREST_WORDS } from '../../../content/world-words/forest';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** ヘッダー：丸いポケット。章ごとに、島の物の絵が入っていて、指すと、ぽんと跳ねて、名前が出る */
export const ForestHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="fr-header">
      <button type="button" className="fr-home" onClick={scroll.handleLogoClick} aria-label={FOREST_WORDS[locale].home}><StudioMark frameless className="h-7 w-7" /></button>
      <nav className="fr-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" data-to={id} aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
