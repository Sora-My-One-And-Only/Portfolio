import { useEffect, useRef, type FC } from 'react';
import { watchGloom } from '../../lib/dread';
import type { Gloom } from '../../lib/lamp';

/**
 * 明かりがある間、ページの下へ行くほど、端のほうから濃くなる暗がり。見た目は styles/omote-lamp.css。
 * 上へ戻れば、また明るくなるが、鍵のかかった項目に触れた分（lib/dread.ts）は残る。電球が弱まって起きる明滅（Lamp）とは別の、ずっと続く暗さ。
 */
export const Dusk: FC<{ active: boolean; gloom: Gloom }> = ({ active, gloom }) => {
  const shade = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cover = shade.current;
    if (!active || !cover) return;
    const stopWatching = watchGloom(gloom, (dark) => { cover.style.opacity = dark.toFixed(3); });
    return () => {
      stopWatching();
      cover.style.opacity = '0';
    };
  }, [active, gloom]);
  return <div ref={shade} className="omote-dusk" aria-hidden="true" />;
};
