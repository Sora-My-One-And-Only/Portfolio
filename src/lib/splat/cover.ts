import { link, SCREEN_VERTEX, type Program } from '../finale/gl';
import { A, B, field, type Stamp } from '../scene/splat-field';
import { SHEET_LIGHT, SHEET_RELIEF } from '../scene/splat-shader';
import { clamp, dice } from '../stage/maths';
import { link as told, PAIRS } from './link';

/** ページの入れ替わりで、墨が窓を覆いきるまで・流れ落ちるまで（ミリ秒） */
export const SHUT_MS = 430;
const DRAIN_MS = 820, SPLAT_MS = 330, SLIDE_MS = 700, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
interface Pour { host: HTMLElement; wide: number; high: number; unit: number; shots: (k: number) => Stamp[]; fill: number; drain: number; /** 覆いきったとき、1 度だけ */ full?: () => void; page: boolean }

/** ページの前にかぶさる、厚い墨。押した所から広がって、向こうで替わってから、下へ流れ落ちる。うしろの壁とは別の canvas に描く（壁の絵を、こわさないため） */
function sheet() {
  let gl: WebGL2RenderingContext | null = null, canvas: HTMLCanvasElement | null = null, ink: ReturnType<typeof field>, relief: Program, light: Program, form: WebGLTexture, frame: WebGLFramebuffer, none: WebGLVertexArrayObject, raf = 0, start = 0, now: Pour | null = null, phase: 'fill' | 'held' | 'drain' = 'fill', asked = false, plain: HTMLElement | null = null, size = '', hemmed = -1;
  const able = () => !!gl && !gl.isContextLost() && ink.ready() && relief.ready() && light.ready();
  /** シェーダーを、裏で組み立てておく（押した瞬間に組み立てると、画面が止まる） */
  function warm() {
    if (canvas || calm()) return; canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
    ink = field(gl); relief = link(gl, SCREEN_VERTEX, SHEET_RELIEF); light = link(gl, SCREEN_VERTEX, SHEET_LIGHT); form = gl.createTexture()!; frame = gl.createFramebuffer()!; none = gl.createVertexArray()!; const wait = () => { if (!gl || gl.isContextLost()) return; if (able()) { if (!now) hem(); } else window.setTimeout(wait, 150); }; wait();
  }
  function fit({ wide, high }: Pour) {
    const g = gl!, k = Math.min(1.25, devicePixelRatio || 1, Math.sqrt(1.5e6 / (wide * high))), [w, h] = [Math.max(2, Math.round(wide * k)), Math.max(2, Math.round(high * k))]; ink.size(wide, high, 1.1e6); ink.clear(); if (size === `${w}x${h}`) return; size = `${w}x${h}`; canvas!.width = w; canvas!.height = h;
    g.bindTexture(g.TEXTURE_2D, form); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const name of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, name, g.NEAREST); for (const name of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, name, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, frame); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, form, 0);
  }
  function draw({ wide, high, unit, shots }: Pour, k: number, drain: number) {
    const g = gl!, [w, h] = [canvas!.width, canvas!.height], lod = (px: number) => Math.min(ink.levels() - 1, Math.max(1, Math.round(Math.log2(px * unit * ink.scale)))); if (drain === 0) { ink.add(...shots(k)); ink.flush(); }
    g.disable(g.BLEND); g.bindVertexArray(none); g.viewport(0, 0, w, h); g.bindFramebuffer(g.FRAMEBUFFER, frame); let at = relief.use(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, ink.texture); g.uniform1i(at('ink'), 0); g.uniform1f(at('flip'), 0); g.uniform2f(at('wall'), wide, high); g.uniform2f(at('grid'), Math.ceil(wide * ink.scale), Math.ceil(high * ink.scale)); g.uniform1f(at('unit'), unit); g.uniform1f(at('drain'), drain); g.uniform3f(at('lods'), lod(8), lod(20), lod(48)); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, null); at = light.use(); g.bindTexture(g.TEXTURE_2D, form); g.uniform1i(at('form'), 0); g.uniform1f(at('flip'), 1); g.uniform2f(at('wall'), wide, high); g.uniform2f(at('size'), w, h); g.uniform1f(at('unit'), unit); const { light: a, deep: b } = PAIRS[told.work]; g.uniform3f(at('light'), ...a); g.uniform3f(at('deep'), ...b); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  function step(time: number) {
    raf = requestAnimationFrame(step); if (!now) return; if (!start) start = time; const t = time - start;
    if (phase === 'fill') { draw(now, clamp(t / now.fill), 0); if (t >= now.fill) { phase = 'held'; now.full?.(); if (!now.page) asked = true; } return; }
    if (phase === 'held') { if (asked) { phase = 'drain'; start = time; } return; }
    const k = clamp(t / now.drain); if (k >= 1) { drop(); return; } draw(now, 1, Math.max(0.0001, k * (0.55 + 0.45 * k)));
  }
  function drop() { cancelAnimationFrame(raf); canvas?.remove(); plain?.remove(); plain = null; if (now && phase === 'fill') now.full?.(); now = null; start = 0; asked = false; }
  function pour(next: Pour, name: string) {
    drop(); now = next; phase = 'fill'; asked = false; start = 0;
    if (!able()) { plain = Object.assign(document.createElement('i'), { className: `${name} sp-plain` }); plain.setAttribute('aria-hidden', 'true'); next.host.append(plain); return; }
    fit(next); canvas!.className = name; next.host.append(canvas!); raf = requestAnimationFrame(step);
  }
  /** 専用ページの紙の、上の端に垂れている墨。いまの組の色で描いて、CSS に渡す（world-splat-pages.css の --sp-hem） */
  function hem() {
    if (hemmed === told.work || !able()) return; hemmed = told.work; const [wide, high] = [1500, 168], drips = Array.from({ length: 13 }, (_, i): Stamp => { const far = 16 + 104 * dice(i, 4, 9) ** 1.8, r = 4.5 + 6 * dice(i, 8, 2); return { shape: 'jet', team: B, x: 58 + i * 116 + 62 * (dice(i, 1, 6) - 0.5), y: 30 + far / 2, w: far / 2 + r, h: r, turn: Math.PI / 2 }; });
    const stamps: Stamp[] = [{ shape: 'pool', team: B, x: wide / 2, y: -34, w: wide / 2 + 120, h: 72, seed: 3.4, hit: [0, 0], front: 1e5 }, ...drips, { shape: 'burst', team: A, x: 1318, y: 34, w: 52, seed: 5.2, front: 1 }, { shape: 'burst', team: A, x: 1210, y: 12, w: 26, seed: 8.8, front: 1 }], pour_: Pour = { host: document.body, wide, high, unit: 1, page: false, fill: 1, drain: 1, shots: () => stamps }; fit(pour_); draw(pour_, 1, 0); document.documentElement.style.setProperty('--sp-hem', `url(${canvas!.toDataURL('image/webp', 0.92)})`);
  }
  /** 押した所から広がる：1 つの大きな溜まりと、その先を走る、はじけた墨 */
  const wave = (wide: number, high: number, [x, y]: [number, number], unit: number, seed: number) => (k: number): Stamp[] => {
    const e = 1 - (1 - k) ** 2, far = Math.hypot(Math.max(x, wide - x), Math.max(y, high - y)), list: Stamp[] = [{ shape: 'pool', team: A, x: wide / 2, y: high / 2, w: wide / 2 + 90 * unit, h: high / 2 + 90 * unit, seed, hit: [x - wide / 2, y - high / 2], front: k >= 1 ? 1e5 : e * (far + 70 * unit) }];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + seed, d = far * (0.24 + 0.46 * dice(i, seed, 4)), at = d / far * 0.62, grow = clamp((k - at) / 0.34); if (grow > 0) list.push({ shape: 'burst', team: i % 4 === 3 ? B : A, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, w: (80 + 90 * dice(i, 3, seed)) * unit, seed: seed + i, front: grow }); }
    return list;
  };
  /** 5 発の墨が、続けて絵に当たる */
  const volley = (wide: number, high: number, unit: number, seed: number) => (k: number): Stamp[] => {
    const list: Stamp[] = [], r = Math.min(wide, high) * 0.36; ([[0.22, 0.34], [0.76, 0.26], [0.50, 0.66], [0.12, 0.82], [0.88, 0.80]] as const).forEach(([a, b], i) => { const grow = clamp((k - i * 0.11) / 0.36); if (grow > 0) list.push({ shape: 'burst', team: A, x: wide * a, y: high * b, w: r * (0.86 + 0.3 * dice(i, seed, 2)), seed: seed + i * 1.7, front: grow }); });
    if (k > 0.34) list.push({ shape: 'pool', team: A, x: wide / 2, y: high / 2, w: wide / 2 + 60 * unit, h: high / 2 + 60 * unit, seed, hit: [-0.1 * wide, 0], front: k >= 1 ? 1e5 : (1 - (1 - (k - 0.34) / 0.66) ** 2) * (Math.hypot(wide, high) * 0.62 + 70 * unit) }); return list;
  };
  return {
    warm,
    /** 前のページが、まだ見えている間は true */ falling: () => !!now?.page && phase === 'fill',
    /** 次のページに替わったあと、流れきるまでは true */ coming: () => !!now?.page && phase !== 'fill',
    /** ページの入れ替わり：at は、押した所（窓の上の px） */
    shut(at: [number, number] | null) { if (calm()) return; drop(); hem(); const [wide, high] = [innerWidth, innerHeight], unit = clamp(Math.min(wide / 100, high * 0.0172) / 14.3, 0.62, 1.8); pour({ host: document.body, wide, high, unit, page: true, fill: SHUT_MS, drain: DRAIN_MS, shots: wave(wide, high, at ?? [wide / 2, high * 0.9], unit, Math.random() * 6) }, 'sp-cover'); if (plain) phase = 'held'; },
    open() { asked = true; if (plain) { plain.classList.add('sp-gone'); const old = plain; window.setTimeout(() => { if (plain === old) drop(); }, 420); } }, drop,
    /** 絵の入れ替わり：host の上に墨を当て、覆いきったら swap を呼び、流し落とす */
    wash(host: HTMLElement | null, swap: () => void) { if (!host || calm() || !able() || now?.page) { swap(); return; } const [wide, high] = [host.clientWidth, host.clientHeight]; if (wide < 20) { swap(); return; } let done = false; pour({ host, wide, high, unit: clamp(wide / 900, 0.5, 1.4), page: false, fill: SPLAT_MS, drain: SLIDE_MS, shots: volley(wide, high, clamp(wide / 900, 0.5, 1.4), Math.random() * 9), full: () => { if (!done) { done = true; swap(); } } }, 'sp-wash'); },
  };
}
export const flood = sheet();
