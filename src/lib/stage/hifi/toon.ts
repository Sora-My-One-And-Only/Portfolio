import { BackSide, Color, DoubleSide, Matrix4, ShaderMaterial, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { SUNLIT } from '../sunlit';
import { INK, rgb } from './paint';

const v3 = (hex: string) => new Vector3(...rgb(hex));
/** 拍に合わせた、のび縮み：打った瞬間にのび、ゆれて収まり、次の拍の前に、少し縮んで構える */
const BEATS = `
uniform float beat;
float hit(float x) { float f = fract(x); return smoothstep(0.0, 0.07, f) * exp(-f * 4.6) * cos(f * 8.0) - 0.30 * smoothstep(0.76, 0.98, f) * (1.0 - smoothstep(0.98, 1.0, f)); }
// 街の建物と客席だけが持つ：真ん中（x, z）・のび縮みの強さ・遅れ（拍）
attribute vec4 hop;
// 客席を伝わる波：始まった所（x, z）・いまの半径・高さ
uniform vec4 swell;
vec3 dance(vec3 p) { if (hop.z == 0.0) return p; float w = (distance(hop.xy, swell.xy) - swell.z) / 0.9; float h = hit(beat - hop.w); p.xz = hop.xy + (p.xz - hop.xy) * (1.0 - hop.z * 0.45 * h); p.y *= 1.0 + hop.z * h; p.y += swell.w * exp(-w * w); p.x += p.y * p.y * hop.z * 0.05 * sin((beat - hop.w) * 3.14159); return p; }`;
/** 1 色だけの街：明るさから、青い濃淡を選び直す。heart は、本当の色が戻っている所の真ん中と半径 */
const TONE = `
uniform float mono; uniform vec3 monoA, monoB, monoC, haze; uniform vec4 heart; uniform vec2 mist;
float blue(vec3 at) { return mono * smoothstep(heart.w - 0.6, heart.w, distance(at, heart.xyz)); }
vec3 ramp(vec3 c) { float l = dot(c, vec3(0.30, 0.59, 0.11)); return l < 0.5 ? mix(monoA, monoB, l * 2.0) : mix(monoB, monoC, l * 2.0 - 1.0); }
// 遠くは、段を付けて、空の色へ
vec3 far(vec3 c, float deep) { float k = clamp((deep - mist.x) / mist.y, 0.0, 1.0); return mix(c, haze, floor(k * 5.0 + 0.5) / 5.0 * 0.86); }`;

export function toonAir() {
  const sun = { value: new Vector3(-0.45, 0.72, 0.62).normalize() };
  return {
    sun, sunWay: sun, shadeMap: { value: null as Texture | null }, shadeView: { value: new Matrix4() }, shadeOn: { value: 0 },
    /** 網点の間隔（画素）・線の太さ（画素）・描いている枠の大きさ（画素） */ pitch: { value: 7 }, line: { value: 2.4 }, frame: { value: new Vector2(1, 1) }, beat: { value: 0 }, swell: { value: new Vector4(0, 0, 0, 0) },
    mono: { value: 0 }, monoA: { value: v3('#0f5fa6') }, monoB: { value: v3('#46b9e4') }, monoC: { value: v3('#d9f6fd') }, monoInk: { value: v3('#0e5796') }, haze: { value: v3('#bfeefa') }, mist: { value: new Vector2(1e4, 1) }, heart: { value: new Vector4(0, 0, 0, -1) },
    /** 縁の光（色と強さ）・陰の深さ（夜の場面で、日なたも陰へ寄せる） */ rim: { value: new Vector4(1, 1, 1, 0) }, night: { value: 0 }, tint: { value: new Color(1, 1, 1) },
  };
}
export type Air = ReturnType<typeof toonAir>;

/** 漫画の塗り：日なたと陰の 2 色だけ。境目は網点でつなぎ、照りは白いくっきりした形にする */
export function toons(air: Air) {
  const fill = new ShaderMaterial({
    uniforms: air, side: DoubleSide,
    vertexShader: `${BEATS} attribute vec3 dark, feel; varying vec3 vLit, vDark, vFeel, vWay, vAt; varying float vDeep;
      void main() { vec4 at = modelMatrix * vec4(dance(position), 1.0); vAt = at.xyz; vWay = mat3(modelMatrix) * normal; vLit = color; vDark = dark; vFeel = feel; vec4 eye = viewMatrix * at; vDeep = -eye.z; gl_Position = projectionMatrix * eye; }`,
    fragmentShader: `uniform vec3 sun, tint; uniform float pitch, night; uniform vec4 rim; varying vec3 vLit, vDark, vFeel, vWay, vAt; varying float vDeep; ${SUNLIT} ${TONE}
      void main() {
        vec3 n = normalize(vWay); if (!gl_FrontFacing) n = -n; vec3 eye = normalize(cameraPosition - vAt); float glow = step(0.5, vFeel.y);
        float light = dot(n, sun) * 0.5 + 0.5; light = min(light, mix(0.36, 1.0, sunlit(vAt))) - night;
        // 45 度に傾けた網点。陰が深くなるほど点が太り、つながって、逆に明るい点が残る
        vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / pitch * 6.2832; float grid = 0.5 + 0.25 * (cos(g.x) + cos(g.y)), k = smoothstep(0.42, 0.63, light), soft = 1.15 / pitch, shade = smoothstep(-soft, soft, grid - k * (1.0 + 2.0 * soft) + soft);
        vec3 c = mix(mix(vLit, vDark, shade), vLit, glow);
        float shine = dot(n, normalize(sun + eye)), edge = fwidth(shine) + 0.0005, most = 1.0 - 0.020 * vFeel.x; c = mix(c, vec3(1.0), smoothstep(most - edge, most + edge, shine) * step(0.01, vFeel.x) * (1.0 - glow) * step(0.40, light));
        float side = 1.0 - abs(dot(n, eye)); c = mix(c, rim.rgb, smoothstep(0.62, 0.66, side) * step(0.0, dot(n, vec3(0.0, 0.8, 0.0)) + 0.15) * rim.a * (1.0 - glow));
        c = mix(c * tint, c, glow); c = mix(c, ramp(c), blue(vAt)); gl_FragColor = vec4(far(c, vDeep), 1.0);
      }`, vertexColors: true,
  });
  /** まわりの線：ひと回りふくらませた裏側。陰の側を太く、日なたの側を細くする（ペンで引いた線のように） */
  const hull = new ShaderMaterial({
    uniforms: air, side: BackSide,
    vertexShader: `${BEATS} attribute vec3 soft, feel; uniform vec2 frame; uniform vec3 sun; uniform float line; varying vec3 vAt; varying float vDeep;
      void main() { vec4 at = modelMatrix * vec4(dance(position), 1.0); vAt = at.xyz; vec3 way = normalize(mat3(modelMatrix) * soft); vec4 eye = viewMatrix * at; vDeep = -eye.z; gl_Position = projectionMatrix * eye; vec3 out_ = mat3(viewMatrix) * way; vec2 d = out_.xy / max(1e-4, length(out_.xy));
        float w = line * feel.z * mix(0.62, 1.42, smoothstep(-0.7, 0.6, -dot(way, sun))) * (0.86 + 0.2 * sin(dot(position, vec3(31.0, 23.0, 27.0)))); gl_Position.xy += d * w * 2.0 / frame * gl_Position.w; }`,
    fragmentShader: `uniform vec3 monoInk; varying vec3 vAt; varying float vDeep; ${TONE} void main() { gl_FragColor = vec4(far(mix(vec3(${INK.join(', ')}), monoInk, blue(vAt)), vDeep), 1.0); }`,
  });
  /** 折れ目の線：いつもこちらを向く、細い帯 */
  const line = new ShaderMaterial({
    uniforms: air, side: DoubleSide,
    vertexShader: `${BEATS} attribute vec3 along; attribute float side; uniform vec2 frame; uniform float line; varying vec3 vAt; varying float vDeep;
      void main() { vec4 at = modelMatrix * vec4(dance(position), 1.0), to = modelMatrix * vec4(dance(position + along * 0.02), 1.0); vAt = at.xyz; vec4 eye = viewMatrix * at, next = viewMatrix * to; vDeep = -eye.z; eye.xyz *= 0.9965; next.xyz *= 0.9965; gl_Position = projectionMatrix * eye; vec4 q = projectionMatrix * next; vec2 d = (q.xy / q.w - gl_Position.xy / gl_Position.w) * frame; d = length(d) > 1e-5 ? normalize(d) : vec2(1.0, 0.0); gl_Position.xy += vec2(-d.y, d.x) * side * line * 0.52 / frame * gl_Position.w; }`,
    fragmentShader: `uniform vec3 monoInk; varying vec3 vAt; varying float vDeep; ${TONE} void main() { gl_FragColor = vec4(far(mix(vec3(${INK.join(', ')}), monoInk, blue(vAt)), vDeep), 1.0); }`,
  });
  return { fill, hull, line, all: [fill, hull, line], drop() { [fill, hull, line].forEach(one => one.dispose()); } };
}
export type Toon = ReturnType<typeof toons>;
