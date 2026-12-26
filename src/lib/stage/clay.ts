import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, type Vector3Tuple } from 'three';

/** 粘土のかたまり 1 つ */
export interface Lump {
  /** 真ん中（b があれば、棒の片方の端） */
  a: Vector3Tuple;
  /** 棒のもう片方の端 */
  b?: Vector3Tuple;
  /** 太さ。r2 は b の側の太さ */
  r: number; r2?: number;
  /** 玉を、横・縦・奥へつぶす割合と、傾き */
  size?: Vector3Tuple; turn?: Vector3Tuple;
  /** 玉のかわりに、角の丸い箱（真ん中から面までの長さ。r は、角の丸み） */
  box?: Vector3Tuple;
  color: string;
  /** となりと、なじむ幅 */
  k?: number;
  /** 足すのではなく、削る */
  dent?: boolean;
  /** 左右対称の場所に、もう 1 つ */
  twin?: boolean;
}
type Far = (x: number, y: number, z: number) => number;
interface Piece { far: Far; k: number; dent: boolean; color: [number, number, number] }

function piece({ a, b, r, r2 = r, size = [1, 1, 1], turn, box, color, k = 0.05, dent = false }: Lump): Piece {
  const c = new Color(color), tint: Piece['color'] = [c.r, c.g, c.b], [ax, ay, az] = a;
  if (b) {
    const [bx, by, bz] = [b[0] - ax, b[1] - ay, b[2] - az], long = bx * bx + by * by + bz * bz;
    return { k, dent, color: tint, far(x, y, z) { x -= ax; y -= ay; z -= az; const h = Math.min(1, Math.max(0, (x * bx + y * by + z * bz) / long)); x -= bx * h; y -= by * h; z -= bz * h; return Math.sqrt(x * x + y * y + z * z) - r - (r2 - r) * h; } };
  }
  const m = turn ? new Matrix4().makeRotationFromEuler(new Euler(...turn)).elements : null, [rx, ry, rz] = size.map(one => one * r);
  return { k, dent, color: tint, far(x, y, z) {
    x -= ax; y -= ay; z -= az;
    if (m) [x, y, z] = [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
    if (box) { const [qx, qy, qz] = [Math.abs(x) - box[0], Math.abs(y) - box[1], Math.abs(z) - box[2]], [ox, oy, oz] = [Math.max(0, qx), Math.max(0, qy), Math.max(0, qz)]; return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(0, Math.max(qx, qy, qz)) - r; }
    const [ux, uy, uz] = [x / rx, y / ry, z / rz], near = Math.sqrt(ux * ux + uy * uy + uz * uz), steep = Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2 + (uz / rz) ** 2);
    return steep < 1e-9 ? -Math.min(rx, ry, rz) : near * (near - 1) / steep;
  } };
}
function reach(one: Lump, axis: 0 | 1 | 2): [number, number] {
  const wide = one.r * (one.b ? 1 : Math.max(...one.size ?? [1])) + (one.box ? Math.hypot(...one.box) : 0), a = one.a[axis], ends = one.b ? [a - one.r, a + one.r, one.b[axis] - (one.r2 ?? one.r), one.b[axis] + (one.r2 ?? one.r)] : [a - wide, a + wide];
  return [Math.min(...ends), Math.max(...ends)];
}

/**
 * 丸いかたまりをいくつか置き、なめらかにつないで、1 つの形にする（ぬいぐるみ・動物・ふくらんだ物）。
 * 升目（cell m）の中で面を探し、面の上へ寄せ直す。時間がかかるので、rest で、ときどき画面に譲る
 */
export async function clay(lumps: Lump[], cell: number, rest: () => Promise<void>) {
  const pieces = lumps.flatMap(one => { const made = piece(one); return one.twin ? [made, { ...made, far: ((x, y, z) => made.far(-x, y, z)) as Far }] : [made]; });
  const far: Far = (x, y, z) => {
    let d = 1e3;
    for (const { far: one, k, dent } of pieces) {
      const e = dent ? -one(x, y, z) : one(x, y, z), h = Math.max(0, k - Math.abs(d - e)) / k;
      d = dent ? Math.max(d, e) + h * h * k / 4 : Math.min(d, e) - h * h * k / 4;
    }
    return d;
  };
  const span = ([0, 1, 2] as const).map(axis => { const all = lumps.filter(one => !one.dent).flatMap(one => { const [low, high] = reach(one, axis); return one.twin && axis === 0 ? [[low, high], [-high, -low]] : [[low, high]]; }); return [Math.min(...all.map(one => one[0])) - cell * 2, Math.max(...all.map(one => one[1])) + cell * 2]; });
  const [nx, ny, nz] = span.map(([low, high]) => Math.ceil((high - low) / cell / 4) * 4 + 1), [[x0], [y0], [z0]] = span, map = new Float32Array(nx * ny * nz), id = (x: number, y: number, z: number) => x + nx * (y + ny * z), soft = Math.max(...pieces.map(one => one.k)) / 4 + cell * 3.6;
  // 面から遠い所は、4 升ずつまとめて飛ばす
  for (let z = 0; z < nz; z += 4) {
    if (z % 16 === 0) await rest();
    for (let y = 0; y < ny; y += 4) for (let x = 0; x < nx; x += 4) {
      const mid = far(x0 + (x + 1.5) * cell, y0 + (y + 1.5) * cell, z0 + (z + 1.5) * cell), skip = Math.abs(mid) > soft;
      for (let c = z; c < Math.min(nz, z + 4); c++) for (let b = y; b < Math.min(ny, y + 4); b++) for (let a = x; a < Math.min(nx, x + 4); a++) map[id(a, b, c)] = skip ? mid : far(x0 + a * cell, y0 + b * cell, z0 + c * cell);
    }
  }
  await rest();
  const spots: number[] = [], normals: number[] = [], paint: number[] = [], index: number[] = [], at = new Int32Array(nx * ny * nz).fill(-1), e = cell * 0.4;
  const steps = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], sides = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], d = new Float64Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    // 面をまたがない升がほとんどなので、配列を作らずに調べる
    const here = id(x, y, z); let inside = 0; for (let i = 0; i < 8; i++) if ((d[i] = map[here + steps[i]]) < 0) inside++;
    if (!inside || inside === 8) continue;
    let [px, py, pz, many] = [0, 0, 0, 0];
    for (const [i, j] of sides) if (d[i] < 0 !== d[j] < 0) { const t = d[i] / (d[i] - d[j]); px += (i & 1) + t * ((j & 1) - (i & 1)); py += (i >> 1 & 1) + t * ((j >> 1 & 1) - (i >> 1 & 1)); pz += (i >> 2) + t * ((j >> 2) - (i >> 2)); many++; }
    px = x0 + (x + px / many) * cell; py = y0 + (y + py / many) * cell; pz = z0 + (z + pz / many) * cell;
    let [gx, gy, gz] = [0, 0, 0];
    for (let turn = 0; turn < 2; turn++) {
      gx = far(px + e, py, pz) - far(px - e, py, pz); gy = far(px, py + e, pz) - far(px, py - e, pz); gz = far(px, py, pz + e) - far(px, py, pz - e);
      const long = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= long; gy /= long; gz /= long;
      if (!turn) { const off = Math.max(-cell, Math.min(cell, far(px, py, pz))); px -= gx * off; py -= gy * off; pz -= gz * off; }
    }
    // 色は、形よりも、ずっと狭い幅で替わる
    let [near, r, g, b] = [1e3, 0, 0, 0];
    for (const { far: one, dent, color } of pieces) { if (dent) continue; const f = one(px, py, pz), t = Math.min(1, Math.max(0, 0.5 + (near - f) / (cell * 1.6))); r += (color[0] - r) * t; g += (color[1] - g) * t; b += (color[2] - b) * t; near = Math.min(near, f); }
    at[here] = spots.length / 3; spots.push(px, py, pz); normals.push(gx, gy, gz); paint.push(r, g, b);
  }
  await rest();
  // 面をまたぐ升目の辺ごとに、四角を 1 枚張る
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (Math.min(a, b, c, d) < 0) return; if (flip) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const here = id(x, y, z), inside = map[here] < 0;
    if (inside !== map[here + 1] < 0) quad(at[here], at[here - nx], at[here - nx - nx * ny], at[here - nx * ny], inside);
    if (inside !== map[here + nx] < 0) quad(at[here], at[here - nx * ny], at[here - 1 - nx * ny], at[here - 1], inside);
    if (inside !== map[here + nx * ny] < 0) quad(at[here], at[here - 1], at[here - 1 - nx], at[here - nx], inside);
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); shape.setIndex(index);
  return shape;
}
