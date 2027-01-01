import { SceneTextureLoader } from './scene-textures';
import { compactGraphics } from '../graphics';
import { LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import table from '../../assets/surfaces/gpt/table.json';

const art = import.meta.glob<string>('../../assets/surfaces/gpt/*.webp', { eager: true, query: '?url', import: 'default' });
const mobile = import.meta.glob<string>('../../assets/compact/surfaces/gpt/*.webp', { eager: true, query: '?url', import: 'default' });
const lite = typeof document === 'undefined' || compactGraphics();
const at = (file: string) => { const url = (lite ? mobile[`../../assets/compact/surfaces/gpt/${file}.webp`] : null) ?? art[`../../assets/surfaces/gpt/${file}.webp`]; if (!url) throw new Error(`no surface: ${file}`); return url; };

/** GPT に描いてもらい、tools/pbr-make.py でまとめた材質。base：色だけ（影も照りも入っていない）、nor：面の向き、orm：R=くぼみの陰り・G=ざらつき・B=高さ。どれも、つなぎ目なくくり返せる */
export interface Skin { base: Texture; nor: Texture; orm: Texture; /** くり返し 1 回分の、ほんとうの大きさ（m） */ size: [number, number]; /** 色の平均（光の強さに直した値）。明るさをそろえるときに使う */ mean: [number, number, number] }

export const skinUrl = (name: string, kind: 'base' | 'nor' | 'orm' | 'mask' | 'mat' = 'base') => at(`${name}-${kind}`);
/** 1 枚を、くり返しの設定にして開く。sharp は、斜めに見たときの細かさ */
export async function tiling(url: string, colour: boolean, sharp = 8) {
  const worker = typeof document === 'undefined';
  const one = worker ? new Texture(await createImageBitmap(await (await fetch(url)).blob(), {
    imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
  })) : await new SceneTextureLoader().loadAsync(url);
  one.wrapS = one.wrapT = RepeatWrapping;
  one.minFilter = LinearMipmapLinearFilter;
  one.anisotropy = lite ? Math.min(sharp, 2) : sharp;
  if (colour) one.colorSpace = SRGBColorSpace;
  if (worker) one.needsUpdate = true;
  return one;
}
export async function skin(name: string, sharp = 8): Promise<Skin> {
  const [base, nor, orm] = await Promise.all([tiling(skinUrl(name), true, sharp), tiling(skinUrl(name, 'nor'), false, sharp), tiling(skinUrl(name, 'orm'), false, sharp)]);
  const { size, mean } = (table as unknown as Record<string, Pick<Skin, 'size' | 'mean'>>)[name]; return { base, nor, orm, size, mean };
}
export const dropSkin = ({ base, nor, orm }: Skin) => [base, nor, orm].forEach(map => map.dispose());
/** 平均の明るさを、want に合わせるための倍率 */
export const gain = ({ mean: [r, g, b] }: Skin, want: number) => want / (r * 0.30 + g * 0.55 + b * 0.15);
/** 部屋の明るさに合わせて着せる材質。art は、色に gain を掛けると、平均の明るさが light になる */
export interface Dress { art: Texture; nor: Texture; orm: Texture; gain: number; size: [number, number] }
export async function dress(name: string, light: number, sharp = 8): Promise<Dress> { const one = await skin(name, sharp); return { art: one.base, nor: one.nor, orm: one.orm, gain: gain(one, light), size: one.size }; }
/** stuff（lib/stage/stuff）の own へ渡す 3 枚。GLSL では `${name}Art`・`${name}Nor`・`${name}Orm` */
export const worn = (name: string, { art, nor, orm }: Dress) => ({ [`${name}Art`]: { value: art }, [`${name}Nor`]: { value: nor }, [`${name}Orm`]: { value: orm } });
/** くり返しの大きさで割る GLSL */
export const per = ({ size: [x, y] }: Dress) => `vec2(${(1 / x).toFixed(4)}, ${(1 / y).toFixed(4)})`;
export const undress = (all: Record<string, Dress>) => Object.values(all).forEach(({ art, nor, orm }) => [art, nor, orm].forEach(map => map.dispose()));
