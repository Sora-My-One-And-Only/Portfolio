import { BoxGeometry, Group, Mesh, PlaneGeometry } from 'three';
import { ramp } from '../maths';
import { bit, fuse, solid } from '../parts';
import { type Den, plain, stuff } from './look';
import { HOLE, SHOT, WALLS } from './plan';
import type { Shot } from './shots';

/** 穴の中に立つ、作品の絵。次へ進むと、戸板のように、奥へ倒れる */
export function frames(rooms: Den[], works: Shot[]) {
  const { wide, high } = SHOT, base = HOLE.y - high / 2, rim = (w: number, h: number, x: number, y: number) => bit(new BoxGeometry(w, h, 0.05), '#1a232c', { at: [x, y, -0.01] }, 0.55, 0.5);
  return works.map((one, i) => {
    const all = new Group(), z = WALLS[i + 1]; let down = 0;
    all.add(new Mesh(new PlaneGeometry(wide, high).translate(0, high / 2, 0.020), plain({ map: { value: one.map } }, 'uniform sampler2D map;', 'c = texture2D(map, vUv).rgb;')), solid(fuse([rim(wide + 0.05, 0.03, 0, -0.012), rim(wide + 0.05, 0.03, 0, high + 0.012), rim(0.03, high, -wide / 2 - 0.012, high / 2), rim(0.03, high, wide / 2 + 0.012, high / 2), bit(new BoxGeometry(wide, high, 0.02), '#27323c', { at: [0, high / 2, -0.02] }, 0.3), ...[-1, 1].map(s => bit(new BoxGeometry(0.05, base, 0.05), '#1a232c', { at: [s * (wide / 2 - 0.24), -base / 2, -0.03] }, 0.5, 0.5))]), stuff(rooms[i], { dirt: 0.1 })));
    return {
      all, /** 倒れた割合 */ get down() { return down; },
      set(k: number) { down = k; const a = ramp(0, 1, k) * Math.PI / 2; all.rotation.x = -a; all.position.set(0, base + (0.09 + 0.05 * i % 0.04 - base) * ramp(0.25, 1, k), z - 0.35 * k); },
    };
  });
}
