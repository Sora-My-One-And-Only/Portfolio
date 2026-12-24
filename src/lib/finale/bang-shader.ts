import { NOISE } from './gl';

/**
 * 穴が 1 点までつぶれたあとの、大爆発。光の中から宇宙が広がり、そのあと、画面そのものを突き破って、絵柄のまるで違う宇宙を次々に通りぬける。
 * 最後に突き破った先が、里版になる（手前を飛ぶ窓と星くずは universe-shader.ts）。星雲も世界も、GPT が描いた絵。
 * 光は 1 回だけ、真っ白にはせず、消えるときはゆっくり。宇宙が替わるのも、1 秒に 2 回までにする（光に敏感な人のため）。
 */
export const BANG_FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; out vec4 color;
uniform sampler2D sky; uniform sampler2DArray worlds;
uniform vec2 middle; uniform float aspect, age, opened, unit;
uniform vec4 gates, route; // 突き破る時刻と、その先の世界
${NOISE}
// 絵は横長 3:2。画面より少し大きく張る
vec3 cosmos(vec2 p, float zoom) {
  vec2 at = p / zoom / max(1.0, aspect / 1.5);
  return texture(sky, 0.5 + at * vec2(0.6667, 1.0) * 0.96).rgb;
}
vec3 elsewhere(vec2 p, float kind, float since) {
  // 落ちていくように、近づき続ける
  float zoom = 1.02 + 0.32 * since + 0.12 * exp(-since * 5.0);
  vec2 at = p / zoom / max(1.0, aspect / 1.5) * vec2(0.6667, 1.0) * 0.97;
  float r = length(p);
  vec2 slip = p * (0.004 + 0.03 * exp(-since * 3.0)) * r;
  vec3 c = vec3(texture(worlds, vec3(0.5 + at + slip, kind)).r, texture(worlds, vec3(0.5 + at, kind)).g, texture(worlds, vec3(0.5 + at - slip, kind)).b);
  return c * (0.96 - 0.3 * r * r);
}
// 突き破られた所。真ん中から伸びるひびと、それをつなぐひびで、まっすぐな辺のとがったかけらに割れる。
// 戻り値は、残っているか（抜けた所は負）・いちばん近い割れ目まで（高さに対する割合）・かけらのくせ
const float RAYS = 15.0;
// ひびは等間隔にしない。束になる所と、大きく空く所を作る
float rayAt(float i, float salt) {
  float a = (i + 0.9 * (hash(vec2(mod(i, RAYS), salt)) - 0.5)) / RAYS * 6.2832;
  return a + 0.3 * sin(a * 2.0 + salt) + 0.09 * sin(a * 3.0 + salt * 2.7);
}
vec2 knot(float i, float j, float salt) {
  float h = hash(vec2(mod(i, RAYS) + 3.0, j * 7.0 + salt)), a = rayAt(i, salt);
  float far = j < 0.5 ? 0.0 : pow(1.62, j - 1.0) * (j < 1.5 ? 0.5 + 0.75 * h : 0.82 + 0.38 * h);
  return far * vec2(cos(a), sin(a));
}
float side(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return (d.x * (p.y - a.y) - d.y * (p.x - a.x)) / max(length(d), 1e-5); }
// 伸びるひびが、その輪まで届いているか。届いていなければ、描かれないほど遠いことにする
float trace(float i, float j, float salt) { return j < 1.5 || j < 2.0 + 6.0 * pow(hash(vec2(mod(i, RAYS) + 21.0, salt)), 1.7) ? 0.0 : 9.0; }
vec3 smash(vec2 at, float reach, float salt) {
  vec2 p = at / reach;
  float turn = rayAt(0.0, salt) + mod(atan(p.y, p.x) - rayAt(0.0, salt), 6.2832), i = 0.0;
  for (int n = 1; n < int(RAYS); n++) { if (turn < rayAt(float(n), salt)) break; i = float(n); }
  float j = 0.0;
  for (int n = 1; n < 9; n++) { if (side(p, knot(i, float(n), salt), knot(i + 1.0, float(n), salt)) > 0.0) break; j = float(n); }
  vec2 a = knot(i, j, salt), b = knot(i + 1.0, j, salt), c = knot(i + 1.0, j + 1.0, salt), d = knot(i, j + 1.0, salt);
  vec3 h = hash3(hash(vec2(mod(i, RAYS) + 11.0, j + salt * 3.0)) + 0.1);
  // ひびは、途中で消えたり、輪が切れたりする。穴の縁だけは、必ず割れている
  float edge = min(abs(side(p, vec2(0.0), d)) + trace(i, j, salt), abs(side(p, vec2(0.0), c)) + trace(i + 1.0, j, salt));
  float over = j < 1.5 ? 0.0 : hash(vec2(mod(i, RAYS) + 5.0, j + 1.0 + salt)) < 0.62 ? 9.0 : 0.0;
  float under = j < 2.5 ? 0.0 : hash(vec2(mod(i, RAYS) + 5.0, j + salt)) < 0.62 ? 9.0 : 0.0;
  edge = min(edge, abs(side(p, d, c)) + over);
  if (j > 0.5) edge = min(edge, abs(side(p, a, b)) + under);
  float part = 0.0;
  if (j > 0.5 && h.x < 0.5) {
    float cut = h.y < 0.5 ? side(p, a, c) : side(p, b, d);
    edge = min(edge, abs(cut)); part = step(0.0, cut);
  }
  float habit = fract(h.z + part * 0.37);
  // 穴の縁は、抜けたかけらと、まだ残っているかけらが入りまじる
  float left = j < 0.5 ? -1.0 : j < 1.5 && habit < 0.5 ? -0.5 : j < 2.5 && habit < 0.16 ? -0.5 : j - 0.9 + length(p) * 0.02;
  return vec3(left, edge * reach, habit);
}
// 突き破る穴の大きさ。はじめは小さく、一気に迫る
float wide(float since, float rate) { return 0.035 * (exp(rate * since) - 0.6); }
// 力のかたまり：黒い丸が群れて、あいだが燃える（コミックの、エネルギーの描き方）
float krackle(vec2 q) {
  vec2 base = floor(q), f = fract(q);
  float ink = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), id = base + g;
    float size = 0.72 * smoothstep(0.3, 0.75, noise(id * 0.43 + 3.0)) * (0.45 + 0.55 * hash(id + 9.0));
    ink = min(ink, length(g + 0.15 + 0.7 * vec2(hash(id), hash(id + 17.0)) - f) - size);
  }
  return ink;
}
void main() {
  vec2 p = uv * vec2(aspect, 1.0) - middle;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  if (age < 0.0) {
    // 息を止めたような暗さの中に、1 点だけが残っている
    float tight = 0.0035 + 0.0015 * smoothstep(-0.5, 0.0, age);
    color = vec4(vec3(1.0, 0.72, 0.5) * exp(-pow(r / tight, 2.0)) + vec3(0.5, 0.1, 0.06) * exp(-r * 46.0) * 0.5, 1.0);
    return;
  }
  float cool = 1.0 - exp(-1.5 * age);
  float rough = fbm(dir * 2.6 + 2.0) * 0.7 + 0.3 * noise(dir * 13.0);
  float front = 2.0 * (1.0 - exp(-2.2 * age)) * (0.8 + 0.4 * rough);
  float inside = smoothstep(front, front - 0.1, r);

  // 流れ出す星雲。はじめは速く、だんだん落ち着くが、止まらない
  float flow = 1.5 * (1.0 - exp(-1.3 * age)) + 0.13 * age + 1.1 * opened * opened;
  vec2 warp = (vec2(noise(p * 5.0 + flow), noise(p * 5.0 - flow + 9.0)) - 0.5) * 0.035;
  vec3 light = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float phase = fract(flow * 0.5 + float(i) * 0.5);
    float show = 1.0 - abs(phase * 2.0 - 1.0);
    light += cosmos(p + warp * (1.0 + phase), 1.0 + 1.5 * phase * phase + 0.5 * phase) * show;
  }
  light = pow(light, vec3(1.12)) * mix(1.7, 1.12, cool);
  // 生まれたては、金色に焼けている
  light = mix(light, vec3(dot(light, vec3(0.4, 0.45, 0.15))) * vec3(1.9, 1.05, 0.5), 0.75 * exp(-age * 2.0));
  // 真ん中から差す、光の筋
  float ray = pow(noise(dir * 9.0 + age * 0.15) * noise(dir * 23.0 - age * 0.1), 1.6);
  light += ray * exp(-r * 1.9) * mix(vec3(1.0, 0.75, 0.45), vec3(0.75, 0.6, 1.0), cool) * (0.5 + 1.1 * exp(-age));
  light *= inside;

  // 黒い丸の群れが、火の中を外へ走る
  float fierce = exp(-age * 1.15) * smoothstep(0.02, 0.2, age);
  if (fierce > 0.03) {
    float beat = atan(p.y, p.x) / 6.2832 * 40.0;
    float ink = krackle(vec2(beat + 0.8 * noise(p * 4.0), log(r + 0.03) * 6.37 - flow * 4.0));
    float hot = smoothstep(0.3, 0.0, ink) * inside * fierce;
    light += mix(vec3(1.0, 0.45, 0.16), vec3(1.0, 0.16, 0.5), rough) * hot * 0.9;
    light = mix(light, vec3(0.05, 0.015, 0.07), smoothstep(0.02, -0.03, ink) * 0.95 * min(1.0, fierce * 2.2) * smoothstep(0.05, 0.16, r) * inside);
  }

  // 衝撃の輪。通りすぎる所で、色がずれる
  vec3 ring = vec3(0.0);
  for (int i = 0; i < 3; i++) ring[i] = exp(-pow((r - front + 0.03 - (float(i) - 1.0) * 0.016) / (0.012 + 0.03 * cool), 2.0));
  light += ring * (1.0 - 0.75 * cool) * vec3(1.0, 0.8, 0.7) * (0.35 + 0.9 * rough);

  // 爆発の光。ふくらんで、ゆっくり冷める
  float burst = smoothstep(0.0, 0.16, age) * exp(-max(age - 0.12, 0.0) * 2.7);
  light = mix(light, vec3(0.99, 0.86, 0.68), burst * 0.86 * exp(-r * r * mix(0.9, 5.0, cool)));
  light += vec3(1.0, 0.62, 0.36) * exp(-r * (5.0 + 5.0 * cool)) * exp(-age * 0.8) * 0.6;

  float solid = 1.0;
  for (int i = 0; i < 4; i++) {
    float since = age - gates[i];
    if (since <= 0.0) break;
    bool last = i == 3;
    float reach = wide(since, last ? 4.3 : 6.6);
    vec3 there = last ? vec3(0.0) : elsewhere(p, route[i], since);
    float salt = route[i] * 5.0 + float(i) + 2.0;
    vec2 aim = (hash3(salt * 0.37).xy - 0.5) * vec2(0.3, 0.2) * (last ? 0.0 : 1.0);
    vec3 pane = reach < 3.4 ? smash(p - aim, reach, salt) : vec3(-9.0, 1.0, 0.0);
    // 抜けたかけらの向こうに、次の宇宙が見える
    float gone = step(pane.x, 0.0);
    float line = unit * (0.7 + 1.5 * noise(p * 11.0 + salt));
    float ink = smoothstep(line * 2.6, line * 0.8, pane.y);
    if (gone > 0.5) {
      // 穴の縁の、まだ残っているかけらに近い所は、光がにじむ
      light = there;
      solid = last ? 0.0 : 1.0;
    } else {
      // まだ抜けていないかけらは、傾いて、映るものがずれ、縁が光る。外へ行くほど、ひびだけになる
      float hurt = smoothstep(5.2, 0.4, pane.x) * step(0.25 * pane.x * 0.8, pane.z + 0.45);
      vec3 tint = pane.z < 0.36 ? vec3(0.15, 0.9, 1.0) : pane.z < 0.7 ? vec3(1.0, 0.15, 0.5) : vec3(1.0, 0.85, 0.35);
      light *= 1.0 + hurt * (pane.z - 0.45) * 0.9;
      // 印刷のずれ：墨の線の片側に、別の版の色がのぞく
      light = mix(light, tint, smoothstep(line * 7.0, line * 2.0, pane.y) * hurt * 0.85);
      light = mix(light, vec3(0.03, 0.02, 0.06), ink * smoothstep(0.0, 0.35, hurt));
      light += tint * 0.22 * smoothstep(1.2, 0.0, pane.x);
    }
  }
  color = vec4(clamp(light, 0.0, 1.0) * solid, solid);
}`;
