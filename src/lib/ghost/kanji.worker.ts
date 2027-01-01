import { fibres, type Grain } from './fibres';

type Letter = { id: number; input: { data: ImageData; options: Grain } };
self.onmessage = ({ data: { id, input: { data, options } } }: MessageEvent<Letter>) => {
  fibres(data, options);
  self.postMessage({ id, result: data }, { transfer: [data.data.buffer] });
};
