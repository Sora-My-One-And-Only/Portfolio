import { useActiveSection } from '../../../hooks/useActiveSection';
import type { FC } from 'react';
import { CircleDot, Cuboid, IdCard, SquareTerminal, type LucideIcon } from 'lucide-react';
import { WORLD_COPY } from '../../../content/worlds';
import type { Section } from '../../../lib/navigation';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 部屋ごとの印：身分証・立方体・端末・床のボタン */
const ICONS: Record<Section, LucideIcon> = { about: IdCard, works: Cuboid, analysis: SquareTerminal, contact: CircleDot };
const TICKS = 24;

/** 章の一覧：試験室の入口の札を、横に寝かせたもの。いまの部屋の番号・進み具合の目盛り・部屋の印が並ぶ */
export const PortalNav: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav;
  const chapters = chaptersOf(locale);
  const here = nav.page.kind === 'main' ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  return (
    <header className="pt-hud">
      <nav aria-label={WORLD_COPY[locale].pages}>
        <button type="button" className="pt-home" onClick={scroll.handleLogoClick} aria-label="Sora"><StudioMark frameless className="h-8 w-8" /></button>
        <p aria-hidden="true"><strong>{String(here + 1).padStart(2, '0')}</strong><span>/{String(chapters.length).padStart(2, '0')}</span></p>
        <div className="pt-ticks" aria-hidden="true">{Array.from({ length: TICKS }, (_, i) => <i key={i} data-on={i < TICKS * (here + 1) / chapters.length || undefined} />)}</div>
        {chapters.map(({ id, label }, i) => {
          const Icon = ICONS[id];
          return (
            <button key={id} type="button" className="pt-room" aria-current={i === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>
              <Icon strokeWidth={1.8} /><span>{label}</span>
            </button>
          );
        })}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
