import { BOW, EAR, EYE_RADIUS, EYES, HEAD, HEXAGON, MARK } from '../mark-shape';
import type { Draw, Look } from './index';
import { aim, floatEyes, wipe } from './paint';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (from: number, to: number, at: number) => { const t = clamp((at - from) / (to - from)); return t * t * (3 - 2 * t); };
/** 重ねる枚数と、開ききったときの厚み（マークを 120 とした長さ） */
const SHEETS = 9;
const DEPTH = 44;

/** 向き（ラジアン）：左右に揺れてから、ゆっくりひと回りし、正面へ戻る */
export function yaw(at: number) {
  return 0.62 * Math.sin(at * Math.PI * 4) * ease(0, 0.15, at) * (1 - ease(0.4, 0.55, at)) + Math.PI * 2 * ease(0.4, 0.86, at);
}

function outline() {
  const path = new Path2D();
  const loop = (points: readonly (readonly [number, number])[]) => {
    points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
  };
  loop(HEXAGON);
  path.addPath(new Path2D(EAR));
  path.addPath(new Path2D(EAR), new DOMMatrix([-1, 0, 0, 1, MARK, 0]));
  path.moveTo(HEAD.x + HEAD.rx, HEAD.y);
  path.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, Math.PI * 2);
  BOW.forEach(loop);
  return path;
}

/**
 * 重なった輪郭：マークの線が何枚にも分かれて厚みを持ち、立体になって、ひと回りする。奥の線ほど赤い。
 * 目だけは厚みに加わらず、いつもいちばん手前で、こちらを向いたままでいる（後ろを向いても、見られている）。
 * まれにしか起こさない（hooks/useRabbitGlitch.ts の RARE）。
 */
export function layers(look: Look): Draw {
  const { ctx, ink, red } = look;
  const path = outline();
  return (at) => {
    const open = ease(0, 0.16, at) * (1 - ease(0.9, 1, at));
    const turn = yaw(at);
    const nod = 0.3 * Math.sin(at * 9) * open;
    const [c, s, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(nod), Math.sin(nod)];
    wipe(look);
    aim(look);
    ctx.lineJoin = 'round';
    const order = Array.from({ length: SHEETS }, (_, i) => (i / (SHEETS - 1) - 0.5) * DEPTH * open).sort((a, b) => (a - b) * (c < 0 ? -1 : 1));
    order.forEach((z, i) => {
      const placed = new Path2D();
      placed.addPath(path, new DOMMatrix().translate(60 + z * s, 60 - z * c * sp).multiply(new DOMMatrix([c, s * sp, 0, cp, 0, 0])).translate(-60, -60));
      const front = i / (SHEETS - 1);
      ctx.strokeStyle = red;
      ctx.lineWidth = 1 + 0.9 * front;
      ctx.globalAlpha = 0.3 + 0.7 * front;
      ctx.stroke(placed);
      ctx.globalAlpha = front ** 1.5;
      ctx.strokeStyle = ink;
      ctx.stroke(placed);
    });
    const z = (DEPTH / 2) * open * (c < 0 ? -1 : 1);
    // 後ろへ回っても、S は左のまま
    const narrow = Math.max(Math.abs(c), (EYE_RADIUS * 2.3) / (EYES[1].x - EYES[0].x));
    floatEyes(look, 1, 0, ({ x, y }) => ({ x: 60 + (x - 60) * narrow + z * s, y: 60 + (y - 60) * cp - z * c * sp }));
  };
}
