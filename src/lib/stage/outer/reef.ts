import { compactGraphics } from '../../graphics';
import { BufferGeometry, CatmullRomCurve3, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import source from '../../../assets/models/outer/reef.pack?url';
import { seeded } from '../leaves';
import { anyway, carved, halo, skin, UP, type Planet } from './planet';

/** 枝分かれした、先の丸い珊瑚。高さは、およそ 1 */
function coral(random: () => number) {
  const lite = compactGraphics();
  const parts: BufferGeometry[] = [];
  const grow = (from: Vector3, way: Vector3, long: number, thick: number, left: number) => {
    const bend = way.clone().addScaledVector(anyway(random), 0.35).normalize(), end = from.clone().addScaledVector(bend, long);
    const line = new CatmullRomCurve3([from, from.clone().addScaledVector(way, long * 0.5), end]);
    parts.push(new TubeGeometry(line, lite ? 2 : 3, thick, lite ? 4 : 6), new SphereGeometry(thick * 1.12, lite ? 4 : 6, lite ? 3 : 5).translate(end.x, end.y, end.z));
    if (left) for (let i = 0; i < 2 + Math.round(random()); i++) grow(end, bend.clone().addScaledVector(anyway(random), 0.85).setY(Math.abs(bend.y) + 0.25).normalize(), long * 0.76, thick * 0.82, left - 1);
  };
  grow(new Vector3(0, -0.05, 0), new Vector3(0, 1, 0), 0.40, 0.085, 2);
  return mergeGeometries(parts);
}

/** 珊瑚の星：干上がった海の底。まるい水たまりが青緑に光り、そのあいだに、薔薇色や紫の珊瑚が立つ */
export async function reef(light: boolean): Promise<Planet> {
  const R = 10, sun = new Vector3(0, 0, 1), random = seeded(8), land = await carved(source, R), body = new Group().add(land);
  body.add(new Mesh(new SphereGeometry(R * 0.925, compactGraphics() ? 40 : 80, compactGraphics() ? 28 : 56), new MeshStandardMaterial({ color: '#1fb8ae', emissive: '#17c9b8', emissiveIntensity: 0.45, roughness: 0.25 })));
  const dry = skin(land).filter(({ at, flat }) => at.length() > R * 0.985 && flat > 0.9), many = compactGraphics() ? 14 : light ? 26 : 48, seat = new Matrix4();
  // 一面に散らすと、とげの生えた玉に見えるので、何か所かの茂みに集める
  const groves = Array.from({ length: 7 }, () => dry[Math.floor(random() * dry.length)].way), bed = dry.filter(({ way }) => groves.some(one => one.dot(way) > 0.955));
  for (const hue of ['#f0776f', '#ffc489', '#b27fd6']) {
    const lot = new InstancedMesh(coral(random), new MeshStandardMaterial({ color: hue, roughness: 0.8, flatShading: true }), many);
    for (let i = 0; i < many; i++) {
      const { at, way } = bed[Math.floor(random() * bed.length)], s = 0.55 + 1.05 * random() ** 2;
      lot.setMatrixAt(i, seat.compose(at, new Quaternion().setFromUnitVectors(UP, way).multiply(new Quaternion().setFromAxisAngle(UP, random() * 6)), new Vector3(s, s, s)));
    }
    body.add(lot);
  }
  body.add(halo(R, '#ffb9c4', sun, { thick: 1.08, power: 0.7 }));
  return { body, radius: R, sun, act: clock => { body.rotation.y = 1.4 + clock * 0.03; } };
}
