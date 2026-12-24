import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';
import { BOW, EAR, EYE_RADIUS, EYES, FRAME_LINE, HEAD, HEXAGON, KNOT, MARK, THIN_LINE } from '../mark-shape';
import type { Draw, Look } from './index';
import { aim, stitch, trace, wipe } from './paint';

/** 描き直す間隔（秒）。毎コマだと砂嵐に見え、ちらつきもきつい */
const REDRAW = 0.13;
/** 塗り方の移り変わり：鉛筆の下書き → 斜めの線 → 重ね塗り → 力まかせのぐしゃぐしゃ */
const STAGES: readonly (Options & { until: number; bleed: number })[] = [
  { until: 0.14, roughness: 0.7, bowing: 1, bleed: 0 },
  { until: 0.36, roughness: 1, bowing: 1.4, bleed: 0, fillStyle: 'hachure', hachureGap: 3.1, fillWeight: 0.85, hachureAngle: -48 },
  { until: 0.58, roughness: 1.4, bowing: 2, bleed: 0.35, fillStyle: 'cross-hatch', hachureGap: 2.9, fillWeight: 0.9, hachureAngle: -40 },
  { until: 0.93, roughness: 2.6, bowing: 3.4, bleed: 1, fillStyle: 'zigzag', hachureGap: 2.5, fillWeight: 1.05, hachureAngle: 20 },
  { until: 1, roughness: 1, bowing: 1, bleed: 0.5 },
];

/**
 * 子どもの落書き：うさぎが、紙の上で何度も描き直される。塗る手がだんだん荒くなり、赤がはみ出し、ふいに元へ戻る。
 * 目だけは、最後まで塗りつぶされない（左目の S を読めるようにするため）。
 */
export function sketch(look: Look): Draw {
  const { ctx } = look;
  const pencil = rough.canvas(ctx.canvas);
  let drawn = -1;
  const hole = (path: () => void) => {
    ctx.globalCompositeOperation = 'destination-out';
    path();
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  };
  const oval = (x: number, y: number, rx: number, ry: number) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };

  return (at, now) => {
    const turn = Math.floor(now / REDRAW);
    if (turn === drawn) return;
    drawn = turn;
    wipe(look);
    aim(look);
    const { until: _, bleed, ...stage } = STAGES.find(({ until }) => at < until) ?? STAGES[STAGES.length - 1];
    // seed を変えると、同じ形を、もう一度手で描いたように変わる。0 は「決めない」の意味になるので使わない。
    const pen = (part: number, colour: string, more: Options = {}): Options => ({
      ...stage, seed: turn * 16 + part + 1, stroke: colour, strokeWidth: 1.1, fill: stage.fillStyle ? colour : undefined, ...more,
      hachureAngle: (stage.hachureAngle ?? 0) + (turn % 3) * 17,
    });
    const body = (colour: string, part: number) => {
      pencil.path(EAR, pen(part, colour));
      ctx.save();
      ctx.translate(MARK, 0);
      ctx.scale(-1, 1);
      pencil.path(EAR, pen(part + 1, colour));
      ctx.restore();
      hole(() => oval(HEAD.x, HEAD.y, HEAD.rx + 1.5, HEAD.ry + 1.5));
      pencil.ellipse(HEAD.x, HEAD.y, HEAD.rx * 2, HEAD.ry * 2, pen(part + 2, colour));
    };
    // 赤は、輪郭からずれて、下からはみ出す。
    if (bleed > 0) {
      ctx.save();
      ctx.globalAlpha = bleed;
      ctx.translate(2.2 * bleed * (turn % 2 ? 1 : -1), 1.4 * bleed);
      body(look.red, 8);
      ctx.restore();
    }
    // 頭を抜くときに、下の赤まで消さないよう、黒はあとから重ねる
    ctx.save();
    pencil.polygon(HEXAGON.map(([x, y]) => [x, y] as [number, number]), pen(0, look.ink, { fill: undefined, strokeWidth: FRAME_LINE * 0.55 }));
    pencil.path(EAR, pen(1, look.ink));
    ctx.translate(MARK, 0);
    ctx.scale(-1, 1);
    pencil.path(EAR, pen(2, look.ink));
    ctx.restore();
    pencil.ellipse(HEAD.x, HEAD.y, HEAD.rx * 2, HEAD.ry * 2, pen(3, look.ink));

    BOW.forEach((loop, i) => {
      hole(() => trace(ctx, loop));
      pencil.polygon(loop.map(([x, y]) => [x, y] as [number, number]), pen(4 + i, look.ink, { fill: undefined, strokeWidth: THIN_LINE * 0.6 }));
    });
    pencil.circle(KNOT.x, KNOT.y, KNOT.r * 2, pen(6, look.ink, { fill: look.ink, fillStyle: 'solid' }));

    const gaze = look.gaze();
    EYES.forEach((eye, i) => {
      ctx.save();
      ctx.translate(eye.x + gaze[i].x, eye.y + gaze[i].y);
      hole(() => oval(0, 0, EYE_RADIUS + 1.2, EYE_RADIUS + 1.2));
      // 荒くなるほど、目のまわりだけを、ぐるぐると何度もなぞる
      for (let lap = 0; lap < 1 + bleed * 3; lap++) {
        pencil.circle(0, 0, EYE_RADIUS * 2 + lap * 0.7, pen(20 + i * 6 + lap, look.ink, { fill: undefined, strokeWidth: 1, roughness: 0.6 + bleed * 0.5 }));
      }
      ctx.strokeStyle = look.ink;
      stitch(ctx, gaze[i], i === 0 && look.letter());
      ctx.restore();
    });
  };
}
