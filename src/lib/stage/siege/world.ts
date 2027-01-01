import { boardArt, boards } from '../../siege/boards';
import { link, onTouch, say, WIDE } from '../../siege/link';
import type { Staged } from '../../scene/runner';
import { bandLift } from '../bands';
import { bandThread } from '../band-thread';
import { journey } from '../journey';
import type { Marks } from '../projector';

/** 板が画面をふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!boards.falling()) last = still(); return last; }; }

function put({ made, planks, steel }: NonNullable<Marks['boards']>) {
  const art = (image: ImageData, to = document.createElement('canvas')) => {
    to.width = image.width; to.height = image.height;
    to.getContext('2d')!.putImageData(image, 0, 0);
    return to;
  };
  boardArt.planks.splice(0, boardArt.planks.length, ...planks.map(image => art(image)));
  boardArt.steel = art(steel);
  const fill = () => {
    for (const to of document.querySelectorAll<HTMLCanvasElement>('.world-siege canvas[data-prop]:not([data-done])')) {
      const from = made.get(to.dataset.prop!);
      if (!from) continue;
      art(from, to);
      to.setAttribute('data-done', '');
    }
  };
  fill();
  const observer = new MutationObserver(fill), root = document.querySelector('.world-siege');
  if (root) observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/** レインボーシックス シージの世界：1 軒の家を、壁を抜きながら、まっすぐ奥へ進む。光は、開けた穴からだけ入ってくる */
export const SIEGE_WORLD: Staged = {
  thread: bandThread({
    world: 'siege', wide: WIDE, chase: 5, link, onTouch, say, patient,
    worker: () => new Worker(new URL('./world.worker.ts', import.meta.url), { type: 'module' }),
    read: h => ({ lift: bandLift('.world-siege', h) }),
    update({ boards }) { if (boards) return put(boards); },
  }),
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_300_000, 900_000], chase: 5 }, async trip => {
    const { build } = await import('./render');
    return build(canvas, trip, undefined, still, put);
  }),
};
