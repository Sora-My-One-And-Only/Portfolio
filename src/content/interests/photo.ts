import type { InterestDetail } from '../interest-details';

/*
 * 趣味「写真」の詳細ページの中身。
 * entries に 1 件ずつ足していく。空のあいだは公開サイトに入口を出さない。
 * 写真は public/interests/photo/ に置き、image に "interests/photo/xxx.webp" のように書く。
 */
export const PHOTO_DETAIL: InterestDetail = {
  layout: 'gallery',
  entries: [
    // { title: { ja: '', zh: '', en: '' }, date: '2026', rating: 5, note: { ja: '', zh: '', en: '' } },
  ],
};
