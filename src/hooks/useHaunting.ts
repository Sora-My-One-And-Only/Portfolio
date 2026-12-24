import { useEffect, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { HAUNT_WORDS } from '../content/omote/haunts';
import { director } from '../lib/director';
import { haunt, type HauntId } from '../lib/haunts';
import { isCalm } from '../lib/omote';

/** 変化と変化の間（ミリ秒）。明かりがある間は、読む人の邪魔をしないよう、まれにしか起こさない */
const RARE_MS = [35_000, 70_000] as const;
const OFTEN_MS = [7000, 16_000] as const;

/**
 * active の間、鍵のかかった項目（[data-shut]）のうち画面に見えている 1 つに、ときどき奇妙な変化を起こす（中身は lib/haunts.ts）。often なら回数を増やす。
 * 明かりがある間（often でない）は、触れて変わった項目（data-stained）にだけ起こし、触れていない項目はふつうのままにする。墨のほかの性子が出た項目（data-temper）は、そちらに任せる。
 * 動きを減らす設定の人には起こさない。
 */
export function useHaunting(rootRef: RefObject<HTMLElement | null>, active: boolean, locale: Locale, often: boolean) {
  useEffect(() => {
    if (!active || isCalm()) return;
    const [low, high] = often ? OFTEN_MS : RARE_MS;
    let timer = 0;
    let last: HauntId | undefined;
    let stop = () => {};
    const wait = () => {
      timer = window.setTimeout(() => {
        const items = document.hidden ? [] : [...rootRef.current?.querySelectorAll<HTMLElement>(`[data-shut]${often ? '' : '[data-stained]'}:not([data-prodded], [data-temper])`) ?? []].filter(item => {
          const { top, bottom, height } = item.getBoundingClientRect();
          // 半分以上見えている項目だけ。端で起きても気づかれない。
          return height > 0 && Math.min(bottom, window.innerHeight) - Math.max(top, 0) > height / 2;
        });
        if (items.length && director.claim('slight')) {
          stop();
          ({ id: last, stop } = haunt(items[Math.floor(Math.random() * items.length)], HAUNT_WORDS[locale], !often, last));
        }
        wait();
      }, low + Math.random() * (high - low));
    };
    wait();
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [rootRef, active, locale, often]);
}
