import { BoxGeometry, CircleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Scene, Shape } from 'three';
import { part, rock, weld } from '../forge';
import { clamp, dice } from '../maths';
import { ground, ink, look } from './ink';
import { across, type Frame, type Moment } from './view';

/** 着陸地点どうしの間隔（m）と、地面の高さ */
export const STEP = 17, FLOOR = -2.62;

/** 遠くの街の跡。上がななめに折れた塔と、欠けた壁 */
function ruins(seed: number, long: number, tall: number, bias: number) {
  const parts = [];
  for (let x = -12, i = 0; x < long; i++) {
    const [a, b, c, d] = [dice(i, seed, 1), dice(i, seed, 2), dice(i, seed, 3), dice(i, seed, 4)], w = 0.9 + 2.0 * b, high = tall * (0.22 + a * a), cut = high * (0.12 + 0.34 * c), left = d > 0.5;
    const top: [number, number][] = [[0, high - (left ? cut : 0)], [w * 0.30, high - (left ? cut : 0)], [w * 0.36, high - cut * 0.45], [w * 0.62, high - cut * 0.45], [w * 0.68, high - (left ? 0 : cut)], [w, high - (left ? 0 : cut)]];
    parts.push(part(new ExtrudeGeometry(new Shape([[0, -1], [w, -1], ...top.reverse()].map(([u, v]) => ({ x: u, y: v })) as never), { depth: 0.4, bevelEnabled: false }), ink('cloth', bias), { at: [x, 0, 0] }));
    x += w + 0.5 + 2.6 * dice(i, seed, 5);
  }
  return weld(parts);
}

/** 作品：黄色い空と、黒い地面。着陸地点が、横に 5 つ並んでいる */
export function field(sites: number) {
  const scene = new Scene(), sky = ground(), flat = look({ flat: true }), solid = look({ paint: 'c = inks[kind * 4 + int(floor(vTint.g * 3.99))];' }), long = STEP * (sites - 1);
  const [sun, back, front, land] = [new Mesh(part(new CircleGeometry(4.1, 72), ink('cloth')), look({ paint: 'c = other;' })), new Group(), new Group(), new Group()];
  back.add(new Mesh(ruins(3, long * 0.4 + 26, 3.4, -0.98), solid)); front.add(new Mesh(ruins(8, long * 0.6 + 26, 2.3, -0.98), look({ paint: 'c = inks[13] * 0.80;' })));
  // 地面：手前へ張り出す黒い台地と、その上の石と、着陸地点のくぼみの縁
  const dirt = [part(new BoxGeometry(long + 90, 6, 24), ink('shell', -0.9), { at: [long / 2, -3, 3] })];
  for (let i = 0; i < 130; i++) { const x = -16 + dice(i, 21) * (long + 34), z = -8.6 + 13 * dice(i, 22) ** 1.5, k = 0.10 + 0.34 * dice(i, 23) ** 2; dirt.push(part(rock(i, 0, 0.7), ink('steel', -0.46), { at: [x, 0.02 * k, z], turn: [0, i, 0], size: [k * 1.5, k, k * 1.2] })); }
  for (let s = 0; s < sites; s++) for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2 + dice(i, s, 4) * 0.3, r = 1.9 + 0.5 * dice(i, s, 5), k = 0.26 + 0.34 * dice(i, s, 6); dirt.push(part(rock(i + s * 20, 0, 0.7), ink('steel', -0.16), { at: [s * STEP + Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.8], turn: [0.3, a, 0.2], size: [k * 1.5, k, k] })); }
  land.add(new Mesh(weld(dirt), flat)); land.position.y = FLOOR;
  // 呼んだ支援の、青い光の柱
  const beam = new Mesh(part(new CylinderGeometry(1, 1, 30, 24, 1, true).translate(0, 15, 0), ink('mark')), look({ paint: 'c = abs(n.x) < 0.42 ? vec3(0.86, 0.97, 1.0) : vec3(0.10, 0.52, 0.86);' })); beam.visible = false;
  // 遠くで、ほかのポッドも落ちている
  const far = [0, 1, 2].map(() => { const one = new Group(); one.add(new Mesh(weld([part(new CylinderGeometry(0.16, 0.16, 0.5, 8), ink('shell')), part(new CylinderGeometry(0.16, 0.02, 0.3, 8), ink('shell'), { at: [0, -0.4, 0] })]), flat), new Mesh(part(new BoxGeometry(0.09, 5, 0.02), ink('fur', 0.5), { at: [0, 2.9, 0] }), look({ paint: 'k = 0.8; if (vRest.y > 2.9 + 2.5 * fract(vRest.x * 7.0)) discard;' }))); return one; });
  scene.add(sky.sheet, sun, back, ...far, front, land, beam);
  return {
    scene, ground: sky,
    /** pan：着陸地点の番号（小数）。light：呼んでいる所と、光の太さ */
    tick({ time, calm }: Moment, { aspect, slim }: Frame, pan: number, light: { site: number; k: number }) {
      const x = across(slim ? 0.5 : 0.72, aspect), go = -pan * STEP;
      sun.position.set(x * 1.9 - pan * 0.4, slim ? 4.2 : 3.4, -18); back.position.set(go * 0.34 - 14, FLOOR + 0.55, -15); front.position.set(go * 0.52 - 12, FLOOR + 0.35, -11.5); land.position.x = x + go;
      beam.visible = light.k > 0.001; beam.position.set(x + light.site * STEP + go, FLOOR, -0.4); beam.scale.set(0.16 * light.k + 0.02, 1, 0.16 * light.k + 0.02);
      far.forEach((one, i) => { const long = 6.5 + i * 2.3, t = calm ? 9 : (time + i * 3.7) % long, fall = clamp(t / 1.5); one.visible = fall < 1; one.position.set(across([0.40, 0.56, 0.90][i], aspect) * 1.6 + 3 * Math.floor((time + i * 3.7) / long) % 5, 13 - 15.5 * fall, -13.4); one.rotation.z = 0.10; });
    },
  };
}
