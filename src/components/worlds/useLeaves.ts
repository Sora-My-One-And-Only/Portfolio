import { useEffect, useRef, type KeyboardEvent } from 'react';

/** 長い一覧の、いま見せている組。番号は 0 から。並びの from 番から to の手前までが、この組に入る */
export interface Leaves { page: number; pages: number; from: number; to: number; turn: (page: number) => void }

/**
 * 長い一覧を、size 件ずつの組に分けて、1 組ずつ見せる。いまの組は、選んでいるもの（index）から決まり、
 * 組を送ると、その組の先頭が選ばれる（一覧と、となりに出ている中身を食い違わせないため）。
 * マウスのホイールでは送らない：ページを下りていく人が、一覧の上で引っかかる。
 * list を並びの要素に付けておくと、矢印キーで組をまたいだときに、焦点が次の行へ付いていく
 */
export function useLeaves<T extends HTMLElement>(count: number, size: number, index: number, pick: (i: number) => void) {
  const list = useRef<T>(null), follow = useRef(false), pages = Math.max(1, Math.ceil(count / size)), page = Math.min(pages - 1, Math.floor(index / size)), from = page * size;
  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    list.current?.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true });
  }, [index]);
  const leaves: Leaves = { page, pages, from, to: Math.min(count, from + size), turn: to => { if (to >= 0 && to < pages && to !== page) pick(to * size); } };
  /** 上下の矢印で 1 行ずつ、左右の矢印で 1 組ずつ */
  const keys = (event: KeyboardEvent) => {
    const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -size, ArrowRight: size }[event.key];
    if (!by || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const next = Math.min(count - 1, Math.max(0, index + by));
    if (next !== index) { follow.current = true; pick(next); }
  };
  return { ...leaves, leaves, list, keys };
}
