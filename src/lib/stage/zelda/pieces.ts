import type { BufferGeometry } from 'three';
import { isMesh, model, solid } from '../load';

/**
 * 形だけを持つモデルを、部分の名前（質感の名前。「絵の名前#部分」なら、うしろの方）ごとに取り出す。質感は、着せる側で決める。
 * 1 つのモデルに、いくつもの物を、陰りを焼くために間（apart）を空けて並べてあるときは、並んでいる順（row。1 か所に、いくつかの部分）を渡すと、どれも真ん中へ戻す
 */
export async function pieces(url: string, row: readonly (readonly string[])[] = [], apart = 0) {
  const out: Record<string, BufferGeometry> = {};
  (await model(url)).traverse(one => { if (isMesh(one)) out[one.material.name.split('#').pop()!] = solid(one); });
  row.forEach((names, i) => names.forEach(name => out[name].translate(-i * apart, 0, 0)));
  return out;
}
export type Pieces = Awaited<ReturnType<typeof pieces>>;
