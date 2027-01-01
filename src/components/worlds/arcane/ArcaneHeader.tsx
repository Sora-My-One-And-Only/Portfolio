import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { ARCANE_WORDS } from '../../../content/world-words/arcane';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：章の名前。いまの章の下に、その章の墨で線を引く。表紙では、紙の余白に書いた目次（ArcaneCover）があるので、隠しておく。スマホでは、章の名前だけ、指の届く下の端へ移す */
export const ArcaneHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, here = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="ac-header" data-shown={scroll.isHeaderVisible || undefined}>
      <button type="button" className="ac-home" onClick={scroll.handleLogoClick} aria-label={ARCANE_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => (
          <button key={id} type="button" data-chapter={id} aria-current={id === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
