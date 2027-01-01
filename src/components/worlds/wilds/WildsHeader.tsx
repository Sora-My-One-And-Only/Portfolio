import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { WILDS_WORDS } from '../../../content/world-words/wilds';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の帯：章の名前の下に、武器の斬れ味ゲージ。読み進むほど研がれて、最後は白くなる */
export const WildsHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', now = main ? activeSection : '';
  return (
    <header className="mw-header">
      <button type="button" className="mw-home" onClick={scroll.handleLogoClick} aria-label={WILDS_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="mw-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>{label}</button>)}
        <i className="mw-edge" aria-hidden="true" data-whole={!main || undefined}><u /></i>
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
