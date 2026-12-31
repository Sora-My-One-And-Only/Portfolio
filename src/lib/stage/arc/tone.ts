import { AdditiveBlending, BufferAttribute, BufferGeometry, DirectionalLight, HemisphereLight, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Scene, ShaderMaterial, type Vector3Tuple, Vector4 } from 'three';
import { page, PAGE } from './ground';

/** 印刷の色：ふつう・橙の 2 色刷り・青の 2 色刷り */
export type Duo = 0 | 1 | 2;
export interface Print { duo?: Duo; /** 見えるのは、この章の中だけ */ chapter: number; /** 円の中だけに見せる。sun は、下半分だけが円で切れる */ inside?: 'sun' | 'ring'; /** 灯り。影も付かない */ lamp?: boolean; rough?: number; /** 遠くほど、地平の空の色にかすむ強さ（1 単位ごと） */ haze?: number }

export const CUT = `${PAGE}
uniform vec4 print;
vec3 duotone(float l, bool hot) { l = pow(clamp(l, 0.0, 1.0), 0.86); vec3 a = vec3(0.075, 0.030, 0.130), b = hot ? vec3(0.72, 0.105, 0.085) : vec3(0.115, 0.125, 0.56), c = hot ? vec3(1.0, 0.43, 0.075) : vec3(0.125, 0.56, 0.93), d = hot ? vec3(1.0, 0.86, 0.52) : vec3(0.78, 0.97, 1.0); return l < 0.30 ? mix(a, b, l / 0.30) : l < 0.66 ? mix(b, c, (l - 0.30) / 0.36) : mix(c, d, (l - 0.66) / 0.34); }
/** この章の中だけを残す。丸い窓の中のものは、円でも切る */
float cutout(vec2 p) {
  int n = int(print.x + 0.5); float hair = leaf.x / leaf.z, keep = n > 0 ? smoothstep(-hair, hair, brim(n, p.x) - p.y) : 1.0; if (n < 5) keep *= smoothstep(-hair, hair, p.y - brim(n + 1, p.x));
  if (print.z > 1.5) keep *= smoothstep(hair, -hair, length(p - ring.xy) - ring.z); else if (print.z > 0.5 && p.y < sun.y) keep *= smoothstep(hair, -hair, length(p - sun.xy) - sun.z); return keep;
}`;
const sheet = ({ duo = 0, chapter, inside, haze = 0 }: Print) => ({ value: new Vector4(chapter, duo, inside === 'ring' ? 2 : inside === 'sun' ? 1 : 0, haze) });
/** どの材料にも、章の境目の円弧と丸い窓で切る仕事と、2 色刷りを足す。元の材料は 1 度だけ組み立て、数値（own）だけを替えて使い回すので、うさぎが何羽いても、シェーダーは増えない */
export function printed<M extends Material>(look: M, { duo = 0, chapter, inside, haze = 0 }: Print, own: Record<string, { value: unknown }> = {}): M {
  const one = look.clone() as M, key = `arc-${look.customProgramCacheKey()}`, print = sheet({ chapter, duo, inside, haze }); one.alphaToCoverage = !one.transparent;
  one.onBeforeCompile = (shader, renderer) => {
    look.onBeforeCompile(shader, renderer); Object.assign(shader.uniforms, page, own, { print });
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `${CUT}\nvoid main() {\n  vec2 leafAt = paper(); float leafIn = cutout(leafAt); if (leafIn <= 0.0) discard;`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>${one.transparent ? '\n  gl_FragColor.a = clamp(max(gl_FragColor.a, dot(gl_FragColor.rgb, vec3(0.36)) - 0.10), 0.0, 1.0);' : ''}`)
      // 明るすぎる所は、白く飛ばさずに、なだらかに抑える
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(0.60)) + 0.40 * (1.0 - exp(-max(gl_FragColor.rgb - 0.60, 0.0) / 0.40));')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
  if (print.y > 0.5) gl_FragColor.rgb = duotone(dot(gl_FragColor.rgb, vec3(0.30, 0.59, 0.11)), print.y < 1.5);
  if (print.w > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.565, 0.225), 1.0 - exp(-max(0.0, 1.0 / gl_FragCoord.w - 26.0) * print.w));
  if (print.z > 0.5 && print.z < 1.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.085, 0.036, 0.165), 0.80 * smoothstep(-0.30, -1.02, (leafAt.y - sun.y) / sun.z));
  gl_FragColor.a *= leafIn;`);
  };
  one.customProgramCacheKey = () => key; return one;
}
const plain = [false, true].map(lamp => { const one = lamp ? new MeshBasicMaterial({ vertexColors: true }) : new MeshStandardMaterial({ vertexColors: true, metalness: 0 }); one.customProgramCacheKey = () => `gel-${lamp}`; return one; });
/** 色だけの、つやのない面と、灯り。色は頂点が持つ */
export function gel({ lamp = false, rough = 0.62, ...print }: Print) { const one = printed(plain[+lamp], print); if (one instanceof MeshStandardMaterial) one.roughness = rough; return one; }
/** 影を落とし、影を受ける 1 つの形 */
export function solid(shape: BufferGeometry, skin: Material) { const one = new Mesh(shape, skin); one.castShadow = one.receiveShadow = skin instanceof MeshStandardMaterial; return one; }

/** 灯りのまわりの、やわらかいにじみ。どのカメラもまっすぐ前を見るので、いつも正面を向く */
export function halos(list: { at: Vector3Tuple; size: number; hue: string; power?: number }[], print: Print) {
  const shape = new BufferGeometry(), raw = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), fill = (many: number, each: (one: (typeof list)[number], corner: number) => number[]) => new BufferAttribute(new Float32Array(list.flatMap(one => [0, 1, 2, 3].flatMap(i => each(one, i)))), many);
  shape.setAttribute('position', fill(3, one => one.at)); shape.setAttribute('corner', fill(3, ({ size }, i) => [i % 2 ? 1 : -1, i > 1 ? 1 : -1, size])); shape.setAttribute('hue', fill(3, ({ hue, power = 0.5 }) => raw(hue).map(c => c * power))); shape.setIndex(list.flatMap((_, i) => [0, 1, 2, 1, 3, 2].map(k => i * 4 + k)));
  const one = new Mesh(shape, new ShaderMaterial({ uniforms: { ...page, print: sheet(print), much: { value: 1 } }, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: 'attribute vec3 corner, hue; varying vec2 vC; varying vec3 vHue; void main() { vec4 e = modelViewMatrix * vec4(position, 1.0); e.xy += corner.xy * corner.z * length(modelMatrix[0].xyz); vC = corner.xy; vHue = hue; gl_Position = projectionMatrix * e; }', fragmentShader: `${CUT}\nuniform float much; varying vec2 vC; varying vec3 vHue; void main() { float k = max(0.0, 1.0 - length(vC)), keep = cutout(paper()); if (keep <= 0.0) discard; gl_FragColor = vec4(vHue * much * keep * (0.35 * k * k + 0.65 * pow(k, 5.0)), 1.0); }` })); one.frustumCulled = false; one.renderOrder = 5; return one;
}
/** どの場面も、同じ数の明かり（数が変わると、材質の組み立て直しで画面が止まる）：左上の暖かい光・右うしろの青・左うしろの橙・空の照り返し */
export function lamps(scene: Scene, { key = '#ffeccf', power = 2.7, from = [-4.5, 6, 9] as [number, number, number], cold = '#3fa4ff', hot = '#ff6a24', rim = 3.4, sky = '#a58fe0', earth = '#38163c', fill = 1.25, reach = 6 } = {}) {
  const sun = new DirectionalLight(key, power), blue = new DirectionalLight(cold, rim), orange = new DirectionalLight(hot, rim * 0.8), air = new HemisphereLight(sky, earth, fill), eye = sun.shadow.camera;
  sun.position.set(...from); blue.position.set(7, 2.6, -5.5); orange.position.set(-7, 1.4, -5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.022; sun.shadow.radius = 4;
  [eye.left, eye.right, eye.top, eye.bottom, eye.near, eye.far] = [-reach, reach, reach, -reach, 1, 30]; scene.add(sun, sun.target, blue, blue.target, orange, orange.target, air);
  return { sun, blue, orange };
}
