/** 板で、画面をふさぎきるまで（ミリ秒） */
export const SHUT_MS = 620;
/** 板が砕けて、次のページが見えるまで */
const CLEAR_MS = 720;
/** 打ちつける板（真ん中の 1 枚は黄色）と、鋼の板の絵。場面のほうが、模型から起こして渡す。届くまでは、同じ形の、色だけの板になる */
export const boardArt: { planks: HTMLCanvasElement[]; steel: HTMLCanvasElement | null } = { planks: [], steel: null };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.max(0, Math.min(1, x)), dice = (n: number, salt: number) => { const v = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); }, ramp = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let cover: HTMLCanvasElement | null = null, frame = 0, shut = false, born = 0, opens = 0, back = false;
const ROWS = 8;
/** 1 枚ずつの板：横の列（最後の 2 枚は、ばってんの黄色い板）・傾き・打たれる時刻・割れる所 */
const NAILED = [...Array.from({ length: ROWS }, (_, i) => ({ row: i, tilt: 0.05 * (dice(i, 1) - 0.5), at: [0.30, 0.02, 0.46, 0.14, 0.58, 0.22, 0.40, 0.52][i], art: i % 2 ? 2 : 0, cross: 0, split: 0.34 + 0.32 * dice(i, 3) })), { row: 3.5, tilt: 0.42, at: 0.64, art: 1, cross: 1, split: 0.5 }, { row: 3.5, tilt: -0.42, at: 0.74, art: 1, cross: 1, split: 0.5 }];

function planks(pen: CanvasRenderingContext2D, w: number, h: number, t: number, out: number) {
  const [hx, hy] = [w / 2, h * 0.5], big = Math.max(w, h * 1.2), high = h / ROWS * 1.24, jolt = t > 0 && out === 0 ? NAILED.reduce((sum, one) => sum + Math.max(0, 1 - Math.abs(t - one.at - 0.17) * 26), 0) : 0; pen.translate(0, jolt * 3);
  NAILED.forEach(({ row, tilt, at, art, cross, split }, i) => {
    const k = clamp((t - at) / 0.20); if (k <= 0) return; const near = 1 + 1.5 * (1 - k) ** 2, long = cross ? Math.hypot(w, h) * 1.05 : big * 1.16, thick = cross ? high * 0.86 : high * 1.02, slope = cross ? Math.sign(tilt) * Math.atan2(h, w) * 0.86 : tilt, y = (row + 0.5) * h / ROWS + (cross ? 0 : (dice(i, 5) - 0.5) * high * 0.10), image = boardArt.planks[art];
    // 2 つに割れて、回りながら、手前へ飛んでいく
    for (const half of out > 0 ? [0, 1] : [2]) {
      const [a, b] = half === 0 ? [0, split] : half === 1 ? [split, 1] : [0, 1], mid = ((a + b) / 2 - 0.5) * long, x0 = hx + Math.cos(slope) * mid, y0 = y + Math.sin(slope) * mid, late = clamp((out - 0.05 * dice(i, 7)) / 0.95), far = Math.hypot(x0 - hx, y0 - hy) || 1, push = late * (1.1 + 1.2 * dice(i * 2 + half, 9)) * big * 0.62, dx = (x0 - hx) / far * push + (half ? 1 : -1) * late * w * 0.22, dy = (y0 - hy) / far * push * 0.8 + late * late * h * 0.95 - late * h * 0.12, scale = near * (1 + 1.1 * late), spin = slope + (half ? 1 : -1) * late * (1.1 + 1.6 * dice(i * 2 + half, 11));
      pen.save(); pen.globalAlpha = Math.min(1, k * 4) * (1 - ramp(0.72, 1, late)); pen.translate(x0 + dx, y0 + dy); pen.rotate(spin); pen.scale(scale, scale); pen.shadowColor = 'rgb(3 7 12 / 0.55)'; pen.shadowBlur = 10; pen.shadowOffsetY = 5; const piece = (b - a) * long;
      if (image) pen.drawImage(image, a * image.width, 0, (b - a) * image.width, image.height, -piece / 2, -thick / 2, piece, thick); else { pen.fillStyle = art === 1 ? '#e8a526' : ['#6f6253', '#6f6253', '#7d6f5e'][art]; pen.fillRect(-piece / 2, -thick / 2, piece, thick * 0.92); } pen.restore();
    }
  });
}
/** 戻るとき：鋼の板が、両側から 2 枚ずつ繰り出してきて、真ん中で合わさる */
function plates(pen: CanvasRenderingContext2D, w: number, h: number, t: number, out: number) {
  const k = Math.min(1, t / 0.86), close = (1 - (1 - k) ** 2.4) * (1 - ramp(0.04, 0.86, out)), wide = w * 0.28, image = boardArt.steel;
  // 内側の板が先に走り、外側の板は、半分の速さで追いかける。左を描いて、右は裏返す
  for (const s of [1, -1]) { pen.setTransform(s, 0, 0, 1, s < 0 ? w : 0, 0); for (const step of [1, 0]) { const x = -wide + close * (step ? w * 0.5 : w * 0.26); pen.shadowColor = 'rgb(2 6 12 / 0.6)'; pen.shadowBlur = 16; if (image) pen.drawImage(image, x, -h * 0.02, wide * 1.01, h * 1.04); else { pen.fillStyle = step ? '#465a6a' : '#3d4f5e'; pen.fillRect(x, 0, wide * 1.01, h); } } }
}
function paint() {
  frame = requestAnimationFrame(paint); if (!cover) return; const pen = cover.getContext('2d')!, now = performance.now(), t = (now - born) / SHUT_MS, out = opens ? (now - opens) / CLEAR_MS : 0; if (out >= 1) return drop();
  const [w, h] = [cover.width, cover.height]; pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalAlpha = 1; pen.clearRect(0, 0, w, h);
  // 板のすきまは、暗い
  const dark = ramp(0.35, 0.95, t) * (1 - ramp(0, back ? 0.05 : 0.16, out)); if (dark > 0) { pen.globalAlpha = dark; pen.fillStyle = '#0a1017'; pen.fillRect(0, 0, w, h); pen.globalAlpha = 1; }
  if (back) plates(pen, w, h, t, out); else planks(pen, w, h, t, out);
}
function drop() { cancelAnimationFrame(frame); cover?.remove(); cover = null; shut = false; opens = 0; }
/** ページの切り替え：板が 1 枚ずつ打ちつけられて、画面をふさぐ。最後の 1 枚を打つと、真ん中から砕けて、次のページが見える。戻るときは、鋼の板が、両側から閉まって、また開く */
export const boards = {
  falling: () => shut,
  shut(home: boolean) { drop(); if (calm) return; shut = true; back = home; born = performance.now(); cover = document.createElement('canvas'); cover.className = 'sg-cover'; cover.setAttribute('aria-hidden', 'true'); const scale = Math.min(1, 1500 / innerWidth); cover.width = Math.round(innerWidth * scale); cover.height = Math.round(innerHeight * scale); document.body.append(cover); paint(); },
  open() { shut = false; if (cover) opens = performance.now(); },
  drop,
};
