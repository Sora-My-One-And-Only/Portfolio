import { useEffect, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { HAUNT_WORDS } from '../content/omote/haunts';
import { addDread, dreadNow } from '../lib/dread';
import { echoOf, knockFrom, panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { createProd } from '../lib/prodding';
import { soundFX } from '../lib/sound';

/** 押すのをやめて、忘れたころに叩き返されるまで（ミリ秒） */
const ECHO_MS = [2600, 6000] as const;
/** 起こしてしまったときの積み重ね */
const WAKE_DREAD = 0.12;

/**
 * 鍵のかかった項目を押し続けた人への反応（中身は lib/prodding.ts）。別の項目を押したら、前の項目は自然に静まる。
 * 明かりがある間は、一度触れて変わったあとの項目（data-stained）だけが反応する。
 * 途中でやめた人には、しばらくしてから、その人が押したのと同じ調子で、中から叩き返す（項目ごとに 1 回だけ）。
 * 動きを減らす設定の人には、鍵の音だけにする。
 */
export function useProdding(rootRef: RefObject<HTMLElement | null>, active: boolean, locale: Locale, dark: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const prods = new Map<HTMLElement, ReturnType<typeof createProd>>();
    const echoed = new Set<string>();
    const echoes = new Map<HTMLElement, () => void>();
    const echo = (item: HTMLElement, presses: readonly number[]) => {
      const id = item.dataset.shut!;
      if (presses.length < 2 || echoed.has(id)) return;
      const timer = window.setTimeout(() => {
        if (document.hidden || !item.isConnected) return;
        echoed.add(id);
        echoes.set(item, knockFrom(item, force => soundFX.playThump(force, panOf(item)), () => echoes.delete(item), echoOf(presses)));
      }, ECHO_MS[0] + Math.random() * (ECHO_MS[1] - ECHO_MS[0]));
      echoes.set(item, () => window.clearTimeout(timer));
    };
    const onClick = (event: MouseEvent) => {
      const item = event.target instanceof Element ? event.target.closest<HTMLElement>(dark ? '[data-shut]' : '[data-shut][data-stained]') : null;
      if (!item) return;
      // また押し始めたら、叩き返すのはやめて、押されるのを待つ。
      echoes.get(item)?.();
      const prod = prods.get(item) ?? createProd(item, HAUNT_WORDS[locale], Math.floor(dreadNow() * 3), () => soundFX.playThump(1, panOf(item)), (presses, woke) => {
        prods.delete(item);
        if (woke) addDread(WAKE_DREAD);
        else echo(item, presses);
      });
      prods.set(item, prod);
      // キーボードで押したときは座標が無いので、項目の中央を見る。
      const { left, top, width, height } = item.getBoundingClientRect();
      prod.press(event.detail ? { x: event.clientX, y: event.clientY } : { x: left + width / 2, y: top + height / 2 });
    };
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('click', onClick);
      prods.forEach(prod => prod.remove());
      echoes.forEach(stop => stop());
    };
  }, [rootRef, active, locale, dark]);
}
