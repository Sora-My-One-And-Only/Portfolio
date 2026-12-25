import { MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Object3D, type Texture } from 'three';
import { isMesh, model, tiled } from './load';
import { cloudy } from './noise';

const all = import.meta.glob<string>('../../assets/surfaces/*.webp', { eager: true, query: '?url', import: 'default' });
const opened = new Map<string, Promise<Texture>>();

/** 同じ絵は、世界の中で 1 回だけ開く */
function art(name: string) {
  const url = all[`../../assets/surfaces/${name}.webp`];
  if (!opened.has(name)) opened.set(name, url ? tiled(url, name.endsWith('-diff')) : Promise.reject(new Error(`${name}: src/assets/surfaces/ にない`)));
  return opened.get(name)!;
}

/** 頂点の明るさは、1 より明るい部品も残せるよう、暗めに書き出してある（scripts/scenes/heap.py） */
const ROOM = 1.25;

/**
 * 自分で組んだ建物や道具（scripts/scenes/heap.py）に、くり返しの質感を着せる。
 * 質感の名前は「絵の名前#使い道」。大きな壁で、同じ絵の並びが目につかないよう、広いむらで明るさを変える
 */
export async function clad(root: Object3D) {
  const skins = new Set<MeshStandardMaterial>();
  root.traverse(one => { if (isMesh(one)) skins.add(one.material); });
  await Promise.all([...skins].map(async skin => {
    const [name, use] = skin.name.split('#');
    skin.color.multiplyScalar(ROOM);
    if (use === undefined) return;
    const bump = (skin.userData.bump as number | undefined) ?? 1;
    const [map, normalMap, roughnessMap] = await Promise.all(['diff', 'nor', 'rough'].map(kind => art(`${name}-${kind}`)));
    for (const one of [map, normalMap, roughnessMap]) one.wrapS = one.wrapT = RepeatWrapping;
    map.colorSpace = SRGBColorSpace;
    Object.assign(skin, { map, normalMap, roughnessMap });
    // 絵の縦は、下向きに数える（glTF の決まり）ので、凹凸の縦を裏返す
    skin.normalScale.set(bump, -bump);
    skin.onBeforeCompile = shader => {
      shader.uniforms.cGrain = { value: cloudy() };
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform mediump sampler3D cGrain;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= 0.80 + 0.40 * texture(cGrain, vec3(vMapUv * 0.021, 0.7)).r;');
    };
    skin.customProgramCacheKey = () => 'clad';
    skin.needsUpdate = true;
  }));
  return root;
}

/** モデルを開いて、質感まで着せる */
export const built = async (url: string) => clad(await model(url));
