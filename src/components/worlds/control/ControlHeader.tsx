import { useActiveSection } from '../../../hooks/useActiveSection';
import { useEffect, useState, type FC } from 'react';
import { CONTROL_WORDS } from '../../../content/world-words/control';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** お礼の章（白い所）に着いているか。ヘッダーの字を、白から黒へ替える */
function useVoid(on: boolean) {
  const [here, setHere] = useState(false);
  useEffect(() => { if (!on) { setHere(false); return; } const look = () => { const one = document.getElementById('ending')?.getBoundingClientRect(); setHere(!!one && one.top < innerHeight * 0.48); }; look(); addEventListener('scroll', look, { passive: true }); return () => removeEventListener('scroll', look); }, [on]);
  return here;
}
/** 上の案内板：ロビーの階数の表示と同じで、上の階には上向き、下の階には下向きの矢印が付き、いまの階だけ赤い四角になる */
export const ControlHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', now = main ? activeSection : '', pages = chaptersOf(locale), at = pages.findIndex(one => one.id === now), bright = useVoid(main);
  return (
    <header className="ct-header" data-void={bright || undefined}>
      <button type="button" className="ct-home" onClick={scroll.handleLogoClick} aria-label={CONTROL_WORDS[locale].home}><StudioMark frameless className="h-9 w-9" /></button>
      <nav className="ct-nav" aria-label={WORLD_COPY[locale].pages}>{pages.map(({ id, label }, i) => <button key={id} type="button" aria-current={id === now && !bright ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i aria-hidden="true" data-way={id === now && !bright ? 'here' : bright || i < at ? 'up' : 'down'} /><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
