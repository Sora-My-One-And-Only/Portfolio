import { BPM } from './tempo';

/** この世界の、たった 1 つの時計。楼も、標題も、ボタンも、格子の現れ方も、みんなこの拍に乗る */
export const BEAT = 60 / BPM;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** いま何拍目か（小数は、拍の途中）。動きを減らす設定では、止まったまま */
export const beatAt = (now = performance.now()) => (calm.matches ? 0 : now / 1000 / BEAT);
/** いちばん近い次の区切り（div = 2 なら 8 分音符）が来る時刻（ms）。早すぎるときは、その次 */
export const landing = (div = 2, least = 0, now = performance.now()) => Math.ceil((now + least) / 1000 / BEAT * div - 0.001) / div * BEAT * 1000;
/** ちょうど拍の上か（前後 70 ms） */
export const onBeat = (now = performance.now()) => { const f = now / 1000 % BEAT; return Math.min(f, BEAT - f) < 0.07; };
/** 拍に合わせて動く CSS のアニメーション（名前が hf-beat で始まるもの）の始まりを、同じ時計にそろえる。画面の部品は、いつ現れても、同じ拍で動く */
export function inTime(root: Element | Document = document) { for (const one of (root instanceof Document ? root : root.ownerDocument).getAnimations()) if (one instanceof CSSAnimation && one.animationName.startsWith('hf-beat') && one.startTime !== 0) one.startTime = 0; }
