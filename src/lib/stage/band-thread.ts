import type { Staged } from '../scene/runner';
import { journey, type Beat, type Trip, type Rig } from './journey';
import type { Layout, Marks } from './projector';
import { box, placeTargets } from './views';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'];
type Settings<E, L> = {
  chase?: number;
  world: string; wide: string; worker: () => Worker; link: object;
  patient: (still: () => number | null) => () => number | null;
  onTouch: (hear: (egg: E, how: 'press' | 'look') => void) => () => void;
  say: (line: L | null) => void;
  read?: (high: number) => Partial<Layout>;
  update?: (marks: Marks) => void | (() => void);
};

export function bandThread<E extends string, L>(settings: Settings<E, L>): Staged['thread'] {
  const { world, wide, patient, link, onTouch, say } = settings;
  async function open(canvas: HTMLCanvasElement, { signal, presented }: Trip): Promise<Rig> {
    const worker = settings.worker();
    const root = document.documentElement;
    const panel = world === 'siege' ? document.querySelector<HTMLElement>('.world-siege') ?? root : root;
    const mouse: [number, number] = [0, 0];
    const wind: [number, number] = [-999, -999];
    const leave = () => { wind[0] = wind[1] = -999; };
    let height = innerHeight;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      wind[0] = e.clientX; wind[1] = e.clientY;
      mouse[0] = e.clientX / innerWidth * 2 - 1; mouse[1] = e.clientY / innerHeight * 2 - 1;
    };
    const read = (): Layout => {
      if (settings.read) return { bands: [], windows: [], tops: [], controls: link, mouse, wind, ...settings.read(height) };
      const areas = IDS.map(id => document.getElementById(id));
      const part = (node: Element | null, name: string) => {
        const pane = node?.querySelector(name);
        return pane ? box(pane, height) : undefined;
      };
      return {
        bands: areas.map(one => part(one, '[data-band]')),
        windows: world === 'sifu' ? [] : areas.map((one, i) => (i === 2 || i === 3) ? part(one, '[data-window]') : undefined),
        tops: world === 'dmc' ? [] : areas.map(one => one?.getBoundingClientRect().top ?? 9e9),
        controls: link, mouse,
      };
    };
    const vars = new Set<string>();
    let dispose: (() => void) | undefined;
    let shown = false, failure: Error | undefined, active = 0, elapsed = 0;
    signal.addEventListener('abort', () => worker.terminate(), { once: true });
    try {
      await new Promise<void>((resolve, reject) => {
        const fail = (message: string) => { failure = new Error(message); clearTimeout(timer); reject(failure); };
        const timer = setTimeout(() => fail('scene timeout'), 30000);
        signal.addEventListener('abort', () => fail('gone'), { once: true });
        worker.onerror = event => { event.preventDefault(); fail(event.message); };
        worker.onmessage = ({ data }) => {
          if (data.error) return fail(data.error);
          if (data.ready) { clearTimeout(timer); resolve(); return; }
          presented?.(data.presented);
          active--;
          shown = true;
          const marks: Marks = data.marks;
          if (marks.opacity != null) canvas.style.opacity = marks.opacity;
          if (marks.targets) placeTargets('.world-' + world, marks.targets);
          if (marks.aimed != null) root.toggleAttribute('data-aimed', marks.aimed);
          for (const [name, value] of Object.entries(marks.vars ?? {})) {
            if (panel.style.getPropertyValue(name) !== value) panel.style.setProperty(name, value);
            vars.add(name);
          }
          const cleanup = settings.update?.(marks);
          if (cleanup) dispose = cleanup;
          say(data.line);
        };
        const init = canvas.transferControlToOffscreen();
        worker.postMessage({ init, layout: read() }, [init]);
      });
    } catch (error) { worker.terminate(); throw error; }
    const stop = onTouch((egg, how) => worker.postMessage({ egg, how }));
    addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    return {
      sized(w, h, by) {
        height = h;
        worker.postMessage({ size: [w, h, by], layout: read() });
      },
      draw(beat: Beat) {
        if (failure) throw failure;
        elapsed += beat.dt;
        // 遅れたときは時刻を合算し、最新の版面だけを送る。
        if (active < 2) {
          active++;
          worker.postMessage({ beat: { ...beat, dt: Math.min(elapsed, 0.1) }, layout: read() });
          elapsed = 0;
        }
        if (!shown) return false;
      },
      drop() {
        root.removeEventListener('pointerleave', leave);
        dispose?.(); stop(); removeEventListener('pointermove', move); worker.terminate(); say(null);
        for (const name of vars) panel.style.removeProperty(name);
        if (world === 'dmc') root.removeAttribute('data-aimed');
        if (world === 'control') root.removeAttribute('data-inside');
      },
    };
  }
  return { wide, run: (canvas, still, ...rest) => journey([canvas, patient(still), ...rest], { pixels: [400_000, 400_000], chase: settings.chase ?? Infinity, bandsOnly: world === 'dmc' || world === 'sifu' }, trip => open(canvas, trip)) };
}
