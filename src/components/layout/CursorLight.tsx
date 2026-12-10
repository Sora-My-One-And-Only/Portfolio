import { useEffect, useRef, type FC } from 'react';

/** 指したときに光らせる対象 */
const INTERACTIVE = 'a, button, [role="button"], [role="tab"], [role="radio"], [role="switch"], summary, label, select';
/** 文字を入力する場所では、ふつうの I 字カーソルに戻す */
const TEXT_INPUT =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
/** 画面の大半を占める要素は光らせない（画面全体がにじんで見えるため） */
const MAX_LOCK_RATIO = 0.6;
/** 光が消えるまでの時間（styles/cursor.css の cursor-target-out と合わせる） */
const LEAVE_MS = 220;

/**
 * サイト独自のマウスカーソル。
 * - 配色テーマのアクセント色の角ばった矢印（縁取りは地の色なので、どの配色でも見える）
 * - ボタンやリンクを指すと、その要素がアクセント色で少し色づいて光る
   （要素に data-cursor-target を付け、見た目は styles/cursor.css で付ける）
 * マウスを使う端末でだけ動かし、スマホやタブレットではふつうの表示のままにする。
 */
export const CursorLight: FC = () => {
  const arrowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');
    const setState = (name: string, on: boolean) => root.classList.toggle(name, on);

    const pointer = { x: -100, y: -100 };
    let locked: Element | null = null;

    const place = (el: HTMLElement | null, x: number, y: number) => {
      if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    /** 光を消す。すぐ外すと急に消えるので、消えるアニメーションのあいだだけ別の印を付ける */
    const release = (el: Element) => {
      el.removeAttribute('data-cursor-target');
      el.setAttribute('data-cursor-leave', '');
      window.setTimeout(() => el.removeAttribute('data-cursor-leave'), LEAVE_MS);
    };

    /** マウスの下の要素を見て、光らせるかを決める */
    const updateTarget = (el: Element | null) => {
      setState('cursor-text', Boolean(el?.closest(TEXT_INPUT)));
      let next = el?.closest(INTERACTIVE) ?? null;
      if (next) {
        const r = next.getBoundingClientRect();
        if (r.width > window.innerWidth * MAX_LOCK_RATIO && r.height > window.innerHeight * MAX_LOCK_RATIO) next = null;
      }
      if (next !== locked) {
        if (locked) release(locked);
        locked = next;
        if (locked) {
          locked.removeAttribute('data-cursor-leave');
          locked.setAttribute('data-cursor-target', '');
        }
        setState('cursor-locked', Boolean(locked));
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      place(arrowRef.current, pointer.x, pointer.y);
      setState('cursor-visible', true);
      updateTarget(e.target instanceof Element ? e.target : null);
    };

    // スクロールするとマウスの下の要素が変わるので見直す
    const onScroll = () => {
      if (!root.classList.contains('cursor-visible')) return;
      updateTarget(document.elementFromPoint(pointer.x, pointer.y));
    };

    // ウィンドウの外やゲームの iframe に入ったら隠す（iframe の中ではこちらに位置が届かない）
    const onOut = (e: MouseEvent) => {
      if (e.relatedTarget) return;
      setState('cursor-visible', false);
      updateTarget(null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setState('cursor-down', true);
    };
    const onUp = () => {
      setState('cursor-down', false);
      // クリックでページが切り替わると、マウスの下の要素も変わるので見直す
      window.setTimeout(() => updateTarget(document.elementFromPoint(pointer.x, pointer.y)), 350);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onOut);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('blur', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onUp);
      locked?.removeAttribute('data-cursor-target');
      root.classList.remove('has-custom-cursor', 'cursor-visible', 'cursor-locked', 'cursor-text', 'cursor-down');
    };
  }, []);

  return (
    <div aria-hidden="true" className="cursor-layer">
      <div ref={arrowRef} className="cursor-arrow">
        {/* 先端が (0,0) に来る、角を落とした矢印。色は cursor.css で配色の変数から付ける */}
        <svg width="18" height="22" viewBox="0 0 18 22">
          <path d="M1 1 L1 17 L5.5 13 L8.5 20 L11.5 18.6 L8.6 12 L15 12 Z" />
        </svg>
      </div>
    </div>
  );
};
