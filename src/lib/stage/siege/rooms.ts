import { BoxGeometry, type BufferGeometry, CylinderGeometry, InstancedMesh, Matrix4, Mesh, type Object3D, TorusGeometry, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { bit, fuse, slab, solid } from '../parts';
import { hardCase } from './cases';
import { gate } from './gate';
import { type Den, plain, stuff } from './look';
import { FRONT, HALF, MANY, SIDE, SLAB, WALLS, WATCH } from './plan';
import { type Finish, shell, side } from './shell';
import { rect } from './shards';
import type { Skins } from './surfaces';

const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d), [STEEL, DARK, ORANGE, WOOD] = ['#8d979f', '#1c252e', '#d9661f', '#8a6a48'];
/** 表紙の部屋：板を打ちつけたばかり。余った板と、釘のバケツ、倒れた丸いす */
function first(room: Den, skins: Skins) {
  const spare = [[1.80, -0.17, 1.92], [2.04, -0.13, 1.66], [2.30, -0.21, 1.78]].map(([x, lean, long], i) => bit(box(0.19, long, 0.03), `rgb(${[150, 142, 131].map(v => Math.round(v * (0.8 + 0.12 * i))).join()})`, { at: [x, long / 2 * Math.cos(lean), 0.11 + long / 2 * Math.sin(-lean)], turn: [lean, 0, 0.02 * (i - 1)] }, 0.2));
  const stool: BufferGeometry[] = [bit(new CylinderGeometry(0.17, 0.17, 0.04, 24), WOOD, { at: [2.95, 0.19, 1.55], turn: [0, 0.3, 1.45] }, 0.4), ...[0, 1, 2].map(i => { const a = i * 2.094; return bit(new CylinderGeometry(0.016, 0.014, 0.50, 8), WOOD, { at: [2.70, 0.19 + 0.12 * Math.cos(a), 1.62 + 0.12 * Math.sin(a)], turn: [0, 0.3, 1.45 + 0.12 * Math.cos(a)] }, 0.4); })];
  const pail = [bit(new CylinderGeometry(0.15, 0.115, 0.26, 24, 1, true), STEEL, { at: [1.72, 0.13, 0.72] }, 0.5, 0.8), bit(new CylinderGeometry(0.135, 0.135, 0.012, 24), '#3a4148', { at: [1.72, 0.215, 0.72] }, 0.5, 0.8), bit(new TorusGeometry(0.15, 0.009, 6, 28).rotateX(Math.PI / 2), STEEL, { at: [1.72, 0.26, 0.72] }, 0.5, 0.8), ...Array.from({ length: 16 }, (_, i) => bit(new CylinderGeometry(0.004, 0.004, 0.08, 5), '#b4bcc2', { at: [1.72 + 0.09 * (dice(i, 1) - 0.5) * 2, 0.235, 0.72 + 0.09 * (dice(i, 2) - 0.5) * 2], turn: [dice(i, 3) * 3, 0, dice(i, 4) * 3] }, 0.7, 0.9)), ...Array.from({ length: 9 }, (_, i) => bit(new CylinderGeometry(0.004, 0.004, 0.085, 5), '#b4bcc2', { at: [1.45 + 0.7 * dice(i, 5), 0.006, 0.55 + 0.7 * dice(i, 6)], turn: [Math.PI / 2, dice(i, 7) * 6, 0] }, 0.7, 0.9))];
  return [...shell(room, skins, 0, 7.4, { floor: 'wood', tint: '#a9afb0', low: '#566a72', ground: '#d8c2a8', far: 1.38, near: null }), solid(fuse([...spare, ...stool, ...pail]), stuff(room, { dirt: 0.3 }))];
}
/** 装備の部屋：左の窓のブラインドから、しま模様の日が入る。机の下に、偵察の車が隠れている */
function ready(room: Den, skins: Skins, sharp: number) {
  const { z, y, wide, high } = SIDE, lamps = 17, pitch = high / lamps, light = gate(sharp, [0, y], [2.9, 2.2]), tone = stuff(room, { dirt: 0.3 });
  const at: Vector3Tuple = [-2.02, 0, -5.30], legs = [[-0.84, -0.32], [0.84, -0.32], [-0.84, 0.32], [0.84, 0.32]].map(([x, d]) => bit(box(0.045, 0.76, 0.045), '#35414b', { at: [at[0] + x, 0.38, at[2] + d] }, 0.45, 0.6)), top = solid(bit(slab(1.84, 0.045, 0.78, 0.008), '#e2c8a4', { at: [at[0], 0.7875, at[2]] }, 0.42), stuff(room, { skin: skins.plank, size: 1.3, bump: 0.5, dirt: 0.1 })), rail = [bit(box(1.74, 0.06, 0.02), '#35414b', { at: [at[0], 0.72, at[2] + 0.33] }, 0.45, 0.6)];
  const things = [
    bit(box(0.46, 0.20, 0.24), ORANGE, { at: [at[0] - 0.42, 0.91, at[2] + 0.02], turn: [0, 0.2, 0] }, 0.4), bit(box(0.47, 0.035, 0.25), DARK, { at: [at[0] - 0.42, 1.018, at[2] + 0.02], turn: [0, 0.2, 0] }, 0.4), bit(new TorusGeometry(0.07, 0.011, 6, 16, Math.PI), DARK, { at: [at[0] - 0.42, 1.03, at[2] + 0.02], turn: [0, 0.2, 0] }, 0.4),
    ...[0, 1, 2, 3].map(i => bit(new TorusGeometry(0.125 - i * 0.006, 0.020, 7, 28).rotateX(Math.PI / 2), '#c9b58e', { at: [at[0] + 0.26, 0.832 + i * 0.034, at[2] - 0.05] }, 0.1)), ...[0, 1].map(i => bit(new TorusGeometry(0.052, 0.022, 8, 24).rotateX(Math.PI / 2), '#f0ad1c', { at: [at[0] + 0.62, 0.832 + i * 0.044, at[2] + 0.12] }, 0.5)),
    // 奥のロッカー 3 つ
    ...[0, 1, 2].flatMap(i => [bit(box(0.46, 1.92, 0.44), '#4a6072', { at: [-HALF + 0.24, 0.98, -7.05 - i * 0.47], turn: [0, Math.PI / 2, 0] }, 0.45, 0.4), bit(box(0.012, 1.80, 0.40), '#56707f', { at: [-HALF + 0.475, 0.98, -7.05 - i * 0.47] }, 0.5, 0.4), ...[1.62, 1.68, 1.74].map(h => bit(box(0.016, 0.018, 0.24), '#1b242c', { at: [-HALF + 0.482, h, -7.05 - i * 0.47] }, 0.2)), bit(box(0.03, 0.10, 0.022), '#c3cbd1', { at: [-HALF + 0.495, 1.02, -7.19 - i * 0.47] }, 0.7, 0.9)]),
    // 壁ぎわの、装備のケース
    hardCase(0.88, 0.33, 0.46, '#2b3237').rotateY(0.12).translate(2.9, 0, -8.9), hardCase(0.70, 0.27, 0.40, '#8b7c58').rotateY(-0.1).translate(2.84, 0.345, -8.92),
  ];
  const slats = new InstancedMesh(bit(box(0.075, 0.007, wide - 0.04), '#b9c4cc', {}, 0.5), tone, lamps), m = new Matrix4(), frame = fuse([bit(box(0.16, 0.07, wide + 0.14), '#d7dee3', { at: [-HALF - 0.02, y - high / 2 - 0.03, z] }, 0.4), bit(box(0.16, 0.07, wide + 0.14), '#d7dee3', { at: [-HALF - 0.02, y + high / 2 + 0.03, z] }, 0.4), ...[-1, 1].map(s => bit(box(0.16, high + 0.1, 0.07), '#d7dee3', { at: [-HALF - 0.02, y, z + s * (wide / 2 + 0.03)] }, 0.4))]);
  const glow = new Mesh(side.left(-HALF - 0.3, z - 2, z + 2, y - 1.4, y + 1.4), plain({}, '', 'c = mix(vec3(0.72, 0.36, 0.12), vec3(0.96, 0.78, 0.50), smoothstep(0.7, 2.9, vSpot.y));')); let was = -1;
  return {
    all: [...shell(room, skins, WALLS[1], 0, { floor: 'wood', tint: '#aeb2ae', low: '#5d6d72', ground: '#d2bda4', hole: [y - high / 2, y + high / 2, z - wide / 2, z + wide / 2], near: 1.38 }), solid(fuse([...legs, ...rail, ...things]), tone), top, solid(frame, tone), slats, glow] as Object3D[], light, table: at,
    /** 羽根の閉じ方（0〜1）。閉じると、日も細くなる */
    shut(k: number) {
      if (Math.abs(k - was) < 0.004) return; was = k; const lean = 0.42 + 1.05 * k, open = pitch * Math.max(0, 0.66 * (1 - k)); for (let i = 0; i < lamps; i++) slats.setMatrixAt(i, m.makeRotationZ(-lean).setPosition(-HALF - 0.02, y - high / 2 + (i + 0.5) * pitch, z)); slats.instanceMatrix.needsUpdate = true;
      light.begin(); let sum = 0; for (let i = 0; i < lamps; i++) { const low = y - high / 2 + i * pitch; if (open > 0.002) { light.fill(rect([-wide / 2 + 0.03, low, wide / 2 - 0.03, low + open]), 1); sum += open * wide; } } light.end(sum);
    },
  };
}
/** 作品の壁のあいだの部屋と、画面の並ぶ部屋。壁の色と床を、少しずつ変える */
export function rooms(dens: Den[], skins: Skins, sharp: number) {
  // 作品の壁のあいだ。れんがの壁と鉄の壁には、巾木も回り縁も付けない
  const about = ready(dens[1], skins, sharp), kinds: Finish[] = [{ floor: 'cement', tint: '#a3a8a4', low: '#6a6f66', ground: '#93a0a8', far: null }, { floor: 'cement', tint: '#9fa7ab', low: '#55636b', ground: '#8f9ba3', far: null, near: null }, { floor: 'wood', tint: '#a4abae', low: '#5b686e', ground: '#c9b39a', near: null }];
  const pipe = (room: Den, z0: number, z1: number, x: number, y: number, r: number, tint: string) => solid(bit(new CylinderGeometry(r, r, z1 - z0, 14).rotateX(Math.PI / 2), tint, { at: [x, y, (z0 + z1) / 2] }, 0.5, 0.6), stuff(room, { dirt: 0.3 }));
  return { about, all: [...first(dens[0], skins), ...about.all, ...Array.from({ length: MANY - 1 }, (_, i) => kinds[i % kinds.length]).flatMap((finish, i) => [...shell(dens[i + 2], skins, WALLS[i + 2], WALLS[i + 1], finish), pipe(dens[i + 2], WALLS[i + 2], WALLS[i + 1], 3.7, 2.86, 0.07, ORANGE), pipe(dens[i + 2], WALLS[i + 2], WALLS[i + 1], 3.9, 2.70, 0.05, STEEL)]), ...shell(dens[WATCH], skins, FRONT, WALLS[MANY], { floor: 'cement', tint: '#8b979e', low: '#4d5c65', ground: '#7d8b95', far: SLAB.wide / 2, near: null })] };
}
