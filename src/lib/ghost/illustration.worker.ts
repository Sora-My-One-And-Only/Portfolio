import { illustrate, type InkJob } from './illustration';
import { Inked } from './ink';

self.onmessage = ({ data: { id, input } }: MessageEvent<{ id: number; input: InkJob }>) => {
  try {
    const { art, w, h, scale, dyes } = input;
    const back = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
    const ctx = back.getContext('2d', { willReadFrequently: true }) as unknown as CanvasRenderingContext2D;
    ctx.scale(scale, scale);
    illustrate(ctx, art, w, h);
    const result = new Inked(ctx, ctx, dyes).prepared();
    const { out, order, alpha, starts, left, right } = result;
    self.postMessage({ id, result }, { transfer: [out.data.buffer, order.buffer, alpha.buffer, starts.buffer, left.buffer, right.buffer] });
  } catch { self.postMessage({ id }); }
};
