import { compactGraphics } from '../../graphics';
import { pinDown } from '../../scene/pins';
import type { Staged } from '../../scene/runner';
import { journey, type Beat } from '../journey';
import { veiled } from '../road';
import { reached } from '../stage';
import { voice } from './voice';

export type StreetInput = Beat & {
  pointer: [number, number]; reader: number; giraffe: number;
  hover: string[]; notes: string[]; shade: number;
};
export type StreetOutput = {
  chapter: number; pins: Record<string, [number, number]>;
  sounds: Parameters<typeof voice.playEgg>[]; captions: [string, string][];
};

export const runStreet: Staged['run'] = (canvas, still, ...others) =>
  // 画素の上限は、3D のまま描いていたときの携帯と、ほぼ同じ（性能の低い端末では、journey が 300_000 に抑える）
  journey([canvas, still, ...others], { pixels: [800_000, 800_000], chase: Infinity, position: reached }, async ({ signal, presented }) => {
    const worker = new Worker(new URL('./street.worker.ts', import.meta.url), { type: 'module' });
    let failure: Error | undefined, active = 0, elapsed = 0, shown = false;
    const root = document.documentElement;
    const pointer: [number, number] = [0, 0];
    const point = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        pointer[0] = event.clientX / innerWidth * 2 - 1;
        pointer[1] = 1 - event.clientY / innerHeight * 2;
      }
    };
    const reader = voice.poked('reader', 'page', 'chuckle');
    const giraffe = voice.poked('giraffe', 'leaves', 'snuffle');
    function present({ chapter, pins, sounds, captions }: StreetOutput) {
      active--;
      const leg = String(Math.floor(chapter * 4) / 4), room = String(Math.floor(chapter + 0.02));
      if (root.dataset.leg !== leg) root.dataset.leg = leg;
      if (root.dataset.room !== room) root.dataset.room = room;
      if (Object.keys(pins).length) pinDown(canvas, name => pins[name]);
      for (const line of captions) voice.tell(...line);
      for (const sound of sounds) voice.playEgg(...sound);
      shown = true;
    }
    try {
      await new Promise<void>((resolve, reject) => {
        const fail = (message: string) => { clearTimeout(timeout); failure = new Error(message); reject(failure); };
        const timeout = setTimeout(() => fail('street timeout'), 30000);
        signal.addEventListener('abort', () => { worker.terminate(); fail('gone'); }, { once: true });
        worker.onerror = e => { e.preventDefault(); fail(e.message); };
        worker.onmessageerror = () => fail('street message');
        worker.onmessage = ({ data }) => {
          if (data.error) return fail(data.error);
          if (data.ready) { clearTimeout(timeout); resolve(); return; }
          presented?.(data.presented);
          present(data);
        };
        const init = canvas.transferControlToOffscreen();
        worker.postMessage({ init, fine: !compactGraphics() }, [init]);
      });
    } catch (error) { worker.terminate(); throw error; }
    addEventListener('pointermove', point, { passive: true });
    return {
      sized(w, h, scale) { worker.postMessage({ size: [w, h, scale] }); },
      draw(beat) {
        if (failure) throw failure;
        elapsed += beat.dt;
        if (active < 2) {
          active++;
          // 押した回数や弦の音は、実際に次の絵を頼めるときまで読み取らない。
          const input: StreetInput = {
            ...beat, dt: Math.min(elapsed, 0.1), pointer,
            reader: reader(), giraffe: giraffe(), hover: ['reader', 'giraffe'].filter(voice.isPointed),
            notes: voice.mail('giraffe'), shade: beat.main ? veiled().power : 0,
          };
          worker.postMessage({ input });
          elapsed = 0;
        }
        if (!shown) return false;
      },
      drop() {
        worker.terminate();
        removeEventListener('pointermove', point);
        delete root.dataset.leg;
        delete root.dataset.room;
        voice.tell('reader', '');
        voice.tell('giraffe', '');
      },
    };
  });
