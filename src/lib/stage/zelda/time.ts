import { Color, Vector3, Vector4 } from 'three';
import { light } from './look';
import { heaven, hour } from './sky';

/** 章ごとの、1 日の時刻。空の 3 色・雲の色・太陽の向き・空気の濃さを、まとめて持つ */
interface Hour {
  /** 太陽（夜は月）の方角と高さ（度。0 が正面、右が正） */
  sun: [number, number];
  tone: string; bright: number; shade: string; fill: string;
  cool: string; warm: string; /** 空気の濃さ・高さで薄れる速さ・いちばん濃い所・暖かさの広がり */ haze: [number, number, number, number];
  top: string; mid: string; low: string; cloud: [string, string, string]; stars?: number; moon?: number;
}
const HOURS: Hour[] = [
  // 夜明け：左上はまだ濃い青で、右の地平が金色
  { sun: [27, 8], tone: '#ffd6a4', bright: 1.42, shade: '#5d7598', fill: '#5a7ea6', cool: '#86a9b8', warm: '#f6c890', haze: [0.00072, 0.0052, 0.93, 5], top: '#22588c', mid: '#6ba6c4', low: '#f3d6a6', cloud: ['#fff1d2', '#8d93b4', '#ffae62'] },
  // 朝
  { sun: [152, 40], tone: '#fff3d8', bright: 1.42, shade: '#7391b4', fill: '#5f95c4', cool: '#a4cee2', warm: '#d6e9ea', haze: [0.00085, 0.004, 0.9, 6], top: '#2b80c8', mid: '#7cc0e6', low: '#d8f0ee', cloud: ['#ffffff', '#a9c3d8', '#fff2d8'] },
  // 昼
  { sun: [70, 52], tone: '#fffbe8', bright: 1.42, shade: '#7391b4', fill: '#5f95c4', cool: '#a4cee2', warm: '#d6e9ea', haze: [0.0009, 0.004, 0.9, 6], top: '#2b80c8', mid: '#7cc0e6', low: '#d8f0ee', cloud: ['#ffffff', '#a9c3d8', '#fff2d8'] },
  // 午後：日は左の手前から差して、石の壁の彫りを斜めに照らす
  { sun: [-112, 36], tone: '#ffe3ae', bright: 1.5, shade: '#6c84a4', fill: '#6d93b4', cool: '#a3c4cc', warm: '#f3e0b4', haze: [0.0010, 0.004, 0.9, 4], top: '#3b83b8', mid: '#93c4d2', low: '#f0ead0', cloud: ['#fffbe6', '#a4b0c4', '#ffdca0'] },
  // 夕暮れ：塔の左うしろに日が沈む
  { sun: [-34, 5], tone: '#ff9a58', bright: 1.5, shade: '#51507e', fill: '#4e4f86', cool: '#7a6a94', warm: '#ff9f5c', haze: [0.0011, 0.004, 0.92, 3.4], top: '#222c62', mid: '#8a5f8e', low: '#ff9c58', cloud: ['#ffb27a', '#5f5283', '#ff7a4a'], stars: 0.25 },
  // 夜：青緑の空と、明るい月。縦長の画面では、お礼の言葉のうしろに雲が来るので、雲は、文字が読める暗さに抑える
  { sun: [19, 18], tone: '#a9d8ee', bright: 0.62, shade: '#173a4c', fill: '#164a5c', cool: '#1c5560', warm: '#4f9c98', haze: [0.0008, 0.005, 0.92, 7], top: '#03141f', mid: '#07323e', low: '#2a7272', cloud: ['#477377', '#0c303d', '#5fb0a8'], stars: 1, moon: 1 },
];
const way = ([az, up]: [number, number]) => new Vector3(Math.sin(az * Math.PI / 180) * Math.cos(up * Math.PI / 180), Math.sin(up * Math.PI / 180), -Math.cos(az * Math.PI / 180) * Math.cos(up * Math.PI / 180));
const KEYS = HOURS.map(one => ({
  way: way(one.sun), haze: new Vector4(...one.haze), stars: one.stars ?? 0, moon: one.moon ?? 0,
  tints: [new Color(one.tone).multiplyScalar(one.bright), new Color(one.shade), new Color(one.fill).multiplyScalar(0.55), new Color(one.cool), new Color(one.warm), new Color(one.top), new Color(one.mid), new Color(one.low), ...one.cloud.map(c => new Color(c))],
}));
KEYS.forEach(key => key.tints[10].multiplyScalar(0.8));
const TARGETS = [light.sunTone, light.shadeTone, light.skyTone, light.hazeCool, light.hazeWarm, heaven.top, heaven.mid, heaven.low, heaven.cloudLit, heaven.cloudShade, heaven.cloudBack];

/** 章と章の間（p）の時刻に、光と空の色を合わせる */
export function setHour(p: number) {
  const i = Math.min(KEYS.length - 1, Math.floor(p)), a = KEYS[i], b = KEYS[Math.min(KEYS.length - 1, i + 1)], k = p - i;
  TARGETS.forEach((one, n) => one.value.lerpColors(a.tints[n], b.tints[n], k));
  // 夕暮れの日が沈んでから、月がのぼる（日が、空を横切って月にならないように）
  if (b.moon && !a.moon) { light.sunWay.value.copy(k < 0.5 ? a.way : b.way); light.sunWay.value.y -= k < 0.5 ? k * 0.36 : (1 - k) * 0.9; light.sunWay.value.normalize(); light.sunTone.value.multiplyScalar(Math.abs(k - 0.5) * 1.6 + 0.2); }
  else light.sunWay.value.lerpVectors(a.way, b.way, k).normalize();
  light.hazeKey.value.lerpVectors(a.haze, b.haze, k); hour.value = p;
  heaven.stars.value = a.stars + (b.stars - a.stars) * k; heaven.moon.value = k > 0.5 ? b.moon : a.moon;
}
