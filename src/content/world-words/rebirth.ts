import type { Locale } from '../interface-copy';

/** ファイナルファンタジー VII の世界の、彩蛋の名前（読み上げのため。画面には出さない） */
export interface RebirthWords {
  cactus: string;
  hiding: string;
  chick: string;
  meteor: string;
  bloomed: string;
}

export const REBIRTH_WORDS: Record<Locale, RebirthWords> = {
  ja: { cactus: '花にまぎれて立っている、サボテンのうさぎ', hiding: '花の間からのぞく、黄色い雛', chick: 'ついてくる、黄色い雛', meteor: '空にせまる隕石', bloomed: '花たちが見上げる隕石' },
  zh: { cactus: '混在花丛里站着的仙人掌兔', hiding: '在花丛里探头的黄色雏鸟', chick: '跟着你走的黄色雏鸟', meteor: '压在天上的陨石', bloomed: '花都抬头望着的陨石' },
  en: { cactus: 'A cactus rabbit standing among the flowers', hiding: 'A yellow chick peeking out of the flowers', chick: 'The yellow chick that follows you', meteor: 'The meteor hanging in the sky', bloomed: 'The meteor the flowers look up at' },
};
