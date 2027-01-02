import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, LatheGeometry, SphereGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** 角の丸い塊。e が 2 なら楕円体で、大きいほど箱に近づく。丸みが途切れないので、つやが玩具らしく流れる */
export function blob(rx: number, ry: number, rz: number, e = 2, seg = 36) {
  const shape = new SphereGeometry(1, seg, Math.round(seg * 0.7)), p = shape.attributes.position, n = shape.attributes.normal, r = [rx, ry, rz];
  for (let i = 0; i < p.count; i++) {
    const d = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = d.reduce((sum, v, j) => sum + Math.abs(v / r[j]) ** e, 0) ** (-1 / e);
    const q = d.map(v => v * k), m = q.map((v, j) => Math.sign(v) * Math.abs(v / r[j]) ** (e - 1) / r[j]), long = Math.hypot(...m) || 1;
    p.setXYZ(i, q[0], q[1], q[2]);
    n.setXYZ(i, m[0] / long, m[1] / long, m[2] / long);
  }
  shape.deleteAttribute('uv');
  return shape as BufferGeometry;
}

/** 曲がった管。太さは場所ごとに変えられる（耳・ケーブル・幹）。flat を 1 より小さくすると、side の向きに平たくなる。ribs は、蛇腹の山の数（0 なら、なめらか） */
export function tube(points: readonly (readonly [number, number, number])[], wide: (t: number) => number, { flat = 1, side, seg = 44, round = 18, open = false, ribs = 0 }: { flat?: number; side?: Vector3; seg?: number; round?: number; open?: boolean; ribs?: number } = {}) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)), false, 'centripetal'), long = curve.getLength();
  const frames = side ? null : curve.computeFrenetFrames(seg, false);
  const at: number[] = [], along: number[] = [], index: number[] = [], [spot, way, across, out] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i <= seg; i++) {
    // 端ほど細かく刻んで、まるい端にする
    const t = open ? i / seg : 0.5 - 0.5 * Math.cos(Math.PI * i / seg);
    curve.getPointAt(t, spot);
    curve.getTangentAt(t, way);
    if (frames) { across.copy(frames.normals[Math.round(t * seg)]); across.addScaledVector(way, -across.dot(way)).normalize(); out.crossVectors(way, across); }
    else { out.copy(side!); across.crossVectors(out, way).normalize(); }
    const end = open ? 1 : Math.min(1, Math.min(t, 1 - t) * long / Math.max(1e-4, wide(t))), r = wide(t) * Math.sqrt(1 - (1 - end) ** 2);
    for (let k = 0; k < round; k++) {
      const a = k / round * Math.PI * 2, [x, y] = [Math.cos(a) * r, Math.sin(a) * r * flat];
      at.push(spot.x + across.x * x + out.x * y, spot.y + across.y * x + out.y * y, spot.z + across.z * x + out.z * y);
      along.push(t * ribs);
      if (i < seg) { const [a0, b0, a1, b1] = [i * round + k, i * round + (k + 1) % round, (i + 1) * round + k, (i + 1) * round + (k + 1) % round]; index.push(a0, b0, a1, b0, b1, a1); }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  if (ribs) shape.setAttribute('rib', new BufferAttribute(new Float32Array(along), 1));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

/** 細い輪（手首・耳・腰の継ぎ手）。まわりの形は blob と同じ。中と、上下の面は、ほかの部品に隠れるので作らない */
export function band(rx: number, high: number, rz: number, e = 2, seg = 18) {
  const at: number[] = [], index: number[] = [], rows = [[0.84, 1], [0.97, 0.7], [1, 0], [0.97, -0.7], [0.84, -1]];
  rows.forEach(([k, y], j) => {
    for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, r = outline(a, rx, rz, e) * k; at.push(Math.cos(a) * r, y * high, Math.sin(a) * r); if (j) { const [n, m] = [(j - 1) * seg, j * seg], i1 = (i + 1) % seg; index.push(n + i, n + i1, m + i, n + i1, m + i1, m + i); } }
  });
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}
/** 縁のまるい円盤。縦の軸のまわりの、つまみ・ふた・台座など。high は厚みの半分、soft は縁のまるみ */
export function puck(r: number, high: number, soft = high, seg = 48) {
  const arc = [0, 0.25, 0.5, 0.75, 1].map(k => [r - soft + Math.sin(k * Math.PI / 2) * soft, Math.cos(k * Math.PI / 2) * soft] as const);
  return lathe([[0, -high], ...arc.map(([x, y]) => [x, -high + soft - y] as const), ...[...arc].reverse().map(([x, y]) => [x, high - soft + y] as const), [0, high]], seg);
}
/** 断面（半径・高さ。下から上へ）を、縦の軸のまわりに、ひと回りさせた形 */
export function lathe(line: readonly (readonly [number, number])[], seg = 64) { const one = new LatheGeometry(line.map(([r, y]) => new Vector2(r, y)), seg); one.deleteAttribute('uv'); return one as BufferGeometry; }
/** 殻の面（onto）にはめこんだ、角の丸い板。殻の丸みに沿い、縁だけが、まるく沈む。uv は、板の左下から右上まで */
export function inlay(wide: number, high: number, e: number, onto: (x: number, y: number) => number, lift = 0.05, rings = 14, around = 72) {
  const at: number[] = [], uv: number[] = [], index: number[] = [], put = (x: number, y: number, k: number) => { at.push(x, y, onto(x, y) + lift * (1 - k ** 8)); uv.push(x / wide / 2 + 0.5, y / high / 2 + 0.5); };
  put(0, 0, 0);
  for (let j = 1; j <= rings; j++) for (let i = 0; i < around; i++) { const a = i / around * Math.PI * 2, k = Math.sin(j / rings * Math.PI / 2), r = outline(a, wide, high, e) * k; put(Math.cos(a) * r, Math.sin(a) * r, k); }
  for (let i = 0; i < around; i++) index.push(0, 1 + i, 1 + (i + 1) % around);
  for (let j = 0; j < rings - 1; j++) for (let i = 0; i < around; i++) { const [a, b] = [1 + j * around + i, 1 + j * around + (i + 1) % around]; index.push(a, a + around, b, b, a + around, b + around); }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}
/** 手前（z より前）の面だけを残す。中にうもれて見えない、うしろ側を描かないため */
export function ahead(shape: BufferGeometry, z: number) {
  const index = shape.index!.array, p = shape.attributes.position, kept: number[] = [];
  for (let i = 0; i < index.length; i += 3) if (Math.max(p.getZ(index[i]), p.getZ(index[i + 1]), p.getZ(index[i + 2])) > z) kept.push(index[i], index[i + 1], index[i + 2]);
  shape.setIndex(kept);
  return shape;
}

/** blob と同じ塊の、正面の高さ（z）を返す関数 */
export const front = (rx: number, ry: number, rz: number, e: number, cy = 0, cz = 0) => (x: number, y: number) => cz + rz * Math.max(0, 1 - Math.abs(x / rx) ** e - Math.abs((y - cy) / ry) ** e) ** (1 / e);
/** 角の丸い四角の輪郭まで、真ん中から a の向きに、どれだけ離れているか */
export const outline = (a: number, wide: number, high: number, e: number) => (Math.abs(Math.cos(a) / wide) ** e + Math.abs(Math.sin(a) / high) ** e) ** (-1 / e);
/** 画面のまわりの、ゴムの輪。角の丸い四角の線に沿って、殻の面（onto）の上へ、管を 1 本置く。平らな板で縁取ると、殻の丸みと重なって、縞が出る */
export function gasket(wide: number, high: number, e: number, onto: (x: number, y: number) => number, thick: number) {
  return tube(Array.from({ length: 121 }, (_, i): [number, number, number] => { const a = i / 120 * Math.PI * 2 - Math.PI / 2, r = outline(a, wide, high, e), [x, y] = [Math.cos(a) * r, Math.sin(a) * r]; return [x, y, onto(x, y)]; }), () => thick, { seg: 200, round: 10, open: true });
}

/** 塊の仕上げ：金属らしさ・面のざらつき・上に掛けた透明な塗り（どれも 0〜1）。色と一緒に、頂点に持たせる（studio.ts の toy が読む） */
export type Make = readonly [metal: number, rough: number, coat: number];
/** 白い殻の塗り・青い金属の塗り・磨いた銀・継ぎ目の黒いゴム・やわらかい樹脂・葉・つやのない石 */
export const GLOSS: Make = [0, 0.3, 1], CANDY: Make = [0.72, 0.28, 1], CHROME: Make = [1, 0.14, 0], RUBBER: Make = [0, 0.74, 0], VINYL: Make = [0, 0.5, 0.45], LEAF: Make = [0, 0.42, 0.3], STONE: Make = [0, 0.86, 0];

/** 塊に、色と仕上げを塗る。色の境は、塊ごとか、by の関数で決める */
export function paint(shape: BufferGeometry, color: string | ((x: number, y: number, z: number) => string | Color), make: Make = GLOSS) {
  const p = shape.attributes.position, tint = new Float32Array(p.count * 3), pick = new Color();
  for (let i = 0; i < p.count; i++) pick.set(typeof color === 'string' ? color : color(p.getX(i), p.getY(i), p.getZ(i))).toArray(tint, i * 3);
  shape.setAttribute('color', new BufferAttribute(tint, 3));
  return finish(shape, make);
}
/** 色はそのままで、仕上げだけを塗る。蛇腹の管は、山の番号も、ここにまとめる（つなぐ塊は、どれも同じ項目を持っていないといけない） */
export function finish(shape: BufferGeometry, make: Make) {
  const { count } = shape.attributes.position, rib = shape.attributes.rib, all = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) all.set([...make, rib ? rib.getX(i) + 1 : 0], i * 4);
  shape.deleteAttribute('rib');
  shape.setAttribute('make', new BufferAttribute(all, 4));
  return shape;
}

export const join = (...shapes: BufferGeometry[]) => mergeGeometries(shapes)!;
/** 番号ごとに決まった、ばらばらの数（0〜1） */
export const spin = (n: number) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
