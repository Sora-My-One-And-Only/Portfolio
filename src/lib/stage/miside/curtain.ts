import { BufferAttribute, BufferGeometry, Group, Mesh, SphereGeometry, type Vector3Tuple } from 'three';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse } from '../parts';
import { KIND } from '../weave';
import type { Looks } from './looks';
import { C, PANE, ROD } from './tones';

/** レースの絵のうち、編み目のある帯の割合（looks.ts の trim とそろえる） */
const BAND = 0.257;
/** 布の、横と縦の細かさ・ひだの数・縁のレースの幅（m） */
const [ACROSS, DOWN, PLEATS, LACE] = [96, 30, 8, 0.052], TIE = 0.052, LONG = 1.98, WIDE = PANE.w / 2 + 0.16;
const smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** 水色の小花の束。髪と、カーテンを結ぶ */
export function posy(size: number, many = 6) {
  const parts: BufferGeometry[] = []; for (let i = 0; i < many; i++) { const a = i / Math.max(1, many - 1) * Math.PI * 2, far = i === many - 1 ? 0 : 0.62, [x, y, z] = [Math.cos(a) * far, Math.sin(a) * far, far ? 0 : 0.30], lean: Vector3Tuple = [-y * 0.7, x * 0.7, i * 0.9], cos = Math.cos(lean[2]), sin = Math.sin(lean[2]);
    for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2, [u, v] = [Math.cos(b) * 0.27, Math.sin(b) * 0.27]; parts.push(bit(new SphereGeometry(0.235, 10, 7), k % 2 ? '#8fc9f0' : '#a6d6f6', { at: [(x + u * cos - v * sin) * size, (y + u * sin + v * cos) * size, (z + (u * lean[1] - v * lean[0]) * 0.8) * size], turn: [lean[0], lean[1], lean[2] + b], size: [size * 1.08, size * 0.84, size * 0.34] }, 0.16, KIND.canvas)); }
    parts.push(bit(new SphereGeometry(0.105, 10, 7), '#f6cf5c', { at: [x * size, y * size, (z + 0.09) * size], size: [size, size, size * 0.7] }, 0.3)); }
  return fuse(parts);
}

/** 片側のカーテン。shut が 0 なら、髪を結んだように花で束ねて、1 なら、窓を覆う。s は、-1 が左 */
function one(looks: Looks, s: number) {
  const all = new Group(), spot = new Float32Array((ACROSS + 1) * (DOWN + 1) * 3), uv = new Float32Array((ACROSS + 1) * (DOWN + 1) * 2), index: number[] = [], cloth = new BufferGeometry(), at = (i: number, j: number) => (j * (ACROSS + 1) + i) * 3;
  for (let j = 0; j <= DOWN; j++) for (let i = 0; i <= ACROSS; i++) { uv.set([i / ACROSS * WIDE * 1.12, -j / DOWN * LONG], (j * (ACROSS + 1) + i) * 2); if (i < ACROSS && j < DOWN) { const a = j * (ACROSS + 1) + i, b = a + ACROSS + 1; index.push(...(s < 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); } }
  cloth.setAttribute('position', new BufferAttribute(spot, 3)); cloth.setAttribute('uv', new BufferAttribute(uv, 2)); cloth.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3)); cloth.setIndex(index);
  // 縁のレース：内側の縁を下り、そのまま裾を戻る
  const edge = DOWN + ACROSS + 1, hem = new Float32Array(edge * 2 * 3), hemUv = new Float32Array(edge * 2 * 2), hemIndex: number[] = [], lace = new BufferGeometry(); for (let k = 0; k < edge; k++) { const long = k <= DOWN ? k / DOWN * LONG : LONG + (k - DOWN) / ACROSS * WIDE * 1.12; hemUv.set([long / (LACE / BAND), 0, long / (LACE / BAND), 1], k * 4); if (k < edge - 1) { const a = k * 2; hemIndex.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  lace.setAttribute('position', new BufferAttribute(hem, 3)); lace.setAttribute('uv', new BufferAttribute(hemUv, 2)); lace.setAttribute('color', new BufferAttribute(new Float32Array(hem.length).fill(1), 3)); lace.setIndex(hemIndex);
  const sheet = new Mesh(cloth, looks.drape), frill = new Mesh(lace, looks.trim), tie = new Mesh(posy(0.098, 7), looks.cloth); for (const m of [sheet, frill, tie]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; all.add(m); }
  const home = PANE.x + s * (PANE.w / 2 + 0.205); let was = '';
  return {
    all, tie,
    /** shut：閉まり具合。time：揺れ。sway：引かれて揺れる強さ */
    hang(shut: number, time: number, sway = 0) {
      const key = `${shut.toFixed(3)}/${time.toFixed(2)}/${sway.toFixed(2)}`; if (key === was) return; was = key;
      for (let j = 0; j <= DOWN; j++) {
        // 上が先に引かれ、裾は遅れてついてくる
        const v = j / DOWN, k = smooth(shut * 1.32 - v * 0.32), below = clamp((v - TIE) / (1 - TIE)), breeze = (0.004 + 0.012 * v) * Math.sin(time * 0.9 + v * 2.4 + s) + sway * 0.05 * v * Math.sin(time * 5.2 - v * 3);
        const half = v < TIE ? mix(0.120, 0.034, smooth(v / TIE)) : 0.034 + 0.136 * Math.sin(Math.PI * Math.min(1, below ** 0.74 * 0.90)) ** 1.05, mid = home + s * (0.030 * Math.sin(below * 3.0) + 0.045 * below * below) + breeze * 1.6, tuck = 0.034 + 0.082 * Math.sin(Math.PI * Math.min(1, below * 0.96)) ** 0.5;
        const [out, inn] = [PANE.x + s * (PANE.w / 2 + 0.33), PANE.x + s * -0.035], fall = LONG * v * mix(0.985, 1, k);
        for (let i = 0; i <= ACROSS; i++) {
          const u = i / ACROSS, a = u * PLEATS * Math.PI * 2, [c, d] = [Math.cos(a), Math.sin(a)], wide = (u - 0.5) * 2, tail = mid - s * wide * half - s * d * half * 0.10, flat = mix(out, inn, u) - s * d * 0.012 + breeze * 0.6, deep = 0.036 + 0.010 * Math.sin(v * 5 + i * 0.05), o = at(i, j);
          spot[o] = mix(tail, flat, k); spot[o + 1] = ROD.y - 0.012 - fall - 0.030 * (1 - k) * (1 - wide * wide) * below; spot[o + 2] = mix(ROD.z + 0.030 + Math.sqrt(Math.max(0, 1 - wide * wide)) * half * 0.62 + tuck * 0.5 * c, ROD.z - 0.004 + 0.062 * ramp(0.04, 0.42, v) + deep * c * (0.72 + 0.28 * ramp(0, 0.2, v)) + 0.02 * breeze * 10, k);
        }
      }
      cloth.getAttribute('position').needsUpdate = true; cloth.computeVertexNormals(); cloth.computeBoundingSphere();
      for (let n = 0; n < edge; n++) { const side = n <= DOWN, o = side ? at(ACROSS, n) : at(ACROSS - (n - DOWN), DOWN), p = side ? at(ACROSS - 1, n) : 0; let [dx, dy, dz] = [0, -1, 0]; if (side) { dx = spot[o] - spot[p]; dz = (spot[o + 2] - spot[p + 2]) * 0.4; dy = 0; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; dx = mix(-s, dx, 0.35); } hem.set([spot[o], spot[o + 1] + (side ? 0 : 0.006), spot[o + 2], spot[o] + dx * LACE, spot[o + 1] + dy * LACE, spot[o + 2] + dz * LACE], n * 6); }
      lace.getAttribute('position').needsUpdate = true; lace.computeVertexNormals(); lace.computeBoundingSphere();
      const k = smooth(shut * 1.3); tie.position.set(home + s * 0.19 * k, ROD.y - 0.012 - TIE * LONG - 0.05 * k, ROD.z + 0.105 - 0.045 * k); tie.rotation.set(0, 0, s * 0.5 * k + 0.05 * Math.sin(time * 0.8 + s));
    },
    drop() { [cloth, lace, tie.geometry].forEach(m => m.dispose()); },
  };
}
/** 左右のカーテン */
export function curtains(looks: Looks) { const pair = [one(looks, -1), one(looks, 1)] as const, all = new Group(); all.add(pair[0].all, pair[1].all); return { all, pair, hang(shut: number, time: number, sway = 0) { pair.forEach(m => m.hang(shut, time, sway)); }, drop() { pair.forEach(m => m.drop()); } }; }
export type Curtains = ReturnType<typeof curtains>;
export const FLOWER = C.sky;
