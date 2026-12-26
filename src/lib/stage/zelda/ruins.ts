import { AdditiveBlending, BoxGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, Quaternion, ShaderMaterial, Vector2, Vector3 } from 'three';
import { onto } from '../sheet';
import { part, rock, weld } from '../forge';
import { dice, height } from './land';
import { light } from './look';
import { BLUE, starStone } from './stone';

const [STONE, STONE_2, PALE] = ['#4a4b52', '#3c3d45', '#8f8a80'];
export const TOWER = 58;

/** 塔：石の輪を積み上げた、太い幹。いちばん上に、うさぎの耳の形の、2 本の羽根が立つ */
function towerShape() {
  const turned = (points: number[][], sides = 8) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), sides), ring = (r: number, y: number, h: number) => part(turned([[r * 0.8, y], [r, y + h * 0.18], [r, y + h * 0.82], [r * 0.8, y + h]]), STONE);
  const ear = (s: number) => { const one = turned([[0, 0], [1.1, 0.6], [1.75, 4.4], [1.65, 8.6], [0.95, 11.6], [0, 12.6]], 7); return part(one, STONE_2, { at: [s * 2.0, TOWER - 13.5, 0], turn: [0, 0.4, s * -0.20], size: [1, 1, 0.42] }); };
  return weld([
    part(turned([[0, -4], [7.4, -4], [7.0, 1.6], [5.6, 2.4], [5.2, 5.2], [0, 5.2]]), STONE_2), part(turned([[4.1, 5], [3.4, 11], [3.05, 24], [3.2, 36], [3.9, 42], [0, 42]]), STONE),
    ring(4.7, 9.4, 1.5), ring(4.1, 17.6, 1.2), ring(4.0, 27, 1.2), ring(4.9, 36.4, 1.5), part(turned([[0, 41.4], [5.4, 42.6], [6.6, 44.2], [6.4, 45.2], [0, 45.0]]), STONE_2), ear(-1), ear(1),
    ...Array.from({ length: 8 }, (_, i) => part(new BoxGeometry(0.7, 5.4, 1.5), STONE_2, { at: [Math.cos(i * 0.785 + 0.39) * 5.7, 2.6, Math.sin(i * 0.785 + 0.39) * 5.7], turn: [0, -(i * 0.785 + 0.39), 0.20] })),
  ]);
}
/** 空へのびる、細い光の柱。行ったことのある場所のしるし */
export function pillar(tall: number, r: number) {
  const ray = new Mesh(new CylinderGeometry(r, r, tall, 12, 1, true).translate(0, tall / 2, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...light, power: { value: 0 }, tone: { value: BLUE }, tall: { value: tall } },
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main() { vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); vY = position.y; gl_Position = projectionMatrix * w; }',
    fragmentShader: 'uniform float power, time, veil, tall; uniform vec3 tone; varying vec3 vN, vV; varying float vY; void main() { float core = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(tone * core * power * (1.0 - veil) * smoothstep(tall, tall * 0.07, vY) * (0.75 + 0.25 * sin(vY * 0.12 - time * 5.0)), 1.0); }' }));
  ray.renderOrder = 8;
  return ray;
}
export const powerOf = (one: Mesh) => (one.material as ShaderMaterial).uniforms.power as { value: number };

const TOWER_MAP = 'float a = atan(vSpot.x, vSpot.z); q = vec2(a * 2.55 + 40.0, vSpot.y * 0.36); show = step(abs(n.y), 0.6);';

/** 章の塔と、遠くに見える、ほかの塔。塔の線は、灯すまで橙で、灯すと、足もとから上へ青くなる */
export function towers(at: Vector3, others: [number, number][]) {
  const all = new Group(), shape = towerShape(), lit = { value: 0 }, distant = { value: 0 }, main = new Mesh(shape, starStone({ map: TOWER_MAP, tall: TOWER, lit }));
  main.position.copy(at); main.layers.enable(1);
  const far = new InstancedMesh(shape, starStone({ map: TOWER_MAP, tall: TOWER, lit: distant, glow: 5 }), others.length), m = new Matrix4(), turn = new Quaternion();
  others.forEach(([x, z], i) => far.setMatrixAt(i, m.compose(new Vector3(x, height(x, z) - 4, z), turn.setFromAxisAngle(new Vector3(0, 1, 0), i), new Vector3(1.7, 1.7, 1.7))));
  far.computeBoundingSphere();
  // 灯りきると、いちばん上から、まっすぐ空へ光がのびる
  const ray = pillar(420, 0.55);
  ray.position.copy(at).y += TOWER - 2; 
  all.add(main, far, ray);
  return { all, lit, distant, ray: powerOf(ray) };
}

/** 丘の上の、石の壁。面には、記事の一覧をぴったり重ねる（data-sheet） */
export const [WALL_W, WALL_H] = [8.9, 5.0];
export function wall(at: Vector3, face: number) {
  const all = new Group(), lit = { value: 0 };
  const slab = weld([
    part(new BoxGeometry(WALL_W + 0.5, WALL_H + 1.5, 0.55), '#33373d', { at: [0, WALL_H / 2 - 0.35, -0.30] }),
    ...[-1, 1].map(s => part(new BoxGeometry(0.62, WALL_H + 1.9, 0.95), STONE, { at: [s * (WALL_W / 2 + 0.46), WALL_H / 2 - 0.30, -0.25] })),
    part(new BoxGeometry(WALL_W + 1.9, 0.46, 1.05), STONE, { at: [0, WALL_H + 0.52, -0.25] }), part(new BoxGeometry(WALL_W + 1.2, 0.30, 0.80), STONE_2, { at: [0, WALL_H + 0.88, -0.28] }),
  ]);
  const face_ = new Mesh(slab, starStone({ map: 'q = vSpot.xy * 0.62 + 3.0; show = step(0.6, n.z * 0.0 + abs(vSpot.z + 0.25) * 2.2) * step(5.05, abs(vSpot.x) + step(5.05, vSpot.y) * 9.0) ;', tall: WALL_H + 1, lit, glow: 0.8 }));
  const rubble = new Mesh(weld(Array.from({ length: 16 }, (_, i) => part(rock(i + 20, 1, 0.75), i % 3 ? PALE : '#75716a', { at: [(dice(i, 1, 91) - 0.5) * (WALL_W + 5), -0.1, -0.4 + dice(i, 2, 91) * 1.5 + (Math.abs(dice(i, 1, 91) - 0.5) < 0.42 ? -1.6 : 0)], turn: [i, i * 2, 0], size: 0.18 + dice(i, 3, 91) ** 2 * 0.7 }))), starStone({ map: 'show = 0.0;', tall: 9, lit }));
  all.add(face_, rubble); all.position.copy(at); all.rotation.y = face;
  all.traverse(one => one.layers.enable(1));
  return { all, lit, sheet: onto(all, WALL_W, WALL_H, [0, WALL_H / 2, 0.0]) };
}
