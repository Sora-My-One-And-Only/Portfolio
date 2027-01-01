import { compactGraphics } from '../../graphics';
import type { Staged } from '../../scene/runner';
import { blow, gale, hanging } from '../../wilds/gale';
import { link, onTouch, say, WIDE } from '../../wilds/link';
import { herdArt, stampede } from '../../wilds/stampede';
import { bandLift } from '../bands';
import { journey, type Trip } from '../journey';
import { box, placeTargets } from '../views';
import type { buildValley, Input, Setup } from './valley';

type Valley = Awaited<ReturnType<typeof buildValley>>;

const HERE = '.world-wilds';
/** 獣の群れが画面をふさぎきるまでは、前の場面のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!stampede.falling()) last = still(); return last; }; }

function board(box: ReturnType<Valley['sized']>) {
  const root = box && document.querySelector<HTMLElement>(HERE);
  if (box && root) for (const [key, size] of Object.entries(box)) root.style.setProperty(key, `${size.toFixed(1)}px`);
}

function present({ targets, puff }: ReturnType<Valley['draw']>) {
  if (targets) placeTargets(HERE, targets);
  if (puff) gale.gust = 1.4;
}

function decorate(goods: Valley['goods']) {
  const paint = (to: HTMLCanvasElement, image: ImageData) => {
    to.width = image.width; to.height = image.height;
    to.getContext('2d')!.putImageData(image, 0, 0);
    return to;
  };
  const props = new Map<string, ImageData>(goods.made);
  herdArt.splice(0, herdArt.length, ...goods.herdArt.map(image => paint(document.createElement('canvas'), image)));
  const fill = () => {
    for (const to of document.querySelectorAll<HTMLCanvasElement>(`${HERE} canvas[data-prop]:not([data-done])`)) {
      const image = props.get(to.dataset.prop!);
      if (image) paint(to, image).setAttribute('data-done', '');
    }
  };
  fill();
  const observer = new MutationObserver(fill);
  const root = document.querySelector(HERE);
  if (root) observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/** 画面の座標と入力だけを送り、絵と、絵に対応する押し場所を一緒に受け取る。未表示のフレームを溜めない。 */
async function separate(canvas: HTMLCanvasElement, setup: Setup, { signal, presented }: Trip) {
  const worker = new Worker(new URL('./valley.worker.ts', import.meta.url), { type: 'module' });
  let active = 0, shown = false, elapsed = 0, failure: Error | undefined;
  try {
    const goods = await new Promise<Valley['goods']>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('valley timeout')), 25000);
      const abort = () => { clearTimeout(timeout); reject(new Error('gone')); };
      signal.addEventListener('abort', abort, { once: true });
      const done = () => { clearTimeout(timeout); signal.removeEventListener('abort', abort); };
      worker.onerror = event => { event.preventDefault(); done(); reject(new Error(event.message)); };
      worker.onmessage = ({ data }) => { done(); if (data.error) reject(new Error(data.error)); else resolve(data.goods); };
      const init = canvas.transferControlToOffscreen();
      worker.postMessage({ setup, init }, [init]);
    });
    const stop = onTouch((egg, event) => worker.postMessage({ egg, event }));
    worker.onerror = event => { failure = new Error(event.message); };
    worker.onmessage = ({ data }) => {
      if (data.error) { failure = new Error(data.error); return; }
      if ('board' in data) return board(data.board);
      presented?.(data.presented);
      active--;
      const { pose, line } = data;
      shown = true;
      present(pose);
      say(line);
    };
    return {
      goods,
      sized(...size: Parameters<Valley['sized']>) {
        shown = false;
        worker.postMessage({ size });
      },
      draw(input: Input) {
        if (failure) throw failure;
        elapsed += input.dt;
        if (active < 2) {
          active++;
          input.dt = Math.min(elapsed, 0.1);
          elapsed = 0;
          worker.postMessage({ input });
        }
        return shown;
      },
      drop() { stop(); worker.terminate(); say(null); },
    };
  } catch (error) { worker.terminate(); throw error; }
}

async function open(canvas: HTMLCanvasElement, setup: Setup, trip: Trip) {
  const { buildValley } = await import('./valley');
  const field = await buildValley(canvas, setup, trip.gone);
  return {
    goods: field.goods, drop: field.drop,
    sized(...size: Parameters<Valley['sized']>) { board(field.sized(...size)); },
    draw(input: Input) { present(field.draw(input)); return true; },
  };
}

/** モンスターハンターワイルズの世界：1 つの草原が、荒廃期の昼から、嵐をくぐって、豊穣期の朝になる。スクロールすると、草の上を風が渡り、土地の時が進む */
const run = (make: typeof open | typeof separate): Staged['run'] => (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: compactGraphics() ? [240_000, 205_000] : [2_300_000, 900_000], chase: 5 }, async trip => {
    const { calm, small } = trip;
    let slim = !matchMedia(WIDE).matches, high = 0;
    const field = await make(canvas, { calm, small, slim, lite: compactGraphics(), start: still() ?? 0 }, trip);
    if (trip.gone()) { field.drop(); throw new Error('gone'); }
    const stop = decorate(field.goods);
    const papers = calm ? null : hanging();
    return {
      sized(w, h, scale) {
        high = h; slim = !matchMedia(WIDE).matches;
        field.sized(w, h, scale, slim);
      },
      draw(beat) {
        if (!calm) blow(beat.dt);
        const pane = beat.main && Math.abs(beat.p - 1) < 0.62 ? document.querySelector<HTMLElement>(`${HERE} [data-view='portrait']`) : null;
        const ready = field.draw({
          ...beat, ...link, gust: gale.gust, lift: slim && beat.main ? bandLift(HERE, high) : 0,
          view: pane ? box(pane, high) : undefined, hot: !!pane?.closest('.mw-card')?.matches(':hover'),
        });
        papers?.update();
        if (!ready) return false;
      },
      drop() { stop(); papers?.stop(); field.drop(); },
    };
  });

export const WILDS_WORLD: Staged = { run: run(open), thread: { run: run(separate) } };
