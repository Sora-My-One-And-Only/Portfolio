import { picture, THICKET } from '../ori/thicket';
import { HEAD, PLACE } from './shared';
import type { Passage } from './types';

/** 森の奥まで入りきって、宇宙が見えなくなる時刻 */
const INSIDE = 1.9;
const FRAGMENT = `${HEAD}
uniform sampler2D art;
const float INSIDE = ${INSIDE.toFixed(2)};
${THICKET}
/** 枝の輪を 1 枚。big：大きさ（1 で、ちょうど画面いっぱい）、n：何枚目か（向きと裏返しを変える） */
vec4 ring(vec2 p, float big, float n, float grow, float light) { vec2 q = turn(n * 2.4 + 0.3 * sin(n * 7.0)) * p / big; if (mod(n, 2.0) > 0.5) q.x = -q.x; vec4 one = thicket(q, max(aspect, 1.0), grow, light); if (n < 0.5) return one; float far = length(q / max(aspect / 2.0, 1.0) * vec2(0.5, 1.0)); return one * smoothstep(0.98, 0.84, far + 0.16 * (noise(q * 4.0 + n) - 0.5)); }
void main() {
  ${PLACE}
  bool inside = time >= INSIDE; float t = min(time, INSIDE), k = ease(0.05, 0.62, t), grow = ease(0.18, 1.12, t), deep = max(0.0, t - 0.86) * 2.15 + arrive * 3.95 * (0.30 + 0.70 * arrive);
  vec2 home = mix(hub.xy, vec2(0.0), ease(0.35, 1.0, t)), d = p - home; float r = length(d);
  // 標志は、渦を巻きながら、小さな光に集まっていく
  float pull = 1.0 + 26.0 * k * k * k, spin = k * k * 2.6 * exp(-r * 1.4); vec2 q = hub.xy + turn(spin) * (p - hub.xy) * pull; vec4 logo = emblem(q); logo *= 1.0 - ease(0.52, 0.66, t);
  vec3 col = over(space(p + d * 0.05 * k * exp(-r * r * 3.0)), logo); float dark = 0.62 * ease(0.25, 1.05, t); col *= 1.0 - dark;
  // 集まる光の尾：筆で引いたような、細い筋
  float an = atan(d.y, d.x), arm = 0.0; for (int i = 0; i < 5; i++) { float a0 = float(i) * 1.2566 + 0.6 * sin(float(i) * 3.0), w = abs(fract((an - a0 - r * 2.2 + t * 2.4) / TAU + 0.5) - 0.5) * TAU * r, far = mix(1.15, 0.0, ease(0.08, 0.70, t)) ; arm += smoothstep(0.016, 0.0, w) * smoothstep(far + 0.42, far + 0.05, r) * smoothstep(far - 0.10, far + 0.04, r); } col += vec3(0.62, 0.76, 1.0) * arm * ease(0.06, 0.18, t) * (1.0 - ease(0.44, 0.62, t));
  // 奥の空気：進むほど、表紙の森の、紫の光になる
  float into = ease(0.92, 1.62, t), out_ = inside ? ease(0.02, 0.42, arrive) : 0.0; vec3 air = mix(vec3(0.040, 0.026, 0.13), mix(vec3(0.075, 0.050, 0.25), vec3(0.42, 0.24, 0.62), exp(-r * r * 2.6)), ease(1.1, 1.9, t)); col = mix(col, air, into); float alpha = 1.0 - out_; col *= alpha;
  // 枝の輪を、奥のものから重ねる。手前の輪は、大きくなって、画面の外へ抜けていく
  float orb = ease(0.34, 0.66, t) * (1.0 - out_), last = floor(deep), part = deep - last;
  for (int i = 2; i >= -2; i--) { float n = last + float(i), big = exp2(part - float(i)) * 1.02; if (n < 0.0) continue; if (inside && n > 4.5) continue; float open = n < 0.5 ? mix(-0.10, 0.74, grow) : 0.72 - 0.05 * sin(n * 5.0), seen = n < 0.5 ? 1.0 : smoothstep(2.2, 1.3, float(i) - part) * ease(0.74, 1.06, t); vec4 one = ring(p - home * (1.0 - clamp(deep, 0.0, 1.0)), big, n, open, 0.95) * seen; col = col * (1.0 - one.a) + one.rgb * mix(1.0, 1.5, into); alpha = alpha * (1.0 - one.a) + one.a; }
  // 先を行く、小さな光
  float bob = 0.02 * sin(time * 9.0); vec2 o = d - vec2(0.03 * sin(time * 6.0), bob) * into; float s = length(o); vec3 glow = (vec3(0.40, 0.58, 1.0) * (0.62 * exp(-s * 5.0) + exp(-s * s * 150.0)) + vec3(0.95) * exp(-s * s * 620.0)) * orb; col += glow; alpha = clamp(alpha + luma(glow) * out_, 0.0, 1.0);
  color = vec4(col, alpha);
}`;

/** 枝の絵。届くまでは、何もない絵を渡しておく */
function load(gl: WebGL2RenderingContext) {
  const art = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, art); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); void picture(gl, art).catch(() => {}); return { art };
}

/**
 * 奥日：標志の光が、渦を巻いて、小さな 1 つの光に集まる。宇宙の四方から、暗い枝が伸びてきて、その光だけを残して閉じていく。
 * 光は、枝の輪を次々とくぐって、森の奥へ進む。最後の輪を抜けると、紫の森のページが見える
 */
export const ORI: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: 2.1, opens: 1.15, load };
