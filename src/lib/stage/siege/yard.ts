import { BackSide, BoxGeometry, CylinderGeometry, Group, Mesh, type Object3D, SphereGeometry, Vector3 } from 'three';
import { dice, mix } from '../maths';
import { bit, fuse, solid } from '../parts';
import { gate } from './gate';
import { type Den, plain, stuff } from './look';
import { FRONT, SASH, SLAB } from './plan';
import { type Shard, FLY, rect, slabs } from './shards';
import { side } from './shell';
import type { Skins } from './walls';

const OUT = FRONT - 0.17, WIDE = 11, TOP = 8.6;
/** 屋外：れんがの外の壁と、2 階の窓、庭、向かいの家並み、空。夕方（連絡先）と、朝（お礼）で、色が変わる */
export function yard(room: Den, skins: Skins, sharp: number) {
  const { x, y, wide, high } = SASH, [l, r] = [SLAB.wide / 2, SLAB.high], [wx, ww, wy, wh] = [x - wide / 2, x + wide / 2, y - high / 2, y + high / 2], look = stuff(room, { dirt: 0.25 }), box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
  // れんがの赤みは、少し落としておく（もとの色のまま夕日を当てると、橙一色の塗り絵に見える）
  const bricks = solid(fuse([[-WIDE, -l, 0, r], [l, WIDE, 0, r], [-WIDE, WIDE, r, wy], [-WIDE, wx, wy, wh], [ww, WIDE, wy, wh], [-WIDE, WIDE, wh, TOP]].map(([x0, x1, y0, y1]) => side.away(x0, x1, y0, y1, OUT, '#b0b2b0'))), stuff(room, { skin: skins.brick, size: 2.05, bump: 1.25 }));
  const trim = solid(fuse([bit(box(l * 2 + 0.5, 0.24, 0.12), '#8e999f', { at: [0, r + 0.12, OUT - 0.02] }, 0.2), ...[-1, 1].map(s => bit(box(0.02, r, 0.19), '#8d9aa2', { at: [s * (l + 0.008), r / 2, OUT + 0.09] }, 0.2)), bit(box(wide + 0.34, 0.09, 0.24), '#a9b3b9', { at: [x, wy - 0.045, OUT - 0.07] }, 0.25), bit(box(wide + 0.26, 0.20, 0.10), '#8e999f', { at: [x, wh + 0.10, OUT - 0.02] }, 0.2), ...[-1, 1].map(s => bit(box(0.08, high, 0.14), '#dfe6ea', { at: [x + s * (wide / 2 - 0.04), y, OUT + 0.05] }, 0.4)), ...[-1, 0, 1].map(s => bit(box(wide, 0.07, 0.12), '#dfe6ea', { at: [x, y + s * (high / 2 - 0.035), OUT + 0.05] }, 0.4)), bit(box(0.045, high, 0.10), '#dfe6ea', { at: [x, y, OUT + 0.06] }, 0.4),
    bit(box(WIDE * 2, 0.16, 0.62), '#2c363f', { at: [0, TOP + 0.05, OUT - 0.26] }, 0.4), bit(new CylinderGeometry(0.07, 0.07, WIDE * 2, 12).rotateZ(Math.PI / 2), '#3c4852', { at: [0, TOP - 0.03, OUT - 0.56] }, 0.5, 0.5), bit(new CylinderGeometry(0.055, 0.055, TOP, 12), '#3c4852', { at: [6.1, TOP / 2, OUT - 0.09] }, 0.5, 0.5), ...[1.2, 3.6, 6].map(h => bit(box(0.16, 0.05, 0.10), '#4c5862', { at: [6.1, h, OUT - 0.05] }, 0.5, 0.5))]), look);
  // 窓の中：ふだんは暗く、空が映っている。明かりがつくと、カーテンのある部屋が見える
  const pane = { on: { value: 0 }, sky: { value: new Vector3(0.10, 0.17, 0.27) } }, glass = new Mesh(side.away(wx, ww, wy, wh, OUT + 0.10), plain(pane, 'uniform float on; uniform vec3 sky;', `vec2 q = vec2((vSpot.x - ${x.toFixed(2)}) / ${(wide / 2).toFixed(2)}, (vSpot.y - ${y.toFixed(2)}) / ${(high / 2).toFixed(2)}); vec3 cold = sky * (0.45 + 0.9 * smoothstep(0.35, 0.30, abs(q.x * 0.6 + q.y * 0.5 - 0.25)) * 0.35 + 0.3 * q.y); float folds = 0.86 + 0.14 * sin(q.x * 34.0), cloth = smoothstep(0.42, 0.52, abs(q.x) + 0.10 * q.y); vec3 warm = mix(vec3(1.0, 0.60, 0.22) * (0.75 + 0.25 * q.y), vec3(0.72, 0.30, 0.09) * folds, cloth); c = mix(cold, warm, on);`));
  const ground = solid(side.floor(-45, 45, -110, OUT, 0, '#8d99a3', 0.4), stuff(room, { skin: skins.cement, size: 3.4, bump: 0.6 }));
  // 向かいの家並み：振り返るときに、ちらりと見える。空を背にした影と、明かりのついた窓
  const homes = Array.from({ length: 11 }, (_, i) => ({ w: 7 + 4 * dice(i, 1), h: 5.5 + 3.5 * dice(i, 2), at: (i - 5) * 10.5 + 3 * dice(i, 3), z: -86 - 6 * dice(i, 4) })), dark = plain({}, '', 'c = mix(vec3(0.030, 0.040, 0.062), vec3(0.055, 0.052, 0.075), smoothstep(12.0, 0.0, vSpot.y));');
  const town = new Mesh(fuse(homes.flatMap(({ w, h, at, z }, i) => [box(w, h, 8).translate(at, h / 2, z), new CylinderGeometry(w * 0.60, w * 0.60, 8.6, 3).rotateX(-Math.PI / 2).scale(1, 0.62, 1).translate(at, h + w * 0.18, z), box(0.8, 2.6, 0.8).translate(at + w * 0.24, h + w * 0.42, z - 1 + dice(i, 5))])), dark), warm = new Mesh(fuse(homes.flatMap(({ w, h, at, z }, i) => [0, 1, 2].filter(n => dice(i, n, 9) > 0.45).map(n => new BoxGeometry(0.95, 1.25, 0.1).translate(at + (n - 1) * w * 0.29, h * (dice(i, n, 11) > 0.5 ? 0.70 : 0.30), z + 4.05)))), plain({}, '', 'c = vec3(0.95, 0.50, 0.16);'));
  const day = { low: { value: new Vector3() }, mid: { value: new Vector3() }, top: { value: new Vector3() } }, sky = new Mesh(new SphereGeometry(180, 40, 20).translate(0, 0, -45), plain(day, 'uniform vec3 low, mid, top;', 'vec3 d = normalize(vSpot - vec3(0.0, 0.0, -45.0)); float h = max(0.0, d.y); c = mix(mix(low, mid, smoothstep(0.0, 0.16, h + 0.05 * d.x)), top, smoothstep(0.10, 0.62, h));')); sky.material.side = BackSide; sky.renderOrder = -5; sky.material.depthWrite = false;
  // 開口のふちに、まだ残っている、ぐらついたれんが
  const own = { burst: { value: -1 } }, chunk: Shard[] = [[-0.29, 1.66], [-0.17, 1.76], [-0.30, 1.86], [-0.13, 1.96]].map(([dx, h], i) => ({ poly: rect([l + dx, h, l + 0.01, h + 0.088]), at: 0.04 * i, tint: ['#8c5945', '#9c6a50', '#7f5243', '#94604a'][i], go: [-0.35 - 0.3 * dice(i, 1), 0.2, -0.5 - 0.5 * dice(i, 2)], spin: [(dice(i, 3) - 0.5) * 3, -Math.PI / 2] })), loose = new Mesh(slabs(chunk, OUT + 0.08, 0.13), stuff(room, { before: FLY.before, sway: FLY.sway, uniforms: own, dirt: 0.35 })); loose.layers.enable(1); loose.frustumCulled = false;
  const all = new Group(); all.add(bricks, trim, glass, ground, town, warm, loose, sky);
  // 夕日は、壁の片側（外から見て左）だけに当たる。境目は、斜め
  const dusk = gate(sharp, [0, 4.5], [16, 11]); dusk.begin(); dusk.fill([[-1.5, -1], [8, -1], [8, 10], [1.85, 10]], 1); dusk.end(16 * 11 * 0.5);
  return {
    all: all as Object3D, dusk, own, at: OUT,
    /** 夕方（0）から、朝（1）へ。on は、窓の明かり */
    draw(morning: number, on: number, veil: number) {
      const put = (to: { value: Vector3 }, a: number[], b: number[]) => to.value.set(...(a.map((v, i) => mix(v, b[i], morning) * (1 - veil)) as [number, number, number])); put(day.low, [0.86, 0.34, 0.10], [0.42, 0.46, 0.52]); put(day.mid, [0.30, 0.23, 0.30], [0.22, 0.31, 0.44]); put(day.top, [0.035, 0.065, 0.145], [0.07, 0.14, 0.26]); pane.on.value = on;
    },
  };
}
