import { BufferAttribute, BufferGeometry, Color, Mesh } from 'three';
import { finish, type Make } from './shapes';
import { rise, STAGE } from './planet';
import { toy } from './studio';

/**
 * 舞台の上の面。真ん中から縁まで、輪を広げながら張り、縁では、まるく落ちこむ。
 * 地面は、1 つの星球に 1 種類だけ。more は、盛り上がりに足す高さ（砂の山など）、ink は、その場所の色
 */
export function cap(ink: (x: number, z: number, high: number) => string | Color, make: Make, more: (x: number, z: number) => number = () => 0, rings = 30, around = 128) {
  const at: number[] = [], tint: number[] = [], index: number[] = [], pick = new Color();
  const put = (x: number, y: number, z: number, high: number) => { at.push(x, y, z); pick.set(ink(x, z, high)); tint.push(pick.r, pick.g, pick.b); };
  put(0, rise(0, 0) + more(0, 0), 0, more(0, 0));
  for (let j = 1; j <= rings + 3; j++) for (let i = 0; i < around; i++) {
    // 輪の 3 本は、縁のまるみに使う
    const k = Math.min(1, j / rings), edge = Math.max(0, j - rings) / 3, r = STAGE * k + Math.sin(edge * 1.57) * 0.07, a = i / around * Math.PI * 2, [x, z] = [Math.cos(a) * r, Math.sin(a) * r], high = more(x, z) * (1 - edge);
    put(x, rise(x / r * STAGE * k, z / r * STAGE * k) + high - (1 - Math.cos(edge * 1.57)) * 0.13, z, high);
  }
  for (let i = 0; i < around; i++) index.push(0, 1 + (i + 1) % around, 1 + i);
  for (let j = 0; j < rings + 2; j++) for (let i = 0; i < around; i++) { const [a, b, c, d] = [1 + j * around + i, 1 + j * around + (i + 1) % around, 1 + (j + 1) * around + i, 1 + (j + 1) * around + (i + 1) % around]; index.push(a, b, c, b, d, c); }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); shape.setIndex(index);
  shape.computeVertexNormals();
  return finish(shape, make);
}
export const laid = (shape: BufferGeometry) => { const one = new Mesh(shape, toy()); one.receiveShadow = true; return one; };

/** 草の生える土。葉（lawn.ts）のすき間から、少しだけ見える */
export const soil = () => laid(cap(() => '#17591a', [0, 0.95, 0]));
/** さらさらの砂。ゆるい山と、風の付けた、細くてやわらかい波。foot は、主役の足もとまでの遠さで、近いほど、少し暗い。pile は、そこに積もる砂の高さ */
export const sand = (plain: string, pale: string, foot: (x: number, z: number) => number, pile = 0) => {
  const more = (x: number, z: number) => pile * Math.exp(-((Math.max(0, foot(x, z)) * 1.1) ** 2)) + 0.14 * Math.sin(x * 0.5 + 0.9 * Math.sin(z * 0.36)) * Math.sin(z * 0.46 + 1.1) + 0.05 * Math.sin((z + 0.55 * Math.sin(x * 0.6 + 0.8)) * 4.6) * (0.55 + 0.45 * Math.sin(x * 0.33 + z * 0.21));
  const [low, high] = [new Color(plain), new Color(pale)];
  return laid(cap((x, z, up) => BLEND.copy(low).lerp(high, Math.min(1, Math.max(0, up * 3.2 + 0.5))).multiplyScalar(1 - (pile ? 0.3 : 0.5) * Math.exp(-Math.max(0, foot(x, z)) * 1.5)), [0, 0.9, 0], more, 84, 168));
};
const BLEND = new Color();
