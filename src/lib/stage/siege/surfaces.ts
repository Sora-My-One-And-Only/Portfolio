import type { Texture } from 'three';
import table from '../../../assets/surfaces/gpt/table.json';
import { type Dress, dress, gain, type Skin, skinUrl, tiling } from '../skins';
import { MANY } from './plan';

/** 着せる材質。keep は、材質のもとの色を残す割合（あとは、部品の色で染める）。mat のあるものは、面の向き（赤・緑）と高さ（青）を 1 枚にまとめた絵を、nor と orm の代わりに使う */
export type Surface = { keep: number } & (Dress & { mat?: undefined } | Pick<Dress, 'art' | 'gain' | 'size'> & { mat: Texture });
/** 塗った石こうの壁・れんがの土（積み方は masonry が決める）・補強の鉄板・羽目板・コンクリート・打ちつける板・床板・床のセメント */
export type Skins = Record<'plaster' | 'brick' | 'steel' | 'panel' | 'concrete' | 'plank' | 'wood' | 'cement', Surface>;
/** 材質の名前・平均の明るさ・もとの色を残す割合・mat の形か */
const FILES: Record<keyof Skins, [name: string, light: number, keep: number, pressed?: boolean]> = {
  plaster: ['room-paint', 0.44, 0, true], brick: ['brick-town', 0.120, 0.80, true], steel: ['steel-painted', 0.10, 0.5], panel: ['wood-timber', 0.25, 0.35], concrete: ['concrete-smooth', 0.42, 0.8], plank: ['wood-pine', 0.27, 0.9], wood: ['wood-floor', 0.13, 0.58], cement: ['cement-floor', 0.28, 0.6],
};
async function pressed(name: string, light: number, sharp: number) {
  const [art, mat] = await Promise.all([tiling(skinUrl(name), true, sharp), tiling(skinUrl(name, 'mat'), false, sharp)]), one = (table as unknown as Record<string, Pick<Skin, 'size' | 'mean'>>)[name]; return { art, mat, gain: gain(one as Skin, light), size: one.size };
}
/** 材質を、まとめて読みこむ。羽目板は、作品の壁が 4 枚より少ないと、どこにも使わないので、打ちつける板で代える（読みこむ量を減らす） */
export async function surfaces(sharp: number): Promise<Skins> {
  const names = (Object.keys(FILES) as (keyof Skins)[]).filter(name => name !== 'panel' || MANY > 3);
  const all = Object.fromEntries(await Promise.all(names.map(async name => { const [file, light, keep, mat] = FILES[name]; return [name, { ...await (mat ? pressed(file, light, sharp) : dress(file, light, sharp)), keep }] as const; }))) as unknown as Skins;
  return { ...all, panel: all.panel ?? all.plank };
}
