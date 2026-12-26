import { FrontSide, ShaderMaterial, type Side } from 'three';
import { light, SKY } from './light';

/** 結晶ではないもの（城・崖・うさぎ・犬）の見た目。光は、結晶・月・朝日・手の火の 4 つ。手前の登場人物は、うしろ姿でも形と色が分かるように、縁の光（rim）を強くし、こちら側からも、かすかに照らす（fill） */
export const skin = ({ side = FrontSide as Side, flat = false, move = '', paint = '', head = '', uniforms = {}, thick = 1, clear = false, rim = 1, fill = 0 } = {}) => new ShaderMaterial({
  side, vertexColors: true, transparent: clear, uniforms: { ...light, ...uniforms },
  vertexShader: `uniform float time; ${head} varying vec3 vAt, vN, vTint, vRest; varying vec2 vUv; void main() { vec3 p = position, n = normal; vUv = uv; vTint = color; vRest = position; ${move} vec4 w = modelMatrix * vec4(p, 1.0); vAt = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `${SKY} ${head} varying vec3 vAt, vN, vTint, vRest; varying vec2 vUv;
void main() {
  vec3 n = ${flat ? 'normalize(cross(dFdx(vAt), dFdy(vAt)))' : 'normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0)'}, v = normalize(cameraPosition - vAt), base = vTint, add = vec3(0.0); float alpha = 1.0;
  ${paint}
  vec3 to = glowAt - vAt; float far = length(to); to /= far;
  vec3 tone = mix(vec3(0.30, 0.58, 0.95), fire, hot * 0.7) * glow * (1.0 - dawn) / (1.0 + far * far * 0.00045); float key = dot(n, to) * 0.5 + 0.5;
  vec3 c = base * (mix(vec3(0.020, 0.032, 0.056), vec3(0.34, 0.38, 0.46), dawn) * (0.65 + 0.35 * n.y) + tone * key * key * 0.95 + vec3(0.13, 0.19, 0.30) * max(0.0, dot(n, MOON)) * (1.0 - dawn) + vec3(1.9, 1.05, 0.55) * max(0.0, dot(n, normalize(SUN + vec3(0.0, 0.10, 0.0))) * 0.8 + 0.2) * dawn);
  // 向こうから来る光の、縁
  float edge = pow(1.0 - max(0.0, dot(n, v)), 3.0); c += (tone * 0.42 * max(0.0, dot(n, to) * 0.6 + 0.4) + vec3(1.5, 0.85, 0.45) * dawn * max(0.0, dot(n, SUN) * 0.5 + 0.5)) * edge * (0.35 + base) * ${rim.toFixed(1)};
  c += base * vec3(0.18, 0.22, 0.30) * ${fill.toFixed(2)} * (0.25 + 0.75 * max(0.0, dot(n, normalize(v + vec3(-0.8, 0.9, 0.0))))) * (1.0 - 0.7 * dawn);
  vec3 q = torch - vAt; float r = dot(q, q); c += base * vec3(1.0, 0.42, 0.12) * torchOn * max(0.0, dot(n, q) / sqrt(r) * 0.6 + 0.4) / (0.10 + r * 0.55);
  gl_FragColor = vec4(mist(c + add, vAt, ${thick.toFixed(2)}), alpha);
}`,
});
