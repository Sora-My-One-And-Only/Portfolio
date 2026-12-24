import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WORLD_COPY } from '../../../content/worlds';
import type { Section } from '../../../lib/navigation';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import { WorldTools } from '../WorldTools';

/** 上端のメニュー。いまいる章の札だけが、黄色く塗られて前へ出る。狭い画面では、章の札を下の端へ移す */
export const CyberMenu: FC<{
  locale: Locale;
  current: string;
  onTop: () => void;
  onNavigate: (id: Section) => void;
  onLocaleChange: (locale: Locale) => void;
  onLeave: () => void;
}> = ({ locale, current, onTop, onNavigate, onLocaleChange, onLeave }) => (
  <header className="cy-menu">
    <button type="button" className="cy-menu-home" onClick={onTop} aria-label="Sora">
      <StudioMark frameless className="h-8 w-8" /><span>SORA</span>
    </button>
    <nav aria-label={WORLD_COPY[locale].pages}>
      {chaptersOf(locale).map(({ id, label }) => (
        <button key={id} type="button" onClick={() => onNavigate(id)} aria-current={id === current ? 'true' : undefined}>
          <span>{label}</span>
        </button>
      ))}
    </nav>
    <WorldTools locale={locale} onLocaleChange={onLocaleChange} onLeave={onLeave} />
  </header>
);
