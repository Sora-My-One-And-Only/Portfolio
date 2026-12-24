import { createContext } from 'react';

/** 触れたせいで変わってしまった、鍵のかかった項目（data-shut の値） */
export const StainContext = createContext<ReadonlySet<string>>(new Set());

/** 触れてから、音が止まるまで・黒く塗られ始めるまで・中から 1 回だけ返事があるまで（ミリ秒） */
export const STAIN_AT = { hush: 700, spill: 1500, answer: 2900 } as const;
/** 黙っている長さ（秒）。返事の少しあとまで続ける */
export const HUSH_SECONDS = 3.4;
/** 1 つ触れるごとの積み重ね。6 つでほぼいっぱいになる */
export const STAIN_DREAD = 0.16;
/** 触れたあと、見ていない所の別の項目へうつるまで（ミリ秒） */
export const SPREAD_MS = [14_000, 26_000] as const;

/** 1 文字が、別の字に化けてから塗りつぶされるまで（ミリ秒） */
export const GLYPH_MS = 750;
/** 墨が広がりきるまでと、次の所が塗られ始めるまで（ミリ秒） */
export const INK_MS = 1500;
export const INK_STEP_MS = 160;

/** 塗られる前の文を、塗られた文（█ 入り。文字数は同じ）と同じ所で区切る */
export function splitByInk(text: string, masked: string) {
  const letters = [...text];
  let at = 0;
  return masked.split(/(█+)/).filter(Boolean).map((part) => {
    const { length } = [...part];
    const piece = { text: letters.slice(at, at + length).join(''), inked: part.startsWith('█') };
    at += length;
    return piece;
  });
}
