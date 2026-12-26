import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Mesh, type Material, Vector3 } from 'three';

const [RINGS, CAP, SIDES] = [18, 3, 10], ROWS = RINGS + 1 + CAP, c = new Color();
const [P, T, N, B] = Array.from({ length: 4 }, () => new Vector3()), lane = Array.from({ length: RINGS + 1 }, () => new Vector3());

/** いくつかの点をなめらかに通る線の上の、u（0〜1）の場所 */
function along(points: Vector3[], u: number, to: Vector3) {
  const last = points.length - 1, k = Math.min(last - 1, Math.floor(u * last)), t = u * last - k, a = points[Math.max(0, k - 1)], b = points[k], d = points[k + 1], e = points[Math.min(last, k + 2)], t2 = t * t, t3 = t2 * t;
  const [w0, w1, w2, w3] = [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2];
  return to.set(a.x * w0 + b.x * w1 + d.x * w2 + e.x * w3, a.y * w0 + b.y * w1 + d.y * w2 + e.y * w3, a.z * w0 + b.z * w1 + d.z * w2 + e.z * w3);
}

/** 曲がる手足。毎コマ、骨になる点から、まるい管を作り直す。何本あっても、1 回で描ける */
export function noodles(many: number, material: Material) {
  const per = ROWS * SIDES, spot = new BufferAttribute(new Float32Array(many * per * 3), 3), face = new BufferAttribute(new Float32Array(many * per * 3), 3), paint = new BufferAttribute(new Float32Array(many * per * 3), 3), index: number[] = [];
  spot.setUsage(DynamicDrawUsage); face.setUsage(DynamicDrawUsage);
  for (let n = 0; n < many; n++) for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < SIDES; i++) { const a = n * per + j * SIDES, k = (i + 1) % SIDES; index.push(a + i, a + k, a + SIDES + i, a + k, a + SIDES + k, a + SIDES + i); }
  const shape = new BufferGeometry(); shape.setAttribute('position', spot); shape.setAttribute('normal', face); shape.setAttribute('color', paint); shape.setIndex(index);
  const mesh = new Mesh(shape, material); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const ring = (at: number, r: number, lean: number) => { for (let i = 0; i < SIDES; i++) { const a = i / SIDES * Math.PI * 2, [cs, sn, k] = [Math.cos(a), Math.sin(a), at + i], flat = Math.sqrt(1 - lean * lean), nx = (N.x * cs + B.x * sn) * flat + T.x * lean, ny = (N.y * cs + B.y * sn) * flat + T.y * lean, nz = (N.z * cs + B.z * sn) * flat + T.z * lean; spot.setXYZ(k, P.x + (N.x * cs + B.x * sn) * r, P.y + (N.y * cs + B.y * sn) * r, P.z + (N.z * cs + B.z * sn) * r); face.setXYZ(k, nx, ny, nz); } };
  return {
    mesh,
    tint(n: number, color: string) { c.set(color); for (let i = n * per; i < (n + 1) * per; i++) paint.setXYZ(i, c.r, c.g, c.b); paint.needsUpdate = true; },
    set(n: number, points: Vector3[], thick: number[]) {
      for (let j = 0; j <= RINGS; j++) along(points, j / RINGS, lane[j]);
      N.set(0.31, 0.12, 0.94);
      let r = 0;
      for (let j = 0; j <= RINGS; j++) {
        T.copy(lane[Math.min(RINGS, j + 1)]).sub(lane[Math.max(0, j - 1)]); if (T.lengthSq() < 1e-9) T.set(0, 1, 0); T.normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-4) N.set(T.y, -T.x, 0.01).addScaledVector(T, -N.dot(T)); N.normalize(); B.crossVectors(T, N);
        const u = j / RINGS * (thick.length - 1), k = Math.min(thick.length - 2, Math.floor(u)), f = u - k, e = f * f * (3 - 2 * f); r = thick[k] + (thick[k + 1] - thick[k]) * e; P.copy(lane[j]); ring((n * ROWS + j) * SIDES, r, 0);
      }
      for (let q = 1; q <= CAP; q++) { const a = q / CAP * Math.PI / 2; P.copy(lane[RINGS]).addScaledVector(T, Math.sin(a) * r * 0.95); ring((n * ROWS + RINGS + q) * SIDES, Math.cos(a) * r, Math.min(0.999, Math.sin(a))); }
    },
    done() { spot.needsUpdate = face.needsUpdate = true; },
  };
}
/** 動かない管（木の幹・綱）。ほかの部品とまとめられる形で返す */
export function pipe(points: Vector3[], thick: number[], color: string, material: Material) {
  const one = noodles(1, material); one.tint(0, color); one.set(0, points, thick);
  const shape = one.mesh.geometry.toNonIndexed(); shape.setAttribute('uv', new BufferAttribute(new Float32Array(shape.getAttribute('position').count * 2), 2)); one.mesh.geometry.dispose();
  return shape;
}
