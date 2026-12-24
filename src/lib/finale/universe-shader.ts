/** 大爆発で飛び散る、世界の窓と星くず（置き場所と形は universe.ts） */

/** 爆発で広がった割合と、前へ進んだ距離。止まって見える間を作らない。最後は一気に抜けていく */
const FLIGHT = `
uniform vec2 middle; uniform float aspect, age, opened, deep;
float grownAt(float t) { return 1.0 - exp(-2.1 * max(t, 0.0)); }
float pushAt(float t, float out1) { return (0.55 + 0.25 * t) * max(t - 0.15, 0.0) + 7.6 * out1 * out1; }
// 奥行きのある場所を、画面の位置（高さを 1 とする。下が正）に直す
vec2 seenAt(vec3 p) { return middle + p.xy / max(p.z, 0.02); }
vec4 onScreen(vec2 s) { return vec4(vec2(s.x / aspect, s.y) * 2.0 - 1.0, 0.0, 1.0); }
`;

export const WINDOW_VERTEX = `#version 300 es
in vec3 spot, edges, facing, place; in vec4 habit; in vec2 bit; // habit = 大きさ・くせ・世界・生まれる時刻
out vec3 rims, eye, normal; out vec2 inside; out float far, warm; flat out vec3 kind;
${FLIGHT}
mat3 turn(vec3 a, float r) {
  float c = cos(r), s = sin(r), k = 1.0 - c;
  return mat3(c + a.x * a.x * k, a.y * a.x * k + a.z * s, a.z * a.x * k - a.y * s, a.x * a.y * k - a.z * s, c + a.y * a.y * k, a.z * a.y * k + a.x * s, a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, c + a.z * a.z * k);
}
void main() {
  float h = habit.y, size = habit.x;
  vec3 r3 = fract(h * vec3(17.31, 43.77, 91.13));
  // 小さいかけらほど、よく回る。大きい窓は、中が見えるよう、ゆっくり揺れるだけにする
  float light = smoothstep(0.75, 0.12, size / (deep + place.z) / 0.3);
  bool flung = habit.w > 0.0; // 次の宇宙へ突き破ったときに、手前へはじけ飛ぶ分
  float born = age - (flung ? habit.w + 0.05 * r3.x : 0.05 + 0.14 * r3.x);
  float whirl = (r3.y - 0.5) * (2.6 * exp(-1.3 * max(born, 0.0)) + mix(0.5, 3.6, light) * age + 5.0 * opened) + (r3.z - 0.5) * 1.1;
  mat3 roll = turn(normalize(vec3(r3.xy * 2.0 - 1.0, 0.35 * (r3.z - 0.5))), whirl);
  // 最後に、窓そのものが、割れ目から放射状に砕ける
  float burst = smoothstep(0.02 + 0.2 * r3.x, 0.75, opened);
  vec3 local = spot;
  vec3 own = fract(bit.xyx * vec3(37.1, 71.7, 113.3) + h);
  local = vec3(bit, 0.0) + turn(normalize(own - 0.5 + 1e-3), burst * 3.4 * (own.z - 0.3)) * (local - vec3(bit, 0.0));
  local += vec3(bit * 1.9, (own.x - 0.5) * 1.6) * burst;
  vec3 at = place * grownAt(born) + roll * local * size * min(1.0, 0.12 + 1.5 * max(born, 0.0));
  at.z += deep - (flung ? (1.6 + 2.6 * r3.y) * max(born, 0.0) : pushAt(age, opened));
  far = at.z;
  normal = roll * facing;
  // かけらの中から見た、目の向き。窓の奥の景色をずらすのに使う
  eye = transpose(roll) * at;
  inside = spot.xy;
  rims = edges;
  warm = max(born, 0.0);
  kind = vec3(habit.z, h, flung ? 1.0 : 0.0);
  gl_Position = born <= 0.0 || at.z < 0.06 ? vec4(3.0, 3.0, 0.0, 1.0) : onScreen(seenAt(at));
}`;

export const WINDOW_FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec3 rims, eye, normal; in vec2 inside; in float far, warm; flat in vec3 kind;
out vec4 color;
uniform sampler2D page; uniform sampler2DArray worlds;
uniform float aspect, opened, age, time;
vec3 look(vec2 at) {
  if (kind.x > 7.5) return texture(page, 0.5 + at * vec2(0.62 / aspect, 0.62)).rgb;
  return texture(worlds, vec3(0.5 + at * vec2(0.4, 0.6), kind.x)).rgb;
}
void main() {
  vec3 n = normalize(normal), to = normalize(eye);
  vec3 tint = kind.y < 0.36 ? vec3(0.2, 0.9, 1.0) : kind.y < 0.7 ? vec3(1.0, 0.22, 0.55) : vec3(1.0, 0.78, 0.4);
  float px = max(fwidth(rims.x), 1e-5);
  bool wall = rims.x < -0.5;
  vec3 c;
  float body = 1.0;
  if (wall) {
    // ガラスの厚み。中は暗く澄んでいて、縁と、爆発の側を向いた所だけが光る
    float lit = 0.5 + 0.5 * n.x * sign(eye.x + 1e-3);
    float rim = smoothstep(0.3, 0.0, min(rims.y, 1.0 - rims.y));
    c = mix(vec3(0.03, 0.05, 0.1), tint, 0.18 + 0.3 * lit * lit) + (0.25 + 0.75 * lit) * rim * mix(vec3(1.0), tint, 0.5);
    c += 0.3 * smoothstep(0.35, 0.0, abs(fract(rims.z * 1.7 + kind.y * 5.0) - 0.5)) * lit;
  } else {
    float bevel = smoothstep(0.075, 0.0, rims.x);
    float deepIn = 0.42;
    vec2 slide = to.xy / max(abs(to.z), 0.35) * deepIn;
    vec2 at = inside * 0.62 + slide + (fract(kind.y * vec2(23.7, 57.3)) - 0.5) * 0.7;
    vec2 bend = normalize(inside + 1e-4) * (bevel * bevel * 0.24);
    // 縁に近いほど、色がずれる
    vec2 slip = normalize(inside + 1e-4) * (0.004 + 0.03 * bevel);
    c = vec3(look(at - bend + slip).r, look(at - bend).g, look(at - bend - slip).b);
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.45) * 1.08;
    // ガラスの表面をすべる光
    float sheen = dot(n, normalize(vec3(0.45, -0.7, -0.75)));
    c += (0.55 * pow(max(sheen, 0.0), 26.0) + 0.10 * pow(1.0 - abs(to.z), 2.0)) * vec3(1.0, 0.95, 0.9);
    c += tint * bevel * 0.32;
    if (kind.y < 0.5) {
      // コミックの窓：墨の線と、ずれて刷られた色の版
      c = mix(c, tint, smoothstep(px * 7.0, px * 5.0, rims.x) * 0.9);
      c = mix(c, vec3(0.03, 0.02, 0.06), smoothstep(px * 4.2, px * 3.0, rims.x));
    } else c = mix(c, mix(vec3(1.0), tint, 0.35), smoothstep(px * 2.6, px * 1.0, rims.x) * 0.85);
    // 砕ける少し前に、ひびが走る
    float split = min(rims.y, rims.z);
    float cracked = smoothstep(2.25, 2.6, age);
    float thin = max(fwidth(split), 1e-5);
    c = mix(c, vec3(1.0), smoothstep(thin * 1.8, thin * 0.6, split) * cracked * 0.8 * smoothstep(0.0, 0.1, rims.x + 0.05));
    body = smoothstep(0.0, px * 1.2, rims.x);
  }
  // 生まれたばかりは、まだ熱い。遠いものは、宇宙の色に沈む
  c = mix(c, vec3(1.0, 0.7, 0.4), 0.85 * exp(-warm * 3.4) * (1.0 - kind.z));
  c = mix(c, vec3(0.13, 0.05, 0.24), 0.62 * smoothstep(3.0, 7.5, far));
  // 目の前を通りすぎるものは、ぶつかる前に透ける
  float seen = body * smoothstep(0.12, 0.55, far) * (1.0 - smoothstep(0.72, 1.0, opened));
  color = vec4(clamp(c, 0.0, 1.0) * seen, seen);
}`;

export const DUST_VERTEX = `#version 300 es
in vec3 place; in vec2 corner; in float habit;
out vec2 at; out vec3 tone;
uniform float unit;
${FLIGHT}
vec3 spotAt(float t, float o) { vec3 p = place * grownAt(t * (0.75 + 0.6 * habit)); p.z += deep - pushAt(t, o); return p; }
void main() {
  // 1 つ前の位置まで引きのばして、速さを見せる
  float back = 0.03 + 0.05 * exp(-age);
  vec3 head = spotAt(age, opened), tail = spotAt(age - back, max(opened - back * 0.6, 0.0));
  vec2 a = seenAt(head), b = seenAt(tail);
  vec2 along = a - b;
  float reach = length(along);
  along = reach > 1e-5 ? along / reach : vec2(1.0, 0.0);
  float size = max(unit * 0.8, (0.0016 + 0.0045 * habit * habit * habit) / max(head.z, 0.3));
  vec2 s = mix(b - along * size, a + along * size, corner.x) + vec2(-along.y, along.x) * corner.y * size;
  at = corner;
  vec3 hue = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + habit * 7.0));
  tone = mix(vec3(1.0, 0.86, 0.68), hue, 0.45 * (1.0 - exp(-age))) * (0.35 + 0.65 * fract(habit * 31.0)) * min(1.0, 0.5 + size / (reach + size)) * (1.0 - smoothstep(0.35, 0.9, opened));
  gl_Position = age < 0.03 || tail.z < 0.12 || head.z < 0.12 ? vec4(3.0, 3.0, 0.0, 1.0) : onScreen(s);
}`;

export const DUST_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; in vec3 tone; out vec4 color;
void main() { color = vec4(tone * at.x * (1.0 - at.y * at.y), 0.0); }`;
