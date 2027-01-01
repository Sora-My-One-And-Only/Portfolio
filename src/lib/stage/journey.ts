import { compactGraphics, rasterBudget } from '../graphics';
import { rest } from '../rest';
import type { Staged } from '../scene/runner';

const IDS = ['top', 'about', 'works', 'analysis', 'contact', 'ending'], LAST = IDS.length - 1;
export { rest };

export interface Beat {
  /** いまの章（0〜5）。章に着いている間は整数、次の章へ移る間は、その間の値 */
  p: number;
  dt: number;
  /** 止まらない時計（秒）。動きを減らす設定では、止まったまま */
  time: number;
  /** 遠くの章へ一気に飛ぶときの、幕の濃さ（0〜1） */
  veil: number;
  /** トップページを見ている間は true。専用ページのうしろにいる間は false */
  main: boolean;
}
export interface Rig { sized(wide: number, high: number, scale: number): void; draw(beat: Beat): void | false; drop(): void }
interface Options { position?: () => number | null; bandsOnly?: boolean; /** 描く画素の数の上限（パソコン・スマホ） */ pixels: [number, number]; /** スクロールに、景色が追いつく速さ。Infinity なら、ぴったり一緒に動く（幕も出さない） */ chase?: number }
/** calm：動きを減らす設定。small：スマホ。gone：組み立てている間に、もう閉じられた */
export interface Trip { signal: AbortSignal; calm: boolean; small: boolean; gone: () => boolean; presented?: (time: number) => void }

/** 章から章へ、1 つの場所の中を進んでいく 3D の世界の、毎コマの進め方。何を描くかは、make が作って返す */
export function journey([canvas, still, onFail, onReady]: Parameters<Staged['run']>, { pixels, chase = 5, bandsOnly, position }: Options, make: (trip: Trip) => Promise<Rig>): ReturnType<Staged['run']> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
  const controller = new AbortController();
  const lite = compactGraphics();
  const budget = rasterBudget(lite, 25, 30, 0.5, 0.84, 30);
  let [raf, last, time, stopped, size, p, first, warp, before, veil] = [0, 0, 0, false, '', -1, true, false, 0, 0], rig: Rig | null = null;

  // 画面側が軽くても、別スレッドの背景が追いつかないときは、実際に描き終わった間隔で判断する。
  let lastDraw: number | undefined;
  function presented(now: number) {
    if (lastDraw !== undefined) budget.sample(now - lastDraw, !document.hidden);
    lastDraw = now;
  }
  function fit() {
    const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)], scale = Math.min(lite ? 1 : 2, devicePixelRatio || 1, Math.sqrt((lite ? Math.min(300_000, pixels[+small]) : pixels[+small]) / (wide * high))) * budget.scale, next = `${wide}x${high}@${scale}`;
    if (next === size) return;
    size = next; rig!.sized(wide, high, scale);
  }
  function place(page: number | null) {
    if (page !== null) return page;
    if (position) return position() ?? Math.max(0, p);
    if (bandsOnly) return 0;
    let next: DOMRect | undefined;
    for (let i = LAST; i >= 0; i--) {
      const box = document.getElementById(IDS[i])?.getBoundingClientRect();
      if (!box || box.top > 1) { next = box; continue; }
      if (!next) return i;
      const leave = box.bottom - innerHeight, gap = next.top - leave;
      return calm ? (next.top < innerHeight * 0.5 ? i + 1 : i) : i + Math.min(1, Math.max(0, -leave / Math.max(1, gap)));
    }
    return 0;
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const gap = now - last, dt = last ? Math.min(0.05, gap / 1000) : 0.016;
    last = now;
    if (document.hidden) return;
    try {
      if (!calm) time += dt;
      fit();
      const page = still(), goal = place(page);
      if (p < 0 || calm || chase === Infinity) p = goal;
      else if (warp || Math.abs(goal - p) > 1.35) {
        // 遠くの章へ一気に飛ぶとき：幕に沈めて、スクロールが落ち着いてから、着く少し手前へ移す
        warp = true; veil = Math.min(1, veil + dt * 7);
        if (veil === 1 && Math.abs(goal - before) < 0.004) { p = goal - Math.sign(goal - p) * Math.min(0.26, Math.abs(goal - p)); warp = false; }
      } else { p += (goal - p) * (1 - Math.exp(-dt * chase)); if (Math.abs(goal - p) < 0.0004) p = goal; veil = Math.max(0, veil - dt * 1.9); }
      before = goal;
      if (rig!.draw({ p, dt, time, veil, main: page === null }) === false) return;
    } catch (error) { stop(); return onFail(error); }
    if (first) { first = false; onReady(); }
    // 重い端末では、画素を少しずつ減らす
    if (lastDraw === undefined) budget.sample(gap);
  }
  const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
  function stop() {
    if (stopped) return;
    stopped = true;
    controller.abort();
    cancelAnimationFrame(raf);
    canvas.removeEventListener('webglcontextlost', lost);
    rig?.drop();
  }
  canvas.addEventListener('webglcontextlost', lost);
  // 組み立ては、入るときの絵が動いている間に、少しずつ進める
  rest().then(() => make({ calm, small, presented, signal: controller.signal, gone: () => stopped })).then(made => {
    if (stopped) return made.drop();
    rig = made; raf = requestAnimationFrame(frame);
  }).catch(error => { if (!stopped) { stop(); onFail(error); } });
  return { pulse: () => false, stop };
}
