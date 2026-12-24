import { useEffect, useEffectEvent, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { HAUNT_WORDS } from '../content/omote/haunts';
import type { Line } from '../lib/audio/girl-voice';
import { director } from '../lib/director';
import { addDread, dreadNow, holdBreath } from '../lib/dread';
import { echoOf, knockFrom, panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { createProd } from '../lib/prodding';
import { soundFX } from '../lib/sound';
import { temperFor } from '../lib/tempers/deal';
import { onFreshStart } from '../lib/fresh-start';

/** 押すのをやめて、忘れたころに叩き返されるまで（ミリ秒） */
const ECHO_MS = [2600, 6000] as const;
/** 叩き返したあと、中から「出して」と言うまで */
const PLEA_MS = 900;
/** 項目が消えてから、出てきたものが後ろで話すまで */
const BEHIND_MS = 6500;
/** 起こしてしまったときの積み重ね */
const WAKE_DREAD = 0.12;
/** 目が合ったときの心臓は、ページを開いている間に 1 回だけ打つ。くり返すと、合図に聞こえてしまう */
let beaten = false;
onFreshStart(() => { beaten = false; });

/**
 * 鍵のかかった項目のうち、墨で塗られるもの（性子が ink。lib/tempers/deal.ts）を押し続けた人への反応（中身は lib/prodding.ts）。別の項目を押したら、前の項目は自然に静まる。
 * 明かりがある間は、一度触れて変わったあとの項目（data-stained）だけが反応する。
 * 最後まで押すと、項目が消え（onVanish）、しばらくして、すぐ後ろで声がする。途中でやめた人には、しばらくしてから、その人が押したのと同じ調子で、中から叩き返し（項目ごとに 1 回だけ）、「ここから出して」と言う。
 * 明かりが割れたあとは、目が合った瞬間に、まわりの音が引いて、心臓が 1 拍だけ打つ。
 * 動きを減らす設定の人には、鍵の音だけにする。
 */
export function useProdding(rootRef: RefObject<HTMLElement | null>, active: boolean, locale: Locale, dark: boolean, { onVanish, speak }: { onVanish: () => void; speak: (line: Line) => void }) {
  const vanish = useEffectEvent(onVanish);
  const say = useEffectEvent(speak);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const prods = new Map<HTMLElement, ReturnType<typeof createProd>>();
    const echoed = new Set<string>();
    const echoes = new Map<HTMLElement, () => void>();
    let behind = 0;
    const echo = (item: HTMLElement, presses: readonly number[]) => {
      const id = item.dataset.shut!;
      if (presses.length < 2 || echoed.has(id)) return;
      const timer = window.setTimeout(() => {
        if (document.hidden || !item.isConnected) return;
        echoed.add(id);
        echoes.set(item, knockFrom(item, force => soundFX.playThump(force, panOf(item)), () => {
          const plea = window.setTimeout(() => say('out'), PLEA_MS);
          echoes.set(item, () => window.clearTimeout(plea));
        }, echoOf(presses)));
      }, ECHO_MS[0] + Math.random() * (ECHO_MS[1] - ECHO_MS[0]));
      echoes.set(item, () => window.clearTimeout(timer));
    };
    const onClick = (event: MouseEvent) => {
      const item = event.target instanceof Element ? event.target.closest<HTMLElement>(dark ? '[data-shut]' : '[data-shut][data-stained]') : null;
      // ほかの性子の項目は、hooks/useTempers.ts が受け持つ。
      if (!item || temperFor(item) !== 'ink') return;
      // また押し始めたら、叩き返すのはやめて、押されるのを待つ。
      echoes.get(item)?.();
      const prod = prods.get(item) ?? createProd(item, HAUNT_WORDS[locale], Math.floor(dreadNow() * 3), {
        onKnock: () => soundFX.playThump(1, panOf(item)),
        onHush: (seconds) => { if (dark && !beaten) holdBreath(seconds); },
        onStare: () => {
          if (!dark || beaten) return;
          beaten = true;
          soundFX.playHeart();
        },
        onSettled: (presses, woke) => {
          prods.delete(item);
          if (woke) {
            director.note('strong');
            addDread(WAKE_DREAD);
            vanish();
            behind = window.setTimeout(() => say('behind'), BEHIND_MS);
          } else echo(item, presses);
        },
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
      window.clearTimeout(behind);
    };
  }, [rootRef, active, locale, dark]);
}
