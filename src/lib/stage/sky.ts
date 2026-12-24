import { BackSide, Mesh, ShaderMaterial, SphereGeometry, Texture } from 'three';
import { AIR } from './air';
import { picture } from './load';

/** 空の絵（scripts/make-skies.py。上から 56% だけ）を読む */
export async function skyArt(url: string) {
  const texture = new Texture(await picture(url));
  texture.flipY = false;
  texture.wrapS = 1000;
  texture.generateMipmaps = false;
  texture.minFilter = 1006;
  texture.needsUpdate = true;
  return texture;
}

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
void main() {
  vec3 d = normalize(way), seen = d;
  float s = sin(turn), k = cos(turn);
  d.xz = vec2(k * d.x - s * d.z, s * d.x + k * d.z);
  vec2 q = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, (0.5 - asin(clamp(d.y, -1.0, 1.0)) / 3.14159265) / 0.56);
  vec3 c = pow(textureLod(art, vec2(q.x, min(q.y, 0.998)), 0.0).rgb, vec3(2.4)) * 4.0 * power;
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
