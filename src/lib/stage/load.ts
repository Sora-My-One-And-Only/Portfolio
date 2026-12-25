import { BufferAttribute, FrontSide, Mesh, SRGBColorSpace, Texture, type Group, type MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader, type GLTFParser } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const LINEAR = { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' } as const;

/** 絵を、本体の止まらない所で開く。小さな絵は、ビルドのときに data: の URL になり、fetch ではサイトの CSP（connect-src）に止められるので、img で開く */
export async function picture(url: string) {
  if (url.startsWith('data:')) {
    const image = new Image();
    image.src = url;
    await image.decode();
    return createImageBitmap(image, LINEAR);
  }
  return createImageBitmap(await (await fetch(url)).blob(), LINEAR);
}

/**
 * モデルの中の絵を、blob: の URL を通さずに開く。GLTFLoader のふつうの読み方は、サイトの CSP（connect-src）で止まるため。
 * 名前は、もともと入っている webp の読み手と同じにする（違う名前だと、あちらが先に blob: で開こうとして、色のないモデルになる）
 */
const inside = (parser: GLTFParser) => ({
  name: 'EXT_texture_webp',
  loadTexture(index: number) {
    const { json } = parser;
    const { source, extensions } = json.textures[index];
    const image = json.images[extensions?.EXT_texture_webp?.source ?? source];
    return parser.getDependency('bufferView', image.bufferView).then(async (bytes: ArrayBuffer) => {
      const texture = new Texture(await createImageBitmap(new Blob([bytes], { type: image.mimeType }), LINEAR));
      texture.flipY = false;
      texture.wrapS = texture.wrapT = 1000;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      parser.associations.set(texture, { textures: index });
      return texture;
    });
  },
});

const loader = new GLTFLoader().register(inside as unknown as Parameters<GLTFLoader['register']>[0]);

/** scripts/pack-models.mjs で縮めたモデルを開く */
export async function model(url: string): Promise<Group> {
  const packed = (await fetch(url)).body!.pipeThrough(new DecompressionStream('gzip'));
  const { scene } = await loader.parseAsync(await new Response(packed).arrayBuffer(), '');
  scene.traverse(one => {
    if (!isMesh(one)) return;
    one.castShadow = one.receiveShadow = true;
    const { material } = one;
    // 透ける葉は、重なる順を気にしなくてよい「切り抜き」にする。縁は、4 倍の細かさでならす
    if (material.map && (material.transparent || material.alphaTest)) {
      Object.assign(material, { transparent: false, alphaTest: 0.4, alphaToCoverage: true, depthWrite: true });
    }
    if (material.shadowSide === null) material.shadowSide = material.side === FrontSide ? FrontSide : null;
  });
  return scene;
}

export const isMesh = (one: Object3D): one is Mesh<Mesh['geometry'], MeshStandardMaterial> => one instanceof Mesh && !Array.isArray(one.material);

/** 縮めたモデルの形は、整数に丸めてある。頂点をシェーダーで動かす物と、たくさん並べる物は、置いてある向きと大きさも掛けて、ふつうの数（m）に戻してから使う */
export function solid(one: Mesh) {
  one.updateWorldMatrix(true, false);
  const shape = one.geometry.clone();
  for (const name of ['position', 'normal']) {
    const from = shape.getAttribute(name), flat = new Float32Array(from.count * 3);
    for (let i = 0; i < from.count; i++) flat.set([from.getX(i), from.getY(i), from.getZ(i)], i * 3);
    shape.setAttribute(name, new BufferAttribute(flat, 3));
  }
  return shape.applyMatrix4(one.matrixWorld);
}

/** まわりを照らす光 */
export const surroundings = (url: string) => new HDRLoader().loadAsync(url);

/** くり返し貼る絵。colour は、色の絵か（凹凸や荒さの絵は、数字のまま読む） */
export async function tiled(url: string, colour: boolean, repeat = 1) {
  const texture = new Texture(await picture(url));
  texture.wrapS = texture.wrapT = 1000;
  texture.repeat.setScalar(repeat);
  texture.anisotropy = 8;
  if (colour) texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
