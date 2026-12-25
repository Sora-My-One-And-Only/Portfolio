import { useEffect, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { PROFILE_COPY, type ProfileTopic } from '../../content/profile';
import type { InterestIconId } from '../../content/profile/interests';
import { SubPageFrame } from '../common/SubPageFrame';
import type { ProfilePageProps } from '../layout/PageStage';
import { ProfileTabs } from './ProfileTabs';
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

export const ProfileDetailPage: FC<ProfilePageProps> = ({ locale, topic, backLabel, onBack, onTopic, onOpenInterest }) => {
  const t = PROFILE_COPY[locale];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const Panel = PANELS[topic];

  return (
    <SubPageFrame
      backLabel={backLabel}
      onBack={onBack}
      tag="CHAPTER 01 // PROFILE"
      title={t.detailHeading}
    >
      <ProfileTabs locale={locale} topic={topic} onSelect={onTopic}>
        <Panel locale={locale} onOpenInterest={onOpenInterest} />
      </ProfileTabs>
    </SubPageFrame>
  );
};
