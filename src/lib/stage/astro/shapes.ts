import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, SphereGeometry, Vector3 } from 'three';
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

/** 曲がった管。太さは場所ごとに変えられる（耳・ケーブル・幹）。flat を 1 より小さくすると、side の向きに平たくなる */
export function tube(points: readonly (readonly [number, number, number])[], wide: (t: number) => number, { flat = 1, side, seg = 44, round = 18, open = false }: { flat?: number; side?: Vector3; seg?: number; round?: number; open?: boolean } = {}) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)), false, 'centripetal'), long = curve.getLength();
  const frames = side ? null : curve.computeFrenetFrames(seg, false);
  const at: number[] = [], index: number[] = [], [spot, way, across, out] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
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
      if (i < seg) { const [a0, b0, a1, b1] = [i * round + k, i * round + (k + 1) % round, (i + 1) * round + k, (i + 1) * round + (k + 1) % round]; index.push(a0, b0, a1, b0, b1, a1); }
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

/** 塊に色を塗る。色の境は、塊ごとか、by の関数で決める */
export function paint(shape: BufferGeometry, color: string | ((x: number, y: number, z: number) => string)) {
  const p = shape.attributes.position, tint = new Float32Array(p.count * 3), pick = new Color();
  for (let i = 0; i < p.count; i++) pick.set(typeof color === 'string' ? color : color(p.getX(i), p.getY(i), p.getZ(i))).toArray(tint, i * 3);
  shape.setAttribute('color', new BufferAttribute(tint, 3));
  return shape;
}

export const join = (...shapes: BufferGeometry[]) => mergeGeometries(shapes)!;
/** 番号ごとに決まった、ばらばらの数（0〜1） */
export const spin = (n: number) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); };
