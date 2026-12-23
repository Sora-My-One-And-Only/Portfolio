import { useEffect, type RefObject } from 'react';
import { isCalm } from '../lib/omote';
import { PEN_BOX, penAt } from '../lib/pen';

/** これだけ手を止めていると、もう 1 本のマウスが書き始める */
const STILL_MS = 6000;
/** 手の震えくらいでは、動いたことにしない */
const SHAKE_PX = 4;
/** 見つかったあと、線が散って消えるまで（styles/omote-cursor.css の other-hand-gone と合わせる） */
const GONE_MS = 520;

/** 訪問者が何かした、とみなす操作 */
const TOUCHES = ['pointerdown', 'wheel', 'keydown', 'touchmove', 'scroll'] as const;

/**
 * 連絡先の章を画面の真ん中に置いたまま手を止めていると、だれかのマウスが出てきて、画面に文字を書く。
 * 訪問者が少しでも動くと手を止め、書いたものは散って消える。書き終えたら、動くまでそのまま待つ。
 */
export function useOtherHand(boardRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const board = boardRef.current;
    const chapter = document.getElementById('contact');
    if (!active || !board || !chapter) return;
    const strokes = [...board.querySelectorAll<SVGPathElement>('[data-stroke]')];
    const cursor = board.querySelector<SVGElement>('.second-cursor')!;
    let timer = 0;
    let frame = 0;
    let writing = false;
    let spot: readonly [number, number] | null = null;

    const draw = (elapsed: number) => {
      const { place: [x, y], drawn, done } = penAt(elapsed);
      const { left, top, width, height } = board.getBoundingClientRect();
      cursor.style.translate = `${left + (x / PEN_BOX.width) * width - 1}px ${top + (y / PEN_BOX.height) * height - 1}px`;
      strokes.forEach((stroke, i) => {
        stroke.style.strokeDashoffset = String(1 - drawn[i]);
        // 長さ 0 でも丸い端だけ描かれてしまうので、書き始めるまでは隠す。
        stroke.style.visibility = drawn[i] > 0 ? 'visible' : 'hidden';
      });
      return done;
    };
    /** 何も書かれていない状態に戻す。線の visibility は親より優先されるので、1 本ずつ隠さないと、消えたはずの線が残る */
    const wipe = () => {
      board.dataset.state = '';
      cursor.dataset.state = '';
      strokes.forEach(stroke => { stroke.style.visibility = 'hidden'; });
    };
    const write = () => {
      const { top, bottom } = chapter.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (document.hidden || top > middle || bottom < middle) return wait();
      writing = true;
      board.dataset.state = 'writing';
      cursor.dataset.state = 'following';
      const started = performance.now();
      const step = () => {
        // 動きを減らす設定の人には、書いていく様子を省いて、書き終えたものだけを見せる。
        if (!draw(isCalm() ? Infinity : performance.now() - started)) frame = requestAnimationFrame(step);
      };
      step();
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(write, STILL_MS);
    };
    const stir = () => {
      if (writing) {
        writing = false;
        cancelAnimationFrame(frame);
        board.dataset.state = 'gone';
        cursor.dataset.state = 'caught';
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          wipe();
          wait();
        }, GONE_MS);
      } else if (board.dataset.state !== 'gone') wait();
    };
    const move = ({ clientX: x, clientY: y }: PointerEvent) => {
      if (spot && Math.hypot(x - spot[0], y - spot[1]) < SHAKE_PX) return;
      spot = [x, y];
      stir();
    };
    wait();
    window.addEventListener('pointermove', move, { passive: true });
    TOUCHES.forEach(type => window.addEventListener(type, stir, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      TOUCHES.forEach(type => window.removeEventListener(type, stir));
      wipe();
    };
  }, [boardRef, active]);
}
