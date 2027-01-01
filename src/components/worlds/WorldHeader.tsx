import { useActiveSection } from '../../hooks/useActiveSection';
import type { CSSProperties, FC, ReactNode } from 'react';
import { WORLD_COPY } from '../../content/worlds';
import type { Section } from '../../lib/navigation';
import { StudioMark } from '../common/StudioMark';
import { chaptersOf } from './chapters';
import type { WorldSiteProps } from './sites';
import { WorldTools } from './WorldTools';

/** 章が、いまの場所より前か・ちょうどそこか・先か */
export type ChapterState = 'passed' | 'here' | 'ahead';

/**
 * 世界のページのヘッダーの中身：先頭へ戻る標志・章の一覧・右上の道具。形も置き場所も、世界ごとの CSS が決める。
 * glyph には、章の名前に添える、その世界の印を渡す。--walked は、読み進めた章の割合（0〜1）
 */
export const WorldHeader: FC<WorldSiteProps & {
  className: string;
  onNavigate?: (id: Section) => void;
  glyph?: (index: number, state: ChapterState) => ReactNode;
  children?: ReactNode;
}> = ({ nav, scroll, onLeave, className, onNavigate, glyph, children }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav;
  const chapters = chaptersOf(locale);
  const here = nav.page.kind === 'main' ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  return (
    <header className={`wh ${className}`} style={{ '--walked': (here + 1) / chapters.length } as CSSProperties}>
      <button type="button" className="wh-home" onClick={scroll.handleLogoClick} aria-label="Sora"><StudioMark frameless className="h-8 w-8" /></button>
      <nav aria-label={WORLD_COPY[locale].pages}>
        {chapters.map(({ id, num, label }, i) => {
          const state = i === here ? 'here' : i < here ? 'passed' : 'ahead';
          return (
            <button
              key={id}
              type="button"
              data-state={state}
              aria-current={i === here ? 'true' : undefined}
              onClick={() => { onNavigate?.(id); scroll.scrollToSection(id); }}
            >
              {glyph ? <i aria-hidden="true">{glyph(i, state)}</i> : <i aria-hidden="true">{num}</i>}
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
      {children}
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
