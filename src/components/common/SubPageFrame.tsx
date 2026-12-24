import type { FC, ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Say } from './Say';

export const SubPageBar: FC<{
  backLabel: string;
  onBack: () => void;
  children?: ReactNode;
}> = ({ backLabel, onBack, children }) => (
  <div className="sub-page-bar flex items-center justify-between gap-4 pb-6 mb-12 border-b border-[var(--c-rule)]">
    <button
      type="button"
      data-back
      onClick={onBack}
      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[var(--c-accent)]" />
      <span>{backLabel}</span>
    </button>
    {children}
  </div>
);

/* ------------------------------------------------------------------
 * 専用ページ共通の枠（戻るボタン＋見出し）
 * ------------------------------------------------------------------ */

export const SubPageFrame: FC<{
  backLabel: string;
  onBack: () => void;
  tag: string;
  title: string;
  lead?: string;
  backdrop?: ReactNode;
  children: ReactNode;
}> = ({ backLabel, onBack, tag, title, lead, backdrop, children }) => (
  <div className="sub-page relative isolate min-h-screen py-16 sm:py-24">
    {backdrop}
    <div className="max-w-6xl mx-auto px-6 sm:px-12">
      <SubPageBar backLabel={backLabel} onBack={onBack} />

      <div className="sub-page-head mb-10">
        <div className="text-xs font-mono tracking-[0.22em] text-[var(--c-accent)] mb-3 editorial-callout-line">
          {tag}
        </div>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight"><Say id="title">{title}</Say></h1>
        {lead && (
          <p className="mt-5 max-w-3xl text-sm sm:text-base text-[var(--c-ink-2)] leading-relaxed">
            <Say id="lead">{lead}</Say>
          </p>
        )}
      </div>

      {children}
    </div>
  </div>
);
