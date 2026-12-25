import { DataTexture, EquirectangularReflectionMapping, Scene, type Material, type PerspectiveCamera, type PMREMGenerator, type ShaderMaterial, type WebGLRenderer } from 'three';
import { BloomEffect, EffectPass, RenderPass, type EffectComposer, type Pass } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import type { GradeEffect } from './grade';
import type { RaysPass } from './rays';
import type { Set3D } from './stage';

/** 描いた場面に重ねる仕上げ（陰り・光の筋・光のにじみ・色）を、順に並べる。場面は、入るときに composer.setMainScene で渡す */
export function layer(composer: EffectComposer, camera: PerspectiveCamera, { shade: dark, bloom }: Set3D, grade: GradeEffect, rays: RaysPass | null, extra: Pass | undefined, light: boolean) {
  const blank = new Scene();
  let shade: N8AOPostPass | undefined;
  composer.addPass(new RenderPass(blank, camera));
  if (dark && !light) {
    shade = new N8AOPostPass(blank, camera, 4, 4);
    Object.assign(shade.configuration, { aoRadius: dark.radius, intensity: dark.power, distanceFalloff: 1, halfRes: true, aoSamples: 8, denoiseSamples: 4, denoiseRadius: 8, transparencyAware: false });
    shade.autoDetectTransparency = false;
    if (dark.least) {
      // 細かい葉のふちでは、面の向きを読みまちがえて、1 画素だけ真っ黒になる。そのときは、陰りに底を付ける
      const skin = (shade as unknown as { effectCompositerQuad: { material: ShaderMaterial } }).effectCompositerQuad.material;
      skin.fragmentShader = skin.fragmentShader.replace('if (aoTones > 0.0)', `finalAo = max(finalAo, ${dark.least.toFixed(2)});\n        if (aoTones > 0.0)`);
    }
    composer.addPass(shade);
  }
  if (extra) composer.addPass(extra);
  if (rays) composer.addPass(rays);
  composer.addPass(new EffectPass(camera, new BloomEffect({ mipmapBlur: true, intensity: bloom?.power ?? 0.5, luminanceThreshold: bloom?.edge ?? 1, luminanceSmoothing: 0.4, radius: 0.72 }), grade));
  return shade;
}

/** 描く代わりに、描くのに使うプログラムの組み立てだけを頼み、裏でできあがるのを待つ。描くときに組み立てると、1 つ終わるごとに待たされて、入った瞬間に半秒ほど止まる */
export async function practice(renderer: WebGLRenderer, draw: () => void) {
  const { render } = renderer, skins = new Set<Material>();
  renderer.render = (scene, camera) => { for (const skin of renderer.compile(scene, camera)) skins.add(skin); };
  try { draw(); } finally { renderer.render = render; }
  const built = (skin: Material) => (renderer.properties.get(skin) as { currentProgram?: { isReady: () => boolean } }).currentProgram?.isReady() ?? true;
  while (![...skins].every(built)) await new Promise(done => setTimeout(done, 10));
}

/** 空の絵から、まわりを照らす光を作るときのもの。絵が届く前に頼んでおく */
export const practiceSky = (renderer: WebGLRenderer, maker: PMREMGenerator) => practice(renderer, () => {
  const blank = new DataTexture(null, 1024, 512);
  blank.mapping = EquirectangularReflectionMapping;
  maker.fromEquirectangular(blank).dispose();
});
