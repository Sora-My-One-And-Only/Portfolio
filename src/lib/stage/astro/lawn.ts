import { Group, InstancedBufferAttribute, Mesh, Vector3, type InstancedBufferGeometry } from 'three';
import { clump, grass, HITS, moods, TRAIL } from './blade';
import { soil } from './ground';
import { BEND, CORE, STAGE } from './planet';
import { spin } from './shapes';
import { line } from './title';

/** 葉の生えない所：場所（舞台の x・z）と、その物の足もとの半径 */
export interface Bare { x: number; z: number; r: number }
interface Tuft { at: Vector3; yaw: number; size: number; tone: number; lie: Vector3 }
/** 1 平方あたりの株の数と、株の丈。お礼の星球は、画面では表紙より小さいので、株を大きめにして、数を減らす（葉の見える大きさがそろい、軽くもなる） */
const [COVER, ENDING] = [[5.2, 0.84], [3.9, 0.95]] as const;

/** 舞台の面に、ほぼ等しい間で株を置く（らせん）。low は、その場所の葉が、これより高くならない丈 */
function sow([MANY, SIZE]: readonly [number, number], bare: readonly Bare[], low: (x: number, z: number) => number) {
  const many = Math.round(MANY * Math.PI * STAGE ** 2), step = 1 / Math.sqrt(MANY), all: Tuft[] = [], [d, lie] = [new Vector3(), new Vector3()];
  const on = (x: number, z: number) => new Vector3(x, Math.sqrt(BEND ** 2 - x * x - z * z), z);
  for (let i = 0; i < many; i++) {
    const far = (STAGE - 0.1) * Math.sqrt((i + 0.5) / many), a = i * 2.399963, x = Math.cos(a) * far + (spin(i) - 0.5) * step * 0.7, z = Math.sin(a) * far + (spin(i + 0.6) - 0.5) * step * 0.7;
    if (Math.hypot(x, z) > STAGE - 0.06) continue;
    // 物の中には生やさず、すぐまわりの葉は、短くして、少しだけ外へ倒す（大きく倒すと、物のうしろに、平らな土が見える）
    let [free, high] = [true, 1]; lie.set(0, 0, 0);
    for (const one of bare) { const gap = d.set(x - one.x, 0, z - one.z).length() - one.r; if (gap < 0) { free = false; break; } if (gap < 0.6) { const near = 1 - gap / 0.6; high = Math.min(high, 1 - near * near * 0.68); lie.addScaledVector(d.setLength(1), near * near * 0.34); } }
    if (!free) continue;
    // 縁の株は、器の縁へ、かぶさるように倒す
    const rim = Math.hypot(x, z), over = Math.max(0, (rim - STAGE + 0.9) / 0.9); lie.addScaledVector(d.set(x, 0, z).divideScalar(rim || 1), over * over * 0.55);
    // 広い目で見ると、丈にも色にも、ゆるい波がある
    const wide = Math.sin(x * 0.62 + 1.3 + Math.sin(z * 0.5) * 0.9) * Math.sin(z * 0.55 + 0.8 + Math.sin(x * 0.42) * 0.8), full = SIZE * high * (1 + wide * 0.14) * (0.84 + spin(i + 0.2) * 0.34), size = Math.min(full, low(x, z));
    const one = { at: on(x, z), yaw: spin(i + 0.9) * 6.28, size, tone: 0.48 + wide * 0.26 + (spin(i + 0.7) - 0.5) * 0.36, lie: lie.clone() };
    all.push(one);
    // 短くした所は、すき間から土が見えるので、となりへ株を足して詰める
    for (let k = 1, more = size < SIZE * 0.45 ? 5 : size < SIZE * 0.75 ? 2 : 0; k <= more; k++) all.push({ ...one, at: on(x + (spin(i + k * 0.13) - 0.5) * step * 1.3, z + (spin(i + k * 0.17 + 9) - 0.5) * step * 1.3), yaw: spin(i + k) * 6.28 });
  }
  // 手前の株から描くと、うしろに隠れる分を塗らずに済む
  return all.sort((a, b) => b.at.z - a.at.z);
}

/** 株の並びを、形に持たせる */
function fill(shape: InstancedBufferGeometry, list: readonly Tuft[]) {
  // three.js は、はじめに描いた株の数を、上限として覚える。並べ直す前に手放さないと、画面を縦に持ち替えて株が増えたとき、増えた分が描かれない
  shape.dispose();
  const [home, form, lie] = [new Float32Array(list.length * 4), new Float32Array(list.length * 3), new Float32Array(list.length * 3)];
  list.forEach((one, i) => { home.set([one.at.x / BEND, one.at.y / BEND, one.at.z / BEND, one.yaw], i * 4); form.set([one.size, one.tone, i % 977], i * 3); one.lie.toArray(lie, i * 3); });
  shape.setAttribute('home', new InstancedBufferAttribute(home, 4)); shape.setAttribute('form', new InstancedBufferAttribute(form, 3)); shape.setAttribute('lie', new InstancedBufferAttribute(lie, 3));
  shape.instanceCount = list.length;
}

/**
 * 表紙とお礼の星球の芝。1 枚ずつの葉を、本物の面で作る（絵は使わない）。
 * 表紙の芝は、立体の字の手前を短く刈って、字の足もとが隠れないようにする
 */
export function lawn(cover: readonly Bare[], ending: readonly Bare[], light: boolean) {
  const mood = moods(), skin = grass(mood), rows = [0, 0.27, 0.54, 0.8], few = [0, 0.34, 0.68];
  const made = [cover, ending].map(() => { const all = new Group(), shape = light ? clump(6, few, false) : clump(8, rows, true), leaves = new Mesh(shape, skin); leaves.position.y = CORE; leaves.receiveShadow = true; leaves.frustumCulled = false; leaves.renderOrder = -1; all.add(soil(), leaves); return { all, shape }; });
  fill(made[1].shape, sow(ENDING, ending, () => 9));
  let [reach, next, beat] = [-1, 0, 0];
  const [marks, ages, last] = [Array.from({ length: TRAIL }, () => 0), Array.from({ length: TRAIL }, () => 9), new Vector3(0, 99, 0)];
  const field = {
    cover: made[0].all, ending: made[1].all,
    /** wide は、立体の字の並びの幅の半分。その手前は、斜め上から見て、字の足もとが隠れない丈に刈る */
    mow(wide: number) {
      if (Math.abs(wide - reach) < 0.05) return; reach = wide;
      fill(made[0].shape, sow(COVER, cover, (x, z) => { const d = z - line(x), out = Math.max(0, Math.abs(x) - wide); return d < -0.4 ? 9 : 0.17 + Math.max(0, d - 0.3) * 0.26 + out * 0.5; }));
    },
    /** 押された所から、輪になって、葉が倒れていく */
    knock(at: Vector3) { beat = (beat + 1) % HITS; mood.hits.value[beat].set(at.x, at.y - CORE, at.z, 0); },
    /** push は、マウスのある所と速さ（舞台の座標） */
    tick(dt: number, push: { at: Vector3; by: Vector3 }, calm: boolean) {
      if (calm) return;
      const { trail, hits } = mood; mood.now.value += dt; for (const one of hits.value) one.w = Math.min(99, one.w + dt);
      // マウスの通った跡。1 つめは、いまいる所。ほかは、通りすぎた所で、揺れながら戻る
      const here = push.at.y < 90; trail.value[0].set(push.at.x, push.at.y - CORE, push.at.z, here ? 0.62 : 0);
      if (here && push.at.distanceTo(last) > 0.6) { if (last.y < 90) { next = next % (TRAIL - 1) + 1; trail.value[next].set(last.x, last.y - CORE, last.z, 0); marks[next] = Math.min(0.9, push.by.length() * 0.04); ages[next] = 0; } last.copy(push.at); } else if (!here) last.set(0, 99, 0);
      for (let i = 1; i < TRAIL; i++) { ages[i] += dt; trail.value[i].w = marks[i] * Math.exp(-ages[i] * 2.6) * Math.cos(ages[i] * 7.5); }
    },
    stop() { made.forEach(one => one.shape.dispose()); skin.dispose(); },
  };
  field.mow(8); // 組み立てておくとき（send.ts）にも、並びが要る
  return field;
}
