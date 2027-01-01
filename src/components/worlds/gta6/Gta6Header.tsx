import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { WORLD_COPY } from '../../../content/worlds';
import { link } from '../../../lib/gta6/link';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：拼貼のいちばん上の、細い段。章ごとに色の違う、斜めの札 */
export const Gta6Header: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', fly = (n: number, go: () => void) => () => { link.goal = main ? n : null; go(); };
  return (
    <header className="vi-header">
      <button type="button" className="vi-home" onClick={fly(0, scroll.handleLogoClick)} aria-label={GTA6_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="vi-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }, i) => <button key={id} type="button" data-tone={i} aria-current={main && id === activeSection ? 'true' : undefined} onClick={fly(i + 1, () => scroll.scrollToSection(id))}><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
