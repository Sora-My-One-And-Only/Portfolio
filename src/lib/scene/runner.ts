import { decodedImage } from '../decoded-image';
import { compactGraphics, rasterBudget } from '../graphics';
import { link, SCREEN_VERTEX, type Uniforms } from '../finale/gl';
import { SECTIONS } from '../navigation';
import { CUE } from '../stage/cue';
import { pinDown } from './pins';

/** 1 コマ分の材料 */
export interface Moment {
  /** 動き続ける時計（秒）。動きを減らす設定では止まったまま */
  clock: number;
  /** いまいる章。表紙が 0、プロフィールが 1、連絡先が 4、お礼が 5。間は、なめらかにつながる */
  chapter: number;
  aspect: number;
  /** 画面の高さに対する、画素 1 つの大きさ */
  pixel: number;
  /** 最後に合図（走査）を出してからの秒数 */
  pulse: number;
  /** 作品や記事の専用ページを開いているか。0（トップページ）から 1 へ、なめらかに変わる */
  aside: number;
  /** マウスの場所。画面の真ん中が 0、右と上が 1。まだ動かしていない間と、指で触る端末では (0, 0) のまま */
  pointer: [number, number];
}

export interface SceneSpec {
  /** 景色を描く。端末の力に合わせて、小さく描くことがある */
  scene: string;
  /** 景色を画面の大きさに広げて、雨や光のにじみを重ねる */
  finish: string;
  /** 使う絵。読めるまでは描き始めない */
  load: (gl: WebGL2RenderingContext) => Promise<Record<string, WebGLTexture>>;
  uniforms: (put: Uniforms, gl: WebGL2RenderingContext, now: Moment) => void;
  /** 合図を出してから、次を出せるまで（秒）。書かなければ、いつでも出せる */
  rest?: number;
  /** 描く画素数の上限。軽い景色だけ、ふつうより細かく描く */
  pixels?: number;
  /** いまの場所の決め方。書かなければ、画面の縦の位置から決める（whereAmI）。ここから受け取った場所は、渡す側がなめらかにしてあるので、そのまま使う */
  place?: () => number | null;
  /** 景色を描く前に、材料の絵を、その場で描く（彫った面の向きなど）。組み立ては 1 回だけ */
  bake?: (gl: WebGL2RenderingContext) => Baker;
  /** 景色の上に、絵を何枚も重ねて描く。組み立ては 1 回だけ */
  paint?: (gl: WebGL2RenderingContext) => Painter;
  /** 景色の中の物が、画面のどこに見えるか（左上が 0、右下が 1）。その物を指す印（data-pin。彩蛋の押す所など）が、そこに重なる */
  pins?: (now: Moment) => Record<string, readonly [number, number]>;
}

/** 景色の材料の描き手。size は、景色の画素数。返した絵は、load で読んだ絵と一緒に、景色へ渡る */
export interface Baker {
  ready: () => boolean;
  draw: (textures: Record<string, WebGLTexture>, now: Moment, size: readonly number[]) => Record<string, WebGLTexture>;
}

/** 景色の上に重ねる絵の描き手 */
export interface Painter {
  ready: () => boolean;
  draw: (textures: Record<string, WebGLTexture>, now: Moment) => void;
}

/** from から to までを、なめらかに 0 から 1 へ */
export const ramp = (value: number, from: number, to: number) => {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

/** はじめに描く画素数の上限と、遅い端末で下げていく割合・下限 */
const PIXELS = 1_900_000;
const SLOWER = 0.78;
const LOWEST = 0.3;
/** 1 コマがこれより長い状態が続いたら、小さく描く */
const HEAVY_MS = 27;
/** 何も動かしていないときは、間引いて描く */
const REST_MS = 30;

/** 景色が変わる章。お礼の章は、ヘッダーの一覧には出さないので、ここで足す */
const STOPS = [...SECTIONS, 'ending'];
export const SEAMS: readonly string[] = STOPS;

/** 章の並びから、いまの場所を数字にする。章の長さがばらばらでも、同じ章では同じ景色になる */
export function whereAmI() {
  const probe = innerHeight * 0.55;
  // 表紙の頭は、はじめから目印の所にあることにする（開いた瞬間を 0 にするため）
  let from = probe - scrollY;
  for (const [i, id] of STOPS.entries()) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top === undefined) return null;
    if (top > probe) return i + Math.max(0, probe - from) / Math.max(1, top - from);
    from = top;
  }
  return STOPS.length;
}

export interface Runner {
  /** 合図（走査）を出す。前の合図が済むまでは、何もせずに false を返す */
  pulse: () => boolean;
  stop: () => void;
}

/** Three.js で組んだ世界（lib/stage/stage.ts の staged）。描き方を自分で持っている */
export interface Staged {
  /** 縦長の低メモリ版。移譲済みの canvas は元へ戻せないので、失敗や版面の変更では作り直す。 */
  thread?: { wide?: string; preferred?: boolean; run: Staged['run'] };
  run: (canvas: HTMLCanvasElement, still: () => number | null, onFail: (error: unknown) => void, onReady: () => void) => Runner;
}

/** 画面のうしろに、ずっと動く景色を描く。別のタブを見ている間は止まる。描けない端末では onFail を呼ぶ */
export function runScene(canvas: HTMLCanvasElement, spec: SceneSpec, still: () => number | null, onFail: (error: unknown) => void, onReady: () => void, onPulse: () => void = () => {}): Runner {
  const lite = compactGraphics();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!context) {
    queueMicrotask(() => onFail(Error('webgl2')));
    return { pulse: () => false, stop() {} };
  }
  const gl = context;
  const scene = link(gl, SCREEN_VERTEX, spec.scene);
  const finish = link(gl, SCREEN_VERTEX, spec.finish);
  const painter = spec.paint?.(gl);
  const baker = spec.bake?.(gl);
  gl.bindVertexArray(gl.createVertexArray());

  const view = gl.createTexture();
  const frame = gl.createFramebuffer();
  let size = [0, 0];
  let textures: Record<string, WebGLTexture> | null = null;
  const budget = rasterBudget(lite, HEAVY_MS, 24, LOWEST, SLOWER, 0);
  let raf = 0;
  let last = 0;
  let drawnAt = 0;
  let clock = 0;
  let pulsedAt = 0;
  /** この時刻までは、次の合図を出さない。描き始めの合図も、1 回に数える */
  let restsUntil = Infinity;
  let chapter = -1;
  let scrolled = -1;
  let previousPage: number | null = null;
  let goal = 0;
  let aside = -1;
  let stopped = false;
  let shown = false;
  let turns = CUE.turns;
  const root = document.documentElement;
  const pointer: [number, number] = [0, 0];
  let aimed = [0, 0];
  const aim = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') aimed = [event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2];
  };

  function fit() {
    const ratio = Math.min(lite ? 1 : 1.5, devicePixelRatio || 1);
    const width = Math.max(2, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(2, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];
    const scale = Math.min(1, Math.sqrt((lite ? Math.min(300_000, spec.pixels ?? PIXELS) : spec.pixels ?? PIXELS) / (width * height))) * budget.scale;
    const next = [Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale))];
    if (next[0] === size[0] && next[1] === size[1]) return;
    size = next;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, view);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size[0], size[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, view, 0);
  }

  function pulse() {
    if (calm || performance.now() < restsUntil) return false;
    pulsedAt = clock;
    restsUntil = performance.now() + (spec.rest ?? 0) * 1000;
    onPulse();
    return true;
  }

  function draw() {
    fit();
    const now: Moment = { clock, chapter, aspect: size[0] / size[1], pixel: 1 / size[1], pulse: clock - pulsedAt, aside, pointer };
    const common = (put: Uniforms) => {
      gl.uniform1f(put('clock'), now.clock);
      gl.uniform1f(put('aspect'), now.aspect);
      gl.uniform1f(put('pixel'), now.pixel);
      gl.uniform1f(put('chapter'), now.chapter);
      spec.uniforms(put, gl, now);
    };
    const hung = baker ? { ...textures!, ...baker.draw(textures!, now, size) } : textures!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, size[0], size[1]);
    const put = scene.use();
    Object.entries(hung).forEach(([name, texture], i) => {
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(put(name), i + 1);
    });
    common(put);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    painter?.draw(textures!, now);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, view);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const end = finish.use();
    gl.uniform1i(end('view'), 0);
    common(end);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // いまの章。彩蛋の押す所を、その章が見えている間だけ出すのに使う（なめらかに近づく値なので、着ききる前に数える）
    const room = String(Math.floor(chapter + 0.02));
    if (root.dataset.room !== room) root.dataset.room = room;
    const spots = spec.pins?.(now);
    if (spots) pinDown(canvas, (name, w, h) => spots[name] && [spots[name][0] * w, spots[name][1] * h]);
  }

  function loop(time: number) {
    raf = 0;
    if (stopped || document.hidden) return;
    raf = requestAnimationFrame(loop);
    try {
      if (!textures || !scene.ready() || !finish.ready() || painter?.ready() === false || baker?.ready() === false) return;
      const page = still(), turned = scrollY !== scrolled || page !== previousPage;
      if (turned) {
        previousPage = page;
        scrolled = scrollY;
        goal = page ?? whereAmI() ?? goal;
        if (chapter < 0 || calm) chapter = goal;
      }
      const led = spec.place && page === null ? spec.place() : null;
      if (led !== null) goal = led;
      const moving = Math.abs(goal - chapter) > 0.0005;
      if (restsUntil === Infinity) { restsUntil = 0; pulse(); }
      // 彩蛋（lib/stage/egg.ts）が動いている間は、間引かずに描く
      const stirred = CUE.turns !== turns;
      turns = CUE.turns;
      // 文章のうしろの霧は画面と一緒に動くので、少しでもスクロールしたら描く。動きを減らす設定でも、景色はいまの章に合わせる
      if (shown && !moving && !turned && !stirred && (calm || time - drawnAt < REST_MS)) return;
      const delta = last ? Math.min(100, time - last) : 16;
      last = drawnAt = time;
      if (!calm) clock += delta / 1000;
      const ease = 1 - Math.exp(-delta / 190);
      // 専用ページから戻ってきたところだけは、なめらかに場所をつなぐ
      chapter = led !== null && aside < 0.02 ? led : chapter + (goal - chapter) * ease;
      const chase = calm ? 1 : 1 - Math.exp(-delta / 90);
      pointer.forEach((at, i) => { pointer[i] = at + (aimed[i] - at) * chase; });
      const away = page === null ? 0 : 1;
      aside = aside < 0 || calm ? away : aside + (away - aside) * ease;
      draw();
      if (!shown) { shown = true; onReady(); }
      // 続けて遅いときだけ下げる（一度だけの引っかかりでは下げない）
      budget.sample(delta, moving || turned);
    } catch (error) {
      stop();
      onFail(error);
    }
  }
  const wake = () => { last = 0; if (!raf && !stopped) raf = requestAnimationFrame(loop); };
  const resize = new ResizeObserver(() => { scrolled = -1; shown = false; wake(); });
  resize.observe(canvas);
  // 言語を切り替えると章の長さが変わるので、場所を測り直す
  const grow = new ResizeObserver(() => { scrolled = -1; });
  grow.observe(document.body);
  const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', wake);
  addEventListener('pointermove', aim, { passive: true });

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    resize.disconnect();
    grow.disconnect();
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('visibilitychange', wake);
    removeEventListener('pointermove', aim);
    delete root.dataset.room;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  spec.load(gl).then(made => { textures = made; wake(); }, error => { if (!stopped) { stop(); onFail(error); } });
  return { pulse, stop };
}

/** 絵を読んで、くり返し貼れる材料にする */
export async function tile(gl: WebGL2RenderingContext, url: string, repeat = true) {
  const image = await decodedImage(url);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}
