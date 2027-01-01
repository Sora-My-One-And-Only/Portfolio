import type { Staged } from '../../scene/runner';
import { paintCover } from '../../sifu/cover';
import { link, onTouch, say, WIDE } from '../../sifu/link';
import { board } from '../../sifu/board';
import { bandThread } from '../band-thread';
import { journey } from '../journey';

/** 筆が画面を塗りつぶすまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!paintCover.falling()) last = still(); return last; }; }
/** 師父の世界：動かない舞台が 6 枚。スクロールすると、うさぎの一手が太い筆になって、画面をまるごと、次の章に塗り替える。色は章ごとに 1 色 */
export const SIFU_WORLD: Staged = {
  thread: bandThread({
    world: 'sifu', wide: WIDE, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    update({ unit, pegs }) {
      if (unit) board.unit = unit;
      if (pegs) for (const one of document.querySelectorAll<HTMLElement>('.world-sifu [data-peg]')) {
        const at = pegs[Number(one.dataset.peg)];
        if (one.style.transform !== at) one.style.transform = at;
      }
    },
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 900_000], chase: Infinity },
    async trip => (await import('./render')).build(canvas, trip)),
};
