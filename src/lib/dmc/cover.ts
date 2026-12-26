import { cut, type Cut } from './cuts';

/** 剣の走ったあとが広がって、画面をふさぐまで（ミリ秒）と、黒い板が切れて、飛び去るまで */
export const SHUT_MS = 440;
const OPEN_MS = 620, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x: number) => Math.max(0, Math.min(1, x));
let cover: HTMLCanvasElement | null = null, frame = 0, shut = false, born = 0, opens = 0, home = false, split: Cut | null = null;
/** 5 本の太刀筋：向き（度）・まん中からのずれ（高さに対する割合）・走り出す時刻 */
const STROKES = [[27, 0.04, 0], [-41, -0.18, 0.10], [68, 0.34, 0.18], [8, -0.36, 0.26], [-63, 0.30, 0.32]];

/** 板の面：ほとんど黒の鋼。左上だけ、わずかに明るい */
function face(pen: CanvasRenderingContext2D, w: number, h: number) { const g = pen.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#171d29'); g.addColorStop(0.35, '#0b0e15'); g.addColorStop(1, '#07090e'); return g; }
function strike(pen: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const far = Math.hypot(w, h); STROKES.forEach(([deg, off, start], i) => {
    const a = (home ? -1 : 1) * deg * Math.PI / 180, k = clamp((t - start) / 0.24), grow = clamp((t - start - 0.16) / (0.98 - start - 0.16)), wide = far * 0.60 * grow ** 2.6 + (k > 0 ? 1.5 : 0); if (k <= 0) return; const back = i % 2 ? -1 : 1, head = (1 - (1 - k) ** 2) * far * 1.3 - far * 0.65;
    pen.save(); pen.translate(w / 2 - Math.sin(a) * off * h, h / 2 - Math.cos(a) * off * h); pen.rotate(-a); pen.scale(back, 1); pen.fillStyle = '#080a10'; pen.beginPath(); pen.moveTo(-far * 0.65, 0); pen.lineTo(head - far * 0.2, -wide / 2); pen.lineTo(head, 0); pen.lineTo(head - far * 0.2, wide / 2); pen.closePath(); pen.fill();
    // 走る刃の光。広がり始めたら、縁だけに残って、消える
    const glow = 1 - clamp((t - start - 0.22) / 0.4); if (glow > 0) { const g = pen.createLinearGradient(-far * 0.65, 0, head, 0); g.addColorStop(0, 'rgba(255,60,70,0)'); g.addColorStop(0.72, `rgba(255,70,76,${0.55 * glow})`); g.addColorStop(1, `rgba(236,244,255,${0.95 * glow})`); pen.strokeStyle = g; pen.lineWidth = 2.2; for (const s of [-1, 1]) { pen.beginPath(); pen.moveTo(-far * 0.65, 0); pen.lineTo(head - far * 0.2, s * wide / 2); pen.lineTo(head, 0); pen.stroke(); } } pen.restore();
  }); if (t > 0.9) { pen.globalAlpha = clamp((t - 0.9) / 0.1); pen.fillStyle = face(pen, w, h); pen.fillRect(0, 0, w, h); pen.globalAlpha = 1; }
}
function fly(pen: CanvasRenderingContext2D, w: number, h: number, t: number) {
  split ??= cut(home ? 0 : 1, w, h); const f = 0.05 + 0.92 * t, g = face(pen, w, h); split.pieces.forEach(({ poly, mid }, i) => { const { x, y, turn } = split!.move(i, f); pen.save(); pen.translate(mid[0] + x, mid[1] + y); pen.rotate(turn); pen.translate(-mid[0], -mid[1]); pen.beginPath(); poly.forEach(([u, v], k) => (k ? pen.lineTo(u, v) : pen.moveTo(u, v))); pen.closePath(); pen.fillStyle = g; pen.fill(); pen.lineWidth = 2; pen.strokeStyle = `rgba(255,96,84,${0.9 * (1 - t) * clamp(t * 12)})`; pen.stroke(); pen.restore(); });
  split.lines.forEach(({ a, b, start }) => { const k = clamp((f - start) / 0.075), out = 1 - clamp((f - start - 0.10) / 0.10); if (out <= 0 || k <= 0) return; pen.lineWidth = 2.4; pen.strokeStyle = `rgba(236,244,255,${0.9 * out})`; pen.beginPath(); pen.moveTo(...a); pen.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); pen.stroke(); });
}
function paint() {
  frame = requestAnimationFrame(paint); if (!cover) return; const now = performance.now(); born ||= now; const t = clamp((now - born) / SHUT_MS), pen = cover.getContext('2d')!, [w, h] = [cover.width, cover.height]; if (opens < 0 && t >= 1) opens = now; const out = opens > 0 ? (now - opens) / OPEN_MS : 0; if (out >= 1) return drop(); pen.clearRect(0, 0, w, h); if (out > 0) fly(pen, w, h, out); else strike(pen, w, h, t);
}
function drop() { cancelAnimationFrame(frame); cover?.remove(); cover = null; shut = false; opens = 0; born = 0; split = null; }
/** ページの切り替え：5 本の太刀筋が、黒く広がって画面をふさぎ、その黒い板を、もう一度切り払うと、次のページが見える */
export const blackPlate = {
  falling: () => shut,
  shut(back: boolean) { drop(); if (calm) return; shut = true; home = back; cover = document.createElement('canvas'); cover.className = 'dm-cover'; cover.setAttribute('aria-hidden', 'true'); const k = Math.min(1, 1700 / innerWidth) * Math.min(1.5, devicePixelRatio || 1); cover.width = Math.round(innerWidth * k); cover.height = Math.round(innerHeight * k); document.body.append(cover); paint(); },
  open() { shut = false; if (cover) opens = -1; },
  drop,
};
