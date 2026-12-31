import { Color, type Mesh, Mesh as Board, PlaneGeometry, ShaderMaterial, type Texture, TextureLoader, Vector2, Vector4, Group } from 'three';
import { CLOUDS, FLOAT, floor, SHEET } from '../../forest/clouds';
import { NOISE } from '../stuff';
import type { Light } from './days';

const art = import.meta.glob('../../../assets/worlds/forest/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const artUrl = (name: string) => art[`../../../assets/worlds/forest/${name}.webp`];
export const plate = (name: string) => new Promise<Texture>((done, fail) => new TextureLoader().load(artUrl(name), done, undefined, fail));
const LOOP = 4.4;

/** 島の空：時刻の色・星・月・雲。画面に貼った絵なので、筒が回っても、いつも奥にある */
export async function sky() {
  const all = new Group(), sheet = await plate('clouds'), plane = new PlaneGeometry(2, 2);
  const own = { high: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, sun: { value: new Color() }, dome: { value: new Color() }, haze: { value: new Color() }, side: { value: 0.5 }, warm: { value: 0 }, stars: { value: 0 }, line: { value: 0.16 }, aspect: { value: 1.6 }, time: { value: 0 }, /** 月の満ち欠け（0〜1。0.5 が満月） */ phase: { value: 0.5 }, /** 流れ星：通る所の始まり・進み（0〜1）・明るさ */ wish: { value: new Vector4(0, 0, 0, 0) } };
  const back = new Board(plane, new ShaderMaterial({ uniforms: own, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: `uniform vec3 high, mid, low, sun, haze; uniform float line, aspect, stars, time, side, warm, phase; uniform vec4 wish; varying vec2 v; ${NOISE}
void main() { float y = clamp((v.y - line) / (1.0 - line), 0.0, 1.0); vec2 q = vec2(v.x * aspect, v.y) * 0.5; vec3 c = mix(mix(low, mid, smoothstep(0.0, 0.42, y)), high, smoothstep(0.22, 1.0, y));
  // 朝と夕方は、日のある側の地平線が、ほんのり燃える
  vec2 g = (q - vec2((side - 0.5) * -1.7 * aspect * 0.5, line * 0.5)) / vec2(0.9, 0.34); c += sun * warm * exp(-dot(g, g)) * 0.42;
  if (stars > 0.01) { vec2 cell = floor(q * 26.0), at = fract(q * 26.0) - 0.5; float a = h3(vec3(cell, 1.0)), b = h3(vec3(cell, 7.0)), d = h3(vec3(cell, 3.0)); vec2 o = (vec2(b, d) - 0.5) * 0.7; float size = 0.024 + 0.040 * a * a, glow = smoothstep(size, size * 0.25, length(at - o)) * step(0.52, a) * (0.62 + 0.38 * sin(time * (0.5 + b) + d * 40.0)); c += mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.92, 0.78), d) * glow * stars * smoothstep(0.02, 0.45, y) * 1.5;
    // 月
    vec2 m = (q - vec2(min(0.40, aspect * 0.5 * 0.56), 0.365)) / 0.040; float r = length(m); if (r < 1.35) { float lit = 0.0; if (r < 1.0) { float z = sqrt(1.0 - r * r), t = (phase - 0.5) * 6.2832; lit = smoothstep(-0.05, 0.16, dot(vec3(m, z), vec3(sin(t), 0.0, cos(t)))); } float patchy = n3(vec3(m * 1.9, 3.0)) * 0.6 + n3(vec3(m * 4.4, 9.0)) * 0.4; c = mix(c, vec3(1.35, 1.28, 1.10) * (0.80 + 0.28 * patchy), lit * smoothstep(1.0, 0.955, r) * stars); } c += vec3(0.50, 0.58, 0.80) * stars * 0.16 * exp(-r * r * 0.11);
    // 流れ星
    if (wish.w > 0.0) { vec2 way = normalize(vec2(-0.86, -0.42)), p = q - (wish.xy + way * wish.z * 0.62); float along = dot(p, -way), off = abs(dot(p, vec2(-way.y, way.x))), tail = 0.20 * wish.w; c += vec3(1.6, 1.55, 1.3) * wish.w * smoothstep(0.0, 0.004, along + 0.002) * smoothstep(tail, 0.0, along) * smoothstep(0.0028 * (1.0 - along / max(tail, 0.001)) + 0.0004, 0.0, off); }
  }
  gl_FragColor = vec4(c, 1.0); }` })); back.frustumCulled = false; back.renderOrder = -20; all.add(back);
  const clouds = FLOAT.map(([kind, , , wide]) => {
    const [x, y, w, h] = CLOUDS[kind], look = new ShaderMaterial({ uniforms: { ...own, sheet: { value: sheet }, part: { value: new Vector4(x / SHEET[0], 1 - (y + h) / SHEET[1], w / SHEET[0], h / SHEET[1]) }, at: { value: new Vector2() }, size: { value: new Vector2(wide, (wide * h) / w) } }, transparent: true, depthWrite: false,
      vertexShader: 'uniform vec2 at, size; uniform float aspect; varying vec2 v; varying float up; void main() { v = position.xy * 0.5 + 0.5; vec2 p = at + position.xy * vec2(size.x * 0.5, size.y * 0.5) + vec2(0.0, size.y * 0.5); up = position.y; gl_Position = vec4(p.x * 2.0 / aspect, p.y, 0.9999, 1.0); gl_Position.y = p.y * 2.0; }',
      fragmentShader: 'uniform sampler2D sheet; uniform vec4 part; uniform vec3 sun, dome, haze; uniform float side, stars; varying vec2 v; void main() { vec4 c = texture2D(sheet, part.xy + v * part.zw); vec3 k = pow(c.rgb, vec3(2.2)); vec3 lit = sun * mix(k.g, k.r, side) * 0.36 + dome * k.b * 0.92; lit = mix(lit, haze, 0.16 + 0.34 * smoothstep(0.5, 0.0, v.y)); gl_FragColor = vec4(lit, c.a * mix(0.97, 0.62, stars)); }' }), one = new Board(plane, look); one.frustumCulled = false; one.renderOrder = -19; all.add(one); return one as Mesh<PlaneGeometry, ShaderMaterial>;
  });
  return {
    all, own,
    /** いまの光・地平線の高さ（-1〜1）・画面の幅 ÷ 高さに、合わせる。day は、月の満ち欠けのための日付（日） */
    set(now: Light, line: number, aspect: number, time: number, day: number) {
      own.high.value.copy(now.sky[0]); own.mid.value.copy(now.sky[1]); own.low.value.copy(now.sky[2]); own.haze.value.copy(now.haze); own.sun.value.copy(now.sun).multiplyScalar(now.power); own.dome.value.copy(now.dome).multiplyScalar(now.fill); own.side.value = Math.min(1, Math.max(0, 0.5 - now.way.x * 0.75)); own.warm.value = Math.max(0, 0.72 - now.way.y) * (now.stars > 0.3 ? 0 : 1); own.stars.value = now.stars; own.line.value = line; own.aspect.value = aspect; own.time.value = time; own.phase.value = (((day - 5.5) / 29.53) % 1 + 1) % 1;
      clouds.forEach((one, i) => { const [, x, y, , pace] = FLOAT[i], at = ((((x + time * pace + LOOP / 2) % LOOP) + LOOP) % LOOP) - LOOP / 2; (one.material.uniforms.at.value as Vector2).set(at, floor(y, line)); });
    },
    drop() { clouds.forEach(one => one.material.dispose()); (back.material as ShaderMaterial).dispose(); plane.dispose(); sheet.dispose(); },
  };
}
