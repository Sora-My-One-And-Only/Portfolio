import { useEffect, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { HAUNT_WORDS } from '../content/omote/haunts';
import { panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { createProd } from '../lib/prodding';
import { soundFX } from '../lib/sound';

/**
 * 鍵のかかった項目（[data-shut]）を押し続けた人への反応（中身は lib/prodding.ts）。別の項目を押したら、前の項目は自然に静まる。
 * 動きを減らす設定の人には、鍵の音だけにする。
 */
export function useProdding(rootRef: RefObject<HTMLElement | null>, active: boolean, locale: Locale) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const prods = new Map<HTMLElement, ReturnType<typeof createProd>>();
    const onClick = (event: MouseEvent) => {
      const item = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-shut]') : null;
      if (!item) return;
      const prod = prods.get(item) ?? createProd(item, HAUNT_WORDS[locale], () => soundFX.playThump(1, panOf(item)), () => prods.delete(item));
      prods.set(item, prod);
      // キーボードで押したときは座標が無いので、項目の中央を見る。
      const { left, top, width, height } = item.getBoundingClientRect();
      prod.press(event.detail ? { x: event.clientX, y: event.clientY } : { x: left + width / 2, y: top + height / 2 });
    };
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('click', onClick);
      prods.forEach(prod => prod.remove());
    };
  }, [rootRef, active, locale]);
}
