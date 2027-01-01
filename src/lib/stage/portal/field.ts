import { compactGraphics } from '../../graphics';
import smallBump from '../../../assets/compact/surfaces/white_plaster_02-nor.webp';
import crate from '../../../assets/models/portal/crate.pack?url';
import wheat from '../../../assets/models/plants/wheat.pack?url';
import wheatFar from '../../../assets/models/plants/wheat_far.pack?url';
import whiteBump from '../../../assets/surfaces/white_plaster_02-nor.webp';
import { drift } from '../drift';
import { ground, surface } from '../ground';
import { dye, plant, seeded, wind, type Patch } from '../leaves';
import { model, tiled } from '../load';
import { put } from '../put';
import type { Room } from '../room';
import { ENTRY } from './arms';
import { bake } from './cake';
import { DOOR, GUST, PINS, SEATS, moonshot } from './moonshot';

const height = (x: number, z: number) => 0.9 * Math.sin(x * 0.05 + 1) * Math.sin(z * 0.045) - 0.0 + 0.12 * Math.sin(x * 0.31 + z * 0.2);

/** 月へつながる戸（moonshot.ts）がせり上がる所。立っている麦が、戸の中へ突き出さないよう、ここだけ、ごく低くしておく（手前の麦に隠れて見えない） */
const cleared = (x: number, z: number) => Object.values(SEATS).some(([u, v]) => {
  const turn = Math.atan2(-u, -0.7 - v), [a, b] = [x - u, z - v], side = a * Math.cos(turn) - b * Math.sin(turn), deep = a * Math.sin(turn) + b * Math.cos(turn);
  return Math.abs(side) < 0.98 && deep > -0.7 && deep < 0.24;
});

/** 試験室の外：見渡すかぎりの麦畑。約束のケーキは、立方体の上に置いてある */
export const FIELD: Room = {
  entry: ENTRY,
  exit: DOOR,
  pins: PINS,
  shadow: { around: [0, 0, -9], reach: 14 },
  async build(stage) {
    const { scene, each, light } = stage;
    const lite = compactGraphics();
    const [box, ears, far, soil, sweets, bump] = await Promise.all([stage.prop(crate), model(wheat), model(wheatFar), surface('field_straw', { tint: '#ebd07c', bump: 1.2 }), bake(), tiled(lite ? smallBump : whiteBump, false)] as const);
    scene.add(ground(soil, { size: [320, 320], cells: lite ? 88 : 160, tile: 1.6, height }));
    const random = seeded(77);
    /** 目の前の扇形に、from から to（m）まで麦をまく。near が大きいほど、手前に寄せる */
    const sow = (many: number, from: number, to: number, near: number, size: number) => {
      const spots: Patch[] = [];
      for (let i = 0; i < many; i++) {
        const out = from + (to - from) * random() ** near, a = (random() - 0.5) * 2.1, x = Math.sin(a) * out, z = 0.6 - Math.cos(a) * out;
        // 立方体とケーキのまわりは、踏み分けて空けておく
        if (Math.hypot((x - 2.3) / 1.25, (z + 5.8) / 2.2) > 1) spots.push({ x, y: height(x, z), z, size: size * (0.9 + random() * 0.25) * (cleared(x, z) ? 0.08 : 1), lean: 0.12 });
      }
      return spots;
    };
    const look = { sway: 0.13, through: 0.9, skin: dye('#ffd09a'), pull: GUST };
    scene.add(...plant(ears, sow(lite ? 224 : light ? 520 : 1100, 1.5, 7.5, 0.62, 0.86), random, look), ...plant(far, sow(lite ? 1900 : light ? 6000 : 13000, 6.5, 46, 1.5, 0.95), random, look));
    const at = height(2.5, -6.6);
    scene.add(put(box, [2.5, at, -6.6], -0.5));
    moonshot(stage, [bump, sweets], [2.5, at + 1.05, -6.6]);
    scene.add(drift({ count: lite ? 100 : 300, size: 0.02, box: [18, 5, 18], flow: [0.5, 0.05, 0.12], stray: 0.7, color: '#fff0c0', power: 1.3, opacity: 0.7, glow: true }));
    each(now => { wind.value = now.clock; });
  },
};
