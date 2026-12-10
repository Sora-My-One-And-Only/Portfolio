import type { Locale } from './interface-copy';

/**
 * 個人情報と連絡先。ここだけ書き換えればサイト全体に反映されます。
 *
 * 空欄（''）の項目は、ローカルのプレビュー（npm run dev）では「未入力」と表示され、
 * 公開用ビルド（npm run build）では自動的に非表示になります。
 * メールアドレスが空欄のままだと、公開版では連絡先セクションごと表示されません。
 */

type L10n = Record<Locale, string>;

export const PERSONAL: {
  /** 氏名（表記は言語ごと。例：ja「山田 太郎」/ en「Taro Yamada」） */
  name: L10n;
  /** 読み（ふりがな・ローマ字など）。不要な言語は空欄 */
  nameReading: L10n;
  /** 学校名 */
  school: L10n;
  /** 学部・学科 */
  faculty: L10n;
  /** 学年 */
  year: L10n;
  /** 卒業予定 */
  graduation: L10n;
  /** 連絡先（学校アカウントのメールアドレス） */
  email: string;
} = {
  name: { ja: '苟 培昊', zh: '苟培昊', en: 'Peihao Gou' },
  nameReading: { ja: 'コウ ペイハオ', zh: '', en: '' },
  school: {
    ja: '日本工学院八王子専門学校',
    zh: '日本工学院八王子专门学校',
    en: 'Nihon Kogakuin College of Technology, Hachioji',
  },
  faculty: {
    ja: 'ゲームクリエイター科四年制 ゲームプランナーコース',
    zh: '游戏创作者科（四年制）游戏策划方向',
    en: 'Game Creator Dept. (4-year), Game Planner Course',
  },
  // 2025年4月入学・2029年3月卒業（四年制）→ 2026年度は2年生。進級したらここを更新
  year: { ja: '2年', zh: '二年级', en: '2nd year' },
  graduation: {
    ja: '2029年3月卒業予定（29卒）',
    zh: '2029 年 3 月毕业（29 届）',
    en: 'Graduating March 2029',
  },
  email: 'g025g1058@g.neec.ac.jp',
};

/** 公開版で表示する値か（空欄は公開版では出さない） */
export const isFilled = (value: string) => value.trim().length > 0;

export const SHOW_PLACEHOLDERS = import.meta.env.DEV;

export const hasContact = isFilled(PERSONAL.email);

/** GitHub のユーザー名（フッターと作品ページのリンクに使う） */
export const GITHUB_USERNAME = 'Sora-My-One-And-Only';
