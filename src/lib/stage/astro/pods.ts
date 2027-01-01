import { BufferGeometry, DoubleSide, Group, Mesh, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { plant } from './planet';
import { picture, screen } from './screen';
import { blob, CANDY, CHROME, front, gasket, join, paint, RUBBER } from './shapes';
import { bezel as frame, JOINT, LED, plastic, SEAL, SHELL, SILVER, toy } from './studio';
import { etched } from './traces';
import { FRONT_WORKS } from '../../../content/front-page';

/** となりのカプセルとの間（ラジアン） */
export const GAP = 0.72;
/** 作品ごとの、地面の色と、下の殻の色 */
export const DYES = [['#ffc452', '#ff6a1a'], ['#b4c4ea', '#2b4bd8'], ['#ff9cbc', '#ff2d6c'], ['#93df6a', '#12b868'], ['#9bdcff', '#0a9bf0']] as const;
/** 画面の大きさ（星球の上の長さ） */
const [W, H] = [4.3, 2.42], [RX, RY, RZ] = [2.52, 1.62, 1.12];

/** 殻を、真ん中の線で上下に分ける */
function half(shape: BufferGeometry, up: boolean) {
  const index = shape.index!.array, p = shape.attributes.position, kept: number[] = [];
  for (let i = 0; i < index.length; i += 3) { const y = p.getY(index[i]) + p.getY(index[i + 1]) + p.getY(index[i + 2]); if (up ? y > 0 : y < 0) kept.push(index[i], index[i + 1], index[i + 2]); }
  const out = new BufferGeometry();
  for (const [name, one] of Object.entries(shape.attributes)) out.setAttribute(name, one);
  out.setIndex(kept);
  return out;
}

/** 作品のカプセル 5 つ。選ばれたものだけ、画面に絵がともる。押すとつぶれ、離すと、上の殻が飛んで開く */
export function pods() {
  const all = new Group(), shell = blob(RX, RY, RZ, 4.6, 60), [top, low] = [half(shell, true), half(shell, false)];
  // 上下の殻の合わせ目は、黒いゴムの帯で、真ん中に灯りの線が 1 本通る。画面のまわりも、ゴムの縁
  const white = etched(plastic(SHELL, { side: DoubleSide, roughness: 0.3 }), RX * 2, RZ * 4.4), glass = frame(), trim = toy();
  const [bezel, face] = [blob(W / 2 + 0.12, H / 2 + 0.12, 0.2, 9, 88), new PlaneGeometry(W, H)];
  const belt = join(paint(blob(RX + 0.022, 0.075, RZ + 0.022, 4.6, 72), SEAL, RUBBER), paint(blob(RX + 0.03, 0.02, RZ + 0.03, 4.6, 72), LED), paint(gasket(W / 2 + 0.15, H / 2 + 0.15, 9, front(RX, RY, RZ, 4.6), 0.075), SEAL, RUBBER));
  const foot = join(paint(blob(0.42, 0.19, 0.5, 3.2, 24), JOINT, CANDY), paint(blob(0.34, 0.06, 0.42, 3, 24).translate(0, 0.19, 0), SILVER, CHROME), paint(blob(0.44, 0.045, 0.52, 3.2, 24).translate(0, -0.13, 0), SEAL, RUBBER));
  const list = FRONT_WORKS.map((work, i) => {
    const place = new Group(), body = new Group(), led = screen(W / H, 74), [spot, base] = [new Vector3(), new Quaternion()];
    plant(2, (i - 2) * GAP, 0.09, base, spot);
    place.position.copy(spot); place.quaternion.copy(base);
    const make = (shape: BufferGeometry, skin: ConstructorParameters<typeof Mesh>[1], y = 0, z = 0) => { const one = new Mesh(shape, skin); one.position.set(0, y, z); one.castShadow = one.receiveShadow = true; body.add(one); return one; };
    const lid = make(top, white);
    make(low, plastic(DYES[i][1], { side: DoubleSide }));
    make(belt, trim);
    make(bezel, glass, 0, RZ - 0.02);
    const pane = make(face, led.skin, 0, RZ + 0.2);
    pane.castShadow = pane.receiveShadow = false;
    for (const side of [-1, 1]) { const one = make(foot, trim, 0.1, 0.1); one.position.x = side * 1.35; one.removeFromParent(); place.add(one); }
    body.position.y = RY + 0.2;
    place.add(body);
    all.add(place);
    return { work, place, body, lid, pane, led, spot, pop: 0, up: 0, press: 0, sink: 0, lit: 0, awake: 0, open: 0, fly: 0, tumble: 0 };
  });
  let loaded = false;
  return {
    all, list, size: [W, H] as const,
    /** 殻を割る。戻ってきたら close で、上から落として閉じる */
    burst(i: number) { const one = list[i]; one.open = 1; one.fly = 13; one.press += 7; one.tumble = 0; },
    close() { for (const one of list) if (one.open) { one.open = 2; one.fly = 0; one.lid.position.y = 9; one.lid.rotation.set(0, 0, 0); } },
    tick(dt: number, clock: number, at: number, held: boolean, over: number, seen: boolean, turn: Quaternion, calm: boolean) {
      if (seen && !loaded) { loaded = true; for (const one of list) one.led.show(picture(one.work.image)); }
      const near = Math.round(at);
      list.forEach((one, i) => {
        const world = AT.copy(one.spot).applyQuaternion(turn), goal = seen && world.z > -1.5 && world.y > -2 ? 1 : 0, mine = i === near && Math.abs(at - i) < 0.36;
        if (calm) { one.pop = goal; one.lit = +mine; one.awake = +(over === i); one.sink = 0; }
        else {
          one.up += ((goal - one.pop) * 150 - one.up * 14) * dt;
          one.pop = Math.max(0, one.pop + one.up * dt);
          one.lit += ((mine && one.open !== 1 ? 1 : 0) - one.lit) * Math.min(1, dt * (mine ? 3.4 : 9));
          one.awake += (+(over === i && !mine) - one.awake) * Math.min(1, dt * 12);
          // 押している間はつぶれ、離すと、はずんで戻る
          one.press += (((held && mine ? -0.16 : 0) - one.sink) * 330 - one.press * 15) * dt;
          one.sink += one.press * dt;
          if (one.open === 1) { one.fly -= 11 * dt; one.lid.position.y += one.fly * dt; one.lid.position.z -= 2.4 * dt; one.tumble += dt; one.lid.rotation.set(-one.tumble * 3.1, one.tumble * 1.2, one.tumble * 4.4); }
          else if (one.open === 2) { one.fly -= 60 * dt; one.lid.position.y += one.fly * dt; one.lid.position.z = 0; if (one.lid.position.y < 0) { one.lid.position.y = 0; if (one.fly < -5) { one.press -= 3.4; one.fly *= -0.26; } else one.open = 0; } }
        }
        if (one.lit > 0.995) one.lit = 1;
        if (!one.open) { one.lid.position.set(0, 0, 0); one.lid.rotation.set(0, 0, 0); }
        one.place.visible = one.pop > 0.02;
        one.place.scale.setScalar(Math.max(0.01, one.pop));
        one.body.scale.set(1 - one.sink * 0.4, 1 + one.sink, 1 - one.sink * 0.4);
        one.led.tick(one.lit, one.awake, clock);
      });
    },
  };
}
const AT = new Vector3();
