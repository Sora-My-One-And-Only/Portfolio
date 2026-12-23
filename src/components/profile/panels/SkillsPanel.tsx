import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { DESIGN_SKILLS, TOOL_GROUPS } from '../../../content/profile/skills';
import { PROFILE_COPY } from '../../../content/profile';
import { Say } from '../../common/Say';
import { SectionLabel } from './SectionLabel';

export const SkillsPanel: FC<{ locale: Locale }> = ({ locale }) => {
  const t = PROFILE_COPY[locale];
  return (
    <div className="space-y-14">
      <div>
        <SectionLabel><Say id="designSkills">{t.designSkills}</Say></SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-2 auto-rows-fr gap-5">
          {DESIGN_SKILLS.map((s) => (
            <div key={s.code} className="p-5 card-3d-console">
              <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)]">
                [{s.code}]
              </div>
              <h3 className="mt-1 font-editorial text-xl font-semibold tracking-tight">{s.name[locale]}</h3>
              <p className="mt-2.5 text-sm text-[var(--c-ink-2)] leading-relaxed"><Say id={`skill-${s.code}`}>{s.desc[locale]}</Say></p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel><Say id="toolSkills">{t.toolSkills}</Say></SectionLabel>
        <div className="rule-top divide-y divide-[var(--c-rule)]">
          {TOOL_GROUPS.map((group) => (
            <div key={group.code} className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8">
              <div className="md:col-span-3">
                <div className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)]">
                  {group.code}
                </div>
                <div className="mt-0.5 font-medium">{group.name[locale]}</div>
              </div>
              <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {group.items.map((item) => (
                  <div key={item.name} className="min-w-0">
                    <div className="font-mono text-sm">{item.name}</div>
                    {item.note && (
                      <div className="text-xs text-[var(--c-ink-3)] mt-0.5">{item.note[locale]}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
