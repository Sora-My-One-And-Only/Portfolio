import { Color, InstancedMesh, Matrix4, Quaternion, ShaderChunk, Vector3, type Vector4, type BufferGeometry, type MeshStandardMaterial, type Object3D } from 'three';
import { isMesh } from './load';

/** 風の時計。1 コマごとに wind.value を進めると、草も葉もいっしょに揺れる */
export const wind = { value: 0 };

/** 葉の色。much が 0 なら色を掛けるだけ、1 なら濃淡だけを残して染め直す（緑の葉を、そのまま紅葉や枯れ草にできる）。季節で変えるときは、同じ入れ物を分け合う */
export interface Dye { colour: { value: Color }; much: { value: number } }
export const dye = (colour = '#ffffff', much = 0): Dye => ({ colour: { value: new Color(colour) }, much: { value: much } });

/** 葉の見た目。through は、光の透け方。pull は、1 点へ吸いよせる風（場所の x と z・強さ・届く広さ（m）。強さが負なら、押しのける） */
export interface Look { through?: number; sway?: number; upright?: number; skin?: Dye; pull?: { value: Vector4 } }

/** うすい物を透けて、裏から抜けてくる光を足す。tint は、透けた光の色と強さ（GLSL の vec3） */
export const letThrough = (fragment: string, tint: string) => fragment.replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replaceAll(/RE_Direct\( directLight[^;]+;/g,
  `$& reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * ${tint} * saturate(0.35 - 0.65 * dot(geometryNormal, directLight.direction));`));

/** 光を透かす葉にする。逆光で、葉が内側から光って見える。sway は、根もとから 1 m 上での揺れ幅（m）。0 なら揺らさない */
export function leafy(material: MeshStandardMaterial, { through = 0.7, sway = 0.12, upright = 0.55, skin = dye(), pull }: Look = {}) {
  material.roughness = 1;
  material.metalness = 0;
  material.roughnessMap = material.metalnessMap = null;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { wind, leafDye: skin.colour, leafMuch: skin.much, ...(pull && { leafPull: pull }) });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float wind;${pull ? ' uniform vec4 leafPull;' : ''}`)
      // 法線を少し上へ起こすと、薄い葉でも、群れとして、なめらかに日を受ける
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nobjectNormal = normalize(mix(objectNormal, vec3(0.0, 1.0, 0.0), ${upright.toFixed(2)}));`)
      .replace('#include <project_vertex>', `vec4 grown = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  grown = instanceMatrix * grown;
#endif
  vec4 stand = modelMatrix * grown;
#ifdef USE_INSTANCING
  float lift = max(0.0, stand.y - (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).y);
#else
  float lift = 0.6;
#endif
  float gust = 0.55 + 0.45 * sin(wind * 0.7 - stand.x * 0.35 + stand.z * 0.22);
  stand.xz += ${sway.toFixed(3)} * lift * lift / (0.35 + lift) * gust * vec2(sin(wind * 2.1 + stand.x * 1.9 + stand.z * 1.3), 0.6 * sin(wind * 1.7 + stand.z * 2.3));${pull ? `
  vec2 draw = leafPull.xy - stand.xz; float away = length(draw);
  float bent = leafPull.z * exp(-away * away / (leafPull.w * leafPull.w)) * (1.0 + 0.3 * sin(wind * 13.0 - away * 2.6)) * lift * lift / (0.35 + lift);
  stand.xz += draw / max(away, 0.4) * bent; stand.y -= abs(bent) * 0.35;` : ''}
  vec4 mvPosition = viewMatrix * stand;
  gl_Position = projectionMatrix * mvPosition;`);
    shader.fragmentShader = letThrough(shader.fragmentShader, `vec3(0.95, 1.0, 0.45) * ${(through / Math.PI).toFixed(4)}`)
      .replace('#include <common>', '#include <common>\nuniform vec3 leafDye; uniform float leafMuch;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))) * 3.2, leafMuch) * leafDye;');
  };
  // 影の大きさは、揺らさない形のままでよい（影は描き直さないため）
  material.customProgramCacheKey = () => `leafy ${through} ${sway} ${upright}${pull ? ' pull' : ''}`;
  return material;
}

/** 小さな草の層。水面の映りこみには描かない（見分けがつかないわりに、いちばん重いため） */
export const SMALL = 1;
const CHUNK = 9;

export interface Patch { x: number; y: number; z: number; size: number; turn?: number; lean?: number }

/** 植物のモデル（形違いが何本も入っている）を、与えた場所にばらまく。1 種類の形につき、描くのは 1 回 */
export function plant(source: Object3D, spots: Patch[], random: () => number, look?: Look) {
  const kinds: { shape: BufferGeometry; skin: MeshStandardMaterial; base: Matrix4 }[] = [];
  source.updateMatrixWorld(true);
  source.traverse(one => {
    if (!isMesh(one)) return;
    // 並べて置いてある見本を、原点に戻す
    const base = new Matrix4().extractRotation(one.matrixWorld);
    const scale = new Vector3().setFromMatrixScale(one.matrixWorld);
    base.scale(scale);
    one.geometry.computeBoundingBox();
    const middle = one.geometry.boundingBox!.getCenter(new Vector3()).applyMatrix4(base);
    const foot = one.geometry.boundingBox!.clone().applyMatrix4(base).min.y;
    base.premultiply(new Matrix4().makeTranslation(-middle.x, -foot, -middle.z));
    kinds.push({ shape: one.geometry, skin: one.material, base });
  });
  const skins = new Map(kinds.map(({ skin }) => [skin, leafy(skin.clone(), look)]));
  // 奥行き CHUNK ごとに分けておくと、画面の外の分は描かずに済む
  const lots = new Map<string, Patch[]>();
  for (const spot of spots) {
    const lot = `${Math.floor(random() * kinds.length)} ${Math.floor(spot.x / CHUNK)} ${Math.floor(spot.z / CHUNK)}`;
    const group = lots.get(lot);
    if (group) group.push(spot); else lots.set(lot, [spot]);
  }
  const [at, turn, size, up, tilt] = [new Vector3(), new Quaternion(), new Vector3(), new Vector3(0, 1, 0), new Quaternion()];
  return [...lots].map(([lot, spots]) => {
    const { shape, skin, base } = kinds[parseInt(lot)];
    const many = new InstancedMesh(shape, skins.get(skin)!, spots.length);
    spots.forEach((spot, k) => {
      turn.setFromAxisAngle(up, spot.turn ?? random() * Math.PI * 2);
      const angle = random() * Math.PI * 2, lean = spot.lean ?? 0.16;
      tilt.setFromAxisAngle(at.set(Math.cos(angle), 0, Math.sin(angle)), random() * lean);
      const one = new Matrix4().compose(at.set(spot.x, spot.y - 0.02 * spot.size, spot.z), turn.premultiply(tilt), size.setScalar(spot.size * (0.75 + random() * 0.5)));
      many.setMatrixAt(k, one.multiply(base));
    });
    many.castShadow = many.receiveShadow = true;
    many.computeBoundingSphere();
    many.layers.set(SMALL);
    return many;
  });
}

/** いつ開いても同じ並びになる乱数 */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = a + 0x6d2b79f5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
