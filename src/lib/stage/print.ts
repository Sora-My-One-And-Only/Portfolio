import { type Camera, Color, type Scene, SRGBColorSpace, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { practice } from './practice';

const linear = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), encode = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
/** print の前に、その質感のプログラムを、裏で組み立てておく（描く瞬間に組み立てると、そのたびに画面が止まる） */
export const primed = (renderer: WebGLRenderer, scene: Scene, camera: Camera) => practice(renderer, () => {
  const target = new WebGLRenderTarget(4, 4, { samples: 4, colorSpace: SRGBColorSpace });
  renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); target.dispose();
});
/** 模型を 1 回だけ描いて、地の透けた絵として取り出す。画面の部品（画布）に貼る小物や、ページの切り替えで駆けぬけるものに使う */
export function print(renderer: WebGLRenderer, scene: Scene, camera: Camera, wide: number, high: number) {
  const canvas = document.createElement('canvas');
  canvas.width = wide; canvas.height = high;
  canvas.getContext('2d')!.putImageData(impression(renderer, scene, camera, wide, high), 0, 0);
  return canvas;
}

export function impression(renderer: WebGLRenderer, scene: Scene, camera: Camera, wide: number, high: number) {
  const target = new WebGLRenderTarget(wide, high, { samples: 4, colorSpace: SRGBColorSpace }), raw = new Uint8Array(wide * high * 4), ground = renderer.getClearColor(new Color()), alpha = renderer.getClearAlpha();
  renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(target, 0, 0, wide, high, raw); renderer.setRenderTarget(null); renderer.setClearColor(ground, alpha); target.dispose();
  // 読み出しは下の行から始まる。ふちの画素は、透けた分だけ暗くなっているので、もとの明るさへ戻す
  const paper = new ImageData(wide, high), out = paper.data;
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { const from = ((high - 1 - y) * wide + x) * 4, to = (y * wide + x) * 4, a = raw[from + 3]; for (let k = 0; k < 3; k++) out[to + k] = a && a < 255 ? encode(linear[raw[from + k]] * 255 / a) : raw[from + k]; out[to + 3] = a; }
  return paper;
}
