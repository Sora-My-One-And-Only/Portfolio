import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { CARD_SOUNDS } from '../lib/audio/pencil-sounds';
import { preload } from '../lib/audio/samples';
import { addDread, holdBreath } from '../lib/dread';
import { atCover, isCalm } from '../lib/omote';
import type { PageFx, PageKit, Spot } from '../lib/page-fx';
import { stirs, type Stir } from '../lib/page-stir';
import { soundFX } from '../lib/sound';
import type { TemperId } from '../lib/tempers/deal';

/** 勢いよく送ったとみなす、時間の幅（ミリ秒）と、その間に動いた距離（画面の高さに対する割合） */
const RUSH_MS = 340;
const RUSH = 0.95;
/** 手が止まっているとみなすまで */
const STILL_MS = 9000;
/** 窓を離れてから、裂けるまで。ちょっとよそを押しただけの人には起こさない */
const AWAY_MS = 3500;
/** マウスが窓の上へ出てから、線が伸びてくるまで */
const EXIT_MS = 450;
/** 音を引かせる長さ（秒） */
const HUSH_SECONDS = 9;
const DREAD = 0.06;
/** これより小さいスクロールは、訪問者のしたことと数えない（見えない所の中身が変わると、ひとりでに 1px ずれることがある） */
const NUDGE = 3;

type Kinds = typeof import('../lib/page-fx');

/**
 * 明かりが割れたあと、項目の中だけだった故障が、ページぜんたいへあふれ出すきっかけを見張る（起きることは lib/page-fx/、間合いは lib/page-stir.ts）。
 * 送りすぎ・手を止める・窓を離れる・窓の上へ出る・項目を最後まで押す、と、どれもふだんブラウザを使うときにすることを、見られているものに変える。
 * 戻り値は、項目の性子が最後まで行ったときに呼ぶ。続きがページへあふれたら true（そのときは、うさぎに項目の話をさせない）。
 */
export function usePageStir(rootRef: RefObject<HTMLElement | null>, active: boolean, { locale, dark, scene, onOver }: {
  locale: Locale; dark: boolean;
  /** いま開いている 2 階層目。入れ替わったら（言語が替わったときも）、前の場面の故障は片づける */
  scene: unknown;
  onOver: (stir: Stir) => void;
}) {
  const running = useRef<{ stir: Stir; fx: PageFx } | null>(null);
  const kinds = useRef<Kinds | null>(null);
  const mouse = useRef<Spot | null>(null);
  const over = useEffectEvent((stir: Stir, seen: boolean) => {
    running.current = null;
    stirs.release();
    if (!seen) return stirs.forgive(stir);
    addDread(DREAD);
    onOver(stir);
  });
  const language = useEffectEvent(() => locale);

  const stop = useEffectEvent((handing = false) => {
    if (!running.current) return;
    running.current.fx.remove();
    running.current = null;
    if (handing) stirs.hand();
    else stirs.release();
  });
  const start = useEffectEvent((stir: Stir, make: (all: Kinds, kit: PageKit) => PageFx, sure = false) => {
    const root = rootRef.current;
    // 表紙には、うさぎと左目の文字がある。2 階層目を開いている間は、下に表紙があってもかまわない。
    if (!root || !kinds.current || isCalm() || (atCover() && !root.querySelector('.omote-sheet'))) return false;
    if (running.current) {
      if (!sure || !running.current.fx.quiet?.()) return false;
      stop(true);
    }
    const round = stirs.claim(stir, sure);
    if (!round) return false;
    const fx = make(kinds.current, {
      root, locale: language(), round, pointer: () => mouse.current,
      scratch: (ms, force, pan = 0) => soundFX.playPencil(ms, force, pan),
      crackle: force => soundFX.playCrackle(force, 0),
      thump: force => soundFX.playThump(force, 0),
      done: (seen = true) => over(stir, seen),
    });
    running.current = { stir, fx };
    return true;
  });

  useEffect(() => () => stop(), [scene, locale]);

  const on = active && dark;
  useEffect(() => stirs.dark(dark), [dark]);
  useEffect(() => {
    if (!on || isCalm()) return;
    let [alive, still, away, exit] = [true, 0, 0, 0];
    let [leftAt, times] = [0, 0];
    let path: { at: number; y: number }[] = [];
    let scroller: EventTarget | null = document;
    let lastY = window.scrollY;
    void import('../lib/page-fx').then(all => { if (alive) kinds.current = all; });
    preload(CARD_SOUNDS);

    const rest = () => {
      window.clearTimeout(still);
      still = window.setTimeout(() => {
        if (document.hidden || leftAt || !start('rise', ({ rise }, kit) => rise(kit))) return rest();
        holdBreath(HUSH_SECONDS);
      }, STILL_MS);
    };
    /** 窓に戻ってきた。別の窓を使いながら、マウスだけがこのページの上を通ったときも、見られたことにする */
    const back = () => {
      if (!leftAt) return;
      window.clearTimeout(away);
      leftAt = 0;
      rest();
      if (running.current?.stir === 'rift') running.current.fx.noticed?.();
    };
    const stirred = () => {
      back();
      const now = running.current;
      if (now?.stir === 'rise' || now?.stir === 'rift') now.fx.noticed?.();
      rest();
    };
    const onScroll = ({ target }: Event) => {
      const sheet = rootRef.current?.querySelector('.omote-sheet');
      if (target !== (sheet ?? document)) return;
      const [now, y] = [performance.now(), target instanceof HTMLElement ? target.scrollTop : window.scrollY];
      // 1 階層目と 2 階層目の位置は比べない。2 階層目は、いつもいちばん上から開く。
      if (scroller !== target) { scroller = target; path = []; lastY = target instanceof HTMLElement ? 0 : y; }
      if (Math.abs(y - lastY) < NUDGE) return;
      stirred();
      path = path.filter(({ at }) => now - at < RUSH_MS);
      // しばらく止まっていた人は、直前までいた所から数える（End キーなどは、1 回で飛ぶ）。
      if (!path.length) path = [{ at: now, y: lastY }];
      path.push({ at: now, y });
      lastY = y;
      if (Math.abs(y - path[0].y) > window.innerHeight * RUSH) {
        path = [];
        start('draft', ({ draft }, kit) => draft(kit));
      }
    };
    const onMove = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
      if (pointerType !== 'mouse') return;
      // 重なりが変わっただけでも、動いていないのに届くことがある。
      if (mouse.current && Math.hypot(mouse.current.x - x, mouse.current.y - y) < 2) return;
      mouse.current = { x, y };
      back();
      const now = running.current;
      now?.fx.move?.({ x, y });
      rest();
    };
    const onOut = ({ relatedTarget, clientX: x, clientY: y }: MouseEvent) => {
      if (relatedTarget) return;
      mouse.current = null;
      if (y > 0) return;
      window.clearTimeout(exit);
      exit = window.setTimeout(() => start('reach', ({ reach }, kit) => reach(kit, { x, y })), EXIT_MS);
    };
    const onIn = () => {
      window.clearTimeout(exit);
      if (running.current?.stir === 'reach') running.current.fx.noticed?.();
    };
    const leave = () => {
      if (leftAt) return;
      leftAt = Date.now();
      times += 1;
      away = window.setTimeout(() => {
        // 伸ばした線の途中で、ほかの窓へ移った。線は引っこめて、裂け目に替える。
        if (running.current && running.current.stir !== 'rift') stop(true);
        start('rift', ({ rift }, kit) => rift(kit, { away: true, leftAt, times }));
      }, AWAY_MS);
    };
    const onVisibility = () => {
      if (!document.hidden) return back();
      window.clearTimeout(exit);
      if (running.current && running.current.stir !== 'rift') stop(true);
      leave();
    };

    // 写しも、盛り上がりの型も、起きたときの幅で作ってある。ずれて見える前に片づける（スマホのアドレスバーは、高さだけを変える）。
    let wide = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === wide) return;
      wide = window.innerWidth;
      stop();
    };
    // 途中で「動きを減らす」に替えた人にも、その場でやめる。
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onCalm = () => stop();

    rest();
    window.addEventListener('resize', onResize);
    calm.addEventListener('change', onCalm);
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut);
    document.documentElement.addEventListener('mouseenter', onIn);
    window.addEventListener('pointerdown', stirred);
    window.addEventListener('keydown', stirred);
    window.addEventListener('blur', leave);
    window.addEventListener('focus', back);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      alive = false;
      [still, away, exit].forEach(timer => window.clearTimeout(timer));
      window.removeEventListener('resize', onResize);
      calm.removeEventListener('change', onCalm);
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      document.documentElement.removeEventListener('mouseenter', onIn);
      window.removeEventListener('pointerdown', stirred);
      window.removeEventListener('keydown', stirred);
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', back);
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, [on]);

  return (temper: Exclude<TemperId, 'ink'>, item: HTMLElement) => {
    if (!on) return false;
    if (temper === 'scribble') return start('scrawl', ({ scrawl }, kit) => scrawl(kit, item), true);
    if (temper !== 'torn') return false;
    const { top, height } = item.getBoundingClientRect();
    return start('rift', ({ rift }, kit) => rift(kit, { away: false, at: top + height / 2, leftAt: Date.now(), times: 0 }), true);
  };
}
