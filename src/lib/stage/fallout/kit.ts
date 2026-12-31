import { type BufferGeometry, Group, type Material, Mesh } from 'three';
import { fuse } from '../parts';
import type { Dresses } from './dress';

type Cloth = 'enamel' | 'planks' | 'stone' | 'plain' | 'shine';
/**
 * 同じ形を、広告の絵と、ほんとうの景色の、両方に置く道具。形は 1 度だけ作り、着せるものだけを替えるので、破れ目の左右で、輪郭がぴったり合う。
 * ad・now に入れたものは、片方だけに置く
 */
export function kitOf(ink: Material, make: Dresses) {
  const shapes: BufferGeometry[] = [];
  return {
    ink, make,
    both() {
      const lists = new Map<Cloth, BufferGeometry[]>(), own = { ad: [] as BufferGeometry[], now: new Map<Cloth, BufferGeometry[]>() }, push = (to: Map<Cloth, BufferGeometry[]>, cloth: Cloth, parts: BufferGeometry[]) => { const list = to.get(cloth) ?? []; list.push(...parts); to.set(cloth, list); };
      return {
        add: (cloth: Cloth, ...parts: BufferGeometry[]) => push(lists, cloth, parts), ad: own.ad, now: (cloth: Cloth, ...parts: BufferGeometry[]) => push(own.now, cloth, parts),
        done() {
          const ad = new Group(), now = new Group(), real = (shape: BufferGeometry, cloth: Cloth) => { const one = new Mesh(shape, make[cloth]); one.castShadow = one.receiveShadow = true; now.add(one); shapes.push(shape); };
          lists.forEach((parts, cloth) => { const shape = fuse(parts); ad.add(new Mesh(shape, ink)); real(shape, cloth); }); own.now.forEach((parts, cloth) => real(fuse(parts), cloth)); if (own.ad.length) { const shape = fuse(own.ad); shapes.push(shape); ad.add(new Mesh(shape, ink)); } return { ad, now };
        },
      };
    },
    drop() { shapes.forEach(one => one.dispose()); },
  };
}
export type Kit = ReturnType<typeof kitOf>;
