import type { InterestDetail } from '../interest-details';

/*
 * 趣味「旅行」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 写真は public/interests/travel/ に置く。
 */
export const TRAVEL_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    // { title: { ja: '', zh: '', en: '' }, date: '2026', rating: 5, note: { ja: '', zh: '', en: '' } },
  ],
};
