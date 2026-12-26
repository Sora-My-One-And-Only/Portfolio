import { Color, Vector3, type Vector3Tuple, Vector4 } from 'three';
import { mix, ramp } from '../maths';
import { light } from './look';

/** 土地の、ひとつの時。前半は荒廃期（金色の草と砂）、まんなかで荒れ、最後に豊穣期（緑と水） */
interface Season {
  /** 空の絵（heaven.ts の ARTS の番号）と、その向き・明るさ・色 */ sky: number; turn: number; power: number; tint: string;
  sun: Vector3Tuple; sunTone: string; sunPower: number; skyTone: string; skyPower: number; floorTone: string; floorPower: number;
  haze: string; hazeSun: string; /** 濃さ・高い所で薄まる速さ・いちばん濃いとき・太陽のまわりの集まり方・空の裾にかかる濃さ */ key: [number, number, number, number, number];
  /** 草の根もと・先・穂と、土の色 */ root: string; tip: string; ear: string; soil: string;
  /** いつもの風・草の丈・花・ぬれた地面・舞う砂・露出 */ wind: number; tall: number; bloom: number; wet: number; dust: number; glare: number;
}
const SEASONS: Season[] = [
  // 0 表紙：荒廃期の昼。右の奥から、強い日
  { sky: 0, turn: 0.6, power: 0.60, tint: '#7fb2f4', sun: [0.60, 0.50, -0.62], sunTone: '#ffd9a0', sunPower: 2.9, skyTone: '#7ea4dc', skyPower: 0.58, floorTone: '#c58a3a', floorPower: 0.36, haze: '#cbb497', hazeSun: '#ffdfa4', key: [0.0032, 0.010, 0.86, 6, 0.42], root: '#8a5a1e', tip: '#d69a3a', ear: '#f2d48e', soil: '#b08147', wind: -0.42, tall: 1, bloom: 0, wet: 0, dust: 0.25, glare: 0.92 },
  // 1 キャンプ：日が傾く
  { sky: 0, turn: 2.2, power: 0.55, tint: '#cfc0b8', sun: [0.76, 0.30, 0.30], sunTone: '#ffbe6e', sunPower: 3.0, skyTone: '#8294bc', skyPower: 0.52, floorTone: '#c07a34', floorPower: 0.40, haze: '#d8ae78', hazeSun: '#ffcf86', key: [0.0052, 0.014, 0.92, 5, 0.8], root: '#7d4e1a', tip: '#cf9034', ear: '#f0c87e', soil: '#c29052', wind: -0.34, tall: 0.9, bloom: 0, wet: 0, dust: 0.25, glare: 0.95 },
  // 2 掲示板：風が強まり、砂が舞う
  { sky: 0, turn: 3.6, power: 0.42, tint: '#d9b07a', sun: [0.34, 0.62, 0.62], sunTone: '#ffcb88', sunPower: 2.3, skyTone: '#c2a88c', skyPower: 0.55, floorTone: '#a96c30', floorPower: 0.36, haze: '#c48f4c', hazeSun: '#e8b468', key: [0.0125, 0.010, 0.95, 4, 1.2], root: '#744718', tip: '#c08434', ear: '#e3b56c', soil: '#a5743c', wind: -0.72, tall: 0.95, bloom: 0, wet: 0, dust: 1, glare: 0.92 },
  // 3 異常気象：砂嵐と落雷
  { sky: 1, turn: 1.1, power: 0.24, tint: '#8a84bc', sun: [0.55, 0.42, -0.72], sunTone: '#a49ad8', sunPower: 0.80, skyTone: '#5a5690', skyPower: 0.62, floorTone: '#4a3a3c', floorPower: 0.22, haze: '#3a3552', hazeSun: '#6d6590', key: [0.0092, 0.006, 0.92, 3, 0.9], root: '#3a2e22', tip: '#86704a', ear: '#a8916a', soil: '#6a563e', wind: -1.25, tall: 0.85, bloom: 0, wet: 0.3, dust: 1.2, glare: 1.0 },
  // 4 連絡先：嵐が去ったあとの、うす紫の夕暮れ
  { sky: 2, turn: 0.4, power: 0.50, tint: '#aab0dc', sun: [-0.60, 0.20, -0.62], sunTone: '#ff9f72', sunPower: 1.5, skyTone: '#6a78ac', skyPower: 0.50, floorTone: '#4c4258', floorPower: 0.24, haze: '#6f7098', hazeSun: '#e89a86', key: [0.0060, 0.012, 0.92, 4, 0.7], root: '#28301c', tip: '#7c8a44', ear: '#b7b06a', soil: '#7a6450', wind: -0.30, tall: 0.90, bloom: 0, wet: 0.35, dust: 0, glare: 1.0 },
  // 5 お礼：豊穣期の朝
  { sky: 0, turn: 4.4, power: 1.18, tint: '#c4dcec', sun: [-0.46, 0.62, -0.40], sunTone: '#fff0cc', sunPower: 2.6, skyTone: '#94c4ee', skyPower: 0.72, floorTone: '#6c8a40', floorPower: 0.34, haze: '#b9d3da', hazeSun: '#fbeecb', key: [0.0036, 0.014, 0.86, 6, 0.5], root: '#2c5216', tip: '#7f9c38', ear: '#cfd98a', soil: '#8a7a4a', wind: -0.26, tall: 0.62, bloom: 1, wet: 0.3, dust: 0, glare: 0.95 },
];
const lin = SEASONS.map(one => ({ ...one, way: new Vector3(...one.sun).normalize(), c: Object.fromEntries((['sunTone', 'skyTone', 'floorTone', 'haze', 'hazeSun', 'root', 'tip', 'ear', 'soil', 'tint'] as const).map(key => [key, new Color(one[key])])) as Record<'sunTone' | 'skyTone' | 'floorTone' | 'haze' | 'hazeSun' | 'root' | 'tip' | 'ear' | 'soil' | 'tint', Color> }));
/** 草と地面の色（材料が、じかに見る） */
export const crop = { rootTone: { value: new Color() }, tipTone: { value: new Color() }, earTone: { value: new Color() }, soilTone: { value: new Color() }, tallness: { value: 1 }, bloom: { value: 0 }, wet: { value: 0 } };
/** 空（heaven.ts が見る）と、風・砂の、いまの値 */
export const now = { skies: [0, 0] as [number, number], blend: 0, turns: [0, 0] as [number, number], tints: [new Color(), new Color()] as [Color, Color], skirt: 0.6, wind: -0.4, dust: 0.2, stormy: 0 };

/** 章と章の間は、土地の時が進む */
export function season(p: number) {
  const i = Math.min(4, Math.floor(p)), a = lin[i], b = lin[i + 1], k = ramp(0.12, 0.88, p - i), of = (key: keyof typeof a.c, out: Color, pa = 1, pb = 1) => out.copy(a.c[key]).multiplyScalar(pa * (1 - k)).add(tmp.copy(b.c[key]).multiplyScalar(pb * k));
  light.sunWay.value.copy(a.way).lerp(b.way, k).normalize();
  of('sunTone', light.sunTone.value, a.sunPower, b.sunPower); of('skyTone', light.skyTone.value, a.skyPower, b.skyPower); of('floorTone', light.floorTone.value, a.floorPower, b.floorPower); of('haze', light.hazeTone.value); of('hazeSun', light.hazeSun.value);
  (light.hazeKey.value as Vector4).set(mix(a.key[0], b.key[0], k), mix(a.key[1], b.key[1], k), mix(a.key[2], b.key[2], k), mix(a.key[3], b.key[3], k));
  light.glare.value = mix(a.glare, b.glare, k);
  of('root', crop.rootTone.value); of('tip', crop.tipTone.value); of('ear', crop.earTone.value); of('soil', crop.soilTone.value); crop.tallness.value = mix(a.tall, b.tall, k); crop.bloom.value = mix(a.bloom, b.bloom, k); crop.wet.value = mix(a.wet, b.wet, k);
  now.skies = [a.sky, b.sky]; now.blend = k; now.turns = [a.turn, b.turn]; now.tints[0].copy(a.c.tint).multiplyScalar(a.power); now.tints[1].copy(b.c.tint).multiplyScalar(b.power); now.skirt = mix(a.key[4], b.key[4], k); now.wind = mix(a.wind, b.wind, k); now.dust = mix(a.dust, b.dust, k); now.stormy = Math.max(0, 1 - Math.abs(p - 3) * 1.6);
}
const tmp = new Color();
