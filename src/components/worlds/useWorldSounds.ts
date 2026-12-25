import { useEffect, useRef } from 'react';
import type { ScrollTarget } from '../../lib/navigation';
import { soundFX } from '../../lib/sound';
import type { WorldId } from '../../lib/worlds';

/** 音を鳴らす、押せるもの。自分で別の音を鳴らすもの（彩蛋など）には data-quiet を付ける */
const PRESSABLE = 'a[href], button:not([data-quiet]), [role="tab"], [role="option"], summary';
/** 章を通りすぎただけのときに鳴らさないよう、とどまるのを待つ（ミリ秒） */
const SETTLES_MS = 320;

/**
 * 世界のページの音。部品ごとに書かずに済むよう、指した・押した・章に着いたの 3 つは、ここでまとめて聞く。
 * 専用ページを開く音や、作品を切り替える音は、それぞれの操作の側（soundFX）が鳴らし、同じ 1 回の操作では「押した」を重ねない。
 */
export function useWorldSounds(id: WorldId, section: ScrollTarget | '', main: boolean) {
  useEffect(() => {
    soundFX.setWorld(id);
    return () => soundFX.setWorld(null);
  }, [id]);

  useEffect(() => {
    let over: Element | null = null;
    const onOver = (event: PointerEvent) => {
      const at = event.pointerType === 'mouse' && event.target instanceof Element ? event.target.closest(PRESSABLE) : null;
      if (at && at !== over) soundFX.playBlip();
      over = at;
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(PRESSABLE)) soundFX.playSelect();
    };
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // 着いたばかりの章と、専用ページから戻った章では鳴らさない（着いた音・戻った音が、もう鳴っているため）
  const heard = useRef<ScrollTarget | '' | null>(null);
  useEffect(() => {
    if (!main) {
      heard.current = null;
      return;
    }
    const timer = window.setTimeout(() => {
      if (heard.current !== null && heard.current !== section && section) soundFX.playWorld('chapter');
      heard.current = section;
    }, SETTLES_MS);
    return () => window.clearTimeout(timer);
  }, [section, main]);
}
