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
    done() {
      const shape = new BufferGeometry();
      for (const [name, list] of [['position', at], ['normal', out], ['color', tint]] as const) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), 3));
      shape.setIndex(index);
      return finish(shape, LEAF);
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
