import { NOISE } from './gl';

/** 大爆発で、宇宙の真ん中から噴き出し続ける、世界のかけらと星くず（置き場所と形は universe.ts） */

/** 真ん中から外へ飛ぶ道すじ。爆風で一気に押し出されたあとも、止まらずに手前へ抜けていく */
const FLIGHT = `
uniform vec2 middle; uniform float aspect, age, deep;
float flown(float t) { return 0.62 * t + 0.42 * (1.0 - exp(-3.2 * t)); }
// 銀河の腕のように、ゆるく同じ向きへ巻く
vec3 placeAt(vec3 speed, float t) {
  float a = 0.5 * (1.0 - exp(-0.9 * t)), c = cos(a), s = sin(a), far = flown(t);
  return vec3(mat2(c, s, -s, c) * speed.xy * far, deep - speed.z * far);
}
// 奥行きのある場所を、画面の位置（高さを 1 とする。下が正）に直す
vec2 seenAt(vec3 p) { return middle + p.xy / max(p.z, 0.02); }
vec4 onScreen(vec2 s, float z) { return vec4(vec2(s.x / aspect, s.y) * 2.0 - 1.0, clamp(z / (deep * 1.2), 0.0, 1.0) * 2.0 - 1.0, 1.0); }
`;

export const PIECE_VERTEX = `#version 300 es
in vec3 spot, facing, speed; in vec2 rim; in vec4 habit; // rim = 縁までの距離・厚みの面か、habit = 大きさ・くせ・世界・生まれる時刻
out vec3 eye, normal, core; out vec2 inside, edge; out float far, hot, away; flat out vec2 kind; flat out float melted;
uniform float melt;
${FLIGHT}
mat3 turn(vec3 a, float r) {
  float c = cos(r), s = sin(r), k = 1.0 - c;
  return mat3(c + a.x * a.x * k, a.y * a.x * k + a.z * s, a.z * a.x * k - a.y * s, a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.z * a.y * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k);
}
void main() {
  float born = age - habit.w, size = habit.x, h = habit.y;
  vec3 r3 = fract(h * vec3(17.31, 43.77, 91.13));
  // 爆風に飛ばされた勢いで、でたらめな向きに回る。はじめがいちばん速く、小さいかけらほど目まぐるしい
  float light = smoothstep(0.42, 0.05, size);
  float whirl = (r3.x < 0.5 ? -1.0 : 1.0) * (mix(2.5, 7.5, light) * (0.6 + 0.8 * r3.y) * born + mix(3.6, 6.0, light) * (1.0 - exp(-2.4 * max(born, 0.0)))) + r3.z * 6.28;
  float tall = r3.z * 2.0 - 1.0, round = r3.y * 6.28;
  mat3 roll = turn(vec3(sqrt(1.0 - tall * tall) * vec2(cos(round), sin(round)), tall), whirl);
  vec3 heart = placeAt(speed, max(born, 0.0));
  // 冷めると、縁からガスになってほどける。標志の出てくる真ん中に近いほど早く、あとは、かけらごとに違う
  float later = 0.35 * fract(h * 7.7) + 0.65 * smoothstep(0.1, 0.75, length(seenAt(heart) - middle));
  melted = clamp(melt * 1.9 - 0.9 * later, 0.0, 1.0);
  vec3 at = heart + roll * spot * size * (1.0 + 0.35 * melted) * min(1.0, 0.25 + 3.0 * max(born, 0.0));
  far = at.z;
  normal = roll * facing;
  away = dot(normal, at);
  // かけらの中から見た、目の向き。奥の景色をずらすのに使う
  eye = transpose(roll) * at;
  core = normalize(vec3(0.0, 0.0, deep) - at);
  inside = spot.xy;
  edge = rim;
  hot = exp(-max(born, 0.0) * 2.6);
  kind = habit.zy;
  gl_Position = born <= 0.0 || at.z < 0.08 ? vec4(3.0, 3.0, 0.0, 1.0) : onScreen(seenAt(at), at.z);
}`;

export const PIECE_FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 eye, normal, core; in vec2 inside, edge; in float far, hot, away; flat in vec2 kind; flat in float melted;
out vec4 color;
uniform sampler2D page; uniform sampler2DArray worlds;
uniform float aspect, age, count;
${NOISE}
vec3 look(vec2 at) {
  if (kind.x > count - 0.5) return texture(page, 0.5 + at * vec2(0.62 / aspect, 0.62)).rgb;
  return texture(worlds, vec3(0.5 + at * vec2(0.36, 0.64), kind.x), 3.0 * melted).rgb;
}
void main() {
  vec3 n = normalize(normal), to = normalize(eye);
  bool wall = edge.y > 0.5;
  // 真ん中の光に、どれだけ向いているか
  float lit = max(dot(n, core), 0.0);
  vec3 fire = vec3(1.0, 0.8, 0.55);
  vec3 c;
  if (wall) {
    // 割れた断面。澄んだガラスの厚みに、爆発の光が走る
    c = mix(vec3(0.05, 0.09, 0.14), look(inside * 0.5) * 0.7, 0.45);
    c += fire * (0.12 + 1.1 * lit * lit) + vec3(0.5, 0.75, 0.9) * 0.22;
  } else {
    float bevel = smoothstep(0.1, 0.0, edge.x);
    vec2 slide = to.xy / max(abs(to.z), 0.4) * 0.3;
    vec2 at = inside * 0.8 + slide + (fract(kind.y * vec2(23.7, 57.3)) - 0.5) * vec2(0.5, 0.3);
    // 面取りした縁では、景色が曲がり、ごく細く虹に分かれる
    vec2 out1 = normalize(inside + 1e-4);
    vec2 bend = out1 * bevel * bevel * 0.2, slip = out1 * (0.002 + 0.02 * bevel);
    c = vec3(look(at - bend + slip).r, look(at - bend).g, look(at - bend - slip).b);
    // 宇宙より明るく、鮮やかに。中の世界が、自分で光って見えるように
    c = max(mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))), c, 1.18), 0.0) * (1.08 + 0.35 * lit);
    // 白い空がつぶれないよう、明るい所だけをなだらかにおさえる
    c = min(c, 0.72) + 0.24 * (1.0 - exp(-max(c - 0.72, 0.0) * 2.6));
    // 回って光のほうを向いた面だけが、きらりと返す
    vec3 off = reflect(vec3(0.0, 0.0, 1.0), n);
    c += fire * (0.75 * pow(max(dot(off, core), 0.0), 18.0));
    c += vec3(0.75, 0.88, 1.0) * 0.16 * pow(1.0 - abs(n.z), 3.0);
    float px = max(fwidth(edge.x), 1e-5);
    c += mix(vec3(0.7, 0.85, 1.0), fire, 0.3 + 0.7 * lit) * smoothstep(max(px * 2.2, 0.022), 0.0, edge.x) * (0.35 + 0.4 * lit);
  }
  // 生まれたばかりは、まだ熱い。奥のものは、真ん中の光に溶ける
  c = mix(c, vec3(1.0, 0.72, 0.42), 0.75 * hot * hot);
  c = mix(c, vec3(0.95, 0.66, 0.42), 0.3 * smoothstep(3.0, 5.6, far));
  // 目の前を通りすぎるものは、ぶつかる前に透ける
  float seen = smoothstep(0.22, 0.7, far);
  if (melted > 0.0) {
    // 透けると裏側の面まで見えてしまうので、こちらを向いた面だけを残す
    if (away > 0.0) discard;
    float gas = fbm(inside * 2.6 + kind.y * 40.0 + age * 0.4);
    float body = 1.0 - smoothstep(0.0, 0.5, melted * 1.55 - edge.x * 1.7 - (gas - 0.5) * 0.9);
    // 里版の表紙に漂う、星雲のかけら（cover/multiverse/piece-shader.ts）と同じ色へ寄せる
    float tone = fract(kind.y * 5.3) * 2.0, light = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 tint = mix(mix(vec3(0.25, 0.95, 1.0), vec3(0.55, 0.55, 1.25), min(tone, 1.0)), vec3(1.02, 0.5, 1.02), max(tone - 1.0, 0.0));
    c = mix(c, (light * 1.2 + 0.04) * tint, 0.7 * melted) + tint * gas * 0.5 * body * (1.0 - body);
    seen *= body;
  }
  if (seen < 0.01) discard;
  color = vec4(clamp(c, 0.0, 1.0) * seen, seen);
}`;

export const DUST_VERTEX = `#version 300 es
in vec3 speed; in vec2 corner; in vec2 habit;
out vec2 at; out vec3 tone;
uniform float unit, stop, opened;
${FLIGHT}
void main() {
  // 1 粒ずつ、真ん中から何度でも噴き出す。噴き出しが止まったあとは、飛んでいる分だけが残る
  float life = 1.5 + 1.1 * habit.y, since = age - habit.x * life;
  float round = floor(since / life), t = since - round * life;
  bool hidden = since < 0.0 || age - t > stop;
  vec3 head = placeAt(speed, t), tail = placeAt(speed, max(0.0, t - 0.035));
  vec2 a = seenAt(head), b = seenAt(tail);
  vec2 along = a - b;
  float reach = length(along);
  along = reach > 1e-5 ? along / reach : vec2(1.0, 0.0);
  float size = max(unit * 0.7, (0.0014 + 0.005 * habit.y * habit.y * habit.y) / max(head.z, 0.4));
  vec2 s = mix(b - along * size, a + along * size, corner.x) + vec2(-along.y, along.x) * corner.y * size;
  at = corner;
  float cool = smoothstep(0.1, 1.3, t);
  tone = mix(vec3(1.0, 0.82, 0.55), mix(vec3(1.0, 0.5, 0.42), vec3(0.55, 0.8, 1.0), fract(habit.y * 13.0)), cool);
  tone *= (0.3 + 0.7 * fract(habit.y * 31.0)) * min(1.0, 0.45 + size / (reach + size)) * smoothstep(0.0, 0.12, t) * smoothstep(life, life * 0.75, t) * (1.0 - smoothstep(0.1, 0.7, opened));
  gl_Position = hidden || tail.z < 0.12 || head.z < 0.12 ? vec4(3.0, 3.0, 0.0, 1.0) : onScreen(s, head.z);
}`;

export const DUST_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; in vec3 tone; out vec4 color;
void main() { color = vec4(tone * at.x * (1.0 - at.y * at.y), 0.0); }`;
