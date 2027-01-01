import {
  AdditiveBlending, BufferAttribute, CanvasTexture, Color, CylinderGeometry, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial,
  Object3D, Quaternion, SRGBColorSpace, Vector3, type BufferGeometry, type Material,
} from 'three';
import { ahead, band, blob, CANDY, CHROME, front, join, outline, paint, RUBBER, tube } from './shapes';
import { CABLE, GLASS, GLOW, JOINT, LED, plastic, SEAL, SHELL, SILVER, toy } from './studio';

/** 兎のロボット 1 体の、いまの姿。背は、耳を除いて 1 */
export interface Pose {
  /** 立っている場所と向き（星球の上の座標）。隠れているときは show を 0 に */
  spot: Vector3; turn: Quaternion; size: number; show: number;
  /** 地面からの高さ・縦のつぶれ（0 がふつう）・前と横への傾き */
  hop: number; squash: number; nod: number; tilt: number;
  /** 耳のひらき（0 がふつう、1 で水平、2 で真下）と、前後のしなり */
  ears: number; sway: number;
  /** 腕と脚の振り（ラジアン）。raise は、両腕を上げる量 */
  stride: number; raise: number;
  /** 目の絵と、耳の先から出る光の長さ */
  eyes: Eyes; jet: number;
  bow: string;
}
export const EYES = ['calm', 'shut', 'glad', 'wide', 'hurt', 'sleep', 'heart', 'cross'] as const;
export type Eyes = typeof EYES[number];

export const standing = (): Pose => ({ spot: new Vector3(), turn: new Quaternion(), size: 1, show: 1, hop: 0, squash: 0, nod: 0, tilt: 0, ears: 0, sway: 0, stride: 0, raise: 0, eyes: 'calm', jet: 0, bow: CABLE });

/** 目の形を、灯りの点で並べる。1 つの目は 11 × 11 の点 */
const SHAPES: Record<Eyes, (x: number, y: number, side: number) => boolean> = {
  calm: (x, y) => Math.abs(x / 0.62) ** 2.6 + Math.abs(y / 0.86) ** 2.6 < 1,
  shut: (x, y) => Math.abs(y) < 0.12 && Math.abs(x) < 0.86,
  glad: (x, y) => { const r = Math.hypot(x, y + 0.42); return r < 1.06 && r > 0.62 && y > -0.3; },
  wide: (x, y) => { const r = Math.hypot(x, y); return r < 1 && r > 0.56; },
  hurt: (x, y, side) => Math.abs(Math.abs(y) - (side * x + 0.62) * 0.74) < 0.24 && Math.abs(y) < 0.94,
  sleep: (x, y) => { const r = Math.hypot(x, y - 0.42); return r < 1 && r > 0.66 && y < 0.26; },
  heart: (x, y) => { const [u, v] = [x * 1.08, y * 1.08 + 0.12]; return (u * u + v * v - 0.62) ** 3 - u * u * v ** 3 * 1.6 < 0; },
  cross: (x, y) => Math.min(Math.abs(x - y), Math.abs(x + y)) < 0.3 && Math.max(Math.abs(x), Math.abs(y)) < 0.94,
};
const CELL = [256, 128];

/** 目の絵を 1 枚にまとめる。点の 1 つずつが光って見えるように、芯を白くし、まわりをにじませる */
export function eyeSheet() {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [CELL[0] * 4, CELL[1] * 2];
  const ctx = canvas.getContext('2d')!;
  EYES.forEach((name, i) => {
    const [left, top] = [i % 4 * CELL[0], Math.floor(i / 4) * CELL[1]];
    for (const side of [-1, 1]) for (let b = 0; b < 11; b++) for (let a = 0; a < 11; a++) {
      const [x, y] = [(a - 5) / 5, (5 - b) / 5], lit = SHAPES[name](x, y, -side);
      if (!lit && Math.hypot(x, y) > 1.04) continue;
      const [cx, cy] = [left + 128 + side * 58 + x * 42, top + 64 - y * 48];
      if (lit) { const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 11); glow.addColorStop(0, 'rgba(25,150,255,.55)'); glow.addColorStop(1, 'rgba(25,120,255,0)'); ctx.fillStyle = glow; ctx.fillRect(cx - 11, cy - 11, 22, 22); }
      ctx.fillStyle = lit ? LED : 'rgba(30,70,220,.20)';
      ctx.beginPath(); ctx.arc(cx, cy, lit ? 4.1 : 2.2, 0, 7); ctx.fill();
      if (lit) { ctx.fillStyle = GLOW; ctx.beginPath(); ctx.arc(cx, cy, 2.1, 0, 7); ctx.fill(); }
    }
  });
  const sheet = new CanvasTexture(canvas);
  sheet.colorSpace = SRGBColorSpace;
  sheet.anisotropy = 4;
  return sheet;
}

/** 目を貼る面：面罩の丸みに沿って、少しだけ手前に浮かせる */
function eyePatch(rx: number, ry: number, rz: number, e: number, at: Vector3, w: number, h: number) {
  const shape = blob(1, 1, 1, 2, 4).clone(), [m, n] = [18, 10], spots: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
    const [x, y] = [(i / m * 2 - 1) * w, (j / n * 2 - 1) * h], z = rz * Math.max(0, 1 - Math.abs(x / rx) ** e - Math.abs(y / ry) ** e) ** (1 / e) + 0.004;
    spots.push(at.x + x, at.y + y, at.z + z);
    uvs.push(i / m, j / n);
    if (i < m && j < n) { const a = j * (m + 1) + i; index.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); }
  }
  for (const name of Object.keys(shape.attributes)) shape.deleteAttribute(name);
  shape.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3));
  shape.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}

const SIDE = new Vector3(0, 0, 1);
/** 耳：頭の上から弓なりに上がり、折れて垂れる。先には、銀の輪・青い輪・光の出る口。根もとは、黒いゴムの継ぎ手 */
export const earShape = (side: number, seg = 28, round = 12) => {
  const way = ([[0, 0, 0], [0.07, 0.2, -0.02], [0.2, 0.38, -0.03], [0.37, 0.36, -0.01], [0.45, 0.17, 0.02], [0.465, 0.0, 0.03]] as const).map(([x, y, z]) => [x * side, y, z] as const);
  const long = tube(way, t => 0.052 + 0.062 * Math.sin(Math.min(1, t * 1.08) * Math.PI) ** 0.8, { flat: 0.62, side: SIDE, seg, round });
  const tip = blob(0.066, 0.052, 0.05, 2.6, round + 2).translate(0.466 * side, 0.0, 0.03), ring = band(0.078, 0.024, 0.062, 3, round + 6).translate(0.465 * side, 0.04, 0.03), cuff = band(0.082, 0.011, 0.066, 3.2, round + 6).translate(0.465 * side, 0.072, 0.03), root = band(0.066, 0.03, 0.054, 2.6, round + 2).translate(0.002 * side, 0.012, 0);
  return join(paint(long, SHELL), paint(ring, JOINT, CANDY), paint(cuff, SILVER, CHROME), paint(root, SEAL, RUBBER), paint(tip, LED));
};
/** 光の出る所（耳の根もとから見た場所） */
const TIP = new Vector3(0.466, -0.04, 0.03);

/** 体の丸みに沿わせた、青い胸当て。上が広く、下がすぼまる */
function shield() {
  const shape = blob(1, 1, 1, 2, 4).clone(), [m, n] = [10, 8], spots: number[] = [], index: number[] = [], [rx, ry, rz, e] = [0.205, 0.2, 0.17, 2.2];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
    const t = j / n, y = 0.145 + t * 0.235, half = (0.05 + 0.095 * t ** 1.5) * Math.sqrt(1 - (1 - Math.min(1, t * 3.2)) ** 2) + 0.002, x = (i / m * 2 - 1) * half;
    const z = rz * Math.max(0, 1 - Math.abs(x / rx) ** e - Math.abs((y - 0.255) / ry) ** e) ** (1 / e), edge = Math.min(1, (1 - Math.abs(i / m * 2 - 1)) * 4, t * 8 + 0.1);
    spots.push(x, y, z + 0.0075 * edge - 0.002);
    if (i < m && j < n) { const a = j * (m + 1) + i; index.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); }
  }
  for (const name of Object.keys(shape.attributes)) shape.deleteAttribute(name);
  shape.setAttribute('position', new BufferAttribute(new Float32Array(spots), 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  return shape;
}
/** 面罩と、頭の殻が交わる線。継ぎ目のゴムの輪を、この線に沿わせる（面どうしの交わりは、ぎざぎざになるので、輪で隠す） */
function rim() {
  const head = front(0.4, 0.33, 0.34, 2.7, 0.68), frame = front(0.37, 0.28, 0.305, 3, 0.675, 0.064);
  return Array.from({ length: 45 }, (_, i): [number, number, number] => {
    const a = i / 44 * Math.PI * 2 - Math.PI / 2;
    // 面罩の幅の外まで探すと、頭の外側で、もう一度交わってしまう
    let [low, high] = [0.1, outline(a, 0.37, 0.28, 3)];
    for (let k = 0; k < 22; k++) { const r = (low + high) / 2, [x, y] = [Math.cos(a) * r, 0.675 + Math.sin(a) * r]; if (frame(x, y) > head(x, y)) low = r; else high = r; }
    const [x, y] = [Math.cos(a) * low, 0.675 + Math.sin(a) * low];
    return [x, y, head(x, y)];
  });
}
/** 頭と胴の、白い殻 */
const body = () => join(paint(blob(0.4, 0.33, 0.34, 2.7, 30).translate(0, 0.68, 0), SHELL), paint(blob(0.205, 0.2, 0.17, 2.2, 20).translate(0, 0.255, 0), SHELL));
/** 殻に付く、細かい部品。白い殻は、前と後ろの 2 枚が、細い継ぎ目で合わさっている。面罩は黒いゴムの輪にはまり、腰と肩は、ゴムの継ぎ手 */
function trim() {
  const seam = Array.from({ length: 33 }, (_, i): [number, number, number] => { const a = i / 32 * Math.PI * 2, r = outline(a, 0.3935, 0.3235, 2.7); return [Math.cos(a) * r, 0.68 + Math.sin(a) * r, -0.085]; });
  return join(
    paint(tube(seam, () => 0.0055, { seg: 56, round: 4, open: true }), '#7f8aac', RUBBER), paint(ahead(blob(0.37, 0.28, 0.305, 3, 28).translate(0, 0.675, 0.064), 0.1), GLASS), paint(tube(rim(), () => 0.0125, { seg: 64, round: 6, open: true }), SEAL, RUBBER),
    paint(shield(), JOINT, CANDY), paint(band(0.2, 0.012, 0.167, 2.2, 22).translate(0, 0.145, 0), SEAL, RUBBER),
    ...[-1, 1].flatMap(side => [paint(band(0.088, 0.02, 0.074, 2.8).translate(0.145 * side, 0.997, 0), SILVER, CHROME), paint(blob(0.07, 0.034, 0.058, 2.4, 14).translate(0.145 * side, 1.008, 0), JOINT, CANDY), paint(blob(0.05, 0.05, 0.05, 2, 10).translate(0.185 * side, 0.335, 0), SEAL, RUBBER)]));
}
function bow() {
  const wing = (side: number) => blob(0.1, 0.066, 0.038, 2.1, 18).rotateZ(side * 0.32).translate(0.095 * side, 0.385, 0.165);
  return join(wing(-1), wing(1), blob(0.036, 0.036, 0.04, 2, 12).translate(0, 0.385, 0.18));
}
const arm = () => join(paint(tube([[0, 0, 0], [0, -0.09, 0.01], [0, -0.17, 0.033]], t => 0.04 + 0.008 * Math.sin(t * Math.PI), { seg: 8, round: 12 }), SHELL), paint(band(0.052, 0.013, 0.052, 2.4, 14).rotateX(-0.22).translate(0, -0.146, 0.026), SILVER, CHROME), paint(blob(0.06, 0.062, 0.06, 2.2, 14).translate(0, -0.2, 0.04), JOINT, CANDY));
const leg = () => join(paint(tube([[0, 0.02, 0], [0, -0.05, 0], [0, -0.1, 0.008]], () => 0.055, { seg: 7, round: 12 }), SHELL), paint(band(0.063, 0.013, 0.063, 2.4, 14).translate(0, -0.078, 0.004), SILVER, CHROME), paint(blob(0.078, 0.046, 0.112, 2.5, 16).translate(0, -0.121, 0.03), JOINT, CANDY), paint(blob(0.072, 0.012, 0.106, 2.6, 10).translate(0, -0.165, 0.03), LED));

/** 光の筋：根もとほど明るく、下へ行くほど広がって消える */
function jetShape() {
  const shape = new CylinderGeometry(0.03, 0.062, 1, 12, 5, true).translate(0, -0.5, 0), p = shape.attributes.position, tint = new Float32Array(p.count * 3), pick = new Color(GLOW);
  for (let i = 0; i < p.count; i++) { const k = (1 + p.getY(i)) ** 1.4; pick.toArray(tint, i * 3); tint[i * 3] *= k * 0.7; tint[i * 3 + 1] *= k * 0.95; tint[i * 3 + 2] *= k; }
  shape.setAttribute('color', new BufferAttribute(tint, 3));
  return shape as BufferGeometry;
}

/** 兎のロボットたち。部品ごとに、まとめて一度に描く */
export function crowd(many: number) {
  const all = new Group(), sheet = eyeSheet(), tinted = toy();
  const cells = new InstancedBufferAttribute(new Float32Array(many * 2), 2), eyes = eyePatch(0.345, 0.255, 0.318, 3, new Vector3(0, 0.675, 0.064), 0.265, 0.15);
  eyes.setAttribute('cell', cells);
  const led = new MeshBasicMaterial({ map: sheet, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  led.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (vMapUv + cell) / vec2(4.0, 2.0);');
  };
  const made = (shape: BufferGeometry, skin: Material, count = many, shadow = true) => { const one = new InstancedMesh(shape, skin, count); one.instanceMatrix.setUsage(DynamicDrawUsage); one.castShadow = shadow; one.receiveShadow = shadow; one.frustumCulled = false; all.add(one); return one; };
  const parts = {
    // 細かい部品は、殻の影にうもれるので、影を落とさない
    body: made(body(), tinted), trim: made(trim(), tinted, many, false), glass: made(ahead(blob(0.345, 0.255, 0.318, 3, 28).translate(0, 0.675, 0.064), 0.1), plastic(GLASS, { roughness: 0.16, clearcoatRoughness: 0.03 }), many, false), eyes: made(eyes, led, many, false),
    bow: made(bow(), plastic('#ffffff')), right: made(earShape(1), tinted), left: made(earShape(-1), tinted), arms: made(arm(), tinted, many * 2), legs: made(leg(), tinted, many * 2),
    jets: made(jetShape(), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), many * 2, false),
  };
  const [root, part, m, tint, tip, inverse] = [new Object3D(), new Object3D(), new Matrix4(), new Color(), new Vector3(), new Matrix4()];
  const NONE = new Matrix4().makeScale(0, 0, 0), singles = [parts.body, parts.trim, parts.glass, parts.eyes, parts.bow];
  const seat = (mesh: InstancedMesh, i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number) => { part.position.set(x, y, z); part.rotation.set(rx, ry, rz); part.scale.setScalar(1); part.updateMatrix(); mesh.setMatrixAt(i, m.multiplyMatrices(root.matrix, part.matrix)); };
  return {
    all, sheet,
    set(poses: readonly Pose[]) {
      // 見えている子だけを、前から詰めて描く（いない章の子の分まで、GPU に頂点を数えさせない）
      let i = -1;
      for (const one of poses) {
        if (one.show < 0.02) continue;
        i++;
        const s = one.size * Math.min(1, one.show);
        root.position.copy(one.spot).addScaledVector(tip.set(0, 1, 0).applyQuaternion(one.turn), (one.hop + 0.17) * one.size * Math.min(1, one.show) - 0.02);
        root.quaternion.copy(one.turn);
        root.rotateX(one.nod); root.rotateZ(one.tilt);
        root.scale.set(s * (1 - one.squash * 0.5), s * (1 + one.squash), s * (1 - one.squash * 0.5));
        root.updateMatrix();
        for (const mesh of singles) mesh.setMatrixAt(i, root.matrix);
        parts.bow.setColorAt(i, tint.set(one.bow));
        const eye = EYES.indexOf(one.eyes);
        cells.setXY(i, eye % 4, 1 - Math.floor(eye / 4));
        for (const [mesh, side, k] of [[parts.right, 1, i * 2], [parts.left, -1, i * 2 + 1]] as const) {
          seat(mesh, i, 0.145 * side, 0.98, 0, one.sway, 0, -side * one.ears * 0.62);
          // 光は、耳の向きにかかわらず、足もとへまっすぐ落ちる
          if (one.jet > 0.02) { tip.set(TIP.x * side, TIP.y, TIP.z).applyMatrix4(part.matrix); part.position.copy(tip); part.rotation.set(0, 0, 0); part.scale.set(1, one.jet, 1); part.updateMatrix(); parts.jets.setMatrixAt(k, inverse.multiplyMatrices(root.matrix, part.matrix)); }
          else parts.jets.setMatrixAt(k, NONE);
          seat(parts.arms, k, 0.2 * side, 0.335, 0, -one.stride * side - one.raise * 0.2, 0, side * (0.62 + one.raise * 2.1));
          seat(parts.legs, k, 0.095 * side, 0.1, 0, one.stride * side, 0, 0);
        }
      }
      for (const mesh of Object.values(parts)) { mesh.count = (i + 1) * (mesh === parts.arms || mesh === parts.legs || mesh === parts.jets ? 2 : 1); mesh.instanceMatrix.needsUpdate = true; }
      if (parts.bow.instanceColor) parts.bow.instanceColor.needsUpdate = true;
      cells.needsUpdate = true;
    },
  };
}
