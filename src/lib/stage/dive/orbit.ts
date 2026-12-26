import { BackSide, BoxGeometry, type CanvasTexture, CylinderGeometry, Group, Mesh, Scene, SphereGeometry } from 'three';
import { part, weld } from '../forge';
import { dice } from '../maths';
import { ground, ink, look } from './ink';
import { chip, hoop } from './parts';
import { papers } from './scraps';
import { across, type Frame, type Moment } from './view';

/** 惑星の陸と海。大きな形だけを、2 段の明るさで塗り分ける */
const LAND = `float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float land(vec3 p) { return n3(p) * 0.58 + n3(p * 2.1 + 7.0) * 0.27 + n3(p * 4.3 + 3.0) * 0.15; }`;
export { LAND };

/** 遠くの軍艦。くさび形の胴と、艦橋と、噴き口 */
export function cruiser() {
  return weld([part(chip(3.6, 0.50, 0.62, 0.20), ink('steel'), { at: [0, 0, 0] }), part(chip(2.2, 0.30, 0.86, 0.12), ink('shell'), { at: [-0.5, -0.20, 0] }), part(chip(0.72, 0.42, 0.40, 0.10), ink('steel', 0.1), { at: [-1.0, 0.42, 0] }), part(chip(0.40, 0.20, 0.44, 0.05), ink('mark'), { at: [-0.98, 0.56, 0.02] }), part(chip(1.5, 0.10, 0.66, 0.03), ink('mark'), { at: [0.75, 0.08, 0.02] }), part(new CylinderGeometry(0.16, 0.22, 0.34, 8).rotateZ(Math.PI / 2), ink('shell'), { at: [-1.92, 0.05, 0.16] }), part(new CylinderGeometry(0.16, 0.22, 0.34, 8).rotateZ(Math.PI / 2), ink('shell'), { at: [-1.92, 0.05, -0.16] }), part(chip(0.9, 0.07, 0.10, 0.02), ink('shell'), { at: [2.0, 0.02, 0] })]);
}

/** 表紙：軌道の上。船の腹から、降下ポッドがぶら下がっている。下は、これから落ちていく黄色い星 */
export function orbit(badge: CanvasTexture) {
  const scene = new Scene(), sky = ground(), flat = look({ flat: true }), bay = new Group(), fleet = [0, 1, 2].map(() => new Mesh(cruiser(), flat));
  const planet = new Mesh(part(new SphereGeometry(30, 128, 96), ink('mark')), look({ head: LAND, paint: 'float at = land(vRest * 0.115 + vec3(3.1, 1.7, 0.4)), edge = fwidth(at) * 1.2; k += mix(-0.10, 0.20, smoothstep(0.50 - edge, 0.50 + edge, at)) - 0.16 * smoothstep(0.605 - edge, 0.605 + edge, at);' }));
  const haze = new Mesh(part(new SphereGeometry(30.42, 128, 96), ink('mark', 0.6)), look({ paint: 'k = 0.8;' })); haze.material.side = BackSide;
  const stars = weld(Array.from({ length: 90 }, (_, i) => part(new BoxGeometry(1, 1, 0.01), ink('fur', 0.6), { at: [(dice(i, 1) - 0.5) * 74, (dice(i, 2) - 0.28) * 40, -44], turn: [0, 0, Math.PI / 4], size: 0.045 + 0.10 * dice(i, 3) ** 3 })));
  // 船の腹：黒い大きな板・注意の縞・発射口・ポッドをつかむ 2 本の腕
  const hull = [part(chip(9.6, 2.6, 5, 0.5), ink('shell'), { at: [1.1, 2.15, -1.6] }), part(chip(5.6, 0.62, 4.0, 0.22), ink('steel', -0.1), { at: [0, 0.62, -0.9] }), part(hoop(1.72, 1.24, 0.5, 12).rotateX(Math.PI / 2), ink('shell', 0.12), { at: [0, 0.24, 0] })];
  for (let i = 0; i < 9; i++) hull.push(part(chip(0.30, 0.36, 0.06, 0.02), ink(i % 2 ? 'mark' : 'shell', i % 2 ? 0 : -0.6), { at: [-2.4 + i * 0.6, 0.62, 1.14], turn: [0, 0, -0.5] }));
  for (const x of [-3.0, 3.4, 4.7]) hull.push(part(chip(0.62, 0.26, 0.08, 0.05), ink('mark', 0.2), { at: [x, 1.55, 0.94] }));
  const arm = weld([part(chip(0.34, 1.9, 0.42, 0.08), ink('steel'), { at: [0, -0.35, 0] }), part(chip(0.44, 0.44, 0.5, 0.10), ink('mark'), { at: [-0.10, -1.22, 0] }), part(chip(0.30, 0.16, 0.44, 0.04), ink('shell'), { at: [-0.34, -1.30, 0] })]), arms = [-1, 1].map(s => { const one = new Group(), mesh = new Mesh(arm, look({ flat: true, both: true })); mesh.scale.x = s; one.add(mesh); one.userData.side = s; bay.add(one); return one; });
  bay.add(new Mesh(weld(hull), flat)); const leaf = papers(badge);
  scene.add(sky.sheet, new Mesh(stars, look({ paint: 'k = 0.8;' })), haze, planet, ...fleet, bay, leaf.one);
  let [near, gun] = [0, 9];
  return {
    scene, ground: sky, fleet,
    /** 船から、広報紙をまく */
    shoot() { if (leaf.busy) return false; const { x, y, z } = fleet[0].position; leaf.drop(x + 0.4, y - 0.4, z + 1.5); gun = 0; return true; },
    tick({ dt, time, calm }: Moment, { aspect, slim }: Frame, look: number, release: number) {
      const x = across(slim ? 0.5 : 0.755, aspect); gun += dt; near += (look - near) * (calm ? 1 : 1 - Math.exp(-dt * 8));
      bay.visible = !slim; bay.position.set(x, 3.42, 0); bay.scale.setScalar(1.12);
      arms.forEach(one => { const s = one.userData.side as number; one.position.set(s * (1.36 + 0.55 * release), -0.10, 0); one.rotation.z = s * 0.42 * release; });
      planet.position.set(slim ? 2 : 10.5, slim ? -36.2 : -35.4, -16); haze.position.copy(planet.position); planet.rotation.set(0.5, time * 0.008, 0.22);
      fleet.forEach((one, i) => { const [u, v, z, k] = [[0.565, 2.75, -9, 0.86], [0.46, 3.55, -17, 0.62], [0.505, 1.95, -22, 0.46]][i]; one.position.set(across(slim ? [0.17, 0.86, 0.90][i] : u, aspect) * (1 - z / 20) + 0.25 * Math.sin(time * 0.11 + i * 2), (slim ? [-0.9, -1.9, 0.0][i] : v) * (1 - z / 20) + 0.10 * Math.sin(time * 0.4 + i), z); one.scale.setScalar(slim ? k * 0.7 : k); one.rotation.set(0.10, -0.34, 0.05 + (i ? 0 : 0.10 * near - 0.12 * Math.exp(-gun * 4) * Math.cos(gun * 14))); });
      leaf.tick(dt, slim ? 9 : 17, 0.85);
    },
  };
}
