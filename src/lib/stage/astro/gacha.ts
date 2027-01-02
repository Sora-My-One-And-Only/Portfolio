import { CustomBlending, Group, Mesh, OneFactor, OneMinusSrcAlphaFactor, Quaternion, SphereGeometry, Vector3, type Texture } from 'three';
import { earShape } from './bots';
import { face } from './face';
import { plant, rise } from './planet';
import { blob, CANDY, CHROME, front, gasket, inlay, join, lathe, paint, puck, RUBBER, spin } from './shapes';
import { GLASS, plastic, SEAL, SHELL, SILVER, toy } from './studio';
import { BEAD, halves, tumble } from './tumble';

/** プロフィールの 4 つのキーと、同じ並びの色。カプセルの色にも使う */
export const TINTS = ['#ff6a1a', '#12b868', '#ff2d6c', '#0aa2ff'] as const;
/** 胴の大きさ（半分）と丸み・真ん中の高さ・ガラスの玉の半径と、真ん中の高さ */
const [RX, RY, RZ, E, MID, DOME, TOP] = [3.15, 2.0, 2.5, 3.6, 2.5, 2.95, 6.35];
const HUE = '#ff8a00', skinAt = front(RX, RY, RZ, E, MID);

/** 透けるガラス：映りこみだけを、そのまま足す。縁ほど、うすく白い */
function clear() {
  const skin = plastic('#dff1ff', { transparent: true, depthWrite: false, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.4 });
  Object.assign(skin, { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, premultipliedAlpha: false });
  skin.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0), veil = 0.34 * rim;\ngl_FragColor = vec4(totalSpecular * 0.5 + clearcoatSpecularDirect + clearcoatSpecularIndirect + vec3(0.78, 0.92, 1.0) * veil, veil);'); };
  return skin;
}

/** 動かない部品：白い胴・台座・首の輪・取り出し口 */
function body() {
  const slot = (x: number, y: number) => skinAt(x + 1.18, y + 1.5);
  return join(
    paint(blob(2.9, 0.24, 2.3, E, 40), SEAL, RUBBER).translate(0, 0.16, 0), paint(blob(3.02, 0.42, 2.42, E, 48), HUE, CANDY).translate(0, 0.56, 0),
    paint(blob(RX, RY, RZ, E, 64), SHELL).translate(0, MID, 0),
    // 首：銀の輪と、橙の輪。玉は、ここにはまる
    paint(lathe([[1.6, 4.3], [2.42, 4.32], [2.5, 4.4], [2.5, 4.52], [2.42, 4.6], [2.2, 4.62]], 72), HUE, CANDY), paint(lathe([[2.1, 4.58], [2.3, 4.6], [2.36, 4.68], [2.3, 4.76], [2.12, 4.78]], 72), SILVER, CHROME),
    // 取り出し口：黒い穴と、受け皿
    paint(strip(inlay(0.86, 0.56, 4, slot, 0.02, 8, 48)), GLASS, RUBBER).translate(1.18, 1.5, 0), paint(gasket(0.9, 0.6, 4, slot, 0.085), HUE, CANDY).translate(1.18, 1.5, 0), paint(blob(0.84, 0.09, 0.42, 3, 26), HUE, CANDY).translate(1.18, 1.0, skinAt(1.18, 1.0) + 0.16),
    // 頭の上のふた
    paint(lathe([[0.2, 9.02], [1.12, 9.06], [1.2, 9.14], [1.12, 9.22], [0.9, 9.24]], 56), SILVER, CHROME), paint(lathe([[0.9, 9.2], [1.0, 9.26], [0.97, 9.42], [0.7, 9.56], [0.3, 9.62], [0, 9.63]], 56), HUE, CANDY));
}
const strip = <T extends { deleteAttribute: (name: 'uv') => unknown }>(shape: T) => { shape.deleteAttribute('uv'); return shape; };

interface Loose { all: Group; lid: Mesh; spot: Vector3; by: Vector3; goal: Vector3; turn: Vector3; age: number; out: boolean }

/** プロフィールの章の主役：兎の耳の付いた、カプセル自販機。4 つのキーを指すと、同じ色のカプセルが、玉の中で跳ねる。ハンドルを回すと、カプセルが 1 つ出てくる */
export function gacha(sheet: Texture) {
  const all = new Group(), machine = new Group(), skin = toy(), [spot, base] = [new Vector3(), new Quaternion()], mesh = (shape: ConstructorParameters<typeof Mesh>[0], parent: Group = machine) => { const one = new Mesh(shape, skin); one.castShadow = one.receiveShadow = true; parent.add(one); return one; };
  plant(0, -1.6, base, spot, -0.06); machine.position.copy(spot); all.add(machine);
  mesh(body());
  const look = face(sheet, 2.02, 0.84, (x, y) => skinAt(x, y + 3.35)); look.all.position.y = 3.35; machine.add(look.all);
  // ハンドル：銀の皿に、橙のつまみ
  const crank = new Group(); crank.position.set(-1.12, 1.66, skinAt(-1.12, 1.66) + 0.04); machine.add(crank);
  mesh(join(paint(puck(0.8, 0.12, 0.09), SILVER, CHROME).rotateX(Math.PI / 2), paint(puck(0.6, 0.1, 0.08), SHELL).rotateX(Math.PI / 2).translate(0, 0, 0.14), paint(blob(0.62, 0.2, 0.2, 3.2, 24), HUE, CANDY).translate(0, 0, 0.36)), crank);
  const ears = [1, -1].map(side => { const one = mesh(earShape(side, 48, 24)); one.position.set(side * 0.55, 9.42, 0); one.scale.setScalar(4.7); return one; });
  const beads = tumble(34, DOME - 0.08, -1.62, TINTS); for (const one of beads.meshes) { one.position.y = TOP; machine.add(one); }
  const glass = new Mesh(new SphereGeometry(DOME, 64, 44), clear()); glass.position.y = TOP; glass.renderOrder = 3; machine.add(glass);

  // 出てきたカプセルと、はじめから砂にころがっているカプセル
  const [lid, low] = halves(), tinted = (kind: number) => join(paint(low.clone(), TINTS[kind]));
  const capsule = (kind: number): Loose => { const one = new Group(); one.visible = false; all.add(one); mesh(tinted(kind), one); const top = mesh(lid, one); return { all: one, lid: top, spot: new Vector3(), by: new Vector3(), goal: new Vector3(), turn: new Vector3(), age: 9, out: false }; };
  const loose = [0, 1, 2, 3].map(capsule), ends = [[3.9, 4.4], [-2.4, 5.6], [4.5, 5.6], [0.6, 6.6]] as const;
  const resting = [[-6.6, 0.8, 2], [-4.4, 5.9, 1], [6.7, 3.4, 0], [7.4, -1.6, 3], [-7.6, -2.6, 0], [2.2, 7.4, 2], [-3.9, -5.4, 3], [4.9, -4.9, 1]] as const, [q, at] = [new Quaternion(), new Vector3()];
  for (const [i, [x, z, kind]] of resting.entries()) { const one = new Group(); mesh(tinted(kind), one); mesh(lid, one); plant(x, z, q, at, BEAD * 0.42); one.position.copy(at); one.rotation.set(spin(i) * 1.6 - 0.8, spin(i + 2) * 6, spin(i + 5) * 1.8 - 0.9); all.add(one); }
  let [pop, up, swing, goal, press, sink, clock, hopped, mood, turned] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  return {
    all,
    /** 胴・ハンドル・玉の、真ん中（舞台の座標） */
    heart: new Vector3(0, 3, 1).add(spot), knob: new Vector3(-1.12, 1.66, RZ).add(spot), dome: new Vector3(0, TOP, 0).add(spot),
    /** ハンドルを 1 段回す。戻り値は、出てきたカプセルの、落ちる所 */
    crank() {
      goal -= Math.PI * 2 / 3; turned++; press -= 1.4; mood = 1.6; beads.shake(3.2, -1, 2.6);
      const i = (turned - 1) % loose.length, one = loose[i], [x, z] = ends[i];
      one.spot.set(1.18, 1.5, RZ).add(spot); one.goal.set(x, 0, z); one.by.set((x - one.spot.x) / 0.72, 5.2, (z - one.spot.z) / 0.72); one.turn.set(spin(turned) * 6, 0, 0); one.age = 0; one.out = true;
      return turned;
    },
    /** 箱をたたく。中身が跳ねる */
    rattle() { press -= 3; mood = 1.2; beads.shake(6.5); },
    /** card は、指しているキーの番号（なければ -1） */
    tick(dt: number, seen: boolean, card: number, calm: boolean) {
      clock += dt; const want = +seen;
      if (calm) { pop = want; swing = goal; } else {
        up += ((want - pop) * 120 - up * 11) * dt; pop = Math.max(0, pop + up * dt); if (!want) { pop *= Math.exp(-dt * 18); up = 0; }
        press += (-sink * 260 - press * 12) * dt; sink += press * dt; swing += (goal - swing) * Math.min(1, dt * 9);
      }
      all.visible = pop > 0.02; if (!all.visible) return;
      all.scale.setScalar(Math.max(0.01, pop)); machine.scale.set(1 - sink * 0.3, 1 + sink, 1 - sink * 0.3);
      crank.rotation.z = swing;
      // 指しているキーの色が、くり返し跳ねる
      if (card >= 0 && !calm) { if (clock > hopped) { beads.shake(8.5, card); hopped = clock + 0.85; mood = Math.max(mood, 0.5); } } else hopped = 0;
      mood = Math.max(0, mood - dt);
      look.look(mood > 0 ? 'glad' : clock % 4.3 < 0.12 ? 'shut' : 'calm');
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.2 + i) * 0.04, 0, -side * (0.06 + 0.04 * Math.sin(clock * 0.9 + i * 2) + sink * 1.4)); });
      if (!calm) beads.tick(dt);
      for (const one of loose) {
        if (!one.out) continue;
        one.age += dt; one.all.visible = true;
        if (one.age < 3 && !calm) {
          one.by.y -= 17 * dt; one.spot.addScaledVector(one.by, dt); one.turn.x += one.by.z * dt; one.turn.z -= one.by.x * dt;
          const ground = rise(one.spot.x, one.spot.z) + BEAD * 0.9; if (one.spot.y < ground) { one.spot.y = ground; one.by.y *= -0.45; one.by.x *= 0.62; one.by.z *= 0.62; }
        } else if (calm) one.spot.set(one.goal.x, rise(one.goal.x, one.goal.z) + BEAD * 0.9, one.goal.z);
        one.all.position.copy(one.spot); one.all.rotation.set(one.turn.x, 0, one.turn.z);
      }
    },
  };
}
