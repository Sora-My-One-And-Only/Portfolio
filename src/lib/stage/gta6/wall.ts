import { type Mesh, PerspectiveCamera, PlaneGeometry, Mesh as Solid, Scene, ShaderMaterial } from 'three';
import { raw } from '../raw';
import { palm } from './studio';

/** 色の壁：下の色・影の色・影を落とす椰子の場所（横・縦・大きさ）。文章の升の id ごと */
const WALLS: Record<string, [string, string, number, number, number]> = {
  words: ['#5a1f92', '#4a157d', 0.97, -0.10, 1.25], about: ['#c21f7c', '#a51569', 0.95, 0.20, 1.05], works: ['#0b7a80', '#08666d', 0.90, 0.30, 0.9], reads: ['#ffc65c', '#f7af47', 0.93, 0.15, 1.0], mail: ['#4f2596', '#3f1a7f', 0.90, 0.25, 1.05],
};
const flat = () => new ShaderMaterial({ depthTest: false, depthWrite: false, side: 2, uniforms: { ink: { value: raw('#000000') } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.0); }' });
/** 夕日が、椰子の影を、色の壁に落としている */
export function wall() {
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.1, 60), ground = flat(), shade = flat(), back = new Solid(new PlaneGeometry(80, 80), ground), tree = palm(2, { tall: 5.4, lean: 0.9, dark: 0.6 }); back.position.z = -3; back.renderOrder = -2; tree.all.traverse(one => { if ((one as Mesh).isMesh) (one as Mesh).material = shade; }); scene.add(back, tree.all); camera.position.set(0, 0, 10);
  return { scene, camera, has: (id: string) => id in WALLS, tick(id: string, aspect: number, time: number) {
    const [a, b, x, y, size] = WALLS[id], half = Math.tan(Math.PI / 12) * 10; ground.uniforms.ink.value.copy(raw(a)); shade.uniforms.ink.value.copy(raw(b)); camera.aspect = aspect; camera.updateProjectionMatrix();
    const k = size * Math.min(1.25, 0.55 + aspect * 0.22); tree.all.scale.setScalar(k); tree.all.position.set((x * 2 - 1) * half * aspect - 0.9 * k, (1 - y * 2) * half - 5.4 * k, 0); tree.all.rotation.z = 0.10; tree.sway(time, 1.6);
  } };
}
