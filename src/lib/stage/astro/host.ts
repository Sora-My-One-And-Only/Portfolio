import { Group, Mesh, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { earShape, lit } from './bots';
import { plant } from './planet';
import { picture, screen } from './screen';
import { blob } from './shapes';
import { bezel, JOINT, plastic, SHELL } from './studio';

/** 顔の画面の大きさ。記事の絵の比（1920 × 620）に合わせる */
export const VISOR = [8.4, 8.4 * 620 / 1920] as const;

/** 記事の章の、地面から顔を出した、大きなロボット。面罩に、いまの記事の絵が映る。頭を 3 回たたくと、上のふたが開く */
export function host() {
  const place = new Group(), head = new Group(), [spot, base] = [new Vector3(), new Quaternion()], led = screen(VISOR[0] / VISOR[1], 128);
  plant(3, 0, 0.14, base, spot);
  place.position.copy(spot); place.quaternion.copy(base);
  const make = (shape: ConstructorParameters<typeof Mesh>[0], skin: ConstructorParameters<typeof Mesh>[1], x = 0, y = 0, z = 0) => { const one = new Mesh(shape, skin); one.position.set(x, y, z); one.castShadow = one.receiveShadow = true; head.add(one); return one; };
  make(blob(4.95, 2.34, 2.1, 4, 64), plastic(SHELL));
  make(blob(VISOR[0] / 2 + 0.2, VISOR[1] / 2 + 0.2, 0.34, 8, 110), bezel(), 0, -0.02, 1.86);
  const pane = make(new PlaneGeometry(...VISOR), led.skin, 0, -0.02, 2.205);
  pane.castShadow = pane.receiveShadow = false;
  const skin = lit(plastic('#ffffff', { vertexColors: true })), ears = [1, -1].map(side => { const one = make(earShape(side, 64, 30), skin, side * 2.5, 2.05, -0.2); one.scale.set(6.4, 5.4, 6.4); make(blob(0.62, 0.3, 0.5, 2.6, 24), plastic(JOINT), side * 2.5, 2.12, -0.2); return one; });
  const hatch = new Group(), cap = new Mesh(blob(0.95, 0.16, 0.8, 3.4, 28), plastic(JOINT));
  cap.position.set(0, 0, 0.8); cap.castShadow = true;
  hatch.position.set(0, 2.36, -0.8); hatch.add(cap); head.add(hatch);
  head.position.y = 1.66;
  place.add(head);
  let [pop, up, press, sink, light, shown, lid, knocks, lastKnock, nod, nodBy, knocked] = [0, 0, 0, 0, 0, '', 0, 0, -9, 0, 0, false];
  const at = new Vector3(), den = { spot: new Vector3(), base: base.clone() };
  den.spot.set(0, 0.9 + 1.66 + 2.36 - 0.95, 0).applyQuaternion(base).add(spot);
  return {
    place, pane, spot, den,
    get open() { return lid > 0.5; },
    get knocked() { return knocked; },
    knock(clock: number) { knocks = clock - lastKnock < 1.6 ? knocks + 1 : 1; lastKnock = clock; press -= 3.2; nodBy += 1.2; knocked ||= knocks >= 3; return knocks >= 3; },
    tick(dt: number, clock: number, cover: string, seen: boolean, opened: boolean, turn: Quaternion, eye: Vector3, calm: boolean) {
      at.copy(spot).applyQuaternion(turn);
      const goal = seen && at.z > -2 ? 1 : 0;
      if (cover !== shown && seen) { if (light < 0.06 || calm || !shown) { shown = cover; led.show(picture(cover)); } }
      if (calm) { pop = goal; light = 1; lid = +opened; }
      else {
        up += ((goal - pop) * 90 - up * 11) * dt;
        pop = Math.max(0, pop + up * dt);
        light += ((cover === shown && pop > 0.8 ? 1 : 0) - light) * Math.min(1, dt * (cover === shown ? 3 : 16));
        press += (-sink * 240 - press * 11) * dt; sink += press * dt;
        lid += (+opened - lid) * Math.min(1, dt * 8);
        nodBy += (-nod * 60 - nodBy * 6) * dt; nod += nodBy * dt;
      }
      if (light > 0.995) light = 1;
      place.visible = pop > 0.02;
      place.scale.setScalar(Math.max(0.01, pop));
      head.scale.set(1 - sink * 0.35, 1 + sink, 1 - sink * 0.35);
      hatch.rotation.x = -lid * 1.9;
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.1 + i) * 0.03, 0, -side * (0.16 + 0.05 * Math.sin(clock * 0.9 + i * 2) + nod * 0.4 + sink * 0.8)); });
      head.rotation.y = calm ? 0 : Math.max(-0.05, Math.min(0.05, eye.x * 0.004));
      led.tick(light, 1, clock);
    },
  };
}
