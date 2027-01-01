import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three';
import { blob, finish, join, LEAF, paint, spin } from './shapes';

/** 葉の 1 枚の、輪郭の点の数 */
const RIM = 7;
const [UP, AHEAD] = [new Vector3(0, 1, 0), new Vector3(0, 0, 1)];

/** 点と向きと色をためて、1 つの塊にする */
function pile() {
  const at: number[] = [], out: number[] = [], tint: number[] = [], index: number[] = [];
  return {
    put(p: Vector3, n: Vector3, c: Color) { at.push(p.x, p.y, p.z); out.push(n.x, n.y, n.z); tint.push(c.r, c.g, c.b); return at.length / 3 - 1; },
    face(a: number, b: number, c: number) { index.push(a, b, c); },
    done(make = LEAF) {
      const shape = new BufferGeometry();
      for (const [name, list] of [['position', at], ['normal', out], ['color', tint]] as const) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
      shape.setIndex(index);
      return finish(shape, make);
    },
  };
}

/** 樹冠の玉：厚みのある、まるい葉を、瓦のように、下へ向けて重ねて葺く。輪郭にも、葉の先が出る。r は玉の半径、size は葉の長さ */
export function crown(r: number, [x, y, z]: readonly [number, number, number], size: number, deep: string, fresh: string) {
  const all = pile(), many = Math.round(9.4 * (r / size) ** 2 * 3.2), [low, high, white, pick] = [new Color(deep), new Color(fresh), new Color('#ffffff'), new Color()];
  const [n, down, side, p, face] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < many; i++) {
    const h = 1 - 2 * (i + 0.5) / many, a = i * 2.399963, flat = Math.sqrt(1 - h * h), long = size * (0.86 + spin(i) * 0.3), wide = long * 0.88;
    n.set(Math.cos(a) * flat, h, Math.sin(a) * flat);
    // 葉の先は、真下へ。少しずつ向きをずらして、そろいすぎないようにする
    down.copy(UP).negate().addScaledVector(n, h);
    if (down.lengthSq() < 1e-3) down.copy(AHEAD);
    down.normalize().applyAxisAngle(n, (spin(i + 7) - 0.5) * 0.9);
    side.crossVectors(n, down);
    const tone = spin(i + 31), put = (s: number, t: number, lift: number, k: number, lean: number) => {
      p.copy(n).multiplyScalar(r + lift).addScaledVector(down, s).addScaledVector(side, t).add(face.set(x, y, z));
      face.copy(n).addScaledVector(down, lean * 0.7 + (s / long - 0.4) * 0.5).addScaledVector(side, t / wide * 1.1).normalize();
      return all.put(p, face, pick.copy(low).lerp(high, k * (0.72 + tone * 0.42)).lerp(white, Math.max(0, k - 0.9) * 0.5));
    };
    // 根もとは、上の葉の陰に入って暗く、先ほど明るい
    const heart = put(long * 0.5, 0, size * 0.27, 0.86, 0), rim = Array.from({ length: RIM }, (_, k) => { const b = k / RIM * Math.PI * 2, s = 0.5 + 0.5 * Math.cos(b); return put(long * s, Math.sin(b) * wide * 0.5, size * (0.02 + 0.2 * s), 0.18 + 0.82 * s, 0.2); });
    rim.forEach((one, k) => all.face(heart, one, rim[(k + 1) % RIM]));
  }
  // 葉のすき間からのぞく、暗い中身
  return join(all.done(), paint(blob(r * 0.97, r * 0.97, r * 0.97, 2, 16).translate(x, y, z), deep));
}

/** 草の株：先へ行くほど細く明るい、厚みのある葉。真ん中で折れて、表にも裏にも光が流れる。[横・丈・倒れ・向き] を、葉の数だけ */
export function tuft(blades: readonly (readonly [x: number, high: number, lean: number, yaw: number])[], root: string, tip: string, wide = 0.085) {
  const all = pile(), [low, high, pick] = [new Color(root), new Color(tip), new Color()], [p, n, across, way] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], rows = 5;
  for (const [x, tall, lean, yaw] of blades) for (const side of [1, -1]) {
    across.set(Math.cos(yaw), 0, -Math.sin(yaw));
    way.set(Math.sin(yaw), 0, Math.cos(yaw));
    const ids: number[][] = [];
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, w = wide * (1 - t ** 1.7) * (0.7 + 0.6 * Math.min(1, t * 3)), bend = lean * t * t;
      ids.push([-1, 0, 1].map(k => {
        p.set(x, -0.05 + tall * (t - 0.16 * Math.abs(lean) * t * t), 0).addScaledVector(way, bend * tall).addScaledVector(across, k * w * 0.5).addScaledVector(way, (Math.abs(k) - 0.5) * w * 0.34);
        // 向きは、地面の上向きへ寄せておく（1 枚ずつの裏表で、明るさがちらつかない）
        n.copy(way).multiplyScalar(side * 0.8).addScaledVector(across, k * 0.5).addScaledVector(UP, 0.75 + lean * side * 0.4).normalize();
        return all.put(p, n, pick.copy(low).lerp(high, t ** 0.8 * (k ? 1 : 0.82)));
      }));
    }
    for (let j = 0; j < rows; j++) for (const k of [0, 1]) { const [a, b, c, d] = [ids[j][k], ids[j][k + 1], ids[j + 1][k], ids[j + 1][k + 1]]; if (side > 0) { all.face(a, b, c); all.face(b, d, c); } else { all.face(a, c, b); all.face(b, c, d); } }
  }
  return all.done([0, 0.5, 0.12]);
}
