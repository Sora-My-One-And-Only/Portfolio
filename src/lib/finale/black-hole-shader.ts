import { MOTE, NOISE } from './gl';

/**
 * 黒い穴の本体。画素ごとに光の道すじをたどり、重力で曲げる。
 * 傾いた円盤の、向こう側の光が上と下へ回り込んで見え、こちらへ回ってくる側は明るく、遠ざかる側は暗くなる。
 * 長さは、穴の半径を 1 とする。画面では、影の半径（core）が 2.6 にあたる。
 */
export const BLACK_HOLE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 middle; uniform float aspect, time, core, suck, lean, roll, spread, heat, glow;
${NOISE}
// 円盤の筋。内側ほど速く回るので、だんだん巻き取られていく
vec4 disc(vec3 at, vec3 up, vec3 side, vec3 way, float outer) {
  float r = length(at);
  float inner = 2.7;
  if (r < inner || r > outer) return vec4(0.0);
  vec2 flat2 = vec2(dot(at, side), dot(at, cross(up, side))) / r;
  float turn = -7.5 * (suck + 1.2) / pow(r, 1.5);
  vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * flat2;
  float broad = fbm(q * 1.6 + vec2(r * 0.42, 3.0));
  float fine = fbm(vec2(r * 2.3, 7.0) + q * 1.1);
  float hair = noise(vec2(r * 9.0, 11.0) + q * 1.7);
  float dense = smoothstep(0.22, 0.75, broad * 0.55 + fine * 0.42 + hair * 0.16);
  float edge = smoothstep(inner, inner + 0.5, r) * pow(1.0 - smoothstep(inner, outer, r), 1.35);
  float speed = 0.72 / sqrt(max(r - 1.0, 0.4));
  float toward = dot(normalize(cross(up, at)), -way) * speed;
  float beam = pow(1.0 / (1.0 - toward), 3.2);
  float hot = clamp(pow(inner / r, 1.15) * (0.75 + 0.35 * beam), 0.0, 1.6);
  vec3 tone = mix(vec3(0.42, 0.012, 0.012), vec3(1.0, 0.16, 0.045), smoothstep(0.12, 0.5, hot));
  tone = mix(tone, vec3(1.0, 0.66, 0.36), smoothstep(0.5, 1.0, hot));
  tone = mix(tone, vec3(1.0, 0.95, 0.86), smoothstep(0.95, 1.45, hot));
  float a = clamp(edge * (0.14 + 1.25 * dense), 0.0, 1.0);
  return vec4(tone * beam * (0.35 + 1.5 * dense) * edge * 1.15, a * 0.9);
}
void main() {
  vec2 p = uv * vec2(aspect, 1.0) - middle;
  float r2 = length(p);
  float mist = fbm(p * 4.0 + vec2(time * 0.13, -time * 0.21));
  vec3 before = vec3(0.34, 0.028, 0.024) * glow * (0.35 + 0.9 * mist) * exp(-r2 * r2 * 14.0);
  float wake = smoothstep(0.0, 0.5, suck);
  vec2 b = p / max(core, 1e-3) * 2.6;
  vec3 light = vec3(0.0); float left = 1.0;
  float outer = mix(3.4, 15.0, spread);
  // 円盤の面。はじめは正面を向き、だんだん寝ていく
  vec3 up = vec3(sin(roll) * sin(lean), cos(roll) * sin(lean), cos(lean));
  vec3 side = normalize(cross(up, vec3(0.13, 0.21, 0.97)));
  vec3 at = vec3(b, -18.0), way = vec3(0.0, 0.0, 1.0);
  float far = length(b);
  bool fell = false; float nearest = 99.0;
  if (far < 34.0) {
    vec3 spin = cross(at, way); float h2 = dot(spin, spin);
    float height = dot(at, up);
    float grain = hash(uv * 811.0 + fract(time));
    for (int i = 0; i < 96; i++) {
      float r = length(at);
      nearest = min(nearest, r);
      if (r < 1.02) { fell = true; break; }
      if ((at.z > 0.0 && r > 19.0) || left < 0.02) break;
      float move = clamp((r - 0.9) * 0.17, 0.05, 1.5) * (i == 0 ? 0.4 + 0.6 * grain : 1.0);
      way += -1.5 * h2 * at / pow(r, 5.0) * move;
      vec3 next = at + way * move;
      float now = dot(next, up);
      if (now * height < 0.0) {
        vec4 seen = disc(mix(at, next, height / (height - now)), up, side, normalize(way), outer);
        light += seen.rgb * left; left *= 1.0 - seen.a;
      }
      // 円盤のまわりの、うすい熱
      float low = length(next - up * now);
      light += left * vec3(0.9, 0.13, 0.05) * exp(-abs(now) * 2.6) * smoothstep(2.3, 3.4, low) * exp(-max(0.0, low - 3.0) * 0.42) * move * 0.05;
      height = now; at = next;
    }
  }
  if (!fell) {
    // 背後の塵も、穴のまわりで弧に引き伸ばされる
    vec3 out3 = normalize(way);
    vec2 sky = (far < 34.0 ? out3.xy * 3.2 : vec2(0.0)) + p * 1.5;
    float swirl = 0.5 * suck / (0.35 + r2);
    sky = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * sky;
    float dust = smoothstep(0.42, 0.9, fbm(sky * 2.6 + 9.0));
    float dim = exp(-r2 * 1.5);
    light += left * (vec3(0.26, 0.018, 0.024) * dust + vec3(0.02, 0.06, 0.09) * smoothstep(0.5, 0.95, fbm(sky * 3.7 + 21.0))) * (0.35 + dim);
    float star = pow(hash(floor(sky * 90.0)), 260.0);
    light += left * star * vec3(1.0, 0.8, 0.7) * 0.7;
    // 穴をひと回りしてきた光の、細い輪
    light += left * vec3(1.0, 0.78, 0.6) * exp(-pow((nearest - 1.56) * 9.0, 2.0)) * 1.5;
  }
  light *= heat;
  color = vec4(mix(before, light, wake), 1.0);
}`;

/** 吸い込まれるものの尾。前のコマを、少し外から、少し回して読み直すので、絵の具のように引き伸ばされながら落ちていく */
export const TRAIL_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D before, frame; uniform vec2 middle; uniform float aspect, passed, core, pull, bend;
vec4 look(sampler2D map, vec2 q) {
  vec2 at = (middle + q) / vec2(aspect, 1.0);
  vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
  return texture(map, at) * inside.x * inside.y;
}
void main() {
  vec2 q = uv * vec2(aspect, 1.0) - middle;
  float r = length(q);
  float near = 1.0 / (0.16 + r);
  float a = -passed * pull * 0.52 * near * near / (1.0 + 0.35 * near);
  vec2 was = mat2(cos(a), sin(a), -sin(a), cos(a)) * q * (1.0 + passed * pull * 0.34 * near);
  vec4 old = look(before, was) * exp(-passed * (1.15 + 1.6 * smoothstep(0.2, 1.0, r)));
  vec4 now = look(frame, q * (1.0 - bend * bend / max(r * r, 1e-4)));
  now.rgb *= now.a;
  color = now * 0.9 + old * (1.0 - now.a * 0.9);
  color *= smoothstep(core * 0.9, core * 1.08, r);
}`;

/** 塵と火の粉。尾の絵に足すので、すべて光の筋になって落ちていく */
export const DUST_VERTEX = `#version 300 es
uniform vec2 middle; uniform float wide, suck, dot2, lean, roll;
out vec4 tone; out vec2 spot;
${NOISE}${MOTE}
void main() {
  float id = float(mote());
  vec3 h = hash3(id * 0.0137 + 0.31), g = hash3(id * 0.0211 + 5.7);
  float lasts = 1.3 + 1.5 * h.x, born = 0.15 + 2.6 * h.y;
  float round = (suck - born) / lasts, t = fract(round);
  float again = floor(round);
  float a = 6.2832 * fract(h.z + again * 0.37) + 1.0 * t + 6.5 * t * t * t;
  float r = (0.25 + 0.85 * g.x) * (0.5 + 0.5 * wide) * (1.0 - pow(t, 1.8));
  vec2 p = r * vec2(cos(a), sin(a));
  // 穴に近づくにつれて、円盤の面にそろう
  float lay = smoothstep(0.15, 0.8, t) * 0.8;
  vec2 q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p;
  q.y *= mix(1.0, abs(cos(lean)) + 0.12, lay);
  p = middle + mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * q;
  tone = vec4(mix(vec3(1.0, 0.36, 0.16), g.y < 0.12 ? vec3(0.25, 0.8, 0.9) : vec3(1.0, 0.86, 0.7), g.z), 1.0) * smoothstep(0.0, 0.15, t) * (0.25 + 0.75 * h.y) * step(0.0, round);
  gl_Position = vec4(p.x / wide * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
  spot = corner();
  gl_Position.xy += spot * vec2(1.0 / wide, 1.0) * dot2 * (0.7 + 2.2 * g.x * g.x);
}`;
export const DUST_FRAGMENT = `#version 300 es
precision highp float;
in vec4 tone; in vec2 spot; out vec4 color;
void main() { color = tone * smoothstep(1.0, 0.2, length(spot)) * vec4(1.0, 1.0, 1.0, 0.5); }`;
