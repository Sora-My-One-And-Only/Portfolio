import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

const FRAGMENT = `${HEAD}
const vec3 PAPER = vec3(0.961, 0.953, 0.925), INK = vec3(0.082, 0.075, 0.059), GOLD = vec3(0.80, 0.57, 0.12);
/** 刃の向き。標志の輪を斬った線と、同じ 19 度 */
const vec2 BLADE = vec2(0.3256, 0.9455), SIDE = vec2(0.9455, -0.3256);
/** 渦になって外へ広がる、筆の太さ */
const float WIDE = 0.30;

/** 紙の上の宇宙：星雲は、にじんだ薄墨に、星は、散った墨の点になる */
vec3 sumi(vec2 p) {
  float mist = luma(space(p)), wash = smoothstep(0.05, 0.62, mist);
  vec3 c = mix(PAPER, INK, wash * 0.74);
  vec4 logo = emblem(p);
  float gold = smoothstep(0.16, 0.36, (logo.r - logo.b) / max(logo.a, 0.02));
  return mix(c, mix(INK, GOLD, gold), smoothstep(0.08, 0.62, logo.a));
}

/** 風に乗って、左から右へ渡る、銀杏の葉 */
vec4 ginkgo(vec2 p, float amount) {
  vec4 sum = vec4(0.0);
  for (float i = 0.0; i < 3.0; i++) {
    float s = 3.6 - i * 0.9;
    vec2 q = p * s + vec2(-time * (1.9 + 0.5 * i), time * (0.34 + 0.12 * i)) + i * 13.0, id = floor(q);
    float k = hash(id + 3.0);
    if (k > amount) continue;
    vec2 f = turn(k * 40.0 + time * (0.8 + k * 1.6)) * (fract(q) - 0.5);
    f.x *= 1.0 + 1.6 * abs(sin(time * 1.3 + k * 30.0));
    f.y += 0.13;
    float r = length(f), a = atan(f.x, f.y);
    // 扇の形と、真ん中の切れこみ、細い柄
    float leaf = smoothstep(0.02, -0.02, r - 0.27 - 0.018 * cos(a * 9.0) + 0.09 * exp(-a * a * 90.0)) * smoothstep(1.02, 0.94, abs(a));
    leaf = max(leaf, smoothstep(0.016, 0.008, abs(f.x + f.y * f.y)) * step(-0.17, f.y) * step(f.y, 0.02));
    vec3 tint = mix(vec3(0.74, 0.50, 0.08), vec3(0.93, 0.73, 0.24), 0.5 + 0.5 * cos(a * 26.0) * smoothstep(0.0, 0.2, r));
    sum = mix(sum, vec4(tint, 1.0), leaf);
  }
  return sum;
}

/** 斬られる前の 1 枚の絵。at は、画面に置いたときの場所 */
vec4 sheet(vec2 at, float near) {
  float frame = step(abs(at.x), aspect + 0.004) * step(abs(at.y), 1.004);
  vec2 p = hub.xy + (at - hub.xy) / near;
  vec2 v = p - hub.xy;
  float r = length(v), around = fract((1.9 - atan(v.y, v.x)) / TAU);
  // 筆が、標志のまわりから、渦を描いて外へ進み、暗い宇宙を拭って、紙にしていく
  float turns = (r - hub.z * 0.5) / WIDE - around + 1.0;
  float lane = fract(turns), ring = floor(turns);
  float hairs = noise(vec2(r * 74.0, around * 7.0 + ring * 9.0)) * 0.62 + noise(vec2(r * 190.0, around * 15.0)) * 0.38;
  float went = ring + around + 0.10 * (hairs - 0.5) + 0.05 * lane;
  float front = pow(max(0.0, time) / 1.12, 1.5) * 13.0 - 0.02;
  float wiped = time <= 0.0 ? 0.0 : smoothstep(0.0, 0.05, front - went);
  // 筆の通ったばかりの所には、かすれた筋が残り、次の一巡りで消える
  float dry = smoothstep(0.52, 0.30, hairs) * smoothstep(1.5, 0.35, front - went) * 0.85;
  if (r < hub.z * 0.5) { wiped = ease(0.0, 0.34, time - 0.10 * r / hub.z); dry = 0.0; }
  vec3 c = over(space(p), emblem(p));
  c = mix(c, sumi(p), wiped * (1.0 - dry));
  vec4 leaf = ginkgo(p, 0.34 * ease(0.35, 0.9, time));
  c = mix(c, leaf.rgb, leaf.a * wiped);
  // 静けさ：上下から墨の帯が下りる
  float bar = 0.15 * ease(0.95, 1.32, time);
  c = mix(c, INK, smoothstep(-pixel, pixel, abs(at.y) - 1.0 + bar) * step(0.001, bar));
  return vec4(c, frame);
}

void main() {
  ${PLACE}
  float near = 1.0 + 0.05 * ease(0.9, 1.7, time), cut = ease(1.60, 1.70, time), gone = arrive * arrive * (1.6 - 0.6 * arrive);
  // 斬られた 2 枚は、はじめ紙 1 枚分だけずれて止まり、それから、刃に沿って、上と下へ滑り落ちる
  float slide = 0.030 * cut + gone * 2.9, apart = 0.011 * cut + gone * 1.5;
  vec4 c = vec4(0.0);
  float shadow = 0.0;
  for (float s = -1.0; s < 2.0; s += 2.0) {
    vec2 q = p - s * (BLADE * slide + SIDE * apart);
    float in_ = dot(q - hub.xy, SIDE) * s;
    if (cut <= 0.0) { if (s > 0.0) c = sheet(p, near); continue; }
    float mine = smoothstep(-pixel, pixel, in_);
    if (mine > 0.0) { vec4 one = sheet(q, near); c = mix(c, one, mine * one.a); }
    shadow = max(shadow, 0.34 * exp(min(0.0, in_) * 26.0) * (1.0 - mine) * step(abs(q.y), 1.0));
  }
  // 刃の通った線：1 本だけ、墨で細く
  float along = dot(p - hub.xy, BLADE), run = mix(-3.0, 3.0, ease(1.54, 1.64, time)), thin = abs(dot(p - hub.xy, SIDE));
  float line = smoothstep(0.0052, 0.0022, thin) * step(along, run) * step(1.54, time) * (1.0 - ease(1.66, 1.80, time));
  c = mix(c, vec4(INK, 1.0), line);
  // ページの用意ができるまでは、すき間の下も、紙
  float under = 1.0 - ease(0.0, 0.06, arrive), solid = max(c.a, under);
  vec3 out_ = mix(PAPER, c.rgb, c.a / max(solid, 0.001) * step(0.001, solid));
  float cast_ = shadow * (1.0 - c.a) * (1.0 - ease(0.6, 1.0, arrive));
  color = vec4(out_ * solid * (1.0 - cast_ * under), max(solid, cast_));
}`;

/**
 * GHOST OF YŌTEI：太い筆が、標志のまわりから渦を描いて、暗い宇宙を拭い、紙にしていく。星雲は薄墨に、星は墨の点になり、金の葉が渡る。
 * 上下から墨の帯が下りて、しんとする。1 本の線が走り、絵が、標志の輪と同じ傾きで斬れて、2 枚が滑り落ちると、その下に、ページの紙がある。
 */
export const GHOST: Passage = { fragment: FRAGMENT, inside: 1.75, soonest: 2.15, opens: 1.15 };
