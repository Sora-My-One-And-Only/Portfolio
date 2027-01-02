import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, SphereGeometry, Vector3, type Texture } from 'three';
import { earShape } from './bots';
import { face } from './face';
import { plant } from './planet';
import { blob, CHROME, inlay, join, paint, puck, RUBBER, spin, tube } from './shapes';
import { CABLE, GLASS, plastic, SEAL, SHELL, SILVER, toy } from './studio';

/** 胴の幅・屋根の高さ・底の深さ・奥行き（どれも半分）と、真ん中の高さ・星球の色・飛ぶ紙飛行機の数 */
const [RX, ROOF, BASE, RZ, MID, HUE, PLANES] = [3.3, 3.25, 2.25, 2.9, 5.05, '#08bdb4', 7];
/** 口と顔の高さ（胴の真ん中から） */
const [SLOT, LOOK] = [-1.2, 0.72];

/** かまぼこ形の輪郭まで、真ん中から a の向きに、どれだけ離れているか。上は半円で、下は角の丸い箱 */
const edge = (a: number) => { const [c, s] = [Math.cos(a), Math.sin(a)], e = s > 0 ? 2.15 : 6; return (Math.abs(c / RX) ** e + Math.abs(s / (s > 0 ? ROOF : BASE)) ** e) ** (-1 / e); };
/** 胴の正面の高さ（奥行きの向き） */
const door = (x: number, y: number) => RZ * Math.max(0, 1 - (Math.hypot(x, y) / edge(Math.atan2(y, x))) ** 7) ** (1 / 7);
/** かまぼこ形の胴。奥行きの向きは、角の丸い箱 */
function loaf() {
  const shape = new SphereGeometry(1, 96, 64), p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = ((Math.hypot(x, y) / edge(Math.atan2(y, x))) ** 7 + Math.abs(z / RZ) ** 7) ** (-1 / 7); p.setXYZ(i, x * k, y * k, z * k); }
  shape.deleteAttribute('uv'); shape.computeVertexNormals();
  return shape as BufferGeometry;
}
const strip = (shape: BufferGeometry) => { shape.deleteAttribute('uv'); return shape; };
/** 正面の戸の縁。輪郭の内側を、ひと回りする */
const frame = (k: number, thick: number) => tube(Array.from({ length: 97 }, (_, i): [number, number, number] => { const a = i / 96 * Math.PI * 2 - 1.2, r = edge(a) * k, [x, y] = [Math.cos(a) * r, Math.sin(a) * r]; return [x, y, door(x, y)]; }), () => thick, { seg: 180, round: 12, open: true });

/** 折った紙飛行機。先が +z を向く */
function plane() {
  const P = [[0, 0, 1.1], [-0.85, 0.12, -0.8], [-0.1, 0, -0.8], [0, -0.36, -0.72], [0.1, 0, -0.8], [0.85, 0.12, -0.8]], at = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5].flatMap(i => P[i]), shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); shape.computeVertexNormals();
  return shape;
}

/** 連絡先の章の主役：1 本の柱に載った、兎の耳の郵便受け。連絡のボタンに触れると、横の旗が上がり、口から、紙飛行機が次々に飛び立つ。3 回たたくと、中の迷子が、便りと一緒に飛び出す */
export function post(sheet: Texture) {
  const all = new Group(), box = new Group(), skin = toy(), [spot, q] = [new Vector3(), new Quaternion()];
  const mesh = (shape: BufferGeometry, parent: Object3D = box) => { const one = new Mesh(shape, skin); one.castShadow = one.receiveShadow = true; parent.add(one); return one; };
  plant(0, -1.2, q, spot, -0.1); box.position.copy(spot); all.add(box);
  mesh(join(
    paint(puck(1.9, 0.26, 0.2), HUE).translate(0, 0.36, 0), paint(puck(0.66, 1.3, 0.1), SILVER, CHROME).translate(0, 1.7, 0), paint(puck(1.15, 0.2, 0.14), HUE).translate(0, MID - BASE - 0.04, 0),
    paint(loaf().translate(0, MID, 0), SHELL), paint(frame(0.9, 0.15).translate(0, MID, 0), HUE),
    // 口：黒い穴と、まわりの輪
    paint(strip(inlay(1.55, 0.2, 4, (x, y) => door(x, y + SLOT) + 0.1, 0.03, 8, 56)), GLASS, RUBBER).translate(0, MID + SLOT, 0), paint(blob(1.72, 0.37, 0.1, 4, 40).translate(0, MID + SLOT, RZ - 0.04), HUE),
    ...[-1, 1].flatMap(side => [paint(puck(0.58, 0.1, 0.07, 32), SILVER, CHROME).translate(side * 1.3, MID + ROOF * 0.915, 0), paint(blob(0.48, 0.17, 0.42, 2.6, 24), HUE).translate(side * 1.3, MID + ROOF * 0.95, 0)])));
  const look = face(sheet, 2.1, 0.94, (x, y) => door(x, y + LOOK) + 0.02); look.all.position.y = MID + LOOK; box.add(look.all);
  const ears = [1, -1].map(side => { const one = mesh(earShape(side, 48, 24)); one.position.set(side * 1.3, MID + ROOF * 0.95, 0); one.scale.setScalar(4.8); return one; });
  // 横の旗。ふだんは、斜め下へ寝ていて、便りを出すと、まっすぐ上がる
  const flag = new Group(); flag.position.set(RX + 0.12, MID - 0.5, 1); box.add(flag);
  mesh(join(paint(tube([[0, 0, 0], [0, 1.1, 0], [0, 2.3, 0]], () => 0.11, { seg: 10, round: 12 }), SILVER, CHROME), paint(blob(0.74, 0.5, 0.1, 3.6, 28), CABLE).translate(0.7, 1.86, 0), paint(blob(0.28, 0.28, 0.28, 2, 18), SEAL, RUBBER)), flag);
  const planes = new InstancedMesh(plane(), plastic('#ffffff', { side: DoubleSide, clearcoat: 0.3 }), PLANES), m = new Matrix4(), NONE = new Matrix4().makeScale(0, 0, 0), guide = new Object3D(), ahead = new Vector3();
  planes.instanceMatrix.setUsage(DynamicDrawUsage); planes.castShadow = true; planes.frustumCulled = false; for (let i = 0; i < PLANES; i++) planes.setMatrixAt(i, NONE); all.add(planes);
  const fly = Array.from({ length: PLANES }, () => 9);
  /** 紙飛行機の道：口から出て、郵便受けのまわりを回りながら、上へ抜ける */
  const way = (i: number, t: number, out: Vector3) => { const a = 1.57 - t * (2.6 + spin(i) * 0.9) * (i % 2 ? 1 : -1), r = 2.6 + 5.2 * Math.min(1, t * 1.5) + Math.max(0, t - 0.7) * 9; return out.set(Math.cos(a) * r, MID + SLOT + 0.2 + t * t * (6.5 + spin(i + 3) * 3) + Math.sin(t * 7 + i) * 0.4, Math.sin(a) * r).add(spot); };
  let [pop, up, press, sink, wave, mood, next, turnNo, knocks, lastKnock] = [0, 0, 0, 0, 0, 0, 0, 0, 0, -9];
  return {
    all,
    /** 胴の真ん中（舞台の座標） */
    heart: new Vector3(0, MID, 0.6).add(spot),
    /** 便りの口の、すぐ前 */
    mouth: new Vector3(0, MID + SLOT - 0.6, RZ + 0.2).add(spot),
    /** たたく。戻り値は、3 回続けてたたかれたか */
    knock(clock: number) { knocks = clock - lastKnock < 1.6 ? knocks + 1 : 1; lastKnock = clock; press -= 3.2; mood = 1.2; return knocks >= 3; },
    tick(dt: number, clock: number, seen: boolean, calling: boolean, calm: boolean) {
      const want = +seen;
      if (calm) { pop = want; wave = +calling; }
      else {
        up += ((want - pop) * 120 - up * 11) * dt; pop = Math.max(0, pop + up * dt); if (!want) { pop *= Math.exp(-dt * 18); up = 0; }
        press += (-sink * 260 - press * 12) * dt; sink += press * dt; wave += (+calling - wave) * Math.min(1, dt * 10);
        if (calling && seen && clock > next) { next = clock + 0.34; fly[turnNo++ % PLANES] = 0; press -= 1.1; }
      }
      all.visible = pop > 0.02; if (!all.visible) return;
      box.scale.set(pop * (1 - sink * 0.3), pop * (1 + sink), pop * (1 - sink * 0.3));
      mood = Math.max(0, mood - dt); look.look(calling || mood > 0 ? 'glad' : clock % 4.7 < 0.12 ? 'shut' : 'calm');
      ears.forEach((ear, i) => { const side = i ? -1 : 1; ear.rotation.set(Math.sin(clock * 1.2 + i) * 0.04, 0, -side * (0.16 + 0.04 * Math.sin(clock * 0.9 + i * 2) + sink * 1.4)); });
      flag.rotation.z = -2.0 * (1 - wave) + (calm ? 0 : wave * 0.1 * Math.sin(clock * 9));
      fly.forEach((t, i) => {
        if (t > 1) { if (t < 8) { fly[i] = 9; planes.setMatrixAt(i, NONE); } return; }
        fly[i] = t + dt / 2.1; way(i, t, guide.position); way(i, t + 0.02, ahead); guide.up.set(0, 1, 0); guide.lookAt(ahead); guide.rotateZ((i % 2 ? 1 : -1) * 0.5); guide.scale.setScalar(0.95 * Math.min(1, t * 9) * Math.min(1, Math.max(0.001, (1 - t) * 5))); guide.updateMatrix(); planes.setMatrixAt(i, m.copy(guide.matrix));
      });
      planes.instanceMatrix.needsUpdate = true;
    },
  };
}
