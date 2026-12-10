import type { InterestDetail } from '../interest-details';

/*
 * 趣味「登山」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 標高やルートは meta に書く（例：{ ja: '標高 2,599 m・吉田ルート', ... }）。写真は public/interests/mountain/ に置く。
 */
export const MOUNTAIN_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    // { title: { ja: '', zh: '', en: '' }, date: '2026', rating: 5, note: { ja: '', zh: '', en: '' } },
  ],
};
