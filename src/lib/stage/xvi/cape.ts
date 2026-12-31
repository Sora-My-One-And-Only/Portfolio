import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, Vector4 } from 'three';
import { ramp } from '../maths';
import type { Wear } from '../weave';
import { NEAR, skin } from './look';

const [COLS, ROWS] = [84, 40];
/** 外とうの形。q.x は、首のまわり（前の合わせ目 → うしろ → 前の合わせ目）、q.y は、首（0）から裾（1）。gust は、体から見た風（右・上・うしろ）と、強さ */
const DRAPE = `uniform vec4 gust; varying float vFold, vEdge;
float pleat(float a, float fall) { float f = sin(a * 8.0 + 1.5 * sin(a * 3.1 + 0.7) + 0.7 * fall); return mix(f, sign(f) * pow(abs(f), 0.62), 0.55) + 0.34 * sin(a * 17.0 + 2.0 * sin(a * 5.0) - 1.3 * fall) * (1.0 - 0.6 * fall); }
vec3 drape(vec2 q) {
  float a = (q.x - 0.5) * 4.36, s = sin(a), c = cos(a), top = smoothstep(0.0, 0.17, q.y), fall = max(0.0, q.y - 0.12) / 0.88, back = max(0.0, c);
  float rx = mix(0.110, 0.268, top) + 0.048 * fall, rz = mix(0.112, 0.176, top) + 0.105 * fall, f = pleat(a, fall) * (0.007 * top + 0.030 * fall);
  vec3 p = vec3(s * (rx + f), 0.452 - 0.088 * top * (0.7 + 0.3 * abs(s)) - 0.040 * back * top - 0.985 * fall, 0.004 + c * (rz + f * 1.1));
  // 裾ほど大きく流れる。波は、上から下へ伝わる
  float k = pow(fall, 1.55), w = sin(time * 2.5 - fall * 4.6 + a * 1.7), w2 = sin(time * 4.1 - fall * 7.5 - a * 2.9);
  p += gust.xyz * k * (1.0 + 0.16 * w + 0.07 * w2) + vec3(0.030 * w2, 0.0, 0.045 * w + 0.018 * w2) * k * gust.w; p.y += (0.42 * length(gust.xz) * k + 0.018 * w) * fall; return p;
}`;
/** 破れた裾：u の所で、どこまで切れているか */
const TORN = `float torn(float u) { float cell = u * 13.0 + 0.6 * sin(u * 29.0), id = floor(cell), luck = fract(sin(id * 78.233) * 43758.5453), k = 1.0 - abs(fract(cell) - 0.5) * 2.0; return 0.016 + 0.012 * sin(u * 61.0) * sin(u * 37.0 + 1.0) + 0.006 * sin(u * 190.0) + step(0.45, luck) * (0.04 + 0.13 * luck * luck) * k * k * k; }`;

/** 風にあおられる、赤い毛織りの外とう。首から広がり、裾は破れている */
export function cape(wear: Wear) {
  const spot = new Float32Array((COLS + 1) * (ROWS + 1) * 3), uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2), index: number[] = [], own = { gust: { value: new Vector4() } };
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
    const [u, v, n] = [i / COLS, j / ROWS, j * (COLS + 1) + i], a = (u - 0.5) * 4.36, fall = Math.max(0, v - 0.12) / 0.88, top = ramp(0, 0.17, v);
    // 影を写すときだけに使う、おおよその形
    spot.set([Math.sin(a) * (0.11 + 0.158 * top + 0.048 * fall), 0.452 - 0.088 * top - 0.985 * fall, Math.cos(a) * (0.112 + 0.064 * top + 0.105 * fall)], n * 3); uv.set([u, v], n * 2);
    if (i < COLS && j < ROWS) index.push(n, n + COLS + 1, n + 1, n + 1, n + COLS + 1, n + COLS + 2);
  }
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(spot, 3)); shape.setAttribute('uv', new BufferAttribute(uv, 2)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(spot.length), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3)); shape.setIndex(index);
  const look = skin({
    ...NEAR, side: DoubleSide, uniforms: own, before: DRAPE, head: '', lib: `uniform vec4 gust; varying float vFold, vEdge; ${TORN}`,
    move: `{ const float e = 0.008; vec3 dx = drape(uv + vec2(e, 0.0)) - drape(uv - vec2(e, 0.0)), dy = drape(uv + vec2(0.0, e)) - drape(uv - vec2(0.0, e)); p = drape(uv); n = normalize(cross(dy, dx)); float fall = max(0.0, uv.y - 0.12) / 0.88; vFold = pleat((uv.x - 0.5) * 4.36, fall); vEdge = fall; vRest = n; }`,
    wear, sheet: ['vec3(vUv * vec2(1.32, 1.08), 0.0)', 6], crumple: '0.30 + 0.25 * vEdge',
    // 折り目の山は、日に焼けて明るく、谷と裾は、泥で暗い。合わせ目と裾に、縫い目
    paint: `float left = (1.0 - torn(vUv.x) - vUv.y) * 1.08, cut = fwidth(left) + 1e-4, hem = min(vUv.x, 1.0 - vUv.x) * 1.32; alpha = smoothstep(-cut, cut, left); if (alpha < 0.02) discard;
      float cloud = texture(grain, vec3(vUv * vec2(0.42, 0.34), 0.3)).r + 0.5 * texture(grain, vec3(vUv * vec2(1.1, 0.8), 0.7)).r - 0.75;
      base = mix(vec3(0.205, 0.0135, 0.0105), vec3(0.330, 0.036, 0.024), smoothstep(-0.4, 1.2, vFold)) * (1.0 + 0.5 * cloud); base = mix(base, vec3(0.050, 0.030, 0.026), smoothstep(0.50, 1.05, vEdge + 0.30 * cloud) * 0.72);
      base = mix(base, vec3(0.42, 0.20, 0.13), smoothstep(0.016, 0.0, left) * 0.55); base *= 1.0 - 0.45 * smoothstep(0.004, 0.0, abs(hem - 0.030)); base = mix(base, vec3(0.40, 0.27, 0.15), smoothstep(0.0032, 0.0018, abs(hem - 0.022)) * step(0.4, fract(vUv.y * 46.0)));
      if (!gl_FrontFacing) base *= vec3(0.42, 0.40, 0.44); gloss = 0.0; metal = 0.0; much = 1.0;`,
    after: 'c += through(base, n, vAt);',
  });
  look.alphaToCoverage = true;
  const one = new Mesh(shape, look); one.frustumCulled = false; one.layers.enable(1);
  return { one, /** 体から見た風と、はためきの強さ */ blow(x: number, y: number, z: number, wave: number) { own.gust.value.set(x, y, z, wave); } };
}
