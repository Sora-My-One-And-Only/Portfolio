import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { PROFILE_QA } from '../../../content/profile';

export const QAPanel: FC<{ locale: Locale }> = ({ locale }) => (
  <div className="divide-y divide-[var(--c-rule)] dark:divide-[var(--c-rule)]">
    {PROFILE_QA.map((item, i) => (
      <div key={i} className="py-7 first:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8">
        <div className="lg:col-span-5 flex items-baseline gap-3">
          <span className="font-mono text-sm text-[var(--c-accent)] dark:text-[var(--c-accent)] shrink-0">
            Q{String(i + 1).padStart(2, '0')}.
          </span>
          <h3 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
            {item.q[locale]}
          </h3>
        </div>
        <p className="lg:col-span-7 text-sm sm:text-base text-[var(--c-ink-2)] dark:text-[var(--c-ink-2)] leading-relaxed">
          <span className="font-mono text-[var(--c-ink)] dark:text-[var(--c-ink)] mr-2">A.</span>
          {item.a[locale]}
        </p>
      </div>
    ))}
  </div>
);
