import { Color, HalfFloatType, LinearMipmapLinearFilter, PlaneGeometry, ShaderMaterial, UniformsUtils, type Camera, type Scene, type WebGLRenderer } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export interface Water {
  size: [number, number];
  at: [number, number, number];
  /** 水の色と、濁り（0 で、底まで透ける） */
  deep: string;
  murk: number;
  /** 波の細かさと、映りこみの揺れ */
  ripple?: number;
  pixels?: number;
}

/** 景色が映る水面。もう一度、逆さから景色を描いて貼るので、1 つの場面に 1 枚だけ置く */
export function water({ size, at, deep, murk, ripple = 1, pixels = 900 }: Water) {
  const shader = {
    name: 'Water',
    uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, clock: { value: 0 },
      deep: { value: new Color(deep) }, fogColor: { value: new Color() }, fogDensity: { value: 0 },
    },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 seat; varying vec3 place;
#include <fog_pars_vertex>
void main() {
  seat = textureMatrix * vec4(position, 1.0);
  place = (modelMatrix * vec4(position, 1.0)).xyz;
  vec4 mvPosition = viewMatrix * vec4(place, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 deep; uniform float clock; varying vec4 seat; varying vec3 place;
#include <common>
#include <fog_pars_fragment>
float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + 1.0), f.x), f.y); }
float swell(vec2 p, vec3 keep) { return soft(p * 1.3 + vec2(clock * 0.21, clock * 0.13)) * 0.55 * keep.x + soft(p * 3.1 - vec2(clock * 0.27, -clock * 0.18)) * 0.3 * keep.y + soft(p * 7.3 + vec2(-clock * 0.3, clock * 0.42)) * 0.15 * keep.z; }
void main() {
  vec3 ray = place - cameraPosition;
  float far = length(ray);
  vec2 e = vec2(0.045, 0.0), dot_ = fwidth(place.xz);
  // 遠くでは、1 画素に波がいくつも入る。そのまま描くと、画素ごとにちがう所を映して、四角い粒になる。
  // 細かすぎる波は消して、消した分だけ、映りこみを縦に流す（ほんものの水面も、遠くほど縦に伸びて映る）
  vec3 keep = 1.0 - smoothstep(vec3(0.2), vec3(0.75), max(dot_.x, dot_.y) * vec3(1.3, 3.1, 7.3));
  float h = swell(place.xz, keep), steep = ${(0.052 * ripple).toFixed(4)} / (1.0 + far * 0.05), lost = steep * dot(1.0 - keep, vec3(0.36, 0.47, 0.55));
  vec2 slope = vec2(swell(place.xz + e.xy, keep) - h, swell(place.xz + e.yx, keep) - h) / e.x * steep;
  vec3 up = normalize(vec3(-slope.x, 1.0, -slope.y));
  vec3 way = ray / far;
  float face = saturate(dot(-way, up));
  float mirror = 0.03 + 0.97 * pow(1.0 - face, 5.0);
  mirror = mix(mirror, 1.0, 0.10);
  vec2 seen = seat.xy / seat.w + slope * vec2(0.55, 1.1);
  vec2 wide = max(abs(dFdx(seen)) + abs(dFdy(seen)), lost * vec2(1.4, 2.8));
  vec3 back = textureGrad(tDiffuse, seen, vec2(wide.x, 0.0), vec2(0.0, wide.y)).rgb;
  vec3 half_ = normalize(airSun.xyz - way);
  float keen = 1.0 / (1.0 + 1800.0 * lost * lost);
  vec3 lit = back + airGlow * pow(saturate(dot(up, half_)), 900.0 * keen) * 9.0 * keen;
  gl_FragColor = vec4(mix(deep, lit, mirror), mix(${murk.toFixed(3)}, 1.0, mirror));
  #include <fog_fragment>
}`,
  };
  const plane = new Reflector(new PlaneGeometry(...size), { textureWidth: pixels, textureHeight: pixels, clipBias: 0.002, multisample: 0, shader: { ...shader, uniforms: UniformsUtils.clone(shader.uniforms) } });
  const material = plane.material as ShaderMaterial;
  Object.assign(material, { transparent: true, fog: true, depthWrite: true });
  // 小さくした絵も持たせて、流す所ではそれを使う
  Object.assign(plane.getRenderTarget().texture, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, anisotropy: 8 });
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(...at);
  // 奥の水面が、手前の透ける物を消さないように、いちばん後に描く
  plane.renderOrder = 5;
  const draw = plane.onBeforeRender as unknown as (this: Reflector, renderer: WebGLRenderer, scene: Scene, camera: Camera) => void;
  let fresh = true;
  // 同じコマの中で、ほかの処理のためにもう一度描かれても、映りこみは作り直さない。時刻では比べない（動きを減らす設定では時刻が止まっていて、下見のときの、まだ物のそろわない映りこみが残ってしまう）
  plane.onBeforeRender = ((renderer: WebGLRenderer, scene: Scene, camera: Camera) => {
    if (!fresh) return;
    fresh = false;
    draw.call(plane, renderer, scene, camera);
  }) as unknown as typeof plane.onBeforeRender;
  return { plane, flow: (clock: number) => { material.uniforms.clock.value = clock; fresh = true; } };
}
