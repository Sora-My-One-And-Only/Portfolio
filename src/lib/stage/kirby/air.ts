import { BufferAttribute, BufferGeometry, Color, Group, Mesh, type PerspectiveCamera, PlaneGeometry, RepeatWrapping, ShaderMaterial, type Texture, TextureLoader, Vector2, Vector3 } from 'three';
import { TRUE } from '../shades';
import { type Light, turfAt, STEP } from './hours';
import { ROW, STATIONS } from './stations';

/** 仕上げの明るさ（theatre.ts の exposure・make-kirby-set.py と、そろえる） */
export const BRIGHT = 0.86;
/** 焼きこんだ絵の色を、仕上げを通したあとに、そのままの色で出る光に直す */
export const SEEN = `${TRUE} vec3 seen_(vec3 c) { return back(c) * ${(1 / BRIGHT).toFixed(4)}; }`;
const art = import.meta.glob('../../../assets/worlds/kirby/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/** 焼いた絵の URL */
export const artUrl = (name: string) => art[`../../../assets/worlds/kirby/${name}.webp`];
/** 焼いた絵を読みこむ。色は、そのままの数で受け取る（seen_ で、光に直すため） */
export const plate = (name: string) => new Promise<Texture>((done, fail) => new TextureLoader().load(artUrl(name), one => { one.anisotropy = 8; done(one); }, undefined, fail));
/** 遠景の板の大きさ（m。scripts/scenes/kirby_far.py と、そろえる）と、立てる奥行き */
const FAR = { wide: 128, high: 14, low: -0.4, z: -46 }, /** 背景がカメラについてくる割合（遠いほど、ゆっくり流れる） */ DRAG = 0.60;
const flat = (vertex: string, fragment: string, uniforms: ShaderMaterial['uniforms']) => new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: `${SEEN}\n${fragment}`, transparent: true, depthWrite: false });
/** 空・もくもくした雲・草におおわれた遠くの町 */
export async function air() {
  const all = new Group(), [far, ...puffs] = await Promise.all(['far', 'cloud0', 'cloud1', 'cloud2', 'cloud3', 'cloud4'].map(plate));
  const day = { high: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, line: { value: -0.34 } };
  const sky = new Mesh(new PlaneGeometry(2, 2), flat('varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }', 'uniform vec3 high, mid, low; uniform float line; varying vec2 v; void main() { float y = clamp((v.y - line) / (1.0 - line), 0.0, 1.0); vec3 c = mix(mix(low, mid, smoothstep(0.0, 0.46, y)), high, smoothstep(0.26, 1.05, y)); gl_FragColor = vec4(seen_(pow(c, vec3(1.0 / 2.2))), 1.0); }', day)); sky.frustumCulled = false; sky.renderOrder = -20;
  const haze = { art: { value: far }, hush: { value: new Color() }, much: { value: 0.4 }, turf: { value: new Color() } };
  const town = new Mesh(new PlaneGeometry(FAR.wide, FAR.high), flat('varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'uniform sampler2D art; uniform vec3 hush, turf; uniform float much; varying vec2 v; void main() { vec4 c = texture2D(art, v); float deep = clamp(much + 0.22 * (1.0 - smoothstep(0.0, 0.5, v.y)), 0.0, 0.92); gl_FragColor = vec4(mix(seen_(c.rgb) * turf, seen_(pow(hush, vec3(1.0 / 2.2))), deep), c.a); }', haze)); town.renderOrder = -18;
  const tint = { lit: { value: new Color() }, dim: { value: new Color() } };
  // 雲：まんなかから見た横・高さ・幅（m）・流れる速さ
  const clouds = ([[0, -25, 15.5, 15, 0.10], [1, -8, 21, 9, 0.07], [2, 9, 13.2, 17, 0.12], [3, 21, 20.5, 8, 0.08], [4, 33, 14.4, 13, 0.11], [1, 45, 18.6, 10, 0.09], [3, -39, 13.4, 9, 0.09]] as const).map(([i, x, y, wide, pace]) => {
    const one = new Mesh(new PlaneGeometry(wide, wide / 2), flat('varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'uniform sampler2D art; uniform vec3 lit, dim; varying vec2 v; void main() { vec4 c = texture2D(art, v); float k = smoothstep(0.42, 0.90, c.r); gl_FragColor = vec4(seen_(pow(mix(dim, lit, k), vec3(1.0 / 2.2))), c.a * smoothstep(0.0, 0.18, v.y + 0.04)); }', { ...tint, art: { value: puffs[i] } })); one.renderOrder = -19; all.add(one); return { one, x, y, pace };
  }); all.add(sky, town);
  return {
    all,
    /** カメラと時刻に合わせる */
    set(eye: PerspectiveCamera, now: Light, shift: number, time: number) {
      const { x, y } = eye.position; day.line.value = shift; [day.high, day.mid, day.low].forEach((c, i) => c.value.copy(now.sky[i])); haze.hush.value.copy(now.hush); haze.much.value = now.haze; haze.turf.value.copy(now.turf); tint.lit.value.copy(now.cloud[0]); tint.dim.value.copy(now.cloud[1]);
      town.position.set(36 + (x - 36) * DRAG, FAR.high / 2 + FAR.low, FAR.z);
      clouds.forEach(({ one, x: x0, y: y0, pace }) => { const span = 96, at = (((x0 + time * pace - (x - 36) * (1 - 0.86) + span / 2) % span) + span) % span - span / 2; one.position.set(x + at, y + y0 * 0.62, FAR.z - 6); });
    },
    drop() { all.traverse(one => { if (one instanceof Mesh) { one.geometry.dispose(); (one.material as ShaderMaterial).dispose(); } }); [far, ...puffs].forEach(map => map.dispose()); },
  };
}
/** 立てる草の 1 列：奥行き・どの帯を使うか・大きさ・横のずれ */
interface Row { z: number; kind: 0 | 1 | 2; size: number }
/** 草の列。1 枚の帯を、奥から順に何列も重ねて、草むらに見せる。カメラの幅だけを描き、模様は通りに留める */
export async function turf(small: boolean) {
  const all = new Group(), maps = await Promise.all((['lawn', 'meadow', 'tall'] as const).map(plate)); maps.forEach(map => { map.wrapS = RepeatWrapping; map.needsUpdate = true; });
  const own = { lawn: { value: maps[0] }, meadow: { value: maps[1] }, tall: { value: maps[2] }, turf: { value: new Color() }, hush: { value: new Color() }, much: { value: 0.3 }, time: { value: 0 }, mid: { value: new Vector3() }, span: { value: new Vector2() }, /** 押し分ける物（x・z・広さ・強さ） */ push: { value: [0, 0, 1, 0] }, /** 街灯の灯り（x・z・広さ・強さ） */ lamp: { value: [STEP * 9, 0.6, 2.4, 0] }, wind: { value: 1 }, /** 手前の草の丈（カメラが低いほど、短く刈る） */ trim: { value: 1 } };
  const vertex = 'attribute vec4 row; uniform vec3 mid; uniform vec2 span; uniform float trim; varying vec3 at; varying vec4 one; void main() { float reach = (mid.z - row.x) * span.x + 0.6; at = vec3(mid.x + position.x * reach, position.y * row.z * 0.5 * (row.x > 0.9 ? trim : 1.0), row.x); one = row; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0); }';
  const fragment = `uniform sampler2D lawn, meadow, tall; uniform vec3 turf, hush, mid; uniform float much, time, push[4], lamp[4], wind, trim; varying vec3 at; varying vec4 one;
    void main() { float h = at.y / (one.z * 0.5 * (one.x > 0.9 ? trim : 1.0)), lean = h * h * (0.030 * sin(at.x * 0.9 + time * 1.5 + one.w * 3.0) + 0.014 * sin(at.x * 2.7 - time * 2.3 + one.w)) * wind; vec2 d = (at.xz - vec2(push[0], push[1])) / push[2]; float near = push[3] * exp(-dot(d, d)); lean -= sign(d.x) * near * h * 0.35 * min(1.0, abs(d.x) * 2.0);
      vec2 q = vec2((at.x - lean) / (4.0 * one.z) + one.w * 0.377, h * (1.0 + near * 1.1)); vec2 a = dFdx(q), b = dFdy(q); if (q.y > 1.0) discard; vec4 c = one.y < 0.5 ? textureGrad(lawn, q, a, b) : one.y < 1.5 ? textureGrad(meadow, q, a, b) : textureGrad(tall, q, a, b);
      vec2 s = vec2(at.x - ${STEP}.0 * floor(at.x / ${STEP}.0 + 0.5) - 0.30, at.z + 0.10) / vec2(at.x > ${STEP * (STATIONS - 1) - 4}.0 ? 0.42 : 1.30, 1.35); float dark = 0.85 * exp(-dot(s, s) * dot(s, s)), away = smoothstep(9.0, 46.0, mid.z - at.z), low = smoothstep(0.0, 0.55, h);
      vec3 light = seen_(c.rgb) * turf * (1.0 - 0.45 * dark) * mix(0.74, 1.06, low); vec2 lit = (at.xz - vec2(lamp[0], lamp[1])) / vec2(lamp[2], lamp[2] * 0.8); light += seen_(c.rgb * vec3(1.0, 0.86, 0.52)) * lamp[3] * exp(-dot(lit, lit)) * mix(0.5, 1.1, low); gl_FragColor = vec4(mix(light, seen_(pow(hush, vec3(1.0 / 2.2))), away * (much + 0.12)), c.a * smoothstep(1.0, 0.94, q.y)); }`;
  const look = new ShaderMaterial({ uniforms: own, vertexShader: vertex, fragmentShader: `${SEEN}\n${fragment}`, transparent: true, depthWrite: false });
  const strip = (rows: Row[], order: number) => {
    const shape = new BufferGeometry(), spot: number[] = [], info: number[] = [], index: number[] = []; rows.sort((a, b) => a.z - b.z).forEach(({ z, kind, size }, i) => { for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { spot.push(x, y, 0); info.push(z, kind, size, (i * 0.618 + order * 0.37) % 1); } const o = i * 4; index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); });
    shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('row', new BufferAttribute(new Float32Array(info), 4)); shape.setIndex(index); const one = new Mesh(shape, look); one.frustumCulled = false; one.renderOrder = order; all.add(one); return one;
  };
  const range = (from: number, to: number, step: number, kind: (i: number) => Row['kind'], size: (i: number) => number): Row[] => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => ({ z: from + i * step, kind: kind(i), size: size(i) }));
  const thin = small ? 1.7 : 1;
  strip([{ z: -34, kind: 0, size: 3.4 }, { z: -27, kind: 2, size: 2.6 }, { z: -21, kind: 0, size: 2.1 }, { z: -16, kind: 2, size: 1.7 }, { z: -12, kind: 0, size: 1.5 }, ...range(-9.4, -3.1, 0.95 * thin, i => ([0, 1, 0, 2] as const)[i % 4], i => 1.15 + 0.12 * (i % 2))], -15);
  strip(range(-2.8, -1.0, 0.46 * thin, i => (i % 3 ? 0 : 1), i => 0.95 + 0.1 * (i % 2)), -10);
  strip([{ z: 1.02, kind: 0, size: 0.75 }, { z: 1.30, kind: 0, size: 1.0 }, ...range(1.62, 9.8, 0.62 * thin, i => ([0, 1, 0, 0, 2] as const)[i % 5], i => 0.95 + 0.13 * (i % 3))], 6);
  return {
    all, own,
    set(eye: PerspectiveCamera, aspect: number, now: Light, time: number) { own.mid.value.copy(eye.position); own.span.value.set(Math.tan((eye.fov * Math.PI) / 360) * aspect, 0); own.turf.value.copy(now.turf); own.hush.value.copy(now.hush); own.much.value = now.haze; own.time.value = time; own.trim.value = Math.min(1, Math.max(0.35, eye.position.y * 1.15)); },
    drop() { all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); look.dispose(); maps.forEach(map => map.dispose()); },
  };
}
/** 置き場のうしろの店 1 枚（m。scripts/scenes/kirby_town.py の WIDE・HIGH と、そろえる） */
const PIECE = { wide: 7.6, high: 5.7, low: -0.25, z: -3 };
/** うしろの店。近づいたときに、はじめて読みこむ。lean は、店ごとの横のずれ（m。文章を書く空の側を、あけておく） */
export function shops(step: number, lean: (thing: number) => number) {
  const all = new Group(), shape = new PlaneGeometry(PIECE.wide, PIECE.high), asked = new Set<number>(), made = new Map<number, Mesh>(); let gone = false;
  return {
    all,
    /** at の置き場と、その両どなりを用意する */
    async near(at: number, reach = 1) { await Promise.all(Array.from({ length: STATIONS - 1 }, (_, i) => i).filter(i => Math.abs(i - at) <= reach && !asked.has(i)).map(async i => { asked.add(i); const map = await plate(`shop${ROW[i]}`).catch(() => { asked.delete(i); return null; }); if (!map) return; if (gone) { map.dispose(); return; } const one = new Mesh(shape, flat('varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'uniform sampler2D art; uniform vec3 tone; varying vec2 v; void main() { vec4 c = texture2D(art, v); gl_FragColor = vec4(seen_(c.rgb) * tone, c.a); }', { art: { value: map }, tone: { value: new Color(1, 1, 1) } })); one.position.set(i * step + lean(ROW[i]), PIECE.low + PIECE.high / 2, PIECE.z); one.renderOrder = -12; made.set(i, one); all.add(one); })); },
    /** 店は、それぞれの置き場の時刻の光で焼いてある。ほかの時刻に見えるときは、いまの光の色を掛ける */
    tint(now: Light) { made.forEach((one, i) => { const own = turfAt(i); (one.material as ShaderMaterial).uniforms.tone.value.setRGB(now.turf.r / own.r, now.turf.g / own.g, now.turf.b / own.b); }); },
    drop() { gone = true; made.forEach(one => { const look = one.material as ShaderMaterial; (look.uniforms.art.value as Texture).dispose(); look.dispose(); }); shape.dispose(); },
  };
}
