import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { CARD_SOUNDS } from '../lib/audio/pencil-sounds';
import { preload } from '../lib/audio/samples';
import { director } from '../lib/director';
import { addDread } from '../lib/dread';
import { panOf } from '../lib/knocks';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';
import { REACTIONS, type Spot, type Temper } from '../lib/tempers';
import { temperFor, type TemperId } from '../lib/tempers/deal';

/** 目を離したと数えるまで（ミリ秒）。通り過ぎただけでは変えない */
const AWAY_MS = 1200;
/** 最後まで行ったときの積み重ね */
const DONE_DREAD = 0.12;
const CARDS = ':is(.card-3d-console:not(.omote-work), [data-shut], [data-knocks]):not([data-vanished])';
interface Living { temper: Temper; seen: boolean; away: number }

/**
 * 鍵のかかった項目ごとに、違う反応をさせる（性子は lib/tempers/）。きっかけも、押す・なでる・近づく・スクロールする・手を止める・目を離す、とそれぞれ違う。
 * 墨で塗られる項目（ink）だけは、useStains と useProdding が受け持つ。covered は、2 階層目に隠れて本文が見えていない間。
 * 戻り値は、見ていない所の項目を、音もなく変えておくために使う。動きを減らす設定の人には起こさない。
 */
export function useTempers(rootRef: RefObject<HTMLElement | null>, active: boolean, { locale, dark, covered, onDone }: {
  locale: Locale; dark: boolean; covered: boolean; onDone: (id: Exclude<TemperId, 'ink'>, item: HTMLElement) => void;
}) {
  const living = useRef(new Map<HTMLElement, Living>());
  const infect = useRef<(item: HTMLElement) => void>(() => {});
  const done = useEffectEvent((item: HTMLElement, id: Exclude<TemperId, 'ink'>) => {
    if (item.dataset.temper !== id) return;
    director.note('strong');
    addDread(DONE_DREAD);
    onDone(id, item);
  });
  const kanji = useEffectEvent(() => locale !== 'en');

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || isCalm()) return;
    const all = living.current;
    let mouse: Spot | null = null;
    let [frame, scrolled] = [0, window.scrollY];
    const spotOf = (item: HTMLElement, { x, y }: Spot): Spot => { const box = item.getBoundingClientRect(); return { x: x - box.left, y: y - box.top }; };
    const inView = (item: HTMLElement) => { const { top, bottom } = item.getBoundingClientRect(); return bottom > 0 && top < window.innerHeight; };

    const gone = (life: Living) => {
      life.seen = false;
      window.clearTimeout(life.away);
      life.away = window.setTimeout(() => life.temper.unseen?.(), AWAY_MS);
    };
    const eyes = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      const life = all.get(target as HTMLElement);
      if (!life) return;
      if (!isIntersecting && life.seen) gone(life);
      if (isIntersecting) { life.seen = true; window.clearTimeout(life.away); }
    }));

    const wake = (item: HTMLElement) => {
      const id = temperFor(item);
      if (id === 'ink') return null;
      const had = all.get(item);
      if (had) return had;
      // 2 階層目の項目は、戻るたびに作り直される。前のものは手放す。
      all.forEach(({ temper }, old) => { if (!old.isConnected) { temper.remove(); eyes.unobserve(old); all.delete(old); } });
      item.dataset.temper = id;
      const temper = REACTIONS[id]({
        item, kanji: kanji(),
        pointer: () => mouse && spotOf(item, mouse),
        others: shut => [...root.querySelectorAll<HTMLElement>(shut ? '[data-shut]' : CARDS)].filter(inView),
        thump: (force, from = item) => soundFX.playThump(force, panOf(from)),
        scratch: (ms, force) => soundFX.playPencil(ms, force, panOf(item)),
        flip: () => soundFX.playFlip(panOf(item)),
        crackle: force => soundFX.playCrackle(force, panOf(item)),
        done: () => done(item, id),
      });
      const life = { temper, seen: false, away: 0 };
      all.set(item, life);
      eyes.observe(item);
      return life;
    };
    infect.current = item => wake(item)?.temper.rest();

    const onClick = ({ target, detail, clientX, clientY }: MouseEvent) => {
      const item = target instanceof Element ? target.closest<HTMLElement>('[data-shut]') : null;
      if (!item) return;
      preload(CARD_SOUNDS);
      const fresh = !all.has(item);
      const life = wake(item);
      if (!life) return;
      // キーボードで押したときは座標が無いので、項目の中央を押したことにする。
      const at = detail ? spotOf(item, { x: clientX, y: clientY }) : { x: item.offsetWidth / 2, y: item.offsetHeight / 2 };
      director.note('slight');
      if (fresh) life.temper.touch(at);
      else life.temper.press(at);
    };
    const each = (act: (life: Living, item: HTMLElement) => void) => all.forEach((life, item) => { if (life.seen) act(life, item); });
    const onMove = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
      if (pointerType !== 'mouse') return;
      mouse = { x, y };
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        if (mouse) each(({ temper }, item) => temper.move?.(spotOf(item, mouse!)));
      });
    };
    const onScroll = () => {
      const by = window.scrollY - scrolled;
      scrolled = window.scrollY;
      if (Math.abs(by) > 2) each(({ temper }) => temper.scroll?.(by));
    };
    const onHide = () => { if (document.hidden) each(gone); else all.forEach((life, item) => { if (inView(item)) { life.seen = true; window.clearTimeout(life.away); } }); };
    const onLeave = () => { mouse = null; };

    root.addEventListener('click', onClick);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onHide);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onHide);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      eyes.disconnect();
      infect.current = () => {};
      all.forEach(({ temper, away }, item) => {
        window.clearTimeout(away);
        temper.remove();
        delete item.dataset.temper;
      });
      all.clear();
    };
  }, [rootRef, active]);

  // 言語が変わったり、明かりが割れたりすると、項目の中身が書き直される。写しと色を、新しい中身に合わせる。
  useEffect(() => living.current.forEach(({ temper }) => temper.refresh?.()), [locale, dark]);

  // 2 階層目に入っている間も、目を離したことにする。
  useEffect(() => {
    if (!covered) return;
    const timer = window.setTimeout(() => living.current.forEach(({ temper, seen }, item) => {
      if (seen && !item.closest('.omote-sheet')) temper.unseen?.();
    }), AWAY_MS);
    return () => window.clearTimeout(timer);
  }, [covered]);

  return infect;
}
