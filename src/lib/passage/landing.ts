import { useSyncExternalStore } from 'react';
import { MARK } from '../mark-shape';

/**
 * 道のりを飛んできたうさぎと、着いたページの標志を、同じ 1 羽に見せるための受け渡し。
 * うさぎが降りるまでページの標志を隠しておき、ぴったり重なった所で入れ替える。
 * （隠さずに開くと、飛んでいたうさぎが途中で消え、別の標志がはじめからそこにあったように見える）
 */
let awaited = false;
const watchers = new Set<() => void>();
const turn = (next: boolean) => {
  if (awaited === next) return;
  awaited = next;
  watchers.forEach(call => call());
};

export const landing = {
  /** うさぎが飛んでいる。ページの標志を隠す */
  expect: () => turn(true),
  /** 降りた。ページの標志を出す */
  touch: () => turn(false),
  awaited: () => awaited,
};

const watch = (call: () => void) => {
  watchers.add(call);
  return () => { watchers.delete(call); };
};
/** うさぎがまだ飛んでいるか。標志を隠して待つ部品が読む */
export const useLanding = () => useSyncExternalStore(watch, landing.awaited);

/** 降りる所：標志の六角形の真ん中（画面の真ん中を 0、高さの半分を 1、上を正とする）と、六角形の大きさ */
export interface Seat { x: number; y: number; ring: number; /** 宇宙の入口の標志か。いつものサイトの表紙なら false */ gate: boolean }

/** 六角形の真ん中から頂点までの長さ（120 の升目で） */
const RING = 53;
/** 画布に描いた標志は、下に名前が入るので、ひと回り大きく、六角形は真ん中より上にある（lib/ident の升目） */
const DRAWN = { side: 192, rise: 25 };

/** 入口か、いつものサイトの表紙の標志が、画布に描いたものなら、その画布（平らな組の表紙は SVG なので null） */
export const seatCanvas = () => document.querySelector<HTMLCanvasElement>(':is([data-seat="gate"], [data-seat="cover"]) canvas');

/** いまのページで、標志がどこに見えているか。画面の外にあるときや、標志のないページでは null */
export function seatOn(screen: HTMLElement): Seat | null {
  const mark = document.querySelector<HTMLElement>('[data-seat]');
  if (!mark) return null;
  const [box, whole] = [mark.getBoundingClientRect(), screen.getBoundingClientRect()];
  if (!box.width || !whole.height || box.bottom < 0 || box.top > whole.height) return null;
  const gate = mark.dataset.seat === 'gate';
  const rise = gate || seatCanvas() ? DRAWN.rise : 0;
  const unit = box.width / (rise ? DRAWN.side : MARK) / (whole.height / 2);
  return {
    x: (box.left + box.width / 2 - whole.left - whole.width / 2) / (whole.height / 2),
    y: (whole.top + whole.height / 2 - box.top - box.height / 2) / (whole.height / 2) + rise * unit,
    ring: RING * unit,
    gate,
  };
}
