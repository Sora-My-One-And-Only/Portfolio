import { compactGraphics } from '../graphics';
import { MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Object3D, type Texture } from 'three';
import { isMesh, model, tiled } from './load';
import { cloudy } from './noise';

const all = import.meta.glob<string>('../../assets/surfaces/*.webp', { eager: true, query: '?url', import: 'default' });
const mobile = import.meta.glob<string>('../../assets/compact/surfaces/*.webp', { eager: true, query: '?url', import: 'default' });
const lite = typeof document === 'undefined' || compactGraphics();
const opened = new Map<string, Promise<Texture>>();

/** 同じ絵は、世界の中で 1 回だけ開く */
function art(name: string) {
  const url = (lite ? mobile[`../../assets/compact/surfaces/${name}.webp`] : null) ?? all[`../../assets/surfaces/${name}.webp`];
  if (!opened.has(name)) opened.set(name, url ? tiled(url, name.endsWith('-diff')) : Promise.reject(new Error(`${name}: src/assets/surfaces/ にない`)));
  return opened.get(name)!;
}

/** 頂点の明るさは、1 より明るい部品も残せるよう、暗めに書き出してある（scripts/scenes/heap.py） */
const ROOM = 1.25;

/**
 * はげて錆びた塗りの絵（scripts/make-last-surfaces.py）。塗りは灰色、さびは色付きで描いてあるので、着せる色は、灰色の所にだけ掛ける。
 * さびまで染めると、青い物では黒く、赤い物では塗りと見分けがつかなくなる。1 枚の絵を、ポストにも消火栓にも使い回せる
 */
const COAT = 'street_paint';
/** 絵の中の、塗りの明るさ（リニア）。掛けた色が、そのまま見えるように戻す */
const COAT_GREY = 0.39;
// 絵を掛ける前に、着せる色のほうを決めておく。あとから染めると、そのあいだに重なった苔や雪（weather.ts）まで染まる
const COAT_PAINT = `vec3 cArt = texture2D(map, vMapUv).rgb;
  float cHigh = max(cArt.r, max(cArt.g, cArt.b)), cLow = min(cArt.r, min(cArt.g, cArt.b));
  diffuseColor.rgb = mix(diffuseColor.rgb * ${(1 / COAT_GREY).toFixed(3)}, vec3(${ROOM.toFixed(3)}), smoothstep(0.18, 0.55, (cHigh - cLow) / max(cHigh, 0.001)));
  #include <map_fragment>`;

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
    if (lite) {
      // 携帯の遠景では壁や床の色を優先し、細かな凹凸と光沢は頂点の法線と素材の定数で表す。
      skin.map = await art(name + '-diff');
      skin.normalMap = skin.roughnessMap = null;
      // はげた塗りの絵は、塗りの所にだけ色を掛ける決まりなので、軽い画質でも同じ式を通す（そのまま掛けると、沈んで、さびまで染まる）
      if (name === COAT) {
        skin.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', COAT_PAINT); };
        skin.customProgramCacheKey = () => 'clad coat lite';
      }
      skin.needsUpdate = true;
      return;
    }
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
        .replace('#include <map_fragment>', `${name === COAT ? COAT_PAINT : '#include <map_fragment>'}\n  diffuseColor.rgb *= 0.80 + 0.40 * texture(cGrain, vec3(vMapUv * 0.021, 0.7)).r;`)
        // 綱の重なり目のような細い面では、画素の真ん中が面の外へはみ出し、頂点の明るさが 0 を下回って、黒い点がちらつく
        .replace('#include <color_fragment>', '#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n  diffuseColor *= max(vColor, 0.0);\n#endif');
    };
    skin.customProgramCacheKey = () => (name === COAT ? 'clad coat' : 'clad');
    skin.needsUpdate = true;
  }));
  return root;
}

/** モデルを開いて、質感まで着せる */
export const built = async (url: string) => clad(await model(url));
