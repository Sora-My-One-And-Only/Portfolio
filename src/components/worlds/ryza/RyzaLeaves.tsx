import type { FC } from 'react';
import { WorldCanvas } from '../WorldCanvas';

const TAU = Math.PI * 2;
/** 葉の付いた枝の影を 1 枚、ぼかして描いておく。毎コマは、これを揺らして置くだけにする */
function twig(size: number, seed: number) {
  const one = Object.assign(document.createElement('canvas'), { width: size, height: size }), pen = one.getContext('2d')!, dice = (n: number) => { const x = Math.sin((n + seed) * 91.7) * 9301.13; return x - Math.floor(x); }; pen.filter = `blur(${size / 150}px)`; pen.fillStyle = pen.strokeStyle = '#1a2766'; pen.lineCap = 'round';
  const grow = (x: number, y: number, a: number, long: number, thick: number, deep: number) => { const [u, v] = [x + Math.cos(a) * long, y + Math.sin(a) * long]; pen.lineWidth = thick; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(u, v); pen.stroke(); for (let i = 0; i < 4; i++) { const t = 0.25 + i * 0.25, s = i % 2 ? 1 : -1, b = a + s * (0.7 + dice(deep * 9 + i) * 0.5), r = size * (0.036 + 0.020 * dice(i + deep * 5)); pen.beginPath(); pen.ellipse(x + (u - x) * t + Math.cos(b) * r, y + (v - y) * t + Math.sin(b) * r, r * 1.35, r * 0.50, b, 0, TAU); pen.fill(); } if (deep) for (const s of [-1, 1]) grow(u, v, a + s * (0.34 + 0.3 * dice(deep + s)), long * 0.76, thick * 0.7, deep - 1); };
  grow(size * 0.06, size * 0.5, 0, size * 0.21, size * 0.012, 3); return one;
}
let twigs: HTMLCanvasElement[] | null = null;
/** 枝：根もとの場所（画面の割合）・向き・大きさ・濃さ */
const BOUGHS = [[-0.02, 0.02, 0.62, 1.00, 0.115], [0.30, -0.08, 1.25, 0.72, 0.08], [1.03, 0.10, 2.75, 0.94, 0.11], [0.72, -0.10, 1.90, 0.66, 0.075], [1.02, 0.86, 3.55, 0.80, 0.08], [-0.04, 0.74, -0.42, 0.72, 0.075]];

/** 木もれ日：葉の影が、読む面の上で、ゆっくり揺れる。文字より、ずっと薄くする */
export const RyzaLeaves: FC<{ on: boolean }> = ({ on }) => (
  <div className="rz-leaves" data-on={on || undefined} aria-hidden="true">
    <WorldCanvas live={on} fps={24} className="rz-leaves-canvas" draw={({ ctx, w, h, t }) => { twigs ??= [twig(460, 1), twig(460, 7)]; const size = Math.max(w, h) * 0.52; ctx.clearRect(0, 0, w, h); BOUGHS.forEach(([x, y, a, k, dark], i) => { ctx.save(); ctx.globalAlpha = dark; ctx.translate(x * w, y * h); ctx.rotate(a + 0.030 * Math.sin(t * 0.7 + i * 1.9) + 0.012 * Math.sin(t * 1.9 + i)); const s = size * k * (1 + 0.012 * Math.sin(t * 0.5 + i)); ctx.drawImage(twigs![i % 2], 0, -s / 2, s, s); ctx.restore(); }); }} />
  </div>
);
