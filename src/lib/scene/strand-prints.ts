/** 一度に見える手の跡の数と、付いてから消えきるまで（秒） */
export const PRINTS = 26;
export const PRINT_SECONDS = 3.6;

/** 手の形（縁までの距離）。長さは、およそ 1 */
export const HAND_SHAPE = `
float finger(vec2 g, vec2 a, vec2 b, float from, float to) {
  vec2 p = g - a, d = b - a;
  float h = clamp(dot(p, d) / dot(d, d), 0.0, 1.0);
  return length(p - d * h) - mix(from, to, h);
}
float melt(float a, float b) { float h = max(0.08 - abs(a - b), 0.0) / 0.08; return min(a, b) - h * h * 0.02; }
/** 右手の甲を上から見た形。指先が +y、親指が -x */
float hand(vec2 g) {
  vec2 q = abs(g - vec2(0.0, -0.22)) - vec2(0.09, 0.11);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.1;
  d = melt(d, finger(g, vec2(-0.14, -0.04), vec2(-0.21, 0.30), 0.052, 0.036));
  d = melt(d, finger(g, vec2(-0.05, -0.02), vec2(-0.06, 0.42), 0.054, 0.038));
  d = melt(d, finger(g, vec2(0.05, -0.02), vec2(0.09, 0.37), 0.052, 0.036));
  d = melt(d, finger(g, vec2(0.14, -0.08), vec2(0.23, 0.22), 0.045, 0.031));
  return melt(d, finger(g, vec2(-0.13, -0.27), vec2(-0.36, -0.05), 0.06, 0.042));
}`;

/**
 * 黒いタールに付く、手の跡（strand-hands.ts が、場所と向きを決める）。
 * prints は、場所 xy（m）・指先の向き・付いてからの割合（右手なら正、左手なら負。0 なら跡がない）。
 * 面のへこみとして返すので、縁が空を映して、濡れた光になる
 */
export const PRESSED = `
uniform vec4 prints[${PRINTS}];
/** 手の長さ（m） */
const float HAND = 1.9;
${HAND_SHAPE}
/** xy は面の傾き、z は跡の中の濃さ。soft は、画素 1 つ分の幅（手の長さを 1 とする） */
vec3 pressed(vec2 p, float soft) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${PRINTS}; i++) {
    vec4 one = prints[i];
    if (one.w == 0.0) continue;
    vec2 d = p - one.xy;
    float r = length(d);
    if (r > 4.0) continue;
    float share = abs(one.w), age = share * ${PRINT_SECONDS.toFixed(1)};
    // 手をついた所から広がる輪
    float wave = (r - 0.7 - age * 2.6) * 4.2;
    sum.xy -= d / max(r, 0.05) * wave * exp(-wave * wave - age * 2.4) * 0.5;
    if (r > 1.25) continue;
    float c = cos(one.z), s = sin(one.z);
    vec2 g = vec2(d.x * c - d.y * s, d.x * s + d.y * c) / HAND;
    float turn = sign(one.w);
    g.x *= turn;
    float deep = smoothstep(0.0, 0.03, share) * (1.0 - smoothstep(0.4, 1.0, share));
    float a = hand(g), e = 0.015 + soft * 0.5;
    vec2 lean = vec2(hand(g + vec2(e, 0.0)) - a, hand(g + vec2(0.0, e)) - a) / e;
    lean.x *= turn;
    float wide = 0.042 + soft, inner = (a + 0.022) / wide, outer = (a - 0.05) / wide;
    lean *= deep * (0.95 * exp(-inner * inner) - 0.4 * exp(-outer * outer));
    sum.xy += vec2(lean.x * c + lean.y * s, lean.y * c - lean.x * s);
    sum.z = max(sum.z, deep * smoothstep(0.02 + soft, -0.03 - soft, a));
  }
  return sum;
}`;
