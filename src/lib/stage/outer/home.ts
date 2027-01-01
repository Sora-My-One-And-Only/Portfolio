import { compactGraphics } from '../../graphics';
import { Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type Object3D } from 'three';
import cabin from '../../../assets/models/outer/cabin.pack?url';
import source from '../../../assets/models/outer/home.pack?url';
import hearth from '../../../assets/models/outer/hearth.pack?url';
import { flame } from '../flame';
import { seeded } from '../leaves';
import { isMesh, model } from '../load';
import { pine } from './pine';
import { carved, front, halo, pebble, skin, stand, UP, type Planet } from './planet';
import { ashore, CAMP } from './voyage';

const R = 10;

/** 森の星：2 段の丘と大きな湖。ずんぐりした針葉樹が一面に立ち、たき火と、高い足の小屋がある */
export async function home(light: boolean): Promise<Planet & { moon: Object3D; camp: Vector3 }> {
  const lite = compactGraphics();
  const [land, house, ring] = await Promise.all([carved(source, R), model(cabin), model(hearth)]);
  const sun = new Vector3(0, 0, 1), random = seeded(21), spots = skin(land), body = new Group().add(land);
  body.add(new Mesh(new SphereGeometry(R * 0.945, lite ? 36 : 72, lite ? 24 : 48), new MeshStandardMaterial({ color: '#3f9fc4', roughness: 0.22, emissive: '#0e3f58', emissiveIntensity: 0.4 })));
  // 表紙で、カメラがある向きと、左の地平線に見える小屋の向き
  const [eye, hut] = [ashore(), ashore(-0.46, 0.03)];
  const near = (way: Vector3) => spots.reduce((best, one) => (one.way.dot(way) > best.way.dot(way) ? one : best));

  // 木：平らな地面にだけ、かたまって生える。表紙の地平線には切れ目なく並べ、その手前と、たき火と小屋のまわりは空けておく
  const [many, wide] = lite ? [85, 1.2] : light ? [150, 1.0] : [300, 0.72], woods: { at: Vector3; tall: number }[] = [];
  const clump = Array.from({ length: 26 }, () => spots[Math.floor(random() * spots.length)].way);
  for (let tries = 0; tries < 24000 && woods.length < many; tries++) {
    const { at, way, flat } = spots[Math.floor(random() * spots.length)];
    if (flat < 0.93 || at.length() < R * 0.965 || way.y < -0.80 || way.dot(eye) > 0.74 || way.dot(CAMP) > 0.977 || way.dot(hut) > 0.982) continue;
    if (way.dot(eye) < 0.40 && Math.max(...clump.map(one => one.dot(way))) < 0.90 + 0.06 * random() || woods.some(one => one.at.distanceToSquared(at) < wide * wide)) continue;
    woods.push({ at, tall: 1.3 + 1.7 * random() ** 1.3 });
  }
  const [seat, turn, spin, tint] = [new Matrix4(), new Quaternion(), new Quaternion(), new Color()];
  for (let kind = 0; kind < 3; kind++) {
    const mine = woods.filter((_, i) => i % 3 === kind);
    const lot = new InstancedMesh(pine(random, lite ? 4 : light ? 5 : 7, lite ? 5 : light ? 7 : 9), new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }), mine.length);
    mine.forEach(({ at, tall }, i) => {
      const thick = tall * (0.95 + 0.35 * random());
      lot.setMatrixAt(i, seat.compose(at, turn.setFromUnitVectors(UP, at.clone().normalize()).multiply(spin.setFromAxisAngle(UP, random() * 6)), new Vector3(thick, tall, thick)));
      lot.setColorAt(i, tint.setHSL(0.36 + 0.07 * random(), 0.25, 0.72 + 0.22 * random()));
    });
    body.add(lot);
  }

  house.traverse(one => { if (isMesh(one)) one.material.emissiveIntensity = 3.2; });
  house.scale.setScalar(0.62);
  body.add(front(new Group().add(house), near(hut).at, eye, 0.45));
  const { fire, flicker } = flame({ at: [0, 0.12, 0], size: [0.50, 1.15], core: '#ffdf94', edge: '#ff6a1a', power: 46, reach: 14, sparks: light ? 10 : 22 });
  // 太陽系儀に載せる小さな模型では、炎だけ外す（炎は、縮めても大きさが変わらないため）
  fire.name = 'fire';
  ring.scale.setScalar(0.88);
  body.add(stand(new Group().add(ring, fire), near(CAMP).at, 0.4));

  // 小さな月
  const moon = new Mesh(pebble(seeded(5), 2), new MeshStandardMaterial({ color: '#c9bfe0', roughness: 1, flatShading: true })), orbit = new Group().add(moon);
  moon.scale.setScalar(1.25);
  moon.position.set(16, 2.4, 0);
  const sky = halo(R, '#86c8e8', sun, { thick: 1.10, power: 0.95 });
  return { body: new Group().add(body, orbit, sky), radius: R, sun, air: sky.material.uniforms.power, moon, camp: near(CAMP).at, act: clock => { orbit.rotation.y = 2.4 + clock * 0.07; moon.rotation.y = clock * 0.1; flicker(clock); } };
}
