import { BufferAttribute, BufferGeometry, Euler, Matrix4, Mesh, type Object3D, Quaternion, Vector3, type Vector3Tuple } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type Hue, PAINT } from './paint';
import type { Toon } from './toon';

interface Place { at?: Vector3Tuple; turn?: Vector3Tuple; size?: number | Vector3Tuple }
/** gloss：照り（白い、くっきりした形）、glow：自分で光る（陰が付かない）、bold：まわりの線の太さ、fold：この角度（度）より折れた所に、線を引く。0 なら引かない。inner：くぼみの内側（内を向いた面のままにする。裏返すと、まわりの線が、面と同じ深さに重なって、まだらに出る） */
interface Feel { gloss?: number; glow?: number; bold?: number; fold?: number; inner?: boolean }
const [a, b, c, u, v, n] = Array.from({ length: 6 }, () => new Vector3());
/** 同じ場所にある頂点へ、同じ番号を付ける（0.05 mm までの違いは、同じとみなす）。場所を文字にして比べると、部品が何千もあるこの世界では、それだけで画面が何百ミリ秒も止まる */
function places(spot: ArrayLike<number>) {
  const many = spot.length / 3, ids = new Uint32Array(many), size = 2 ** Math.ceil(Math.log2(many * 2 + 1)), table = new Int32Array(size).fill(-1), known = new Int32Array(many * 3); let next = 0;
  for (let i = 0; i < many; i++) {
    const [x, y, z] = [Math.round(spot[i * 3] * 2e4) | 0, Math.round(spot[i * 3 + 1] * 2e4) | 0, Math.round(spot[i * 3 + 2] * 2e4) | 0];
    for (let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1); ; h = (h + 1) & (size - 1)) {
      const k = table[h]; if (k < 0) { table[h] = next; known.set([x, y, z], next * 3); ids[i] = next++; break; }
      if (known[k * 3] === x && known[k * 3 + 1] === y && known[k * 3 + 2] === z) { ids[i] = k; break; }
    }
  }
  return { ids, many: next };
}

/** 折れ目の線：つながる辺を 1 本の線にまとめて、両端を細くする（1 本ずつの辺のままだと、丸い物の線が、点線になる） */
function strokes(one: BufferGeometry, fold: number, bold: number, { ids, many: spots }: ReturnType<typeof places>) {
  const spot = one.getAttribute('position'), edges = new Map<number, { a: Vector3; b: Vector3; ends: [number, number]; n: Vector3[] }>();
  for (let i = 0; i < spot.count; i += 3) {
    const p = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(spot, i + k)), face = new Vector3().subVectors(p[1], p[0]).cross(u.subVectors(p[2], p[0])); if (face.lengthSq() < 1e-14) continue; face.normalize();
    for (let k = 0; k < 3; k++) { const [s, e] = [i + k, i + (k + 1) % 3].map(j => ids[j]); if (s === e) continue; const id = Math.min(s, e) * spots + Math.max(s, e), had = edges.get(id); if (had) had.n.push(face); else edges.set(id, { a: p[k], b: p[(k + 1) % 3], ends: [s, e], n: [face] }); }
  }
  const least = Math.cos(fold * Math.PI / 180), meets = new Map<number, { to: Vector3; from: Vector3; ends: [number, number]; id: number }[]>(); let many = 0;
  for (const { a: s, b: e, ends: [i, j], n: faces } of edges.values()) { if (faces.length === 2 ? faces[0].dot(faces[1]) > least : faces.length > 2) continue; const id = many++; for (const [from, to, k, far] of [[s, e, i, j], [e, s, j, i]] as const) (meets.get(k) ?? meets.set(k, []).get(k)!).push({ from, to, ends: [k, far], id }); }
  const used = new Set<number>(), next = (at: Vector3, spot: number, way: Vector3) => { let best: { to: Vector3; ends: [number, number]; id: number } | null = null, most = 0.80; for (const one of meets.get(spot) ?? []) { if (used.has(one.id)) continue; const d = v.subVectors(one.to, at).normalize().dot(way); if (d > most) { most = d; best = one; } } return best; };
  const place: number[] = [], along: number[] = [], side: number[] = [], index: number[] = [];
  for (const list of meets.values()) for (const first of list) {
    if (used.has(first.id)) continue; used.add(first.id); const line = [first.from, first.to], ends = [...first.ends];
    for (const back of [false, true]) for (;;) { const tip = back ? line[0] : line[line.length - 1], before = back ? line[1] : line[line.length - 2], go = next(tip, ends[+!back], new Vector3().subVectors(tip, before).normalize()); if (!go) break; used.add(go.id); ends[+!back] = go.ends[1]; if (back) line.unshift(go.to); else line.push(go.to); }
    const far = [0]; line.forEach((p, i) => { if (i) far.push(far[i - 1] + p.distanceTo(line[i - 1])); }); const long = far[far.length - 1], round = line.length > 4 && line[0].distanceTo(line[line.length - 1]) < long * 0.02; if (long < 0.012) continue;
    // 2 点だけの線は、途中に点を足す（両端を細くするため）
    const points: [Vector3, number][] = line.length === 2 ? [0, 0.22, 0.5, 0.78, 1].map(t => [new Vector3().lerpVectors(line[0], line[1], t), t]) : line.map((p, i) => [p, far[i] / long]), start = place.length / 3;
    points.forEach(([p, t], i) => { const q = points[Math.min(points.length - 1, i + 1)][0], o = points[Math.max(0, i - 1)][0]; u.subVectors(q, o).normalize(); if (round && (i === 0 || i === points.length - 1)) u.subVectors(points[1][0], points[points.length - 2][0]).normalize(); const w = bold * (round ? 0.72 + 0.4 * Math.sin(t * 6.283 + long * 40) : 0.18 + 0.95 * Math.min(1, Math.min(t, 1 - t) * 4.2) ** 0.7); for (const s of [-1, 1]) { place.push(p.x, p.y, p.z); along.push(u.x, u.y, u.z); side.push(s * w); } if (i) { const k = start + i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  }
  return { place, along, side, index };
}

/** 面が内側を向いている形は、裏返しておく（まわりの線は、外へふくらませた裏側なので、内向きだと消えてしまう） */
function upright(one: BufferGeometry) {
  const spot = one.getAttribute('position'), way = one.getAttribute('normal'), mid = new Vector3(); for (let i = 0; i < spot.count; i++) mid.add(a.fromBufferAttribute(spot, i)); mid.divideScalar(spot.count); let room = 0;
  for (let i = 0; i < spot.count; i += 3) { [a, b, c].forEach((p, k) => p.fromBufferAttribute(spot, i + k).sub(mid)); room += a.dot(u.crossVectors(b, c)); }
  if (room >= 0) return;
  for (const list of [...Object.values(one.attributes)]) for (let i = 0; i < spot.count; i += 3) for (let k = 0; k < list.itemSize; k++) { const [p, q] = [list.getComponent(i + 1, k), list.getComponent(i + 2, k)]; list.setComponent(i + 1, k, q); list.setComponent(i + 2, k, p); }
  for (let i = 0; i < way.count; i++) way.setXYZ(i, -way.getX(i), -way.getY(i), -way.getZ(i));
}

/** 部品 1 つ。色の組と場所を付け、外へふくらませる向き（同じ場所の頂点の、面の向きの平均）と、折れ目の線を求めておく */
export function piece(shape: BufferGeometry, hue: Hue | ((x: number, y: number, z: number) => Hue), { at = [0, 0, 0], turn = [0, 0, 0], size = 1 }: Place = {}, { gloss = 0, glow = 0, bold = 1, fold = 38, inner = false }: Feel = {}) {
  const one = shape.index ? shape.toNonIndexed() : shape.clone(); for (const name of Object.keys(one.attributes)) if (name !== 'position' && name !== 'normal') one.deleteAttribute(name); if (!one.getAttribute('normal')) one.computeVertexNormals();
  const raw = one.getAttribute('position'), many = raw.count, [lit, dark, soft, feel] = [3, 3, 3, 3].map(k => new Float32Array(many * k));
  for (let i = 0, plain = typeof hue === 'string' ? PAINT[hue] : null; i < many; i++) { const [l, d] = plain ?? PAINT[(hue as (x: number, y: number, z: number) => Hue)(raw.getX(i), raw.getY(i), raw.getZ(i))], k = i * 3; lit[k] = l[0]; lit[k + 1] = l[1]; lit[k + 2] = l[2]; dark[k] = d[0]; dark[k + 1] = d[1]; dark[k + 2] = d[2]; feel[k] = gloss; feel[k + 1] = glow; feel[k + 2] = bold; }
  one.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), typeof size === 'number' ? new Vector3(size, size, size) : new Vector3(...size)));
  if (!inner) upright(one); const spot = one.getAttribute('position'), same = places(spot.array), sums = new Float64Array(same.many * 3);
  for (let i = 0; i < many; i += 3) {
    [a, b, c].forEach((p, k) => p.fromBufferAttribute(spot, i + k)); n.subVectors(b, a).cross(u.subVectors(c, a)); const flat = n.lengthSq() < 1e-14; n.normalize();
    [a, b, c].forEach((p, k) => { const [q, r] = [[b, c], [c, a], [a, b]][k], wide = flat ? 0 : u.subVectors(q, p).angleTo(v.subVectors(r, p)), id = same.ids[i + k] * 3; if (Number.isFinite(wide)) { sums[id] += n.x * wide; sums[id + 1] += n.y * wide; sums[id + 2] += n.z * wide; } });
  }
  for (let i = 0; i < many; i++) { const id = same.ids[i] * 3, [x, y, z] = [sums[id], sums[id + 1], sums[id + 2]], long = Math.sqrt(x * x + y * y + z * z) || 1; soft[i * 3] = x / long; soft[i * 3 + 1] = y / long; soft[i * 3 + 2] = z / long; }
  for (const [name, list] of [['color', lit], ['dark', dark], ['soft', soft], ['feel', feel]] as const) one.setAttribute(name, new BufferAttribute(list, 3));
  one.userData.line = fold ? strokes(one, fold, bold, same) : null; return one;
}
type Line = ReturnType<typeof strokes>;
/** 部品をまとめて、1 つの形にする。折れ目の線は、userData.line に付いてくる */
export function join(parts: BufferGeometry[]) {
  // 線のない部品（窓など）は後ろへ寄せ、まわりの線を描くときは、その手前までにする
  const bold = (p: BufferGeometry) => p.getAttribute('feel').getZ(0) > 0; parts = [...parts.filter(bold), ...parts.filter(p => !bold(p))]; const inked = parts.filter(bold).reduce((sum, p) => sum + p.getAttribute('position').count, 0);
  const one = mergeGeometries(parts)!, lines = parts.map(p => p.userData.line as Line | null | BufferGeometry).filter(l => l !== null && l !== undefined); const place: number[] = [], along: number[] = [], side: number[] = [], index: number[] = [];
  for (const line of lines) { const base = place.length / 3, l = line instanceof BufferGeometry ? { place: line.getAttribute('position').array, along: line.getAttribute('along').array, side: line.getAttribute('side').array, index: line.index!.array } : line; for (const x of l.place) place.push(x); for (const x of l.along) along.push(x); for (const x of l.side) side.push(x); for (const x of l.index) index.push(base + x); }
  // 街の建物だけは、拍に合わせてのび縮みするための値（真ん中の x・z、強さ、遅れ）を、塗りにも線にも持たせる
  if (parts.some(p => p.userData.hop)) {
    const fill = (size: (p: BufferGeometry, i: number) => number) => { const list: number[] = []; parts.forEach((p, i) => { const hop = (p.userData.hop as number[] | undefined) ?? [0, 0, 0, 0]; for (let k = size(p, i); k > 0; k--) list.push(...hop); }); return new BufferAttribute(new Float32Array(list), 4); };
    one.setAttribute('hop', fill(p => p.getAttribute('position').count)); one.userData.lineHop = fill(p => { const l = p.userData.line as Line | null; return l ? l.place.length / 3 : 0; });
  }
  parts.forEach(p => p.dispose()); if (index.length) { const line = new BufferGeometry(); line.setAttribute('position', new BufferAttribute(new Float32Array(place), 3)); line.setAttribute('along', new BufferAttribute(new Float32Array(along), 3)); line.setAttribute('side', new BufferAttribute(new Float32Array(side), 1)); line.setIndex(index); if (one.userData.lineHop) line.setAttribute('hop', one.userData.lineHop as BufferAttribute); one.userData.line = line; }
  const hull = new BufferGeometry(); for (const [name, list] of Object.entries(one.attributes)) if (name !== 'color' && name !== 'dark' && name !== 'normal') hull.setAttribute(name, list); hull.setDrawRange(0, inked); one.userData.hull = hull;
  return one;
}
/** 塗り・まわりの線・折れ目の線の 3 枚を重ねた、物 1 つ */
export function drawn(shape: BufferGeometry, toon: Toon) { const one = new Mesh(shape, toon.fill); one.layers.enable(1); outline(one, toon); return one; }
/** 塗りだけの物（limb や doll が作ったもの）に、線を足す */
export function outline(root: Object3D, toon: Toon) {
  const all: Mesh[] = []; root.traverse(one => { if (one instanceof Mesh && one.material === toon.fill) all.push(one); });
  for (const one of all) { one.layers.enable(1); const hull = new Mesh((one.geometry.userData.hull as BufferGeometry | undefined) ?? one.geometry, toon.hull); hull.frustumCulled = one.frustumCulled; one.add(hull); const line = one.geometry.userData.line as BufferGeometry | undefined; if (line) { const strokes = new Mesh(line, toon.line); strokes.frustumCulled = one.frustumCulled; one.add(strokes); } }
  return root;
}
export function discard(root: Object3D) { root.traverse(one => { if (one instanceof Mesh) { for (const name of ['line', 'hull']) (one.geometry.userData[name] as BufferGeometry | undefined)?.dispose(); one.geometry.dispose(); } }); }
