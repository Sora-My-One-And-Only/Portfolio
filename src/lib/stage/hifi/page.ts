import { AlwaysStencilFunc, BufferAttribute, BufferGeometry, Camera, EqualStencilFunc, FramebufferTexture, KeepStencilOp, Mesh, type PerspectiveCamera, PlaneGeometry, ReplaceStencilOp, Scene, ShaderMaterial, type Texture, Vector2, Vector4, type WebGLRenderer } from 'three';
import type { Air } from './toon';
import { type Ground, grounds } from './ground';
import { INK, rgb } from './paint';

export type Pt = [number, number];
/** 枠 1 つを描いている間の、位置と大きさ（画素、左上が 0） */
export interface Frame { x: number; y: number; w: number; h: number; /** 着いてからの、拍の中の勢い（打った瞬間 1） */ hit: number }
const PAPER = rgb('#fffdf4');

/** 漫画の 1 ページ：枠で切り抜き、墨の枠線を引き、ページを丸ごと 2 つに割る */
export function page(renderer: WebGLRenderer, air: Air) {
  const none = new Camera(), stage = new Scene(), back = grounds(), stencil = renderer.state.buffers.stencil, quad = new PlaneGeometry(2, 2); let [W, H, ref, unit] = [2, 2, 0, 10], box: [number, number, number, number] = [0, 0, 2, 2], shot: FramebufferTexture | null = null;
  const own = { canvas: { value: new Vector2(1, 1) }, hue: { value: new Vector4(0, 0, 0, 1) } };
  const flat = new ShaderMaterial({ uniforms: own, depthTest: false, depthWrite: false, transparent: true, side: 2, vertexShader: 'uniform vec2 canvas; void main() { gl_Position = vec4(position.x / canvas.x * 2.0 - 1.0, 1.0 - position.y / canvas.y * 2.0, 0.0, 1.0); }', fragmentShader: 'uniform vec4 hue; void main() { gl_FragColor = hue; }' });
  // 割れたページの半分：前の 1 枚を、ずらして貼る
  const torn = { canvas: own.canvas, map: { value: null as Texture | null }, move: { value: new Vector4() }, mid: { value: new Vector2() } }, half = new ShaderMaterial({ uniforms: torn, depthTest: false, depthWrite: false, side: 2, vertexShader: 'uniform vec2 canvas, mid; uniform vec4 move; varying vec2 vAt; void main() { vAt = vec2(position.x, canvas.y - position.y) / canvas; vec2 d = position.xy - mid, p = mid + mat2(move.w, move.z, -move.z, move.w) * d + move.xy; gl_Position = vec4(p.x / canvas.x * 2.0 - 1.0, 1.0 - p.y / canvas.y * 2.0, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 vAt; void main() { gl_FragColor = vec4(textureLod(map, vAt, 0.0).rgb, 1.0); }' });
  const shape = new BufferGeometry(), spots = new Float32Array(3 * 600); shape.setAttribute('position', new BufferAttribute(spots, 3)); const brush = new Mesh<BufferGeometry, ShaderMaterial>(shape, flat), sheet = new Mesh(quad, back.look); for (const one of [brush, sheet]) { one.frustumCulled = false; stage.add(one); }
  const show = (one: Mesh) => { brush.visible = one === brush; sheet.visible = one === sheet; renderer.render(stage, none); };
  /** 三角形の列（画素） */
  function tris(list: Pt[], look: ShaderMaterial = flat) { const n = Math.min(600, list.length); for (let i = 0; i < n; i++) { spots[i * 3] = list[i][0]; spots[i * 3 + 1] = list[i][1]; } shape.getAttribute('position').needsUpdate = true; shape.setDrawRange(0, n); brush.material = look; show(brush); }
  const fan = (p: Pt[]) => p.slice(2).flatMap((q, i) => [p[0], p[i + 1], q]);
  /** 多角形を、外へ far だけ広げた角（角は、とがらせたまま） */
  function grown(p: Pt[], far: (i: number) => number) {
    const n = p.length, sign = Math.sign(p.reduce((sum, [x, y], i) => { const [u, v] = p[(i + 1) % n]; return sum + x * v - u * y; }, 0)) || 1, side = p.map((a, i) => { const b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l * sign, ny = -(b[0] - a[0]) / l * sign, f = far(i); return { x: a[0] + nx * f, y: a[1] + ny * f, dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; });
    return side.map((s, i) => { const o = side[(i + n - 1) % n], d = o.dx * s.dy - o.dy * s.dx; if (Math.abs(d) < 0.05) return [s.x, s.y] as Pt; const t = ((s.x - o.x) * s.dy - (s.y - o.y) * s.dx) / d; return [o.x + o.dx * t, o.y + o.dy * t] as Pt; });
  }
  const paint = (hue: number[], alpha = 1) => own.hue.value.set(hue[0], hue[1], hue[2], alpha);
  const scissor = (on: boolean, [x, y, w, h] = box) => { renderer.setScissorTest(on); if (on) { const [l, t, r, b] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), Math.min(W, Math.ceil(x + w)), Math.min(H, Math.ceil(y + h))]; renderer.setScissor(l, H - b, Math.max(0, r - l), Math.max(0, b - t)); } };
  const stencils = (func: number, op: number, write: number) => { stencil.setLocked(false); stencil.setTest(true); stencil.setMask(write); stencil.setFunc(func as never, ref, 0xff); stencil.setOp(KeepStencilOp, KeepStencilOp, op as never); stencil.setLocked(true); };
  return {
    size(w: number, h: number, u: number) { W = w; H = h; unit = u; own.canvas.value.set(w, h); renderer.setPixelRatio(1); renderer.setSize(w, h, false); shot?.dispose(); shot = null; },
    get wide() { return W; }, get high() { return H; }, get unit() { return unit; },
    /** 紙を敷く */
    begin(paper: Ground | null, beat: number) { stencil.setLocked(false); stencil.setMask(0xff); renderer.setViewport(0, 0, W, H); renderer.setScissorTest(false); renderer.setClearColor(`rgb(${PAPER.map(v => Math.round(v * 255)).join(',')})`); renderer.clear(true, true, true); ref = 0; stencil.setTest(false); if (paper) { back.set(paper, [0, 0, W, H], [W, H], unit * 0.62, 0, beat); show(sheet); } },
    /** 枠で切り抜き始める */
    cut(p: Pt[]) {
      ref = ref % 250 + 1; const [xs, ys] = [p.map(q => q[0]), p.map(q => q[1])], [l, t] = [Math.min(...xs), Math.min(...ys)]; box = [l, t, Math.max(...xs) - l, Math.max(...ys) - t]; scissor(true, [box[0] - 2, box[1] - 2, box[2] + 4, box[3] + 4]); renderer.clear(false, true, false);
      stencils(AlwaysStencilFunc, ReplaceStencilOp, 0xff); own.hue.value.set(1, 1, 1, 1); flat.colorWrite = false; tris(fan(p)); flat.colorWrite = true; stencils(EqualStencilFunc, KeepStencilOp, 0);
    },
    /** 切り抜きの中に、地を敷く。斜めの格子でも端が残らないよう、切り抜いた形ぜんたいに広げる。爆発だけを描くとき（only）は、f の大きさのまま */
    ground(look: Ground, f: Frame, beat: number, swell = 1) { back.set(look, look.burst?.only ? [f.x, f.y, f.w, f.h] : box, [W, H], unit * 0.78, unit * 0.28, beat, swell); show(sheet); },
    /** 場面を描く。カメラは枠の大きさで決めてあり、枠の外まで続きを描ける */
    scene(scene: Scene, eye: PerspectiveCamera, f: Frame) { eye.setViewOffset(f.w, f.h, -f.x, -f.y, W, H); eye.updateMatrixWorld(); air.frame.value.set(W, H); renderer.render(scene, eye); },
    deep: () => renderer.clear(false, true, false),
    /** 切り抜きを外す（枠からはみ出して描くとき） */
    free() { stencil.setLocked(false); stencil.setTest(false); stencil.setLocked(true); scissor(false); renderer.clear(false, true, false); },
    /** 墨の枠線。辺ごとに、少しずつ太さが違う */
    frame(p: Pt[], seed: number, fat = 0.36) { const q = grown(p, i => unit * fat * (0.78 + 0.5 * ((seed * 0.37 + i * 0.61) % 1))), n = p.length; paint([...INK]); tris(p.flatMap((a, i) => { const [b, c, d] = [p[(i + 1) % n], q[(i + 1) % n], q[i]]; return [a, b, c, a, c, d]; })); },
    fill(p: Pt[], hue: string, alpha = 1) { paint(rgb(hue), alpha); tris(fan(p)); }, tris(list: Pt[], hue: string, alpha = 1) { paint(rgb(hue), alpha); tris(list); }, grown,
    end() { stencil.setLocked(false); stencil.setTest(false); renderer.setScissorTest(false); },
    /** いまの画面を、1 枚の絵として取っておく（このあと、2 つに割る） */
    keep() { shot ??= new FramebufferTexture(W, H); renderer.copyFramebufferToTexture(shot, new Vector2(0, 0)); torn.map.value = shot; },
    get kept() { return !!shot; },
    /** 取っておいたページの、線の片側だけを、ずらして貼る */
    half(p: Pt[], move: Pt, turn: number) { torn.mid.value.set(W / 2, H / 2); torn.move.value.set(move[0], move[1], Math.sin(turn), Math.cos(turn)); half.uniforms = torn; tris(fan(p), half); brush.material = flat; },
    drop() { shot?.dispose(); flat.dispose(); half.dispose(); back.look.dispose(); shape.dispose(); quad.dispose(); },
  };
}
export type Page = ReturnType<typeof page>;
