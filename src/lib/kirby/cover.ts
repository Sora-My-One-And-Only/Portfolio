import mochiUrl from '../../assets/worlds/kirby/mochi.webp?url';
import { clamp, mix, ramp } from '../stage/maths';

/** 口が窓をふさぎきるまで・向こうで開ききるまで（ミリ秒） */
export const SHUT_MS = 480;
const OPEN_MS = 580, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** もちの絵の 1 コマ（px）と、その中での、開いた口のまんなかと大きさの半分（コマの幅を 1 とする） */
const CELL = 512, MOUTH = { y: 0.05, w: 0.185, h: 0.15 };
/** 口の中から見た、くちびるの色。穴の縁の明るい所から、皮の丸みに沿って、かげっていく */
const LIP = [[255, 250, 240], [246, 226, 195], [230, 196, 154], [212, 167, 124]];

/** もちの絵。ページが替わる前に、読みこんでおく */
let art: HTMLImageElement | null = null;
export function ready() { if (art) return; art = new Image(); art.decoding = 'async'; art.src = mochiUrl; }

/**
 * ページが替わる間の幕：もちが、見ている人へ飛びついて、窓ごと、ひと口で含む。向こうのページで、口の中から、外が開けて見える。
 * 表紙へ帰るときは、その逆：口がしぼんで閉じ、開けて見ると、もちが、跳ねながら遠ざかっていく
 */
function mouthful() {
  let pen: CanvasRenderingContext2D | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, phase: 'shut' | 'held' | 'open' = 'shut', start = 0, asked = false, back = false, [W, H] = [0, 0];
  /** 角の丸い、口の形。w・h は半分の大きさ、sway は、ぷるんとした揺れ */
  function lips(p: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sway: number) {
    const bend = 0.86, [a, b] = [w * (1 + sway), h * (1 - sway)]; p.beginPath(); p.moveTo(x - a, y);
    p.bezierCurveTo(x - a, y - b * bend, x - a * bend, y - b, x, y - b); p.bezierCurveTo(x + a * bend, y - b, x + a, y - b * bend, x + a, y); p.bezierCurveTo(x + a, y + b * bend, x + a * bend, y + b, x, y + b); p.bezierCurveTo(x - a * bend, y + b, x - a, y + b * bend, x - a, y); p.closePath();
  }
  /** 口の中の、暗いあたたかさ。light は、外の光が、皮を透かして届く度合い */
  function throat(p: CanvasRenderingContext2D, light: number) {
    const far = Math.hypot(W, H) * 0.62, g = p.createRadialGradient(W / 2, H * 0.52, 0, W / 2, H * 0.52, far); [[0, 168, 74, 52], [0.45, 118, 44, 32], [1, 62, 20, 16]].forEach(([at, r, v, b]) => g.addColorStop(at, `rgb(${Math.round(r * (0.62 + 0.5 * light))} ${Math.round(v * (0.62 + 0.5 * light))} ${Math.round(b * (0.62 + 0.5 * light))})`)); p.fillStyle = g; p.fillRect(0, 0, W, H);
  }
  /** 外から：k が 0 で画面の下、1 で、口が窓より大きい */
  function outside(p: CanvasRenderingContext2D, k: number) {
    const small = Math.min(H * 0.9, W * 1.3), big = Math.max(W / MOUTH.w, H / MOUTH.h) * 0.74, rush = clamp((k - 0.30) / 0.70), size = small * (big / small) ** (rush ** 1.7), rise = clamp(k / 0.42), y = mix(H + small * 0.36, H * 0.5, 1 - (1 - rise) ** 2) - H * 0.05 * Math.sin(rise * Math.PI), open = Math.round(ramp(0.16, 0.56, k) * 4), x = W / 2;
    const top = y - (0.5 + MOUTH.y * clamp(rush * 3)) * size, left = x - size / 2, squash = 1 + 0.10 * Math.sin(clamp((k - 0.10) / 0.3) * Math.PI);
    if (art?.complete && art.naturalWidth) p.drawImage(art, (open % 4) * CELL, Math.floor(open / 4) * CELL, CELL, CELL, left, top - size * (squash - 1) * 0.5, size, size * squash);
    // 近づくと、口の中が、窓いっぱいに広がる。絵のままだとぼけるので、のどの暗がりを、上から重ねていく
    const deep = art?.complete ? ramp(0.62, 0.94, k) : ramp(0.1, 0.6, k); if (deep > 0) { p.save(); const w = MOUTH.w * size * 0.90, h = MOUTH.h * size * 0.90; lips(p, x, y, art?.complete ? w : W * k * 1.2, art?.complete ? h : H * k * 1.2, 0); p.clip(); p.globalAlpha = deep; throat(p, 0.35); p.restore(); }
  }
  /** 中から：k が 0 で閉じていて、1 で、口が窓より大きく開いている */
  function inside(p: CanvasRenderingContext2D, k: number) {
    const e = k * k * (2.1 - 1.1 * k), w = mix(W * 0.05, W * 0.86, clamp(e * 1.25) ** 0.85), h = mix(0, H * 0.98, clamp(e * 1.12 - 0.02) ** 1.05), sway = 0.07 * Math.sin(k * 11) * (1 - k), x = W / 2, y = H * 0.52; throat(p, 0.2 + k); if (k <= 0) return;
    const thick = Math.min(W, H) * (0.015 + 0.12 * k) * clamp(k * 9), steps = 12; p.lineJoin = 'round'; for (const wide of [3.0, 2.7, 2.45, 2.2]) { lips(p, x, y, w, h, sway); p.lineWidth = thick * wide; p.strokeStyle = 'rgb(44 12 10 / 0.14)'; p.stroke(); } for (let i = steps; i >= 1; i--) { const f = (i / steps) * (LIP.length - 1), at = Math.min(LIP.length - 2, Math.floor(f)), c = LIP[at].map((v, q) => Math.round(mix(v, LIP[at + 1][q], f - at))); lips(p, x, y, w, h, sway); p.lineWidth = thick * 2 * (i / steps) ** 0.9; p.strokeStyle = `rgb(${c.join(' ')})`; p.stroke(); }
    p.globalCompositeOperation = 'destination-out'; lips(p, x, y, w, h, sway); p.fill(); p.globalCompositeOperation = 'source-over';
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); const p = pen; if (!p) return; if (!start) start = now; // 時計は、はじめて描いたコマから
    if (phase === 'shut') { const k = clamp((now - start) / SHUT_MS); p.clearRect(0, 0, W, H); if (back) inside(p, 1 - k); else outside(p, k); if (k >= 1) { phase = 'held'; p.clearRect(0, 0, W, H); throat(p, 0.3); } return; }
    if (phase === 'held') { if (asked) { phase = 'open'; start = now; } return; }
    const k = (now - start) / OPEN_MS; if (k >= 1) return drop(); p.clearRect(0, 0, W, H); if (back) outside(p, 1 - k); else inside(p, Math.max(0.001, k));
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; asked = false; start = 0; phase = 'shut'; }
  return {
    /** 前のページが、まだ見えている間は true */ falling: () => !!canvas && phase === 'shut',
    /** 次のページに替わったあと、開ききるまでは true */ coming: () => !!canvas && phase !== 'shut',
    /** away は、表紙へ帰るとき */
    shut(away = false) { drop(); if (calm()) return; ready(); back = away; const k = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1.6e6 / (innerWidth * innerHeight))); [W, H] = [innerWidth, innerHeight]; canvas = Object.assign(document.createElement('canvas'), { className: 'kb-cover', width: Math.round(W * k), height: Math.round(H * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; pen.scale(k, k); pen.imageSmoothingQuality = 'high'; document.body.append(canvas); raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop,
  };
}
export const gulp = mouthful();
