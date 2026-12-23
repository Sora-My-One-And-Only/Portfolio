import { useEffect, useRef, useState, type FC, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Mail, Copy, Check } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { CONTACT_COPY } from '../../content/section-copy';
import { PERSONAL, isFilled, SHOW_PLACEHOLDERS, hasContact } from '../../content/personal';
import { soundFX } from '../../lib/sound';
import { EASE_OUT_EXPO } from '../../lib/motion';

export type ContactButton = 'send' | 'copy';

/**
 * Contact (`#contact`)
 */
export const ContactSection: FC<{
  locale: Locale;
  /** 見出しと前置き（表版で差し替える） */
  title?: ReactNode;
  lead?: ReactNode;
  /** ボタンの言葉（表版で差し替える） */
  labels?: Record<ContactButton, ReactNode>;
  /** ボタンを押した。true を返すと、いつもの動き（メールを開く）をしない */
  onUse?: (button: ContactButton) => boolean;
}> = ({ locale, title, lead, labels, onUse }) => {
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
    onUse?.('copy');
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
    <section id="contact" className="section-lazy py-28 lg:py-40 border-t border-[var(--c-rule)]">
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
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">{title ?? t.title}</h2>
          <p className="mt-5 text-base sm:text-lg text-[var(--c-ink-2)] leading-relaxed">{lead ?? t.lead}</p>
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
                    onClick={(event) => {
                      soundFX.playSelect();
                      if (onUse?.('send')) event.preventDefault();
                    }}
                    className="inline-flex items-center justify-center gap-2 h-10 px-5 text-xs font-mono tracking-wider btn-3d-primary whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span>{labels?.send ?? t.send}</span>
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
                    <span>{copied ? t.copied : labels?.copy ?? t.copy}</span>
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
