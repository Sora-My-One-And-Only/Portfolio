import { bare, finishOf, POINT, SCENE_HEAD } from './kit';
import { ramp, type SceneSpec } from './runner';

/**
 * It Takes Two の景色：画面がいつも 2 つに分かれていて、左右で別の布の丘が、別の向きへ流れる。境目は、赤い糸で縫い合わせてある。
 * 丘は、編み物・コーデュロイ・ギンガム・水玉・キルトの布。糸巻き・待ち針・ボタンの木が立つ。
 * お礼まで来ると、左右の丘がずれを直して 1 つの景色になり、離れていたハートの片方ずつが、縫い合わされる。
 */
const SCENE = `${SCENE_HEAD}
uniform vec3 skyA, frontA, backA, skyB, frontB, backB;
/** 境目の位置と傾き・流れた距離（分かれている間・そろったあと）・左右がどれだけ 1 つになったか・1 コマの間に流れた距離 */
uniform float cut, lean, pan, panOne, join, rush;
const vec3 CREAM = vec3(0.99, 0.94, 0.83), WOOD = vec3(0.80, 0.58, 0.36), RED = vec3(0.85, 0.20, 0.17);

/** 細かい模様は、遠くや小さな画面では、つぶれてちらつく前に薄くする。速く流れている間も、1 コマで模様 1 つ分ほど動くと、ちらついて見えるので薄くする */
float fine(float turns) { return (1.0 - smoothstep(0.16, 0.42, turns * pixel)) * (1.0 - smoothstep(0.14, 0.38, turns * rush)); }
float knit(vec2 q) {
  q *= vec2(13.0, 15.0);
  float x = fract(q.x) - 0.5, y = fract(q.y + abs(x) * 1.2) * 2.0 - 1.0, leg = (abs(x) - 0.25) * 4.0;
  return 1.0 - 0.36 * fine(15.0) * (1.0 - sqrt(max(0.0, 1.0 - y * y)) * (1.0 - leg * leg * 0.8));
}
/** 布の色。kind で織り方が替わる */
vec3 cloth(vec2 q, vec3 base, float kind) {
  if (kind < 1.0) return base * knit(q) * 1.06;
  if (kind < 2.0) { float rib = cos(q.x * TAU * 12.0); return base * (0.93 + 0.13 * rib * fine(12.0)); }
  if (kind < 3.0) {
    vec2 s = smoothstep(-0.12, 0.12, sin(q * TAU * 3.2));
    return mix(base, CREAM, (2.0 - s.x - s.y) * 0.24);
  }
  if (kind < 4.0) {
    vec2 g = q * 6.0; g.x += 0.5 * mod(floor(g.y), 2.0);
    float d = length(fract(g) - 0.5) - 0.17;
    return mix(base * (1.0 - 0.10 * smoothstep(0.08, 0.0, d)), mix(base, CREAM, 0.86), smoothstep(6.0 * pixel, -6.0 * pixel, d));
  }
  // キルト：ひし形にふくらみ、線に沿って縫い目が走る
  vec2 g = vec2(q.x + q.y, q.x - q.y) * 3.4, f = abs(fract(g) - 0.5);
  float puff = min(0.5 - f.x, 0.5 - f.y), along = f.x > f.y ? g.y : g.x;
  float sewn = smoothstep(0.022, 0.012, puff) * smoothstep(0.18, 0.26, abs(fract(along * 5.0) - 0.5));
  return mix(base * (0.80 + 0.32 * smoothstep(0.0, 0.22, puff)), CREAM, sewn * 0.85);
}

/** 穴が 4 つのボタン。r は半径 */
vec4 button(vec2 q, float r, vec3 tint) {
  float d = length(q);
  if (d > r) return vec4(0.0);
  float u = d / r, slope = (q.x * -0.5 + q.y * 0.8) / r;
  vec3 c = tint * (0.90 + 0.16 * slope);
  // 縁が高く、内側がくぼむ
  float dip = smoothstep(0.80, 0.72, u);
  c = mix(c * 1.06, tint * (0.92 - 0.20 * slope), dip);
  c *= 1.0 - 0.28 * smoothstep(0.05, 0.0, abs(u - 0.76));
  vec2 h = abs(q) / r - 0.23;
  c = mix(c, tint * 0.30, smoothstep(0.105, 0.085, length(h)));
  // 十字に渡した糸
  vec2 x = abs(vec2(q.x + q.y, q.x - q.y)) / r * 0.7071;
  float strand = min(max(x.x, x.y - 0.33), max(x.y, x.x - 0.33));
  c = mix(c, CREAM * (0.86 + 0.14 * cos((q.x - q.y) / r * 40.0)), smoothstep(0.052, 0.034, strand));
  return vec4(c, smoothstep(r, r - 2.5 * pixel, d));
}

/** 丘の上に立つもの：糸巻き・ボタンの木・待ち針。q は根元が 0、高さが 1 */
vec4 prop(vec2 q, float k, float seed, vec3 a, vec3 b) {
  float px = pixel * 3.0;
  vec3 yarn = k < 0.33 ? a : k < 0.66 ? b : mix(CREAM, RED, 0.75);
  if (seed < 0.42) {
    float bow = 0.30 - 0.05 * sin(clamp(q.y, 0.0, 1.0) * PI);
    float body = max(abs(q.x) - bow, abs(q.y - 0.5) - 0.40), cap = max(abs(q.x) - 0.40, abs(abs(q.y - 0.5) - 0.44) - 0.07);
    float round_ = sqrt(max(0.0, 1.0 - pow(q.x / 0.42, 2.0)));
    vec3 wound = yarn * (0.55 + 0.52 * round_) * (0.86 + 0.18 * cos((q.y * 13.0 + q.x * 1.4) * TAU) * fine(26.0));
    vec3 lid = WOOD * (0.62 + 0.44 * round_) * (1.0 - 0.12 * step(0.0, abs(q.y - 0.5) - 0.44));
    vec4 c = vec4(wound, smoothstep(px, 0.0, body));
    return mix(c, vec4(lid, 1.0), smoothstep(px, 0.0, cap));
  }
  if (seed < 0.78) {
    vec4 c = vec4(WOOD * 0.8, smoothstep(px, 0.0, max(abs(q.x + 0.02 * sin(q.y * 7.0)) - 0.022, q.y - 0.7)));
    vec4 top = button((q - vec2(0.0, 0.80)) * turn(k * 3.0), 0.30, yarn);
    return mix(c, vec4(top.rgb, 1.0), top.a);
  }
  // 待ち針は、少しずつ傾けて 3 本刺す
  vec4 c = vec4(0.0);
  for (int n = 0; n < 3; n++) {
    float i = float(n) - 1.0;
    vec2 g = turn(i * 0.16) * (q - vec2(i * 0.17, 0.0)) - vec2(0.0, 0.62 + 0.14 * k * i);
    c = mix(c, vec4(vec3(0.80, 0.82, 0.86) * (1.0 - 0.3 * step(0.0, g.x)), 1.0), smoothstep(px, 0.0, max(abs(g.x) - 0.010, g.y)));
    float ball = length(g) - 0.085;
    vec3 tint = i < 0.0 ? yarn : i > 0.0 ? mix(a, b, 0.5) : RED;
    c = mix(c, vec4(tint * (0.72 + 3.0 * dot(g, vec2(-0.5, 0.8))) + 0.5 * smoothstep(0.030, 0.012, length(g - vec2(-0.028, 0.034))), 1.0), smoothstep(px, 0.0, ball));
  }
  return c;
}

/** 縁を走る、手縫いの糸の切れ目 */
float dash(float x) { return smoothstep(0.24, 0.18, abs(fract(x * 15.0) - 0.5)) * mix(0.5, 1.0, fine(15.0)); }

float crest(float x, float i, float seed) { return -0.94 + 0.235 * i + (0.075 + 0.012 * i) * (sin(x * (1.5 - 0.16 * i) + seed + i * 2.1) * 0.62 + sin(x * 2.9 + seed * 3.0 + i * 1.7) * 0.30); }

float heart(vec2 q) {
  q.x = abs(q.x);
  if (q.y + q.x > 1.0) return length(q - vec2(0.25, 0.75)) - 0.353553;
  vec2 a = q - vec2(0.0, 1.0), b = q - 0.5 * max(q.x + q.y, 0.0);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(q.x - q.y);
}

/** 縫い目の糸。q.x は境目からの距離、q.y は境目に沿った長さ。交差した 2 本を並べる */
vec4 stitches(vec2 q, float w, float pace, vec3 tint) {
  float cell = fract(q.y * pace) - 0.5, reach = 0.5 / pace;
  float a = abs(q.x - cell * 2.2 * w), b = abs(q.x + cell * 2.2 * w), slant = reach / sqrt(reach * reach + w * w * 1.2);
  float thick = w * 0.21, near = min(a, b) * slant;
  if (max(abs(q.x) - w, 0.0) > 0.0) near += abs(q.x) - w;
  float twist = cos((q.x * 0.6 + q.y) / w * 11.0);
  vec3 c = tint * (0.80 + 0.30 * sqrt(max(0.0, 1.0 - pow(near / thick, 2.0))) + 0.10 * twist);
  return vec4(c, smoothstep(thick, thick - 2.0 * pixel, near));
}

void main() {
  ${POINT}
  float seam = cut + lean * p.y + 0.012 * sin(p.y * 4.0 + 1.0);
  float off = (p.x - seam) / sqrt(1.0 + lean * lean);
  float side = off < 0.0 ? -1.0 : 1.0, apart = 1.0 - join;
  vec3 sky = off < 0.0 ? skyA : skyB, front = off < 0.0 ? frontA : frontB, back = off < 0.0 ? backA : backB;
  vec3 other = off < 0.0 ? frontB : frontA;
  // 左右がそろう間は、逆向きの流れを巻きもどさない（布が何画面分も走って、ちらつく）。丘の形と織り方は、そろったあとのものへ、その場でゆっくり変わる。
  // 立つものと雲は、半分までで、いまのものが引っこみ、残りの半分で、そろったものが出てくる
  bool one = join > 0.5;
  float grown = join > 0.0 ? smoothstep(0.0, 1.0, abs(join * 2.0 - 1.0)) : 1.0;
  float own = one ? 0.0 : side, way = one ? 1.0 : side, gone = one ? panOne : pan * side;

  // 空：大きくたわんだ、薄い布
  float fold = 0.5 + 0.5 * sin(p.x * 5.0 + 0.8 * sin(p.y * 1.7 + side * apart) + side * apart * 2.0);
  vec3 c = mix(sky * 0.93, mix(sky, CREAM, 0.30), 0.30 + 0.40 * fold);
  c = mix(c, mix(sky, CREAM, 0.72), smoothstep(0.7, -0.5, p.y) * 0.65);

  // 日と月は、糸でつったボタン
  vec2 orb = p - vec2(side * mix(aspect * 0.78, 0.0, join) + 0.012 * sin(clock * 0.6 + side), 0.56 + join * 1.2);
  c = mix(c, CREAM, smoothstep(2.0 * pixel, 0.0, abs(orb.x) - 0.0022) * step(0.0, orb.y) * 0.9);
  c *= 1.0 - 0.18 * smoothstep(0.20, 0.10, length(orb + vec2(-0.012, 0.022)));
  vec4 disc = button(turn(0.18 * sin(clock * 0.6 + side)) * orb, 0.145, off < 0.0 ? vec3(0.98, 0.72, 0.20) : mix(CREAM, sky, 0.12));
  c = mix(c, disc.rgb, disc.a);

  // 綿の雲。上から糸でつってあり、ゆっくりゆれる
  for (int n = 0; n < 3; n++) {
    float i = float(n), span = aspect * 2.0 + 1.2;
    float x = mod(i * span / 3.0 + 0.5 * i * i + clock * 0.012 * way + gone * 0.16 + own * 0.4, span) - span * 0.5;
    vec2 q = p - vec2(x + 0.014 * sin(clock * 0.45 + i * 2.0), 0.70 - 0.40 * i + 0.17 * i * i + 0.010 * sin(clock * 0.7 + i) + 1.2 * (1.0 - grown));
    float size = 0.13 - 0.02 * i;
    float d = min(length(q) - size, min(length(q - vec2(size * 1.05, -size * 0.28)) - size * 0.72, length(q + vec2(size * 1.10, size * 0.32)) - size * 0.66));
    c = mix(c, CREAM, smoothstep(2.0 * pixel, 0.0, abs(q.x) - 0.0018) * step(0.0, q.y) * 0.8);
    c *= 1.0 - 0.15 * smoothstep(0.05, 0.0, d + q.y * 0.12) * step(0.0, d);
    vec3 wool = vec3(1.0, 0.99, 0.965) * mix(0.90, 1.06, smoothstep(-size, size, q.y + 0.03)) * mix(1.0, knit(q * 1.5), 0.42);
    c = mix(c, wool, smoothstep(2.0 * pixel, -pixel, d));
  }

  // 丘：手前から奥へたどり、はじめに当たったものを塗る
  float shadow = 0.0;
  for (int n = 0; n < 5; n++) {
    float i = float(n), slide = 0.62 - 0.11 * i, x = p.x + pan * side * slide + i * 3.1, y = p.x + panOne * slide + i * 3.1;
    float top = crest(x, i, side * 1.7);
    if (join > 0.0) top = mix(top, crest(y, i, 0.0), join);
    float d = top - p.y;
    vec3 base = mix(front, back, i / 4.0), accent = mix(other, CREAM, 0.25);
    float kind = mod(i * 2.0 + 1.0, 5.0), mine = side > 0.0 ? mod(i * 2.0 + 2.0, 5.0) : kind;
    if (d > 0.0) {
      vec3 woven = cloth(vec2(x, p.y - 0.5 * top) * (1.0 + 0.16 * i), base, mine);
      if (join > 0.0) woven = mix(woven, cloth(vec2(y, p.y - 0.5 * top) * (1.0 + 0.16 * i), base, kind), join);
      woven *= 0.82 + 0.26 * smoothstep(0.34, 0.0, d);
      woven *= 1.0 + 0.16 * smoothstep(0.012, 0.002, d);
      // 縁から少し内側を、手縫いの糸が走る
      float sewn = smoothstep(0.0052, 0.0052 - 1.6 * pixel, abs(d - 0.030)) * mix(dash(x), dash(y), join);
      woven = mix(woven, i == 1.0 || i == 3.0 ? CREAM : accent, sewn);
      c = mix(c, woven, smoothstep(0.0, 2.0 * pixel, d));
      break;
    }
    shadow = max(shadow, 0.42 * exp(d * 17.0));
    if (i > 0.0 && i < 4.0) {
      float along = one ? y : x, step_ = 0.92 + 0.12 * i, id = floor(along / step_), k = hash(vec2(id, i * 7.0 + own));
      float at = (id + 0.32 + 0.36 * hash(vec2(id, i + 3.0))) * step_, tall = (0.30 - 0.040 * i) * (0.72 + 0.5 * k) * grown;
      if (k > 0.30 && grown > 0.02) {
        float foot = crest(x + at - along, i, side * 1.7);
        if (join > 0.0) foot = mix(foot, crest(y + at - along, i, 0.0), join);
        vec2 q = vec2(along - at, p.y - foot + 0.03) / tall;
        if (abs(q.x) < 0.5 && q.y < 1.3) {
          vec4 thing = prop(turn(0.05 * sin(clock * 0.8 + id)) * q, fract(k * 7.3), fract(k * 13.7), mix(front, other, 0.5), accent);
          if (thing.a > 0.5) { c = mix(thing.rgb, back, 0.08 * i); break; }
        }
      }
    }
  }
  c *= 1.0 - shadow;

  // 境目：左右の布の端が折りこまれ、赤い糸が縫い合わせる。1 つになると、縫い目だけが残る
  c *= 1.0 - 0.34 * exp(-abs(off) * 42.0) * apart - 0.30 * smoothstep(0.006, 0.0, abs(off)) * apart;
  c *= 1.0 - 0.22 * stitches(vec2(off - 0.005, p.y + 0.007), 0.036, 8.0, RED).a * apart;
  vec4 thread = stitches(vec2(off, p.y), 0.036, 8.0, RED);
  c = mix(c, thread.rgb, thread.a * smoothstep(0.0, 0.25, apart));

  if (join > 0.0) {
    // 片方ずつのハートが、両側から来て、真ん中で縫い合わされる
    float size = min(0.62, aspect * 0.62), gap = apart * (aspect + 0.6), half_ = p.x < 0.0 ? -1.0 : 1.0;
    vec2 q = vec2(p.x - half_ * gap, p.y - 0.02 + 0.010 * sin(clock * 0.9)) / size;
    float inside = q.x * half_ + 0.004, d = max(heart(q), -inside);
    float fallen = max(heart(q + vec2(-0.02, 0.05)), -inside);
    c *= 1.0 - 0.30 * smoothstep(0.09, -0.03, fallen);
    float w = pixel / size;
    vec3 felt = half_ < 0.0 ? cloth(q * 0.8, vec3(0.97, 0.70, 0.22), 0.0) : cloth(q * 0.9, vec3(0.86, 0.24, 0.20), 1.0);
    felt *= 0.80 + 0.28 * smoothstep(0.0, -0.20, d) + 0.10 * (q.y - 0.5);
    float arc = (q.y + abs(q.x) * 0.8) * 11.0;
    float hem = smoothstep(0.010, 0.010 - 1.6 * w, abs(d + 0.055)) * smoothstep(0.24, 0.18, abs(fract(arc) - 0.5)) * step(0.06, inside);
    felt = mix(felt, CREAM, hem);
    c = mix(c, felt, smoothstep(w, -w, d));
    float sewn = smoothstep(0.93, 1.0, join) * step(0.12, q.y) * step(q.y, 0.94);
    vec4 tie = stitches(vec2(p.x, p.y), 0.034, 9.0, CREAM);
    c = mix(c, tie.rgb, tie.a * sewn);
  }
  color = vec4(c, 1.0);
}`;

/** 章ごとの左右の色：空・手前の丘・奥の丘 */
interface Halves { skyA: number[]; frontA: number[]; backA: number[]; skyB: number[]; frontB: number[]; backB: number[]; cut: number; lean: number }
const CHAPTERS: Halves[] = [
  { skyA: [0.99, 0.85, 0.55], frontA: [0.52, 0.63, 0.27], backA: [0.94, 0.70, 0.32], skyB: [0.36, 0.63, 0.74], frontB: [0.82, 0.32, 0.25], backB: [0.25, 0.46, 0.62], cut: 0, lean: 0.10 },
  { skyA: [0.98, 0.80, 0.58], frontA: [0.68, 0.38, 0.21], backA: [0.92, 0.62, 0.34], skyB: [0.60, 0.80, 0.66], frontB: [0.22, 0.45, 0.38], backB: [0.46, 0.68, 0.50], cut: -0.02, lean: -0.13 },
  { skyA: [0.80, 0.72, 0.90], frontA: [0.45, 0.34, 0.62], backA: [0.66, 0.55, 0.80], skyB: [0.99, 0.78, 0.68], frontB: [0.82, 0.38, 0.36], backB: [0.95, 0.62, 0.52], cut: 0, lean: 0.08 },
  { skyA: [0.62, 0.84, 0.86], frontA: [0.14, 0.42, 0.49], backA: [0.40, 0.66, 0.70], skyB: [0.99, 0.87, 0.62], frontB: [0.86, 0.52, 0.18], backB: [0.95, 0.73, 0.38], cut: 0.02, lean: -0.10 },
  { skyA: [0.99, 0.79, 0.74], frontA: [0.82, 0.35, 0.38], backA: [0.94, 0.60, 0.56], skyB: [0.46, 0.68, 0.86], frontB: [0.18, 0.33, 0.56], backB: [0.35, 0.53, 0.74], cut: 0, lean: 0.14 },
  { skyA: [0.99, 0.80, 0.60], frontA: [0.86, 0.44, 0.36], backA: [0.97, 0.68, 0.46], skyB: [0.99, 0.80, 0.60], frontB: [0.86, 0.44, 0.36], backB: [0.97, 0.68, 0.46], cut: 0, lean: 0 },
];

/** 1 コマの間に、いちばん手前の布が流れた距離。コマの間隔のむらで模様がちらつかないよう、急に大きくなり、ゆっくり戻る */
const flow = { clock: 0, pan: 0, rush: 0 };

export const PAIR_PATCHWORK: SceneSpec = {
  scene: SCENE,
  finish: finishOf({ corner: 0.16, needs: 'uniform float veil;', more: 'c = mix(c, vec3(0.99, 0.95, 0.86), veil);' }),
  load: bare,
  uniforms(put, gl, { chapter, aside, clock }) {
    const trip = chapter > 4.45 ? 4 + ramp(chapter, 4.6, 5) : Math.max(0, chapter - 0.5);
    const i = Math.min(CHAPTERS.length - 2, Math.floor(trip));
    const t = ramp(trip - i, 0.08, 0.92);
    const from = CHAPTERS[i], to = CHAPTERS[i + 1];
    for (const key of ['skyA', 'frontA', 'backA', 'skyB', 'frontB', 'backB'] as const) gl.uniform3fv(put(key), from[key].map((v, k) => v + (to[key][k] - v) * t));
    for (const key of ['cut', 'lean'] as const) gl.uniform1f(put(key), from[key] + (to[key] - from[key]) * t);
    const sway = 0.05 * Math.sin(clock * 0.12);
    const pan = Math.max(0, chapter - 0.2) * 1.5 + sway;
    // 同じコマで 2 度呼ばれるので、時計が進んだときだけ測る（動きを減らす設定では時計が止まり、いつも 0 になる）
    if (clock !== flow.clock) {
      flow.rush = Math.max(flow.clock ? Math.abs(pan - flow.pan) * 0.62 : 0, flow.rush * 0.86);
      flow.clock = clock;
      flow.pan = pan;
    }
    gl.uniform1f(put('rush'), flow.rush);
    gl.uniform1f(put('pan'), pan);
    gl.uniform1f(put('panOne'), (chapter - 2.6) * 1.5 + sway);
    gl.uniform1f(put('join'), ramp(chapter, 4.5, 4.97));
    gl.uniform1f(put('veil'), 0.55 * aside);
  },
};
