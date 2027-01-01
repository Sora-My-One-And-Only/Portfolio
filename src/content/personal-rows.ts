import { phrase } from '../lib/phrase';
import type { Locale } from './interface-copy';
import { PERSONAL_COPY } from './section-copy';
import { PERSONAL, isFilled, SHOW_PLACEHOLDERS } from './personal';
import { EDITORIAL_COPY } from './site-copy';

export interface PersonalRow {
  key: string;
  label: string;
  value: string;
  sub?: string;
  href?: string;
  missing: boolean;
  wide?: boolean;
  className?: string;
}

/**
 * プロフィール欄に並べる個人情報（氏名・学校・学部・学年・卒業予定・連絡先）。
 * 空欄は開発中だけ「未入力」として出し、公開版では省く。
 */
export function getPersonalRows(locale: Locale): PersonalRow[] {
  const t = PERSONAL_COPY[locale];
  const rows: PersonalRow[] = [
    {
      key: 'name',
      label: t.name,
      value: PERSONAL.name[locale],
      sub: isFilled(PERSONAL.nameReading[locale]) ? PERSONAL.nameReading[locale] : undefined,
      missing: false,
      wide: true,
    },
    { key: 'school', label: t.school, value: PERSONAL.school[locale], missing: false, wide: true },
    { key: 'faculty', label: t.faculty, value: PERSONAL.faculty[locale], missing: false, wide: true },
    { key: 'year', label: t.year, value: PERSONAL.year[locale], missing: false },
    { key: 'graduation', label: t.graduation, value: PERSONAL.graduation[locale], missing: false },
    {
      key: 'email',
      label: t.email,
      value: PERSONAL.email,
      href: `mailto:${PERSONAL.email}`,
      missing: false,
      wide: true,
    },
  ];

  return rows
    .map((row) => (isFilled(row.value) ? row : { ...row, value: t.missing, href: undefined, missing: true }))
    .filter((row) => !row.missing || SHOW_PLACEHOLDERS);
}

/** 個人情報 + 志望職種・制作環境・設計領域（自己紹介ページ用の全項目） */
export function getProfileRows(locale: Locale): PersonalRow[] {
  const facts = EDITORIAL_COPY[locale].profileFacts
    // 氏名が入っていれば「制作名義」は重複するので省く
    .slice(isFilled(PERSONAL.name[locale]) ? 1 : 0)
    .map((fact, idx) => ({
      key: `fact-${idx}`,
      label: fact.label,
      value: fact.value,
      missing: false,
    }));
  return [...getPersonalRows(locale), ...facts];
}

/** ホームに出す4項目：氏名・学校・卒業予定・志望職種。狭い枠に入れる世界が多いので、学校名と卒業予定は、言葉の切れ目で折れるようにしておく（氏名には、目に見えない印も入れない） */
export function getSummaryRows(locale: Locale): PersonalRow[] {
  const role = EDITORIAL_COPY[locale].profileFacts[1];
  const pick = getPersonalRows(locale).filter((row) => ['name', 'school', 'graduation'].includes(row.key));
  return [
    ...pick.map((row) => ({ ...row, value: row.key === 'name' ? row.value : phrase(row.value, locale), wide: row.key !== 'graduation' })),
    { key: 'role', label: role.label, value: role.value, missing: false },
  ];
}
