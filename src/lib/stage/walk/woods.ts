import { Color, DoubleSide, Group, MeshLambertMaterial, Vector3 } from 'three';
import { dice, fbm, mix, ramp } from '../maths';
import { heap, type Plant, planted, rooted } from './heath';
import { grassy, inland } from './land';
import { dress } from './paint';
import { offTrack } from './route';

type Heap = ReturnType<typeof heap>;
type Lobe = [x: number, y: number, z: number, wide: number, high: number];
const c = new Color(), [out, side, tip, face] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];

/** 葉のかたまり 1 つ。暗い芯のまわりに、葉の房を、外へ向けて挿す（房が芯からはみ出すので、遠くから見ても、輪郭が葉らしくけば立つ）。房が少ないときは、そのぶん大きくする */
function lobe(into: Heap, [x, y, z, wide, high]: Lobe, tufts: number, seed: number, [dark, light]: Color[]) {
  const first = into.next, big = Math.sqrt(26 / tufts);
  for (const a of [-0.55, 0.15, 0.85]) for (let i = 0; i < 6; i++) { const t = (i + a) * 1.0472; out.set(Math.cos(t) * Math.cos(a), Math.sin(a), Math.sin(t) * Math.cos(a)); into.dot([x + out.x * wide * 0.82, y + out.y * high * 0.82, z + out.z * wide * 0.82], out.toArray(), c.copy(dark).lerp(light, ramp(-0.5, 1.2, out.y) * 0.6)); }
  into.dot([x, y + high * 0.82, z], [0, 1, 0], c.copy(dark).lerp(light, 0.55));
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; for (const row of [0, 6]) into.tri(first + row + i, first + row + 6 + i, first + row + j, first + row + j, first + row + 6 + i, first + row + 6 + j); into.tri(first + 12 + i, first + 18, first + 12 + j); }
  for (let i = 0; i < tufts; i++) {
    const h = 1 - (i + dice(i, seed, 1)) / tufts * 1.5, t = i * 2.39996 + seed, flat = Math.sqrt(Math.max(0, 1 - h * h)), long = (0.33 + dice(i, seed, 2) * 0.24) * big, tone = 0.90 + dice(i, seed, 3) * 0.24, n = into.next; out.set(Math.cos(t) * flat, h, Math.sin(t) * flat);
    tip.set(dice(i, seed, 4) - 0.5, dice(i, seed, 5) - 0.6, dice(i, seed, 6) - 0.5).multiplyScalar(1.9).add(out).normalize(); side.crossVectors(out, tip).normalize().multiplyScalar(long * 0.29); face.copy(out).addScaledVector(tip, 0.2).setY(face.y + 0.3).normalize();
    for (const [along, over, k] of [[0, 0, 0], [0.5, 1, 0.5], [0.5, -1, 0.5], [1, 0, 1]]) into.dot([x + (out.x * 0.76 + tip.x * along * long + side.x * over) * wide, y + (out.y * 0.76 + tip.y * along * long + side.y * over) * high, z + (out.z * 0.76 + tip.z * along * long + side.z * over) * wide], face.toArray(), c.copy(dark).lerp(light, ramp(-0.8, 0.9, h) * mix(0.72, 1, k)).multiplyScalar(tone));
    into.tri(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  }
}
/** 細い幹。三角の柱で足りる */
function stem(into: Heap, a: number[], b: number[], r: number) {
  const n = into.next; for (const [at, wide, tone] of [[a, r, '#8f7f6c'], [b, r * 0.6, '#cbb9a2']] as const) for (let i = 0; i < 3; i++) { const t = i * 2.0944; into.dot([at[0] + Math.cos(t) * wide, at[1], at[2] + Math.sin(t) * wide], [Math.cos(t), 0.2, Math.sin(t)], c.set(tone)); }
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; into.tri(n + i, n + 3 + i, n + j, n + j, n + 3 + i, n + 3 + j); }
}
const LEAVES = ['#343a25', '#868c5c'].map(one => new Color(one)), SCRUB = ['#565340', '#c2b996'].map(one => new Color(one));
const CROWN: Lobe[] = [[0.05, 1.42, 0.05, 0.80, 0.60], [0.76, 1.12, 0.25, 0.60, 0.48], [-0.68, 1.18, -0.20, 0.64, 0.50], [0.10, 1.08, -0.70, 0.58, 0.46], [-0.14, 1.04, 0.68, 0.56, 0.44]];
/** ユーカリの木。幹は途中で分かれ、かたまりの数だけ枝が伸びる。高さはおよそ 2 */
function gum(lobes: Lobe[], tufts: number) { const into = heap(), fork = [0.04, 0.52, 0]; stem(into, [0, -0.25, 0], fork, 0.07); lobes.forEach((one, i) => { stem(into, fork, [one[0] * 0.9, one[1], one[2] * 0.9], 0.045); lobe(into, one, tufts, i * 7 + 2, LEAVES); }); return into.done(); }
/** 岩や木の足もとの、色の薄い、低い茂み */
const MOUND: Lobe[] = [[0, 0.10, 0, 1, 0.74], [0.74, 0, 0.3, 0.62, 0.52], [-0.5, 0, -0.62, 0.56, 0.44]];
function shrub(tufts: number) { const into = heap(); MOUND.forEach((one, i) => lobe(into, one, Math.round(tufts * [1, 0.45, 0.4][i]), [5, 9, 12][i], SCRUB)); return into.done(); }
/** 道のすぐ脇の茂み。房を大きな面で描くと、紙を貼ったように見えるので、小枝を外へ伸ばして、細い葉を 1 枚ずつ付ける */
function brush() {
  const into = heap(), [dark, light] = SCRUB, twig = new Vector3();
  MOUND.forEach(([x, y, z, wide, high], m) => {
    const twigs = [92, 44, 38][m];
    for (let i = 0; i < twigs; i++) {
      const h = 1 - (i + dice(i, m, 90)) / twigs * 1.12, t = i * 2.39996 + m, flat = Math.sqrt(Math.max(0, 1 - h * h)), reach = 0.90 + dice(i, m, 91) * 0.22; out.set(Math.cos(t) * flat, h, Math.sin(t) * flat);
      twig.set(-Math.sin(t), 0, Math.cos(t));
      for (let k = 0; k < 9; k++) {
        const up = 0.42 + k / 8 * 0.58, turn = k * 2.4 + i, long = (0.25 - k * 0.011) * (0.85 + dice(i, k, 92) * 0.4) * Math.min(1, 0.62 / wide + 0.25), n = into.next; side.crossVectors(out, twig).multiplyScalar(Math.sin(turn)).addScaledVector(twig, Math.cos(turn)); tip.copy(out).multiplyScalar(k > 7 ? 1.4 : 0.55).add(side).setY(tip.y + 0.22).normalize(); side.cross(out).normalize().multiplyScalar(long * 0.17);
        const [px, py, pz] = [out.x * up * reach, out.y * up * reach, out.z * up * reach]; face.copy(out).addScaledVector(tip, 0.35).setY(face.y + 0.35).normalize();
        for (const [along, over, tone] of [[0, 0, 0.55], [0.45, 1, 0.85], [0.45, -1, 0.85], [1, 0, 1.08]]) into.dot([x + (px + tip.x * along * long + side.x * over) * wide, y + (py + tip.y * along * long + side.y * over) * high, z + (pz + tip.z * along * long + side.z * over) * wide], face.toArray(), c.copy(dark).lerp(light, ramp(0.38, 1.02, up) * ramp(-0.7, 0.55, h)).multiplyScalar(tone * (0.86 + dice(i, k, 93) * 0.24)));
        into.tri(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      }
    }
  });
  return into.done();
}

/** 葉の質感。裏から見た葉も、同じ明るさにする */
export const foliage = () => dress(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), 'woods', '', ' ');
/** 湾のむこうの木（ずっと遠いので、房を少なくする） */
export const farGum = () => gum([[0, 1.34, 0, 0.92, 0.62], [0.74, 1.04, 0.2, 0.60, 0.46], [-0.64, 1.10, -0.26, 0.66, 0.50]], 20);

/** 内陸の丘の木立と、色の薄い茂み。道から離れた所に、升目ごとに 1 つずつ置く。many は多さ（1 がふつう） */
export function woods(many: number) {
  const into = new Group(), trees: Plant[] = [], bushes: Plant[] = [];
  for (let j = 0; j < 62; j++) for (let i = 0; i < 46; i++) {
    const n = j * 46 + i, x = -110 + (i + dice(n, 1, 80)) * 5, z = 58 - (j + dice(n, 2, 80)) * 5, off = offTrack(x, z); if (off < 5 || off > 105 || inland(x, z) < 14) continue;
    const thick = fbm(x * 0.034 + 3, z * 0.034, 2, 21), pick = dice(n, 3, 80) / many, some = { x, z, seed: n, tall: 0.9 + dice(n, 6, 80) * 0.35, tone: new Color().setHSL(0.10 + dice(n, 7, 80) * 0.10, 0.14, 0.42 + dice(n, 8, 80) * 0.14).multiplyScalar(2) };
    if (off > 24 && inland(x, z) > 17 && pick < ramp(0.40, 0.60, thick) * 0.62) trees.push({ ...some, size: 1.9 + dice(n, 4, 80) * 1.5 }); else if (pick < 0.40 + ramp(18, 40, off) * 0.16 && grassy(x, z) > 0.9) bushes.push({ ...some, size: 0.34 + dice(n, 4, 80) * 0.40 + ramp(12, 40, off) * 0.35 });
  }
  const leaf = foliage(); planted(into, leaf, [[gum(CROWN, 130), 0], [gum(CROWN, 64), 46], [gum(CROWN, 28), 70], [gum(CROWN, 14), 104]], trees, 24); planted(into, leaf, [[brush(), 0], [shrub(90), 19], [shrub(36), 32], [shrub(14), 52]], bushes, 12);
  return rooted(into);
}
