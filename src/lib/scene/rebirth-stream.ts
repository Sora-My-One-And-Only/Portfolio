import hill from '../../assets/textures/rebirth-hill.webp';
import { cutout } from './cutout';
import { finishOf, lattice, POINT, SCENE_HEAD } from './kit';
import { rebirthForce, rebirthPainter, rebirthPins } from './rebirth-eggs';
import { hillOf, hillside, ON_HILL, sinkOf } from './rebirth-hill';
import { ramp, type SceneSpec } from './runner';

/**
 * ファイナルファンタジー VII の景色：白い空に、星の命の流れ（緑の光の糸）が何本も流れる。
 * 表紙では、花の咲く丘に大きな剣が 1 本突き立つ。読み進むほど空は暮れ、お礼では、赤い空の巨大な隕石へ、下から緑の光が昇っていく。
 */
const SCENE = `${SCENE_HEAD}
uniform vec3 high, low, tint, core;
/** 流れの量・空の暗さ・丘の高さ（0 で見え、1 で沈みきる）・隕石。grip は、緑の光が隕石を受けとめる強さ、stir は、触られそうな隕石の震え */
uniform float flood, night, sink, doom, pan, grip, stir;
uniform sampler2D hill;
${ON_HILL}

/** 星の命の流れ：帯の中を、細い光の糸が何本も走る。x は濃さ、y は芯の明るさ */
vec2 stream(vec2 p, float i) {
  float t = clock * (0.10 + 0.018 * i), x = p.x + pan * (0.5 + 0.12 * i);
  float mid = 0.62 - 0.36 * i + 0.24 * sin(x * (0.90 + 0.13 * i) + i * 2.4 + t) + 0.10 * sin(x * 2.3 - t * 1.4 + i * 4.0);
  float wide = (0.17 + 0.05 * sin(i * 3.1)) * (0.62 + 0.38 * sin(x * 1.1 + i * 1.7 - t * 0.8));
  float q = (p.y - mid) / max(wide, 0.03);
  if (abs(q) > 1.6) return vec2(0.0);
  // 糸は、帯と一緒にねじれながら流れる
  float s = q * (1.0 + 0.35 * sin(x * 1.7 + i)) + 0.55 * sin(x * 1.3 + i * 2.0 + t * 2.0);
  float a = noise(vec2(s * 5.0 + i * 9.0, x * 0.55 - t * 3.0)), b = noise(vec2(s * 13.0 + i * 5.0, x * 0.85 - t * 5.0 + 20.0)), c = noise(vec2(s * 31.0, x * 0.7 - t * 7.0 + 40.0));
  float hem = exp(-q * q * 2.4);
  float threads = smoothstep(0.42, 0.86, a) * 0.60 + smoothstep(0.55, 0.92, b) * 0.62 + smoothstep(0.62, 0.95, c) * 0.42;
  return vec2(hem * (0.30 + 0.70 * threads), hem * hem * smoothstep(0.62, 1.05, threads));
}

/** 空を覆う隕石。黒い岩の割れ目から、赤い熱が漏れる */
vec3 meteor(vec3 c, vec2 p) {
  // 受けとめられると、少し押し戻される
  vec2 at = vec2(0.0, 0.88 + 0.045 * grip) + 0.0035 * stir * sin(clock * vec2(47.0, 39.0)), q = p - at;
  float r = 0.86, d = length(q), a = atan(q.y, q.x);
  float flame = fbm(vec2(a * 4.0 + 0.3 * sin(clock * 0.2), d * 2.2 - clock * 0.22));
  float outside = d - r;
  float under = grip * smoothstep(0.35, -0.75, q.y / r);
  c += doom * (vec3(1.0, 0.30, 0.08) * exp(-max(outside, 0.0) * (4.2 - 2.6 * flame)) * 0.85 + vec3(1.0, 0.72, 0.36) * exp(-max(outside, 0.0) * 22.0) * 0.8) * (1.0 - 0.72 * under);
  c += vec3(0.10, 0.78, 0.46) * under * (exp(-max(outside, 0.0) * (5.0 - 2.4 * flame)) * 0.75 + exp(-max(outside, 0.0) * 26.0) * 0.55);
  if (outside < 0.0) {
    vec3 n = vec3(q / r, sqrt(max(0.0, 1.0 - d * d / (r * r))));
    vec2 m = n.xy / (0.55 + n.z * 0.75) * 2.1 + vec2(clock * 0.008, 0.0);
    float rough = fbm(m * 1.6 + 3.0), lump = fbm(m * 4.2 + 9.0);
    float lift = (fbm(m * 1.6 + vec2(3.04, 3.05)) - rough) * 3.2 + (fbm(m * 4.2 + vec2(9.05, 9.06)) - lump) * 1.5;
    // 大小のくぼみ
    vec2 g = m * 1.5, id = floor(g), f = fract(g) - 0.5;
    float pit = length(f - 0.4 * (vec2(hash(id), hash(id + 9.0)) - 0.5)) - 0.10 - 0.18 * hash(id + 4.0);
    vec3 rock = mix(vec3(0.075, 0.045, 0.050), vec3(0.34, 0.22, 0.19), clamp(0.40 + lift + 0.22 * lump, 0.0, 1.0));
    rock *= 1.0 - 0.52 * smoothstep(0.03, -0.10, pit);
    rock += vec3(0.20, 0.11, 0.08) * smoothstep(0.035, 0.0, abs(pit - 0.012)) * 0.7;
    float vein = abs(noise(m * 2.7 + 1.3 * lump) - 0.5);
    vec3 heat = vec3(1.0, 0.36, 0.08) * smoothstep(0.045, 0.0, vein) * smoothstep(0.35, 0.65, rough) * (1.25 + 0.35 * stir) * (1.0 - 0.75 * under);
    // 下からの、緑の光の照り返し
    rock += vec3(0.10, 0.62, 0.40) * max(0.0, -n.y) * (0.34 + 1.15 * grip) * (0.5 + lump);
    vec3 body = rock * (0.42 + 0.75 * n.z) + heat + mix(vec3(1.0, 0.40, 0.12), vec3(0.22, 1.0, 0.62), under) * pow(1.0 - n.z, 3.0) * 0.95;
    c = mix(c, body, doom * smoothstep(0.0, -0.004, outside));
  }
  return c;
}

void main() {
  ${POINT}
  vec3 c = mix(low, high, smoothstep(-0.75, 1.0, p.y));
  // うすい雲のむら
  c = mix(c, mix(c, vec3(1.0), 0.55 * (1.0 - night)), smoothstep(0.42, 0.80, fbm(p * vec2(0.9, 1.7) + vec2(clock * 0.012 + pan * 0.3, 4.0))));
  if (doom > 0.0) {
    c += doom * vec3(0.55, 0.10, 0.03) * smoothstep(0.38, 0.85, fbm(p * vec2(0.9, 2.4) + vec2(clock * 0.03, 9.0))) * 0.6;
    c = meteor(c, p);
  }
  // 流れ。明るい空では色を重ね、暗い空では光を足す
  for (float i = 0.0; i < 5.0; i++) {
    vec2 s = stream(p, i) * flood * (1.0 - 0.10 * i);
    c = mix(c, tint * (1.0 + 0.4 * night), s.x * mix(0.86, 0.45, night));
    c = mix(c, core, s.y * mix(0.92, 0.55, night));
    c += tint * s.x * night * 0.62 + core * s.y * night * 0.40;
  }
  if (doom > 0.0) {
    // 地の底から隕石へ、緑の光が何本も昇る
    for (float i = 0.0; i < 8.0; i++) {
      float s = i < 4.0 ? -1.0 : 1.0, k = mod(i, 4.0), up = smoothstep(-1.1, 0.55, p.y);
      float x = s * mix((0.34 + 0.42 * k) * min(1.0, aspect * 0.75), 0.10 + 0.20 * k, up * up) + 0.10 * sin(p.y * (2.6 + 0.3 * k) + i * 1.9 - clock * 0.5) * (1.0 - up * 0.5);
      float w = mix(0.075, 0.024, up) * (1.0 + 0.75 * grip * min(1.0, aspect)), q = (p.x - x) / w;
      float thread = noise(vec2(q * 2.4 + i * 7.0, p.y * 1.7 - clock * 1.5 + i)), body = exp(-q * q);
      // 受けとめると、太くなって、隕石の面にまで昇る。お礼の文のうしろでは、文字が読めるように、明るくしない
      float on = doom * (1.0 - smoothstep(0.10 + 0.22 * grip, 0.45 + 0.42 * grip, p.y)) * smoothstep(0.0, 0.4, doom) * (1.0 + 0.45 * grip * smoothstep(-0.35, 0.1, p.y) * min(1.0, aspect));
      c += (vec3(0.08, 0.72, 0.44) * body * (0.35 + 0.65 * thread) + vec3(0.62, 1.0, 0.80) * body * body * smoothstep(0.52, 0.85, thread)) * on * 0.85;
    }
  }
  // 舞い上がる光の粒
  for (float i = 0.0; i < 3.0; i++) {
    vec2 g = p * (4.2 + 2.2 * i) + vec2(pan * 2.0 + 0.22 * sin(clock * 0.5 + p.y * 2.0 + i), -clock * (0.24 + 0.07 * i)) + i * 11.0;
    vec2 id = floor(g);
    float k = hash(id + i * 3.0), d = length(fract(g) - 0.5 - (vec2(hash(id + 2.0), hash(id + 5.0)) - 0.5) * 0.6);
    float on = step(0.66, k) * (0.6 + 0.4 * sin(clock * 1.4 + k * 40.0)) * flood;
    c = mix(c, mix(core, vec3(1.0), 0.4), smoothstep(0.050, 0.020, d) * on * 0.9);
    c += tint * exp(-d * 13.0) * on * mix(-0.10, 0.45, night);
  }
  if (sink < 1.2) {
    // 花の丘と大剣（Blender で作った絵）
    vec2 q = onHill(p);
    if (q.y < 0.99) {
      vec4 art = texture(hill, vec2(q.x, max(q.y, 0.004)));
      c = c * (1.0 - art.a) + art.rgb;
    }
  }
  color = vec4(clamp(c, 0.0, 1.4), 1.0);
}`;

/** 章ごとの空の上と下・流れの色と芯の色・流れの量・空の暗さ */
interface Mood { high: number[]; low: number[]; tint: number[]; core: number[]; flood: number; night: number }
const MOODS: Mood[] = [
  { high: [0.74, 0.87, 0.90], low: [0.98, 0.99, 0.95], tint: [0.20, 0.76, 0.56], core: [0.96, 1.0, 0.98], flood: 0.80, night: 0 },
  { high: [0.80, 0.93, 0.89], low: [0.96, 0.99, 0.94], tint: [0.12, 0.72, 0.52], core: [0.95, 1.0, 0.97], flood: 1.0, night: 0 },
  { high: [0.30, 0.58, 0.62], low: [0.70, 0.89, 0.82], tint: [0.05, 0.62, 0.46], core: [0.86, 1.0, 0.94], flood: 1.0, night: 0.15 },
  { high: [0.055, 0.19, 0.25], low: [0.16, 0.44, 0.42], tint: [0.10, 0.72, 0.50], core: [0.72, 1.0, 0.88], flood: 0.95, night: 0.65 },
  { high: [0.020, 0.055, 0.090], low: [0.045, 0.19, 0.19], tint: [0.08, 0.64, 0.44], core: [0.66, 1.0, 0.84], flood: 1.0, night: 1 },
  { high: [0.16, 0.030, 0.030], low: [0.055, 0.045, 0.060], tint: [0.06, 0.60, 0.38], core: [0.62, 1.0, 0.82], flood: 0, night: 1 },
];

export const REBIRTH_STREAM: SceneSpec = {
  scene: SCENE,
  finish: finishOf({ glow: 0.10, corner: 0.18, needs: 'uniform float dim;', more: 'c = mix(c, vec3(0.93, 0.98, 0.95), dim);' }),
  load: async gl => ({ hill: await cutout(gl, hill), lattice: lattice(gl) }),
  uniforms(put, gl, now) {
    const { chapter, aside, clock } = now;
    const trip = chapter > 4.45 ? 4 + ramp(chapter, 4.6, 5) : Math.max(0, chapter - 0.5);
    const i = Math.min(MOODS.length - 2, Math.floor(trip));
    const t = ramp(trip - i, 0.08, 0.92);
    const from = MOODS[i], to = MOODS[i + 1];
    for (const key of ['high', 'low', 'tint', 'core'] as const) gl.uniform3fv(put(key), from[key].map((v, k) => v + (to[key][k] - v) * t));
    for (const key of ['flood', 'night'] as const) gl.uniform1f(put(key), from[key] + (to[key] - from[key]) * t);
    gl.uniform1f(put('pan'), Math.max(0, chapter - 0.2) * 1.1 + 0.03 * Math.sin(clock * 0.1));
    gl.uniform1f(put('sink'), sinkOf(chapter));
    gl.uniform3f(put('hillside'), ...hillside(hillOf(now)));
    const [grip, stir] = rebirthForce();
    gl.uniform1f(put('grip'), grip);
    gl.uniform1f(put('stir'), stir);
    gl.uniform1f(put('doom'), ramp(chapter, 4.5, 4.98));
    gl.uniform1f(put('dim'), 0.35 * aside);
  },
  paint: rebirthPainter,
  pins: rebirthPins,
};
