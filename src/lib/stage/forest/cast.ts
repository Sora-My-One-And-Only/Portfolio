import { Color, Mesh } from 'three';
import { rest } from '../../rest';
import { piece } from '../kirby/kit';
import { ramp } from '../maths';
import { fuse, taper } from '../parts';
import { type Coat, fuzz, hare } from './hare';
import type { Looks } from './looks';
import { faces, HEAD, hides, type Tint } from './toys';
import { cap, dress, jacket, type Outfit, overalls, ribbon, scarf, sweater } from './wear';

/** 顔のまんなかと口もとだけ、別の色の毛 */
const masked = (fur: string, face: string): Tint => { const [a, b, c] = [new Color(fur), new Color(face), new Color()]; return (x, y, z) => c.copy(a).lerp(b, ramp(0.150, 0.095, Math.hypot(x, (y - HEAD + 0.095) * 1.15) - Math.max(0, y - HEAD) * 0.10) * ramp(0.05, 0.16, z)); };
/** 片目のまわりと、頭のうしろに、色のちがう毛 */
const patched = (fur: string, patch: string): Tint => { const [a, b, c] = [new Color(fur), new Color(patch), new Color()]; return (x, y, z) => c.copy(a).lerp(b, Math.max(ramp(0.155, 0.115, Math.hypot(x - 0.155, y - HEAD - 0.035, (z - 0.22) * 0.7)), ramp(-0.02, -0.10, z + 0.06 * Math.sin(x * 14) - 0.12 * (x < 0 ? 1 : 0)))); };
/** まるいめがね */
const glasses = () => fuse([...[1, -1].map(side => piece(taper(Array.from({ length: 17 }, (_, i): [number, number, number] => { const a = i / 16 * Math.PI * 2; return [side * 0.146 + Math.cos(a) * 0.083, HEAD + 0.002 + Math.sin(a) * 0.083, 0.312 - Math.abs(side * 0.146 + Math.cos(a) * 0.083) * 0.16]; }), () => 0.0068, 32, 8), '#7a4a26', {}, 0.7)), piece(taper([[-0.064, HEAD + 0.010, 0.304], [0, HEAD + 0.024, 0.322], [0.064, HEAD + 0.010, 0.304]], () => 0.0068, 8, 8), '#7a4a26', {}, 0.7)]);

export type Name = 'mochi' | 'clover' | 'biscuit' | 'walnut' | 'pearl' | 'bean';
/** 島の住人。同じ形を使い回し、毛の色と服と耳で、ひとりずつにする */
export async function cast(look: Looks, small: boolean) {
  const shapes = await hides(rest, small), face = faces(shapes.head), fur = fuzz(small); await rest();
  const make = async (coat: Coat, outfit: Outfit, seed: number, wrap?: [string, string]) => { const one = hare(shapes, face, fur, look.cloth, coat, outfit, seed), warm = wrap ? new Mesh(scarf(...wrap), look.cloth) : null; if (warm) { warm.castShadow = true; warm.visible = false; one.hip.add(warm); } await rest(); return Object.assign(one, { warm }); };
  const with_ = (outfit: Outfit, hat: Outfit['hat']) => ({ ...outfit, hat });
  const all = {
    /** 主役：生成り色の毛と、だいだい色のボタンの目 */
    mochi: await make({ fur: '#f3dfc0', paws: '#f3dfc0', eyes: 'button', tip: '#e8c79c' }, (() => { const under = sweater('#e9b13c', '#f7e6bd', 13), over = overalls('#4a7391', '#e9b13c'); return { body: over.body, sleeve: under.sleeve }; })(), 1, ['#d9553c', '#f6ead2']),
    /** 船着き場の係：青みの灰色。制帽と制服 */
    clover: await make({ fur: masked('#8fa3b4', '#eef0ee'), paws: '#8fa3b4', tip: '#6b7f92', nose: '#5a4a50' }, with_(jacket('#2f7d74', '#fbf3e2', '#e2603f'), cap('#2f7d74', '#fbf3e2')), 2),
    /** 作品を見せてくれる子：茶色で、たれ耳 */
    biscuit: await make({ fur: masked('#b87a48', '#f8e8cf'), paws: '#b87a48', ears: 'down', tip: '#8f5a34' }, sweater('#d8503f', '#f8ecd6', 14), 3, ['#3f7f6c', '#f0e2c4']),
    /** 分析を並べる学芸員：うす灰色に、こげ茶の耳。めがね */
    walnut: await make({ fur: patched('#efe7dc', '#8a6a52'), paws: '#efe7dc', pink: '#dca79a', tip: '#7a5a44' }, jacket('#6b3f56', '#fbf3e2', '#d9a13c'), 4),
    /** 手紙を持つ 2 人：小さな、白い子と、あずき色の子 */
    pearl: await make({ fur: '#fbf4ea', paws: '#fbf4ea', ears: 'down', pink: '#f0b6ae', size: 1.24 }, dress('#ef9a9a', '#fdf3e6', '#fdf3e6'), 5, ['#f1c85a', '#fdf6e6']),
    bean: await make({ fur: masked('#7a4b46', '#e8c4ae'), paws: '#7a4b46', pink: '#c98a80', nose: '#3f2624', size: 1.24 }, overalls('#6fa04e', '#fbf0d8', '#fff3d6'), 6, ['#5b8fb0', '#eef3f2']),
  };
  const specs = new Mesh(glasses(), look.cloth); all.walnut.head.add(specs); const bow = new Mesh(ribbon('#e2603f', 1.15), look.cloth); bow.position.set(0.135, HEAD + 0.292, 0.085); bow.rotation.set(-0.45, 0.25, -0.35); bow.castShadow = true; all.pearl.head.add(bow);
  const list = Object.values(all); await rest();
  return { all, list, /** 冬は、えりまきを巻く */ dress(snow: number, lamp: number) { fur.ember.value = 0.34 * lamp; list.forEach(one => { if (one.warm) one.warm.visible = snow > 0.4; }); }, drop() { list.forEach(one => { one.drop(); one.warm?.geometry.dispose(); }); [specs, bow].forEach(one => one.geometry.dispose()); Object.values(shapes).forEach(one => one.dispose()); Object.entries(face).forEach(([, one]) => { if (typeof one !== 'function') one.dispose(); }); [fur.skin, fur.head, fur.limb].forEach(one => one.dispose()); } };
}
export type Cast = Awaited<ReturnType<typeof cast>>;
