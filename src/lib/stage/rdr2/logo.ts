import { CanvasTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector4, type WebGLRenderer } from 'three';
import { air, BASE } from './print';

/** 標志の絵を写す間隔（標志は、毎秒 30 コマ） */
const EVERY = 1 / 30;
/** 表紙の標志を、空と山のあいだに立てる。標志そのものは、画面の部品（WorldMark）が動かし続けていて、ここでは、その画布を写すだけ */
export function logo() {
  const uniforms = { ...air, map: { value: null as CanvasTexture | null }, at: { value: new Vector4() } }, scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1); let [source, wait]: [HTMLCanvasElement | null, number] = [null, 0];
  const one = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ uniforms, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'uniform vec4 at; varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4((at.xy + uv * at.zw) * 2.0 - 1.0, 0.0, 1.0); }', fragmentShader: `${BASE}uniform sampler2D map; varying vec2 vUv; void main() { vec4 c = texture2D(map, vUv); gl_FragColor = vec4(eyed(c.rgb), c.a); }` })); one.frustumCulled = false; scene.add(one);
  return {
    /** x・y（左下が原点）・幅・高さは、描く所の割合 */
    paint(renderer: WebGLRenderer, canvas: HTMLCanvasElement | null, dt: number, x: number, y: number, w: number, h: number) {
      if (!canvas || canvas.width < 2) return;
      if (canvas !== source) { uniforms.map.value?.dispose(); source = canvas; const map = new CanvasTexture(canvas); map.generateMipmaps = false; map.minFilter = map.magFilter = LinearFilter; uniforms.map.value = map; wait = 0; }
      wait -= dt; if (wait <= 0) { uniforms.map.value!.needsUpdate = true; wait = EVERY; }
      uniforms.at.value.set(x, y, w, h); renderer.render(scene, camera);
    },
    drop() { uniforms.map.value?.dispose(); one.geometry.dispose(); (one.material as ShaderMaterial).dispose(); },
  };
}
