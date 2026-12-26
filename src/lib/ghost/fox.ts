import { brush, type Dot, type Stroke } from './ink';

/**
 * 狐。560 × 420 の中に、左を向いて立つ、数筆の絵。
 * pose は 0 が、立ち止まってこちらを見ている、1 が、尾を立てる、2 が、跳ぶ前に身を伏せる。
 */
export type Pose = 0 | 1 | 2;
export const FOX = { width: 560, height: 420 };
type Line = Omit<Stroke, 'paint'>;
/** 先に書いた線が上に残る（ink.ts）ので、奥の線をあとから敷く。現れる順は、書いた順のまま */
const paint = (ctx: CanvasRenderingContext2D, lines: readonly Line[]) => lines.map((line, i): Stroke => ({ seed: 3 + i * 7, when: [i / lines.length, (i + 1) / lines.length], ...line })).reverse().forEach(line => brush(ctx, line));
/** 紙の白を抜く（目） */
function lift(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  draw();
  ctx.restore();
}

export function fox(ctx: CanvasRenderingContext2D, pose: Pose) {
  const down = [0, -10, 78][pose], on = [0, 6, -42][pose], tail: Dot[] = pose === 1
    ? [[400, 312, 0.5], [462, 250, 1], [470, 158, 1.05], [424, 92, 0.24]]
    : pose === 2 ? [[414, 336, 0.5], [486, 322, 1], [530, 276, 0.9], [540, 236, 0.2]] : [[402, 322, 0.5], [474, 316, 1], [516, 258, 1.02], [500, 186, 0.2]];
  const back = down * 0.55;
  paint(ctx, [
    { path: tail, wide: 74, dry: 0.92, from: 0.4 },
    { path: [[250, 246 + back, 1], [240, 326 + back * 0.4, 0.8], [226, 402, 0.6]], wide: 28, dry: 0.7, tone: 0.55 },
    { path: [[382, 268 + back, 1], [404, 336, 0.8], [386, 402, 0.6]], wide: 32, dry: 0.7, tone: 0.55 },
    { path: [[206 + on * 0.5, 206 + down * 0.8, 0.8], [270, 222 + back, 1], [346, 232 + back * 0.8, 1], [404, 282 + back * 0.3, 0.8]], wide: 82, dry: 0.7, from: 0.5 },
    { path: [[392, 268 + back * 0.6, 1.05], [366, 330 + back * 0.3, 0.8], [380, 366, 0.62], [366, 404, 0.5]], wide: 56, dry: 0.7 },
    { path: [[212 + on * 0.4, 216 + down * 0.7, 1], [202 + on * 0.6, 306 + down * 0.3, 0.72], [190 + on, 404, 0.5]], wide: 40, dry: 0.6 },
    { path: [[214 + on, 176 + down, 1], [176 + on, 172 + down, 1], [140 + on, 190 + down, 0.66]], wide: 62, dry: 0.4, from: 0.6 },
    { path: [[146 + on, 188 + down, 1], [106 + on, 202 + down, 0.6], [74 + on, 210 + down, 0.16]], wide: 27, dry: 0.3 },
    { path: [[176 + on, 152 + down, 1], [168 + on, 116 + down, 0.62], [160 + on, 84 + down, 0.08]], wide: 32, dry: 0.4 },
    { path: [[214 + on, 156 + down, 1], [218 + on, 118 + down, 0.62], [222 + on, 88 + down, 0.08]], wide: 32, dry: 0.4 },
  ]);
  lift(ctx, () => {
    ctx.beginPath();
    ctx.ellipse(146 + on, 178 + down, 7, 2.4, 0.5, 0, 7);
    ctx.fill();
  });
}
