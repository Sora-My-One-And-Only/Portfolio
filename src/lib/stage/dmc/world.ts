import type { Staged } from '../../scene/runner';
import { blackPlate } from '../../dmc/cover';
import { link, onTouch, say, WIDE } from '../../dmc/link';
import { bandThread } from '../band-thread';
import { journey } from '../journey';

/** 黒い板が画面をふさぐまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!blackPlate.falling()) last = still(); return last; }; }
/** Devil May Cry 5 の世界：章が変わるたびに、いま見ている画面を、文章ごと、剣で切る。切り方は 5 通りで、進むほど手数が増える */
export const DMC_WORLD: Staged = {
  thread: bandThread({
    world: 'dmc', wide: WIDE, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_100_000, 800_000], chase: Infinity },
    async trip => (await import('./render')).build(canvas, trip)),
};
