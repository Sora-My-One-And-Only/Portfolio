import { useActiveSection } from '../../../hooks/useActiveSection';
import { useLayoutEffect, useRef, type FC } from 'react';
import { RDR2_WORDS } from '../../../content/world-words/rdr2';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 上の端：黒い地平線。小さな日が、読んでいる章の下まで、線の上を動いていく */
export const Rdr2Header: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', way = useRef<HTMLElement>(null), now = main ? activeSection : '';
  useLayoutEffect(() => {
    const place = () => { const one = way.current?.querySelector<HTMLElement>('[aria-current]'), bar = way.current; if (!bar) return; bar.toggleAttribute('data-set', !one); if (one) bar.style.setProperty('--sun', `${one.offsetLeft + one.offsetWidth / 2}px`); };
    place(); addEventListener('resize', place); void document.fonts?.ready.then(place); return () => removeEventListener('resize', place);
  }, [now, locale]);
  return (
    <header className="rd-header">
      <button type="button" className="rd-home" onClick={scroll.handleLogoClick} aria-label={RDR2_WORDS[locale].home}><StudioMark frameless className="h-8 w-8" /></button>
      <nav className="rd-way" aria-label={WORLD_COPY[locale].pages} ref={way}>
        {chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
