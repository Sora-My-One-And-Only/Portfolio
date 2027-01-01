import { compactGraphics } from '../../graphics';
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, FrontSide, Group, IcosahedronGeometry, Matrix4, Mesh, Quaternion, ShaderMaterial, SphereGeometry, Vector3, type Object3D } from 'three';
import { isMesh, model } from '../load';

export interface Planet { body: Group; radius: number; /** 太陽のほうの向き。星ごとに、画面の上の太陽の場所から決める */ sun: Vector3; act?: (clock: number) => void; /** 大気の光の強さ */ air?: { value: number } }

export const UP = new Vector3(0, 1, 0);
/** でたらめな向き */
export const anyway = (random: () => number, into = new Vector3()) => into.set(random() - 0.5, random() - 0.5, random() - 0.5).normalize();

/** 彫って彩色した星（scripts/scenes/make_planets.py）を開く。半径 1 で入っているので、R 倍する */
export async function carved(url: string, R: number) {
  const ball = await model(url);
  ball.scale.setScalar(R);
  ball.updateMatrixWorld(true);
  return ball;
}

/** 星の表面の点と、その面の向きを、まとめて取り出す（木や小屋を立てる場所を選ぶため） */
export function skin(ball: Object3D) {
  const spots: { at: Vector3; way: Vector3; flat: number }[] = [];
  ball.traverse(one => {
    if (!isMesh(one)) return;
    const [at, face] = [one.geometry.getAttribute('position'), one.geometry.getAttribute('normal')], turn = new Quaternion().setFromRotationMatrix(one.matrixWorld.clone().extractRotation(one.matrixWorld)), n = new Vector3();
    // 岩や木の候補を選ぶだけなので、縮小版は表面の全頂点をベクトルに展開しない。
    const step = compactGraphics() ? Math.max(1, Math.floor(at.count / 3800)) : 1;
    for (let i = 0; i < at.count; i += step) {
      const spot = new Vector3().fromBufferAttribute(at, i).applyMatrix4(one.matrixWorld), way = spot.clone().normalize();
      spots.push({ at: spot, way, flat: n.fromBufferAttribute(face, i).applyQuaternion(turn).normalize().dot(way) });
    }
  });
  return spots;
}

/** 星の表面に、物を立てる。turn は、その場での向き */
export function stand(thing: Object3D, at: Vector3, turn = 0) {
  thing.position.copy(at);
  thing.quaternion.setFromUnitVectors(UP, at.clone().normalize()).multiply(new Quaternion().setFromAxisAngle(UP, turn));
  return thing;
}

/** 星の表面に、正面を toward へ向けて立てる。turn は、そこからひねる角度 */
export function front(thing: Object3D, at: Vector3, toward: Vector3, turn = 0) {
  const up = at.clone().normalize(), z = toward.clone().addScaledVector(up, -toward.dot(up)).normalize();
  thing.position.copy(at);
  thing.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(up, z), up, z)).multiply(new Quaternion().setFromAxisAngle(UP, turn));
  return thing;
}

/** 角のある小石。輪や、割れた殻のかけらに使う */
export function pebble(random: () => number, detail = 1): BufferGeometry {
  const shape = new IcosahedronGeometry(1, detail), at = shape.getAttribute('position'), moved = new Map<string, number>(), spots: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const key = [at.getX(i), at.getY(i), at.getZ(i)].map(v => v.toFixed(3)).join();
    if (!moved.has(key)) moved.set(key, 1 - (0.5 * random() - 0.18) / detail);
    const k = moved.get(key)!;
    spots.push(at.getX(i) * k, at.getY(i) * k, at.getZ(i) * k);
  }
  const made = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(spots, 3));
  made.computeVertexNormals();
  return made;
}

/** 星を包む大気。縁ほど濃く、太陽の側だけが光る。sun は、星と同じ入れ物を渡す */
export function halo(radius: number, color: string, sun: Vector3, { thick = 1.08, power = 1.3, tight = 3 } = {}) {
  const shell = new Mesh(new SphereGeometry(radius * thick, 64, 40), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: FrontSide, blending: AdditiveBlending,
    uniforms: { hue: { value: new Color(color) }, power: { value: power }, edge: { value: Math.sqrt(1 - 1 / thick ** 2) }, sun: { value: sun } },
    // MSAA で細い三角形の外へ補間すると内積が 1 を超え、光が白く弾ける。覆われた位置で補間し、余弦の範囲も守る。
    vertexShader: 'centroid varying vec3 n, v; void main() { vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); v = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    // 星の輪郭（edge）でいちばん濃く、外へ向かって消える
    fragmentShader: `centroid varying vec3 n, v; uniform vec3 hue, sun; uniform float edge, power; void main() {
  float f = clamp(dot(n, v), 0.0, 1.0);
  float a = f < edge ? smoothstep(0.0, edge, f) : pow((1.0 - f) / (1.0 - edge), ${tight.toFixed(1)});
  gl_FragColor = vec4(hue * power * a * a * smoothstep(-0.45, 0.6, dot(n, sun)), 1.0); }`,
  }));
  shell.renderOrder = 5;
  shell.layers.set(1);
  return shell;
}
