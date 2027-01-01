import { type Egg, said, touch } from '../../wilds/link';
import { buildValley, type Input, type Setup } from './valley';

type Request = { setup: Setup; init: OffscreenCanvas } | { size: [number, number, number, boolean] }
  | { egg: Egg; event: 'press' | 'look' } | { input: Input };
const send = (data: unknown, transfer: Transferable[] = []) => self.postMessage(data, { transfer });
let field: Awaited<ReturnType<typeof buildValley>>;
self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    if ('setup' in data) {
      const canvas = data.init;
      canvas.addEventListener('webglcontextlost', () => send({ error: 'context lost' }));
      field = await buildValley(canvas, data.setup, () => false);
      const goods = field.goods;
      send({ goods }, [...goods.made.values(), ...goods.herdArt].map(image => image.data.buffer));
    } else if ('size' in data) {
      send({ board: field.sized(...data.size) });
    } else if ('egg' in data) {
      touch(data.egg, data.event);
    } else {
      const pose = field.draw(data.input);
      send({ presented: performance.now(), pose, line: said() });
    }
  } catch (error) { send({ error: String(error) }); }
};
