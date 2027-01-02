import { Group, Mesh, Object3D, Quaternion, Vector3, type BufferGeometry } from 'three';
import { earShape } from './bots';
import { plant } from './planet';
import { picture, screen } from './screen';
import { blob, CANDY, CHROME, front, gasket, inlay, join, paint, puck, RUBBER } from './shapes';
import { bezel, SEAL, SHELL, SILVER, toy } from './studio';

/** 顔の画面の大きさ。記事の絵の比（1920 × 620）に合わせる */
const [W, H] = [12.9, 12.9 * 620 / 1920];
export const VISOR = W;
/** 頭の大きさ（半分）と丸み・地面から頭の真ん中までの高さ・星球の色 */
const [RX, RY, RZ, E, UP, HUE] = [7.5, 3.6, 3.5, 3.7, 2.7, '#8a63ff'];
const skull = front(RX, RY, RZ, E), BACK = -1.4;
/** 砂の上の点から、頭のまわりまでの遠さ。砂は、ここに積もる */
export const around = (x: number, z: number) => { const r = Math.hypot(x / 7.1, (z - BACK) / 3.1); return (r - 1) * Math.min(7.1, 3.1 + Math.abs(x) * 0.5); };

/**
 * ゲーム分析の章の主役：砂から顔だけを出した、大きな兎のロボット。黒い面罩いっぱいに、いまの記事の絵が映る。
 * 記事を替えると、絵が灯りの点にほどけて、次の絵になる。頭を 3 回たたくと、てっぺんのふたが開いて、迷子が出てくる
 */
export function head(pitch: number) {
  const all = new Group(), body = new Group(), fixed = new Group(), skin = toy(), led = screen(W / H, 138);
  const mesh = (shape: BufferGeometry, look: ConstructorParameters<typeof Mesh>[1] = skin, parent: Object3D = body, shadow = true) => { const one = new Mesh(shape, look); one.castShadow = one.receiveShadow = shadow; parent.add(one); return one; };
  const [spot, q] = [new Vector3(), new Quaternion()]; plant(0, BACK, q, spot, UP);
  for (const one of [body, fixed]) { one.position.copy(spot); one.rotation.x = -pitch * Math.PI / 180; all.add(one); }
  mesh(join(
    paint(blob(RX, RY, RZ, E, 128), SHELL), paint(blob(RX + 0.03, RY + 0.03, 0.045, E, 96).translate(0, 0, -0.7), '#8f98b8', RUBBER),
    paint(gasket(W / 2 + 0.34, H / 2 + 0.34, 7, (x, y) => skull(x, y) + 0.04, 0.16), SEAL, RUBBER),
    ...[-1, 1].flatMap(side => [paint(puck(1.02, 0.2, 0.12, 44).translate(side * 4.2, RY - 0.12, -0.3), SILVER, CHROME), paint(blob(0.86, 0.3, 0.74, 2.8, 32).translate(side * 4.2, RY + 0.08, -0.3), HUE, CANDY)]))).receiveShadow = false;
  mesh(inlay(W / 2 + 0.32, H / 2 + 0.32, 7, (x, y) => skull(x, y) + 0.07, 0.03, 20, 120), bezel(), body, false);
  mesh(inlay(W / 2, H / 2, 16, (x, y) => skull(x, y) + 0.13, 0, 20, 120), led.skin, body, false);
  const ears = [1, -1].map(side => { const one = mesh(earShape(side, 64, 30)); one.position.set(side * 4.2, RY + 0.1, -0.3); one.scale.setScalar(5.6); return one; });
  // てっぺんのふた
  const hatch = new Group(), lid = mesh(join(paint(puck(1.15, 0.16, 0.13, 44), HUE, CANDY), paint(puck(1.24, 0.07, 0.06, 44).translate(0, -0.14, 0), SEAL, RUBBER)), skin, hatch);
  lid.position.z = 1.1; hatch.position.set(0, RY + 0.08, -1.4); body.add(hatch);
  const pane = new Object3D(); pane.position.set(0, 0, RZ + 0.13); fixed.add(pane);
  // 迷子は、ふたの中に立つ。頭の傾きに合わせる
  const den = { spot: new Vector3(0, RY - 1.0, -1.3).applyQuaternion(fixed.quaternion).add(spot), base: fixed.quaternion.clone() };
  let [pop, up, press, sink, light, shown, open, knocks, lastKnock, nod, nodBy, opened] = [0, 0, 0, 0, 0, '', 0, 0, -9, 0, 0, false];
  return {
    all, pane, den,
    /** たたける所（舞台の座標）：頭の上と、左右の端 */
    spots: [[-4.2, 3.4], [0, 3.4], [4.2, 3.4], [-7, 0], [7, 0]].map(([x, y]) => new Vector3(x, y, 0).applyQuaternion(fixed.quaternion).add(spot)),
    /** ふたが、どれだけ開いているか（0〜1） */
    get open() { return open; },
    /** 頭をたたく。戻り値は、ふたが開いたか */
    knock(clock: number) { knocks = clock - lastKnock < 1.6 ? knocks + 1 : 1; lastKnock = clock; press -= 3; nodBy += 1.4; opened ||= knocks >= 3; return knocks >= 3; },
    tick(dt: number, clock: number, cover: string, seen: boolean, found: boolean, calm: boolean) {
      const want = +seen;
      if (cover !== shown && (light < 0.06 || calm || !shown)) { shown = cover; led.show(picture(cover)); }
      if (calm) { pop = want; light = 1; open = +(found || opened); }
      else {
        up += ((want - pop) * 90 - up * 10.5) * dt; pop = Math.max(0, pop + up * dt); if (!want) { pop *= Math.exp(-dt * 18); up = 0; }
        light += ((cover === shown && pop > 0.8 ? 1 : 0) - light) * Math.min(1, dt * (cover === shown ? 3.6 : 18));
        press += (-sink * 240 - press * 11) * dt; sink += press * dt;
        nodBy += (-nod * 60 - nodBy * 6) * dt; nod += nodBy * dt;
        open += (+(found || opened) - open) * Math.min(1, dt * 8);
      }
      if (light > 0.995) light = 1;
      // 砂の下から、せり上がる
      body.visible = pop > 0.02; body.scale.set(1 - sink * 0.3, 1 + sink, 1 - sink * 0.3); body.position.y = spot.y - (1 - pop) * 7.4;
      hatch.rotation.x = -open * 1.9;
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.1 + i) * 0.03, 0, -side * (0.1 + 0.05 * Math.sin(clock * 0.9 + i * 2) + nod * 0.4 + sink * 0.8 + (1 - Math.min(1, pop)) * 0.8)); });
      led.tick(light, 1, clock);
    },
  };
}
