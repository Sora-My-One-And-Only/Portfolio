import { Group, InstancedBufferAttribute, Mesh, Quaternion, Vector3, type InstancedBufferGeometry, type Matrix3 } from 'three';
import { clump, grass, HITS, moods, TRAIL } from './blade';
import { plant, R } from './planet';
import { spin } from './shapes';
import { LAT } from './title';

/** 葉の生えない所：場所と、その物の足もとの半径 */
export interface Bare { at: Vector3; r: number }
/** 立体の字（title.ts）を、芝の分だけ持ち上げる高さと、縦に長い画面での、葉の丈の倍率 */
const TURF = 0.07, TALL = 1.3;
interface Tuft { at: Vector3; yaw: number; size: number; tone: number; kind: number; lie: Vector3 }

/** 芝は、球の面に、ほぼ等しい間で株を置く（らせん）。density は、1 平方あたりの株の数 */
function sow(density: number, size: number, kind: number, keep: (at: Vector3) => boolean, bare: readonly Bare[]) {
  const many = Math.round(density * 4 * Math.PI * R * R), step = 1 / Math.sqrt(density), all: Tuft[] = [], [d, lie] = [new Vector3(), new Vector3()];
  for (let i = 0; i < many; i++) {
    const h = 1 - 2 * (i + 0.5) / many, a = i * 2.399963, flat = Math.sqrt(1 - h * h), at = new Vector3(h, Math.cos(a) * flat, Math.sin(a) * flat).multiplyScalar(R);
    if (!keep(at)) continue;
    at.x += (spin(i) - 0.5) * step * 0.8; at.y += (spin(i + 0.3) - 0.5) * step * 0.8; at.z += (spin(i + 0.6) - 0.5) * step * 0.8; at.setLength(R);
    // 物の中には生やさず、すぐまわりの葉は、短くして、少しだけ外へ倒す（大きく倒すと、物のうしろに、平らな土が見える）
    let [free, high] = [true, 1]; lie.set(0, 0, 0);
    for (const one of bare) { const far = d.copy(at).sub(one.at).length() - one.r; if (far < 0) { free = false; break; } if (far < 0.5) { const near = Math.min(1, 1 - far / 0.5); high = Math.min(high, 1 - near * near * 0.68); lie.addScaledVector(d.setLength(1), near * near * 0.34); } }
    if (!free) continue;
    // 広い目で見ると、丈にも色にも、ゆるい波がある
    const wide = Math.sin(at.x * 0.9 + 1.3 + Math.sin(at.z * 0.7) * 0.9) * Math.sin(at.z * 0.8 + 0.8 + Math.sin(at.x * 0.6) * 0.8);
    all.push({ at, yaw: spin(i + 0.9) * 6.28, size: size * high * (1 + wide * 0.14) * (0.84 + spin(i + 0.2) * 0.34), tone: 0.48 + wide * 0.26 + (spin(i + 0.7) - 0.5) * 0.36, kind, lie: lie.clone() });
    // 短くした所は、すき間から土が見えるので、となりへ株を足して詰める
    if (high < 0.9) for (const k of [0.4, 0.8]) all.push({ ...all[all.length - 1], at: at.clone().addScaledVector(d.copy(lie).cross(at).setLength(1), (k - 0.6) * 2.4 * step).setLength(R), yaw: spin(i + k) * 6.28 });
  }
  return all;
}
/** 株の並びを、形に持たせる。big は、丈の倍率 */
function fill(shape: InstancedBufferGeometry, list: readonly Tuft[], big = 1) {
  // three.js は、はじめに描いた株の数を、上限として覚える。並べ直す前に手放さないと、画面を縦に持ち替えて株が増えたとき、増えた分が描かれない
  shape.dispose();
  const [home, form, lie] = [new Float32Array(list.length * 4), new Float32Array(list.length * 4), new Float32Array(list.length * 3)];
  list.forEach((one, i) => { home.set([one.at.x / R, one.at.y / R, one.at.z / R, one.yaw], i * 4); form.set([one.size * big, one.tone, i % 977, one.kind], i * 4); one.lie.toArray(lie, i * 3); });
  shape.setAttribute('home', new InstancedBufferAttribute(home, 4)); shape.setAttribute('form', new InstancedBufferAttribute(form, 4)); shape.setAttribute('lie', new InstancedBufferAttribute(lie, 3));
  shape.instanceCount = list.length;
}

/**
 * 表紙の章の芝。1 枚ずつの葉を、本物の面で作る（絵は使わない）。
 * 近くで見る表紙の正面は、細かい株（near）と、立体の字の足もとの、短く刈った株（low）。それより外と、星球が遠い章は、大きめで粗い株（far）にする
 */
export function lawn(edges: { value: number[] }, unspin: { value: Matrix3 }, bare: readonly Bare[], light: boolean) {
  const mood = moods(edges, unspin), skin = grass(mood), all = new Group(), rows = [0, 0.27, 0.54, 0.8], few = [0, 0.34, 0.68];
  const shapes = [light ? clump(6, few, false) : clump(8, rows, true), clump(6, few, false), clump(6, few, false)], [near, far, low] = shapes.map(shape => { const one = new Mesh(shape, skin); one.receiveShadow = true; one.frustumCulled = false; one.renderOrder = -1; all.add(one); return one; });
  const around = (at: Vector3) => Math.atan2(at.z, at.y), turn = new Quaternion(), aside = new Vector3();
  const dense = sow(light ? 9 : 14, 0.42, 0, at => { const a = around(at); return a > 0.02 && a < 1.66 && Math.abs(at.x) < R * 0.84; }, bare);
  const wild = sow(5.4, 0.72, 3, at => { const a = around(at); return a > -0.25 && a < 1.66 && at.length() > 0; }, []);
  // お礼の章の雪から、ところどころ顔を出す株
  for (let i = 0; i < 46; i++) {
    const bunch = Math.floor(spin(i) * 15), at = new Vector3(), lon = (spin(bunch + 40) - 0.5) * 2.1 + (spin(i + 9) - 0.5) * 0.14, lat = 0.04 + spin(bunch + 80) * 0.78 + (spin(i + 19) - 0.5) * 0.1;
    if (lon < -0.3 && lat > 0.5) continue; // 左下の隅には、署名がある
    plant(6, lon, lat, turn, at);
    wild.push({ at, yaw: spin(i + 39) * 6.28, size: 0.42 + spin(i + 29) * 0.34, tone: 0.86, kind: 2, lie: new Vector3() });
  }
  fill(far.geometry as InstancedBufferGeometry, wild);
  let [reach, next, beat] = ['', 0, 0];
  const [marks, ages, last] = [Array.from({ length: TRAIL }, () => 0), Array.from({ length: TRAIL }, () => 9), new Vector3(0, 99, 0)];
  const made = {
    all,
    /**
     * 表紙で見えている幅（half は、真ん中から端までの角度）に合わせて、株を並べ直す。手前の株から描くと、うしろに隠れる分を塗らずに済む。縦に長い画面（tall）では、星球が小さく見えるので、葉を大きくする。
     * gap は、その角度の地面が、立体の字の下の端より、画面の上でどれだけ低いか。字を隠さない丈に刈り、そのために字を持ち上げる高さを返す
     */
    fit(half: number, tall: boolean, gap: (lat: number) => number) {
      const big = tall ? TALL : 1, rise = TURF * big, key = `${half.toFixed(2)}${tall}${gap(0.5).toFixed(2)}`, edge = Math.min(0.84, Math.sin(half) * 1.04 + 0.05); if (key === reach) return rise; reach = key;
      // 字のうしろの端（LAT の少し奥）から手前を刈り、奥へは、なだらかに戻す。いちばん長い葉は、株の大きさ（size）の 1.4 倍ほど。短くするほど土が見えるので、株を足して詰める
      const roofs = Array.from({ length: 40 }, (_, i) => { const lat = LAT - 0.035 + i * 0.01; return (rise * 0.92 + (lat < LAT + 0.035 ? 0 : gap(lat))) / 1.4 / big; }), from = LAT - 0.035;
      const [full, short]: Tuft[][] = [[], []];
      for (const one of dense) {
        const a = Math.asin(one.at.z / R); if (Math.abs(one.at.x) >= R * edge || around(one.at) >= (tall ? 1.66 : 0.95)) continue;
        const high = (a < from ? roofs[0] + (from - a) * 2.4 : roofs[Math.floor((a - from) * 100)] ?? 9) + Math.max(0, Math.abs(one.at.x) - 4.5) * 0.4; if (high >= one.size) { full.push(one); continue; }
        // 数画素の丈しかない株は、粗い形で足りる
        const at = (i: number) => one.at.clone().add(aside.set(spin(one.yaw + i) - 0.5, 0, spin(one.yaw + i + 3) - 0.5).multiplyScalar(0.34)).setLength(R), tiny = high < one.size * 0.55;
        for (let i = 0; i < (tiny ? 4 : 2); i++) (tiny ? short : full).push({ ...one, size: high, at: i ? at(i) : one.at, yaw: one.yaw + i * 2.1 });
      }
      for (const [mesh, list] of [[near, full], [low, short]] as const) fill(mesh.geometry as InstancedBufferGeometry, list.sort((a, b) => b.at.z - a.at.z), big);
      mood.hole.value = edge; return rise;
    },
    /** 押された所から、輪になって、葉が倒れていく */
    knock(at: Vector3) { beat = (beat + 1) % HITS; mood.hits.value[beat].set(at.x, at.y, at.z, 0); },
    /** chapter は、いまの章（小数）。push は、マウスのある所と速さ。rolling は、星球の回る速さ（どちらも星球の座標） */
    tick(dt: number, chapter: number, push: { at: Vector3; by: Vector3 }, rolling: Vector3, calm: boolean) {
      const cover = chapter < 0.9, away = chapter > 4.2, { trail, hits } = mood; near.visible = low.visible = cover; far.visible = away || (cover && chapter > 0.01); if (away) mood.hole.value = 0; else if (mood.hole.value === 0) reach = '';
      mood.snow.value += ((chapter > 5.45 ? 1 : 0) - mood.snow.value) * (calm ? 1 : Math.min(1, dt * 7));
      if (calm) return;
      mood.now.value += dt; mood.rolling.value.copy(rolling); for (const one of hits.value) one.w = Math.min(99, one.w + dt);
      // マウスの通った跡。1 つめは、いまいる所。ほかは、通りすぎた所で、揺れながら戻る
      const here = push.at.y < 90; trail.value[0].set(push.at.x, push.at.y, push.at.z, here ? 0.62 : 0);
      if (here && push.at.distanceTo(last) > 0.36) { if (last.y < 90) { next = next % (TRAIL - 1) + 1; trail.value[next].set(last.x, last.y, last.z, 0); marks[next] = Math.min(0.9, push.by.length() * 0.06); ages[next] = 0; } last.copy(push.at); } else if (!here) last.set(0, 99, 0);
      for (let i = 1; i < TRAIL; i++) { ages[i] += dt; trail.value[i].w = marks[i] * Math.exp(-ages[i] * 2.6) * Math.cos(ages[i] * 7.5); }
    },
    stop() { shapes.forEach(shape => shape.dispose()); skin.dispose(); },
  };
  made.fit(0.55, false, () => 1); // 組み立てておくとき（send.ts）にも、並びが要る
  return made;
}
