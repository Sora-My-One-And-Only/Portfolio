/** 空の色と、太陽のにじみ。いちばん奥に敷く */
export const SKY = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform float aspect;
uniform vec3 zenith, horizon, sun;
uniform vec2 sunAt;
void main() {
  // 水平線は、画面の下から 3 分の 1 あたり
  float g = clamp((1.0 - uv.y) / 0.70, 0.0, 1.0);
  vec3 c = mix(zenith, horizon, pow(g, 0.95));
  float d = length((uv - 0.5) * vec2(aspect, 1.0) - sunAt);
  c += sun * (0.55 * exp(-d * 9.0) + 0.30 * exp(-d * 2.6));
  c = mix(c, vec3(1.0, 0.99, 0.94), smoothstep(0.052, 0.042, d) * min(1.0, sun.r * 3.0));
  color = vec4(min(c, 1.0), 1.0);
}`;

/** 絵を 1 枚置く。at は左上が (0, 0)。place は、画面の真ん中から測った場所と大きさ（画面の高さが 1） */
export const PLACED = `#version 300 es
uniform vec4 place;
uniform float aspect, tilt;
out vec2 at;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  at = vec2(c.x, 1.0 - c.y);
  vec2 p = (c - 0.5) * place.zw;
  float s = sin(tilt), k = cos(tilt);
  p = vec2(p.x * k - p.y * s, p.x * s + p.y * k) + place.xy;
  gl_Position = vec4(p.x / aspect * 2.0, p.y * 2.0, 0.0, 1.0);
}`;

/** 雲。素材は明るさと形だけを持ち、色は時刻から決める。reach が 0 より大きいときは、1 周つながった雲の列（2 段に分けて入れてある）を流す */
export const CLOUD = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D light, shape;
uniform vec4 rect;
uniform vec3 shade, mid, glow, haze;
uniform float far, see, clock, stir, lod, reach, slide;
void main() {
  // 雲は、形を保ったまま、ゆっくり湧いて崩れる
  vec2 q = at + stir * vec2(sin(at.y * 13.0 + clock * 0.23 + rect.x * 31.0) + sin(at.x * 37.0 - clock * 0.17), 0.7 * sin(at.x * 29.0 + clock * 0.19));
  vec2 st;
  if (reach > 0.0) {
    float s = fract(at.x * reach + slide + (q.x - at.x) * reach) * 2.0;
    float row = floor(s);
    st = vec2((8.0 + (s - row) * 4080.0) / 4096.0, (row * 430.0 + clamp(q.y, 0.002, 0.998) * 424.0) / 2048.0);
  } else {
    st = rect.xy + clamp(q, 0.0, 1.0) * rect.zw;
  }
  float l = textureLod(light, st, lod).r;
  float a = textureLod(shape, st, lod).r * see;
  // 列の下の端は、空の色へ溶かす（手前の列に隙間があると、まっすぐな切れ目に見える）
  if (reach > 0.0) a *= smoothstep(1.0, 0.80, at.y);
  vec3 c = l < 0.5 ? mix(shade, mid, l * 2.0) : mix(mid, glow, l * 2.0 - 1.0);
  c = mix(c, haze, far);
  color = vec4(c * a, a);
}`;

/** 船と島。絵の色に、時刻の光を掛け、遠いものほど空の色に沈める。下のほうは、雲の照り返しを受ける */
export const THING = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D sheet;
uniform vec4 rect;
uniform vec3 tint, haze;
uniform float far, clock, sway;
void main() {
  // 帆や旗は、上のほうほど風にゆれる
  float up = 1.0 - at.y;
  vec2 q = at + sway * up * up * vec2(sin(at.y * 9.0 + clock * 1.9), 0.4 * sin(at.x * 11.0 + clock * 1.6));
  vec4 c = texture(sheet, rect.xy + clamp(q, 0.0, 1.0) * rect.zw);
  c.rgb *= mix(vec3(1.0), tint, 0.85);
  c.rgb = mix(c.rgb, haze * c.a, min(1.0, far + 0.16 * at.y * at.y));
  color = c;
}`;

/** 画面の大きさに広げて、日の光をにじませる。文章のうしろには、薄い雲をかけて読みやすくする */
export const FINISH = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D view;
uniform float aspect;
uniform vec3 sun, veil;
uniform vec2 sunAt;
uniform vec4 calm;
uniform float calmed;
void main() {
  vec3 c = texture(view, uv).rgb;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float d = length(p - sunAt);
  c = 1.0 - (1.0 - c) * (1.0 - sun * 0.42 * exp(-d * 2.2));
  vec2 e = (p - calm.xy) / calm.zw;
  c = mix(c, veil, calmed * smoothstep(1.15, 0.25, length(e)));
  color = vec4(c, 1.0);
}`;
