import { compactGraphics } from '../../graphics';
import { Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import source from '../../../assets/models/outer/terrace.pack?url';
import { seeded } from '../leaves';
import { anyway, carved, halo, pebble, type Planet } from './planet';

/** 段丘の星：赤銅色の台地が、棚田のように何段も重なり、低い所に青緑の湖がたまる。傾いた石の輪が、ゆっくり回る */
export async function terrace(light: boolean): Promise<Planet> {
  const R = 10, sun = new Vector3(0, 0, 1), random = seeded(23), land = await carved(source, R);
  const lake = new Mesh(new SphereGeometry(R * 0.945, compactGraphics() ? 40 : 80, compactGraphics() ? 28 : 56), new MeshStandardMaterial({ color: '#2bb5a6', roughness: 0.28, emissive: '#0d5a58', emissiveIntensity: 0.55 }));

  const many = compactGraphics() ? 100 : light ? 260 : 620, belt = new InstancedMesh(pebble(random), new MeshStandardMaterial({ color: '#d9a27c', roughness: 0.95, flatShading: true }), many);
  const [seat, spin, spot, size] = [new Matrix4(), new Quaternion(), new Vector3(), new Vector3()];
  for (let i = 0; i < many; i++) {
    // 2 本の帯に分かれ、間に、すき間が見える
    const a = random() * Math.PI * 2, far = R * (random() < 0.62 ? 1.44 + 0.20 * random() : 1.76 + 0.14 * random()), s = 0.10 + 0.34 * random() ** 4;
    spot.set(Math.cos(a) * far, (random() - 0.5) * 0.25, Math.sin(a) * far);
    belt.setMatrixAt(i, seat.compose(spot, spin.setFromAxisAngle(anyway(random), random() * 6), size.set(s, s * 0.7, s * 1.2)));
  }
  const ball = new Group().add(land, lake), tilted = new Group().add(belt);
  tilted.rotation.set(0.52, 0, -0.34);
  return { body: new Group().add(ball, tilted, halo(R * 1.02, '#ff9f78', sun, { thick: 1.09, power: 0.8 })), radius: R, sun, act: clock => { ball.rotation.y = 0.6 + clock * 0.03; belt.rotation.y = -clock * 0.022; } };
}
