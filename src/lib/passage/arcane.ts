import { modest } from '../ident/device.js';
import type { Seat } from './landing';
import { HEAD, PLACE, smooth } from './shared';
import type { Passage } from './types';

/** 3 つの節を書く時刻（秒）。1 節ごとに、輪が大きくなる。声（scripts/make-arcane-sounds.py の enter）も、この時刻に合わせてある */
const VERSES = [[0.18, 0.95], [1.0, 1.75], [1.8, 2.55]] as const;
/** うさぎが、ページの標志に重なる所（arrive） */
const TOUCHES = 0.45;

/** むらの絵の 1 辺（画素）と、いちばん粗いむらの、1 辺の升目の数 */
const GRAIN = { side: 128, cells: 5 };

/** なめらかなむらを 4 枚、1 枚の絵にまとめる。端は継ぎ目なくくり返す。シェーダーの中で作ると、組み立てに何秒もかかる（とくに Windows） */
function grain(gl: WebGL2RenderingContext) {
  const { side, cells } = GRAIN, data = new Uint8Array(side * side * 4), curve = (t: number) => t * t * (3 - 2 * t);
  for (let k = 0; k < 4; k++) for (let octave = 0; octave < 4; octave++) {
    const many = cells << octave, dice = Float32Array.from({ length: many * many }, (_, i) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233 + octave * 37.719) * 43758.5453; return x - Math.floor(x); });
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const [u, v] = [x / side * many, y / side * many], [i, j] = [Math.floor(u), Math.floor(v)], [a, b] = [curve(u - i), curve(v - j)], [i1, j1] = [(i + 1) % many, (j + 1) % many];
      const top = dice[j * many + i] * (1 - a) + dice[j * many + i1] * a, low = dice[j1 * many + i] * (1 - a) + dice[j1 * many + i1] * a;
      data[(y * side + x) * 4 + k] += 255 / 1.875 * 0.5 ** octave * (top * (1 - b) + low * b);
    }
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, side, side, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.REPEAT);
  return texture;
}

const FRAGMENT = `${HEAD}
uniform sampler2D grain;
/** 4 枚のむら。p の 1 の長さに、粗いむらがいくつ入るかは、掛ける数で決める */
vec4 mottle(vec2 p) { return textureLod(grain, p / ${GRAIN.cells.toFixed(1)}, 0.0); }
/** 標志の行き先（真ん中と、画布の半分の大きさ）と、そこまでの進み具合。3 つの節の書き具合と、標志の濃さ */
uniform vec4 goal, verse;
/** 0 はページへ入るとき、1 は帰りに紙が墨でおおわれる間、2 は入口の宇宙が見えてくる間 */
uniform float back;
/** 標志が、線だけで描いた 2D の版なら 1、紙で組んだ版なら 0 */
uniform float inky;
/** ページの紙の色 */
const vec3 PAPER = vec3(0.969, 0.949, 0.910), GOLD = vec3(1.0, 0.82, 0.47);

float stroke(float d, float w, float px) { return smoothstep(w + px, w - px, d) * min(1.0, w / px); }
float seg(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0.0, 1.0)); }
/** 輪に書く字。縦の線に、斜めの枝が 1 本か 2 本。形は番号から決める */
float rune(vec2 c, float id) {
  float a = hash(vec2(id, 3.0)), b = hash(vec2(id, 7.0)), e = hash(vec2(id, 13.0)), x = a < 0.62 ? -0.16 : 0.0, way = a < 0.62 || b < 0.5 ? 1.0 : -1.0;
  float d = min(seg(c, vec2(x, -0.5), vec2(x, 0.5)), seg(c, vec2(x, 0.5 - 0.3 * e), vec2(x + 0.32 * way, 0.2 - 0.3 * e)));
  if (b > 0.34) d = min(d, seg(c, vec2(x, 0.06), vec2(x + 0.32, -0.24)));
  if (a < 0.2) d = min(d, seg(c, vec2(0.16, -0.5), vec2(0.16, 0.5)));
  return d;
}
/** 1 節分の輪：細い線と太い線の間に、字が並ぶ。g は輪の真ん中から見た場所（標志の画布の半分を 1 とする）、far は書いたところまで、way は書く向き */
float ring(vec2 g, float at, float wide, float many, float far, float way, float px) {
  float r = length(g), off = (r - at) / wide;
  if (far <= 0.0 || abs(off) > 2.0) return 0.0;
  float a = fract(way * atan(g.x, g.y) / TAU + 1.0), laid = smoothstep(-0.002, 0.004, far * 1.006 - a), wave = 0.05 * (noise(vec2(a * 34.0, at * 9.0)) - 0.5);
  float line = stroke(abs(off + 1.0 + wave) * wide, 0.0036, px) * 0.8 + stroke(abs(off - 1.0 + wave) * wide, 0.0080 + 0.004 * noise(vec2(a * 15.0, at)), px) + stroke(abs(off - 1.24) * wide, 0.0026, px) * 0.6;
  // 外がわの、短い目盛り
  float tick = abs(fract(a * many * 3.0) - 0.5) / (many * 3.0) * TAU * at;
  line += stroke(tick, 0.0026, px) * step(1.24, off) * step(off, 1.42 + 0.3 * step(0.8, hash(vec2(floor(a * many * 3.0), at)))) * 0.7;
  if (abs(off) < 0.75) {
    float s = fract(a + (0.012 + 0.016 * min(back, 1.0)) * time * way) * many, id = floor(s) + at * 100.0, tall = wide * 1.16;
    vec2 c = vec2((fract(s) - 0.5) / many * TAU * at * way, r - at) / tall;
    line += stroke(rune(c, id) * tall, 0.0062, px);
  }
  return min(line, 1.0) * laid;
}
/** ペン先。輪に沿って走る、うさぎの火 */
float spark(vec2 g, vec2 at, float size) { float d = length(g - at) / size; return exp(-d * d * 3.0) + 0.35 / (1.0 + d * d * 6.0); }

/** 帰りにひろがる宇宙。入口の宇宙と同じ、青緑と青紫の星雲 */
vec3 night(vec2 p) {
  vec4 cloud = mottle(p * 1.3 + 3.0);
  vec2 g = p * 23.0, cell = floor(g), o = fract(g) - 0.5 - 0.6 * (vec2(hash(cell), hash(cell + 9.0)) - 0.5);
  return vec3(0.012, 0.027, 0.075) + vec3(0.015, 0.13, 0.17) * smoothstep(0.42, 0.85, cloud.x) + vec3(0.12, 0.05, 0.22) * smoothstep(0.46, 0.9, cloud.y)
    + vec3(0.8, 0.88, 1.0) * step(0.90, hash(cell + 31.0)) * exp(-dot(o, o) * 150.0) * hash(cell + 5.0);
}

/** ぬれた筆が通ったところ。s は縁からの遠さ（中が正）。x は洗われたか、y は縁に押し出された色 */
vec2 tide(float s) { return vec2(smoothstep(0.0, 0.022, s), smoothstep(-0.075, -0.004, s) * smoothstep(0.018, 0.0, s)); }

void main() {
  ${PLACE}
  // 標志は、宇宙から紙の上の場所へ、輪と一緒に、少しだけ動く
  vec3 here = mix(hub, goal.xyz, goal.w);
  vec2 g = (p - here.xy) / here.z + vec2(0.0, 0.0667);
  float px = pixel / here.z, r = length(g), stirs = back > 0.5 ? 0.0 : ease(0.2, 2.7, time);

  // 1. 節を 1 つ書くたびに、宇宙が、うさぎを中心に、ゆっくりかき混ぜられる
  vec2 d = p - here.xy, q = hub.xy + turn(0.62 * stirs * exp(-length(d) * 0.75)) * d * (1.0 + 0.10 * stirs * exp(-length(d)));
  vec3 c = back > 0.5 ? night(p) : space(mix(p, q, step(0.0001, stirs)));
  // 輪は重ならないので、いちばん近い 1 つだけを描く（真ん中の半径・幅の半分・字の数・書いたところまで）
  vec4 own = r < 1.54 ? vec4(1.22, 0.118, 24.0, verse.x) : r < 2.32 ? vec4(1.90, 0.150, 34.0, verse.y) : vec4(2.86, 0.200, 46.0, verse.z);
  float lines = ring(g, own.x, own.y, own.z, own.w, own.x == 1.90 ? -1.0 : 1.0, px);
  c += GOLD * (0.10 * verse.x * exp(-abs(r - 1.22) * 7.0) + 0.09 * verse.y * exp(-abs(r - 1.90) * 6.0) + 0.08 * verse.z * exp(-abs(r - 2.86) * 5.0));
  c = mix(c, GOLD, min(1.0, lines) * 0.94);
  // 1 つ目の輪の 4 つの角に、火・水・雷・風のしずく。ページの陣の、小さな印と同じ場所
  vec2 e = abs(g) - 0.9085;
  if (dot(e, e) < 0.16) {
    float drop = length(e) + 0.05 * (noise(g * 9.0) - 0.5), turn_ = g.x > 0.0 ? (g.y > 0.0 ? 0.125 : 0.375) : (g.y > 0.0 ? 0.875 : 0.625), born = ease(0.0, 0.13, verse.x - turn_ * 0.93);
    vec3 tint = g.x > 0.0 ? (g.y > 0.0 ? vec3(0.40, 0.86, 0.55) : vec3(1.0, 0.50, 0.24)) : (g.y > 0.0 ? vec3(0.66, 0.46, 1.0) : vec3(0.32, 0.66, 1.0));
    c = mix(c, tint * (0.72 + 0.3 * noise(g * 13.0)), smoothstep(0.012, -0.012, drop - 0.17 * born) * 0.9 * step(0.01, born));
    c += tint * 0.42 * born * exp(-dot(e, e) * 34.0);
    c = mix(c, GOLD, stroke(abs(length(e) - 0.189), 0.0045, px) * born);
  }
  // ペン先の火は、標志の火（帽子のつばの先）から出て、輪から輪へ移っていく。火の場所は、標志の組ごとに少し違う
  if (back < 0.5 && verse.z < 1.0) {
    float a = verse.y > 0.0 && verse.z <= 0.0 ? -verse.y : verse.z > 0.0 ? verse.z : verse.x, at = mix(mix(1.22, 1.90, ease(0.95, 1.02, time)), 2.86, ease(1.75, 1.82, time));
    vec2 tip = mix(mix(vec2(0.477, 0.522), vec2(0.534, 0.525), inky), at * vec2(sin(a * TAU), cos(a * TAU)), ease(0.02, 0.2, time));
    c += vec3(1.0, 0.56, 0.22) * spark(g, tip, 0.085) * ease(0.0, 0.10, time) * (1.0 - ease(2.45, 2.56, time)) * 1.15;
    c += vec3(1.0, 0.95, 0.80) * spark(g, tip, 0.030) * ease(0.0, 0.10, time) * (1.0 - ease(2.45, 2.56, time));
  }
  c = clamp(c, 0.004, 1.0);

  // 2. 呪文が放たれると、宇宙は、うさぎのまわりから、水で洗った墨のように、3 度に分けて薄くなり、下から紙があらわれる。
  //    宇宙の色を、そのまま「紙に置いた墨の濃さ」と読みかえて、減らしていく。輪の線は、ろうで書いたように、洗われても残る
  float wash = 0.0, solid = 1.0;
  if (back < 1.5) {
    float reach = -0.30 + (length(vec2(aspect, 1.0)) + 1.95) * pow(arrive, 1.10) - length(d);
    // 3 度の縁は、別々のむらで、不ぞろいにする
    vec4 large = mottle(p * 1.6), small = mottle(p * 6.3 + 1.7), way = reach - 0.50 * (large - 0.5) - 0.17 * (small - 0.5) - 0.035 * (noise(p * 24.0) - 0.5);
    vec2 one = tide(way.x), two = tide(way.y - 0.34), three = tide(way.z - 0.74);
    vec3 dye = -log(c / PAPER);
    float mid = dot(dye, vec3(0.3333)), soak = 0.82 + 0.36 * large.w;
    wash = one.x * 0.4 + two.x * 0.6;
    // 薄めるほど、墨の中に隠れていた青緑と紫が出てくる
    dye = max(mid + (dye - mid) * (1.0 + 1.1 * one.x), 0.0) * (1.0 - 0.52 * one.x - 0.30 * two.x) * mix(1.0, soak, one.x);
    dye += vec3(0.60, 0.40, 0.26) * (0.9 * two.y + 0.55 * three.y) * one.x;
    dye *= 1.0 - three.x;
    dye *= 1.0 - ease(0.94, 1.0, arrive);
    vec3 left = exp(-dye);
    float least = min(left.r, min(left.g, left.b));
    // 紙の色は、下のページがそのまま出す。ここでは、その上に残った色だけを置く。まだ洗われていない所には、下のページを透かさない
    c = mix(c, PAPER * (left - least), one.x);
    solid = 1.0 - least * one.x;
  } else {
    // 帰り：輪が、書いた順とは逆に消えていき、入口の宇宙に溶ける
    solid = 1.0 - ease(0.0, 0.42, arrive * 1.5 - 0.30 - 0.5 * mottle(p * 1.4).z + 0.12 * length(d));
    solid *= 1.0 - ease(0.9, 1.0, arrive);
    c *= solid;
  }

  // 3. うさぎは、宇宙でも紙の上でも、ずっとそこにいる。線だけの標志は、夜の白い字が紙に溶けないよう、名前の字だけ、紙に着くと、墨の色に変わる（紙で組んだ標志は、絵のまま運ぶ）
  if (verse.w > 0.0) {
    vec2 s = (p - here.xy) / here.z * vec2(0.5, -0.5) + 0.5, rim = smoothstep(0.0, 0.08, min(s, 1.0 - s));
    vec4 m = textureLod(mark, s, 0.0) * rim.x * rim.y * verse.w;
    float inked = inky * smoothstep(0.30, 0.95, wash) * step(0.655, s.y);
    m.rgb = mix(m.rgb, (s.y < 0.845 ? vec3(0.11, 0.19, 0.20) : vec3(0.48, 0.35, 0.14)) * m.a, inked);
    c = c * (1.0 - m.a) + m.rgb;
    solid = solid * (1.0 - m.a) + m.a;
  }
  color = vec4(min(c, vec3(solid)), solid);
}`;

let back = 0;
/** 帰り道で、輪の真ん中にする所。着いたあとは入口の標志を指すようになるので、はじめに見えていた所を覚えておく */
let from: readonly number[] = [0, 0, 0.62];
/** 標志の画布の、半分の大きさ（landing.ts の Seat は、120 の升目での 53 の長さを持っている） */
const halfOf = ({ x, y, ring }: Seat) => [x, y, ring * 60 / 53];

/**
 * ARCANE CHRONICLE：うさぎの帽子の火がペン先になって、宇宙に呪文を書く。1 節、2 節、3 節と、唱えるほど、輪が大きくなる。
 * 書き終えると呪文が放たれ、宇宙は、水で洗った墨のように、うさぎのまわりから薄くなって、下から紙があらわれる。
 * はじめの輪とうさぎは、そのまま、ページの魔法陣と標志になる。帰りは反対に、紙の外がわから墨がしみてきて、宇宙に戻る
 */
export const ARCANE: Passage = {
  // 3 節目を言い終わって（2.7 秒）、ひと呼吸おいてから放つ
  fragment: FRAGMENT, inside: 1.5, soonest: 2.75, opens: 2.4, touches: TOUCHES,
  load: gl => ({ grain: grain(gl) }),
  uniforms(put, gl, { time, arrive, since, leaving, seat }) {
    if (leaving) back = 1; else if (time < 0.4) back = 0; else if (back === 1 && since !== null) back = 2;
    if (leaving && seat && !seat.gate) from = halfOf(seat); else if (leaving && arrive > 0.98) from = [0, 0, 0.62];
    const [x, y, z] = back ? from : seat && !seat.gate ? halfOf(seat) : [0, 0, 1], going = back ? 1 : seat && !seat.gate && since !== null ? smooth(0, TOUCHES - 0.05, arrive) : 0;
    gl.uniform4f(put('goal'), x, y, z, going);
    const written = VERSES.map(([a, b], i) => (back === 0 ? smooth(a, b, time) : back === 1 ? 1 : 1 - smooth(0.12 * (2 - i), 0.45 + 0.12 * (2 - i), arrive)));
    gl.uniform4f(put('verse'), written[0], written[1], written[2], back ? 0 : 1 - smooth(0.80, 0.99, arrive));
    gl.uniform1f(put('back'), back);
    gl.uniform1f(put('inky'), modest() ? 1 : 0);
  },
};
