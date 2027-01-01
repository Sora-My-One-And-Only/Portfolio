import { LinearFilter, LinearMipmapLinearFilter, type Texture, Vector2, Vector3, Vector4, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { NOISE } from '../../finale/gl';
import { screen } from '../glow';
import { INK, inked } from './print';

/** 海報に刷る、色の面（文章の下）。場所は、画面の px（左上が原点） */
export interface Field { x: number; y: number; w: number; h: number; tint: string; /** 縁の傾き（px） */ lean?: number; round?: number; /** 墨の枠の太さ */ rim?: number }
/** 破れ目。中心と半径（px）、開き具合（0〜1） */
export interface Hole { x: number; y: number; rx: number; ry: number; open: number }
/** 1 枚の海報の割り付け。rays は、うしろの放射の光の、中心（px）と強さ */
export interface Sheet { fields: Field[]; sky: [string, string]; rays?: [number, number, number]; /** まわりの白い縁（px）：上と、ほかの 3 つ */ rim: [number, number] }
/** 刷れる色の面の数・破らない所の数・破れ目の数 */
export const BOXES = 12, KEEPS = 6, HOLES = 4;

const COMMON = `uniform vec2 size; uniform float unit; ${NOISE}
float rough(vec2 p) { return noise(p) * 0.55 + noise(p * 2.3 + 7.1) * 0.29 + noise(p * 5.1 + 3.7) * 0.16; }
float boxed(vec2 p, vec4 b, float lean, float r) { vec2 h = b.zw * 0.5, q = p - b.xy - h; q.x += lean * q.y / max(b.w, 1.0); q = abs(q) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }`;

/** 1 枚の海報を刷る：平らな色・墨の線・色の面・紙のしわ・縦の継ぎ目。色の版は、墨の版から、わずかにずらす */
const POSTER = `${COMMON}
uniform sampler2D tone, turn, creases; uniform vec4 box[${BOXES}], boxTint[${BOXES}], boxForm[${BOXES}]; uniform vec3 skyTop, skyLow, rays, black, cream; uniform vec2 rim; uniform float strips, seed;
vec4 colour(vec2 p) { return textureLod(tone, vec2(p.x / size.x, 1.0 - p.y / size.y), 0.0); }
vec4 shape(vec2 p) { return textureLod(turn, vec2(p.x / size.x, 1.0 - p.y / size.y), 0.0); }
vec3 picture(vec2 p) {
  vec2 slip = vec2(1.3, -1.0) * unit; vec4 a = colour(p), b = shape(p), c = colour(p + slip), s = shape(p + slip * vec2(-0.8, 1.0));
  vec3 air = mix(skyTop, skyLow, smoothstep(0.0, 0.60, p.y / size.y)); if (rays.z > 0.0) { vec2 d = p - rays.xy; float k = fract(atan(d.y, d.x) / 0.2243995 + 0.13), w = 0.004 + 0.8 / max(length(d), 40.0); air = mix(air, mix(air, vec3(1.0, 0.97, 0.86), 0.62), rays.z * (smoothstep(0.27 - w, 0.27 + w, k) - smoothstep(0.73 - w, 0.73 + w, k))); }
  float dark = 1.0 - smoothstep(0.1, 0.4, s.r); vec3 lit = mix(c.rgb, c.rgb * vec3(0.62, 0.66, 0.79), dark * 0.95); lit = mix(lit, vec3(1.0, 0.985, 0.94), smoothstep(0.62, 0.95, s.r) * 0.92); lit = mix(air, lit, smoothstep(0.3, 0.7, c.a));
  float line = 0.0, thick = (1.9 + 1.7 * (noise(p / unit * 0.019) - 0.3)) * unit;
  for (int i = 0; i < 16; i++) { float t = float(i) * 0.3926991; vec2 o = vec2(cos(t), sin(t)) * thick; vec4 c1 = colour(p + o), d1 = shape(p + o), d2 = shape(p + o * 0.5); float both = min(a.a, c1.a), level = step(0.95, min(b.b, d1.b));
    line += max(max(abs(c1.a - a.a) * 1.5, smoothstep(0.10, 0.17, distance(c1.rgb, a.rgb)) * both), max(smoothstep(0.010, 0.020, abs(d1.a - b.a)) * both * (1.0 - level), smoothstep(0.42, 0.62, distance(d2.gb, b.gb)) * both * 0.9)); }
  return mix(lit, black, smoothstep(0.10, 0.34, line / 16.0));
}
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * size; float wide = size.x / strips, k = floor(p.x / wide), in_ = p.x - k * wide; vec2 off = (vec2(hash(vec2(k, 3.0 + seed)), hash(vec2(k, 8.0 + seed))) - 0.5) * vec2(1.6, 4.4) * unit, folds = textureLod(creases, p / (520.0 * unit) + vec2(k * 0.37, seed * 0.31), 0.0).xy - 0.5, at = p + off + folds * 4.0 * unit; vec3 c = picture(at);
  for (int i = 0; i < ${BOXES}; i++) { vec4 b = box[i], f = boxForm[i]; if (b.z <= 0.0) continue; float d = boxed(at, b, f.x, f.y), e = boxed(at + vec2(1.4, -1.1) * unit, b, f.x, f.y); c = mix(c, boxTint[i].rgb, smoothstep(0.7, -0.7, e)); if (f.z > 0.0) c = mix(c, black, smoothstep(0.7, -0.7, abs(d) - f.z * 0.5)); }
  vec4 inner = vec4(rim.y, rim.x, size.x - rim.y * 2.0, size.y - rim.x - rim.y); float edge = boxed(at, inner, 0.0, 16.0 * unit); c = mix(c, cream, smoothstep(-0.7, 0.7, edge)); c = mix(c, black, smoothstep(0.7, -0.7, abs(edge) - 0.95 * unit));
  c = mix(c, c * vec3(1.02, 1.0, 0.95) + vec3(0.018, 0.014, 0.004), 0.7); c *= 1.0 + 0.030 * (hash(vec2(k, 1.0 + seed)) - 0.5); c *= 1.0 + clamp(dot(folds, vec2(0.9, 1.2)), -0.5, 0.5) * 0.62;
  c *= 1.0 - 0.24 * exp(-in_ / (1.3 * unit)) * step(0.5, k); c += 0.07 * exp(-max(wide - in_, 0.0) / (1.2 * unit)); gl_FragColor = vec4(c, 1.0); }`;

/**
 * 画面へ貼る：破れ目・めくれた縁・下に残った古い広告・奥の景色。
 * roll が 0〜1 の間は、次の 1 枚を、左の列から順に、上から下へ貼っていく（次の 1 枚は、まだ破れていない）。
 * fall が 0 以上なら、最後の章：いちばん上の細い 1 切れだけを残して、広告が、はがれて落ちる（fall は、落ちた px）。うしろは、奥の景色 beyond
 */
const WALL = `${COMMON}
uniform sampler2D now, beyond, sheetA, sheetB, creases; uniform vec4 hole[${HOLES}], keep[${KEEPS}], pane; uniform float open[${HOLES}], roll, strips, fall, bar; uniform vec3 back, older;
vec3 shown(sampler2D t, vec2 p) { return textureLod(t, vec2(p.x / size.x, 1.0 - p.y / size.y), 0.0).rgb; }
/** 奥の景色。pane は、その絵の中での、この紙の場所と、絵の大きさ */
vec3 real(sampler2D t, vec2 p) { return textureLod(t, vec2((p.x + pane.x) / pane.z, 1.0 - (p.y + pane.y) / pane.w), 0.0).rgb; }
/** 紙が残っている所は正、破れている所は負（px）。文章の下は、いつも残す */
float torn(vec2 p) {
  float d = 1e4; vec2 q = p / unit; float big = rough(vec2(q.x * 0.0092, q.y * 0.0060)) - 0.5, step_ = noise(vec2(q.x * 0.034, q.y * 0.0042)) - 0.5, mid = rough(q * vec2(0.052, 0.024) + 4.0) - 0.5, fine = noise(q * vec2(0.25, 0.14)) - 0.5;
  for (int i = 0; i < ${HOLES}; i++) { vec4 h = hole[i]; float o = open[i]; if (o <= 0.001) continue; vec2 r = h.zw * o; d = min(d, (length((p - h.xy) / r) - 1.0) * min(r.x, r.y) + (big * 210.0 + step_ * 170.0 + mid * 26.0) * unit * smoothstep(0.0, 0.5, o)); }
  d += fine * 6.0 * unit; for (int i = 0; i < ${KEEPS}; i++) { vec4 b = keep[i]; if (b.z > 0.0) d = max(d, (13.0 + mid * 16.0 + fine * 4.0) * unit - boxed(p, b, 0.0, 12.0 * unit)); } return d;
}
vec3 fibre(float d, float wide, vec2 q) { return mix(vec3(0.90, 0.86, 0.77), vec3(1.0, 0.98, 0.92), smoothstep(0.0, wide, d)) * (0.95 + 0.09 * noise(q * 0.5)); }
vec3 layered(vec2 p) {
  float d = torn(p); if (d > 90.0 * unit) return shown(sheetA, p); vec3 top = shown(sheetA, p); vec2 q = p / unit; float n = rough(q * 0.026 + 11.0), m = noise(q * 0.12), core = (1.6 + 7.0 * n * m + 2.0 * m) * unit, lip = max(0.0, n - 0.50) * 96.0 * unit;
  if (d > 0.0) { float t = (d - core) / max(lip, 1.0);
    if (d < core) return fibre(d, core, q);
    if (lip > 5.0 * unit) { if (t < 1.0) { float r = sqrt(max(0.0, 1.0 - (t * 2.0 - 1.0) * (t * 2.0 - 1.0))); return back * (0.62 + 0.44 * r + 0.10 * (1.0 - t)) * (0.97 + 0.06 * noise(q * vec2(0.2, 0.05))); } return top * (1.0 - 0.42 * exp(-(d - core - lip) / (6.0 * unit))); }
    return top; }
  float under = max(0.0, rough(q * vec2(0.012, 0.008) + 31.0) - 0.50) * 190.0 * unit, e = d + under, shade = smoothstep(-15.0 * unit, 5.0 * unit, torn(p - vec2(9.0, 13.0) * unit)) * 0.52;
  if (e > 0.0) { float w = smoothstep(0.0, (2.0 + 4.0 * m) * unit, e); vec3 c = mix(older, older * vec3(0.72, 0.80, 0.92), step(0.5, fract((p.x * 0.6 + p.y) / (74.0 * unit)))); c *= 1.0 + dot(textureLod(creases, p / (520.0 * unit) + 0.41, 0.0).xy - 0.5, vec2(0.9, 1.2)) * 0.7; return mix(vec3(0.95, 0.91, 0.82), c * 0.94, w) * (1.0 - shade); }
  return real(now, p) * (1.0 - max(shade, smoothstep(-14.0 * unit, 4.0 * unit, e) * 0.4));
}
/** 広告がはがれたあと。残った 1 切れの下の端は、横の場所だけで決まるので、落ちていく紙の上の端と、ぴったり合う。落ちていく紙の上なら、falls を立てて、紙の中での場所 q を返す（色は、main で付ける） */
vec3 bared(vec2 p, out vec2 q, out bool falls) {
  falls = false; q = p - vec2(0.0, fall);
  float x = p.x / unit, line = bar * 0.90 + ((rough(vec2(x * 0.021, 5.0)) - 0.5) * 24.0 + (noise(vec2(x * 0.13, 2.0)) - 0.5) * 7.0) * unit, lip = (2.0 + 6.0 * noise(vec2(x * 0.05, 8.0))) * unit, d = p.y - line; if (d < 0.0) return shown(sheetA, vec2(p.x, min(p.y, bar * 0.92))); if (d < lip) return fibre(lip - d, lip, p / unit);
  float e = q.y - line; bool dropping = fall < size.y * 1.4; if (dropping && e > 0.0) { if (e < lip) return fibre(e, lip, q / unit); falls = true; return vec3(0.0); }
  vec3 c = real(beyond, p) * (1.0 - 0.45 * exp(-(d - lip) / (7.0 * unit))); if (dropping) c *= 1.0 - 0.40 * exp(e / (24.0 * unit)); return c;
}
/** layered は、ここで 1 度だけ呼ぶ：呼び出しを書いた数だけ、中身が展開されて、はじめて開いたときの組み立てに、20 秒以上かかる（Windows） */
void main() { vec2 p = vec2(vUv.x, 1.0 - vUv.y) * size, at = p; vec3 c = vec3(0.0); float gloom = 1.0; bool seen = true, inside = fall < -0.5;
  if (roll > 0.0) {
    float wide = size.x / strips, k = floor(p.x / wide), late = k / strips * 0.52, g = clamp((roll - late) / 0.48, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g); float r = 24.0 * unit, edge = -r * 1.4 + g * (size.y + r * 3.0), t = (p.y - edge) / r; seen = t >= 1.0;
    if (t < -1.0) c = shown(sheetB, p) * (1.0 - 0.30 * exp((t + 1.0) * 1.6)); else if (t < 1.0) { float h = sqrt(1.0 - t * t), in_ = p.x - k * wide; c = back * (0.42 + 0.62 * clamp(h * 0.8 - t * 0.45, 0.0, 1.0)) * (1.0 - 0.3 * exp(-min(in_, wide - in_) / (2.0 * unit))); } else gloom = 1.0 - 0.50 * exp(-(t - 1.0) * 0.85); }
  if (seen) { if (!inside) c = bared(p, at, inside); if (inside) c = layered(at); c *= gloom; }
  gl_FragColor = vec4(c, 1.0); }`;
/** 列 k の、下の端の高さ（0〜1 を少しはみ出す）。画面の文章を、同じ形に切り抜くのに使う（WALL の edge と同じ式） */
export const edgeOf = (k: number, strips: number, roll: number, high: number, unit: number) => { let g = Math.min(1, Math.max(0, (roll - k / strips * 0.52) / 0.48)); g = g * g * (3 - 2 * g); const r = 24 * unit; return -r * 1.4 + g * (high + r * 3); };

/** 貼る 1 コマ。大きさは、どれも、描く画素で */
export interface Paste { sheet: Texture; /** 上から貼る、次の 1 枚 */ next?: Texture | null; now: Texture; beyond?: Texture; roll?: number; fall?: number; /** 残す 1 切れの高さ */ bar?: number; size: [number, number]; pane?: [x: number, y: number, w: number, h: number]; unit: number; strips: number; to?: WebGLRenderTarget | null }
/** 広告を刷って、貼る道具。刷り上がりは、大きさか割り付けが変わったときにだけ、作り直す */
export function paper(creases: Texture) {
  const board = screen(), four = (n: number) => Array.from({ length: n }, () => new Vector4()), size = { value: new Vector2(1, 1) }, unit = { value: 1 }, strips = { value: 7 };
  const print = board.look(POSTER, { size, unit, strips, creases: { value: creases }, tone: { value: null }, turn: { value: null }, box: { value: four(BOXES) }, boxTint: { value: four(BOXES) }, boxForm: { value: four(BOXES) }, skyTop: { value: new Vector3() }, skyLow: { value: new Vector3() }, rays: { value: new Vector3() }, rim: { value: new Vector2() }, seed: { value: 0 }, black: { value: new Vector3(...inked(INK.dark)) }, cream: { value: new Vector3(...inked(INK.cream)) } });
  const wall = board.look(WALL, { size: { value: new Vector2(1, 1) }, unit: { value: 1 }, strips: { value: 7 }, creases: { value: creases }, now: { value: null }, beyond: { value: null }, sheetA: { value: null }, sheetB: { value: null }, hole: { value: four(HOLES) }, keep: { value: four(KEEPS) }, open: { value: Array.from({ length: HOLES }, () => 0) }, pane: { value: new Vector4(0, 0, 1, 1) }, roll: { value: 0 }, fall: { value: -1 }, bar: { value: 0 }, back: { value: new Vector3(0.90, 0.85, 0.74) }, older: { value: new Vector3(...inked('#c9a05a')) } });
  return {
    /** 絵を 1 枚、入れておく所。far なら、遠くに小さく見せても、ちらつかない（最後の章の、小屋の壁） */
    sheet: (far = false) => new WebGLRenderTarget(4, 4, { minFilter: far ? LinearMipmapLinearFilter : LinearFilter, magFilter: LinearFilter, generateMipmaps: far, depthBuffer: false }),
    /** 海報 1 枚を、to へ刷る。k は、画面の px を、描く画素に直す倍率 */
    print(renderer: WebGLRenderer, plate: WebGLRenderTarget, to: WebGLRenderTarget, { fields, sky, rays, rim }: Sheet, seed: number, k: number, u: number, many: number) {
      const all = print.uniforms; (size.value as Vector2).set(to.width, to.height); unit.value = u * k; strips.value = many; all.seed.value = seed; all.tone.value = plate.textures[0]; all.turn.value = plate.textures[1]; (all.skyTop.value as Vector3).set(...inked(sky[0])); (all.skyLow.value as Vector3).set(...inked(sky[1])); (all.rays.value as Vector3).set((rays?.[0] ?? 0) * k, (rays?.[1] ?? 0) * k, rays?.[2] ?? 0); (all.rim.value as Vector2).set(rim[0] * k, rim[1] * k);
      for (let i = 0; i < BOXES; i++) { const f = fields[i]; (all.box.value as Vector4[])[i].set((f?.x ?? 0) * k, (f?.y ?? 0) * k, (f?.w ?? 0) * k, (f?.h ?? 0) * k); if (f) { (all.boxTint.value as Vector4[])[i].set(...inked(f.tint), 1); (all.boxForm.value as Vector4[])[i].set((f.lean ?? 0) * k, (f.round ?? 0) * k, (f.rim ?? 0) * k, 0); } } board.pass(renderer, print, to);
    },
    /** 破れ目と、破らない所（px）を渡す */
    tear(holes: Hole[], keep: Pick<Field, 'x' | 'y' | 'w' | 'h'>[], k: number) {
      const all = wall.uniforms; for (let i = 0; i < HOLES; i++) { const h = holes[i]; (all.open.value as number[])[i] = h?.open ?? 0; if (h) (all.hole.value as Vector4[])[i].set(h.x * k, h.y * k, Math.max(1, h.rx * k), Math.max(1, h.ry * k)); } for (let i = 0; i < KEEPS; i++) { const f = keep[i]; (all.keep.value as Vector4[])[i].set((f?.x ?? 0) * k, (f?.y ?? 0) * k, (f?.w ?? 0) * k, (f?.h ?? 0) * k); }
    },
    paste(renderer: WebGLRenderer, { sheet, next = null, now, beyond = now, roll = 0, fall = -1, bar = 0, size: [w, h], pane, unit: u, strips: many, to = null }: Paste) { const all = wall.uniforms; (all.size.value as Vector2).set(w, h); (all.pane.value as Vector4).set(...(pane ?? [0, 0, w, h])); all.unit.value = u; all.strips.value = many; all.sheetA.value = sheet; all.sheetB.value = next ?? sheet; all.now.value = now; all.beyond.value = beyond; all.roll.value = roll; all.fall.value = fall; all.bar.value = bar; board.pass(renderer, wall, to); },
    drop() { board.drop(); print.dispose(); wall.dispose(); },
  };
}
