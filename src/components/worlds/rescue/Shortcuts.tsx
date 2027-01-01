import { useActiveSection } from '../../../hooks/useActiveSection';
import type { CSSProperties, FC } from 'react';
import bag from '../../../assets/scenes/rescue/bag.webp';
import file from '../../../assets/scenes/rescue/file.webp';
import lantern from '../../../assets/scenes/rescue/lantern.webp';
import letter from '../../../assets/scenes/rescue/letter.webp';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 章ごとの、枠の中の物 */
const HELD = { about: file, works: bag, analysis: lantern, contact: letter };

/** 章の一覧：右下の、十字に並んだ持ち替えの枠。まわりの弧は体力の計器で、読み進めるほど満ちる。表紙には、はじめの画面の品書きがあるので出さない */
export const Shortcuts: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav;
  const chapters = chaptersOf(locale);
  const here = nav.page.kind === 'main' ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  return (
    <header className="rs-hud" data-title={nav.page.kind === 'main' && here < 0 ? '' : undefined} style={{ '--walked': (here + 1) / chapters.length } as CSSProperties}>
      <nav aria-label={WORLD_COPY[locale].pages}>
        <button type="button" className="rs-home" onClick={scroll.handleLogoClick} aria-label="Sora"><StudioMark frameless className="h-8 w-8" /></button>
        {chapters.map(({ id, label }, i) => (
          <button key={id} type="button" data-slot={i} aria-current={i === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}>
            <img src={HELD[id]} alt="" /><span>{label}</span>
          </button>
        ))}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
