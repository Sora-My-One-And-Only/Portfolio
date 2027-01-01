import { useActiveSection } from '../../../hooks/useActiveSection';
import type { CSSProperties, FC } from 'react';
import { ARC_WORDS } from '../../../content/world-words/arc';
import { WORLD_COPY } from '../../../content/worlds';
import { LANES } from '../../../lib/arc/deck';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：4 つの行き先に、4 本の線の色を 1 つずつ。いまいる所は、傾いた色の札が、文字のうしろまで広がる */
export const ArcHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="ar-header">
      <button type="button" className="ar-home" onClick={scroll.handleLogoClick} aria-label={ARC_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="ar-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }, i) => <button key={id} type="button" style={{ '--lane': LANES[i] } as CSSProperties} aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" /><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
