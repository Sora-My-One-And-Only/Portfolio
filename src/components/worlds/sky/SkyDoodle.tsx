import { useEffect, useState, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { SKY_WORDS } from '../../../content/world-words/sky';
import { soundFX } from '../../../lib/sound';
import { calm, tell } from '../../../lib/stage/egg';
import { catchCrab } from '../../../lib/voyage/crabs';
import { useTold } from '../useTold';
import { SkyCell } from './SkyCell';

/**
 * 空図のすみに描いてある、眠った蟹の落書き。押すと、色が付いて起き上がり、地図の外へ走って逃げる。描いてあった所には、うすい跡だけが残る。
 * 逃げるところは、地図の外の 1 枚（SkyEscape）に描く（地図には影の効果が掛かっていて、中で動かすと重いため）
 */
export const SkyDoodle: FC<{ locale: Locale }> = ({ locale }) => {
  const gone = useTold('crab-map') !== '';
  if (gone) return <span className="sk-doodle" aria-hidden="true"><SkyCell cell="rest" /></span>;
  const ready = () => soundFX.prepareEggs(['snip', 'scuttle', 'all']);
  return (
    <button
      type="button" className="sk-doodle" data-quiet data-egg="crab-map" aria-label={SKY_WORDS[locale].map} onPointerEnter={ready} onFocus={ready}
      onClick={({ currentTarget }) => {
        const box = currentTarget.getBoundingClientRect();
        tell('crab-map-at', `${box.left + box.width / 2} ${box.bottom} ${box.width / 2.3}`);
        catchCrab('map', (box.left + box.width / 2) / innerWidth * 1.4 - 0.7);
      }}
    >
      <SkyCell cell="rest" /><SkyCell cell="hide" />
    </button>
  );
};

/** 地図から逃げていく蟹。はさみを振りまわしてから、横に走って、画面の外へ跳ぶ */
const RUNS = 1050, ENDS = 3300;
export const SkyEscape: FC = () => {
  const at = useTold('crab-map-at');
  // 専用ページから戻ったときは、もう逃げたあと
  const [done, setDone] = useState(at);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!at || at === done) return;
    const born = performance.now();
    const timer = setInterval(() => {
      const now = performance.now() - born;
      setT(now);
      if (now > (calm ? 1200 : ENDS)) setDone(at);
    }, 90);
    return () => clearInterval(timer);
  }, [at, done]);
  if (!at || at === done) return null;
  const [x, y, m] = at.split(' ').map(Number), beat = Math.floor(t / 90) % 2;
  const pose = calm ? 'open' : t < RUNS ? (beat ? 'shut' : 'open') : beat ? 'run-a' : 'run-b';
  return <span className="sk-escape" data-runs={t >= RUNS || undefined} aria-hidden="true" style={{ left: x, top: y, '--m': `${m}px` } as CSSProperties}><span><SkyCell cell={pose} /></span></span>;
};

/** 最後の 1 匹を見つけたとき：みんなが、兔の耳の付いた落下傘で、紙吹雪と一緒に、空から下りてくる */
const LANES = [[12, 0, 1.1], [31, 0.7, 0.85], [52, 0.25, 1.25], [71, 0.95, 0.9], [88, 0.4, 1.05]];
export const SkyParade: FC = () => useTold('crabs') !== 'all' ? null : (
  <div className="sk-parade" aria-hidden="true">
    {Array.from({ length: 40 }, (_, k) => <i key={k} className="sk-scrap" style={{ '--x': `${(k * 37.7) % 100}%`, '--late': `${(k * 0.618) % 1 * 2.4}s`, '--spin': `${(k % 2 ? 1 : -1) * (300 + k * 23 % 400)}deg`, '--hue': k % 4 } as CSSProperties} />)}
    {LANES.map(([x, late, big]) => <span key={x} className="sk-falls" style={{ '--x': `${x}%`, '--late': `${late}s`, '--big': big } as CSSProperties}><span><SkyCell cell="chute" className="sk-chute" /><SkyCell cell="float" /></span></span>)}
  </div>
);
