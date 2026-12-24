import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadWorldFonts } from '../lib/fonts';
import type { Locale } from '../content/interface-copy';
import { WORLD_SITES } from '../components/worlds/sites';
import type { Emblem } from '../lib/passage/run';
import { isWorld, worldAddress, worldOf, type Place } from '../lib/worlds';

const passages = () => import('../lib/passage/run');
/** 表紙が落ち着いてから、入口の絵を先に組み立てる */
const WARM_MS = 900;

/** 入れ替えたページが、もう見せられるか。背景の景色が描けるまで待つ（描けない端末では待たない） */
function ready(place: Place | null) {
  if (place === 'sora') return !!document.getElementById('about');
  if (place) return document.documentElement.dataset.scene === 'off' || document.querySelector<HTMLElement>('.world-scene')?.style.opacity === '1';
  const dark = document.querySelector('.cover-dark');
  return !!dark && getComputedStyle(dark).visibility === 'hidden';
}

/**
 * 表紙の標志から、その世界へ入る・出る。原版の標志（sora）は、いつものサイトへ、ほかは、そのゲームの世界のページへ。
 * アドレスの ?world= に残すので、読み込み直しても同じ世界が開き、ブラウザの「戻る」で表紙へ戻れる。
 * 入るときの絵は lib/passage/ に、世界ごとに 1 つずつある。
 */
export function useWorld(locale: Locale, { sealed, showMain, land }: {
  sealed: boolean;
  showMain: () => void;
  /** いつものサイトへ入ったとき、表紙の次の章に立たせる */
  land: () => void;
}) {
  const [world, setWorld] = useState(() => worldOf(location.href));
  const busy = useRef(false);

  // 世界のページのリンクで来ても、名前を呼ぶまでは表版なので、書体や色を世界のものに替えない
  const shown = !sealed && isWorld(world) ? world : null;
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.world = shown;
    else delete root.dataset.world;
  }, [shown]);

  useEffect(() => { if (shown) loadWorldFonts(shown, locale); }, [shown, locale]);

  useEffect(() => {
    if (sealed || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => void passages().then(({ warm }) => warm()), WARM_MS);
    return () => window.clearTimeout(timer);
  }, [sealed]);

  useEffect(() => {
    const onPop = () => {
      const next = worldOf(location.href);
      setWorld(next);
      if (!next) showMain();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [showMain]);

  async function pass(through: Place, next: Place | null, emblem: Emblem | null) {
    if (busy.current) return;
    busy.current = true;
    if (isWorld(next)) loadWorldFonts(next, locale);
    let site: 'loading' | 'loaded' | 'failed' = isWorld(next) ? 'loading' : 'loaded';
    if (isWorld(next)) {
      WORLD_SITES[next]().then(() => { site = 'loaded'; }, error => {
        site = 'failed';
        console.error('World unavailable', error);
      });
    }
    try {
      const { travel } = await passages();
      await travel({
        place: through, emblem,
        swap() {
          if (site === 'loading') return false;
          // 読みこめなかったら、入れ替えずに、もとの画面へ戻って開く
          if (site === 'failed') return true;
          if (next !== worldOf(location.href)) history.pushState(null, '', worldAddress(location.href, next));
          showMain();
          setWorld(next);
          window.scrollTo(0, 0);
          if (next === 'sora') land();
          return true;
        },
        ready: () => site === 'failed' || ready(next),
      });
    } catch (error) {
      console.error('World unavailable', error);
    } finally {
      busy.current = false;
    }
  }

  return {
    world,
    enter: (id: Place, emblem: Emblem) => void pass(id, id, emblem),
    leave: () => { if (world) void pass(world, null, null); },
    /** 表版へ戻す。次に里版が開いたとき、また表紙から始まるようにする */
    forget() {
      history.replaceState(null, '', worldAddress(location.href, null));
      setWorld(null);
    },
  };
}
