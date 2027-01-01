import { polish, type Face } from './polish';

self.onmessage = ({ data: { id, input } }: MessageEvent<{ id: number; input: Face }>) => {
  const result = polish(input);
  self.postMessage({ id, result }, { transfer: [result.data.buffer] });
};
