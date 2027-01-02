import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 表紙の星球の、真ん中の高さと半径（画面の真ん中を 0、高さの半分を 1 とする） */
uniform vec2 seat;
const vec3 WHITE = vec3(0.965, 0.972, 1.0);

/** ページと同じ、青い空。d は、星球の縁までの遠さ */
vec3 sky_(vec2 p, float d) {
  vec2 half_ = vec2(aspect, 1.0);
  float far = length((p - vec2(0.0, -0.12))) / length(half_) * 1.7;
  vec3 c = mix(vec3(0.110, 0.225, 0.985), vec3(0.030, 0.070, 0.520), smoothstep(0.05, 1.0, far));
  c += vec3(0.05, 0.26, 0.50) * exp(-max(d, 0.0) * 5.0);
  vec2 g = p * 10.5, id = floor(g);
  float k = hash(id + 9.0), spot = length(fract(g) - 0.2 - 0.6 * vec2(hash(id + 3.0), hash(id + 5.0)));
  return c + vec3(0.7, 0.85, 1.0) * step(0.74, k) * smoothstep(0.034, 0.016, spot);
}
/** つやのある樹脂の、光の当たり方。n は面の向き */
vec3 gloss(vec3 tint, vec3 n) {
  float lit = clamp(dot(n, normalize(vec3(-0.35, 0.80, 0.55))) * 0.5 + 0.5, 0.0, 1.0), rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  vec3 c = tint * mix(vec3(0.40, 0.46, 0.86), vec3(1.04), lit) + vec3(0.30, 0.42, 1.0) * rim * 0.45;
  return c + vec3(1.0) * smoothstep(0.045, 0.02, length(n.xy - vec2(-0.34, 0.52)) - 0.07) * 0.75;
}
/** 器の口の楕円（真ん中の高さ・横と縦の半径）と、白い縁の下の端（真ん中の高さ・縦の半径）。表紙のカメラ（13° 見おろす）に写る形を、そのまま測ってある */
const vec3 MOUTH = vec3(-0.0145, 0.962, 0.2255);
const vec2 LOW = vec2(-0.103, 0.317);
/** 透明なふたの半径。器の縁の、内側に収まる */
const float LID = 0.968;
/** 器の口の、手前の縁の高さ */
float front(float x) { return MOUTH.x - MOUTH.z * sqrt(max(0.0, 1.0 - x * x / (MOUTH.y * MOUTH.y))); }
float strip(float at, float from, float to) { return smoothstep(from - 0.008, from + 0.008, at) * smoothstep(to + 0.008, to - 0.008, at); }

/** 星球の器。q は、器の中の場所（半径 1）、fine は 1 画素。ページの星球（lib/stage/astro/planet.ts）と、同じ形・同じ色・同じ帯にする */
vec4 bowl(vec2 q, float fine) {
  float arc = sqrt(max(0.0, 1.0 - q.x * q.x)), low = LOW.x - LOW.y * arc, high = abs(q.x) < MOUTH.y ? front(q.x) : MOUTH.x + 0.245 * arc;
  if (q.y > high + fine) return vec4(0.0);
  // 画面のこの点に見えている、球の上の点（ページのカメラと同じに、半径の 5 倍離れて見る）
  float k = 1.0417 * dot(q, q) + 25.0, t = (25.0 - sqrt(max(0.0, 625.0 - 24.0 * k))) / k;
  vec3 v = vec3(q * 1.0206 * t, 5.0 * (1.0 - t));
  float deep = asin(clamp(-(v.y * 0.974 + v.z * 0.225), 0.0, 1.0)), around = atan(v.x, v.z * 0.974 - v.y * 0.225), at = deep + 0.010 * sin(around * 3.0 + deep * 9.0) + 0.005 * sin(around * 7.0 - deep * 15.0);
  float band = max(max(strip(at, 0.27, 0.40), 0.55 * strip(at, 0.52, 0.58)), max(strip(at, 0.78, 1.02), 0.7 * strip(at, 1.22, 1.30)));
  vec3 c = mix(vec3(0.316, 0.698, 0.980), vec3(0.228, 0.580, 0.965), band);
  // 下と左右の端は、少し深い青へ沈む。縁のすぐ下は、縁の影
  c = mix(c, c * vec3(0.30, 0.80, 0.94), smoothstep(0.35, 1.0, dot(q, q) * 0.72 + 0.28 * deep)) * mix(vec3(0.05, 0.84, 0.93), vec3(1.0), smoothstep(0.0, 0.05, low - q.y));
  float shell = smoothstep(1.0, 1.0 - 2.0 * fine, length(q)) * step(q.y, low + 3.0 * fine);
  // 厚くて白い縁
  float up = clamp((q.y - low) / (high - low), 0.0, 1.0), rim = smoothstep(low - fine, low + fine, q.y) * smoothstep(high + fine, high - fine, q.y) * smoothstep(1.006, 1.006 - 2.0 * fine, abs(q.x));
  vec3 white = mix(vec3(0.820, 0.850, 0.955), vec3(0.965, 0.965, 0.988), smoothstep(0.0, 0.9, up)) * mix(vec3(0.74, 0.79, 0.90), vec3(1.0), smoothstep(0.0, 0.52, arc + 0.25 * up));
  return mix(vec4(c, 1.0) * shell, vec4(white, 1.0), rim);
}
/** 器の口の中。glow は、あふれる光の強さ */
vec4 mouth(vec2 q, float glow, float fine) {
  float far = length((q - vec2(0.0, MOUTH.x)) / MOUTH.yz), on = smoothstep(1.06, 1.06 - 8.0 * fine, far);
  return vec4(mix(mix(vec3(0.10, 0.17, 0.52), vec3(0.80, 0.95, 1.0), glow), vec3(0.95, 0.96, 0.99), smoothstep(0.97, 0.99, far)), on);
}
/** 透明なふた。口の縁から上の半球 */
vec4 lid(vec2 q, float glow, float fine) {
  // 下の端は、器の縁のうしろへ少しもぐらせる（ぴったり合わせると、境に空の色の細い線が出る）
  float r = length(q) / LID, low = front(q.x), from = low - 4.0 * fine;
  if (r > 1.0 || q.y < from) return vec4(0.0);
  float rim = pow(r, 7.0);
  vec4 c = vec4(mix(vec3(0.30, 0.62, 1.0), vec3(0.92, 0.97, 1.0), rim), 0.08 + 0.60 * rim);
  // まるい面に沿って曲がった、つやの光。長いのと、その先の点
  float a = atan(q.x, q.y), lane = abs(r - 0.845) - 0.028;
  float shine = max(lane, (abs(a + 0.80) - 0.27) * r), dot_ = length(vec2((a + 0.36) * r, r - 0.845)) - 0.030;
  c = mix(c, vec4(1.0), smoothstep(0.012, -0.012, min(length(max(vec2(lane, shine), 0.0)) + min(shine, 0.0), dot_)) * 0.80);
  c = mix(c, vec4(0.97, 0.98, 1.0, 1.0), smoothstep(0.034, 0.026, q.y - low));
  c = mix(c, vec4(1.0), glow * 0.45);
  return vec4(c.rgb, c.a * smoothstep(1.0, 1.0 - 2.0 * fine, r) * smoothstep(from, from + 2.0 * fine, q.y));
}
/** 飛び散る、つやつやの粒 */
vec4 confetti(vec2 p, float t) {
  vec4 sum = vec4(0.0);
  for (float i = 0.0; i < 34.0; i++) {
    vec3 k = hash3(i + 3.0);
    float a = (i + k.x) / 34.0 * TAU, fast = 1.5 + 2.3 * k.y;
    vec2 at = vec2(cos(a), sin(a)) * fast * (1.0 - exp(-t * 2.1)) * 0.92 + vec2(0.0, 0.5 * t - 1.25 * t * t);
    vec2 q = turn(k.z * 9.0 + t * (3.0 + 6.0 * k.x)) * (p - at);
    float big = (0.026 + 0.034 * k.z) * smoothstep(0.0, 0.07, t), box = length(max(abs(q) - big * vec2(1.0, 0.45 + 0.55 * k.y), 0.0)) - big * 0.35;
    float on = smoothstep(pixel, -pixel, box);
    if (on <= 0.0) continue;
    float pick = mod(i, 5.0);
    vec3 c = pick < 1.0 ? vec3(1.0, 0.42, 0.10) : pick < 2.0 ? vec3(1.0, 0.80, 0.12) : pick < 3.0 ? vec3(1.0, 0.24, 0.48) : pick < 4.0 ? vec3(0.12, 0.80, 0.46) : WHITE;
    c = c * (0.86 + 0.24 * smoothstep(-big, big, (p - at).y)) + 0.5 * smoothstep(big * 0.34, big * 0.1, length(p - at - vec2(-0.25, 0.3) * big));
    sum = mix(sum, vec4(c, 1.0), on);
  }
  return sum;
}

void main() {
  ${PLACE}
  // カプセルは、そのまま表紙の星球になるので、はじめから、ページの星球と同じ所・同じ大きさで閉じる
  float R = seat.y, shut = ease(0.0, 0.62, time), size = mix(aspect + 1.5 + length(hub.xy), R, shut * shut * (3.0 - 2.0 * shut));
  float land = max(0.0, time - 0.70), squash = step(0.70, time) * 0.085 * cos(land * 21.0) * exp(-land * 7.5), pop = ease(0.0, 0.10, arrive);
  // 2 回、がたんと揺れて、待っている間は、小さく震える。ふたが飛ぶころには、ページの星球とぴったり重なる
  float a1 = max(0.0, time - 1.08), a2 = max(0.0, time - 1.50);
  float sway = (0.115 * sin(min(a1, 0.36) / 0.36 * TAU) * exp(-a1 * 1.2) - 0.135 * sin(min(a2, 0.36) / 0.36 * TAU) * exp(-a2 * 1.2) * step(0.001, a2) + 0.010 * sin(time * 31.0) * ease(1.9, 2.2, time)) / R * (1.0 - pop);
  vec2 mid = vec2(hub.x * (1.0 - shut), mix(hub.y, seat.x, shut)), foot = vec2(0.0, seat.x - R);
  // 底を軸に、傾いて、つぶれる
  vec2 q = p - foot; q = turn(-sway) * q; q /= vec2(1.0 + squash * 0.6, 1.0 - squash) * (1.0 + 0.05 * pop * (1.0 - ease(0.10, 0.24, arrive))); q += foot;
  vec2 in01 = (q - mid) / size;
  float fine = pixel / size, r = length(in01);

  vec3 c = sky_(p, length(p - vec2(0.0, seat.x)) - R);
  if (time <= 0.0) c = over(space(p), emblem(p));
  else {
    float glow = pop + 0.5 * ease(1.86, 2.1, time) * (0.5 + 0.5 * sin(time * 31.0)), close = (1.0 - ease(0.34, 0.70, time)) * 2.2 / R;
    vec2 low = in01 + vec2(0.0, close), high = in01 - vec2(0.0, close);
    if (time > 0.2) { vec4 in_ = mouth(low, min(glow, 1.0), fine); c = mix(c, in_.rgb, in_.a); }
    // 玉の中の宇宙：縁へ行くほど、丸く引きこまれる。標志は、透明なふたの中に浮かぶ
    vec2 at = hub.xy + (in01 - vec2(0.0, 0.37 * shut)) * mix(size, hub.z * 2.45, shut) * mix(1.0, 0.72 + 0.42 * r * r, shut);
    vec3 inner = over(space(at), emblem(at)) * mix(1.0, 1.12, shut) + vec3(0.10, 0.30, 0.90) * pow(min(r, 1.0), 4.0) * shut;
    c = mix(c, inner, smoothstep(1.0 + fine, 1.0 - fine, r / mix(1.0, LID, shut)) * (1.0 - pop));
    // 玉の縁の光
    c += vec3(0.45, 0.72, 1.0) * smoothstep(0.05, 0.0, abs(r - 1.0)) * 0.7 * ease(0.0, 0.2, time) * (1.0 - ease(0.5, 0.7, time));
    // 透明なふたが上からかぶさり、器が下からすくう。最後は、ふたが、回りながら飛んでいく
    if (time > 0.2) {
      float fly = arrive * 1.25;
      if (arrive > 0.0) high = turn(fly * 3.2) * (high - vec2(fly * 1.0, 5.2 * fly - 3.6 * fly * fly) / R);
      vec4 top = lid(high, glow, fine), dish = bowl(low, fine);
      c = mix(c, top.rgb, top.a); c = mix(c, dish.rgb, dish.a);
    }
  }

  float solid = 1.0;
  vec4 bits = vec4(0.0);
  if (arrive > 0.0) {
    // 中から光があふれ、白い輪が、器の口から広がって、その内側にページが見える。輪は、はじめは口と同じ平たい楕円で、だんだん丸くなる
    vec2 from = vec2(0.0, seat.x + MOUTH.x * R), v = p - from;
    float open = ease(0.07, 0.82, arrive), flat_ = mix(MOUTH.z / MOUTH.y, 1.0, smoothstep(0.55, 0.86, open)), reach = open * open * (aspect + 1.6), wide = (0.085 * ease(0.0, 0.3, open) + 0.012) * R;
    // 輪の内側の縁と、外側の縁。どちらも楕円（in_ と out_ は、縁の上で 1）
    float in_ = length(v / (max(reach, 0.0001) * vec2(1.0, flat_))), out_ = length(v / (reach * vec2(1.0, flat_) + wide * vec2(1.0, 0.45 + 0.55 * flat_)));
    c += vec3(0.75, 0.90, 1.0) * exp(-abs(in_ - 1.0) * reach * 6.0) * pop * 0.85;
    // 輪は、つやのある白い樹脂の管
    float tube = clamp((in_ - 1.0) / max(in_ - out_, 0.0001), 0.0, 1.0), edge = pixel / (reach * flat_ + wide);
    vec3 ring = gloss(WHITE, normalize(vec3(v / max(length(v), 0.001) * (tube * 2.0 - 1.0), 0.75)));
    c = mix(c, ring, step(0.001, open) * smoothstep(1.0 + edge, 1.0 - edge, out_));
    solid = open <= 0.0 ? 1.0 : smoothstep(1.0 - edge, 1.0 + edge, in_);
    solid *= 1.0 - ease(0.94, 1.0, arrive);
    bits = confetti(v, max(0.0, arrive - 0.07) * 1.25);
    bits.a *= 1.0 - ease(0.80, 1.0, arrive);
  }
  color = mix(vec4(min(c, 1.0), 1.0) * solid, vec4(min(bits.rgb, 1.0), 1.0), bits.a);
}`;

/** 表紙の星球の席。styles/world-astro-sections.css と world-astro-phone.css の .as-cover（--mid と --r）と、同じ決まりにする */
function seat(wide: number, high: number) {
  const [mid, r] = wide < 1024 ? [0.65, Math.min(wide * 0.55, high * 0.35)] : [wide / high >= 1.5 ? 0.64 : wide <= high ? 0.54 : 0.6, Math.min(high, wide * 0.66) * 0.61];
  return [1 - 2 * mid, r / (high / 2)];
}

/**
 * ASTRO BOT：宇宙が、標志ごと 1 つの玉に閉じて、下から来た空色の器と、上から来た透明なふたに、ぱちんと収まる。
 * このカプセルが、そのまま、ページの表紙の星球になる：2 回がたんと揺れて、ふたが飛ぶと、色とりどりの粒と一緒に、器の口から白い輪が広がり、その内側に、ページの同じ星球がある。
 */
export const ASTRO: Passage = {
  fragment: FRAGMENT, inside: 1.0, soonest: 2.05, opens: 1.15,
  uniforms: (put, gl) => { const [mid, r] = seat(innerWidth, innerHeight); gl.uniform2f(put('seat'), mid, r); },
};
