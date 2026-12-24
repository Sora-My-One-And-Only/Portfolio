import { useContext, type FC, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../content/profile';
import { soundFX } from '../../lib/sound';
import { scarred } from '../../lib/scars';
import { StainContext } from '../../lib/stains';
import { Say } from '../common/Say';
import { TOPIC_ICONS } from './icons';

/** 自己紹介ページのタブと、その中身の切り替え。里版と表版の両方で使う */
export const ProfileTabs: FC<{
  locale: Locale;
  topic: ProfileTopic;
  onSelect: (topic: ProfileTopic) => void;
  /** 鍵がかかっていて選べないタブ（表版だけ） */
  shut?: ProfileTopic;
  children: ReactNode;
}> = ({ locale, topic, onSelect, shut, children }) => {
  const stains = useContext(StainContext);
  return (
  <>
    <div role="tablist" className="flex flex-wrap items-center gap-3 mb-10">
      {PROFILE_TOPICS.map((key) => {
        const locked = key === shut;
        const Icon = locked ? Lock : TOPIC_ICONS[key];
        const active = key === topic;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            aria-disabled={locked || undefined}
            data-shut={locked ? `tab-${key}` : undefined}
            data-stained={(locked && stains.has(`tab-${key}`)) || undefined}
            onClick={() => {
              if (locked) return;
              soundFX.playSelect();
              onSelect(key);
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono tracking-wider ${locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${
              active ? 'btn-3d-primary' : 'btn-3d-secondary'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span><Say id={`tab-${key}`}>{locked ? scarred(PROFILE_COPY[locale].cards[key].title, `tab-${key}`) : PROFILE_COPY[locale].cards[key].title}</Say></span>
          </button>
        );
      })}
    </div>

    <div className="pt-10 rule-top">
      <AnimatePresence mode="wait">
        <motion.div
          key={topic}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  </>
  );
};
