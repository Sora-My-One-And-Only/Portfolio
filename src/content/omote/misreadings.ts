import type { Locale } from '../interface-copy';

/**
 * 読みまちがえたのかと思わせるための、本来の言葉と、よく似た別の言葉。
 * 日本語と中国語は、文字の数をそろえて、前後の並びが動かないようにする。英語は、文字の数が近いものを選ぶ。
 */
export const MISREADINGS: Record<Locale, readonly (readonly [string, string])[]> = {
  ja: [
    ['作品', '遺品'], ['世界', '他界'], ['制作', '制止'], ['記録', '忌録'], ['時間', '時問'], ['担当', '担架'], ['開発', '開棺'],
    ['物語', '物騒'], ['仕事', '死事'], ['仕様', '死様'], ['戦闘', '戦慄'], ['分析', '分身'], ['生活', '生贄'],
  ],
  zh: [
    ['作品', '祭品'], ['世界', '死界'], ['设计', '设祭'], ['制作', '制止'], ['记录', '忌录'], ['时间', '时问'], ['自己', '自已'], ['开发', '开棺'],
    ['故事', '故人'], ['人物', '人偶'], ['战斗', '战栗'], ['分析', '分身'], ['敌人', '故人'],
  ],
  en: [
    ['player', 'prayer'], ['players', 'prayers'], ['played', 'prayed'], ['design', 'resign'], ['game', 'grave'], ['games', 'graves'], ['world', 'wound'],
    ['works', 'worms'], ['story', 'sorry'], ['time', 'tomb'], ['read', 'dead'], ['team', 'tear'], ['battle', 'burial'],
  ],
};
