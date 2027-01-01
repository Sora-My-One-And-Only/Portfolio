import { bamboo } from './bamboo';
import { ginkgo } from './ginkgo';
import { mountain, PEAK } from './mountain';
import { SKETCHES } from './sketches';

export type Illustration = 'ginkgo' | 'mountain' | keyof typeof SKETCHES | { bamboo: number };
export type InkJob = {
  art: Illustration; w: number; h: number; scale: number; dyes: readonly (readonly number[])[];
};

export function illustrate(ctx: CanvasRenderingContext2D, art: Illustration, w: number, h: number) {
  if (typeof art === 'object') { ctx.translate(-art.bamboo * w, 0); bamboo(ctx, w * 2, h); }
  else if (art === 'mountain') { ctx.scale(w / PEAK.width, h / PEAK.height); mountain(ctx); }
  else if (art === 'ginkgo') ginkgo(ctx, w, h);
  else SKETCHES[art](ctx, w, h);
}
