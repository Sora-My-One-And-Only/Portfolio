import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 目の高さ・升の大きさ・いちばん高い所 */
const float EYE = 2.3, CELL = 0.094, PEAK = 0.62;
const vec3 PAPER = vec3(0.847, 0.827, 0.745), TOP = vec3(0.937, 0.922, 0.863), LIT = vec3(0.800, 0.778, 0.695), DIM = vec3(0.600, 0.575, 0.500), INK = vec3(0.262, 0.248, 0.218);
/** ページの切り替えと同じ、4×4 の決まった順 */
float order(vec2 id) { vec2 a = mod(id, 2.0), b = mod(floor(id * 0.5), 2.0); return (mod(a.x * 2.0 + a.y * 3.0, 4.0) * 4.0 + mod(b.x * 2.0 + b.y * 3.0, 4.0)) / 16.0; }
/** 押した標志から、波が、その升へ届いてからの秒数 */
float since(vec2 id, float from, float fast) { return time - from - length((id + 0.5) * CELL - hub.xy) / fast - 0.16 * order(id); }
/** 4 つに分けて動き、そのたびに止まる */
float steps(float x) { x = clamp(x, 0.0, 1.0) * 4.0; float i = floor(x); return min(1.0, (i + smoothstep(0.0, 0.55, x - i)) / 4.0); }
/** 升の高さ。標志の升は、まわりより高い塔になる */
float tall(vec2 id) {
  float a = noise(id * 0.23 + 7.0), one = hash(id + 3.0), lot = step(0.5, fract((id.x + floor(id.y / 7.0) * 3.0) / 7.0) * 7.0) * step(0.5, fract(id.y / 7.0) * 7.0);
  float near = exp(-pow(length((id + 0.5) * CELL - hub.xy) / (hub.z * 0.7), 4.0)), h = (0.10 + 0.40 * a * a + 0.10 * floor(one * 3.0) / 3.0) * lot;
  h = max(h, near * (0.42 + 0.16 * floor(one * 4.0) / 4.0));
  float down = steps((arrive * 1.9 - 0.10 - 0.30 * order(id) - 0.10 * one) / 0.55);
  return min(PEAK, h) * steps(since(id, 0.02, 3.4) / 0.62) * (1.0 - down);
}
/** 空に浮いた目から、升を 1 つずつたどって、最初に当たった面の色 */
vec3 city(vec2 p) {
  vec2 from = p * (1.0 - PEAK / EYE), way = p - from, inv = 1.0 / max(abs(way), 1e-5), id = floor(from / CELL), go = sign(way), next = (vec2(id + step(0.0, go)) * CELL - from) * inv * go;
  float t = 0.0;
  bool across = false;
  for (int i = 0; i < 26; i++) {
    float out_ = min(1.0, min(next.x, next.y)), high = tall(id), at = PEAK * (1.0 - t), leaves = PEAK * (1.0 - out_);
    if (high >= at && t > 0.0) {
      vec3 c = across ? LIT : DIM;
      vec2 side = from + way * t;
      float along = (across ? side.y : side.x) / CELL, glass = step(0.24, fract(along * 2.0)) * step(fract(along * 2.0), 0.76) * step(0.3, fract(at / CELL * 1.3)) * step(fract(at / CELL * 1.3), 0.8);
      return c * (1.0 - 0.13 * glass) * (0.72 + 0.28 * smoothstep(0.0, 0.16, at));
    }
    if (high >= leaves || out_ >= 1.0) {
      vec2 q = p * (1.0 - high / EYE), f = fract(q / CELL), rim = min(f, 1.0 - f);
      // 上の面は、はじめは宇宙の写し。波が 2 度めに来ると、紙に裏返る
      float flip = since(id, 0.62, 2.7), done = step(0.12, flip);
      vec3 paper = mix(PAPER, TOP, smoothstep(0.0, 0.05, high)) * (1.0 - 0.09 * smoothstep(0.06, 0.02, min(rim.x, rim.y)));
      vec4 near = vec4(tall(id + vec2(1, 0)), tall(id - vec2(1, 0)), tall(id + vec2(0, 1)), tall(id - vec2(0, 1)));
      vec4 dark = clamp((near - high) * 7.0, 0.0, 1.0) * pow(max(vec4(0.0), 1.0 - vec4(1.0 - f.x, f.x, 1.0 - f.y, f.y) * 1.2), vec4(2.0));
      float shade_ = 1.0 - 0.30 * min(1.0, dark.x + dark.y + dark.z + dark.w);
      if (done < 0.5) { vec3 c = over(space(q), emblem(q)); return flip > 0.0 ? mix(c, INK, 0.75) : c * mix(1.0, shade_, smoothstep(0.0, 0.1, time)); }
      return paper * shade_;
    }
    t = out_;
    if (next.x < next.y) { id.x += go.x; next.x += CELL * inv.x; across = true; } else { id.y += go.y; next.y += CELL * inv.y; across = false; }
  }
  return PAPER;
}
void main() {
  ${PLACE}
  vec3 c;
  if (time <= 0.0) c = over(space(p), emblem(p));
  // 1 画素を 4 か所で見る。回数を、組み立てるときには分からない形で書く（分かると、4 回ぶん書き下されて、組み立てに何秒もかかる）
  else { vec2 k = vec2(0.25, 0.75) * pixel * 0.5; c = vec3(0.0); for (int i = 0; i < 4 + int(min(0.0, time)); i++) { c += 0.25 * city(p + k); k = vec2(-k.y, k.x); } }
  float solid = 1.0;
  if (arrive > 0.0) {
    // 平らになった升から、決まった順に消えて、下のページが見える
    vec2 id = floor(p / CELL);
    float gone = (arrive - 0.46 - 0.26 * length(p - hub.xy) / (aspect + 1.0) - 0.14 * order(id)) / 0.10;
    vec2 f = abs(fract(p / CELL) - 0.5) * 2.0;
    solid = gone <= 0.0 ? 1.0 : gone >= 1.0 ? 0.0 : step(max(f.x, f.y), gone < 0.5 ? 0.66 : 0.34);
  }
  color = vec4(c, 1.0) * solid;
}`;

/**
 * NieR:Automata：宇宙が、標志ごと、立方体の上の面に刷られた写しだったと分かる。押した所から波が広がり、升が段々に伸びて、紙色の街になる。
 * 2 度めの波で、上の面も紙に裏返る。着くと、街はまた平らに沈み、升目だけになって、1 升ずつ消えていく
 */
export const NIER: Passage = { fragment: FRAGMENT, inside: 1.3, soonest: 1.75, opens: 1.15 };
