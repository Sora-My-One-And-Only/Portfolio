import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { DMC_WORDS } from '../../../content/world-words/dmc';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 章の等級。進むほど上がる（表紙が D、お礼が SSS） */
const RANKS = ['C', 'B', 'A', 'S'];
/** 上の帯：斜めに切った黒い鋼。章の名前の脇に、その章の等級が付く */
export const DmcHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '';
  return (
    <header className="dm-header">
      <button type="button" className="dm-home" onClick={scroll.handleLogoClick} aria-label={DMC_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="dm-nav" aria-label={WORLD_COPY[locale].pages}>{chaptersOf(locale).map(({ id, label }, i) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true">{RANKS[i]}</i><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
