import { Box3, Group, MathUtils, Mesh, PointLight, SpotLight, Vector3, type Object3D } from 'three';
import flash from '../../../assets/models/rescue/flash.pack?url';
import knife from '../../../assets/models/rescue/knife.pack?url';
import top from '../../../assets/models/rescue/lid.pack?url';
import medkit from '../../../assets/models/rescue/medkit.pack?url';
import pistol from '../../../assets/models/rescue/pistol.pack?url';
import rifle from '../../../assets/models/rescue/rifle.pack?url';
import shells from '../../../assets/models/rescue/shells.pack?url';
import bottom from '../../../assets/models/rescue/tray.pack?url';
import { built } from '../clad';
import { ground, surface } from '../ground';
import { isMesh, model } from '../load';
import type { Room, Stage } from '../room';
import type { Sheet } from '../sheet';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked, told } from '../egg';
import { shell, skin } from './clutch';

/** かばんの中の升目（横 16・縦 10）の、左上と右下の角（m） */
const GRID = { left: -0.405, right: 0.405, far: 0.041, near: 0.541, y: -0.085 };
const SHEET: Sheet = [[GRID.left, GRID.y, GRID.far], [GRID.right, GRID.y, GRID.far], [GRID.left, GRID.y, GRID.near]];
const cell = (column: number, row: number): [number, number] => [GRID.left + column / 16 * (GRID.right - GRID.left), GRID.far + row / 10 * (GRID.near - GRID.far)];

/** 机のまわりの部屋。真鍮の帯と、ろう引きの革のつやに映る：左上の灯り・低い天井・右の窓の青い光・手前の暖炉・うしろの壁・机の板 */
const ROOM: Parameters<Stage['mirror']> = ['#241a13', [
  ['#ffd7a2', 16, [-3.4, 4.4, -0.8], [1.7, 0.1, 1.3]], ['#c9ae8c', 1.0, [0.5, 5.6, 1], [11, 0.1, 9]], ['#8fb0dc', 2.6, [6.4, 2.6, 3.0], [0.1, 2.6, 3.4]],
  ['#ffd2a0', 1.7, [-1.5, 3.1, 8], [7, 3.4, 0.1]], ['#ffc88c', 1.3, [1.5, 2.6, -7.5], [6, 1.6, 0.1]], ['#4a3120', 0.7, [0, -1.4, 0], [12, 0.1, 12]],
]];
/** 実物のかばんを見せる、横長の版面（world-rescue-sections.css の条件とそろえる）。ほかの窓では、ページのほうに、かばんの写真が置いてある */
const BROAD = '(min-width: 1100px) and (min-height: 620px) and (min-aspect-ratio: 5/4) and (max-aspect-ratio: 235/100)';
/** 引き金のまわりの、指をかける所。拳銃の真ん中からの差（拳銃そのものの m） */
const FINGER = [0.029, -0.0064] as const;
/** 指にかけて回す長さ（秒） */
const SPIN = 1.15;

/** 机の上。横長の窓では、開いたアタッシュケースを置く。ほんものの持ち物が、作品と一緒に、升目に詰めてある（作品の置き場所は RescueWorks の PLACES）。拳銃は、押すと回る。表紙で拾った金のたまごも、ここに入る */
export const CASE: Room = {
  sheets: { case: SHEET },
  async build({ scene, each, mirror }) {
    const lamp = new SpotLight('#ffdcae', 11.5, 6, 0.75, 0.9, 1.6);
    lamp.position.set(-0.8, 1.25, -0.15);
    lamp.target.position.set(0.05, 0, 0.3);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(2048);
    lamp.shadow.autoUpdate = false;
    lamp.shadow.needsUpdate = true;
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.002;
    lamp.shadow.radius = 5;
    const fill = new PointLight('#7f9cc0', 0.9, 5, 1.5);
    fill.position.copy(new Vector3(1.2, 0.8, 0.9));
    scene.add(lamp, lamp.target, fill);
    const board = surface('wood_table_worn', { tint: '#8d7a66', rough: 0.9 }).then(wood => { scene.add(ground(wood, { at: [0, -0.133, 0.2], size: [4, 4], cells: 1, tile: 1.3 })); });
    const broad = matchMedia(BROAD), all = new Group();
    // スマホの画面は、どう持っても、横長の版面にはならない。かばんも持ち物も、読みこまない（小さな画面でも、表示を縮めている人には、横長の版面が出る）
    if (!broad.matches && Math.max(screen.width, screen.height) < 1100) return board;
    const [[tray, lid], [gun, long, blade, bomb, kit, rounds], envMap] = await Promise.all([
      Promise.all([bottom, top].map(built)), Promise.all([pistol, rifle, knife, flash, medkit, shells].map(model)), mirror(...ROOM), board,
    ]);
    scene.add(all);
    // ふたは、奥の縁を軸に開く
    const hinge = new Group().add(lid);
    hinge.rotation.x = -2.3;
    all.add(tray, hinge);
    for (const one of [tray, lid, gun, long, blade, bomb, kit, rounds]) one.traverse(part => { if (isMesh(part)) Object.assign(part.material, { envMap, envMapIntensity: one === tray || one === lid ? 1.1 : 0.8 }); });
    /** 物を、升目の真ん中へ。大きさは、升目に収まるように決める。wide なら、横の長さだけで決める */
    const pack = (one: Object3D, [c0, r0, c1, r1]: number[], wide = false) => {
      const box = new Box3().setFromObject(one), size = box.getSize(new Vector3()), middle = box.getCenter(new Vector3());
      const [[x0, z0], [x1, z1]] = [cell(c0, r0), cell(c1, r1)];
      const scale = 0.92 * (wide ? (x1 - x0) / size.x : Math.min((x1 - x0) / size.x, (z1 - z0) / size.z));
      one.position.set(-middle.x, -box.min.y, -middle.z);
      const seat = new Group().add(one);
      seat.scale.set(scale, scale, wide ? scale * 0.86 : scale);
      seat.position.set((x0 + x1) / 2, GRID.y, (z0 + z1) / 2);
      all.add(seat);
      return seat;
    };
    pack(long, [0, 5, 9, 7], true);
    const held = pack(gun, [0, 7, 4, 10]);
    pack(kit, [4, 7, 7, 10]);
    pack(rounds, [7, 7, 8, 10]);
    pack(bomb, [8, 7, 9, 10]);
    pack(blade, [9, 8, 15, 10]);
    // 右下の隅の 1 升は、金のたまごのために空けてある
    const gem = new Mesh(shell(0.046), skin('gold'));
    gem.rotation.set(Math.PI / 2, 0, 0.5);
    const [gx, gz] = cell(15.5, 9.5);
    // 形は下の端が原点なので、寝かせた長さの半分だけ戻して、升目の真ん中へ置く
    gem.position.set(gx + 0.005, GRID.y + 0.019, gz - 0.020);
    gem.castShadow = true;
    all.add(gem);

    // 指をかける所を軸に、二度回して、元の升目へ戻す
    const spin = new Group();
    spin.position.set(held.position.x + FINGER[0] * held.scale.x, GRID.y, held.position.z + FINGER[1] * held.scale.x);
    all.add(spin);
    spin.attach(held);
    const hit = poked('pistol', 'spin');
    let [at, up, kept] = [9, 0, false];
    each((_, seconds) => {
      if (hit() && at > SPIN) { at = 0; soundFX.playEgg('spin', { pan: -0.15, vary: 0 }); }
      at += seconds;
      const t = Math.min(1, at / SPIN), turn = MathUtils.smootherstep(t, 0.05, 0.92);
      const want = at < SPIN ? 0 : isPointed('pistol') ? 0.010 : 0;
      up += (want - up) * (1 - Math.exp(-seconds * 12));
      const lift = at < SPIN ? 0.085 * Math.sin(Math.PI * Math.min(1, t * 1.06)) ** 0.8 : 0;
      spin.position.y = GRID.y + up + (calm ? lift * 0.2 : lift);
      spin.rotation.set(calm ? 0 : 0.5 * Math.sin(Math.PI * t) + up * 6, calm ? 0 : -Math.PI * 4 * turn, 0);
      gem.visible = told('gold') === 'yes';
      const moving = at < SPIN + 0.1 || Math.abs(want - up) > 0.0003 || gem.visible !== kept || all.visible !== broad.matches;
      [kept, all.visible] = [gem.visible, broad.matches];
      if (moving) { lamp.shadow.needsUpdate = true; keepDrawing(); }
    });
  },
};
