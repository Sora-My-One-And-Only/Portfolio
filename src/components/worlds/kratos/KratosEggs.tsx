import { useEffect, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { KRATOS_WORDS } from '../../../content/world-words/kratos';
import { soundFX } from '../../../lib/sound';
import { send } from '../../../lib/stage/egg';
import '../../../styles/world-kratos-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/**
 * 壁に隠した彩蛋（何が起きるかは、lib/scene/kratos-eggs.ts）。どれも、章の中の決まった板の上にあって、壁と一緒に流れるので、章の番号は渡さない。
 * 場所は styles/world-kratos-eggs.css
 */

/** 古い斧の傷。押すと、父の斧が飛んできて刺さり、もう一度押すと帰る */
export const Scar: FC<{ at: 'top' | 'end'; locale: Locale }> = ({ at, locale }) => {
  const t = KRATOS_WORDS[locale], stuck = useTold('axe') === `scar-${at}`;
  return <Egg name={`scar-${at}`} label={stuck ? t.stuck : t.scar} className={at === 'top' ? 'kr-scar-top' : 'kr-scar-end'} />;
};

/** 緑に光るからす。1 度放つと、もういない */
export const Raven: FC<{ at: 'top' | 'about' | 'analysis'; locale: Locale }> = ({ at, locale }) => {
  const free = useTold(`raven-${at}`) === 'free', label = KRATOS_WORDS[locale].raven, name = `raven-${at}`;
  if (free) return null;
  if (at === 'top') return <Egg name={name} label={label} className="kr-raven-top" />;
  return at === 'about' ? <Egg name={name} label={label} className="kr-raven-about" /> : <Egg name={name} label={label} className="kr-raven-analysis" />;
};

/** 板の節。奥に、大蛇の目がある */
export const Knot: FC<{ locale: Locale }> = ({ locale }) => <Egg name="eye" label={KRATOS_WORDS[locale].knot} className="kr-knot" />;

/** 文章や、押せる物。ここから始まった操作では、斧を投げない */
const TAKEN = 'a, button, input, label, img, figure, article, header, nav, footer, dl, p, h1, h2, h3, [role="dialog"]';

/** 何もない板を押すと、その近くに、父の斧が飛んでくる。もう一度押すと帰る。文字を選んだり、指で送ったりしたときは、何もしない */
export function useBarePlanks() {
  useEffect(() => {
    let from: readonly [number, number] | null = null;
    const down = (event: PointerEvent) => {
      const { target } = event;
      from = event.isPrimary && event.button === 0 && target instanceof Element && target.closest('.world-kratos') && !target.closest(TAKEN) && document.querySelector('.kr-cover') ? [event.clientX, event.clientY] : null;
      if (from) soundFX.prepareEggs(['throw', 'stick', 'recall']);
    };
    const up = (event: PointerEvent) => {
      if (from && Math.hypot(event.clientX - from[0], event.clientY - from[1]) < 6 && !getSelection()?.toString()) send('plank', `${event.clientX} ${event.clientY}`);
      from = null;
    };
    const drop = () => { from = null; };
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', drop);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', drop); };
  }, []);
}
