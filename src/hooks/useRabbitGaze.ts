import { useEffect, useRef, type RefObject } from 'react';
import { director } from '../lib/director';
import { isCalm } from '../lib/omote';
import { lookAt, straighten, STRAIGHT, type Gaze } from '../lib/rabbit-gaze';

/** 本文を見て戻ってから、はじめて目が動くまで（ミリ秒） */
const FIRST = [9_000, 22_000] as const;
/** 一度追ったあと、次に追うまで。いつも追ってくると、ただの仕掛けに見える */
const QUIET = [50_000, 110_000] as const;
/** 1 回に追う長さ */
const LASTS = [6_000, 10_000] as const;
/** 追い始めるのは、これだけ止まっていたマウスが、また動いた瞬間。「いま動いたのを見られた」と感じさせる */
const PAUSE_MS = 900;
/** 追いつく速さ（1 秒あたり）。右目が少し遅れるので、ぬいぐるみの目が、ばらばらに動いて見える */
const CATCH_UP = [8.5, 5.2] as const;
/** 向き直るときは、ゆっくり */
const DRIFT = 1.7;

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low);

/**
 * 表紙のうさぎの目が、ときどき、数秒だけマウスを追って回る。ふだんは、ただのボタンの目のまま動かない。
 * 止まっていたマウスが動いた瞬間に始まり（いつ起こせるかは演出係にも尋ねる）、しばらくすると、何もなかったように、ゆっくり前へ戻る。
 * 追っている間に画面の外へ出ていったときは、出ていった所を見たまま待ち、戻ってきたのを見てから、前を向く。
 * still の間（開いてから、まだ一度も本文を見て戻っていない）は起こさない。うさぎは、このことを話さない。
 * 戻り値は、故障の間に描く画布（lib/rabbit-fx/）へ渡す、いまの目の向き。
 */
export function useRabbitGaze(ref: RefObject<HTMLElement | null>, still: boolean) {
  const gaze = useRef<Gaze>([{ ...STRAIGHT }, { ...STRAIGHT }]);
  useEffect(() => {
    const root = ref.current;
    if (!root || still || isCalm()) return;
    let [frame, last, timer] = [0, 0, 0];
    let [at, following, away, drifting] = [null as { x: number; y: number } | null, false, false, false];
    let [movedAt, readyAt] = [-Infinity, performance.now() + between(FIRST)];

    const step = (now: number) => {
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      const aim = at ? lookAt(root.getBoundingClientRect(), at.x, at.y, gaze.current) : gaze.current.map(straighten);
      let left = 0;
      gaze.current.forEach((eye, i) => {
        const share = 1 - Math.exp(-passed * (drifting ? DRIFT : CATCH_UP[i]));
        for (const key of ['x', 'y', 'turn', 'focus'] as const) {
          const gap = aim[i][key] - eye[key];
          eye[key] += gap * share;
          left = Math.max(left, Math.abs(gap));
        }
        const side = i ? 'right' : 'left';
        root.style.setProperty(`--${side}-x`, eye.x.toFixed(3));
        root.style.setProperty(`--${side}-y`, eye.y.toFixed(3));
        root.style.setProperty(`--${side}-turn`, `${eye.turn.toFixed(2)}deg`);
        root.style.setProperty(`--${side}-focus`, eye.focus.toFixed(3));
      });
      frame = left > 0.01 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      // 出ていった人を、見送ったままにする。
      if (away) return;
      [at, following, drifting] = [null, false, true];
      readyAt = performance.now() + between(QUIET);
      wake();
    };
    const see = ({ clientX: x, clientY: y }: PointerEvent) => {
      const now = performance.now();
      const paused = now - movedAt > PAUSE_MS;
      movedAt = now;
      if (away) {
        away = false;
        window.clearTimeout(timer);
        timer = window.setTimeout(stop, 1_600);
      }
      if (!following) {
        if (!paused || now < readyAt || root.getBoundingClientRect().bottom < 0 || !director.claim('slight', now)) return;
        [following, drifting] = [true, false];
        timer = window.setTimeout(stop, between(LASTS));
      }
      at = { x, y };
      wake();
    };
    const leave = () => { away = following; };

    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener('pointermove', see, { passive: true, signal });
    window.addEventListener('pointerdown', see, { passive: true, signal });
    document.documentElement.addEventListener('mouseleave', leave, { signal });
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [ref, still]);
  return gaze;
}
