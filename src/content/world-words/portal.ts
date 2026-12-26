import type { Locale } from '../interface-copy';

export type PortalEgg = 'den' | 'turret' | 'moon';

/** Portal 2 の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const PORTAL_WORDS: Record<Locale, Record<PortalEgg, string>> = {
  ja: { den: 'ずれた壁の板', turret: '白い小さな番人', moon: '昼の月' },
  zh: { den: '歪开的墙板', turret: '白色的小炮塔', moon: '白天的月亮' },
  en: { den: 'Loose wall panel', turret: 'Small white turret', moon: 'Daytime moon' },
};

/** 出口の前の番人の台詞。1 度目と 2 度目に押したとき・転んだとき・起き上がって戻るとき */
export const TURRET_LINES: Record<Locale, readonly string[]> = {
  ja: ['失礼します。お邪魔でしたら、よけますね。', 'まだ邪魔ですか。では、もう少しだけ。', 'いえ、お気になさらず。わたしが不注意でした。', 'ご心配をおかけしました。'],
  zh: ['不好意思，是不是挡到您了？我挪一下。', '还挡着吗？那我再挪一点。', '没关系的，是我自己没站稳。', '让您担心了。'],
  en: ['Excuse me. Am I in your way? Let me move over.', 'Still in the way? A little more, then.', 'No, please don’t worry. That was my own fault.', 'Sorry to have worried you.'],
};
