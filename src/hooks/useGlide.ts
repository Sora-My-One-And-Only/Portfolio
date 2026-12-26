import { useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { animate, useMotionValue, type MotionValue } from 'motion/react';

/** これだけ動いたら、押したのではなく、つかんで動かしたとみなす（px） */
const GRIP = 7;
/** 離す直前の、速さを測る長さ（ミリ秒） */
const TRACE_MS = 90;
/** 端を越えて引いたときの、重さ */
const STRETCH = 0.32;

export interface Glide {
  /** いまの位置。整数がちょうど 1 つの品物で、間は小数になる。loop のときは、端がなく、どこまでも続く */
  at: MotionValue<number>;
  /** いちばん近い品物の番号（0 から count - 1） */
  index: number;
  /** つかんで動かしている間は true */
  held: boolean;
  go: (index: number) => void;
  step: (by: number) => void;
  /** 並びの外側の要素に、そのまま広げて渡す */
  bind: {
    ref: RefObject<HTMLDivElement | null>;
    onPointerDown: (event: PointerEvent) => void;
    onKeyDown: (event: KeyboardEvent) => void;
    onDragStart: (event: { preventDefault: () => void }) => void;
    style: { touchAction: string };
  };
}

export interface GlideOptions {
  count: number;
  start?: number;
  axis?: 'x' | 'y';
  /** 1 つ分動かすのに、指やマウスを動かす長さ（px） */
  unit?: number | (() => number);
  /** 端がなく、ひと回りする並び */
  loop?: boolean;
  /** 重さ。その世界の物らしい止まり方にする（紙は軽く、石は重く、機械は揺れずに） */
  spring?: { stiffness: number; damping: number; mass: number };
  /** はじいた勢いを、どれだけ先まで持っていくか（秒） */
  flick?: number;
  /** 品物が替わった。音や、まわりの色を替えるのに使う */
  onTurn?: (index: number) => void;
}

const wrap = (n: number, count: number) => ((n % count) + count) % count;

/**
 * 並んだ品物を、手でつかんで、はじいて、めくる。動かし方だけを受け持ち、見た目は何も決めない：
 * 使う側が at を、回転・奥行き・ずれ・開き具合など、その世界の物の動きに置き換える。
 * 縦のスクロールは止めない。左右の矢印・Home・End・トラックパッドの横送りでも動く。
 */
export function useGlide({ count, start = 0, axis = 'x', unit = 220, loop = false, spring = { stiffness: 210, damping: 26, mass: 1 }, flick = 0.16, onTurn }: GlideOptions): Glide {
  const at = useMotionValue(start);
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const [held, setHeld] = useState(false);
  const glide = useRef<ReturnType<typeof animate> | null>(null);
  const aim = useRef(start);
  const turned = useEffectEvent((next: number) => onTurn?.(next));
  const options = useRef({ count, unit, loop, spring, flick, axis });
  options.current = { count, unit, loop, spring, flick, axis };

  const tools = useMemo(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limit = (n: number) => (options.current.loop ? n : Math.min(options.current.count - 1, Math.max(0, n)));
    const settle = (target: number, velocity = 0) => {
      glide.current?.stop();
      aim.current = limit(Math.round(target));
      if (calm) at.set(aim.current);
      else glide.current = animate(at, aim.current, { type: 'spring', ...options.current.spring, velocity, restDelta: 0.001 });
    };
    const step = (by: number) => settle(aim.current + by);
    const go = (to: number) => {
      const { count: all, loop: round } = options.current;
      if (!round) return settle(to);
      // ひと回りする並びでは、近いほうから回る
      const ahead = wrap(to - aim.current, all);
      settle(aim.current + (ahead > all / 2 ? ahead - all : ahead));
    };
    const length = () => { const { unit: one } = options.current; return Math.max(24, typeof one === 'function' ? one() : one); };
    const pull = (from: number, moved: number) => {
      const next = from - moved / length();
      const inside = limit(next);
      return inside + (next - inside) * STRETCH;
    };
    return { settle, step, go, pull, length };
  }, [at]);

  useEffect(() => at.on('change', value => {
    const { count: all, loop: round } = options.current;
    const near = Math.round(value);
    const next = round ? wrap(near, all) : Math.min(all - 1, Math.max(0, near));
    setIndex(old => (old === next ? old : next));
  }), [at]);
  const first = useRef(true);
  useEffect(() => { if (first.current) first.current = false; else turned(index); }, [index]);

  // 横送りだけを受け取る。縦の回転には触れないので、ページは、いつもどおりスクロールする
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let sum = 0, rest = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.2 || options.current.axis !== 'x') return;
      event.preventDefault();
      if (event.timeStamp < rest) return;
      sum = event.timeStamp - rest > 400 ? event.deltaX : sum + event.deltaX;
      if (Math.abs(sum) < 60) return;
      tools.step(Math.sign(sum));
      sum = 0;
      rest = event.timeStamp + 260;
    };
    box.addEventListener('wheel', onWheel, { passive: false });
    return () => box.removeEventListener('wheel', onWheel);
  }, [tools]);

  function onPointerDown(event: PointerEvent) {
    // 指で縦に動かすのは、ページのスクロールなので、縦の並びは、マウスのときだけつかめる
    if (event.button !== 0 || (axis === 'y' && event.pointerType !== 'mouse')) return;
    const box = ref.current!;
    const along = (e: { clientX: number; clientY: number }) => (options.current.axis === 'x' ? e.clientX : e.clientY);
    const from = along(event), grabbed = at.get(), id = event.pointerId;
    const trace: [number, number][] = [[event.timeStamp, from]];
    let moving = false;
    glide.current?.stop();
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== id) return;
      const now = along(e);
      if (!moving && Math.abs(now - from) < GRIP) return;
      if (!moving) {
        moving = true;
        setHeld(true);
        box.setPointerCapture(id);
      }
      trace.push([e.timeStamp, now]);
      while (trace.length > 2 && e.timeStamp - trace[0][0] > TRACE_MS) trace.shift();
      at.set(tools.pull(grabbed, now - from));
    };
    const drop = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== id) return;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', drop);
      if (!moving) return tools.settle(at.get());
      setHeld(false);
      // 動かしたあとの「押した」は、品物を開く合図にしない
      const swallow = (click: MouseEvent) => { click.stopPropagation(); click.preventDefault(); };
      addEventListener('click', swallow, { capture: true, once: true });
      window.setTimeout(() => removeEventListener('click', swallow, { capture: true }), 60);
      const [then, where] = trace[0], [now, here] = trace.at(-1)!;
      const speed = e.timeStamp - now > 120 || now === then ? 0 : -(here - where) / (now - then) * 1000 / tools.length();
      tools.settle(at.get() + speed * options.current.flick, speed);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest('input, textarea, select')) return;
    const [back, on] = axis === 'x' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    if (event.key === back) tools.step(-1);
    else if (event.key === on) tools.step(1);
    else if (event.key === 'Home') tools.go(0);
    else if (event.key === 'End') tools.go(count - 1);
    else return;
    event.preventDefault();
  }

  return {
    at, index, held, go: tools.go, step: tools.step,
    bind: { ref, onPointerDown, onKeyDown, onDragStart: event => event.preventDefault(), style: { touchAction: axis === 'x' ? 'pan-y' : 'auto' } },
  };
}
