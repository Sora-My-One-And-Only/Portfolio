import type { Staged } from '../../scene/runner';
import { link, onTouch, say, WIDE } from '../../ryza/link';
import { viewsIn } from '../views';
import { whirl } from '../../ryza/whirl';
import { bandThread } from '../band-thread';
import { journey } from '../journey';

/** 渦がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!whirl.falling()) last = still(); return last; }; }
/** ライザのアトリエの世界：水粉画の夏。平常のものを、ひとつの釜で混ぜる。絵を描く所は、画面の部品（data-view）の場所にぴったり合わせる */
export const RYZA_WORLD: Staged = {
  thread: bandThread({
    world: 'ryza', wide: WIDE, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    read(high) {
      const items = viewsIn('.world-ryza', high);
      const shot = items.deep?.on && document.querySelector('.world-ryza [data-shot]');
      return { items, edge: shot ? parseFloat(getComputedStyle(shot).borderTopWidth) || 0 : 0 };
    },
    update({ sunk }) {
      if (sunk != null) document.querySelector('.world-ryza [data-shot]')?.toggleAttribute('data-sunk', sunk);
    },
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_700_000, 1_150_000], chase: Infinity },
    async trip => (await import('./render')).build(canvas, trip)),
};
