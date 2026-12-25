import type { Locale } from '../interface-copy';

/** DEATH STRANDING の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const STRAND_WORDS: Record<Locale, { sign: string; sea: string; figure: string }> = {
  ja: { sign: 'うさぎの道しるべ', sea: '黒い海', figure: 'うさぎの立体映像' },
  zh: { sign: '兔子路牌', sea: '黑色的海面', figure: '兔子立体影像' },
  en: { sign: 'Rabbit road sign', sea: 'Black sea', figure: 'Rabbit hologram' },
};
