import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { EAR, HEAD, MARK } from '../../mark-shape';
import { CARTON } from './tones';

type Pen = CanvasRenderingContext2D;
const [BLACK, RED] = ['#1c1613', '#b2261c'], SIDE = 512, HIGH = Math.round(SIDE * CARTON.h / CARTON.w);
/** 型紙で刷った絵なので、形の途中に、紙のつなぎ（細い切れ目）を残す */
const bridge = (pen: Pen, x: number, y: number, w: number, h: number) => pen.clearRect(x, y, w, h);
/** 上向きの矢じるし 2 本（こちらを上に）と、水を避ける傘 */
function handling(pen: Pen, x: number, y: number, s: number) {
  pen.fillStyle = BLACK; for (const dx of [0, 30]) { pen.beginPath(); pen.moveTo(x + (dx + 11) * s, y); pen.lineTo(x + (dx + 22) * s, y + 17 * s); pen.lineTo(x + (dx + 15) * s, y + 17 * s); pen.lineTo(x + (dx + 15) * s, y + 44 * s); pen.lineTo(x + (dx + 7) * s, y + 44 * s); pen.lineTo(x + (dx + 7) * s, y + 17 * s); pen.lineTo(x + dx * s, y + 17 * s); pen.fill(); } pen.fillRect(x, y + 50 * s, 52 * s, 5 * s);
}
/** 箱の 4 面の絵：兔の顔・問いかけ・時計・鉛筆とものさし。どれも、赤と黒の 2 色。穴の下（真ん中が 256, 410、半径 74 まで）に刷る */
const SIDES: ((pen: Pen) => void)[] = [
  pen => { const s = 1.36, x = 256 - MARK / 2 * s, y = 316; pen.fillStyle = BLACK; pen.save(); pen.translate(x, y); pen.scale(s, s); pen.beginPath(); pen.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, 7); pen.fill(); const ear = new Path2D(EAR); pen.fill(ear); pen.translate(MARK, 0); pen.scale(-1, 1); pen.fill(ear); pen.restore(); pen.lineCap = 'round'; for (const [dx, tint] of [[-14, RED], [14, '#0000']] as const) { pen.save(); pen.translate(256 + dx, y + HEAD.y * s); pen.globalCompositeOperation = 'destination-out'; pen.lineWidth = 6; pen.beginPath(); pen.moveTo(-6, -6); pen.lineTo(6, 6); pen.moveTo(6, -6); pen.lineTo(-6, 6); pen.stroke(); pen.globalCompositeOperation = 'source-over'; pen.strokeStyle = tint; pen.lineWidth = 4.6; pen.stroke(); pen.restore(); } pen.strokeStyle = RED; pen.lineCap = 'butt'; pen.lineWidth = 9; for (const [a, b] of [[0.50, 2.64], [-0.36, 0.20], [2.94, 3.50]]) { pen.beginPath(); pen.arc(256, 408, 82, a, b); pen.stroke(); } },
  pen => { pen.strokeStyle = BLACK; pen.lineWidth = 25; pen.lineCap = 'butt'; pen.beginPath(); pen.arc(256, 373, 36, Math.PI * 0.98, Math.PI * 2.32); pen.quadraticCurveTo(258, 404, 256, 432); pen.stroke(); pen.fillStyle = RED; pen.fillRect(241, 448, 30, 28); bridge(pen, 250, 325, 11, 24); },
  pen => { pen.strokeStyle = BLACK; pen.lineWidth = 18; pen.beginPath(); pen.arc(256, 408, 64, 0, 7); pen.stroke(); pen.strokeStyle = RED; pen.lineWidth = 14; pen.beginPath(); pen.moveTo(256, 364); pen.lineTo(256, 413); pen.lineTo(290, 431); pen.stroke(); [0, 1, 2, 3].forEach(i => { pen.save(); pen.translate(256, 408); pen.rotate(Math.PI / 4 + i * Math.PI / 2); pen.clearRect(48, -6, 34, 12); pen.restore(); }); },
  pen => { pen.save(); pen.translate(256, 408); pen.rotate(-0.72); pen.fillStyle = BLACK; pen.fillRect(-88, -14, 124, 28); pen.beginPath(); pen.moveTo(44, -14); pen.lineTo(82, 0); pen.lineTo(44, 14); pen.fill(); pen.clearRect(-68, -15, 7, 30); pen.restore(); pen.save(); pen.translate(256, 408); pen.rotate(0.72); pen.clearRect(-94, -22, 188, 44); pen.fillStyle = RED; pen.fillRect(-88, -15, 176, 30); for (let i = 0; i < 9; i++) pen.clearRect(-78 + i * 19, -16, 5, i % 2 ? 11 : 18); pen.restore(); },
];
/** 刷った絵を、横に 4 枚並べた 1 枚 */
export function stencils() {
  const canvas = document.createElement('canvas'); canvas.width = SIDE * 4; canvas.height = HIGH; const pen = canvas.getContext('2d')!;
  SIDES.forEach((draw, i) => { pen.save(); pen.translate(i * SIDE, HIGH - 512); draw(pen); pen.restore(); pen.save(); pen.translate(i * SIDE, HIGH - 512); handling(pen, 40, 440, 0.86); pen.fillStyle = BLACK; for (let k = 0; k < 13; k++) pen.fillRect(392 + k * 7 + (k * 5 % 3), 442, 2 + (k * 7 % 4), 40); pen.restore(); });
  const one = new CanvasTexture(canvas); one.colorSpace = SRGBColorSpace; one.minFilter = LinearMipmapLinearFilter; one.anisotropy = 8; return one;
}
