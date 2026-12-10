import { useEffect, useRef, useState, type FC } from 'react';
import { motion } from 'motion/react';
import { Trophy, ArrowUp, Mail, Copy, Check } from 'lucide-react';
import type { Locale } from '../content/interface-copy';
import { EXTENDED_COPY, PERSONAL_COPY, CONTACT_COPY } from '../content/section-copy';
import { PERSONAL, isFilled, SHOW_PLACEHOLDERS, hasContact } from '../content/personal';
import { EDITORIAL_COPY } from '../content/site-copy';
import { soundFX } from '../utils/sound';

const EASE_OUT_EXPO: [number, number, number, number] = [0.19, 1, 0.22, 1];

export interface PersonalRow {
  key: string;
  label: string;
  value: string;
  sub?: string;
  href?: string;
  missing: boolean;
  wide?: boolean;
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

/** ホームに出す4項目：氏名・学校・卒業予定・志望職種 */
export function getSummaryRows(locale: Locale): PersonalRow[] {
  const role = EDITORIAL_COPY[locale].profileFacts[1];
  const pick = getPersonalRows(locale).filter((row) => ['name', 'school', 'graduation'].includes(row.key));
  return [
    ...pick.map((row) => ({ ...row, wide: row.key !== 'graduation' })),
    { key: 'role', label: role.label, value: role.value, missing: false },
  ];
}

/** 2列の定義リスト。wide 指定の行と、端数で余った末尾の行は全幅にする */
export const PersonalInfoList: FC<{ rows: PersonalRow[]; className?: string; cols?: 2 | 3 }> = ({
  rows,
  className = '',
  cols = 2,
}) => (
  <dl
    className={`grid gap-x-5 border-t border-[var(--c-rule)] ${
      cols === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2'
    } ${className}`}
  >
    {rows.map((row, idx) => (
      <div
        key={row.key}
        className={`py-3 border-b border-[var(--c-rule)] flex flex-col gap-1 min-w-0 ${
          // 3列版は全項目を1マスずつ（3×3）に並べ、wide は2列版だけで使う
          row.wide && cols === 2 ? 'col-span-2' : ''
        }`}
      >
        <dt className="text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
          {String(idx + 1).padStart(2, '0')} / {row.label}
        </dt>
        <dd className={`text-sm font-medium break-all ${row.missing ? 'font-mono text-[var(--c-ink-3)] italic' : ''}`}>
          {row.href ? (
            <a
              href={row.href}
              className="underline decoration-[var(--c-rule)] underline-offset-4 hover:text-[var(--c-accent)] hover:decoration-[var(--c-accent)] transition-colors"
            >
              {row.value}
            </a>
          ) : (
            row.value
          )}
          {row.sub && <span className="ml-2 text-xs font-mono font-normal text-[var(--c-ink-3)]">{row.sub}</span>}
        </dd>
      </div>
    ))}
  </dl>
);

/**
 * Contact (`#contact`)
 */
export const ContactSection: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  if (!hasContact && !SHOW_PLACEHOLDERS) return null;

  const name = PERSONAL.name[locale];
  const reading = PERSONAL.nameReading[locale];
  const schoolLines = [PERSONAL.school[locale], PERSONAL.faculty[locale]].filter(isFilled);

  const copyEmail = async () => {
    soundFX.playSelect();
    try {
      await navigator.clipboard.writeText(PERSONAL.email);
    } catch {
      const area = document.createElement('textarea');
      area.value = PERSONAL.email;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="contact" className="py-28 lg:py-40 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]">
      <div className="max-w-6xl mx-auto px-6 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
          className="mb-12 pb-8 rule-bottom max-w-3xl"
        >
          <div className="text-xs font-mono tracking-[0.24em] text-[var(--c-accent)] mb-4 editorial-callout-line">
            {t.chapter}
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">{t.title}</h2>
          <p className="mt-5 text-base sm:text-lg text-[var(--c-ink-2)] leading-relaxed">{t.lead}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, delay: 0.08, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center p-6 sm:p-10 card-3d-console border-t-2 border-t-[var(--c-ink)]"
        >
          {(isFilled(name) || schoolLines.length > 0) && (
            <div className="md:col-span-5 min-w-0">
              {isFilled(name) && (
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-editorial text-2xl sm:text-3xl font-semibold">{name}</span>
                  {isFilled(reading) && (
                    <span className="text-xs font-mono tracking-[0.14em] text-[var(--c-ink-3)]">{reading}</span>
                  )}
                </div>
              )}
              {schoolLines.map((line) => (
                <div key={line} className="mt-2 text-sm text-[var(--c-ink-2)] leading-relaxed">
                  {line.split(' ').map((part, i) => (
                    <span key={i} className="inline-block mr-[0.5em] last:mr-0">
                      {part}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="md:col-span-7 min-w-0 md:pl-10 md:border-l border-[var(--c-rule)]">
            <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-ink-3)] mb-2">{t.emailLabel}</div>

            {hasContact ? (
              <>
                <a
                  href={`mailto:${PERSONAL.email}`}
                  className="block font-mono text-base sm:text-xl lg:text-2xl break-all text-[var(--c-ink)] hover:text-[var(--c-accent)] transition-colors"
                >
                  {PERSONAL.email}
                </a>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`mailto:${PERSONAL.email}`}
                    onClick={() => soundFX.playSelect()}
                    className="inline-flex items-center justify-center gap-2 h-10 px-5 text-xs font-mono tracking-wider btn-3d-primary whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.send}</span>
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-live="polite"
                    className="inline-flex items-center justify-center gap-2 h-10 min-w-[132px] px-5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--c-accent)] shrink-0" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[var(--c-accent)] shrink-0" />
                    )}
                    <span>{copied ? t.copied : t.copy}</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm font-mono text-[var(--c-ink-3)] border border-dashed border-[var(--c-rule)] px-3 py-2">
                {t.missing}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/**
 * Closing credits (`#ending`)
 */
export const EndingCreditsSection: FC<{
  locale: Locale;
  onScrollToSection: (sectionId: string) => void;
}> = ({ locale, onScrollToSection }) => {
  const t = EXTENDED_COPY[locale];
  return (
    <section
      id="ending"
      className="py-14 lg:py-20 rule-top"
    >
      <div className="max-w-4xl mx-auto px-6 sm:px-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
          className="p-8 sm:p-14 card-3d-console border-2 border-[var(--c-ink)] dark:border-[var(--c-ink)] space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[var(--c-ink)] dark:bg-[var(--c-ink)] text-[var(--c-bg)] dark:text-[var(--c-bg)] text-xs font-mono tracking-[0.22em]">
            <Trophy className="w-3.5 h-3.5 text-[var(--c-accent)] dark:text-[var(--c-accent)]" />
            <span>{t.endingBanner}</span>
          </div>

          <h2 className="font-editorial text-2xl sm:text-4xl font-semibold tracking-tight">
            {t.endingTitle}
          </h2>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onScrollToSection('top')}
              className="inline-flex items-center gap-2 h-11 px-5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[var(--c-accent)] dark:text-[var(--c-accent)]" />
              <span>{t.replayBtn}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
