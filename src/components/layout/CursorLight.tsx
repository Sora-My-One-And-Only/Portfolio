import { useEffect, type FC } from 'react';

/** 指したときに光らせる対象 */
const INTERACTIVE = 'a, button, [role="button"], [role="tab"], [role="radio"], [role="switch"], summary, label, select';
/** 画面の大半を占める要素は光らせない（画面全体がにじんで見えるため） */
const MAX_LOCK_RATIO = 0.6;
/** 光が消えるまでの時間（styles/cursor.css の cursor-target-out と合わせる） */
const LEAVE_MS = 220;
/** 火花が散り終わるまでの時間（styles/cursor.css の cursor-spark より少し長く） */
const SPARK_MS = 600;
/** 配色が切り替わる時間（tokens.css の色の移り変わり）。移り終わった色でカーソルを描き直す */
const THEME_SETTLE_MS = 900;

/** 先端が (1,1) に来る、角を落とした矢印 */
const ARROW_PATH = 'M1 1 L1 17 L5.5 13 L8.5 20 L11.5 18.6 L8.6 12 L15 12 Z';

/** 配色の色で塗った矢印を、CSS の cursor に渡せる url(...) にする */
function arrowCursor(fill: string, stroke: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="22" viewBox="0 0 18 22">` +
    `<path d="${ARROW_PATH}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 1 1, auto`;
}

/**
 * サイト独自のマウスカーソル。
 * - 配色テーマのアクセント色の矢印。ページの中に要素を置いて動かす方式だと、マウスより
 *   1 コマ以上遅れて引きずるように見えるため、OS のカーソルとして画像を渡して遅れなく動かす
 * - ボタンやリンクを指すと、その要素がアクセント色で少し色づいて光る。押すと光が一瞬強まる
 * - クリックすると、押した場所から小さな四角い火花が散る
 *   （要素に data-cursor-target を付け、見た目は styles/cursor.css で付ける）
 * マウスを使う端末でだけ動かし、スマホやタブレットではふつうの表示のままにする。
 */
export const CursorLight: FC = () => {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    // ---- 矢印の色を配色に合わせる ----
    let lastCursor = '';
    const paintCursor = () => {
      const style = getComputedStyle(root);
      const next = arrowCursor(style.getPropertyValue('--c-accent').trim(), style.getPropertyValue('--c-bg').trim());
      if (next === lastCursor) return;
      lastCursor = next;
      root.style.setProperty('--cursor-arrow', next);
    };
    paintCursor();

    // 昼夜（class の dark）や配色テーマ（data-light / data-dark）を変えたら、色が移り終わってから描き直す
    let settleTimer = 0;
    const themeObserver = new MutationObserver(() => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(paintCursor, THEME_SETTLE_MS);
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['class', 'data-light', 'data-dark'] });

    // ---- 指している要素を光らせる ----
    let locked: Element | null = null;

    /** 光を消す。すぐ外すと急に消えるので、消えるアニメーションのあいだだけ別の印を付ける */
    const release = (el: Element) => {
      el.removeAttribute('data-cursor-target');
      el.setAttribute('data-cursor-leave', '');
      window.setTimeout(() => el.removeAttribute('data-cursor-leave'), LEAVE_MS);
    };

    const setTarget = (el: Element | null) => {
      let next = el?.closest(INTERACTIVE) ?? null;
      if (next && next !== locked) {
        const r = next.getBoundingClientRect();
        if (r.width > window.innerWidth * MAX_LOCK_RATIO && r.height > window.innerHeight * MAX_LOCK_RATIO) next = null;
      }
      if (next === locked) return;
      if (locked) release(locked);
      locked = next;
      if (locked) {
        locked.removeAttribute('data-cursor-leave');
        locked.setAttribute('data-cursor-target', '');
      }
    };

    // mouseover はマウスが別の要素に入ったときだけ届く（動かすたびには届かない）ので、毎回の計算がいらない
    const onOver = (e: MouseEvent) => setTarget(e.target instanceof Element ? e.target : null);
    // ウィンドウの外やゲームの iframe に出たら光を消す
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) setTarget(null);
    };

    // ---- 押したとき：押した場所から火花が散り、指している要素の光が一瞬強まる ----
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** 四角い火花を 4 つ、斜め外へ散らす。散り終わったら消す */
    const spark = (x: number, y: number) => {
      const burst = document.createElement('div');
      burst.className = 'cursor-spark';
      burst.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      for (let i = 0; i < 4; i++) burst.appendChild(document.createElement('i'));
      document.body.appendChild(burst);
      // animationend だけに頼ると、タブが裏にあってアニメーションが止まったときに残るので、時間でも消す
      window.setTimeout(() => burst.remove(), SPARK_MS);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      root.classList.add('cursor-down');
      if (!reduceMotion) spark(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent | FocusEvent) => {
      root.classList.remove('cursor-down');
      // クリックでページが切り替わると、マウスの下の要素も変わるので見直す
      if (e instanceof PointerEvent) {
        const { clientX, clientY } = e;
        window.setTimeout(() => setTarget(document.elementFromPoint(clientX, clientY)), 350);
      }
    };

    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mouseout', onOut, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('blur', onUp);

    return () => {
      window.clearTimeout(settleTimer);
      themeObserver.disconnect();
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onUp);
      locked?.removeAttribute('data-cursor-target');
      root.classList.remove('has-custom-cursor', 'cursor-down');
      root.style.removeProperty('--cursor-arrow');
    };
  }, []);

  return null;
};
