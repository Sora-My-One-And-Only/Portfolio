import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { NIER_WORDS } from '../../../content/world-words/nier';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';
import { Pixels } from './Pixels';

/** 章の一覧：画面の上の端に並んだ、紙色の札。いまの章だけが、濃く塗られて、少し下へせり出す */
export const NierHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="ni-header" data-clear>
      <button type="button" className="ni-home" onClick={scroll.handleLogoClick} aria-label={NIER_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="ni-tabs" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }) => (
          <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>
            <Pixels name={id as 'about'} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
