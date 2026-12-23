import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DESIGN_COPY } from '../../content/works/copy';
import type { Locale } from '../../content/interface-copy';
import type { ProjectSpec } from '../../content/works/types';
import { soundFX } from '../../lib/sound';
import { Say } from '../common/Say';

type DocTab = 'overview' | 'specTable';

export function WorkDesign({ project, locale }: { project: ProjectSpec; locale: Locale }) {
  const labels = DESIGN_COPY[locale];
  const [tab, setTab] = useState<DocTab>('overview');

  const tabs: DocTab[] = project.spellCommands.length ? ['overview', 'specTable'] : ['overview'];

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-8 pt-4">
        {tabs.map(id => (
          <button
            key={id}
            type="button"
            onClick={() => {
              soundFX.playSelect();
              setTab(id);
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono tracking-wider cursor-pointer ${
              tab === id ? 'btn-3d-primary' : 'btn-3d-secondary'
            }`}
          >
            <span>{id === 'overview' ? labels.overview : labels.commands}</span>
          </button>
        ))}
      </div>

      {/* Annotated Document Body */}
      <div className="py-10 rule-top rule-bottom">
        <AnimatePresence mode="wait">
          {tab === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12"
            >
              <div className="lg:col-span-5">
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--c-accent)] mb-3">
                  ── {labels.intent}
                </div>
                <p className="text-xs sm:text-sm font-mono leading-relaxed text-[var(--c-ink-2)]">
                  <Say id="intent">{project.designIntent[locale]}</Say>
                </p>
              </div>

              <div className="lg:col-span-7 lg:border-l border-[var(--c-rule)] lg:pl-10">
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--c-accent)] mb-4">
                  ── {labels.mechanics}
                </div>
                <div className="divide-y divide-[var(--c-rule)]">
                  {project.keyMechanics[locale].map((item, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-baseline gap-4 text-xs sm:text-sm font-mono">
                      <span className="text-xs font-mono text-[var(--c-accent)] shrink-0">
                        [0{idx + 1}]
                      </span>
                      <span className="leading-relaxed"><Say id={`mechanic-${idx}`}>{item}</Say></span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="specTable"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--c-ink)] text-[var(--c-ink-3)]">
                      <th className="py-3.5 px-4">{labels.spell}</th>
                      <th className="py-3.5 px-4">{labels.command}</th>
                      <th className="py-3.5 px-4">{labels.element}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--c-rule)]">
                    {project.spellCommands.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-4 px-4 font-medium">
                          {row.name[locale]}
                        </td>
                        <td className="py-4 px-4 text-[var(--c-accent)]">{row.input}</td>
                        <td className="py-4 px-4 font-medium">{row.element}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
