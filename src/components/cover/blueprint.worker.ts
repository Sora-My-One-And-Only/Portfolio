import { blueprint } from './blueprint';
import { pal } from './kit';

type Request = { init: OffscreenCanvas; start: number } |
  { now: number; pal: typeof pal; width: number; height: number; dpr: number };

let frame: ReturnType<typeof blueprint>;
let wide = 0, high = 0, scale = 0;
self.onmessage = ({ data }: MessageEvent<Request>) => {
  try {
    if ('init' in data) {
      frame = blueprint(data.init, data.start, false);
      return;
    }
    Object.assign(pal, data.pal);
    if (wide !== data.width || high !== data.height || scale !== data.dpr) {
      wide = data.width; high = data.height; scale = data.dpr;
      frame.resize(wide, high, scale);
    } else frame.drawPaper();
    frame.render(data.now);
    self.postMessage({ presented: performance.now() });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
