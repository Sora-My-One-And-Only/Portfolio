import { useActiveSection } from '../../../hooks/useActiveSection';
import { useEffect, useState, type CSSProperties, type FC } from 'react';
import { Ear } from 'lucide-react';
import { LAST_COPY, WORLD_COPY } from '../../../content/worlds';
import { soundFX } from '../../../lib/sound';
import { StudioMark } from '../../common/StudioMark';
import { chaptersOf } from '../chapters';
import type { WorldSiteProps } from '../sites';
import { WorldTools } from '../WorldTools';

/** 耳を澄ましている長さ（ミリ秒）。過ぎると、ひとりでに色が戻る */
const LISTENS_MS = 6000;

/**
 * 章の一覧：画面の下を横切る 1 本の細い線。季節ごとの目盛りと章の名前が並び、読んだ所まで明るくなる。
 * 右端の耳のボタンは、ゲームの「聞き耳」。まわりの色と音が引いて、押せる所だけが白く浮かぶ
 */
export const Seasons: FC<WorldSiteProps> = ({ nav, scroll, onLeave }) => {
  const activeSection = useActiveSection(scroll);
  const { locale } = nav;
  const t = LAST_COPY[locale];
  const chapters = chaptersOf(locale);
  const here = nav.page.kind === 'main' ? chapters.findIndex(({ id }) => id === activeSection) : -1;
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!listening) return;
    const { dataset } = document.documentElement;
    dataset.listen = '';
    soundFX.playWorld('special');
    const stop = () => setListening(false);
    const timer = window.setTimeout(stop, LISTENS_MS);
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') stop(); };
    document.addEventListener('keydown', onKey);
    return () => { delete dataset.listen; window.clearTimeout(timer); document.removeEventListener('keydown', onKey); };
  }, [listening]);

  return (
    <header className="lt-hud" style={{ '--walked': (here + 0.5) / chapters.length } as CSSProperties}>
      <button type="button" className="lt-home" onClick={scroll.handleLogoClick} aria-label="Sora"><StudioMark frameless className="h-8 w-8" /></button>
      <nav aria-label={WORLD_COPY[locale].pages}>
        {chapters.map(({ id, label }, i) => (
          <button key={id} type="button" aria-current={i === here ? 'true' : undefined} onClick={() => scroll.scrollToSection(id)}><i>{t.seasons[i]}</i><span>{label}</span></button>
        ))}
      </nav>
      <button type="button" className="lt-listen" aria-pressed={listening} onClick={() => setListening(!listening)}><Ear strokeWidth={1.4} /><span>{t.listen}</span></button>
      <WorldTools locale={locale} onLocaleChange={nav.setLocale} onLeave={onLeave} />
    </header>
  );
};
