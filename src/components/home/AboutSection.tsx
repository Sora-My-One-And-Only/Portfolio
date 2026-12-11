import type { FC } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import type { ProfileTopic } from '../../content/profile';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { getSummaryRows } from '../../content/personal-rows';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { PersonalInfoList } from '../common/PersonalInfoList';
import { ProfileCards } from '../profile/ProfileCards';

/**
 * CHAPTER 01. PROFILE (`#about`)
 * 上段：見出し（左）＋基本情報（右） / 下段：4枚のカード（クリックで専用ページへ）
 */
export const AboutSection: FC<{
  locale: Locale;
  onOpenProfile: (topic: ProfileTopic) => void;
}> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];

  return (
    <section
      id="about"
      className="section-lazy lg:min-h-screen flex items-center py-20 lg:py-24 border-t border-[var(--c-rule)] dark:border-[var(--c-rule)]"
    >
      <div className="w-full max-w-6xl mx-auto px-6 sm:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7"
          >
            <div className="text-xs font-mono tracking-[0.24em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-4 editorial-callout-line">
              {c.aboutChapter}
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[36px] font-semibold tracking-tight leading-[1.25]">
              {c.aboutTitle}
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
              {c.aboutLead}
            </p>
          </motion.div>

          {/* 基本情報（要点のみ。全項目は自己紹介ページへ） */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5"
          >
            <PersonalInfoList rows={getSummaryRows(locale)} />
            <button
              type="button"
              onMouseEnter={() => soundFX.playBlip(580)}
              onClick={() => onOpenProfile('intro')}
              className="mt-4 inline-flex items-center gap-2 text-xs font-mono tracking-wider text-[var(--c-ink-2)] hover:text-[var(--c-accent)] transition-colors cursor-pointer"
            >
              <span>{{ ja: '詳しいプロフィールを見る', zh: '查看完整资料', en: 'Full profile' }[locale]}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        </div>

        <div className="mt-12 pt-10 rule-top">
          <ProfileCards locale={locale} onOpenTopic={onOpenProfile} />
        </div>
      </div>
    </section>
  );
};
