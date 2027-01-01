import { useActiveSection } from '../../../hooks/useActiveSection';
import { useLayoutEffect, useRef, type FC } from 'react';
import { KIRBY_WORDS } from '../../../content/world-words/kirby';
import { WORLD_COPY } from '../../../content/worlds';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 商店街の、つり看板。いまの章の下には、のびるもちが 1 つ。先の端が先に着いて、あとの端が、引っぱられてくる */
export const KirbyHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, now = nav.page.kind === 'main' ? activeSection : '', row = useRef<HTMLElement>(null), blob = useRef<HTMLElement>(null), was = useRef(0);
  useLayoutEffect(() => {
    const [line, one] = [row.current, blob.current]; if (!line || !one) return;
    const fit = () => { const on = line.querySelector<HTMLElement>('[aria-current]'); one.toggleAttribute('data-none', !on); if (!on) return; const left = on.offsetLeft; one.dataset.way = left >= was.current ? '1' : '-1'; was.current = left; one.style.left = `${left}px`; one.style.right = `${line.clientWidth - left - on.offsetWidth}px`; };
    fit(); const watch = new ResizeObserver(fit); watch.observe(line); return () => watch.disconnect();
  }, [now, locale]);
  return (
    <header className="kb-header">
      <button type="button" className="kb-home" onClick={scroll.handleLogoClick} aria-label={KIRBY_WORDS[locale].home}><StudioMark frameless className="h-7 w-7" /></button>
      <nav ref={row} className="kb-nav" aria-label={WORLD_COPY[locale].pages}><i ref={blob} className="kb-blob" data-none aria-hidden="true" />{chaptersOf(locale).map(({ id, label }) => <button key={id} type="button" aria-current={id === now ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}</nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
