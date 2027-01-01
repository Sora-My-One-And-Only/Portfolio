import { link, onTouch, say, WIDE } from '../../gta6/link';
import { doors } from '../../gta6/doors';
import type { Staged } from '../../scene/runner';
import { bandThread } from '../band-thread';
import { journey } from '../journey';
import { box } from '../views';

const HERE = '.world-gta6';
/** 板がしまりきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!doors.falling()) last = still(); return last; }; }

/** GTA6 の世界：1 枚の拼貼の表紙。升の 1 つずつが、生きている場面で、章が替わるたびに、引き戸のように滑って、次の表紙に組み替わる */
export const GTA6_WORLD: Staged = {
  thread: bandThread({
    world: 'gta6', wide: WIDE, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    read(high) {
      const panels = Array.from(document.querySelectorAll<HTMLElement>(`${HERE} [data-board]`), one => ({
        c: +one.dataset.board!, ...box(one, high),
      })).filter(one => one.on);
      const one = document.querySelector<HTMLCanvasElement>(`${HERE} canvas[data-photo]`);
      return { panels, locale: document.documentElement.lang, licence: one && one.dataset.photo !== 'done' ? [one.clientWidth, one.clientHeight] : undefined };
    },
    update({ photo }) {
      if (!photo) return;
      const one = document.querySelector<HTMLCanvasElement>(`${HERE} canvas[data-photo]`);
      if (!one) return;
      one.width = photo.width; one.height = photo.height;
      one.getContext('2d')!.putImageData(photo, 0, 0);
      one.dataset.photo = 'done';
    },
  }),
  run: (canvas, still, ...rests) => journey([canvas, patient(still), ...rests], { pixels: [2_800_000, 1_150_000], chase: Infinity },
    async trip => (await import('./render')).build(canvas, trip)),
};
