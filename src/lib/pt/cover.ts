import wallUrl from '../../assets/worlds/pt/end-wall.webp?url';
import leavesUrl from '../../assets/worlds/pt/leaves.webp?url';
import { clamp, mix, ramp } from '../stage/maths';
import outline from '../stage/pt/door.json';

/** 戸が閉まりきるまで・次のページで、開ききるまで（ミリ秒） */
export const SHUT_MS = 520;
const OPEN_MS = 720, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, BLACK = '#0b0a08';
/**
 * 絵の寸法（m）。どちらも、廊下の模型から描いたもの（描くのは scripts/bake/pt-wall.js）。壁の絵は、真ん中が、床から 1.2 m の、5.2 m 四方。戸の絵の場所は、その中の割合。
 * 戸は、壁より少し奥に付いているので、同じ 1 m が、少しだけ小さく写っている（BEHIND）
 */
const SPAN = 5.2, MIDDLE = 1.2, LEAVES = [0.33267, 0.242, 0.66733, 0.72333], BEHIND = 0.9668, HINGE = 0.89, EYE = 1.36, /** 見ている所までの距離 */ FAR = 3.6, WIDEST = 1.5, STRIPS = 36;
/** ページが替わる前に、読みこんでおく */
let art: { wall: HTMLImageElement; leaves: HTMLImageElement } | null = null, dim: HTMLCanvasElement | null = null;
const load = (src: string) => { const one = new Image(); one.decoding = 'async'; one.src = src; return one; }, there = (one: HTMLImageElement) => one.complete && one.naturalWidth > 0;
export function ready() { art ??= { wall: load(wallUrl), leaves: load(leavesUrl) }; }
/** 灯りの届かない所の戸（開いて、横を向いた戸に重ねる） */
function shaded(from: HTMLImageElement) { if (dim) return dim; const one = document.createElement('canvas'); [one.width, one.height] = [from.naturalWidth, from.naturalHeight]; const p = one.getContext('2d')!; p.drawImage(from, 0, 0); p.globalCompositeOperation = 'source-atop'; p.fillStyle = BLACK; p.fillRect(0, 0, one.width, one.height); return (dim = one); }

/**
 * ページが替わる間の幕：いまのページを、うさぎの戸口の向こうに残して、後ずさりする。両開きの戸が閉まり、また開くと、向こうは、次のページになっている。
 * この世界では、どこへ行くのも、同じ戸をくぐること
 */
function doorway() {
  let pen: CanvasRenderingContext2D | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, phase: 'shut' | 'held' | 'open' = 'shut', start = 0, asked = false, [W, H] = [0, 0];
  /** back は、戸から離れた割合（0 で、戸口が窓より大きい。1 で、戸の全体が見える）、turn は、戸の開き（ラジアン） */
  function paint(p: CanvasRenderingContext2D, back: number, turn: number) {
    const near = Math.max(W / 1.42, H / 1.32), rest = Math.min(H / 3.15, W / 2.36), m = near * (rest / near) ** back, look = mix(0.71, 1.27, back), side = SPAN * m, at = (y: number) => H / 2 - (y - look) * m; p.clearRect(0, 0, W, H);
    const pics = art; if (!pics || !there(pics.wall) || !there(pics.leaves)) { p.globalAlpha = clamp(back * 1.4 - turn * 0.3); p.fillStyle = BLACK; p.fillRect(0, 0, W, H); p.globalAlpha = 1; return; }
    if (turn < WIDEST) {
      const { leaves } = pics, [w, h] = [leaves.naturalWidth, leaves.naturalHeight], high = (LEAVES[3] - LEAVES[1]) * SPAN, head = MIDDLE + (0.5 - LEAVES[1]) * SPAN, half = ((LEAVES[2] - LEAVES[0]) / 2) * SPAN, edge = HINGE * BEHIND, [c, s] = [Math.cos(turn), Math.sin(turn)], dark = shaded(leaves), k = (far: number) => FAR / (FAR + far * s), x = (far: number) => (edge - far * c) * k(far) * m;
      // 戸と枠の間：戸口の内側の、暗い厚み（これがないと、閉まっても、すき間から向こうのページが見える）
      p.beginPath(); outline.forEach(([ax, ay]) => p.lineTo(W / 2 + ax * m, at(ay))); p.lineWidth = 0.13 * m; p.lineJoin = 'round'; p.strokeStyle = BLACK; p.stroke();
      for (const way of [-1, 1]) for (let i = 0; i < STRIPS; i++) {
        const [a, b] = [edge - half + (half * i) / STRIPS, edge - half + (half * (i + 1)) / STRIPS], [l, r] = [x(Math.max(0, b)), x(Math.max(0, a))]; if (r - l < 0.05) continue;
        const size = k((a + b) / 2), top = at(EYE + (head - EYE) * size), from = way < 0 ? (w / 2) * (i / STRIPS) : w - (w / 2) * ((i + 1) / STRIPS), to = way < 0 ? W / 2 - r : W / 2 + l; p.drawImage(leaves, from, 0, w / 2 / STRIPS, h, to - 0.4, top, r - l + 0.8, high * size * m); const shade = 0.86 * ramp(0.05, 1.25, turn); if (shade > 0.01) { p.globalAlpha = shade; p.drawImage(dark, from, 0, w / 2 / STRIPS, h, to - 0.4, top, r - l + 0.8, high * size * m); p.globalAlpha = 1; }
      }
      // 丸い窓の灯りの、にじみ
      const lit = 0.34 * (1 - ramp(0, 0.7, turn)); if (lit > 0.01) { p.globalCompositeOperation = 'lighter'; for (const way of [-1, 1]) { const [cx, cy, r] = [W / 2 + way * 0.409 * BEHIND * m, at(1.03), 0.56 * m], glow = p.createRadialGradient(cx, cy, 0, cx, cy, r); glow.addColorStop(0, `rgb(255 176 66 / ${lit})`); glow.addColorStop(1, 'rgb(255 140 40 / 0)'); p.fillStyle = glow; p.fillRect(cx - r, cy - r, r * 2, r * 2); } p.globalCompositeOperation = 'source-over'; }
    }
    const [l, t] = [W / 2 - side / 2, at(MIDDLE) - side / 2]; p.fillStyle = BLACK; if (l > 0) { p.fillRect(0, 0, l + 1, H); p.fillRect(W - l - 1, 0, l + 1, H); } if (t > 0) p.fillRect(0, 0, W, t + 1); if (t + side < H) p.fillRect(0, t + side - 1, W, H - t - side + 1); p.drawImage(pics.wall, l, t, side, side);
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); const p = pen; if (!p) return; if (!start) start = now; // 時計は、はじめて描いたコマから
    if (phase === 'shut') { const k = clamp((now - start) / SHUT_MS), swing = clamp((k - 0.26) / 0.66); paint(p, 1 - (1 - k) ** 2.7, WIDEST * (1 - swing ** 1.7) + 0.035 * Math.sin(ramp(0.92, 1, k) * Math.PI)); if (k >= 1) phase = 'held'; return; }
    if (phase === 'held') { if (asked) { phase = 'open'; start = now; } return; }
    const k = (now - start) / OPEN_MS; if (k >= 1) return drop(); paint(p, 1 - clamp((k - 0.16) / 0.84) ** 1.9, WIDEST * ramp(0.02, 0.70, k));
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; asked = false; start = 0; phase = 'shut'; }
  return {
    /** 前のページが、まだ見えている間は true */ falling: () => !!canvas && phase === 'shut',
    shut() { drop(); if (calm()) return; ready(); const k = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1.6e6 / (innerWidth * innerHeight))); [W, H] = [innerWidth, innerHeight]; canvas = Object.assign(document.createElement('canvas'), { className: 'hw-cover-door', width: Math.round(W * k), height: Math.round(H * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; pen.scale(k, k); pen.imageSmoothingQuality = 'high'; document.body.append(canvas); raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop, calm,
  };
}
export const gate = doorway();
