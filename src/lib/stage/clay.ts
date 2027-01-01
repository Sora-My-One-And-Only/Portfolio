import { BufferAttribute, BufferGeometry, Color, ColorManagement, Euler, Matrix4, type Vector3Tuple } from 'three';
import { backgroundJob } from '../background-job';
import { sculpt, type Prepared, type Sculpture } from './sculpt';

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

const prepare = backgroundJob<{ lumps: Prepared[]; cell: number }, Sculpture>(
  () => new Worker(new URL('./sculpt.worker.ts', import.meta.url), { type: 'module' }),
);
const making = new Map<string, Promise<Sculpture>>();
const saved = new Map<string, Sculpture>();
const limit = 8 * 1024 * 1024;
let used = 0;
const bytes = (mesh: Sculpture) => Object.values(mesh).reduce((n, array) => n + array.byteLength, 0);

async function make(lumps: Lump[], cell: number, rest: () => Promise<void>) {
  // 色空間と回転は画面側の three.js で決める。Worker は数値だけを受け取る。
  const parts = lumps.map((one): Prepared => {
    const c = new Color(one.color);
    const rotation = one.turn ? new Matrix4().makeRotationFromEuler(new Euler(...one.turn)).elements : undefined;
    return { ...one, rotation, tint: [c.r, c.g, c.b] };
  });
  return await prepare({ lumps: parts, cell }) ?? sculpt(parts, cell, rest);
}

/** 同じ人形が出る場面では、曲面の探索をやり直さない。色替え・変形は各々の複製にだけ施す。 */
export async function clay(lumps: Lump[], cell: number, rest: () => Promise<void>) {
  const key = JSON.stringify([cell, lumps, ColorManagement.enabled, ColorManagement.workingColorSpace]);
  let mesh = saved.get(key);
  if (mesh) {
    saved.delete(key);
    saved.set(key, mesh);
  } else {
    let job = making.get(key);
    if (!job) {
      job = make(lumps, cell, rest).then(made => {
        const size = bytes(made);
        if (size <= limit) {
          while (used + size > limit) {
            const [old, value] = saved.entries().next().value!;
            used -= bytes(value);
            saved.delete(old);
          }
          saved.set(key, made);
          used += size;
        }
        return made;
      }).finally(() => making.delete(key));
      making.set(key, job);
    }
    mesh = await job;
  }
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(mesh.position.slice(), 3));
  shape.setAttribute('normal', new BufferAttribute(mesh.normal.slice(), 3));
  shape.setAttribute('color', new BufferAttribute(mesh.color.slice(), 3));
  shape.setIndex(new BufferAttribute(mesh.index.slice(), 1));
  return shape;
}
