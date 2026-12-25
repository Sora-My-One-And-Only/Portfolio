/**
 * 大爆発の芯で、次々とめくれる標志。どの標志も、うさぎと名前が同じ所にあるので、重ねてめくると、1 つの標志が姿を変え続けて見える。
 * 絵は、本のページのように、左の端を軸に起き上がってめくれ、その下から、次の標志が現れる。
 * 速くめくれている間は、どの標志も、場所ごとの明るさを同じくらいにそろえる（even）。形と色だけが変わり、明るさは点滅しない（光に敏感な人のため）。
 */
export const PAGES = 2;

export const REEL_VERTEX = `#version 300 es
uniform vec2 center; uniform float half_, aspect, spread;
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  at = corner * spread;
  vec2 p = center + at * half_;
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;

export const REEL_FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 at; out vec4 color;
uniform sampler2DArray marks; uniform sampler2D own;
uniform float layer[${PAGES}], even[${PAGES}], turn[${PAGES}];
uniform float count, blur, hot, seen, shade, corona;
const float TURN = 1.9, NEAR = 0.42, LEVEL = 0.18;
vec4 mark(vec2 uv, int page) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  // 最後の 1 枚（SORA STUDIO）は、下で待っている里版の標志そのものを写す。ほかと同じ絵の束に入れると、入れ替わる瞬間に、わずかにぼやける
  vec4 c = layer[page] >= count ? texture(own, uv) : texture(marks, vec3(uv, layer[page]));
  if (even[page] > 0.0) {
    // うんと小さく縮めた絵が、そのあたりの明るさになる
    float around = dot(textureLod(marks, vec3(uv, min(layer[page], count - 1.0)), 5.6).rgb, vec3(0.3, 0.59, 0.11));
    c.rgb = min(c.rgb * mix(1.0, clamp(LEVEL / (around + 0.015), 0.5, 1.8), even[page]), vec3(c.a));
  }
  return c * inside.x * inside.y;
}
// 左の端を軸に、angle だけ起き上がったページの、この画素に見える所。cover は、下のページを隠す強さ
vec4 leaf(int page, float angle, out float cover) {
  float s = sin(angle), c = cos(angle);
  float across = at.x + 1.0;
  // 奥行きのある見え方から、ページの上の位置を逆にたどる
  float along = across / max(0.02, c + across * s * NEAR);
  float grow = 1.0 / max(0.2, 1.0 - along * s * NEAR);
  vec2 uv = vec2(along, at.y / grow + 1.0) * 0.5;
  cover = c > 0.0 ? smoothstep(2.06, 1.98, along) : 0.0;
  return c > 0.02 ? mark(uv, page) * cover * smoothstep(0.02, 0.4, c) : vec4(0.0);
}
void main() {
  float r = length(at - vec2(0.0, -0.12));
  // 標志のうしろだけ、宇宙を静かに沈める。芯の光は、標志のまわりの淡い輪として残る
  color = vec4(vec3(0.0), shade * exp(-pow(r / 1.2, 2.6)));
  color.rgb += mix(vec3(1.0, 0.56, 0.26), vec3(0.34, 0.56, 1.0), corona) * 0.2 * shade * exp(-pow((r - 1.12) * 3.0, 2.0)) * (1.0 - corona * 0.6);
  vec4 pile = vec4(0.0);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int page = 0; page < ${PAGES}; page++) {
    if (layer[page] < 0.0) continue;
    if (turn[page] <= 0.0) { pile = mark(at * 0.5 + 0.5, page); continue; }
    // めくれる速さの分だけ、動いた跡をぼかす
    vec4 sum = vec4(0.0); float hides = 0.0;
    for (int i = 0; i < 9; i++) {
      // 画素ごとに少しずらす。そろえると、跡が何本もの線に見える
      float cover, angle = clamp(turn[page] + ((float(i) + grain) / 9.0 - 0.5) * blur, 0.0, 1.0);
      sum += leaf(page, angle * TURN, cover);
      hides += cover;
    }
    sum /= 9.0;
    pile = pile * (1.0 - hides / 9.0) + sum;
  }
  // 芯から出てきたばかりは、まだ熱い光のかたまり
  pile.rgb = mix(pile.rgb, vec3(1.0, 0.74, 0.44) * pile.a, hot);
  color = color * (1.0 - pile.a * seen) + pile * seen;
}`;
