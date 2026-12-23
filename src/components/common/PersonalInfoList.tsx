import type { FC } from 'react';
import type { PersonalRow } from '../../content/personal-rows';
import { Say } from './Say';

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
        } ${row.className ?? ''}`}
      >
        <dt className="text-[11px] font-mono tracking-wider text-[var(--c-ink-3)]">
          <span className="whitespace-pre">{String(idx + 1).padStart(2, '0')} / </span><Say id={`row-${row.key}`}>{row.label}</Say>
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
