import { createContext, useContext, useMemo, useState, type FC, type ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { WORLD_COPY } from '../../../content/worlds';
import { soundFX } from '../../../lib/sound';
import { useTold } from '../useTold';
import { EGG, EGG_COLORS } from './art';
import { PixelArt } from './PixelArt';

export const EGGS = EGG_COLORS.length;
const paint = EGG_COLORS.map(([shell, spot]) => ({ '#': '#1a1030', o: shell, x: spot }));
const shadow = { '#': '#3c2f63', o: '#241a42', x: '#2f2354' };

const Basket = createContext<{ found: readonly number[]; take: (n: number) => void }>({ found: [], take() {} });

/** ページに隠した卵のうち、見つけたもの。ページを開いている間だけ覚えておく */
export const EggBasket: FC<{ children: ReactNode }> = ({ children }) => {
  const [found, setFound] = useState<readonly number[]>([]);
  const value = useMemo(() => ({ found, take: (n: number) => setFound(list => (list.includes(n) ? list : [...list, n])) }), [found]);
  return <Basket value={value}>{children}</Basket>;
};

/** 暗がりに隠れた卵。場所は、番号ごとに CSS で決める。明かりを近づけると、はっきり見える */
export const HiddenEgg: FC<{ n: number; locale: Locale }> = ({ n, locale }) => {
  const { found, take } = useContext(Basket);
  const taken = found.includes(n), lit = useTold('blacklight') === 'on';
  return (
    <button type="button" className="wl-egg" data-n={n} data-taken={taken || undefined} data-lit={lit || undefined} aria-label={WORLD_COPY[locale].egg} disabled={taken}
      onClick={() => { soundFX.playWorld('special'); take(n); }}>
      <PixelArt rows={EGG} colors={paint[n]} />
    </button>
  );
};

/** 見つけた数。ヘッダーに置く */
export const EggCount: FC = () => {
  const { found } = useContext(Basket);
  return <p className="wl-count" data-all={found.length === EGGS || undefined}><PixelArt rows={EGG} colors={paint[found.at(-1) ?? 0]} />{found.length}/{EGGS}</p>;
};

/** お礼の章の台に並ぶ卵。まだ見つけていないものは、影だけが見える */
export const EggRow: FC = () => {
  const { found } = useContext(Basket);
  return <div className="wl-eggs" aria-hidden="true">{EGG_COLORS.map((_, n) => <PixelArt key={n} rows={EGG} colors={found.includes(n) ? paint[n] : shadow} />)}</div>;
};
