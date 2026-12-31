import { CELL, COLS, FIELDS, ROWS } from './cyber-town';

/**
 * 2077 の景色の、どのシェーダーも使うもの：カメラの向き・街の表（cyber-town.ts）・夜の空の色・霧・停電
 */
export const CYBER_AIR = `
uniform float clock, aspect, pixel, travel, side, tilt;
// 停電。cut は、はじまった所（x・z）、灯りの消えた輪の広がり、灯りが戻った所の手前の端（カメラからの奥行き）。glow は、街の灯りが空を照らす明るさ
uniform vec4 cut;
uniform float glow;
uniform highp sampler2D town;
const float CELL = ${CELL}.0;
const vec3 YELLOW = vec3(1.0, 0.86, 0.02), CYAN = vec3(0.10, 0.92, 1.0), RED = vec3(1.0, 0.10, 0.20), PINK = vec3(1.0, 0.08, 0.55);

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 neon(float k) { return k < 0.3 ? CYAN : k < 0.55 ? YELLOW : k < 0.8 ? RED : PINK; }

/** 街の表の、その区画に書いてある数 */
vec4 plan(vec2 id, int field) {
  ivec2 at = ivec2(mod(id, vec2(${COLS}.0, ${ROWS}.0)));
  return texelFetch(town, ivec2(at.x * ${FIELDS} + field, at.y), 0);
}

/** 画面の 1 点の先へ伸びる向き */
vec3 gaze(vec2 at) {
  vec2 p = at * 2.0 - 1.0;
  vec3 rd = normalize(vec3((p.x - side) * aspect * 0.72, (p.y - tilt) * 0.72, 1.0));
  float roll = 0.018 * sin(clock * 0.17);
  rd.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * rd.xy;
  return rd;
}

vec3 haze(vec3 rd) {
  float low = exp(-max(rd.y, 0.0) * 4.2);
  vec3 c = mix(vec3(0.010, 0.017, 0.032), vec3(0.035, 0.135, 0.165), low);
  c += vec3(0.17, 0.045, 0.05) * exp(-max(rd.y, 0.0) * 11.0) * (0.5 + 0.5 * rd.x);
  return mix(vec3(0.007, 0.012, 0.028) + vec3(0.010, 0.022, 0.044) * low, c, glow);
}

/** 遠くの物が沈んでいく霧。c は、その物の色、t は、そこまでの距離 */
vec3 fogged(vec3 c, vec3 rd, float t) {
  return mix(c, haze(normalize(vec3(rd.x, max(0.0, rd.y) * 0.6, rd.z))) * 1.25, 1.0 - exp(-pow(t / 165.0, 1.25)));
}

/** 空。低い所ほど、霧の中を長く通るので、遠くの建物と同じ色へまぎれる */
vec3 sky(vec3 rd) { return fogged(haze(rd), rd, 30.0 / max(rd.y, 0.004)); }

/** その区画に、電気が来ているか */
float power(vec2 id) {
  if (cut.z <= 0.0) return 1.0;
  vec2 mid = (id + 0.5) * CELL;
  float k = hash(id + 6.1);
  float gone = smoothstep(0.0, 16.0, cut.z - length(mid - cut.xy) - k * 24.0);
  return 1.0 - gone * smoothstep(20.0, 0.0, mid.y - travel - cut.w - k * 30.0);
}
`;
