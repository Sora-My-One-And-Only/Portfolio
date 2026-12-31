import { BEAT, landing } from './beat';

/** 4 本の帯が窓をふさぎきるまで・切れて開ききるまで（ミリ秒） */
export const SHUT_MS = 430;
const OPEN_MS = 420, SLAM = 120, HUES = ['#ffd029', '#42d6f0', '#f42b3d', '#1a0f33'], DOTS = ['#ff951f', '#1d86d8', '#a3164f', '#3b1f78'], calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.min(1, Math.max(0, x));

/** ページが替わる間の幕：斜めの帯が 4 本、16 分音符で、左右から順に打ちこまれる。向こうで替わったら、斜めに断ち切られて、上下へ開く */
function strips() {
  let pen: CanvasRenderingContext2D | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, phase: 'shut' | 'held' | 'open' = 'shut', start = 0, hits: number[] = [], asked = false, [W, H] = [0, 0], full: HTMLCanvasElement | null = null;
  const LEAN = 0.16;
  /** 帯 1 本。k は 0 で外、1 で着いた所。網点は、帯の片側から寄せる */
  function strip(p: CanvasRenderingContext2D, i: number, k: number, ring: number) {
    const high = H / 4, skew = H * LEAN, side = i % 2 ? 1 : -1, e = 1 - (1 - k) ** 2, x = side * (1 - e) * (W + skew * 2) + side * ring * W * 0.012, y = i * high; p.save(); p.translate(x, 0); p.beginPath(); p.moveTo(-skew, y + high + skew * 0.5 + 2); p.lineTo(-skew, y + skew * 0.5 - 2); p.lineTo(W + skew, y - skew * 0.5 - 2); p.lineTo(W + skew, y + high - skew * 0.5 + 2); p.closePath(); p.fillStyle = HUES[i]; p.fill(); p.save(); p.clip(); p.fillStyle = DOTS[i];
    const step = Math.max(9, W / 92); p.beginPath(); for (let r = -4; r < high / step * 2 + 6; r++) for (let c = 0; c < W / step + 4; c++) { const px = c * step + (r % 2 ? step / 2 : 0) - step, py = y - skew * 0.5 + r * step / 2, t = clamp((side > 0 ? 1 - px / W : px / W) * 1.5 - 0.5), size = step * 0.52 * t; if (size > 0.6) { p.moveTo(px + size, py); p.arc(px, py, size, 0, 7); } } p.fill(); p.restore(); p.lineWidth = Math.max(4, W / 260); p.strokeStyle = '#1a0f33'; p.lineJoin = 'miter'; p.stroke(); p.restore();
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); if (!pen || !canvas) return;
    if (phase === 'shut') { pen.clearRect(0, 0, W, H); hits.forEach((at, i) => { const k = clamp(1 - (at - now) / SLAM), s = (now - at) / 1000; if (k > 0) strip(pen!, i, k, k >= 1 ? Math.exp(-s * 22) * Math.cos(s * 60) : 0); }); if (now >= hits[3] + 24) { phase = 'held'; full = document.createElement('canvas'); full.width = canvas.width; full.height = canvas.height; pen.clearRect(0, 0, W, H); HUES.forEach((_, i) => strip(pen!, i, 1, 0)); full.getContext('2d')!.drawImage(canvas, 0, 0); } return; }
    if (phase === 'held') { if (asked) { phase = 'open'; start = now; } return; }
    // 斜めに切れて、上と下へ
    const t = clamp((now - start) / OPEN_MS), e = t * t * (1.7 - 0.7 * t), rise = H * 0.34; if (t >= 1) return drop(); pen.clearRect(0, 0, W, H);
    for (const s of [-1, 1]) { pen.save(); pen.translate(s * -0.20 * W * e, s * 1.16 * H * e); pen.beginPath(); if (s < 0) { pen.moveTo(0, -4); pen.lineTo(W, -4); pen.lineTo(W, H / 2 - rise / 2); pen.lineTo(0, H / 2 + rise / 2); } else { pen.moveTo(0, H + 4); pen.lineTo(W, H + 4); pen.lineTo(W, H / 2 - rise / 2); pen.lineTo(0, H / 2 + rise / 2); } pen.closePath(); pen.save(); pen.clip(); pen.drawImage(full!, 0, 0, W, H); pen.restore(); pen.lineWidth = Math.max(5, W / 200); pen.strokeStyle = '#ffffff'; pen.beginPath(); pen.moveTo(0, H / 2 + rise / 2); pen.lineTo(W, H / 2 - rise / 2); pen.stroke(); pen.restore(); }
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); canvas = null; pen = null; full = null; asked = false; }
  return {
    /** 前のページが、まだ見えている間は true */ falling: () => !!canvas && phase === 'shut',
    /** 次のページに替わったあと、開ききるまでは true */ coming: () => !!canvas && phase !== 'shut',
    shut() { drop(); if (calm()) return; const k = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1.6e6 / (innerWidth * innerHeight))); [W, H] = [innerWidth, innerHeight]; canvas = Object.assign(document.createElement('canvas'), { className: 'hf-cover', width: Math.round(W * k), height: Math.round(H * k) }); canvas.setAttribute('aria-hidden', 'true'); pen = canvas.getContext('2d')!; pen.scale(k, k); document.body.append(canvas); const now = performance.now(), step = BEAT * 1000 / 4 * 0.72, first = Math.min(landing(4, 60, now), now + 110); hits = [0, 1, 2, 3].map(i => first + i * step); hits[3] = Math.min(hits[3], now + SHUT_MS - 26); phase = 'shut'; asked = false; raf = requestAnimationFrame(frame); },
    open() { asked = true; }, drop,
  };
}
export const slam = strips();
