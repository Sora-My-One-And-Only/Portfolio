import { BackSide, LinearMipmapLinearFilter, Mesh, ShaderMaterial, SphereGeometry, Texture } from 'three';
import { AIR } from './air';
import { picture } from './load';

/** 空の絵（scripts/make-skies.py。上から 56% だけ）を読む */
export async function skyArt(url: string) {
  const texture = new Texture(await picture(url));
  texture.flipY = false;
  texture.wrapS = 1000;
  // 小さくした絵は、SKY_ART が、なだらかな青をならすのに使う
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 空の絵の、向き d の色（絵の値のまま）。
 * webp は、なだらかな青を 16 画素ごとの四角につぶす。画面では倍に伸び、明るさも広げるので、四角が見えてしまう。
 * だから、まわりの 8 か所のうち、ほとんど同じ色の所とだけ混ぜる。雲は色が離れているので混ざらず、縁に光の輪も出ない
 */
export const SKY_ART = `const vec2 AROUND[8] = vec2[8](vec2(1.0, 0.0), vec2(-1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, -1.0), vec2(0.7, 0.7), vec2(-0.7, 0.7), vec2(0.7, -0.7), vec2(-0.7, -0.7));
vec3 skyArt(sampler2D art, vec3 d) {
  vec2 q = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, min((0.5 - asin(clamp(d.y, -1.0, 1.0)) / 3.14159265) / 0.56, 0.998)), reach = 12.0 / vec2(textureSize(art, 0));
  vec3 here = textureLod(art, q, 0.0).rgb;
  vec4 sum = vec4(here, 1.0);
  for (int i = 0; i < 8; i++) {
    vec3 one = textureLod(art, q + reach * AROUND[i], 3.0).rgb, off = abs(one - here);
    sum += vec4(one, 1.0) * (1.0 - smoothstep(0.010, 0.022, max(off.r, max(off.g, off.b))));
  }
  return sum.rgb / sum.a;
}
`;

/** いちばん奥の丸天井。地平に近いほど、景色と同じ空気に沈み、太陽のまわりは光ににじむ */
export function skyDome() {
  const dome = new Mesh(new SphereGeometry(1, 48, 24), new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    uniforms: { art: { value: null }, power: { value: 1 }, turn: { value: 0 }, haze: { value: 0.8 }, disc: { value: 1 }, ...AIR },
    vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 way; uniform sampler2D art; uniform float power, turn, haze, disc; uniform vec3 airColor, airGlow; uniform vec4 airSun;
${SKY_ART}void main() {
  vec3 d = normalize(way), seen = d;
  float s = sin(turn), k = cos(turn);
  d.xz = vec2(k * d.x - s * d.z, s * d.x + k * d.z);
  vec3 c = pow(skyArt(art, d), vec3(2.4)) * 4.0 * power;
  float near = max(dot(seen, airSun.xyz), 0.0);
  c = mix(c, mix(airColor, airGlow, pow(near, airSun.w)), haze * exp(-max(seen.y, 0.0) * 5.5));
  c += disc * airGlow * (0.55 * pow(near, 14.0) + 1.6 * pow(near, 160.0) + 26.0 * smoothstep(0.99955, 0.99975, near));
  gl_FragColor = vec4(c, 1.0);
}`,
  }));
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  return dome;
}
