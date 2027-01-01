import { useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { animate, useMotionValue, type MotionValue } from 'motion/react';
import { watchWheel } from '../lib/glide-input';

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
  const release = useRef<(() => void) | null>(null);
  useEffect(() => () => {
    release.current?.();
    glide.current?.stop();
  }, []);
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
    if (box && axis === 'x') return watchWheel(box, tools.step);
  }, [axis, tools]);

  function onPointerDown(event: PointerEvent) {
    // 指で縦に動かすのは、ページのスクロールなので、縦の並びは、マウスのときだけつかめる
    if (!event.isPrimary || event.button !== 0 || (axis === 'y' && event.pointerType !== 'mouse')) return;
    if (release.current || !ref.current) return;
    const box = ref.current;
    const along = axis === 'x' ? 'clientX' : 'clientY', across = axis === 'x' ? 'clientY' : 'clientX';
    const from = event[along], cross = event[across], id = event.pointerId;
    const trace: [number, number][] = [[event.timeStamp, from]];
    let moving = false, grabbed = at.get();
    const move = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== id) return;
      const now = e[along];
      if (!moving) {
        const distance = Math.abs(now - from), sideways = Math.abs(e[across] - cross);
        if (sideways > distance && sideways >= GRIP) return clear();
        if (distance < GRIP || !box.isConnected) return;
        glide.current?.stop();
        grabbed = at.get();
        moving = true;
        setHeld(true);
        if (box.hasPointerCapture(id) || e.buttons) box.setPointerCapture(id);
      }
      trace.push([e.timeStamp, now]);
      while (trace.length > 2 && e.timeStamp - trace[0][0] > TRACE_MS) trace.shift();
      at.set(tools.pull(grabbed, now - from));
    };
    const clear = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', cancel);
      removeEventListener('blur', cancel);
      release.current = null;
    };
    const cancel = (e: globalThis.PointerEvent | FocusEvent) => {
      if ('pointerId' in e && e.pointerId !== id) return;
      clear();
      if (!moving) return;
      setHeld(false);
      tools.settle(grabbed);
    };
    const drop = (e: globalThis.PointerEvent) => {
      if (e.pointerId !== id) return;
      clear();
      if (!moving) return;
      setHeld(false);
      // 動かしたあとの「押した」は、品物を開く合図にしない
      const swallow = (click: MouseEvent) => {
        if (click.detail && (!('pointerId' in click) || click.pointerId === id)) {
          click.stopPropagation();
          click.preventDefault();
        }
      };
      box.addEventListener('click', swallow, { capture: true, once: true });
      window.setTimeout(() => box.removeEventListener('click', swallow, { capture: true }), 60);
      const [then, where] = trace[0], [now, here] = trace.at(-1)!;
      const speed = e.timeStamp - now > 120 || now === then ? 0 : -(here - where) / (now - then) * 1000 / tools.length();
      // 指を離した直後のわずかな時間差で、何周も回り込むのを防ぐ。
      const extra = Math.max(-1, Math.min(1, speed * options.current.flick));
      tools.settle(at.get() + extra, Math.max(-10, Math.min(10, speed)));
    };
    release.current = clear;
    addEventListener('pointermove', move);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', cancel);
    addEventListener('blur', cancel);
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
    bind: { ref, onPointerDown, onKeyDown, onDragStart: event => event.preventDefault(), style: { touchAction: axis === 'x' ? 'pan-y pinch-zoom' : 'auto' } },
  };
}
