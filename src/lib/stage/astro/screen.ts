import { SceneTextureLoader } from '../scene-textures';
import { ShaderMaterial, SRGBColorSpace, Vector2, type Texture } from 'three';

const loader = new SceneTextureLoader(), kept = new Map<string, Texture>();
/** 絵を読む。1 度読んだものは、使い回す */
export function picture(url: string) {
  let one = kept.get(url);
  if (!one) { one = loader.load(url); one.colorSpace = SRGBColorSpace; one.anisotropy = 8; kept.set(url, one); }
  return one;
}

/**
 * 灯りの点でできた画面。lit が 0 なら眠った目、1 へ近づくほど、点が真ん中から広がって、1 枚の絵になる。
 * 絵がそろったあとは、点の跡も反射も残さず、もとの色のまま見せる
 */
export function screen(aspect: number, cells: number) {
  const skin = new ShaderMaterial({
    transparent: true, toneMapped: false,
    uniforms: { map: { value: null }, lit: { value: 0 }, awake: { value: 0 }, clock: { value: 0 }, aspect: { value: aspect }, grid: { value: new Vector2(cells, Math.round(cells / aspect)) }, ready: { value: 0 } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 at; uniform sampler2D map; uniform float lit, awake, clock, aspect, ready; uniform vec2 grid;
      void main() {
        vec2 size = vec2(aspect, 1.0), p = (at - 0.5) * size, q = abs(p) - size * 0.5 + 0.075;
        float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.075;
        vec2 cell = (floor(at * grid) + 0.5) / grid, dot2 = (fract(at * grid) - 0.5) * 2.0, c = (cell - 0.5) * size;
        float k = clamp(lit * ready * 2.3 - length(c) / length(size) * 2.4, 0.0, 1.0), r = k * 1.55;
        vec3 image = texture2D(map, mix(cell, at, smoothstep(0.7, 1.0, k))).rgb;
        // 眠っている間は、目を閉じている。指すと、開ける
        vec2 e = vec2(abs(c.x) - 0.21, c.y);
        float eye = pow(abs(e.x) / 0.085, 2.6) + pow(abs(e.y) / mix(0.014, 0.125, awake), 2.6) < 1.0 ? 1.0 : 0.0;
        float spot = smoothstep(0.86, 0.5, length(dot2));
        vec3 dark = vec3(0.0012, 0.0018, 0.009) + vec3(0.002, 0.006, 0.035) * spot + vec3(0.02, 0.46, 1.0) * eye * spot * (1.0 - smoothstep(0.0, 0.2, lit)) * 1.1;
        vec3 color = mix(dark, image * (1.0 + 0.7 * (1.0 - k)), smoothstep(r, r - 0.3, length(dot2)));
        gl_FragColor = vec4(color, smoothstep(0.004, -0.004, edge));
        #include <colorspace_fragment>
      }`,
  });
  return {
    skin,
    show(map: Texture | null) { skin.uniforms.map.value = map; },
    tick(lit: number, awake: number, clock: number) { const u = skin.uniforms; u.lit.value = lit; u.awake.value = awake; u.clock.value = clock; u.ready.value = u.map.value?.image?.naturalWidth || u.map.value?.image?.width ? 1 : 0; },
  };
}
