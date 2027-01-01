import { AdditiveBlending, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, Quaternion, ShaderMaterial, Vector3 } from 'three';
import afarPack from '../../../assets/models/zelda/afar.pack?url';
import slabPack from '../../../assets/models/zelda/slab.pack?url';
import stonesPack from '../../../assets/models/zelda/stones.pack?url';
import towerPack from '../../../assets/models/zelda/tower.pack?url';
import { onto } from '../sheet';
import { height } from './land';
import { light } from './look';
import { type Pieces, pieces } from './pieces';
import { BLUE, carved, inlay } from './stone';

const TOWER = 58;

/** 草原の石：1 つで・2 つ重なって・3 つ寄って・池の平らな石・丘の大岩 */
const STONES = [['lone'], ['pair'], ['heap'], ['perch'], ['boulder']];
/** 遺跡のモデルの中身は、石（stone）・光る溝（line）・文章の乗る面（face） */
export async function relics() {
  const [slab, tower, afar, stones] = await Promise.all([pieces(slabPack), pieces(towerPack), pieces(afarPack), pieces(stonesPack, STONES, 4)]);
  return { slab, tower, afar, stones };
}
export type Relics = Awaited<ReturnType<typeof relics>>;

/** 空へのびる、細い光の柱。行ったことのある場所のしるし */
export function pillar(tall: number, r: number) {
  const ray = new Mesh(new CylinderGeometry(r, r, tall, 12, 1, true).translate(0, tall / 2, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { ...light, power: { value: 0 }, tone: { value: BLUE }, tall: { value: tall } },
    vertexShader: 'varying vec3 vN, vV; varying float vY; void main() { vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); vY = position.y; gl_Position = projectionMatrix * w; }',
    fragmentShader: 'uniform float power, time, veil, tall; uniform vec3 tone; varying vec3 vN, vV; varying float vY; void main() { float core = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(tone * core * power * (1.0 - veil) * smoothstep(tall, tall * 0.07, vY) * (0.75 + 0.25 * sin(vY * 0.12 - time * 5.0)), 1.0); }' }));
  ray.renderOrder = 8;
  return ray;
}
export const powerOf = (one: Mesh) => (one.material as ShaderMaterial).uniforms.power as { value: number };

/** 章の塔と、遠くに見える、ほかの塔。塔の線は、灯すまで橙で、灯すと、足もとから上へ青くなる */
export function towers(at: Vector3, others: [number, number][], { tower, afar }: Relics) {
  const all = new Group(), lit = { value: 0 }, distant = { value: 0 }, along = `vSpot.y / ${TOWER.toFixed(1)}`;
  const main = [new Mesh(tower.stone, carved({ along, lit, tones: ['#3d3e49', '#a39d97'], size: 13 })), new Mesh(tower.line, inlay({ along, lit, far: 1 }))];
  main.forEach(one => { one.position.copy(at); one.layers.enable(1); });
  const spots = others.map(([x, z]) => new Matrix4().compose(new Vector3(x, height(x, z) - 4, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.atan2(-x, -z)), new Vector3(1.7, 1.7, 1.7)));
  const far = [new InstancedMesh(afar.stone, carved({ along, lit: distant, tones: ['#2c2d39', '#6f6b70'], size: 13, keep: 0.42 }), spots.length), new InstancedMesh(afar.line, inlay({ along, lit: distant, far: 0.9 }), spots.length)];
  far.forEach(one => { spots.forEach((spot, i) => one.setMatrixAt(i, spot)); one.computeBoundingSphere(); });
  // 灯りきると、2 本の耳の間から、まっすぐ空へ光がのびる
  const ray = pillar(420, 0.55);
  ray.position.copy(at).y += 47;
  all.add(...main, ...far, ray);
  return { all, lit, distant, ray: powerOf(ray) };
}

/** 丘の上の、石の壁（scripts/scenes/make_ruins.py の slab）。面には、記事の一覧をぴったり重ねる（data-sheet） */
export const [WALL_W, WALL_H] = [8.9, 5.0];
/** 光は、両方の足もとから柱を上り、横の石を通って、真ん中の目に集まる */
const WALL_RUN = 'min(vSpot.y, 5.46) / 5.46 * 0.55 + (vSpot.y > 5.05 ? 0.45 * (1.0 - min(abs(vSpot.x), 4.97) / 4.97) : 0.0)';
export function wall(at: Vector3, face: number, { stone, line, face: front }: Pieces) {
  const all = new Group(), lit = { value: 0 }, run = { along: WALL_RUN, lit };
  all.add(new Mesh(stone, carved({ ...run, tones: ['#3a3b41', '#a7a29a'], size: 3.2 })), new Mesh(front, carved({ ...run, tones: ['#171b24', '#2a303c'], size: 4.4, quiet: true })), new Mesh(line, inlay(run))); all.position.copy(at); all.rotation.y = face;
  all.traverse(one => one.layers.enable(1));
  return { all, lit, sheet: onto(all, WALL_W, WALL_H, [0, WALL_H / 2, 0.0]) };
}
