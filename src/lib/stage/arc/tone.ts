import { DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, type BufferGeometry, type Scene, Vector3 } from 'three';
import { page, PAGE } from './ground';

/** 印刷の色：ふつう・橙の 2 色刷り・青の 2 色刷り */
export type Duo = 0 | 1 | 2;
export interface Print { duo?: Duo; /** 見えるのは、この章の中だけ */ chapter: number; /** 円の中だけに見せる。sun は、下半分だけが円で切れる */ inside?: 'sun' | 'ring'; /** 灯り。影も付かない */ lamp?: boolean; rough?: number }

const HEAD = `${PAGE}
uniform vec3 print;
vec3 duotone(float l, bool hot) { l = pow(clamp(l, 0.0, 1.0), 0.86); vec3 a = vec3(0.075, 0.030, 0.130), b = hot ? vec3(0.72, 0.105, 0.085) : vec3(0.115, 0.125, 0.56), c = hot ? vec3(1.0, 0.43, 0.075) : vec3(0.125, 0.56, 0.93), d = hot ? vec3(1.0, 0.86, 0.52) : vec3(0.78, 0.97, 1.0); return l < 0.30 ? mix(a, b, l / 0.30) : l < 0.66 ? mix(b, c, (l - 0.30) / 0.36) : mix(c, d, (l - 0.66) / 0.34); }
/** この章の中だけを残す。丸い窓の中のものは、円でも切る */
float cutout(vec2 p) {
  int n = int(print.x + 0.5); float hair = leaf.x / leaf.z, keep = n > 0 ? smoothstep(-hair, hair, brim(n, p.x) - p.y) : 1.0; if (n < 5) keep *= smoothstep(-hair, hair, p.y - brim(n + 1, p.x));
  if (print.z > 1.5) keep *= smoothstep(hair, -hair, length(p - ring.xy) - ring.z); else if (print.z > 0.5 && p.y < sun.y) keep *= smoothstep(hair, -hair, length(p - sun.xy) - sun.z); return keep;
}`;
/** 色は頂点が持つ。どの材質も、章の境目の円弧と、丸い窓で、きれいに切れる（違いは数値で渡し、組み立てるシェーダーは 2 種類だけにする） */
export function gel({ duo = 0, chapter, inside, lamp = false, rough = 0.62 }: Print) {
  const one = lamp ? new MeshBasicMaterial({ vertexColors: true }) : new MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 }), print = { value: new Vector3(chapter, duo, inside === 'ring' ? 2 : inside === 'sun' ? 1 : 0) };
  one.alphaToCoverage = true;
  one.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, page, { print });
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${HEAD}\nvoid main() {\n  vec2 spot = paper(); float keep = cutout(spot); if (keep <= 0.0) discard;`).replace('#include <dithering_fragment>', `#include <dithering_fragment>
  if (print.y > 0.5) gl_FragColor.rgb = duotone(dot(gl_FragColor.rgb, vec3(0.30, 0.59, 0.11)), print.y < 1.5);
  if (print.z > 0.5 && print.z < 1.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.085, 0.036, 0.165), 0.80 * smoothstep(-0.30, -1.02, (spot.y - sun.y) / sun.z));
  gl_FragColor.a = keep;`);
  };
  one.customProgramCacheKey = () => `arc-${lamp}`;
  return one;
}
/** 影を落とし、影を受ける 1 つの形 */
export function solid(shape: BufferGeometry, skin: ReturnType<typeof gel>) { const one = new Mesh(shape, skin); one.castShadow = one.receiveShadow = skin instanceof MeshStandardMaterial; return one; }

/** どの場面も、同じ数の明かり（数が変わると、材質の組み立て直しで画面が止まる）：左上の暖かい光・右うしろの青・左うしろの橙・空の照り返し */
export function lamps(scene: Scene, { key = '#ffeccf', power = 2.7, from = [-4.5, 6, 9] as [number, number, number], cold = '#3fa4ff', hot = '#ff6a24', rim = 3.4, sky = '#a58fe0', earth = '#38163c', fill = 1.25, reach = 6 } = {}) {
  const sun = new DirectionalLight(key, power), blue = new DirectionalLight(cold, rim), orange = new DirectionalLight(hot, rim * 0.8), air = new HemisphereLight(sky, earth, fill), eye = sun.shadow.camera;
  sun.position.set(...from); blue.position.set(7, 2.6, -5.5); orange.position.set(-7, 1.4, -5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.022; sun.shadow.radius = 4;
  [eye.left, eye.right, eye.top, eye.bottom, eye.near, eye.far] = [-reach, reach, reach, -reach, 1, 30]; scene.add(sun, sun.target, blue, blue.target, orange, orange.target, air);
  return { sun, blue, orange };
}
