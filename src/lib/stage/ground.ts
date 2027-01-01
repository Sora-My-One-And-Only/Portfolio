import { compactGraphics } from '../graphics';
import { Color, Mesh, MeshStandardMaterial, PlaneGeometry, Vector2, type Vector3Tuple } from 'three';
import { tiled } from './load';
import { cloudy } from './noise';

const all = import.meta.glob<string>('../../assets/surfaces/*.webp', { eager: true, query: '?url', import: 'default' });
const mobile = import.meta.glob<string>('../../assets/compact/surfaces/*.webp', { eager: true, query: '?url', import: 'default' });
const lite = compactGraphics();
const art = (name: string) => (lite ? mobile[`../../assets/compact/surfaces/${name}.webp`] : null) ?? all[`../../assets/surfaces/${name}.webp`];

export interface Skin { tint?: string; rough?: number; bump?: number }

/** くり返し貼る質感（scripts/make-stage-textures.py）。くり返しが目につかないよう、ずらした 2 枚を、大きなむらで混ぜる */
export async function surface(name: string, { tint = '#fff', rough = 1, bump = 1 }: Skin = {}) {
  if (lite) {
    const map = await tiled(art(name + '-diff'), true);
    return new MeshStandardMaterial({ map, roughness: rough, color: new Color(tint) });
  }
  const [map, normalMap, roughnessMap] = await Promise.all([tiled(art(`${name}-diff`), true), tiled(art(`${name}-nor`), false), tiled(art(`${name}-rough`), false)]);
  const skin = new MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: rough, normalScale: new Vector2(bump, bump), color: new Color(tint) });
  skin.onBeforeCompile = shader => {
    shader.uniforms.sGrain = { value: cloudy() };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform mediump sampler3D sGrain;')
      .replace('#include <map_fragment>', `float sMix = smoothstep(0.42, 0.58, texture(sGrain, vec3(vMapUv * 0.031, 0.3)).r);
  vec4 sTone = mix(texture2D(map, vMapUv), texture2D(map, vMapUv.yx * 0.83 + 0.37), sMix);
  sTone.rgb *= 0.78 + 0.44 * texture(sGrain, vec3(vMapUv * 0.017, 0.7)).r;
  diffuseColor *= sTone;`)
      .replace('#include <normal_fragment_maps>', '#ifdef USE_NORMALMAP_TANGENTSPACE\n  vec3 mapN = mix(texture2D(normalMap, vNormalMapUv), texture2D(normalMap, vNormalMapUv.yx * 0.83 + 0.37).yxzw, sMix).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN);\n#endif');
  };
  skin.customProgramCacheKey = () => 'surface';
  return skin;
}

/** 起伏のある地面。height は、場所ごとの高さ（m）。tile は、絵 1 枚が覆う幅（m） */
export function ground(skin: MeshStandardMaterial, { at = [0, 0, 0], size, cells = 160, tile = 3, height = () => 0 }: { at?: Vector3Tuple; size: [number, number]; cells?: number; tile?: number; height?: (x: number, z: number) => number }) {
  const shape = new PlaneGeometry(...size, cells, Math.round(cells * size[1] / size[0])).rotateX(-Math.PI / 2);
  const [spots, uv] = [shape.getAttribute('position'), shape.getAttribute('uv')];
  for (let i = 0; i < spots.count; i++) {
    const [x, z] = [spots.getX(i) + at[0], spots.getZ(i) + at[2]];
    spots.setY(i, height(x, z));
    uv.setXY(i, x / tile, -z / tile);
  }
  shape.computeVertexNormals();
  const land = new Mesh(shape, skin);
  land.position.set(...at);
  land.receiveShadow = true;
  return land;
}
