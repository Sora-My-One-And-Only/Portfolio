import { compactGraphics } from '../../graphics';
import { BufferGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, MeshStandardMaterial, PointLight, Quaternion, Vector2, Vector3 } from 'three';
import source from '../../../assets/models/outer/geode.pack?url';
import { seeded } from '../leaves';
import { anyway, carved, halo, pebble, skin, UP, type Planet } from './planet';

/** 口の向き（make_planets.py の MOUTHS を、y が上の向きに直したもの） */
const MOUTHS = [[0.62, 0.28, 0.74], [-0.80, -0.10, 0.42], [-0.20, 0.35, -0.90]].map(way => new Vector3(...way).normalize());

/** 晶洞の星：青い岩の板が割れて、中から、琥珀色の結晶の群れが光る。割れた板のかけらが、口のまわりに浮かぶ */
export async function geode(light: boolean): Promise<Planet> {
  const R = 10, sun = new Vector3(0, 0, 1), random = seeded(17), shell = await carved(source, R), body = new Group().add(shell);
  // 結晶：六角の柱の先がとがる。面ごとに光り方が変わるよう、角を立てる
  const gem = new LatheGeometry([[0, 0], [0.80, 0], [1, 0.62], [0.62, 0.86], [0, 1]].map(([x, y]) => new Vector2(x, y)), 6).toNonIndexed() as BufferGeometry;
  gem.computeVertexNormals();
  // 結晶は、割れた口の底にだけ生える
  const floor = skin(shell).filter(({ at }) => at.length() < R * 0.70), many = compactGraphics() ? 80 : light ? 150 : 270;
  const gems = new InstancedMesh(gem, new MeshStandardMaterial({ color: '#ffb84f', emissive: '#ff7f1f', emissiveIntensity: 0.65, roughness: 0.22, flatShading: true }), many);
  const [seat, turn, spin, n, aim] = [new Matrix4(), new Quaternion(), new Quaternion(), new Vector3(), new Vector3()];
  for (let i = 0; i < many; i++) {
    const { at, way } = floor[Math.floor(random() * floor.length)], thick = 0.22 + 0.50 * random() ** 2, tall = thick * (3 + 3.2 * random());
    aim.copy(way).addScaledVector(anyway(random), 0.42).normalize();
    gems.setMatrixAt(i, seat.compose(at, turn.setFromUnitVectors(UP, aim).multiply(spin.setFromAxisAngle(UP, random() * 6)), new Vector3(thick, tall, thick)));
  }
  body.add(gems);
  for (const way of MOUTHS) {
    const glow = new PointLight('#ff9a3c', 60, 10, 1.6);
    glow.position.copy(way).multiplyScalar(R * 0.86);
    body.add(glow);
  }
  const chip = new InstancedMesh(pebble(random), new MeshStandardMaterial({ color: '#6d80b4', roughness: 0.95, flatShading: true }), 54), bits = new Group().add(chip);
  for (let i = 0; i < 54; i++) {
    n.copy(MOUTHS[i % 3]).addScaledVector(anyway(random, aim), 0.85).normalize();
    const s = 0.16 + 0.75 * random() ** 3;
    chip.setMatrixAt(i, seat.compose(n.clone().multiplyScalar(R * (1.12 + 0.34 * random())), turn.setFromUnitVectors(UP, anyway(random)), new Vector3(s, s * 0.42, s * 1.2)));
  }
  body.add(bits, halo(R, '#8fa6e0', sun, { thick: 1.07, power: 0.7 }));
  return { body, radius: R, sun, act: clock => { body.rotation.y = -0.9 + 0.30 * Math.sin(clock * 0.07); body.rotation.z = 0.12; bits.rotation.y = 0.05 * Math.sin(clock * 0.2); } };
}
