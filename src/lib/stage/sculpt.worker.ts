import { sculpt, type Prepared } from './sculpt';

type Work = { id: number; input: { lumps: Prepared[]; cell: number } };
self.onmessage = async ({ data: { id, input } }: MessageEvent<Work>) => {
  try {
    const result = await sculpt(input.lumps, input.cell, async () => {});
    self.postMessage({ id, result }, { transfer: Object.values(result).map(a => a.buffer) });
  } catch {
    self.postMessage({ id });
  }
};
