import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 1 拍の長さ（秒）と、ページのドットの大きさ */
const float BEAT = 0.2, U = 2.0 / 232.0;
float tri(float x, float w) { return max(0.0, 1.0 - abs(x) / w); }
/** 心電の、とがった 1 拍 */
float spike(float d) { return tri(d, 1.7) - 0.24 * tri(d + 2.1, 1.5) - 0.5 * tri(d - 2.3, 1.7) + 0.16 * tri(d + 6.0, 2.0) + 0.14 * tri(d - 4.8, 2.0); }
float wave(float x, float from, float gap, float n) { float i = clamp(floor((x - from) / gap), 0.0, 6.0), mid = from + (i + 0.5) * gap, age = n - i; if (age < 0.0 || i > 5.5) return 0.0; return spike((x - mid) / 0.020) * (0.10 + 0.17 * exp(-age * 2.6)); }
float bar(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a, e = p - a; return length(e - d * clamp(dot(e, d) / dot(d, d), 0.0, 1.0)) - r; }
void main() { ${PLACE}
  float n = time / BEAT, b = floor(n), k = fract(n), last = time - 6.0 * BEAT; vec2 c = hub.xy;
  // 1 拍ごとに、宇宙が、粗いドットの絵になっていく
  float level = clamp(b, 0.0, 5.0), cell = U * min(1.0, 0.2 * level); vec2 q = level < 0.5 ? p : (floor(p / cell) + 0.5) * cell; float thump = b > 0.5 && b < 6.5 ? exp(-k * 7.0) : 0.0; vec2 z = c + (q - c) * (1.0 - 0.016 * thump);
  float dent = last > 0.0 ? exp(-last * 8.0) : 0.0; vec4 m = emblem(c + (z - c) * vec2(1.0 - 0.10 * dent, 1.0 + 0.24 * dent) + vec2(0.0, 0.05 * dent)); vec3 col = space(z);
  // 左の端から標志まで、心電線が伸びてくる。1 拍ごとに、とがりが 1 つずつ
  float from = -aspect, gap = (c.x - from) / 6.6, head = from + gap * n, lit = step(z.x, min(head, c.x)); if (time > 0.02) { float y = wave(z.x, from, gap, n), slope = (wave(z.x + 0.004, from, gap, n) - y) / 0.004, d = abs(z.y - c.y - y) / sqrt(1.0 + slope * slope); col = mix(col, vec3(0.03, 0.03, 0.10), 0.6 * lit * step(d, U * 2.4)); col = mix(col, vec3(0.49, 0.88, 0.40), lit * step(d, U * 1.15)); col += vec3(0.10, 0.42, 0.14) * lit * exp(-d * 34.0) * (0.4 + 0.6 * exp(-abs(z.x - head) * 5.0)); }
  col = over(col, m); if (level > 0.5) { float steps = mix(40.0, 11.0, level / 5.0); col = floor(sqrt(max(col, 0.0)) * steps + 0.5) / steps; col *= col; }
  // 右の端から、袖を着た長い耳が伸びて、七つめで、標志を上から押す
  float reach = ease(3.4 * BEAT, 5.0 * BEAT, time), slam = ease(5.72 * BEAT, 6.0 * BEAT, time) - ease(0.10, 0.34, last); if (reach > 0.0) {
    float r = hub.z * 0.17; vec2 tip = c + hub.z * vec2(mix(2.6, 0.10, reach) , mix(1.50, 0.93, slam) - 0.06 * reach), elbow = tip + hub.z * vec2(1.10, 0.52), out_ = vec2(aspect + 0.4, elbow.y + 0.12); vec3 ink = vec3(0.043, 0.035, 0.137);
    float ear = bar(q, tip + vec2(0.0, r), elbow, r), pink = bar(q, tip + vec2(r * 0.2, r * 1.0), elbow, r * 0.42), cuff = bar(q, elbow + hub.z * vec2(0.10, 0.02), elbow + hub.z * vec2(0.22, 0.03), r * 1.36), arm = bar(q, elbow + hub.z * vec2(0.34, 0.05), out_, r * 1.30), all_ = min(min(ear, cuff), arm);
    if (all_ < U * 1.4) { col = ink; if (arm < 0.0) col = arm > -U * 2.0 && q.y < elbow.y + 0.06 ? vec3(0.18, 0.19, 0.59) : vec3(0.37, 0.47, 0.90); if (ear < 0.0) col = pink < 0.0 ? vec3(1.0, 0.60, 0.75) : ear > -r * 0.35 && q.y < tip.y + r ? vec3(0.78, 0.84, 0.96) : vec3(0.97, 0.98, 1.0); if (cuff < 0.0) col = vec3(0.87, 0.91, 0.99); }
  }
  // 押された所から、大きな四角いかけらになって、夜の色に替わっていく
  float big = U * 13.0; vec2 id = floor(p / big), g = (id + 0.5) * big, in_ = abs(p - g) / big; float far = length((g - c) / vec2(aspect, 1.0)) / 1.5 + 0.10 * hash(id), front = ease(0.04, 0.52, last) * 1.25, turned = step(far, front), rim = turned * (1.0 - smoothstep(0.0, 0.16, front - far)); vec3 night = mix(vec3(0.050, 0.043, 0.165), vec3(0.090, 0.075, 0.270), step(0.5, hash(id + 7.0)) * 0.6);
  col = mix(col, night, turned); col = mix(col, vec3(0.49, 0.88, 0.40), rim * step(0.5 - 1.0 / 13.0, max(in_.x, in_.y)));
  // 着いたら、かけらが、同じ順に外れていく
  float off = arrive * 1.35, gone = step(far, off - 0.02), edge = (1.0 - gone) * smoothstep(0.14, 0.0, far - off) * step(0.0001, arrive); col = mix(col, vec3(0.49, 0.88, 0.40), edge * step(0.5 - 1.0 / 13.0, max(in_.x, in_.y))); float a = 1.0 - gone; color = vec4(col * a, a);
}`;

/**
 * 節奏医生へ：宇宙の左の端から、心電線が 7 拍で標志へ届く。1 拍ごとに、星も標志も、粗いドットの絵になっていく。
 * 七つめで、袖を着た長い耳が標志を押し、そこから、画面が四角いかけらになって、夜の色に替わる。着くと、同じ順に外れて、病院の前に出る
 */
export const DOCTOR: Passage = { fragment: FRAGMENT, inside: 1.78, soonest: 1.95, opens: 0.8 };
