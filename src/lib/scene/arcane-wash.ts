import { ROUND } from './arcane-circle';
import { SEAL } from './arcane-ink';
import { RING } from './arcane-sheet';

/** 章の部品が紙に頼む、にじみの数の上限（arcane-notes.ts） */
export const SPOTS = 10;

/**
 * 水彩のシェーダー。色は「光をどれだけ吸うか」で足していき、最後に紙の色へ掛ける：重なった所が濁らず、ほんものの絵の具のように深くなる。
 * 縁には顔料がたまって濃く、中は水が引いて薄い。ざらつきは付けない
 */
export const WASH = `
const vec3 PAPER = vec3(0.969, 0.949, 0.910);
/** 絵の具が吸う光。表・裏の 2 色を混ぜて使う：火・水・雷・風、5 番目は表紙の青緑 */
const vec3 DYE[10] = vec3[10](
  vec3(0.17, 1.28, 1.62), vec3(0.06, 0.52, 1.45),
  vec3(1.62, 0.70, 0.36), vec3(1.02, 0.32, 0.28),
  vec3(0.88, 1.20, 0.42), vec3(0.42, 0.72, 0.20),
  vec3(1.36, 0.50, 0.86), vec3(0.62, 0.26, 0.98),
  vec3(1.90, 0.66, 0.54), vec3(0.74, 0.20, 0.22));
vec3 dye(int which, float mix_) { return mix(DYE[which * 2], DYE[which * 2 + 1], mix_); }

/** ひとしずくの絵の具。d は縁からの遠さ（中が正）、水気は grain のむら */
float pool(float d, float soft, float grain) {
  float body = smoothstep(0.0, soft, d), shore = exp(-max(d, 0.0) / (soft * 3.0));
  return body * (0.42 + 0.5 * grain + 0.62 * shore);
}

/** 輪にそって、広い筆でひと払いした色。along は払った向き（0〜1）、v は幅（−1〜1） */
float brush(float along, float v, float grown, float seed) {
  float hair = noise(vec2(v * 5.0 + seed, along * 3.0 + seed)) * 0.55 + noise(vec2(v * 17.0 + seed * 3.0, along * 7.0)) * 0.45;
  float edge = 1.0 - abs(v) - 0.20 * noise(vec2(along * 16.0 + seed, v > 0.0 ? 3.0 : 9.0)) - 0.10 * noise(vec2(along * 47.0, v > 0.0 ? 5.0 : 13.0));
  float dry = smoothstep(0.55, 1.02, along) * 0.86, head = smoothstep(0.0, 0.012, along - 0.018 - 0.03 * v * v);
  float body = head * smoothstep(0.0, 0.05, edge) * smoothstep(dry - 0.05, dry + 0.07, hair + 0.12 * edge);
  float reach = grown * 1.25 - 0.18 * hair;
  body *= 1.0 - smoothstep(reach - 0.012, reach, along);
  return body * (0.40 + 0.55 * hair + 0.42 * exp(-max(edge, 0.0) * 16.0) + 0.5 * exp(-along * 26.0));
}

/** はねたしずく。near は、飛んできそうな所ほど大きい */
float drops(vec2 q, float grid, float near) {
  vec2 cell = floor(q / grid), f = fract(q / grid);
  float h = hash(cell + 7.0), r = 0.03 + 0.15 * hash(cell + 31.0) * hash(cell + 3.0);
  vec2 c = 0.25 + 0.5 * vec2(hash(cell + 11.0), hash(cell + 19.0));
  float d = r - length(f - c) * (1.0 + 0.18 * noise(f * 6.0 + cell));
  return h < near ? smoothstep(0.0, 0.03, d) * (0.5 + 0.6 * exp(-max(d, 0.0) * 40.0)) : 0.0;
}

/** 紙に置いた色ぜんぶ。q は紙の上の場所、wet は組ごとに、どこまでにじんだか。core は、呪文の帯の、上の半分のほかの色の濃さ（縦に流れる画面の章では、帯のアーチだけを見せる）、low は、輪の真ん中より下か（0〜1） */
vec3 washes(vec2 q, float wet[5], float flood, float core, float low) {
  float r = length(q), a = atan(q.y, q.x), axis = floor(a / (PI * 0.5) + 0.5), local = a - axis * PI * 0.5;
  int near = int(mod(axis + 4.0, 4.0));
  vec3 all = vec3(0.0);

  // 呪文の帯
  float v = (r - ${RING.verse.toFixed(3)}) / 0.150;
  if (abs(v) < 1.3) {
    float along = (local + PI * 0.25) / (PI * 0.5), tone = brush(along, v, wet[near + 1], float(near) * 5.0 + 2.0);
    all += dye(near, 0.25 + 0.7 * noise(vec2(along * 5.0 + float(near) * 9.0, v * 1.5))) * tone * 0.40;
  }
  vec3 rim_ = all * (1.0 - low);
  if (core <= 0.0) return rim_;

  // 斜めの陣の、大きなにじみ。1 枚乾いてから、もう 1 枚重ねる
  vec2 side = vec2(q.x < 0.0 ? -1.0 : 1.0, q.y < 0.0 ? -1.0 : 1.0), c = side * ${(ROUND.at * Math.SQRT1_2).toFixed(4)}, d = q - c;
  int own = side.x > 0.0 ? (side.y < 0.0 ? 0 : 1) : (side.y > 0.0 ? 2 : 3);
  // 文章を読む所のほうへは、広がりを抑える
  vec2 lean = d * side;
  lean += min(lean, vec2(0.0)) * 0.24;
  float far = length(lean), grown = wet[own + 1], seed = float(own) * 13.0;
  if (far < 0.9) {
    float edge = fbm(d * 3.4 + seed) * 0.22 + fbm(d * 11.0 + seed) * 0.05, grain = fbm(d * 4.3 + seed + 40.0);
    float first = 0.52 * sqrt(grown) - far - edge + 0.06, second = 0.34 * smoothstep(0.35, 1.0, grown) - length(d - vec2(0.13, -0.10) * side) - fbm(d * 5.0 + seed + 9.0) * 0.16 + 0.05;
    all += dye(own, grain) * pool(first, 0.006, smoothstep(0.25, 0.8, grain)) * 0.32;
    all += dye(own, 0.9 - grain) * pool(second, 0.005, grain) * 0.34;
    // 文章を読む所には、はねさせない
    all += dye(own, 0.4) * drops(q + 0.3, 0.085, 0.34 * grown * smoothstep(0.75, 0.42, far) * step(0.53, min(abs(q.x), abs(q.y)))) * 0.42;
  }

  // 標志を囲む輪と、4 つの小さな印
  if (r < 0.75) {
    float w = (r - 0.5035) / 0.062, round_ = fract((a - PI) / TAU + 1.0);
    vec2 e = abs(q) - ${SEAL.at.toFixed(4)};
    float rim = ${(SEAL.r * 1.16).toFixed(4)} * smoothstep(0.3, 0.9, wet[0]) - length(e) - 0.03 * noise(q * 17.0) + 0.012;
    // 印の下では、輪の色を抜いておく（重なると濁る）
    all += dye(4, 0.55 + 0.4 * noise(q * 6.0)) * brush(round_, w, wet[0], 41.0) * 0.36 * smoothstep(0.004, -0.004, rim);
    all += dye(own, noise(q * 13.0)) * pool(rim, 0.004, noise(q * 21.0 + 5.0)) * 0.42;
  }

  // 放つとき：真ん中から、4 つの色が、いちどに紙へ流れ出す。隣どうしは、濡れたまま混ざる
  if (flood > 0.0 && r < 3.0) {
    float sway = fbm(q * 1.7) * 0.9 + fbm(q * 5.0 + 3.0) * 0.25, way = a + (sway - 0.55) * 0.55 / max(r, 0.5), k = floor(way / (PI * 0.5) + 0.5), t = way / (PI * 0.5) - k;
    int one = int(mod(k + 4.0, 4.0)), two = int(mod(k + (t < 0.0 ? 3.0 : 5.0), 4.0));
    float grain = fbm(q * 2.6 + 11.0), blend = smoothstep(0.30, 0.5, abs(t)) * 0.5;
    // あとから差した水が、色を押しのけて、縁に寄せた跡。くっきりした縁が 1 本ずつ残る
    vec2 bent = q * 1.15 + 1.5 * vec2(fbm(q * 1.3 + 4.0), fbm(q * 1.3 + 9.0));
    float swell = fbm(bent), again = fbm(bent * 1.7 + 30.0);
    float layers = 0.50 + 0.42 * pool((swell - 0.47) * 0.8, 0.007, grain) + 0.36 * pool((0.46 - again) * 0.6, 0.006, 1.0 - grain);
    vec3 tint = mix(dye(one, grain * 0.8), dye(two, grain * 0.8), blend);
    float edge = 2.54 - r - 0.20 * fbm(q * 2.2 + 5.0), front = flood * 3.0 - r - 0.5 * fbm(q * 3.0) + 0.25;
    float body = min(pool(edge, 0.012, grain), 1.5) * smoothstep(0.0, 0.05, front) + 0.5 * exp(-abs(front) * 18.0) * step(0.0, edge) * step(0.0, front);
    all = mix(all, tint * body * layers, smoothstep(0.40, 0.62, r) * smoothstep(0.0, 0.1, front));
    all += dye(one, 0.5) * drops(q, 0.17, 0.5 * flood * smoothstep(2.9, 2.5, r) * step(2.4, r)) * 0.8;
  }
  return mix(rim_, all, core);
}
`;
