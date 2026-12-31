/** 仕上げ：看板の光のにじみ・色ずれ・雨。粒のようなざらつきは足さない。文章を読む章では暗く落とす */
export const CYBER_FINISH = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D view;
uniform float clock, aspect, dim, wet;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float rain(vec2 p, float size, float speed) {
  p.x += p.y * 0.12;
  p *= vec2(size, size * 0.06);
  float lane = floor(p.x);
  p.y += clock * speed * (0.8 + 0.5 * hash(vec2(lane, 3.0)));
  float seed = hash(vec2(lane, floor(p.y)));
  vec2 f = fract(p) - vec2(0.5, 0.0);
  return step(0.72, seed) * smoothstep(0.06, 0.0, abs(f.x + (seed - 0.86) * 2.4)) * smoothstep(0.0, 0.15, f.y) * smoothstep(0.7, 0.25, f.y);
}
vec3 seen(vec2 at) { return textureLod(view, at, 0.0).rgb; }
float light(vec2 at) { return dot(seen(at), vec3(0.299, 0.587, 0.114)); }

/**
 * 手すりや配管の縁を、階段のように見せないためのならし（FXAA の考え方）。明るさの段の向きを調べて、段に沿って前後の色を混ぜる。
 * 街はいつも動いているので、ならさないと、細い線の縁がちらつく。away は、色ずれの分
 */
vec3 smoothed(vec2 at, vec2 away) {
  vec2 px = 1.0 / vec2(textureSize(view, 0));
  float a = light(at + px * vec2(-1.0, -1.0)), b = light(at + px * vec2(1.0, -1.0)), c = light(at + px * vec2(-1.0, 1.0)), d = light(at + px);
  vec3 mid = seen(at);
  float m = dot(mid, vec3(0.299, 0.587, 0.114)), low = min(m, min(min(a, b), min(c, d))), high = max(m, max(max(a, b), max(c, d)));
  vec2 dir = vec2(c + d - a - b, a + c - b - d);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + c + d) * 0.03, 0.008)), -8.0, 8.0) * px;
  vec2 one = dir / 6.0, two = dir * 0.5;
  // 段のない所は、そのまま。文字や看板の細かい所を、ぼかさない
  if (high - low < max(0.035, high * 0.10)) return vec3(seen(at + away).r, mid.g, seen(at - away).b);
  vec3 inner = 0.5 * (seen(at - one) + seen(at + one)), outer = inner * 0.5 + 0.25 * (seen(at - two) + seen(at + two));
  float l = dot(outer, vec3(0.299, 0.587, 0.114));
  vec3 made = l < low || l > high ? inner : outer;
  return vec3(0.5 * (seen(at + away - one).r + seen(at + away + one).r), made.g, 0.5 * (seen(at - away - one).b + seen(at - away + one).b));
}
void main() {
  vec3 c = smoothed(uv, (uv - 0.5) * 0.0018);
  vec3 glow = textureLod(view, uv, 3.0).rgb * 0.30 + textureLod(view, uv, 5.0).rgb * 0.42 + textureLod(view, uv, 6.5).rgb * 0.35;
  c += glow * glow * 1.15;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 lit = 0.25 + glow * 1.6;
  c += lit * (rain(p, 40.0, 4.6) * 0.16 + rain(p + 5.1, 78.0, 6.2) * 0.10) * wet;
  c *= 1.0 - 0.5 * pow(length(uv - 0.5) * 1.25, 3.0);
  c *= 1.0 - dim;
  // 見えないほどのゆらぎ。暗い空のなめらかな濃淡が、縞に見えないようにする
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;
