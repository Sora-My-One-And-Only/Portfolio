/** この街の字。4×5 の枡の中を、太い線で折れて進む、ここだけの字（どの国の字でも、どのゲームの字でもない） */
const GLYPHS = ['M0 0H4V5M4 2.6H1.6', 'M0 5V0H4M1.7 2.4H4V5', 'M0 0V5H4V2.4H1.8', 'M0 1.6H4M2 0V3.4M0 5H4V3.4', 'M4 0H0V2.4H4V5H0M2 2.4V5', 'M0 5L2 0L4 5M2 3.1V5', 'M0 0V5M0 2.5H4V0M4 5V3.9', 'M0 0H4V5H0V2.6H2.2', 'M0 5H4V0M0 0V2.6H4', 'M2 0V2.6M0 0V5H4V0', 'M0 1H4M2 1V5M0 5V3.2M4 5V3.2', 'M0 0L3 2.5L0 5M4 0V5', 'M0 5V1.5L2 0L4 1.5V5M1.7 3H2.3', 'M0 0H1.7V5H0M3.4 0H4V5H3.4', 'M0 0H4M0 2.5H4M0 5H4M4 0V2.5M0 2.5V5', 'M0 0V3H4M4 0V5H1.6', 'M2 0L0 2.5L2 5L4 2.5Z', 'M0 0H4V2H0ZM2 2V5'];
/** 1 語を、傾けて書く。size は字の高さ */
export function scrawl(pen: CanvasRenderingContext2D, seed: number, many: number, x: number, y: number, size: number, ink: string, fat = 1.15) {
  const k = size / 5; pen.save(); pen.translate(x, y); pen.strokeStyle = ink; pen.lineCap = 'square'; pen.lineJoin = 'miter'; pen.miterLimit = 3; let at = 0;
  for (let i = 0; i < many; i++) { const g = GLYPHS[(seed * 7 + i * (5 + seed % 3)) % GLYPHS.length], s = 0.9 + 0.2 * ((seed + i * 3) % 4) / 3; pen.save(); pen.translate(at, (1 - s) * size); pen.transform(k * s, 0, -0.12 * k * s, k * s, 0, 0); pen.lineWidth = fat; pen.stroke(new Path2D(g)); pen.restore(); at += (4 * s + fat + 0.75) * k; }
  pen.restore(); return at;
}
export const wordWide = (many: number, size: number) => many * 5.8 * size / 5;
/** 荷札の縦じま */
export function bars(pen: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number, ink: string) { pen.fillStyle = ink; let at = 0; for (let i = 0; at < w; i++) { const thick = (1 + (seed * 13 + i * 7) % 4) * w / 92; if (i % 2 === 0) pen.fillRect(x + at, y, Math.min(thick, w - at), h); at += thick; } }
const LEFT = 'M-15 -10C-27 -36 -26 -64 -15 -70C-4 -65 -1 -38 -4 -14Z', RIGHT = 'M4 -14C4 -36 11 -51 24 -54C38 -57 49 -44 46 -34C37 -38 26 -33 19 -9Z', FOLDED = 'M-15 -10C-34 -22 -46 -10 -46 2C-34 -2 -22 0 -12 2Z';
/** 墨の兔の頭の、べた塗りの印（片耳は立ち、片耳は折れている）。size は、耳まで入れた高さ */
export function head(pen: CanvasRenderingContext2D, x: number, y: number, size: number, ink: string, hole: string, asleep = false) {
  const k = size / 96; pen.save(); pen.translate(x, y + size * 0.27); pen.scale(k, k); pen.fillStyle = ink; pen.fill(new Path2D(asleep ? FOLDED : LEFT)); pen.fill(new Path2D(RIGHT)); pen.beginPath(); pen.ellipse(0, 4, 26, 20, 0, 0, Math.PI * 2); pen.fill(); pen.fillStyle = pen.strokeStyle = hole; pen.lineWidth = 3.2; pen.lineCap = 'round';
  for (const s of [-1, 1]) { pen.beginPath(); if (asleep) { pen.arc(s * 10, 1, 5, 0.12 * Math.PI, 0.88 * Math.PI); pen.stroke(); } else { pen.ellipse(s * 10, 3, 4.4, 6, 0, 0, Math.PI * 2); pen.fill(); } }
  pen.restore();
}
/** はじけた墨の、べた塗りの形 */
export function blot(pen: CanvasRenderingContext2D, x: number, y: number, r: number, ink: string, seed = 1) {
  pen.save(); pen.translate(x, y); pen.fillStyle = ink; pen.beginPath(); const n = 11; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + seed, b = (i + 0.5) / n * Math.PI * 2 + seed, far = r * (0.92 + 0.42 * Math.abs(Math.sin(i * 5.3 + seed * 3))); pen.lineTo(Math.cos(a - 0.10) * r * 0.66, Math.sin(a - 0.10) * r * 0.66); pen.quadraticCurveTo(Math.cos(b - 0.12) * r * 0.7, Math.sin(b - 0.12) * r * 0.7, Math.cos(b) * far, Math.sin(b) * far); pen.quadraticCurveTo(Math.cos(b + 0.12) * r * 0.7, Math.sin(b + 0.12) * r * 0.7, Math.cos(a + Math.PI * 2 / n - 0.10) * r * 0.66, Math.sin(a + Math.PI * 2 / n - 0.10) * r * 0.66); }
  pen.fill(); pen.restore();
}
