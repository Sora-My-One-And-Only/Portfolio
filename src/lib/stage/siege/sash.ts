import { type BufferGeometry, Mesh } from 'three';
import { bit, fuse, slab, solid } from '../parts';
import { type Den, DICE, plain, stuff } from './look';
import { SASH } from './plan';
import { side } from './shell';
import { day, HEAVEN } from './sky';

/** 2 階の、上げ下げ窓。上の戸が手前、下の戸が奥にある。ガラスには、空と向かいの家並みが映り、うしろに、暗い部屋とカーテンが見える。on は、部屋の明かり（0〜1） */
export function sash(room: Den, out: number) {
  const { x, y, wide, high } = SASH, [hw, hh] = [wide / 2, high / 2], PAINT = '#dedacd', on = { value: 0 }, bar = (w: number, h: number, d: number, at: [number, number, number], round = 0.006) => bit(slab(w, h, d, round), PAINT, { at }, 0.42), wood: BufferGeometry[] = [];
  // 外の枠
  wood.push(...[-1, 1].map(s => bar(0.062, high, 0.15, [x + s * (hw - 0.031), y, out + 0.055])), bar(wide, 0.060, 0.15, [x, y + hh - 0.030, out + 0.055]), bar(wide, 0.060, 0.17, [x, y - hh + 0.030, out + 0.045]));
  // 上の戸・下の戸：まわりの框と、真ん中の細い桟
  const panes = ([[y - 0.022, y + hh - 0.060, out + 0.045], [y - hh + 0.060, y + 0.022, out + 0.088]] as const).map(([low, top, z]) => {
    const [mid, tall] = [(low + top) / 2, top - low], half = hw - 0.062; wood.push(...[-1, 1].map(s => bar(0.046, tall, 0.036, [x + s * (half - 0.023), mid, z], 0.005)), bar(half * 2, 0.044, 0.038, [x, low + 0.022, z], 0.005), bar(half * 2, 0.044, 0.036, [x, top - 0.022, z], 0.005), bar(0.022, tall, 0.026, [x, mid, z], 0.004)); return side.away(x - half, x + half, low, top, z + 0.006);
  });
  const glass = new Mesh(fuse(panes), plain({ on, ...day }, `uniform float on; ${HEAVEN} ${DICE}`, `
    vec2 q = (vSpot.xy - vec2(${x.toFixed(2)}, ${y.toFixed(2)})) / vec2(${hw.toFixed(2)}, ${hh.toFixed(2)}), cell = floor(q + 1.0); vec3 v = normalize(vSpot - cameraPosition), s = h3(cell + 4.0) - 0.5;
    // 1 枚ごとに、わずかに傾き、古いガラスなので、ゆるく波打つ
    vec3 n = normalize(vec3(0.030 * s.x + 0.0007 * sin(vSpot.y * 5.0 + cell.x * 4.0), 0.020 * s.y + 0.003 * sin(vSpot.x * 9.0 + vSpot.y * 4.0 + cell.y * 2.0), -1.0)), r = reflect(v, n);
    float u = r.x * 5.2 + 0.18, t = abs(fract(u) - 0.5), roof = t < 0.40 ? 0.004 + 0.016 * h1(vec2(floor(u), 2.0)) + 0.085 * (0.40 - t) + (abs(t - 0.17) < 0.026 && fract(u) > 0.5 ? 0.013 : 0.0) : -0.010, face = abs(dot(v, n)); vec3 sky = mix(vec3(0.030, 0.036, 0.052), heaven(r), smoothstep(-0.006, 0.006, r.y - roof));
    // 部屋の中：左右に寄せた、布のひだ。奥は暗い
    float side7 = smoothstep(0.40, 0.56, abs(q.x) + 0.10 * q.y), folds = 0.72 + 0.28 * sin(q.x * 31.0 + 1.4 * sin(q.y * 2.2)); vec3 cold = mix(vec3(0.010, 0.013, 0.018) * (1.4 - q.y * 0.5), mid * 0.20 * folds, side7), warm = mix(vec3(1.0, 0.60, 0.22) * (0.66 + 0.30 * q.y + 0.35 * exp(-dot(q - vec2(0.05, 0.75), q - vec2(0.05, 0.75)) * 5.0)), vec3(0.72, 0.32, 0.10) * folds, side7);
    c = mix(cold, warm, on) + sky * (0.20 + 0.80 * pow(1.0 - face, 5.0)) * (1.0 - 0.65 * on); vec2 rim = abs(fract(q * vec2(1.0, 1.0) + 1.0) - 0.5); c *= 1.0 - 0.45 * smoothstep(0.44, 0.50, max(rim.x, rim.y));`));
  return { wood: solid(fuse(wood), stuff(room, { dirt: 0.10 })), glass, on };
}
