import type { Beat, Rig, Trip } from './journey';
import type { Targets, View } from './views';

/** 端末側で読んだ版面と、絵に合わせて更新するボタン。ワーカーには DOM を渡さない。 */
export interface Layout {
  bands: (View | undefined)[];
  windows: (View | undefined)[];
  tops: number[];
  mouse: [number, number];
  controls: object;
  wind?: [number, number];
  items?: Record<string, View>;
  edge?: number;
  lift?: number;
  aim?: { x: number; y: number };
  locale?: string;
  panels?: (View & { c: number })[];
  licence?: [number, number];
  circuit?: ReturnType<typeof import('./scarlet/views').look>;
}
export interface Marks {
  targets?: Targets;
  photo?: ImageData;
  aimed?: boolean;
  pegs?: string[];
  unit?: number;
  sunk?: boolean;
  inside?: boolean;
  opacity?: string;
  chat?: { text?: string; x?: number; y?: number; size?: string; opacity: string; egg?: string };
  boards?: { made: Map<string, ImageData>; planks: ImageData[]; steel: ImageData };
  vars?: Record<string, string>;
}
export interface Screen { layout: Layout; marks: Marks }
type Setup = (canvas: OffscreenCanvas, trip: Trip, screen: Screen) => Promise<Rig>;
type Event<E> = { init: OffscreenCanvas; layout: Layout } | { size: [number, number, number]; layout: Layout }
  | { beat: Beat; layout: Layout } | { egg: E; how: 'press' | 'look' };

export function project<E extends string>(setup: Setup, controls: object, touch: (egg: E, how: 'press' | 'look') => void, said: () => unknown) {
  let rig: Rig, screen: Screen;
  const error = (reason: unknown) => self.postMessage({ error: String(reason) });
  self.onmessage = async ({ data }: MessageEvent<Event<E>>) => {
    try {
      if ('egg' in data) return touch(data.egg, data.how);
      Object.assign(controls, data.layout.controls);
      if ('init' in data) {
        data.init.addEventListener('webglcontextlost', () => error('context lost'));
        screen = { layout: data.layout, marks: {} };
        rig = await setup(data.init, { calm: false, small: true, gone: () => false, signal: new AbortController().signal }, screen);
        self.postMessage({ ready: true });
      } else {
        screen.layout = data.layout;
        if ('size' in data) {
          rig.sized(...data.size);
        } else {
          rig.draw(data.beat);
          self.postMessage({ presented: performance.now(), marks: screen.marks, line: said() });
          screen.marks = {};
        }
      }
    } catch (cause) { error(cause); }
  };
}
