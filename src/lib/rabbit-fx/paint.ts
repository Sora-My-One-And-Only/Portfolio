import { BOW, EAR, EYE_LETTER, EYE_RADIUS, EYES, FRAME_LINE, GAP_LINE, HEAD, HEXAGON, KNOT, MARK, STITCH, THIN_LINE } from '../mark-shape';
import type { Eye, Gaze } from '../rabbit-gaze';
import type { Look } from './index';

/** マークの座標で描けるようにする */
export function aim({ ctx, ratio, unit, left, top }: Look) {
  ctx.setTransform(ratio * unit, 0, 0, ratio * unit, ratio * left, ratio * top);
}

export function wipe({ ctx, width, height, ratio }: Look) {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, width, height);
}

export function trace(ctx: CanvasRenderingContext2D, points: readonly (readonly [number, number])[]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

export function mirrored(ctx: CanvasRenderingContext2D, draw: () => void) {
  draw();
  ctx.save();
  ctx.translate(MARK, 0);
  ctx.scale(-1, 1);
  draw();
  ctx.restore();
}

/** 目の中：× の縫い目か、左目に隠れた S。目の真ん中を原点にして呼ぶ */
export function stitch(ctx: CanvasRenderingContext2D, { x, y, turn, focus }: Eye, letter: boolean) {
  ctx.lineCap = 'round';
  if (letter) {
    ctx.lineWidth = 1.45;
    ctx.stroke(new Path2D(EYE_LETTER));
    return;
  }
  ctx.save();
  ctx.translate(x * 0.38, y * 0.38);
  ctx.rotate((turn * Math.PI) / 180);
  ctx.scale(focus, focus);
  ctx.lineWidth = THIN_LINE;
  ctx.stroke(new Path2D(`M${-STITCH} ${-STITCH} L${STITCH} ${STITCH} M${STITCH} ${-STITCH} L${-STITCH} ${STITCH}`));
  ctx.restore();
}

/** 目だけを、線で浮かべる（まわりを丸くくり抜いてから描く）。絵が大きく崩れても、目の向きと S は読めるようにする。place で場所をずらせる */
export function floatEyes(look: Look, alpha: number, lift: number, place = (eye: { x: number; y: number }) => eye) {
  const { ctx, ink } = look;
  const gaze = look.gaze();
  EYES.forEach((eye, i) => {
    const at = place(eye);
    ctx.save();
    ctx.translate(at.x + gaze[i].x, at.y + gaze[i].y - lift);
    ctx.beginPath();
    ctx.arc(0, 0, EYE_RADIUS + 0.8, 0, Math.PI * 2);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = ink;
    ctx.lineWidth = THIN_LINE * 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, EYE_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    stitch(ctx, gaze[i], i === 0 && look.letter());
    ctx.restore();
  });
}

/** いつものマーク（components/common/StudioMark の SVG と同じ見た目）を 1 色で塗る */
export function paintMark(ctx: CanvasRenderingContext2D, colour: string, gaze: Gaze, letter: boolean, frame = true) {
  ctx.fillStyle = ctx.strokeStyle = colour;
  ctx.lineJoin = 'round';
  const cut = (draw: () => void) => {
    ctx.globalCompositeOperation = 'destination-out';
    draw();
    ctx.globalCompositeOperation = 'source-over';
  };
  const ring = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
  mirrored(ctx, () => ctx.fill(new Path2D(EAR)));
  ctx.beginPath();
  ctx.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = GAP_LINE;
  cut(() => ctx.stroke());
  EYES.forEach((eye, i) => {
    ctx.save();
    ctx.translate(eye.x + gaze[i].x, eye.y + gaze[i].y);
    ctx.lineWidth = THIN_LINE;
    cut(() => {
      ring(0, 0, EYE_RADIUS);
      ctx.stroke();
      stitch(ctx, gaze[i], letter && i === 0);
    });
    ctx.restore();
  });
  ctx.lineWidth = THIN_LINE;
  for (const loop of BOW) {
    trace(ctx, loop);
    cut(() => ctx.fill());
    ctx.stroke();
  }
  ring(KNOT.x, KNOT.y, KNOT.r);
  ctx.fill();
  if (!frame) return;
  trace(ctx, HEXAGON);
  ctx.lineWidth = FRAME_LINE;
  ctx.stroke();
}

/** 別の画布に、マークを 1 枚描いておく */
export function sheetOf(width: number, height: number) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.ceil(width), Math.ceil(height)];
  return canvas.getContext('2d')!;
}
