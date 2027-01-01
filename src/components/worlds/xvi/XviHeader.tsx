import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { XVI_WORDS } from '../../../content/world-words/xvi';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';
import { roman } from './XviTitle';

/** 上の端：ローマ数字と章の名前が、1 本の細い線の上に並ぶ。読んだ所まで、火が線を渡っていく */
export const XviHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main';
  return (
    <header className="xv-header">
      <button type="button" className="xv-home" onClick={scroll.handleLogoClick} aria-label={XVI_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="xv-way" aria-label={WORLD_COPY[locale].pages}>
        {chaptersOf(locale).map(({ id, label }, i) => (
          <button key={id} type="button" aria-current={main && id === activeSection ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><b aria-hidden="true">{roman(i + 1)}</b><span>{label}</span><i className="xv-fuse" aria-hidden="true" /></button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
