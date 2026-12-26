import { BoxGeometry, Color, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector2 } from 'three';
import crate from '../../../assets/models/portal/crate.pack?url';
import wireless from '../../../assets/models/portal/radio.pack?url';
import { drift } from '../drift';
import { calm } from '../egg';
import { wind } from '../leaves';
import type { Gate } from '../gate';
import { model } from '../load';
import { put } from '../put';
import type { Room } from '../room';
import { onto, type Sheet } from '../sheet';
import { ENTRY, reach } from './arms';
import { chamber, framed, lightPanel, shell, skins, walls } from './panels';
import { PINS, turret, wake } from './turret';

const EXIT: Gate = { at: [1.2, 1.8, -12], turn: 0, size: [1.96, 3.2], color: '#ff7a14' };
/** 床の大きなボタンの場所 */
const PAD = [3.35, -6.2] as const;
const sheets: Record<string, Sheet> = {};

const ring = (points: [number, number][]) => new LatheGeometry([...points].reverse().map(([r, y]) => new Vector2(r, y)), 72);

/** 最後の試験室：立方体が落ちてきて、床の大きなボタンを押す。印の列が青から橙に変わり、出口の先に、外の光が見える */
export const BUTTON: Room = {
  entry: ENTRY,
  exit: EXIT,
  pins: PINS,
  sheets,
  async build(stage) {
    const { scene, each } = stage;
    const [skin, box, radio, guard] = await Promise.all([skins(), model(crate), model(wireless), wake()]);
    const face = (side: string) => (column: number, row: number) => {
      if (side === 'back' && (column === 5 || column === 6) && row < 3) return null;
      if (side === 'roof' && (column === 7 || column === 8) && row === 4) return null;
      return { dark: side === 'back' ? row === 4 || column < 2 : side === 'left' ? row === 0 || row === 3 : side === 'right' ? row > 2 : side === 'floor' ? column === 0 : false };
    };
    scene.add(...walls(skin, chamber(10, 10, 5, { left: face('left'), right: face('right'), back: face('back'), floor: face('floor'), roof: face('roof') }), 41), framed(skin.pale, EXIT), shell([-7, -0.6, -13.2], [7, 9, 2]));
    scene.add(lightPanel([-2.4, 5.8, -4.2], [2.3, 0.6], { power: 100 }).group, lightPanel([3.35, 5.8, -8.6], [2.3, 0.6], { power: 95 }).group);

    const base = new Mesh(ring([[0, 0.07], [0.94, 0.07], [0.98, 0.13], [1.04, 0.16], [1.12, 0.16], [1.30, 0.06], [1.34, 0]]), new MeshStandardMaterial({ color: '#aeb6bb', metalness: 0.55, roughness: 0.38 }));
    const red = new MeshStandardMaterial({ color: '#c8140c', roughness: 0.28, emissive: new Color('#ff1a0a'), emissiveIntensity: 0.12 });
    const cap = new Mesh(ring([[0, 0.20], [0.55, 0.195], [0.80, 0.17], [0.89, 0.12], [0.90, 0]]), red);
    for (const one of [base, cap]) { one.position.set(PAD[0], 0, PAD[1]); one.castShadow = one.receiveShadow = true; }
    const heavy = put(box, [PAD[0], 7, PAD[1]], 0.55);
    scene.add(base, cap, heavy, put(radio, [-4.6, 0, -7.4], 0.9, 0.85));

    // ボタンから出口まで続く、床の印
    const path: [number, number][] = [];
    for (let z = PAD[1] - 1.55; z > -9.6; z -= 0.3) path.push([PAD[0], z]);
    for (let x = PAD[0]; x > 1.2; x -= 0.3) path.push([x, -9.75]);
    for (let z = -9.75; z > -11.9; z -= 0.3) path.push([1.2, z]);
    const dots = new InstancedMesh(new BoxGeometry(0.13, 0.006, 0.13), new MeshBasicMaterial({ color: '#fff' }), path.length), seat = new Matrix4();
    path.forEach(([x, z], i) => dots.setMatrixAt(i, seat.setPosition(x, 0.012, z)));
    dots.frustumCulled = false;
    const [cold, warm, tone] = [new Color('#18a0f5').multiplyScalar(2.2), new Color('#ff7a14').multiplyScalar(2.6), new Color()];
    path.forEach((_, i) => dots.setColorAt(i, cold));
    scene.add(dots);

    const sign = reach(stage, skin, { at: [-2.15, 2.1, -6.7], turn: 0.14, size: [4.5, 3.4], root: [-6, 2.4, -8.9], joint: [-1.6, 0.3, -0.9] });
    sheets.sign4 = onto(sign.plate, 4.5, 3.4);
    scene.add(drift({ count: 160, size: 0.010, box: [10, 5, 10], flow: [0.01, -0.01, 0.01], stray: 0.4, color: '#ffffff', power: 0.8, opacity: 0.5, glow: true }));

    turret(stage, guard);

    let [height, speed, pressed, landed] = [6.6, 0, 0, false];
    each((now, seconds) => {
      wind.value = now.clock;
      if (now.chapter < 4.06) { [height, speed, landed] = [6.6, 0, false]; }
      // 動きを減らす設定では、落ちる途中で止まって見えないよう、はじめから載せておく
      else if (calm) { [height, landed, pressed] = [0.14, true, 1]; }
      else if (!landed) {
        const step = Math.min(seconds, 0.034);
        speed -= 9.8 * step;
        height += speed * step;
        if (height < 0.14) { height = 0.14; speed *= -0.26; if (Math.abs(speed) < 0.5) landed = true; }
      }
      const down = height < 0.4 ? 1 : 0;
      pressed += (down - pressed) * (1 - Math.exp(-seconds * (down ? 9 : 5)));
      heavy.position.y = height - 0.075 * pressed + 0.05;
      heavy.rotation.set(0.35 * Math.max(0, height - 0.6) * 0.2, 0.55, 0);
      cap.position.y = -0.075 * pressed;
      red.emissiveIntensity = 0.12 + 0.6 * pressed;
      const lit = pressed * (path.length + 6);
      path.forEach((_, i) => dots.setColorAt(i, tone.copy(cold).lerp(warm, Math.min(1, Math.max(0, lit - i)))));
      dots.instanceColor!.needsUpdate = true;
    });
  },
};
