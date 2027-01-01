import { link, SCREEN_VERTEX } from '../finale/gl';
import { GLOW, LINES_FRAGMENT, LINES_VERTEX } from './figure-shader';
import { blank, inflating, rabbit, type Grid, type Part, type Shape } from './shapes';
import { watchView } from '../in-view';

/** 形の作り方。parts があれば、部品ごとに分けて、すき間の時間に作っておける */
export type Make = ((grid: Grid) => Shape) & { parts?: Part[] };
export interface Figure {
  /** 次に見せる形。組み替わる途中なら、終わってから向かう */
  show: (name: string) => void;
  /** 映像を手で回す */
  turn: (dx: number, dy: number) => void;
  /** 映像を、ゆりかごのように左右へかたむける。手を離すと、ゆれながら戻る。回してあったら、正面へ向け直す */
  tip: (dx: number) => void;
  /** 形を、使う前に、すき間の時間で少しずつ作っておく（一度に作ると、画面が 0.1 秒ほど止まるため） */
  prepare: (name: string) => void;
  stop: () => void;
}
interface Held { at: WebGLTexture; hue: WebGLTexture }

const SWEEP_MS = 1100;
const GRID: Grid = { cols: 380, rows: 190 };
// 「自己紹介」と「お礼」で同じ形。座標と色の配列だけを共有し、GPU の絵は画布ごとに持つ。
let studioRabbit: Shape | undefined;
/** 映像の真ん中（下からの割合）・上下の半分・光の出る足もと（上からの割合） */
const [MIDDLE, SIZE, FOOT] = [0.57, 0.35, 0.93];
/** 描く画素数の上限 */
const PIXELS = 1_100_000;

/** 透けた画布に、立体映像を 1 つ描き続ける。画面の外にある間と、別のタブを見ている間は止まる */
export function runFigure(canvas: HTMLCanvasElement, shapes: Record<string, Make>, pitches: Record<string, number>, first: string, onFail: (error: unknown) => void): Figure {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!context) {
    queueMicrotask(() => onFail(Error('webgl2')));
    return { show() {}, turn() {}, tip() {}, prepare() {}, stop() {} };
  }
  const gl = context;
  const lines = link(gl, LINES_VERTEX, LINES_FRAGMENT);
  const glow = link(gl, SCREEN_VERTEX, GLOW);
  gl.bindVertexArray(gl.createVertexArray());
  const deep = !!gl.getExtension('EXT_color_buffer_float');
  const view = gl.createTexture();
  const frame = gl.createFramebuffer();
  const held = new Map<string, Held>();
  const hold = (shape: Shape): Held => {
    const make = (inner: number, type: number, values: ArrayBufferView) => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, GRID.cols, GRID.rows, 0, gl.RGBA, type, values);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      return texture;
    };
    return { at: make(gl.RGBA32F, gl.FLOAT, shape.at), hue: make(gl.RGBA8, gl.UNSIGNED_BYTE, shape.hue) };
  };
  const get = (name: string) => {
    if (!held.has(name)) {
      const make = shapes[name];
      held.set(name, hold(make === rabbit ? studioRabbit ??= make(GRID) : make(GRID)));
    }
    return held.get(name)!;
  };

  let from = hold(blank(GRID));
  let to = from;
  let [shown, wanted] = ['', first];
  let [sweep, pitch, clock, last, raf] = [1, pitches[first] ?? 0, 0, 0, 0];
  let [visible, stopped] = [false, false];
  let [width, height] = [0, 0];
  const pointer = { goal: 0, at: 0 };
  const spin = { x: 0, y: 0, vx: 0 };
  const cradle = { at: 0, speed: 0, faces: false };

  function fit() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const scale = Math.min(ratio, Math.sqrt(PIXELS / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
    const [w, h] = [Math.max(2, Math.round(canvas.clientWidth * scale)), Math.max(2, Math.round(canvas.clientHeight * scale))];
    if (w === width && h === height) return;
    [width, height] = [canvas.width, canvas.height] = [w, h];
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, view);
    if (deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, view, 0);
  }

  function draw() {
    const aspect = width / height;
    // 横に細い画布では、はみ出さない大きさにする
    const size = Math.min(SIZE, aspect * 0.42);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const put = lines.use();
    [from.at, to.at, from.hue, to.hue].forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(put(['fromAt', 'toAt', 'fromHue', 'toHue'][i]), i + 1);
    });
    const values = { sweep, clock, aspect, size, middle: MIDDLE, pitch: pitch + spin.y, yaw: spin.x + pointer.at * 0.4 + Math.sin(clock * 0.45) * 0.28, roll: cradle.at, thick: Math.max(0.9 / height, size / GRID.rows * 0.62) };
    for (const [name, value] of Object.entries(values)) gl.uniform1f(put(name), value);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, GRID.cols * 2, GRID.rows);
    gl.disable(gl.BLEND);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, view);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const set = glow.use();
    gl.uniform1i(set('lines'), 0);
    for (const [name, value] of Object.entries({ flip: 1, clock, aspect, size, middle: MIDDLE, foot: FOOT })) gl.uniform1f(set(name), value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(time: number) {
    raf = 0;
    if (stopped || !visible || document.hidden) return;
    raf = requestAnimationFrame(loop);
    try {
      if (!lines.ready() || !glow.ready()) return;
      // 描くのが間に合わない端末でも、組み替わる長さは同じにする
      const delta = last ? Math.min(400, time - last) : 16;
      last = time;
      if (!calm) clock += delta / 1000;
      if (wanted !== shown && sweep >= 1) { [from, to, shown] = [to, get(wanted), wanted]; sweep = calm ? 1 : 0; }
      sweep = Math.min(1, sweep + delta / SWEEP_MS);
      const ease = calm ? 1 : 1 - Math.exp(-delta / 260);
      pitch += ((pitches[shown] ?? 0) - pitch) * ease;
      pointer.at += (pointer.goal - pointer.at) * ease;
      // 手を離すと、勢いを残して回り、ゆっくり正面へ戻る
      spin.x = (spin.x + spin.vx * delta) * Math.exp(-delta / 2600);
      spin.y *= Math.exp(-delta / 1400);
      spin.vx *= Math.exp(-delta / 420);
      if (cradle.faces) spin.x *= Math.exp(-delta / 240);
      const beat = Math.min(delta, 50) / 1000;
      cradle.speed += (-cradle.at * 34 - cradle.speed * 2.4) * beat;
      cradle.at += cradle.speed * beat;
      fit();
      draw();
    } catch (error) {
      stop();
      onFail(error);
    }
  }
  const wake = () => { last = 0; if (!raf && !stopped) raf = requestAnimationFrame(loop); };
  const move = (event: PointerEvent) => { if (event.pointerType === 'mouse' && !calm) pointer.goal = event.clientX / innerWidth * 2 - 1; };
  const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
  const seen = watchView(entry => { visible = entry.isIntersecting; if (visible) wake(); });
  seen.observe(canvas);
  addEventListener('pointermove', move, { passive: true });
  canvas.addEventListener('webglcontextlost', lost);
  document.addEventListener('visibilitychange', wake);

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    seen.disconnect();
    removeEventListener('pointermove', move);
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('visibilitychange', wake);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  return {
    show(name) { wanted = name; },
    turn(dx, dy) { cradle.faces = false; spin.vx = dx * 0.0011; spin.x += dx * 0.007; spin.y = Math.max(-0.7, Math.min(0.7, spin.y + dy * 0.004)); },
    tip(dx) { cradle.speed = Math.max(-3.4, Math.min(3.4, cradle.speed - dx * 0.045)); cradle.faces = true; spin.vx = 0; },
    prepare(name) {
      const { parts } = shapes[name], work = parts && inflating(GRID, parts);
      const later = (go: () => void) => { if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 500 }); else setTimeout(go, 40); };
      const go = () => {
        if (stopped || !work || held.has(name)) return;
        const step = work.next();
        if (step.done) held.set(name, hold(step.value)); else later(go);
      };
      later(go);
    },
    stop,
  };
}
