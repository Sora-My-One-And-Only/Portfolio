import { Color, DirectionalLight, HemisphereLight, PointLight, type Scene, type Vector3Tuple } from 'three';
import { mix } from '../maths';
import type { Looks } from './looks';
import { PANE, tint } from './tones';
import { SKIES, type Sky } from './window';

/** 部屋の、1 日のうちの光。色と強さの組。sun の at は、窓の外の、日のある所 */
export interface Mood { sun: [hex: string, power: number, at: Vector3Tuple]; dome: [sky: string, ground: string, power: number]; front: [string, number]; glow: [string, number]; /** 壁と床に広がる、窓の明るさ */ day: [string, number]; /** 閉めたカーテンの、向こうの光 */ through: [string, number]; phone: [string, number]; sky: Sky; expo: number; env: number }
export type Hour = 'morning' | 'noon' | 'dusk' | 'night' | 'porch' | 'desk' | 'booth';
export const MOODS: Record<Hour, Mood> = {
  morning: { sun: ['#ffdcb8', 5.2, [-3.6, 5.6, -4.6]], dome: ['#ffe4e4', '#dca294', 1.06], front: ['#ffe9e2', 0.62], glow: ['#ffe2d6', 2.6], day: ['#ffdfd2', 1.25], through: ['#ffd2c8', 1.5], phone: ['#bcd4ff', 0], sky: SKIES.morning, expo: 1.0, env: 0.34 },
  noon: { sun: ['#fff0d6', 5.6, [-3.0, 6.4, -4.4]], dome: ['#f6eef0', '#d8a78e', 1.04], front: ['#fff0e8', 0.60], glow: ['#fff0e2', 2.8], day: ['#fff0e2', 1.35], through: ['#ffdcd0', 1.7], phone: ['#bcd4ff', 0], sky: SKIES.noon, expo: 1.0, env: 0.34 },
  dusk: { sun: ['#ffb07a', 1.0, [-3.6, 3.2, -4.6]], dome: ['#e2b4d2', '#b97c7c', 0.84], front: ['#ffd2c4', 0.46], glow: ['#ff9f86', 3.0], day: ['#ffa88c', 0.8], through: ['#ff9468', 2.4], phone: ['#bcd4ff', 0], sky: SKIES.dusk, expo: 1.0, env: 0.28 },
  night: { sun: ['#8fa4ff', 1.5, [3.6, 5.6, -4.6]], dome: ['#5a5fa8', '#4a3560', 0.52], front: ['#8c86d8', 0.18], glow: ['#7f86e0', 0.9], day: ['#7f86e0', 0.30], through: ['#6a6ad0', 0.4], phone: ['#cfe0ff', 0.72], sky: SKIES.night, expo: 1.0, env: 0.14 },
  porch: { sun: ['#ffd9b8', 4.2, [2.4, 2.4, -3.0]], dome: ['#c98fc4', '#7a3a78', 1.05], front: ['#ffe3ea', 1.35], glow: ['#ffc9a8', 0], day: ['#ffffff', 0], through: ['#000000', 0], phone: ['#bcd4ff', 0], sky: SKIES.morning, expo: 1.0, env: 0.42 },
  // 電話の置いてある、夜の机。右の上に、あたたかい灯りがある
  desk: { sun: ['#ffc39a', 2.3, [3.4, 4.2, 4.2]], dome: ['#a58ad6', '#6a4684', 0.92], front: ['#ffd9e2', 0.42], glow: ['#ff9fb4', 0], day: ['#000000', 0], through: ['#000000', 0], phone: ['#cfd6ff', 1.0], sky: SKIES.night, expo: 1.0, env: 0.36 },
  // 写真を撮る所：色紙の前の、やわらかい灯り
  booth: { sun: ['#fff1e2', 2.5, [2.6, 4.6, 5.2]], dome: ['#fff4f2', '#f3cfc8', 1.35], front: ['#ffffff', 0.55], glow: ['#ffffff', 0], day: ['#000000', 0], through: ['#ff9db0', 0.55], phone: ['#bcd4ff', 0], sky: SKIES.noon, expo: 1.0, env: 0.40 },
};
/** 部屋の明かり。数は、いつも同じ（数が変わると、質感がぜんぶ組み直しになる） */
export function lights(scene: Scene, small: boolean) {
  const sun = new DirectionalLight('#fff', 1), dome = new HemisphereLight('#fff', '#000', 1), front = new DirectionalLight('#fff', 1), glow = new PointLight('#fff', 1, 6.5, 1.7), phone = new PointLight('#fff', 0, 2.6, 1);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -4.4, right: 4.4, top: 4.0, bottom: -3.6, near: 0.5, far: 16 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.018; sun.shadow.radius = 2.4; scene.add(sun, sun.target, dome, front, front.target, glow, phone);
  const day = new Color(), mood = (hex: string, power: number, out: number[]) => { day.copy(tint(hex, power)); out[0] = day.r; out[1] = day.g; out[2] = day.b; };
  return {
    sun, dome, front, glow, phone,
    /** a から b へ、k だけ寄せた光にする。side が -1 なら、左右を返した部屋。extra は、窓の外の絵から来る色 */
    set(looks: Looks, a: Mood, { b = a, k = 0, side = 1, extra }: { b?: Mood; k?: number; side?: number; extra?: { color: Color; much: number } } = {}) {
      const two = (x: string, y: string) => tint(x).lerp(tint(y), k), soak = (c: Color, much: number) => (extra ? c.lerp(extra.color, extra.much * much) : c);
      sun.color.copy(soak(two(a.sun[0], b.sun[0]), 0.7)); sun.intensity = mix(a.sun[1], b.sun[1], k); sun.position.set(...a.sun[2].map((n, i) => mix(n, b.sun[2][i], k) * (i ? 1 : side)) as Vector3Tuple); sun.target.position.set(-0.4 * side, 0.6, 0.9);
      dome.color.copy(soak(two(a.dome[0], b.dome[0]), 0.35)); dome.groundColor.copy(two(a.dome[1], b.dome[1])); dome.intensity = mix(a.dome[2], b.dome[2], k); front.color.copy(two(a.front[0], b.front[0])); front.intensity = mix(a.front[1], b.front[1], k); front.position.set(2.2 * side, 3.4, 8); front.target.position.set(0, 0.9, 0);
      glow.color.copy(soak(two(a.glow[0], b.glow[0]), 0.8)); glow.intensity = mix(a.glow[1], b.glow[1], k); glow.position.set(PANE.x * side, PANE.y + 0.05, 0.85); phone.color.copy(two(a.phone[0], b.phone[0])); phone.intensity = mix(a.phone[1], b.phone[1], k);
      mood(k > 0.5 ? b.day[0] : a.day[0], mix(a.day[1], b.day[1], k), looks.me.day.value); if (extra) { day.lerp(extra.color.clone().multiplyScalar(mix(a.day[1], b.day[1], k)), extra.much * 0.8); looks.me.day.value = [day.r, day.g, day.b]; }
      mood(k > 0.5 ? b.through[0] : a.through[0], mix(a.through[1], b.through[1], k), looks.me.through.value); return { expo: mix(a.expo, b.expo, k), env: mix(a.env, b.env, k) };
    },
  };
}
export type Lights = ReturnType<typeof lights>;
