import { compactGraphics } from '../../graphics';
import { CylinderGeometry, Group, Mesh, PerspectiveCamera, Scene, SphereGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { dice, mix, ramp } from '../maths';
import { hop } from '../reel';
import { onto } from '../sheet';
import { air, backdrop, bloom, cast, DAY, drawn, lamp, paint, type Puff, puffs } from './gouache';
import { ground, strew, tufts } from './meadow';
import { type Closet, rabbit } from './rabbit';
import { ball, box, flowers, GOLD, LEATHER, NAVY, ring, rod, spun, hue } from './things';

/** 板壁。1 枚ずつ、色と出っぱりを変える */
const wall = () => weld(Array.from({ length: 34 }, (_, i) => { const x = -9.2 + i * 0.56; return box([x, 1.9, -0.06 + 0.05 * dice(i, 1)], [0.545, 4.6, 0.10], ['#c08b57', '#b57f4c', '#c99762', '#ab7645'][Math.floor(dice(i, 2) * 4)], [0, (dice(i, 3) - 0.5) * 0.02, 0]); }).concat([box([0, 0.10, 0.10], [19, 0.24, 0.16], '#8a5a37'), box([0, 3.72, 0.16], [19, 0.26, 0.30], '#7b4f30')]));
/** 上の丸い、青い扉 */
const door = () => { const [w, y] = [1.34, 1.36], arch = (r: number, z: number, deep: number, color: string) => [part(new CylinderGeometry(r, r, deep, 44).rotateX(Math.PI / 2), color, { at: [0, y, z] }), box([0, y / 2, z], [r * 2, y, deep], color)]; return weld([...arch(w / 2 + 0.16, 0.10, 0.16, '#7b4f30'), ...arch(w / 2, 0.16, 0.12, '#3f6bbd'), ...[-0.42, -0.14, 0.14, 0.42].map(x => box([x, 0.98, 0.225], [0.016, 1.9, 0.02], '#2c4e95')), ring([0, 1.42, 0.235], 0.250, 0.040, GOLD, [0, 0, 0]), box([0, 1.42, 0.245], [0.50, 0.030, 0.03], GOLD), box([0, 1.42, 0.245], [0.030, 0.50, 0.03], GOLD), ...[0.46, 1.02].map(h => box([-0.30, h, 0.235], [0.72, 0.075, 0.03], '#26394f')), ball([0.50, 0.94, 0.27], 0.060, GOLD), box([0, 0.06, 0.42], [1.9, 0.14, 0.62], '#a3a5ab'), box([0, 0.0, 0.76], [2.3, 0.12, 0.6], '#b8b8ba')]); };
export const barrel = () => { const stave = (x: number, y: number, z: number) => { const a = Math.atan2(z, x), n = Math.floor((a + Math.PI) / (Math.PI * 2) * 14); return hue(Math.abs(y - 0.20) < 0.036 || Math.abs(y - 0.72) < 0.036 ? '#33506b' : ['#a86f3f', '#b87e4b', '#9b6437'][n % 3]); }; return weld([spun([[0.28, 0], [0.33, 0.10], [0.365, 0.28], [0.372, 0.46], [0.365, 0.64], [0.33, 0.82], [0.29, 0.92], [0.262, 0.92], [0.262, 0.70]], stave, 56), ...[0.20, 0.72].map(y => ring([0, y, 0], y < 0.5 ? 0.352 : 0.350, 0.020, '#33506b'))]); };

/** 連絡先：みんなの隠れ家の戸口。文章は、軒から下げた看板に書いてある */
export function gate(kit: Closet) {
  const lite = typeof document === 'undefined' || compactGraphics();
  const sky = air({ ...DAY, sun: [-0.52, 0.66, 0.62], glow: [0.5, 0.9, 0.7, 0.6] }, [20, 90]), scene = new Scene(), camera = new PerspectiveCamera(28, 1.778, 0.3, 60), land = ground(sky), sign = new Group(), plank = weld([...[0, 1, 2, 3].map(i => box([0, 0.92 - i * 0.613, 0], [4.10, 0.600, 0.09], ['#f7e6bd', '#f3dfb0', '#f8e9c4', '#f2dcab'][i])), ...[-1, 1].flatMap(s => [box([s * 1.86, 0, -0.06], [0.17, 2.5, 0.06], LEATHER), ...[0.92, 0.307, -0.307, -0.92].map(y => ball([s * 1.86, y, 0.05], 0.026, '#7b4f30', [1, 1, 0.5], 10)), ring([s * 1.45, 1.27, 0], 0.058, 0.014, GOLD, [0, 0, 0])])]);
  // 看板の四すみの、銅の巻き飾り
  const scrolls = weld([-1, 1].flatMap(s => [-1, 1].flatMap(t => [ring([s * 1.80, t * 1.03, 0.062], 0.075, 0.011, '#bf6f4e', [0, 0, 0]), ring([s * 1.66, t * 1.08, 0.062], 0.045, 0.009, '#bf6f4e', [0, 0, 0]), rod([s * 1.60, t * 1.115, 0.062], [s * 1.18, t * 1.115, 0.062], 0.008, '#bf6f4e', 0.003), rod([s * 1.875, t * 0.95, 0.062], [s * 1.875, t * 0.58, 0.062], 0.008, '#bf6f4e', 0.003)])));
  sign.add(drawn(plank, sky, { grain: 2.6, rag: 0.22, thick: 0.0012 }), drawn(scrolls, sky, { grain: 9, rag: 0.1, thick: 0 }), drawn(weld([-1, 1].map(s => rod([s * 1.45, 1.28, 0], [s * 1.45, 2.30, 0], 0.020, '#d9b779'))), sky, { thick: 0.0010 }));
  const board = onto(sign, 4.10, 2.45, [0, 0.0, 0.055]), hook = new Group(), front = drawn(wall(), sky, { grain: 1.7, rag: 0.24, thick: 0.0010 }), entry = drawn(door(), sky, { grain: 2.6, rag: 0.22 }), glass = new Mesh(part(new CylinderGeometry(0.235, 0.235, 0.02, 32).rotateX(Math.PI / 2), '#ffdf9c', { at: [0, 1.42, 0.226] }), lamp(sky)), tub = drawn(barrel(), sky, { grain: 3.4, rag: 0.26 }), inside = new Mesh(part(new CylinderGeometry(0.262, 0.262, 0.02, 30), '#2a1a20', { at: [0, 0.74, 0] }), paint(sky)), lid = drawn(weld([part(new CylinderGeometry(0.300, 0.300, 0.045, 40), '#b87e4b', { at: [0, 0, 0] }), box([0, 0.026, 0], [0.50, 0.014, 0.012], '#7b4f30'), box([0, 0.026, 0.13], [0.44, 0.014, 0.010], '#7b4f30'), box([0, 0.026, -0.13], [0.44, 0.014, 0.010], '#7b4f30')]), sky, { grain: 4, rag: 0.24 }), imp = rabbit(kit, sky);
  const light = drawn(weld([rod([0, 0.30, -0.24], [0, 0.30, 0], 0.016, NAVY), ring([0, 0.21, 0], 0.060, 0.010, NAVY, [0, 0, 0]), part(new CylinderGeometry(0.03, 0.12, 0.08, 6), NAVY, { at: [0, 0.12, 0] }), part(new CylinderGeometry(0.11, 0.09, 0.03, 6), NAVY, { at: [0, -0.15, 0] }), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return rod([Math.cos(a) * 0.088, -0.14, Math.sin(a) * 0.088], [Math.cos(a) * 0.100, 0.09, Math.sin(a) * 0.100], 0.008, NAVY); })]), sky, { thick: 0.0010 }), flame = new Mesh(part(new SphereGeometry(0.075, 16, 12), '#ffd27a', { size: [0.85, 1.2, 0.85] }), lamp(sky));
  const [dx, bx] = [1.90, 3.28]; entry.position.set(dx, 0, 0.02); glass.position.copy(entry.position); hook.position.set(-1.72, 3.62, 0.42); sign.position.y = -2.10; hook.add(sign); light.position.set(0.80, 2.10, 0.34); flame.position.copy(light.position); flame.position.y -= 0.03; tub.position.set(bx, 0, 0.92); inside.position.copy(tub.position); lid.position.set(bx, 0.94, 0.92); imp.all.position.set(bx, 0, 0.92); imp.all.scale.setScalar(0.92);
  const ivy: Puff[] = [[4.6, 3.75, 0.25, 0.42], [3.7, 3.95, 0.25, 0.36], [5.4, 3.5, 0.3, 0.52], [5.6, 2.7, 0.2, 0.40], [5.9, 1.9, 0.2, 0.34], [2.9, 4.05, 0.2, 0.28], [-5.2, 3.9, 0.3, 0.55], [-4.4, 4.0, 0.3, 0.40], [-5.7, 3.1, 0.2, 0.42], [-5.9, 0.35, 0.6, 0.55], [-5.0, 0.20, 0.7, 0.40], [5.7, 0.35, 0.5, 0.52]];
  scene.add(backdrop(sky), land, front, entry, glass, hook, light, flame, tub, inside, lid, imp.all, puffs(sky, bloom(ivy, 9, 4, [0.22, 0.40]), { pal: sky.leaf, grain: 3.2, rag: 0.5, swell: 0.12, detail: lite ? 1 : 2 }), tufts(sky, strew(lite ? 74 : 150, 9, [-7, 7], [0.25, 4.2], (x, z) => !(x > 0.7 && x < 3.2 && z < 1.6) && Math.hypot(x - bx, z - 0.92) > 0.42).map((at, i) => ({ at, size: 0.22 + 0.2 * dice(i, 7), tone: dice(i, 8) * 0.9 }))), drawn(flowers(strew(lite ? 17 : 26, 21, [-5.4, 5.6], [0.6, 3.4], (x, z) => !(x > 0.7 && x < 3.2 && z < 1.8) && Math.hypot(x - bx, z - 0.92) > 0.5), 8), sky, { grain: 12, rag: 0.1, thick: 0.0008 }));
  cast(tub, 0.006); const [a, b] = [new Vector3(), new Vector3()];
  return {
    scene, camera, sky, board, tub,
    /** t：樽を押してからの秒。耳が出て、ふたが持ちあがり、また隠れる */
    tick(time: number, dt: number, pointer: { x: number; y: number }, t: number, touch: number, broad: boolean) {
      sky.time.value = time; // 広い版面では、看板から樽までが、いつも横に収まるように引く。狭い版面では、看板を出さず、戸口だけを見せる
      const x = broad ? 0 : 2.40; hook.visible = broad; camera.fov = broad ? 2 * Math.atan(Math.tan(Math.PI * 14 / 180) * Math.max(1, 1.76 / camera.aspect)) * 180 / Math.PI : 24; camera.position.set(x + pointer.x * 0.14, 1.95 - pointer.y * 0.05, 9.4); camera.lookAt(x, broad ? 1.86 : 1.55, 0); camera.updateProjectionMatrix();
      hook.rotation.z = 0.0105 * Math.sin(time * 0.9) + pointer.x * 0.004; hook.rotation.x = 0.012 * Math.sin(time * 0.66 + 1);
      const out = t < 0 ? 0 : ramp(0.10, 0.75, t) * (1 - ramp(4.2, 4.7, t)), up = t < 0 ? 0 : ramp(0.55, 1.15, t) * (1 - ramp(4.1, 4.5, t)), shake = t < 0 ? touch : 1 - ramp(0, 0.2, t); imp.all.visible = out > 0.01; imp.all.position.y = mix(-0.42, 0.40, out) - 0.08 * (1 - up);
      imp.pose({ turn: t < 0 ? 0 : 0.55 * Math.sin((t - 1.3) * 1.9) * up, nod: 0.02, tilt: 0.05 * Math.sin(time * 1.3), hands: [a.set(-0.24, 0.54, 0.17), b.set(0.24, 0.54, 0.17)], perk: 0.7, shut: t > 1.9 && t < 2.1 ? 1 : 0 }, time, dt);
      lid.position.y = 0.94 + 0.012 * shake * Math.abs(Math.sin(time * 14)) + out * 0.62 + 0.03 * hop(t, 4.2, 4.8); lid.rotation.set(0.04 * Math.sin(time * 1.3) * up, 0, 0.03 * shake * Math.sin(time * 15) + 0.10 * up * Math.sin(time * 1.7)); tub.rotation.z = 0.010 * shake * Math.sin(time * 15);
    },
  };
}
