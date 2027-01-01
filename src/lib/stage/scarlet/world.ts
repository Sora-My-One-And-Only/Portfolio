import type { Staged } from '../../scene/runner';
import { link, onTouch, say } from '../../scarlet/link';
import { WIDE } from '../../scarlet/wide';
import { look } from './views';
import { slit } from '../../scarlet/slit';
import { bandThread } from '../band-thread';
import { journey } from '../journey';

/** 幕がふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!slit.falling()) last = still(); return last; }; }
/** SCARLET NEXUS の世界：白い霧と、上から垂れた線。線を挿した所にだけ、色と力が通る。絵を描く所は、画面の部品（data-view）の場所にぴったり合わせる */
export const SCARLET_WORLD: Staged = {
  thread: bandThread({
    world: 'scarlet', wide: WIDE, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    read(high) {
      return { circuit: look(high), controls: { ...link, sent: -1e9, near: link.near || performance.now() - link.sent < 1600 } };
    },
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_700_000, 1_150_000], chase: Infinity },
    async trip => (await import('./render')).build(canvas, trip)),
};
