import { Color, Group, Mesh, Object3D, PlaneGeometry, Quaternion, Vector3, type BufferGeometry } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import { earShape } from './bots';
import { cap } from './ground';
import { plant } from './planet';
import { picture, screen } from './screen';
import { blob, CHROME, front, gasket, inlay, join, paint, puck, RUBBER, tube } from './shapes';
import { bezel, SEAL, SHELL, SILVER, toy } from './studio';

/** 作品ごとの色：器・器の帯・床。器に名前と説明を印刷するので、どれも、紺の字が読める明るさにする */
const DYES = [['#ffd03e', '#ffb41c', '#ffb01e'], ['#93bbff', '#6f9fff', '#6f9fff'], ['#ff9f84', '#ff7f60', '#ff7c5a'], ['#5ce3ab', '#33ce90', '#2fcb8c'], ['#f9a8d8', '#f085c5', '#f07fc2']] as const;
export const dyeOf = (i: number) => DYES[i % DYES.length];
/** 画面の大きさ・本体の大きさ（半分）と丸み・本体の真ん中の高さ・握りの場所・左右のボタンの高さ */
const [W, H, SX, SY, SZ, E, MID, GRIP, KNOB] = [10.4, 5.85, 5.95, 3.52, 0.82, 8, 4.1, 6.72, 5.05];
export const PANE = W, ARROW = 2.2;
/** 画面のまわりの、黒いガラスの大きさ（半分） */
const GLASSY = [5.42, 3.12] as const;
const slab = front(SX, SY, SZ, E), TAU = Math.PI * 2;

/** 白い本体と、左右の握り。裏には、風の通る溝 */
const body = () => join(
  paint(blob(SX, SY, SZ, E, 84).translate(0, MID, 0), SHELL),
  ...[-1, 1].map(side => paint(blob(1.32, 3.9, 1.16, 3.5, 48).rotateZ(side * 0.03).translate(side * GRIP, 3.9, 0), SHELL)),
  paint(gasket(...GLASSY, 9, slab, 0.07).translate(0, MID, 0), SEAL, RUBBER),
  ...[-1, 1].flatMap(side => [0, 1, 2].map(i => paint(blob(0.4, 0.075, 0.1, 3, 16).translate(side * (GRIP + 0.1), 1.62 + i * 0.36, 1.14), SEAL, RUBBER))),
  ...[0, 1, 2, 3, 4].map(i => paint(blob(1.5, 0.09, 0.1, 3, 20).translate(0, 5.1 + i * 0.36, -SZ), SEAL, RUBBER)),
  ...[-1, 1].map(side => paint(puck(0.72, 0.1, 0.07, 36).translate(side * 2.3, MID + SY - 0.02, 0), SILVER, CHROME)));
/** その作品の色になる部品：足もとの台・裏のふた・左右のボタンの輪 */
const accent = () => join(
  ...[-1, 1].flatMap(side => [paint(blob(1.36, 0.3, 1.46, 3.2, 40).translate(side * (GRIP + 0.02), 0.16, 0), '#ffffff'), paint(blob(0.62, 0.16, 0.5, 2.6, 26).translate(side * 2.3, MID + SY + 0.12, 0), '#ffffff')]),
  paint(blob(3.2, 1.5, 0.24, 5, 40).translate(0, 2.7, -SZ), '#ffffff'));
/** 左右の送りボタン。丸い台に、白い矢の形 */
const knob = (side: number) => [
  join(paint(puck(0.88, 0.26, 0.16, 48).rotateX(Math.PI / 2), '#ffffff')),
  join(paint(puck(1.02, 0.1, 0.08, 48).rotateX(Math.PI / 2).translate(0, 0, -0.16), SEAL, RUBBER), paint(tube([[-0.2, 0.44, 0], [0.05, 0.2, 0], [0.22, 0.03, 0], [0.22, -0.03, 0], [0.05, -0.2, 0], [-0.2, -0.44, 0]].map(([x, y, z]) => [x * side, y, z + 0.27] as const), () => 0.115, { seg: 30, round: 14 }), SHELL)),
];
/** 回る台の床：つやのある 1 色の床に、明るい輪が 2 本。縁に、白い点が並ぶ */
const floor = () => cap((x, z) => { const r = Math.hypot(x, z); return Math.abs(r - 7.9) < 0.16 || Math.abs(r - 7.3) < 0.08 ? '#ffffff' : '#dedede'; }, [0, 0.42, 0.6], undefined, 93);
function studs() {
  const [spot, turn] = [new Vector3(), new Quaternion()];
  return join(...Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; plant(Math.cos(a) * 8.7, Math.sin(a) * 8.7, turn, spot); return paint(puck(0.17, 0.07, 0.05, 20), SHELL).applyQuaternion(turn).translate(spot.x, spot.y, spot.z); }));
}

export interface Play { at: number; pressed: boolean; over: number; seen: boolean; calm: boolean }

/**
 * 作品の章の主役：兎の耳の付いた、大きな携帯ゲーム機。画面に、選んだ作品の絵が映り、左右の丸いボタンで、作品を送る。
 * 送るたびに、回る台ごと、ちょうどひと回りする。裏を向いている間に、絵と、星球の色が入れ替わる。裏には、迷子が 1 体しがみついている
 */
export function handheld(pitch: number) {
  const all = new Group(), table = new Group(), unit = new Group(), fixed = new Group(), skin = toy(), tinted = toy(), deck = toy();
  const mesh = (shape: BufferGeometry, look: ConstructorParameters<typeof Mesh>[1], parent: Object3D, shadow = true) => { const one = new Mesh(shape, look); one.castShadow = one.receiveShadow = shadow; parent.add(one); return one; };
  const base = mesh(floor(), deck, table), dots = mesh(studs(), skin, table, false); base.castShadow = false; dots.receiveShadow = true;
  const [spot, q] = [new Vector3(), new Quaternion()]; plant(0, 1.1, q, spot, -0.05);
  // 画面がまっすぐこちらを向くように、見下ろす角度の分だけ、うしろへ傾けて立てる
  for (const one of [unit, fixed]) { one.position.copy(spot); one.rotation.x = -pitch * Math.PI / 180; }
  table.add(unit); all.add(table, fixed);
  mesh(body(), skin, unit).receiveShadow = false; mesh(accent(), tinted, unit);
  mesh(inlay(...GLASSY, 9, slab, 0.05), bezel(), unit, false).position.y = MID;
  const plane = new PlaneGeometry(W, H), led = FRONT_WORKS.map(() => { const one = screen(W / H, 92), pane = mesh(plane, one.skin, unit, false); pane.position.set(0, MID, SZ + 0.085); pane.visible = false; return { one, pane }; });
  const ears = [1, -1].map(side => { const one = mesh(earShape(side, 48, 24), skin, unit); one.position.set(side * 2.3, MID + SY + 0.16, 0); one.scale.setScalar(3.0); return one; });
  const knobs = [-1, 1].map(side => { const one = new Group(), [cap01, mark] = knob(side); one.position.set(side * (GRIP + 0.02), KNOB, 1.28); mesh(cap01, tinted, one); mesh(mark, skin, one); unit.add(one); return one; });
  // 画面の部品（押すところ）を重ねるための、回らない印
  const pin = (x: number, y: number, z: number) => { const one = new Object3D(); one.position.set(x, y, z); fixed.add(one); return one; };
  const pins = { pane: pin(0, MID, SZ + 0.085), prev: pin(-GRIP, KNOB, 1.6), next: pin(GRIP, KNOB, 1.6) };
  const [hue, floorHue] = [new Color(), new Color()], den = { spot: new Vector3(), base: new Quaternion() }, [Y, back, hold] = [new Vector3(0, 1, 0), new Quaternion(), new Vector3()];
  let [pop, up, press, sink, hop, rise, light, shown, lash, way, angle, sway] = [0, 0, 0, 0, 0, 0, 0, -1, 1, 1, 0, 0];
  const goes = [0, 0];
  return {
    all, pins, den,
    /** 本体の真ん中（舞台の座標） */
    heart: new Vector3(0, MID, 0).add(spot),
    /** いま見えている作品の番号 */
    get work() { return Math.max(0, shown); },
    /** 迷子のいる裏側が、どれだけこちらを向いているか（0〜1） */
    get bare() { return Math.max(0, -Math.cos(angle)); },
    burst() { rise = 6.2; press += 4; },
    shut() { light = 0; press -= 3.4; },
    /** 手で強く払うと、2 周、余計に回る */
    whirl(to: number) { if (lash < 1) return; lash = 0; way = Math.sign(to) || 1; },
    tick(dt: number, clock: number, { at, pressed, over, seen, calm }: Play) {
      const near = Math.max(0, Math.min(led.length - 1, Math.round(at))), want = +seen;
      if (near !== shown) { shown = near; light = 0; led[near].one.show(picture(FRONT_WORKS[near].image)); led.forEach(({ pane }, i) => { pane.visible = i === near; }); }
      hue.set(dyeOf(near)[0]); floorHue.set(dyeOf(near)[2]);
      const k = calm ? 1 : Math.min(1, dt * 12); tinted.color.lerp(hue, k); deck.color.lerp(floorHue, k);
      const was = angle;
      if (lash < 1) lash = calm ? 1 : Math.min(1, lash + dt / 1.5);
      angle = -(at - near) * TAU + (lash < 1 ? way * TAU * 2 * (1 - (1 - lash) ** 3) : 0); table.rotation.y = angle;
      const turned = Math.cos(angle);
      if (calm) { pop = want; light = 1; sink = hop = 0; }
      else {
        up += ((want - pop) * 110 - up * 11) * dt; pop = Math.max(0, pop + up * dt); if (!want) { pop *= Math.exp(-dt * 18); up = 0; }
        light += ((turned > 0.55 && pop > 0.8 ? 1 : 0) - light) * Math.min(1, dt * (turned > 0.55 ? 4.2 : 14));
        rise -= 30 * dt; hop += rise * dt; if (hop < 0) { if (rise < -3) press += rise * 0.5; hop = rise = 0; }
        press += (((pressed ? -0.1 : 0) - sink) * 300 - press * 14) * dt; sink += press * dt;
        sway += ((angle - was) / Math.max(dt, 0.004) * 0.05 - sway) * Math.min(1, dt * 7);
      }
      if (light > 0.995) light = 1;
      unit.visible = pop > 0.02; unit.scale.set(pop * (1 - sink * 0.3), pop * (1 + sink), pop * (1 - sink * 0.3)); unit.position.y = spot.y + hop;
      led[near].one.tick(light, 1, clock);
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.2 + i) * 0.03, 0, -side * (0.2 + 0.04 * Math.sin(clock * 0.9 + i * 2) + sink * 1.2 + hop * 0.2) + Math.max(-0.5, Math.min(0.5, sway))); });
      // 送れる向きのボタンだけが、ふくらんでいる。指すと、少し沈む
      knobs.forEach((one, i) => { const to = near + (i ? 1 : -1), can = to >= 0 && to < led.length; goes[i] += ((can ? (over === to ? 0.5 : 1) : 0.06) - goes[i]) * (calm ? 1 : Math.min(1, dt * 14)); one.scale.set(1, 1, 0.25 + 0.75 * goes[i]); });
      // 裏にしがみついている子
      den.base.setFromAxisAngle(Y, angle + Math.PI); den.spot.copy(hold.set(1.5, 2.1, -1.25)).applyQuaternion(back.setFromAxisAngle(unitX, unit.rotation.x)).add(spot).applyQuaternion(back.setFromAxisAngle(Y, angle));
      return (angle - was) / Math.max(dt, 0.004);
    },
  };
}
const unitX = new Vector3(1, 0, 0);
