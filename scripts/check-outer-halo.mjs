// node scripts/check-outer-halo.mjs <Chrome の場所>。開発サーバーも外部の画像も不要。
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { openChrome } from './lib/chrome.mjs';

const bin = process.argv[2];
if (!bin) throw Error('Chrome の場所を渡してください');

// 本物の大気だけを黒い背景に描く。白・強さ 1 なら、縁は明るくても 1 を超えない。
function measure({ halo, HalfFloatType, DataUtils, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget }) {
  const renderer = new WebGLRenderer();
  const gl = renderer.getContext(), size = 256, pixels = new Uint16Array(size * size * 4);
  const camera = new PerspectiveCamera(40, 1, 0.1, 80);
  camera.layers.enable(1);
  const air = halo(1, '#ffffff', new Vector3(0, 1, 1).normalize(), { power: 1 });
  const scene = new Scene(), stars = Array.from({ length: 9 }, () => air.clone());
  scene.add(...stars);
  const results = [0, 4].map(samples => {
    const target = new WebGLRenderTarget(size, size, { type: HalfFloatType, samples });
    renderer.setRenderTarget(target);
    const actual = gl.getParameter(gl.SAMPLES);
    let peak = 0, dimmest = Infinity;
    for (let i = 0; i < 64; i++) {
      // 太陽系儀の小さな星と、手前に迫る星。画素の一部だけを覆う三角形を通す。
      stars.forEach((star, j) => {
        const t = i + j * 7, depth = 12 + (t % 45);
        star.position.set((j % 3 - 1) * 0.23 * depth + 0.1 * Math.sin(t), (Math.floor(j / 3) - 1) * 0.23 * depth, -depth);
        star.rotation.set(t * 0.13, t * 0.25, 0.4);
      });
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.readRenderTargetPixels(target, 0, 0, size, size, pixels);
      if (gl.getError() !== gl.NO_ERROR) throw Error('大気の読み取りに失敗');
      let brightest = 0;
      for (let j = 0; j < pixels.length; j += 4) brightest = Math.max(brightest, DataUtils.fromHalfFloat(pixels[j]));
      peak = Math.max(peak, brightest);
      dimmest = Math.min(dimmest, brightest);
    }
    target.dispose();
    return { samples, actual, peak, dimmest };
  });
  air.material.dispose();
  air.geometry.dispose();
  renderer.dispose();
  return results;
}

const { outputFiles } = buildSync({
  stdin: {
    contents: `import { halo } from './lib/stage/outer/planet';
      import { HalfFloatType, DataUtils, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
      window.stats = (${measure})({ halo, HalfFloatType, DataUtils, PerspectiveCamera, Scene, Vector3, WebGLRenderer, WebGLRenderTarget });`,
    resolveDir: 'src',
  },
  bundle: true, format: 'esm', minify: true, write: false,
});
const chrome = await openChrome(bin);
try {
  const rows = await chrome.run(outputFiles[0].text + '\nwindow.stats');
  for (const { samples, actual, peak, dimmest } of rows) {
    console.log({ samples, actual, peak, dimmest });
    assert.equal(actual, samples, '指定の MSAA で検証できない');
    assert.ok(dimmest > 0.25 && peak <= 1.01, '大気の消失または異常な発光');
  }
} finally {
  await chrome.close();
}
