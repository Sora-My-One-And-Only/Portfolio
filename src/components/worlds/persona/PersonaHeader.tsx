import { useActiveSection } from '../../../hooks/useActiveSection';
import { useLayoutEffect, useRef, type FC } from 'react';
import { WORLD_COPY } from '../../../content/worlds';
import { bridge, leap, shard, type Box } from '../../../lib/persona/burst';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';
import { PersonaDate } from './PersonaDate';

/** 上の端：左に日付、右に、章の名前を並べた黒い帯。いまの章には、赤いかけらが乗る。表紙では、大きなメニューがあるので、名前は出さない */
export const PersonaHeader: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav, main = nav.page.kind === 'main', chapters = chaptersOf(locale);
  const at = main ? chapters.findIndex(one => one.id === activeSection) : -1;
  const strip = useRef<HTMLElement>(null), red = useRef<HTMLElement>(null), was = useRef<Box | null>(null);
  useLayoutEffect(() => {
    const put = (jump: boolean) => {
      const one = strip.current?.querySelectorAll<HTMLElement>('button')[at];
      if (!one || !red.current) return;
      const to = { x: one.offsetLeft, y: one.offsetTop, w: one.offsetWidth, h: one.offsetHeight, tilt: 0 };
      leap([{ el: red.current, wide: 0 }], jump && was.current ? bridge(was.current, to) : null, (seed, fat, thin) => shard(to, seed, fat, thin), at * 3 + 2);
      was.current = to;
    };
    put(true);
    const watch = new ResizeObserver(() => put(false));
    watch.observe(strip.current!);
    return () => watch.disconnect();
  }, [at, locale]);
  return (
    <header className="ps-header" data-cover={(main && at < 0) || undefined}>
      <PersonaDate locale={locale} onHome={scroll.handleLogoClick} />
      <nav ref={strip} className="ps-nav" aria-label={WORLD_COPY[locale].pages}>
        <i ref={red} className="ps-nav-red" aria-hidden="true" hidden={at < 0} />
        {chapters.map(({ id, label }, i) => <button key={id} type="button" aria-current={i === at ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><span>{label}</span></button>)}
      </nav>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
