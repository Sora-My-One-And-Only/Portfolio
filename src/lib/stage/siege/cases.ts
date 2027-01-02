import type { BufferGeometry } from 'three';
import { bit, fuse, slab } from '../parts';

const SEAL = '#12171b', LATCH = '#1b2126';
/** 装備を運ぶ、硬い樹脂のケース。ふたと胴の合わせ目・縦の補強・留め金・持ち手・角当てがある。底の真ん中が原点で、正面は +z */
export function hardCase(wide: number, high: number, deep: number, tint: string): BufferGeometry {
  const lid = high * 0.40, seam = high - lid, front = deep / 2, half = wide / 2, sides = [-1, 1];
  return fuse([
    bit(slab(wide, seam - 0.005, deep, 0.020), tint, { at: [0, (seam - 0.005) / 2, 0] }, 0.30), bit(slab(wide, lid - 0.005, deep, 0.020), tint, { at: [0, high - (lid - 0.005) / 2, 0] }, 0.30), bit(slab(wide - 0.022, 0.030, deep - 0.022, 0.004), SEAL, { at: [0, seam, 0] }, 0.2),
    // 縦の補強と、ふたの上の、浅い盛り上がり
    ...sides.map(s => bit(slab(0.058, high * 0.88, deep + 0.022, 0.008), tint, { at: [s * wide * 0.36, high * 0.49, 0] }, 0.30)), bit(slab(wide * 0.56, 0.016, deep * 0.66, 0.007), tint, { at: [0, high + 0.004, 0] }, 0.30),
    ...sides.flatMap(s => [bit(slab(0.056, 0.084, 0.022, 0.005), LATCH, { at: [s * wide * 0.215, seam + 0.004, front + 0.011] }, 0.45), bit(slab(0.040, 0.018, 0.012, 0.004), LATCH, { at: [s * wide * 0.215, seam - 0.030, front + 0.026] }, 0.45), bit(slab(0.020, 0.032, 0.040, 0.005), LATCH, { at: [s * 0.080, seam - 0.052, front + 0.018] }, 0.35)]),
    bit(slab(0.182, 0.026, 0.024, 0.009), LATCH, { at: [0, seam - 0.056, front + 0.038] }, 0.25),
    ...sides.flatMap(s => sides.flatMap(t => [0.024, high - 0.024].map(y => bit(slab(0.056, 0.052, 0.056, 0.012), SEAL, { at: [s * (half - 0.022), y, t * (front - 0.022)] }, 0.22)))),
  ]);
}
