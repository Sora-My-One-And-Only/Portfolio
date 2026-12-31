import sizes from '../content/generated/artbook.json';

/** 設定資料集の図版（scripts/make-artbook.py が、企画書の PDF から取り出したもの） */
export type PlateName = keyof typeof sizes;

const files = import.meta.glob<string>('../assets/artbook/*.webp', { eager: true, query: '?url', import: 'default' });

export function plate(name: PlateName) {
  const [width, height] = sizes[name];
  return { src: files[`../assets/artbook/${name}.webp`], width, height };
}
