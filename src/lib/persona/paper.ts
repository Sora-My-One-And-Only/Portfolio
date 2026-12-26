/**
 * 切り抜いた紙の形：角ばった星と、大きな網点。背景の井戸（lib/scene/persona-well）と、入るときの絵（lib/passage/persona）が、同じものを使う。
 * 使う側に、uniform の pixel（1 画素の大きさ）と、定数の TAU が要る
 */
export const PAPER_CUT = `
float rnd(float n) { return fract(sin(n * 127.1) * 43758.5453); }
/** 角ばった星の縁から、どれだけ外にいるか。n は角の数、deep はへこみ、wild は角ごとの不ぞろい */
float star(vec2 p, float r, float n, float deep, float wild, float spin, float seed) {
  float a = (atan(p.y, p.x) - spin) / TAU * n; a = mod(a, n);
  float i = floor(a), f = a - i, late = step(0.5, f);
  float tip = 1.0 + wild * (rnd(i + seed) - 0.5), pit = deep * (1.0 + wild * 0.7 * (rnd(i + seed + 31.0) - 0.5)), after = 1.0 + wild * (rnd(mod(i + 1.0, n) + seed) - 0.5);
  float a0 = mix(i, i + 0.5, late) / n * TAU + spin, a1 = mix(i + 0.5, i + 1.0, late) / n * TAU + spin;
  vec2 A = vec2(cos(a0), sin(a0)) * r * mix(tip, pit, late), B = vec2(cos(a1), sin(a1)) * r * mix(pit, after, late), e = B - A;
  return dot(p - A, normalize(vec2(e.y, -e.x)));
}
float dots(vec2 p, float many, float fat) { p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p * many; vec2 q = fract(p) - 0.5; float w = pixel * many * 0.9; return 1.0 - smoothstep(fat - w, fat + w, length(q)); }
`;
