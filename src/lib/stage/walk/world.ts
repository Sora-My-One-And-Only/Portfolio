import type { Staged } from '../../scene/runner';
import { peek } from '../../walk/peek';
import { bubble } from '../../walk/bubble';
import { link, onTouch, say, WIDE } from '../../walk/link';
import { bandThread } from '../band-thread';
import { journey } from '../journey';

/** 友だちの顔が画面をふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!peek.falling()) last = still(); return last; }; }

/** Big Walk の世界：海辺から、友だち 5 羽と、ずっと歩いていく。章の版面は、道の上に立っていて、歩いて近づき、横を通りすぎる */
export const WALK_WORLD: Staged = {
  thread: bandThread({
    world: 'walk', wide: WIDE, chase: 5.5, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    read() {
      const over = document.querySelector<HTMLElement>('.world-walk :is(a, button, [role=tab]):is(:hover, :focus-visible):not([data-spot])');
      const rect = over?.getBoundingClientRect();
      return { locale: document.documentElement.lang, aim: rect && { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } };
    },
    update({ chat }) { if (chat) bubble(chat); },
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_500_000, 1_000_000], chase: 5.5 },
    async trip => (await import('./render')).build(canvas, trip)),
};
