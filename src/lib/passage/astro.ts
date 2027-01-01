import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
/** 狭い画面の版面なら 1（styles/world-astro-phone.css と同じ境目） */
uniform float slim;
const vec3 WHITE = vec3(0.965, 0.972, 1.0), ORANGE = vec3(1.0, 0.43, 0.10);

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
float square(float x) { return x * x; }
/**
 * ページの芝（lib/stage/astro/blade.ts）と同じ、1 枚ずつ立つ葉。手前の列から調べて、はじめに当たった葉の色を返す。
 * from は星球の真ん中から見た場所、big はその半径。ふたが飛んで、輪の内側にページが見えたとき、芝がつながって見えるように
 */
vec4 leafy(vec2 from, float big) {
  // 狭い画面では、星球の下のほうまで見える。葉を大きくし、列をつめて、列の間が輪の縞に見えないようにする
  float much = slim > 0.5 ? 1.55 : 1.0, down = big - length(from), tall = big * 0.040 * much, along = atan(from.x, from.y) * 19.0 / much, step_ = slim > 0.5 ? 0.032 : 0.046;
  if (down < -tall) return vec4(0.0);
  float row = floor(acos(clamp(1.0 - (down + tall * 1.1) / big, -1.0, 1.0)) / step_);
  for (float k = 0.0; k < 9.0; k++) {
    // この列の根もとから測った、葉の上での高さ（先が 1）
    float id = row - k, base = big * (1.0 - cos((id + 0.5) * step_)), high = (base - down) / tall;
    if (id < 0.0 || high < -0.22 * much) break;
    float u = along * (1.0 + 0.02 * id) + hash(vec2(id, 3.7)) * 9.0, cell = floor(u * 2.0);
    for (float i = -2.0; i < 3.0; i++) {
      // 1 株の葉は、左右へ 1 枚ずつ、弓なりに開く
      vec2 one = vec2(cell + i, id);
      float luck = hash(one + 1.3), mid = u - (cell + i + 0.5 + 0.7 * (hash(one + 7.9) - 0.5)) * 0.5;
      vec2 t = (high + 0.44 * much * (hash(one + 9.1) - 0.5)) / vec2(0.62 + 0.38 * luck, 0.62 + 0.38 * hash(one + 5.1)), bow = (0.10 + 0.66 * t) * t * vec2(0.35 + 0.65 * hash(one + 2.9), -0.35 - 0.65 * luck);
      vec2 side = (mid - bow) / (0.195 * (0.60 + 0.40 * sin(min(t * 2.4, 1.0) * 1.57)) * max(vec2(0.001), 1.0 - t * t)) + step(1.0, t) * 9.0;
      bool left = abs(side.y) < abs(side.x);
      float at = left ? side.y : side.x, up = left ? t.y : t.x;
      if (abs(at) > 1.0 || up < 0.0) continue;
      vec3 c = mix(vec3(0.07, 0.38, 0.08), vec3(0.20, 0.70, 0.12), smoothstep(0.0, 0.42, up));
      c = mix(c, vec3(0.52, 0.90, 0.24), smoothstep(0.30, 1.0, up) * 0.78 + 0.14 * smoothstep(0.6, 1.0, abs(at)));
      return vec4(c * (slim > 0.5 ? 0.82 : 1.0) * (1.0 + (left ? 0.13 : -0.13) * sign(at)) * mix(vec3(0.82, 0.90, 0.92), vec3(1.14, 1.05, 0.95), hash(one + 11.0)), 1.0);
    }
  }
  return vec4(vec3(0.07, 0.36, 0.09), step(0.0, down));
}
/** つやのある樹脂の、光の当たり方。n は面の向き */
vec3 gloss(vec3 tint, vec3 n) {
  float lit = clamp(dot(n, normalize(vec3(-0.35, 0.80, 0.55))) * 0.5 + 0.5, 0.0, 1.0), rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  vec3 c = tint * mix(vec3(0.40, 0.46, 0.86), vec3(1.04), lit) + vec3(0.30, 0.42, 1.0) * rim * 0.45;
  return c + vec3(1.0) * smoothstep(0.045, 0.02, length(n.xy - vec2(-0.34, 0.52)) - 0.07) * 0.75;
}
/** カプセルの半分。up が 1 なら透明なふた（中に宇宙が見える）、-1 なら、オレンジの器。q は、カプセルの中の場所（半径 1） */
vec4 shell(vec2 q, float up, float glow) {
  float r = length(q);
  if (r > 1.06) return vec4(0.0);
  float z = sqrt(max(0.0, 1.0 - min(1.0, r * r))), seam = q.y + 0.13 * z, side = smoothstep(-0.012, 0.012, seam * up + 0.004), edge = smoothstep(1.0, 0.985, r);
  if (up < 0.0) {
    vec3 c = mix(gloss(ORANGE, vec3(q, z)), ORANGE, 0.42);
    // 口のまわりの白い輪と、その下にできる影。底には、空気穴が 2 つ
    c *= 1.0 - 0.34 * smoothstep(0.24, 0.12, -seam);
    c = mix(c, gloss(WHITE, vec3(q.x, q.y * 0.4, z)), smoothstep(0.125, 0.11, abs(seam)));
    c *= 1.0 - 0.55 * smoothstep(0.052, 0.036, length(vec2(abs(q.x) - 0.15, q.y + 0.56) * vec2(1.0, 1.15)));
    return vec4(c, side * edge);
  }
  float rim = pow(r, 6.0);
  vec4 c = vec4(mix(vec3(0.30, 0.62, 1.0), vec3(0.92, 0.97, 1.0), rim), 0.10 + 0.62 * rim);
  // ふたに映る、窓の光
  vec2 w = turn(0.5) * (q - vec2(-0.42, 0.50));
  c = mix(c, vec4(1.0), smoothstep(0.02, 0.0, max(abs(w.x) - 0.16, abs(w.y) - 0.09)) * 0.62);
  c = mix(c, vec4(gloss(WHITE, vec3(q.x, 0.2, z)), 1.0), smoothstep(0.06, 0.045, abs(seam)));
  c = mix(c, vec4(1.0), glow * 0.5);
  return vec4(c.rgb, c.a * side * edge);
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
  // カプセルの半径
  float R = slim > 0.5 ? min(0.32, aspect * 0.62) : 0.40;
  // 表紙の星球の、てっぺんと半径（styles/world-astro-sections.css の .as-cover と同じ。狭い画面では、割合が違う）
  float unit = min(0.02, 0.0132 * aspect), top = slim > 0.5 ? -0.26 : -0.22, big = slim > 0.5 ? 1.04 * 2.0 * aspect : 158.0 * unit;
  float rise = ease(0.22, 0.66, time);
  top -= (1.0 - rise) * 1.5 + 0.05 * sin((time - 0.62) * 24.0) * exp(-max(0.0, time - 0.62) * 7.0) * step(0.62, time);
  float hill = length(p - vec2(0.0, top - big)) - big;

  // 宇宙が、標志ごと、1 つの玉に閉じこめられていく
  float shut = ease(0.0, 0.62, time), size = mix(aspect + 1.5 + length(hub.xy), R, shut * shut * (3.0 - 2.0 * shut));
  float land = max(0.0, time - 0.70), squash = step(0.70, time) * 0.20 * cos(land * 21.0) * exp(-land * 7.5);
  // 2 回、がたんと揺れて、待っている間は、小さく震える
  float a1 = max(0.0, time - 1.08), a2 = max(0.0, time - 1.50);
  float sway = 0.30 * sin(min(a1, 0.36) / 0.36 * TAU) * exp(-a1 * 1.2) - 0.34 * sin(min(a2, 0.36) / 0.36 * TAU) * exp(-a2 * 1.2) * step(0.001, a2) + 0.025 * sin(time * 31.0) * ease(1.9, 2.2, time);
  float drop = mix(0.0, top + R * 0.97, shut), pop = ease(0.0, 0.13, arrive);
  vec2 mid = vec2(hub.x * (1.0 - shut), mix(hub.y, drop, shut)), foot = vec2(0.0, top);
  // 底を軸に、傾いて、つぶれる
  vec2 q = p - foot; q = turn(-sway) * q; q /= vec2(1.0 + squash * 0.6, 1.0 - squash) * (1.0 + 0.22 * pop); q += foot;
  vec2 in01 = shut >= 1.0 ? (q - mid) / R : (p - mid) / size;

  vec3 c = sky_(p, hill);
  // 緑の星球。ページの表紙と、同じ所にある
  vec4 grass = leafy(vec2(p.x, p.y - top + big), big);
  float shadow = ease(0.55, 0.75, time) * exp(-square((p.x) / 0.36) - square((p.y - top + 0.035) / 0.05));
  c = mix(c, grass.rgb * (1.0 - 0.5 * shadow), grass.a);
  if (time <= 0.0) c = over(space(p), emblem(p));
  else {
    // 玉の中の宇宙：縁へ行くほど、丸く引きこまれる
    float r = length(in01), bulge = mix(1.0, 0.72 + 0.42 * r * r, shut);
    vec2 at = hub.xy + (shut >= 1.0 ? in01 : (p - mid) / size) * mix(size, hub.z * 1.34, shut) * bulge;
    vec3 inner = over(space(at), emblem(at)) * mix(1.0, 1.12, shut);
    inner += vec3(0.10, 0.30, 0.90) * pow(min(r, 1.0), 4.0) * shut;
    float ball = smoothstep(1.0 + pixel / size, 1.0 - pixel / size, r) * (1.0 - pop);
    c = mix(c, inner, ball);
    // 玉の縁の光
    c += vec3(0.45, 0.72, 1.0) * smoothstep(0.05, 0.0, abs(r - 1.0)) * 0.7 * ease(0.0, 0.2, time) * (1.0 - ease(0.5, 0.7, time));
    // 器が下からすくい、透明なふたが上からかぶさる
    float close = 1.0 - ease(0.34, 0.70, time), fly = arrive * 1.25;
    float glow = pop + 0.5 * ease(1.86, 2.1, time) * (0.5 + 0.5 * sin(time * 31.0));
    vec2 low = in01 + vec2(0.0, close * 5.0), high = in01 - vec2(0.0, close * 5.0);
    if (arrive > 0.0) { high -= vec2(fly * 2.6, 9.5 * fly - 8.0 * fly * fly); high = turn(fly * 7.0) * high; }
    vec4 dish = shell(low, -1.0, glow), lid = shell(high, 1.0, glow);
    if (time > 0.2) { c = mix(c, dish.rgb, dish.a); c = mix(c, lid.rgb, lid.a); }
  }

  float solid = 1.0;
  vec4 bits = vec4(0.0);
  if (arrive > 0.0) {
    // ふたが飛ぶと、中から光があふれ、輪になって広がり、その内側にページが見える
    vec2 from = vec2(0.0, top + R * 0.9);
    float open = ease(0.10, 0.80, arrive), reach = open * open * (aspect + 2.3), d = length(p - from) - reach;
    float wide = 0.10 * ease(0.0, 0.25, open) + 0.02;
    c += vec3(0.75, 0.90, 1.0) * exp(-abs(d) * 9.0) * pop * 0.85;
    // 輪は、つやのある白い樹脂の管
    float tube = clamp(d / wide, 0.0, 1.0);
    vec3 ring = gloss(WHITE, normalize(vec3((p - from) / max(length(p - from), 0.001) * (tube * 2.0 - 1.0), 0.75)));
    c = mix(c, ring, step(0.001, open) * smoothstep(1.0, 0.96, tube) * step(0.0, d));
    solid = open <= 0.0 ? 1.0 : smoothstep(-pixel, pixel, d);
    solid *= 1.0 - ease(0.94, 1.0, arrive);
    bits = confetti(p - from, max(0.0, arrive - 0.07) * 1.25);
    bits.a *= 1.0 - ease(0.80, 1.0, arrive);
  }
  color = mix(vec4(min(c, 1.0), 1.0) * solid, vec4(min(bits.rgb, 1.0), 1.0), bits.a);
}`;

/**
 * ASTRO BOT：宇宙が、標志ごと 1 つの玉に閉じて、下から来たオレンジの器と、上から来た透明なふたに、ぱちんと収まる。
 * できたカプセルは、せり上がってきた緑の星球に落ちてはずみ、2 回がたんと揺れる。ふたが飛ぶと、色とりどりの粒と一緒に、白い輪が広がり、その内側に、ページの同じ星球がある。
 */
export const ASTRO: Passage = {
  fragment: FRAGMENT, inside: 1.0, soonest: 2.05, opens: 1.15,
  uniforms: (put, gl) => gl.uniform1f(put('slim'), innerWidth < 1024 ? 1 : 0),
};
