import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadWorldFonts } from '../lib/fonts';
import type { Locale } from '../content/interface-copy';
import { loadBackdrop } from '../components/home/CoverSection';
import { loadGate } from '../components/entrances';
import { WORLD_SITES } from '../components/worlds/sites';
import type { Emblem } from '../lib/passage/run';
import { isWorld, worldAddress, worldOf, type Place } from '../lib/worlds';
import { soundFX } from '../lib/sound';

const passages = () => import('../lib/passage/run');
/** 表紙が落ち着いてから、入口の絵を先に組み立てる */
const WARM_MS = 900;

/** 入れ替えたページが、もう見せられるか。背景の景色が描けるまで待つ（描けない端末では待たない） */
function ready(place: Place | null) {
  if (place === 'sora') {
    const mark = document.querySelector<HTMLCanvasElement>('[data-seat="cover"] canvas');
    return !!document.getElementById('about') && (!mark || !!mark.dataset.drawn);
  }
  if (place) return !!document.documentElement.dataset.scene;
  const dark = document.querySelector('.cover-dark');
  // 飛んできたうさぎは、標志のうさぎに重なって降りるので、標志が描けるまで待つ
  return !!dark && getComputedStyle(dark).visibility === 'hidden' && !!document.querySelector('canvas[data-edition]');
}

/**
 * 宇宙の入口（cover/UniverseGate）の標志から、その世界へ入る・出る。原版の標志（sora）は、いつものサイトの表紙へ、ほかは、そのゲームの世界のページへ。
 * アドレスの ?world= に残すので、読み込み直しても同じ世界が開き、ブラウザの「戻る」で入口へ戻れる。
 * 入るときの絵は lib/passage/ に、世界ごとに 1 つずつある。
 */
export function useWorld(locale: Locale, { sealed, direct, showMain }: {
  sealed: boolean;
  /** 作品や記事への直接リンクで来たか。その人には、入口を通さずに、いつものサイトを開く */
  direct: boolean;
  showMain: () => void;
}) {
  // 表版から始まる人は、名前を呼んだあと、幕切れがそのままつながる入口に着く
  const [world, setWorld] = useState(() => (sealed ? null : worldOf(location.href)));
  /** 入口を通らずに、いつものサイトにいるか。一度入口へ出たら、ふつうの人と同じになる */
  const [skipped, setSkipped] = useState(direct);
  const busy = useRef(false);

  // 世界のページのリンクで来ても、名前を呼ぶまでは表版なので、書体や色を世界のものに替えない
  const shown = !sealed && isWorld(world) ? world : null;
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.world = shown;
    else delete root.dataset.world;
  }, [shown]);

  useEffect(() => { if (shown) loadWorldFonts(shown, locale); }, [shown, locale]);

  /** これから通りそうな所。入口では、いまの標志と次の標志（cover/UniverseGate が伝える）。ページの中では、入口へ帰る道 */
  const near = useRef<Place[]>([world ?? 'sora']);
  const settled = useRef(false);
  const prepare = useCallback((...places: (Place | null)[]) => {
    near.current = places.filter(place => place !== null);
    if (settled.current) {
      void passages().then(({ warm }) => warm(...near.current)).catch(() => {});
      if (near.current.includes('sora')) void loadBackdrop().catch(() => {});
    }
  }, []);
  useEffect(() => {
    if (sealed || settled.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 直接開いた世界の読み込み・スクロールと、帰り道の WebGL の組み立てを競わせない。
    let timer = 0;
    const start = () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      settled.current = true;
      prepare(...near.current);
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (!shown || document.documentElement.dataset.scene) timer = window.setTimeout(start, WARM_MS);
    };
    const observer = new MutationObserver(schedule);
    if (shown) {
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scene'] });
      window.addEventListener('scroll', schedule, { passive: true });
    }
    schedule();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('scroll', schedule);
    };
  }, [sealed, shown, prepare]);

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
    const load = isWorld(next) ? WORLD_SITES[next] : next ? loadBackdrop : loadGate;
    let site: 'loading' | 'loaded' | 'failed' = 'loading';
    load().then(() => { site = 'loaded'; }, error => {
      site = 'failed';
      console.error('World unavailable', error);
    });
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
          setSkipped(false);
          window.scrollTo(0, 0);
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

  const place: Place | null = world ?? (skipped ? 'sora' : null);
  // 表版・宇宙・原版・各世界を一度に切り替える。間に原版の曲を一瞬挟まない。
  useLayoutEffect(() => soundFX.setScene(sealed, place), [sealed, place]);
  return {
    /** いまいる所。入口にいるときは null */
    place,
    enter: (id: Place, emblem: Emblem) => pass(id, id, emblem),
    /** 入口で、これから入るかもしれない世界の、入るときの絵を用意しておく */
    prepare,
    leave: () => { if (place) void pass(place, null, null); },
    /** 表版へ戻す。次に里版が開いたとき、また入口から始まるようにする */
    forget() {
      history.replaceState(null, '', worldAddress(location.href, null));
      setWorld(null);
      setSkipped(false);
    },
  };
}
