import { useEffect, type RefObject } from 'react';
import type { Locale } from '../content/interface-copy';
import { SELECTED } from '../content/omote/selected';
import { director } from '../lib/director';
import { dreadNow } from '../lib/dread';
import { isCalm } from '../lib/omote';
import { createBag } from '../lib/shuffle';
import { onFreshStart } from '../lib/fresh-start';

/** これだけなぞったら、続きが現れてよい（文字数） */
const LONG_ENOUGH = 8;
/** ページを開いている間に出す回数。なぞるたびに出ると、仕掛けだと分かってしまう */
const MOST = 4;
/** 用があって写す所と、うさぎの言葉には出さない */
const PLAIN = '#contact, #logo-stage, #ending, input, textarea, [data-shut], .omote-voice';

let shown = 0;
onFreshStart(() => { shown = 0; });

/** なぞっている所の終わりの位置。後ろから前へなぞっているときと、出せない所では null */
function endOf(selection: Selection) {
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
  if (!anchorNode || !focusNode || focusNode.nodeType !== Node.TEXT_NODE || !selection.rangeCount) return null;
  const order = anchorNode.compareDocumentPosition(focusNode);
  if (anchorNode === focusNode ? focusOffset <= anchorOffset : !(order & Node.DOCUMENT_POSITION_FOLLOWING)) return null;
  const parent = focusNode.parentElement!;
  if (parent.closest(PLAIN) || anchorNode.parentElement?.closest(PLAIN)) return null;
  const rects = selection.getRangeAt(0).getClientRects();
  const last = rects[rects.length - 1];
  return last && { parent, x: last.right, y: last.top, height: last.height };
}

/**
 * 文字をなぞっている間、選んだ所の続きに、書いた覚えのない一文が混ざる。ボタンを離すと消えて、写しても入らない。
 * 本物の選択と見分けがつかないよう、同じ色・同じ書体で、続きの文字の上に重ねる。
 * eager（名前を探しているか、明かりが割れたあと）か、鍵のかかった項目に触れた人にだけ起こす。指で選ぶ端末と、動きを減らす設定では起こさない。
 */
export function useSelectionGhost(rootRef: RefObject<HTMLElement | null>, { active, eager, locale }: { active: boolean; eager: boolean; locale: Locale }) {
  useEffect(() => {
    const root = rootRef.current;
    if (!active || !root || isCalm()) return;
    const nextLine = createBag(SELECTED[locale]);
    let ghost: HTMLElement | null = null;
    let dragging = false;
    /** 1 回なぞる間に、出すのは 1 回まで */
    let tried = false;

    const clear = () => {
      ghost?.remove();
      ghost = null;
    };
    const place = () => {
      const selection = window.getSelection();
      if (!dragging || !selection) return clear();
      const end = endOf(selection);
      if (!end || selection.toString().trim().length < LONG_ENOUGH) return clear();
      if (!ghost) {
        if (tried || shown >= MOST || !(eager || dreadNow() > 0)) return;
        ghost = document.createElement('span');
        ghost.className = 'omote-selected';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.textContent = nextLine();
        root.append(ghost);
      }
      const { font, letterSpacing } = getComputedStyle(end.parent);
      Object.assign(ghost.style, { font, letterSpacing, left: `${end.x}px`, top: `${end.y}px`, height: `${end.height}px`, lineHeight: `${end.height}px` });
      // 行の終わりからはみ出すなら、もう少し手前をなぞるまで待つ。
      const edge = (end.parent.closest('p, li, h3, dd, td, div') ?? end.parent).getBoundingClientRect().right;
      if (end.x + ghost.offsetWidth > edge) return clear();
      if (!tried) {
        tried = true;
        shown += 1;
        director.note('slight');
      }
    };
    const down = ({ pointerType, button }: PointerEvent) => {
      dragging = pointerType === 'mouse' && button === 0;
      tried = false;
    };
    const up = () => {
      dragging = false;
      clear();
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('selectionchange', place);
    window.addEventListener('pointerup', up);
    window.addEventListener('blur', up);
    window.addEventListener('scroll', clear, { passive: true, capture: true });
    return () => {
      clear();
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('selectionchange', place);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('blur', up);
      window.removeEventListener('scroll', clear, { capture: true });
    };
  }, [rootRef, active, eager, locale]);
}
