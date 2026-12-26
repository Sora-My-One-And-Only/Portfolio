import type { Locale } from '../interface-copy';

/** ANIMAL WELL の世界の、彩蛋の名前（読み上げのため。画面には出さない） */
export interface WellWords {
  candle: string;
  blue: string;
  hare: string;
  hill: string;
}

export const WELL_WORDS: Record<Locale, WellWords> = {
  ja: { candle: '壁のろうそく', blue: '青く燃えているろうそく', hare: '青い明かりにだけ映る、壁に絵を描いているうさぎ', hill: '山に座って花火を見ているうさぎ' },
  zh: { candle: '墙上的蜡烛', blue: '烧着蓝火的蜡烛', hare: '只有蓝光照得出来、正在墙上画画的兔子', hill: '坐在山上看烟花的兔子' },
  en: { candle: 'A candle on the wall', blue: 'A candle burning blue', hare: 'A rabbit painting on the wall, visible only in the blue light', hill: 'A rabbit sitting on the hill, watching the fireworks' },
};
