import { type Texture, TextureLoader } from 'three';

/** 作品や記事の絵を、要るときに読みこみ、keep 枚だけ持っておく。まだ届いていなければ、null を返す */
export function gallery(urls: string[], keep: number) {
  const got = new Map<number, Texture>(), asked = new Set<number>(), loader = new TextureLoader(); let gone = false;
  return { get(i: number) { const one = got.get(i) ?? null; if (one) { got.delete(i); got.set(i, one); } else if (!asked.has(i)) { asked.add(i); loader.load(urls[i], map => { asked.delete(i); if (gone) { map.dispose(); return; } map.anisotropy = 8; got.set(i, map); if (got.size > keep) { const [old, first] = got.entries().next().value!; first.dispose(); got.delete(old); } }, undefined, () => {}); } return one; }, drop() { gone = true; got.forEach(one => one.dispose()); } };
}
