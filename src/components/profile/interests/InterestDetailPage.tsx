import { useEffect, type FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2 } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { INTERESTS, type InterestIconId } from '../../../content/profile/interests';
import {
  INTEREST_DETAILS,
  INTEREST_PAGE_COPY,
  canOpenInterest,
  sortedEntries,
} from '../../../content/interest-details';
import { soundFX } from '../../../lib/sound';
import { SubPageFrame } from '../../common/SubPageFrame';
import { INTEREST_ICONS } from '../icons';
import { InterestEntryList } from './InterestEntryList';
import { InterestEntryGrid } from './InterestEntryGrid';

/**
 * 趣味ごとの詳細ページ。見た作品・登った山・行った場所などを並べる。
 * 上のボタンでほかの趣味へ切り替えられる（中身のない趣味は公開サイトでは出さない）。
 */
export const InterestDetailPage: FC<{
  locale: Locale;
  id: InterestIconId;
  onSelect: (id: InterestIconId) => void;
  backLabel: string;
  onBack: () => void;
  onOpenPlaylog: () => void;
}> = ({ locale, id, onSelect, backLabel, onBack, onOpenPlaylog }) => {
  const t = INTEREST_PAGE_COPY[locale];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const interest = INTERESTS.find((it) => it.id === id) ?? INTERESTS[0];
  const detail = INTEREST_DETAILS[id];
  const entries = sortedEntries(detail);
  const openable = INTERESTS.filter((it) => canOpenInterest(it.id));

  return (
    <SubPageFrame
      backLabel={backLabel}
      onBack={onBack}
      tag={`${t.tag} // ${t.count(entries.length)}`}
      title={interest.label[locale]}
      lead={detail.lead?.[locale]}
    >
      {openable.length > 1 && (
        <div role="tablist" className="flex flex-wrap gap-2 mb-10">
          {openable.map((it) => {
            const Icon = INTEREST_ICONS[it.id];
            const active = it.id === id;
            return (
              <button
                key={it.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  if (active) return;
                  soundFX.playSelect();
                  onSelect(it.id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider cursor-pointer ${
                  active ? 'btn-3d-primary' : 'btn-3d-secondary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{it.label[locale]}</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
        >
          {entries.length === 0 ? (
            <p className="py-16 text-center text-sm text-[var(--c-ink-3)] border border-dashed border-[var(--c-rule)]">
              {t.empty}
            </p>
          ) : detail.layout === 'gallery' ? (
            <InterestEntryGrid entries={entries} locale={locale} favoriteLabel={t.favorite} closeLabel={t.closeZoom} />
          ) : (
            <InterestEntryList
              entries={entries}
              locale={locale}
              ranked={detail.layout === 'ranking'}
              favoriteLabel={t.favorite}
            />
          )}

          {id === 'game' && (
            <button
              type="button"
              onClick={onOpenPlaylog}
              className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono tracking-wider btn-3d-secondary cursor-pointer"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{t.openPlaylog}</span>
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </SubPageFrame>
  );
};
