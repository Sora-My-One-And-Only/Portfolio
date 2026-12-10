import type { FC, ReactNode } from 'react';

export const SectionLabel: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="text-xs font-mono tracking-[0.2em] text-[var(--c-accent)] dark:text-[var(--c-accent)] mb-4">
    ── {children}
  </div>
);
