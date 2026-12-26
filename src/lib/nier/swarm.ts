/** 画面をおおい終わるまでと、消え終わるまで（ミリ秒） */
export const FILL_MS = 400, CLEAR_MS = 480;
/** 4×4 の決まった順。ばらばらに見えて、いつも同じ並びになる（標志の方眼と同じ表） */
export const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const orderAt = (i: number, j: number) => ORDER[(i & 3) + 4 * (j & 3)] / 16;
const TINTS = ['#45413a', '#5d5849', '#b5ae99', '#d8d3be'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let last: { x: number; y: number } | null = null;
// 押した所から広げるために、最後に押した場所を覚えておく。キーボードで押したときは、その部品の真ん中
addEventListener('click', event => {
  const box = (event.target as Element | null)?.closest?.('a, button')?.getBoundingClientRect();
  last = event.detail && event.clientX ? { x: event.clientX, y: event.clientY } : box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
}, true);

let sheet: HTMLCanvasElement | null = null, raf = 0;
function run(ms: number, paint: (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, at: number, tone: number) => void, done?: () => void) {
  cancelAnimationFrame(raf);
  const canvas = sheet!, ctx = canvas.getContext('2d')!, w = canvas.width = innerWidth, h = canvas.height = innerHeight, s = Math.max(22, Math.round(Math.max(w, h) / 40));
  const { x: hx, y: hy } = last ?? { x: w / 2, y: h / 2 }, far = Math.hypot(Math.max(hx, w - hx), Math.max(hy, h - hy)), begun = performance.now();
  const frame = (now: number) => {
    const at = Math.min(1, (now - begun) / ms);
    ctx.clearRect(0, 0, w, h);
    for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) {
      const wait = Math.hypot((i + 0.5) * s - hx, (j + 0.5) * s - hy) / far * 0.56 + orderAt(i, j) * 0.24;
      paint(ctx, i * s, j * s, s, (at - wait) / 0.2, (i * 7 + j * 13) % 5);
    }
    if (at < 1) raf = requestAnimationFrame(frame); else done?.();
  };
  frame(begun);
}
/** 1 升は、半分の大きさで現れてから、いっぱいになる */
const square = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, big: number, tint: string) => { const r = Math.round(s * big); ctx.fillStyle = tint; ctx.fillRect(x + (s - r) / 2, y + (s - r) / 2, r, r); };

/** ページの切り替え：押した所から、方形の群れが画面を食べていき、次のページの上で、また 1 升ずつ退いていく */
export const swarm = {
  fill() {
    if (calm) return;
    if (!sheet) { sheet = document.createElement('canvas'); sheet.className = 'ni-swarm'; sheet.setAttribute('aria-hidden', 'true'); document.body.append(sheet); }
    run(FILL_MS, (ctx, x, y, s, at, tone) => { if (at > 0) square(ctx, x, y, s, at < 0.34 ? 0.5 : 1, at < 0.7 ? TINTS[tone ? 0 : 1] : at < 1 ? TINTS[2] : TINTS[3]); });
  },
  clear() {
    if (!sheet) return;
    run(CLEAR_MS, (ctx, x, y, s, at, tone) => { if (at < 1) square(ctx, x, y, s, at < 0 ? 1 : at < 0.5 ? 0.6 : 0.3, at < 0 ? TINTS[3] : TINTS[tone ? 2 : 1]); }, swarm.drop);
  },
  drop() { cancelAnimationFrame(raf); sheet?.remove(); sheet = null; },
};
