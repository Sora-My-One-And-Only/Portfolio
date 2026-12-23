import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { MELT_SECONDS, createMelt, meltAt, splitPieces } from '../lib/melt';
import { isCalm } from '../lib/omote';

/** 毎秒この回数だけ描く。ゆっくりした動きなので、これで十分なめらかに見える */
const FRAME_MS = 1000 / 30;
/** 溶かすものを探し直す間隔。途中で作り直された要素も、ほかと同じ所まで溶かす */
const SCAN_SECONDS = 0.5;
/** お礼の言葉を読み終えて、何も起きないと思うまで、溶けずに待つ時間 */
const READ_SECONDS = 4.5;
/** 全部がいっせいに溶け始める。ただし 1 枚の絵のように見えないよう、ほんの少しだけずらす */
const JITTER_SECONDS = 0.5;
/** 枠と背景が消えるまで。中身が流れている間に残っていると、透けた膜がかぶさって見える */
const SHELL_SECONDS = 0.5;

interface Piece { start: number; order: number; melt?: ReturnType<typeof createMelt> }

/** 上のものが、下のものの手前を流れ落ちるように重ねる */
function lift(element: HTMLElement, order: number) {
  if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
  element.style.zIndex = String(order);
}

/**
 * active の間、root の中の [data-melts] を、見えていない所も含めて全部いっせいに、ゆっくり溶かす。
 * 溶けきったら [data-melts] ごと隠すので、中身が作り直されても、もう出てこない。active でなくなると、すぐ元に戻る。
 * 初めから active なら（溶けたあとに読み込み直した）、溶けきった姿から始める。動きを減らす設定の人には、流さずに薄くして消す。
 * 戻り値は、溶けきって何も残っていないか。
 */
export function useMelting(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  const alreadyGone = useRef(active);
  const [gone, setGone] = useState(active);
  if (!active && gone) setGone(false);

  // 読み込み直したときに、消えているはずの本文が一瞬でも見えないよう、描画の前に隠す。
  useLayoutEffect(() => {
    if (!active) {
      alreadyGone.current = false;
      return;
    }
    const parts = [...rootRef.current?.querySelectorAll<HTMLElement>('[data-melts]') ?? []];
    const calm = isCalm();
    const end = READ_SECONDS + JITTER_SECONDS + MELT_SECONDS;
    const pieces = new Map<HTMLElement, Piece>();
    const shells = new Set<HTMLElement>();
    let frame = 0;
    let before = performance.now();
    let now = alreadyGone.current ? end : 0;
    let scanned = -1;

    const bare = () => {
      pieces.forEach(({ melt }, element) => {
        if (!melt) return;
        melt.remove();
        Object.assign(element.style, { position: '', zIndex: '' });
      });
      pieces.clear();
      shells.forEach(shell => Object.assign(shell.style, { transition: '', borderColor: '', backgroundColor: '', backdropFilter: '' }));
      shells.clear();
    };
    const scan = () => parts.forEach((part) => {
      const found = splitPieces(part);
      found.pieces.forEach((element, i) => {
        if (!pieces.has(element)) pieces.set(element, { start: READ_SECONDS + Math.random() * JITTER_SECONDS, order: found.pieces.length - i });
      });
      if (now >= READ_SECONDS) found.shells.forEach((shell) => {
        shells.add(shell);
        Object.assign(shell.style, {
          transition: `border-color ${SHELL_SECONDS}s, background-color ${SHELL_SECONDS}s`,
          borderColor: 'transparent', backgroundColor: 'transparent', backdropFilter: 'none',
        });
      });
    });

    const tick = (at: number) => {
      // 別のタブを見ている間に溶けきらないよう、止まっていた時間は数えない。
      // コマ落ちする端末では、描く回数だけが減り、かかる時間は変わらない。
      const passed = Math.min(1, (at - before) / 1000);
      if (now < end && passed * 1000 < FRAME_MS - 2) {
        frame = requestAnimationFrame(tick);
        return;
      }
      now += passed;
      before = at;
      if (now >= end) {
        parts.forEach((part) => { part.style.visibility = 'hidden'; });
        bare();
        setGone(true);
        return;
      }
      frame = requestAnimationFrame(tick);
      if (calm) {
        parts.forEach((part) => { part.style.opacity = Math.min(1, 1 - (now - READ_SECONDS) / MELT_SECONDS).toFixed(3); });
        return;
      }
      if (now - scanned > SCAN_SECONDS || scanned < 0) {
        scanned = now;
        scan();
      }
      pieces.forEach((piece, element) => {
        const seconds = now - piece.start;
        const { top, bottom } = element.getBoundingClientRect();
        // 時間は全部いっしょに進め、描くのは見えているものだけにする（流れ落ちた先が見えている間も描く）。
        if (seconds < 0 || bottom < -window.innerHeight / 2 || top > window.innerHeight) return;
        if (!piece.melt) {
          piece.melt = createMelt(element);
          lift(element, piece.order);
        }
        piece.melt.draw(meltAt(seconds));
      });
    };
    tick(before);
    return () => {
      cancelAnimationFrame(frame);
      bare();
      parts.forEach(part => Object.assign(part.style, { visibility: '', opacity: '' }));
    };
  }, [rootRef, active]);

  return gone;
}
