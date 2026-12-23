import type { ChapterId } from '../../lib/omote';
import type { LocalizedText } from '../interface-copy';

/**
 * 表版の章の、もうひとつの名前。見出しやヘッダーのリンクが故障した瞬間だけ、こちらに入れ替わる。
 * いなくなった人を捜す側から見ると、このサイトがどう呼ばれるか、でそろえてある。
 */
export const CHAPTER_ALIAS: Record<ChapterId, LocalizedText> = {
  about: { ja: '尋ね人', zh: '寻人启事', en: 'Missing Person' },
  works: { ja: '残されたもの', zh: '遗留物品', en: 'Things Left Behind' },
  analysis: { ja: '調査報告', zh: '调查报告', en: 'Case Reports' },
  contact: { ja: '情報提供のお願い', zh: '提供线索', en: 'Report a Sighting' },
};

/** ヘッダーのリンクで使う短い呼び名。隣のリンクに重ならない長さにする */
export const NAV_ALIAS: Record<ChapterId, LocalizedText> = {
  about: { ja: '尋ね人', zh: '寻人启事', en: 'Missing' },
  works: { ja: '遺留品', zh: '遗留物品', en: 'Remains' },
  analysis: { ja: '調査報告', zh: '调查报告', en: 'Reports' },
  contact: { ja: '情報提供', zh: '提供线索', en: 'Sightings' },
};
