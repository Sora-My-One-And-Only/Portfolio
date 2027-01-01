import type { Object3D } from 'three';
import { isMesh } from '../load';
import type { Stage } from '../room';
import type { Panel } from '../studio';

/**
 * 塗った殻や金物に映りこませる部屋。壁の色と、光る板（studio.ts）。場所は、物から見た向きと遠さ（m）。
 * ruin は草木に覆われた試験室：天井の穴の空・日なたの床・奥の壁・橙の穴のふち・壁の抜けた所・うしろの壁。lab は動いている試験室：天井の明かり・明るい床・左右と奥の壁・うしろの壁
 */
const ROOMS: Record<'ruin' | 'lab', [wall: string, panels: Panel[]]> = {
  ruin: ['#36424e', [
    ['#d3e4ff', 16, [2.9, 4.4, -4.4], [5.0, 0.1, 4.8]], ['#e9f0f4', 1.5, [-1.2, -2.0, -6], [5.5, 0.1, 4.5]], ['#9fb2c6', 0.9, [0, 1.4, -9.6], [13, 7, 0.1]], ['#ff7a1c', 2.6, [3.0, 0.2, -9.3], [1.9, 3.2, 0.1]],
    ['#c6dcff', 6, [7.2, 3.4, -4.6], [0.1, 1.3, 3.0]], ['#c6dcff', 4.4, [-7.2, 3.0, 1.0], [0.1, 1.5, 6.5]], ['#a3c0e4', 1.7, [0, 2.2, 9.4], [15, 6, 0.1]],
  ]],
  lab: ['#1f262c', [
    ['#f4f8ff', 26, [-0.6, 5.2, -1.6], [2.6, 0.1, 0.9]], ['#f4f8ff', 26, [0.8, 5.2, 3.4], [2.6, 0.1, 0.9]], ['#e6ebee', 0.85, [0, -1.2, 1], [13, 0.1, 13]],
    ['#dfe6ea', 0.42, [0, 0.6, -7], [13, 3.6, 0.1]], ['#dfe6ea', 0.38, [-8, 0.6, 1], [0.1, 3.6, 13]], ['#dfe6ea', 0.38, [6, 0.6, 1], [0.1, 3.6, 13]], ['#e6eefa', 1.5, [0, 2.4, 9], [6, 2.2, 0.1]],
  ]],
};

/** 物に、その部屋を映りこませる。場面ぜんたいの映りこみは空なので、屋根の下では、どこを向いても同じ明るさになり、塗りのつやも、欠けからのぞく地金も、見分けがつかない */
export async function glint({ mirror }: Stage, where: keyof typeof ROOMS, things: Object3D[], power = 1.1, rough = 0.78) {
  const envMap = await mirror(...ROOMS[where]);
  for (const one of things) one.traverse(part => { if (isMesh(part)) Object.assign(part.material, { envMap, envMapIntensity: power, roughness: part.material.roughnessMap ? rough : part.material.roughness }); });
}
