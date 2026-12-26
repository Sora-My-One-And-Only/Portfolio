import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 黒い鋼の板で、画面がふさがる時刻 */
const INSIDE = 1.42;
/** 4 本の太刀筋：向き（度。右上がりが正）・標志のまん中からのずれ（標志の半分の大きさに対する割合）・走り出す時刻 */
const CUTS = [[31, 0.04, 0.06], [-42, 0.22, 0.26], [68, -0.34, 0.33], [-9, -0.46, 0.40]].map(([deg, off, at]) => `vec4(${Math.cos(deg * Math.PI / 180).toFixed(4)}, ${Math.sin(deg * Math.PI / 180).toFixed(4)}, ${off.toFixed(3)}, ${at.toFixed(3)})`).join(', ');
const FRAGMENT = `${HEAD}
const float INSIDE = ${INSIDE.toFixed(2)};
const vec4 CUTS[4] = vec4[4](${CUTS});
const vec3 HOT = vec3(1.0, 0.16, 0.12), ICE = vec3(0.34, 0.66, 1.0);
/** 板の面：ほとんど黒の鋼。左上だけ、わずかに明るい */
vec3 plate(vec2 p) { float k = clamp(0.5 + (p.x / aspect - p.y) * 0.25, 0.0, 1.0); return mix(vec3(0.090, 0.114, 0.161), mix(vec3(0.043, 0.055, 0.082), vec3(0.027, 0.035, 0.055), smoothstep(0.35, 1.0, k)), smoothstep(0.0, 0.35, k)); }
/** 太刀筋の光。far は線からの距離、along は線の上の位置、head は刃の先 */
vec3 slash(float far, float along, float head, float power, vec3 tint) { float tail = smoothstep(head - 2.6, head, along) * smoothstep(head + 0.02, head - 0.03, along), thin = 0.0022 + 0.0048 * tail; return (vec3(0.94, 0.98, 1.0) * exp(-abs(far) / thin) + tint * 0.6 * exp(-abs(far) / 0.022)) * tail * power; }
void main() {
  ${PLACE}
  if (time >= INSIDE) {
    // 着いたあと：黒い板が、ばつの形に切られて、四方へ飛び去る
    float cut_ = ease(0.0, 0.14, arrive), go = max(arrive - 0.14, 0.0) / 0.86, fly = go * go * (1.6 + 1.4 * go), rim = 9.0; vec2 a = normalize(vec2(1.0, 0.62)), b = normalize(vec2(1.0, -0.56)); bool hit = false; vec2 q = p;
    for (int j = 0; j < 4; j++) { float u = j < 2 ? 1.0 : -1.0, v = (j & 1) == 0 ? 1.0 : -1.0; vec2 way = normalize(vec2(-a.y, a.x) * u + vec2(-b.y, b.x) * v); q = p - way * fly * 1.9; q = turn(u * v * fly * 0.10) * q; float s = dot(q, vec2(-a.y, a.x)) * u, t = dot(q, vec2(-b.y, b.x)) * v; if (min(s, t) > 0.0) { hit = true; rim = min(s, t); break; } }
    vec3 c = plate(q) + (HOT * 0.55 * exp(-rim / 0.030) + vec3(1.0, 0.92, 0.88) * exp(-rim / 0.0035)) * cut_ * (1.0 - 0.6 * go), light = slash(dot(p, vec2(-a.y, a.x)), dot(p, a), mix(-2.4, 4.6, arrive / 0.16), 1.0 - ease(0.10, 0.24, arrive), HOT) + slash(dot(p, vec2(-b.y, b.x)), -dot(p, b), mix(-2.6, 4.6, (arrive - 0.03) / 0.16), 1.0 - ease(0.12, 0.26, arrive), HOT);
    float on = hit ? 1.0 : 0.0; color = vec4(c * on + light, max(on, luma(light))); return;
  }
  vec2 c = hub.xy; float z = hub.z, frozen = ease(0.36, 0.46, time) * (1.0 - ease(0.66, 0.78, time)), late = max(time - 0.70, 0.0) / (INSIDE - 0.70); vec2 q = p; bool hit = false; float rim = 9.0;
  // 片ごとに、いまの動きを逆にたどって、もとの絵のどこかを探す
  for (int j = 0; j < 16; j++) {
    vec2 slip = vec2(0.0), side = vec2(0.0); for (int i = 0; i < 4; i++) { float s = ((j >> i) & 1) == 0 ? 1.0 : -1.0; vec2 d = CUTS[i].xy; slip += d * s * z * (i == 0 ? 0.075 : 0.030) * ease(CUTS[i].w + 0.02, CUTS[i].w + 0.07, time); side += vec2(-d.y, d.x) * s; }
    float r = hash(vec2(float(j), 3.0)), wait = 0.16 * hash(vec2(float(j), 8.0)), t = max(late - wait, 0.0) / (0.92 - wait); vec2 hold = c + side * z * 0.42, away = normalize(side + vec2(0.001, 0.05)) * t * t * 2.3 + vec2(0.0, -1.5) * t * t * t; vec2 at = turn((r - 0.5) * (0.05 * ease(0.40, 0.48, time) + 2.6 * t * t)) * (p - hold - slip - away) + hold; float near = 9.0; bool ok = true;
    for (int i = 0; i < 4; i++) { if (time < CUTS[i].w) continue; float s = ((j >> i) & 1) == 0 ? 1.0 : -1.0, far = (dot(at - c, vec2(-CUTS[i].y, CUTS[i].x)) - CUTS[i].z * z) * s; if (far < 0.0) { ok = false; break; } near = min(near, far); }
    if (ok) { q = at; hit = true; rim = near; break; }
  }
  vec3 back = plate(p) + HOT * 0.10 * exp(-length(p - c) / 0.5) * (1.0 - late), col = back;
  if (hit) { col = over(space(q), emblem(q)); float l = luma(col); col = mix(col, l * vec3(0.62, 0.82, 1.20) + vec3(0.0, 0.012, 0.035), frozen * 0.80); float burn = ease(0.08, 0.14, time) * (1.0 - 0.55 * late); vec3 tint = mix(HOT, ICE, ease(0.34, 0.44, time) * (1.0 - ease(0.70, 0.86, time))); col += (tint * 0.45 * exp(-rim / 0.026) + vec3(1.0, 0.95, 0.92) * 0.8 * exp(-rim / 0.0030)) * burn; }
  for (int i = 0; i < 4; i++) { vec2 d = CUTS[i].xy; float far = dot(p - c, vec2(-d.y, d.x)) - CUTS[i].z * z, along = dot(p - c, d) * ((i & 1) == 0 ? 1.0 : -1.0), k = (time - CUTS[i].w) / 0.075; if (k > 0.0) col += slash(far, along, mix(-2.4, 4.4, k), 1.0 - ease(0.8, 2.6, k), i == 0 ? HOT : ICE); }
  color = vec4(mix(col, plate(p), ease(INSIDE - 0.12, INSIDE - 0.01, time)), 1.0);
}`;

/**
 * Devil May Cry 5：斜めに 1 太刀。標志と宇宙が、まとめて 2 つにずれる。続けて 3 太刀入ると、時間が止まり、青く凍った画面が、割れたまま宙に浮く。
 * 動き出した瞬間、片は回りながら飛び散り、うしろの黒い鋼の板だけが残る。その板を、もう一度ばつの形に切ると、ページが見える
 */
export const DMC: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 1.6, opens: 0.85 };
