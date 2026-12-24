import { NOISE } from './gl';

/** 割れた穴の奥。はじめは、奥のほうだけが赤く沈んでいる（渦になってからは black-hole-shader.ts） */
export const HOLE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 middle; uniform float aspect, time, glow;
${NOISE}
void main() {
  vec2 p = uv * vec2(aspect, 1.0) - middle;
  float mist = fbm(p * 4.0 + vec2(time * 0.13, -time * 0.21));
  color = vec4(vec3(0.34, 0.028, 0.024) * glow * (0.35 + 0.9 * mist) * exp(-dot(p, p) * 14.0), 1.0);
}`;

/** 穴の奥にいて、最後に飛び出してくるもの。絵は、赤 = 体、緑 = 目と歯（scripts/make-finale-rabbit.py） */
export const FACE_VERTEX = `#version 300 es
uniform vec2 middle; uniform vec2 size; uniform float aspect, tilt;
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  at = corner;
  vec2 q = (corner - vec2(0.497, 0.5)) * size;
  vec2 p = middle + mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt)) * q;
  gl_Position = vec4(p.x / aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
}`;
export const FACE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; out vec4 color;
uniform sampler2D rabbit; uniform float blur, near, time, gone, scream;
${NOISE}
vec2 read(vec2 p) {
  // 叫ぶように、口から下が伸びる
  float jaw = smoothstep(0.5, 0.68, p.y);
  p.y -= jaw * scream * 0.07; p.x = 0.497 + (p.x - 0.497) * (1.0 + jaw * scream * 0.1);
  vec2 inside = step(vec2(0.0), p) * step(p, vec2(1.0));
  return texture(rabbit, p).rg * inside.x * inside.y;
}
void main() {
  vec2 seen = vec2(0.0);
  for (int i = 0; i < 9; i++) seen += read(0.5 + (at - 0.5) * (1.0 - blur * (float(i) + hash(at * 900.0)) / 9.0));
  seen /= 9.0;
  float row = floor(at.y * 26.0);
  if (gone > 0.0 && hash(vec2(row, floor(gone * 7.0))) < gone * 1.25) discard;
  float grime = fbm(at * vec2(34.0, 21.0));
  // 近づくまでは、体は闇に紛れ、目と歯だけが見える
  vec3 skin = vec3(0.022, 0.012, 0.014) + vec3(0.2, 0.022, 0.02) * smoothstep(0.55, 0.9, grime) * near;
  vec3 bone = mix(vec3(0.34, 0.09, 0.07), vec3(0.9, 0.82, 0.7), 0.25 + 0.75 * near) * (0.66 + 0.5 * grime);
  float a = clamp(seen.r + seen.g, 0.0, 1.0);
  color = vec4(skin * seen.r + bone * seen.g, a);
}`;

/** 仕上げ。画面の裂け・色のずれ・黒い穴のゆがみと、最後に里版が見えてくる口 */
export const LAST_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D frame, hole, trail;
uniform vec2 middle, shake; uniform float suck, closing, aspect, time, glitch, core, punch, dim, rush, grain;
${NOISE}
// 吸い込み始めてからは、穴の本体・尾・かけらの 3 枚を重ねる。かけらは、光と同じように、穴のまわりで曲げる
vec2 squeeze(vec2 p) {
  vec2 heart = middle / vec2(aspect, 1.0);
  return heart + (p - heart) / max(1.0 - pow(closing, 1.9), 0.004);
}
vec4 look(vec2 p) {
  if (rush > 0.0) {
    // 真ん中から外へ流れる速さの分だけ、引きのばす。端へ行くほど速い
    vec2 pull = (middle / vec2(aspect, 1.0) - p) * rush;
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 9; i++) sum += texture(frame, clamp(p + pull * float(i) / 9.0, 0.0, 1.0));
    return sum / 9.0;
  }
  if (suck <= 0.0) return texture(frame, clamp(p, 0.0, 1.0));
  // 最後は、まわりの空間ごと、1 点へ縮んでいく
  p = squeeze(p);
  vec2 rim = smoothstep(vec2(-0.02), vec2(0.12), p) * smoothstep(vec2(1.02), vec2(0.88), p);
  float within = mix(1.0, rim.x * rim.y, smoothstep(0.0, 0.25, closing));
  vec2 q = (p - middle / vec2(aspect, 1.0)) * vec2(aspect, 1.0);
  float r = max(length(q), 1e-3);
  float edge = core * 1.3;
  vec2 bent = q * (1.0 - edge * edge / (r * r));
  // 穴に近いほど、空間ごと引きずられて回る
  float drag = 0.9 * core * core / (r * r + core * core) + closing * 4.5 * exp(-r * 2.2);
  bent = mat2(cos(drag), sin(drag), -sin(drag), cos(drag)) * bent;
  vec2 at = (middle + bent) / vec2(aspect, 1.0);
  vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
  vec4 piece = texture(frame, clamp(at, 0.0, 1.0)) * inside.x * inside.y * smoothstep(core * 1.02, core * 1.16, r);
  vec4 tail = texture(trail, clamp(p, 0.0, 1.0)) * smoothstep(core * 0.98, core * 1.08, r);
  vec3 c = texture(hole, clamp(p, 0.0, 1.0)).rgb;
  c = c * (1.0 - 0.72 * min(1.0, tail.a)) + tail.rgb * 0.95;
  return vec4(mix(c, piece.rgb, piece.a) * within, 1.0);
}
void main() {
  vec2 p = uv + shake;
  p = 0.5 + (p - 0.5) * (1.0 - punch);
  float beat = floor(time * 11.0);
  // 太さのちがう帯に裂けて、左右へずれる
  float band = floor(p.y * (5.0 + 9.0 * hash(vec2(beat, 3.0))) + hash(vec2(beat, 1.0)) * 5.0);
  float fine = floor(p.y * 46.0);
  float jump = step(1.0 - glitch * 0.6, hash(vec2(band, beat))) * (hash(vec2(beat, band + 7.0)) - 0.5) * 0.16;
  jump += step(1.0 - glitch * 0.3, hash(vec2(fine, beat + 5.0))) * (hash(vec2(beat + 9.0, fine)) - 0.5) * 0.09;
  p.x += jump * glitch;
  vec2 away = (p - middle / vec2(aspect, 1.0)) * vec2(aspect, 1.0);
  float r = length(away);
  vec2 dir = away / max(r, 1e-4);
  vec2 lens = vec2(0.0);
  float crest = 0.0;
  if (suck > 0.0) {
    // 生まれた瞬間の衝撃と、そのあと何度も広がる、空間のさざ波
    for (int i = 0; i < 4; i++) {
      float age = suck - (i == 0 ? 0.08 : 0.5 + 1.35 * float(i));
      if (age < 0.0 || age > 1.6) continue;
      float wave = (r - age * 1.05) / (0.035 + 0.05 * age);
      float power = (i == 0 ? 1.0 : 0.5) * (1.0 - age / 1.6);
      lens -= dir * wave * exp(-wave * wave) * 0.05 * power / vec2(aspect, 1.0);
      crest += exp(-wave * wave * 3.0) * power;
    }
  }
  vec2 split = (vec2(glitch * 0.013 + abs(jump) * 0.1, 0.0) + dir * (0.0008 + min(core, 0.3) * 0.02 + crest * 0.005)) / vec2(aspect, 1.0);
  vec4 mid = look(p + lens);
  color = vec4(look(p + lens + split).r, mid.g, look(p + lens - split).b, mid.a);
  if (glitch > 0.0) color.a = max(color.a, max(look(p + split).a, look(p - split).a) * step(0.001, mid.a));
  if (suck > 0.0) {
    // 明るい所のまわりへ、光がにじむ
    vec3 bloom = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.4, far = 0.008 + 0.0062 * float(i);
      bloom += max(vec3(0.0), texture(hole, clamp(squeeze(p + lens + far * vec2(cos(a) / aspect, sin(a))), 0.0, 1.0)).rgb - 0.42);
    }
    color.rgb += (1.0 - closing) * bloom / 12.0 * vec3(1.0, 0.62, 0.5) * 0.85 * smoothstep(core * 0.6, core * 1.1, r);
    color.rgb += color.rgb * crest * 0.35;
    // 割り込んでくる別の世界。弧の形に切れて、版のずれた網点になる
    float wedge = floor((atan(away.y, away.x) + 3.1416) * 2.6 + 4.0 * hash(vec2(beat, 2.0)));
    float ring = floor(r * 6.5 + hash(vec2(wedge, 3.0)) * 2.0);
    if (suck > 1.0 && hash(vec2(wedge + ring * 7.0, beat + 17.0)) < glitch * 0.34 * smoothstep(0.75, 0.35, r) * step(core * 1.25, r)) {
      float g = dot(color.rgb, vec3(0.4, 0.45, 0.15));
      vec2 cell = mat2(0.86, 0.5, -0.5, 0.86) * away / 0.0125;
      float spot = smoothstep(0.1, -0.1, length(fract(cell) - 0.5) - 0.72 * sqrt(clamp(g * 1.2, 0.0, 1.0)));
      float spot2 = smoothstep(0.1, -0.1, length(fract(cell + 0.28) - 0.5) - 0.6 * sqrt(clamp(g, 0.0, 1.0)));
      color.rgb = mix(vec3(0.03, 0.02, 0.09), hash(vec2(wedge, 5.0)) < 0.5 ? vec3(0.14, 0.7, 0.8) : vec3(0.9, 0.18, 0.44), spot) + vec3(0.85, 0.62, 0.3) * spot2 * 0.35;
    }
    color.rgb = color.rgb * (1.0 + 0.12 * color.rgb) / (1.0 + 0.28 * color.rgb * color.rgb);
    color.a = 1.0;
  }
  float corner = length((uv - 0.5) * vec2(1.0, 0.85));
  color.rgb *= 1.0 - dim * smoothstep(0.28, 0.78, corner);
  // 暗い所に色の段が出ないよう、ごく細かい粒を混ぜる。明るい爆発の間は、絵がざらついて見えるので、ほとんど混ぜない
  color.rgb += (hash(uv * 913.0 + fract(time)) - 0.5) * grain * color.a;
}`;
