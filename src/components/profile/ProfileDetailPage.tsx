import { useEffect, useState, type FC } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Locale } from '../../content/interface-copy';
import { PROFILE_COPY, PROFILE_TOPICS, type InterestIconId, type ProfileTopic } from '../../content/profile';
import { soundFX } from '../../lib/sound';
import { SubPageFrame } from '../common/SubPageFrame';
import { TOPIC_ICONS } from './icons';
import { IntroPanel } from './panels/IntroPanel';
import { QAPanel } from './panels/QAPanel';
import { PlaylogPanel } from './panels/PlaylogPanel';
import { SkillsPanel } from './panels/SkillsPanel';

/** タブの中身。趣味の詳細ページを開く関数は、使うタブ（自己紹介）だけが受け取る */
const PANELS: Record<ProfileTopic, FC<{ locale: Locale; onOpenInterest?: (id: InterestIconId) => void }>> = {
  intro: IntroPanel,
  qa: QAPanel,
  playlog: PlaylogPanel,
  skills: SkillsPanel,
};

export const ProfileDetailPage: FC<{
  locale: Locale;
  initialTopic: ProfileTopic;
  onBackToMain: () => void;
  onOpenInterest: (id: InterestIconId) => void;
}> = ({ locale, initialTopic, onBackToMain, onOpenInterest }) => {
  const t = PROFILE_COPY[locale];
  const [topic, setTopic] = useState<ProfileTopic>(initialTopic);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    setTopic(initialTopic);
  }, [initialTopic]);

  const Panel = PANELS[topic];

  return (
    <SubPageFrame
      backLabel={t.back}
      onBack={onBackToMain}
      tag="CHAPTER 01 // PROFILE"
      title={t.detailHeading}
    >
      <div role="tablist" className="flex flex-wrap items-center gap-3 mb-10">
        {PROFILE_TOPICS.map((key) => {
          const Icon = TOPIC_ICONS[key];
          const active = key === topic;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                soundFX.playSelect();
                setTopic(key);
              }}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-mono tracking-wider cursor-pointer ${
                active ? 'btn-3d-primary' : 'btn-3d-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.cards[key].title}</span>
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
            <Panel locale={locale} onOpenInterest={onOpenInterest} />
          </motion.div>
        </AnimatePresence>
      </div>
    </SubPageFrame>
  );
};
