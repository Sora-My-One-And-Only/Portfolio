import { useEffect, useEffectEvent, useState, type RefObject } from 'react';
import { director } from '../lib/director';
import { addDread, clearDread, holdBreath } from '../lib/dread';
import { panOf, thump } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';
import { remember } from '../lib/rabbit-memory';
import { leaveScar } from '../lib/scars';
import { temperFor } from '../lib/tempers/deal';
import { HUSH_SECONDS, SPREAD_MS, STAIN_AT, STAIN_DREAD } from '../lib/stains';

const CLEAN = '[data-shut]:not([data-stained])';
/** 見ていない所で、うつしてよい項目。写し（lib/tear.ts）は data-shut を外してあるので、数に入らない */
const UNTOUCHED = `${CLEAN}:not([data-temper])`;

/**
 * 鍵のかかった項目は、はじめはふつうの「非公開」に見える。触れると、鍵の音のほかは何も起きず、
 * 少し遅れて奥の音がいっせいに止む（曲は止めない）。そのあとは、項目の性子（lib/tempers/deal.ts）ごとに違うことが起きる。
 * ここで受け持つのは、どの項目にも共通する積み重ねと、墨で塗られる項目（ink）：題名が黒く塗られていき、中から 1 回だけ返事がある。塗られた所は、もう戻らない。
 * 1 つ触れるごとに、しばらくしてから、見ていない所にある、触れていない項目も 1 つ変わる。ink でなければ、infect に任せる。
 * 動きを減らす設定の人には、鍵の音だけにする。
 */
export function useStains(rootRef: RefObject<HTMLElement | null>, active: boolean, infect: (item: HTMLElement) => void): ReadonlySet<string> {
  const [stained, setStained] = useState<ReadonlySet<string>>(new Set());
  /** これから、見ていない所でうつる数 */
  const [owed, setOwed] = useState(0);
  const pass = useEffectEvent(infect);
  const stain = (id: string) => setStained(before => new Set(before).add(id));

  useEffect(() => clearDread, []);

  // ---- 触れた ----
  const touch = useEffectEvent((item: HTMLElement, later: (ms: number, act: () => void) => void) => {
    const id = item.dataset.shut!;
    director.note('plain');
    leaveScar(id);
    remember(now => ({ touched: now.touched + 1 }));
    later(STAIN_AT.hush, () => holdBreath(HUSH_SECONDS));
    const inked = temperFor(item) === 'ink';
    later(STAIN_AT.spill, () => {
      if (inked) stain(id);
      addDread(STAIN_DREAD);
      setOwed(count => count + 1);
    });
    if (inked) later(STAIN_AT.answer, () => {
      soundFX.playThump(0.7, panOf(item));
      thump(item, 0.7, 0);
    });
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const timers = new Set<number>();
    /** 触れたばかりで、まだ何も起きていない項目 */
    const waiting = new Set<string>();
    const onClick = ({ target }: MouseEvent) => {
      const item = target instanceof Element ? target.closest<HTMLElement>(CLEAN) : null;
      if (!item || waiting.has(item.dataset.shut!)) return;
      waiting.add(item.dataset.shut!);
      touch(item, (ms, act) => timers.add(window.setTimeout(act, ms)));
    };
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('click', onClick);
      timers.forEach(timer => window.clearTimeout(timer));
    };
  }, [rootRef, active]);

  // ---- 見ていない所へうつる ----
  useEffect(() => {
    if (!active || !owed) return;
    let timer = 0;
    const wait = () => {
      timer = window.setTimeout(() => {
        const page = rootRef.current;
        const covered = Boolean(page?.querySelector('.omote-sheet'));
        const unseen = [...page?.querySelectorAll<HTMLElement>(UNTOUCHED) ?? []].filter((item) => {
          const { top, bottom } = item.getBoundingClientRect();
          return covered ? !item.closest('.omote-sheet') : bottom < 0 || top > window.innerHeight;
        });
        // 音もなく変えておき、見つけた人に「触っていないのに」と気づかせる。
        if (!unseen.length) return wait();
        const next = unseen[Math.floor(Math.random() * unseen.length)];
        if (temperFor(next) === 'ink') stain(next.dataset.shut!);
        else pass(next);
        setOwed(count => count - 1);
      }, SPREAD_MS[0] + Math.random() * (SPREAD_MS[1] - SPREAD_MS[0]));
    };
    wait();
    return () => window.clearTimeout(timer);
  }, [rootRef, active, owed]);

  return stained;
}
