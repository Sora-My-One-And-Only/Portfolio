import type { Locale } from '../interface-copy';

/** God of War の世界の、彩蛋の名前（読み上げのため。画面には出さない） */
export interface KratosWords {
  scar: string;
  stuck: string;
  raven: string;
  knot: string;
}

export const KRATOS_WORDS: Record<Locale, KratosWords> = {
  ja: { scar: '壁に残る、古い斧の傷', stuck: '壁に刺さった、父の斧', raven: '緑に光る、からす', knot: '板の節。奥で、何かが動いた' },
  zh: { scar: '墙上一道旧斧痕', stuck: '钉在墙上的，父亲的斧子', raven: '发着绿光的乌鸦', knot: '木板上的节疤，里面有东西动了一下' },
  en: { scar: 'An old axe scar in the wall', stuck: "Father's axe, stuck in the wall", raven: 'A raven glowing green', knot: 'A knot in the planks. Something moved behind it' },
};
