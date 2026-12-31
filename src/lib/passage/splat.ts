import { HARE_GLSL } from '../scene/splat-hare';
import { FINGERS, INK, SHAPES } from '../scene/splat-ink';
import { PAIRS } from '../splat/link';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 墨が、画面を覆いきる時刻 */
const INSIDE = 1.14;
const rgb = (c: number[]) => `vec3(${c.map(v => v.toFixed(4)).join(', ')})`;
const FRAGMENT = `${HEAD}
${SHAPES.slice(SHAPES.indexOf('float smin'))}${FINGERS}${HARE_GLSL}${INK}
/** 着き始めてからの秒数（まだなら -1） */
uniform float gone;
const vec3 PALE = ${rgb(PAIRS[0].light)}, DARK = ${rgb(PAIRS[0].deep)};
/** 高さの半分が、何 px にあたるか。ページの壁と同じ大きさの墨にするため */
const float R = 525.0;
/** 標志に当たる 5 発：標志の真ん中からのずれと半径（標志の大きさの割合）、当たる時刻 */
const vec4 SHOTS[5] = vec4[5](vec4(-0.30, 0.16, 0.40, 0.21), vec4(0.46, -0.30, 0.44, 0.34), vec4(-0.52, -0.46, 0.46, 0.45), vec4(0.22, 0.54, 0.46, 0.53), vec4(0.06, -0.06, 0.66, 0.60));
float dome(float x) { x = clamp(x, 0.0, 1.0); return sqrt(x * (2.0 - x)); }
/** ふちからの深さ（px）を、厚い液体の高さへ */
float thick(float d) { return 5.0 * dome(-d / 5.0) + 8.0 * dome(-d / 20.0) + 9.0 * dome(-d / 62.0); }
void main() {
  ${PLACE}
  vec2 w = vec2(p.x, -p.y) * R, mid = vec2(hub.x, -hub.y) * R; float S = hub.z * R, px = pixel * R, high = 0.0, cover = 0.0, team = 0.0; vec4 k = vec4(0.0);
  // 飛んできて、当たって、はじける
  for (int i = 0; i < 5; i++) {
    vec4 s = SHOTS[i]; float t = time - s.w, me = 1.0 - mod(float(i), 2.0), r = s.z * S; vec2 at = mid + s.xy * S, q = w - at;
    if (t > 0.0) { if (dot(q, q) < r * r * 6.6) { float d = burst(q, r, float(i) * 1.7 + 0.4, t / 0.30), in_ = smoothstep(px, -px, d); high = mix(high, thick(d) + 0.42 * high, in_); team = mix(team, me, in_); cover = max(cover, in_); } }
    else if (t > -0.20) {
      float f = 1.0 + t / 0.20, side = i == 1 || i == 2 ? -1.0 : 1.0, big = r * 0.17 * (2.3 - 1.3 * f); vec2 from = vec2(side * aspect * R * 1.12, R * 1.05), now = mix(from, at, f) - vec2(0.0, sin(f * 3.1416) * 150.0), was = mix(from, at, f - 0.16) - vec2(0.0, sin((f - 0.16) * 3.1416) * 150.0); float d = rod(w, now, was, big, big * 0.12), in_ = smoothstep(px, -px, d);
      high = mix(high, high * 0.5 + big * 0.95 * dome(-d / big), in_); team = mix(team, me, in_); cover = max(cover, in_);
    }
  }
  // 下から、明るい墨の波がせり上がって、覆う
  float lift = clamp((time - 0.56) / 0.56, 0.0, 1.0); lift *= lift * (1.6 - 0.6 * lift);
  if (lift > 0.0) {
    float crest = mix(R * 1.22, -R * 1.34, lift) + (noise(vec2(w.x / 260.0 + time * 0.9, 3.0)) - 0.5) * 190.0 + (noise(vec2(w.x / 90.0 - time * 1.7, 8.0)) - 0.5) * 40.0, d = smin(crest - w.y, comb(vec2(w.x, crest - w.y), 150.0, 34.0, 300.0 * lift, 3.1), 60.0), in_ = smoothstep(px, -px, d);
    high = mix(high, thick(d) + 12.0 * dome(-d / 210.0) + 8.0 * noise(turn(0.62) * w / 270.0 + vec2(0.0, time * 0.8)) + 3.4 * noise(turn(-0.45) * w / 150.0 - vec2(time * 0.5, 0.0)), in_); team = mix(team, 1.0, in_); cover = max(cover, in_);
  }
  // 墨の中を泳いできた兔が、顔を出して、こちらを見る。着き始めたら、もぐる
  if (time > 0.84) {
    float swim = ease(0.84, 1.36, time), up = time - 1.36, size = 88.0, dive = gone < 0.0 ? 0.0 : ease(0.0, 0.20, gone), dip = mix(-0.5, 0.5, up > 0.0 ? 1.0 - exp(-up * 11.0) * cos(up * 17.0) : 0.0) - 3.6 * dive; vec2 at = vec2(mix(-aspect * R - 190.0, 0.0, swim), 74.0 + 26.0 * sin(swim * 5.0)), q = (w - at + vec2(0.0, dip * size)) / size; float lean = 0.42 * (1.0 - swim), sea = q.y - dip + 0.03 * sin(q.x * 6.0 + time * 9.0); q = turn(lean) * q;
    // 耳が切っていく、うしろの波
    vec2 v = w - at; float wake = cos((abs(v.y) + v.x * 0.32) / 9.0) * exp(-abs(abs(v.y) + v.x * 0.32) / (13.0 + max(0.0, -v.x) * 0.045)) * smoothstep(0.0, -70.0, v.x) * smoothstep(-560.0, -60.0, v.x) * (1.0 - swim) * 8.0; high += wake; for (int j = 0; j < 2; j++) { float age = up - float(j) * 0.16, off = (length(v * vec2(1.0, 1.3)) - age * 330.0) / 17.0; if (age > 0.0 && abs(off) < 3.4) high += 6.5 * exp(-age * 3.4) * cos(off * 1.9) * exp(-off * off * 0.42); }
    if (abs(q.x) < 3.2 && q.y > -3.4 && sea < 0.5) {
      float tall_, wink = step(0.10, abs(mod(time, 1.9) - 1.62)); vec4 own; float d = hare(q, vec4(1.0, mix(0.12, 0.30, lean * 2.0), mix(0.80, 0.24, lean * 2.0), mix(0.30, 0.05, lean * 2.0)), vec4(0.35 * sin(time * 2.6), 0.1, wink, 0.0), vec4(1.0, 0.0, 1.0, 0.0), vec4(0.0), vec4(0.0), 0.0, DARK, tall_, own), near = exp(-max(d, 0.0) * 9.0), lap = exp(-sea * sea * 160.0) * near, foot = exp(-max(d, 0.0) * 7.0) * smoothstep(0.48, 0.15, sea); d = max(d, sea); float in_ = smoothstep(px, -px, d * size);
      high = mix(high + foot * 4.4 + lap * 0.085 * size, high * 0.55 + tall_ * size * 0.62 * smoothstep(0.02, -0.30, sea), in_); k = vec4(own.rgb, own.a * in_);
    }
  }
  // 着くとき：上から、筋を引いて、流れ落ちる
  float left = 1.0, soft = 0.0;
  if (arrive > 0.0) {
    float d = drained(vec2(w.x, w.y + R), R * 2.0, arrive * (0.55 + 0.45 * arrive), 1.0); left = smoothstep(px, -px, d); soft = 0.32 * smoothstep(13.0, 0.0, d); high = high * dome(0.5 + 0.5 * clamp(-d / 19.0, -1.0, 1.0)) + 6.0 * exp(-abs(-d - 9.0) / 11.0) * step(d, 0.0);
  }
  // 切り立った縁では、照りを弱める（隣の画素との差だけで向きを出すので、縁に白い点が並ぶため）
  vec2 fall = vec2(dFdx(high), dFdy(high)) / px; float shine = 1.0 - 0.92 * smoothstep(0.9, 2.2, length(fall)); fall *= min(1.0, 2.6 / max(length(fall), 0.001));
  vec3 n = normalize(vec3(-fall, 1.0)), c = gloss(n, mix(DARK, PALE, team), shine); c = clamp(mix(c, gloss(n, k.rgb, shine), k.a), 0.0, 1.0);
  color = arrive > 0.0 ? vec4(c * left, max(left, soft)) : vec4(mix(over(space(p), emblem(p)), c, cover), 1.0);
}`;

/**
 * スプラトゥーン 3 へ：四隅の外から、2 色の墨が次々と飛んできて、標志に当たってはじける。下から明るい墨がせり上がり、画面を満たすと、
 * 耳だけを出した兔が泳いできて、顔を出し、こちらを見る。もぐると、墨は上から流れ落ちて、向こうに、塗られるのを待つ白い壁が見える。帰りは、この逆
 */
export const SPLAT: Passage = {
  fragment: FRAGMENT, inside: INSIDE, soonest: 1.86, opens: 0.9,
  uniforms: (put, gl, { time, since, leaving }) => { gl.uniform1f(put('gone'), since === null || leaving ? -1 : time - since); },
};
