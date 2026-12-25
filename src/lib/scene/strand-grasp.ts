import { HAND_SHAPE } from './strand-prints';

/**
 * 黒い海で、つかまったとき。画面の下から、タールにまみれた手が何本も伸びてきて、海へ引きこもうとする。
 * drag は、伸びた割合（0〜1。strand-hands.ts）。仕上げのシェーダーの中で使う
 */
export const GRASP = `
${HAND_SHAPE}
/** 腕：手首の場所（横は画面の端を 1、縦は画面の高さを 1）・手の大きさ・傾き。文章のある左側は、低くしておく */
const vec4 ARMS[7] = vec4[7](
  vec4(0.46, 0.20, 0.215, -0.20), vec4(0.80, 0.25, 0.250, -0.46), vec4(0.16, 0.10, 0.170, 0.16), vec4(-0.93, 0.17, 0.215, 0.50),
  vec4(-0.22, 0.03, 0.160, 0.34), vec4(0.99, 0.08, 0.200, -0.85), vec4(-0.60, 0.00, 0.170, -0.12));
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float tar(vec2 p) {
  // 手のつけ根で、盛り上がっているタール
  float d = p.y - drag * (0.040 + 0.014 * sin(p.x * 6.0 + clock * 0.9) + 0.008 * sin(p.x * 15.0 - clock * 1.4));
  float size = clamp(aspect * 0.75, 0.55, 1.0);
  for (int i = 0; i < 7; i++) {
    vec4 one = ARMS[i];
    float late = clamp(drag * 1.7 - float(i) * 0.1, 0.0, 1.0), sway = sin(clock * 1.9 + float(i) * 2.1);
    late *= late * (3.0 - 2.0 * late);
    float s = one.z * size, lean = one.w + 0.09 * sway, c = cos(lean), n = sin(lean);
    vec2 wrist = vec2(one.x * aspect * 0.5 + 0.010 * sway, mix(-s * 1.15, one.y * size, late)), g = p - wrist;
    g = vec2(g.x * c - g.y * n, g.x * n + g.y * c) / s;
    g.y -= 0.40;
    // 右手と左手。指は、つかもうとして、少し曲がる
    if (i % 2 == 1) g.x = -g.x;
    float curl = max(g.y + 0.05, 0.0);
    g.x += (0.45 + 0.25 * sway) * curl * curl;
    float arm = finger(p, wrist, vec2(wrist.x - n * 0.3, -0.25), s * 0.115, s * 0.19);
    d = join(d, join(hand(g) * s, arm, s * 0.12), 0.05);
  }
  return d;
}
/** ぬれた黒。縁ほど外を向いた丸みに、空が細く映る */
vec3 grasp(vec3 back, vec2 p, float px) {
  float d = tar(p);
  if (d > px) return back;
  vec2 way = vec2(tar(p + vec2(0.002, 0.0)) - d, tar(p + vec2(0.0, 0.002)) - d) / 0.002;
  float turn = clamp(1.0 + d / 0.022, 0.0, 1.0);
  vec3 n = normalize(vec3(way * turn, 1.05 - turn));
  float shine = pow(max(dot(n, normalize(vec3(-0.38, 0.78, 0.50))), 0.0), 14.0), rim = pow(turn, 6.0) * max(0.0, 0.35 + 0.65 * way.y);
  return mix(back, vec3(0.010, 0.012, 0.015) + vec3(0.62, 0.70, 0.75) * (0.42 * shine + 0.16 * rim), smoothstep(px, -px, d));
}`;
