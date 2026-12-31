import { CustomBlending, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial } from 'three';
import { clamp, mix, ramp } from '../maths';
import { type Dress, per } from '../skins';
import { CARTON, SLOT } from './tones';

const { w: W } = CARTON, HOLE = 1.55, /** 画面の幅の半分が、箱の何 m に当たるか。縦に長い画面では、下の縁が見えないように、もっと寄る */ halfOf = (aspect: number) => Math.min(W * 0.522, 0.262 * aspect), /** 目から前の壁まで。横の壁の奥行きに使う */ NEAR = 0.30;
/**
 * かぶった箱の内側。画面に重ねて、式で描く（光は、前の穴から入ってくる分だけ）。
 * low は、箱の下の縁の高さ（0 で、かぶりきり、1 で、画面の上へ抜けた）、shut は、まばたき
 */
export function inside(paper: Dress) {
  const own = { half_: { value: W * 0.522 }, art: { value: paper.art }, nor: { value: paper.nor }, aspect: { value: 1.6 }, low: { value: 1 }, sway: { value: [0, 0, 0] as number[] }, shut: { value: 0 }, sun: { value: [0.9, 0.95, 1.0] as number[] }, gain: { value: paper.gain }, printed: { value: 0 } };
  const one = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: own, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 q; uniform sampler2D art, nor; uniform float aspect, low, shut, gain, half_, printed; uniform vec3 sway, sun;
float slot(vec2 p) { return length(vec2(max(abs(p.x) - ${(SLOT.half * HOLE).toFixed(4)}, 0.0), p.y)) - ${(SLOT.r * HOLE).toFixed(4)}; }
void main() {
  vec2 p = vec2(q.x, q.y / aspect) * half_; float c = cos(sway.z), s = sin(sway.z); p = mat2(c, -s, s, c) * p - sway.xy; float side = abs(p.x) / ${(W / 2).toFixed(4)}, edge, d; vec2 at; float dim, rim, up = low + ${SLOT.y.toFixed(4)};
  if (side <= 1.0) { edge = p.y - low; at = vec2(p.x, p.y - up); d = slot(at); dim = 1.0; rim = min(abs(edge) < 0.005 ? 1.0 : 0.0, 1.0); }
  else { float y = p.y / side, z = ${NEAR.toFixed(2)} / side; edge = y - low; y -= up; at = vec2(z + 0.4, y); dim = 0.42; d = length(vec2(${(W / 2).toFixed(4)} - ${(SLOT.half * HOLE).toFixed(4)}, y)) + (${NEAR.toFixed(2)} - z) * 1.2; rim = abs(edge) < 0.005 / side ? 1.0 : 0.0; }
  float soft = fwidth(edge); if (edge < -soft) discard; float hole = side <= 1.0 ? smoothstep(0.0015, -0.0015, d) : 0.0;
  vec2 k = ${per(paper)}; vec3 a = texture2D(art, at * k + 0.31).rgb * gain; vec2 n = texture2D(nor, at * k + 0.31).xy - 0.5; vec2 way = normalize(vec2(p.x, at.y) + vec2(1e-4)); float light = 0.020 + 0.60 * exp(-max(d, 0.0) / 0.052) + 0.105 * exp(-max(d, 0.0) / 0.20); light *= dim * (1.0 - 0.9 * dot(n, way)); light += 0.10 * exp(-max(edge, 0.0) / 0.035) * smoothstep(-${(SLOT.y).toFixed(3)}, -${(SLOT.y - 0.10).toFixed(3)}, low);
  // 波板の、うっすらした縦の筋と、穴と下の縁の切り口
  light *= 0.94 + 0.06 * sin(at.x * 900.0) * smoothstep(0.003, 0.0008, fwidth(at.x)); vec3 col = a * light * sun * 1.5; float lip = side <= 1.0 ? smoothstep(0.0085, 0.0065, d) : 0.0; float wave = 0.55 + 0.45 * smoothstep(-0.3, 0.5, sin((abs(at.y) > 0.040 ? p.x : at.y) * 950.0)); col = mix(col, a * sun * 1.15 * wave, max(lip, rim * 0.55));
  float alpha = (1.0 - hole) * smoothstep(-soft, soft, edge); col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0); col = pow(col, vec3(printed > 0.5 ? 1.0 : 1.0 / 2.2)) * alpha; alpha = max(alpha, hole * shut); gl_FragColor = vec4(col, alpha); }` })); one.frustumCulled = false;
  return { one, own, /** 画面の縦（px）に対する、箱の下の縁の高さ（上から測った割合） */ line(aspect: number) { return clamp(0.5 - (own.low.value + own.sway.value[1]) * aspect / halfOf(aspect) / 2, 0, 1); }, /** 画面の形と、箱の下の縁（step の low）を渡す */ set(aspect: number, k: number, sway: [number, number, number], shut: number) { own.aspect.value = aspect; own.half_.value = halfOf(aspect); own.low.value = lowOf(k, aspect); own.sway.value = sway; own.shut.value = shut; own.printed.value = 0; }, /** かぶった箱の内側を、画面より tall 倍だけ縦に長い絵に写すときの形 */ whole(aspect: number, tall: number) { own.aspect.value = aspect / tall; own.half_.value = halfOf(aspect); own.low.value = -SLOT.y; own.sway.value = [0, 0, 0]; own.shut.value = 0; /* 写し取る先（print）が、あとから明るさの曲線を掛ける。二重に掛けると、白っぽくなる */ own.printed.value = 1; }, drop() { one.geometry.dispose(); (one.material as ShaderMaterial).dispose(); } };
}
export type Inside = ReturnType<typeof inside>;

/** かぶる・歩く・脱ぐ、の長さ（秒）。最後の章へは、風船で引き上げられるので、長い */
const DOWN = 0.30, WALK = 0.44, FLY = 1.10, UP = 0.36;
export const spanOf = (last: boolean) => DOWN + (last ? FLY : WALK) + UP;
export interface Step { /** 箱の下の縁（0 でかぶりきり、1 で画面の上） */ low: number; /** 次の場所を描く */ over: boolean; /** 場所ごとの、カメラの動き（m） */ x: number; y: number; roll: number; sway: [number, number, number]; shut: number; /** 前の章・次の章の文章が、見える時期 */ old: boolean; fresh: boolean }
/** 章が替わる間の、箱とカメラ。t は、始まってからの秒数 */
export function step(t: number, last: boolean, way: number): Step {
  const mid = DOWN + (last ? FLY * 0.52 : WALK / 2), end = DOWN + (last ? FLY : WALK), fall = ramp(0, DOWN, t), lift = ramp(end, end + UP, t), low = t < DOWN ? 1 - fall * fall * (0.35 + 0.65 * fall) : t < end ? 0 : lift ** 1.7, thud = Math.exp(-Math.max(0, t - DOWN) * 13) * (t > DOWN ? 1 : 0), over = t >= mid, go = clamp((t - DOWN) / (end - DOWN)), beat = Math.sin((t - DOWN) / 0.22 * Math.PI) * (last ? 0 : Math.sin(Math.PI * go)), shut = last ? ramp(0.10, 0.0, Math.abs(t - mid)) : ramp(0.055, 0.015, Math.abs(t - mid));
  // 歩く間は、前の場所から離れ、次の場所へ近づく。引き上げられるときは、地面が下へ遠ざかり、朝の足場へ降りてくる
  if (last) { const a = clamp((t - DOWN - 0.12) / (mid - DOWN - 0.12)), b = clamp((t - mid) / (end - mid + 0.10)); return { low, over, x: 0, y: over ? 17 * (1 - b) ** 2.2 : 11 * a ** 2.4, roll: 0, sway: [0.012 * Math.sin(t * 9) * (1 - lift), 0.030 * thud - 0.012 * a * (1 - lift), 0.035 * Math.sin(t * 6.5) * Math.sin(Math.PI * go)], shut, old: t < DOWN, fresh: t >= end }; }
  return { low, over, x: way * (over ? -mix(0.62, 0, ramp(mid, end + UP * 0.6, t)) : mix(0, 0.62, ramp(DOWN * 0.7, mid, t) ** 1.4)), y: 0.030 * Math.abs(beat), roll: 0, sway: [0.006 * beat, 0.022 * thud + 0.007 * Math.abs(beat), 0.012 * beat], shut, old: t < DOWN, fresh: t >= end };
}
/** low（0〜1）を、箱の座標（m）に直す */
const lowOf = (k: number, aspect: number) => mix(-SLOT.y, halfOf(aspect) / aspect + 0.10, k);
