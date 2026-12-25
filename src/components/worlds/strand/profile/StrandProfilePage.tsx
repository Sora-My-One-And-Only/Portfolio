import type { ComponentType, FC } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Locale } from '../../../../content/interface-copy';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../../content/profile';
import { STRAND_COPY } from '../../../../content/worlds';
import { useStartAtTop } from '../../../../hooks/useStartAtTop';
import { soundFX } from '../../../../lib/sound';
import type { ProfilePageProps } from '../../../layout/PageStage';
import { PlaylogPanel } from '../../../profile/panels/PlaylogPanel';
import { StrandFigure } from '../StrandFigure';
import { StrandIntro } from './StrandIntro';
import { StrandQuestions } from './StrandQuestions';
import { StrandSkills } from './StrandSkills';

const PANELS: Record<ProfileTopic, ComponentType<{ locale: Locale; onOpenInterest: ProfilePageProps['onOpenInterest'] }>> = {
  intro: StrandIntro, qa: StrandQuestions, playlog: PlaylogPanel, skills: StrandSkills,
};

/**
 * プロフィール：トップページで谷に立っていた立体映像の、すぐ前まで来た所。
 * 4 つの入口を選ぶと、映像がその形に組み替わり、下の中身も替わる。中身は入口ごとに版面が違い、
 * プレイ履歴だけは、日の暮れた海の上に置く（ゲームの絵と実績の印が、暗い地で映えるため）。
 * 終わりまで読むと、黒い海に、次の入口の映像が立っている
 */
export const StrandProfilePage: FC<ProfilePageProps> = ({ locale, topic, backLabel, onBack, onTopic, onOpenInterest }) => {
  const t = PROFILE_COPY[locale];
  const next = PROFILE_TOPICS[(PROFILE_TOPICS.indexOf(topic) + 1) % PROFILE_TOPICS.length];
  const Panel = PANELS[topic];
  const turn = (to: ProfileTopic) => { if (to !== topic) { soundFX.playTurn(); onTopic(to); } };
  useStartAtTop(topic);

  return (
    <article className="st-page st-self" data-topic={topic}>
      <button type="button" data-back className="st-back" onClick={onBack}><ArrowLeft className="h-4 w-4" />{backLabel}</button>
      <header className="st-self-top">
        <StrandFigure topic={topic} />
        <div className="st-self-name st-fog">
          <p>{t.detailHeading}</p>
          <h1 key={topic}>{t.cards[topic].title}</h1>
          <p>{topic === 'playlog' ? STRAND_COPY[locale].peaks : t.cards[topic].lead}</p>
        </div>
        <div role="tablist" className="st-self-tabs">
          {PROFILE_TOPICS.map(id => (
            <button key={id} type="button" role="tab" aria-selected={id === topic} onClick={() => turn(id)}>{t.cards[id].title}</button>
          ))}
        </div>
      </header>
      <div key={topic} className="st-self-body" role="tabpanel"><Panel locale={locale} onOpenInterest={onOpenInterest} /></div>
      <nav className="st-next st-self-next">
        <button type="button" className="st-next-main" onClick={() => turn(next)}>
          <span><small>{STRAND_COPY[locale].next}</small><strong>{t.cards[next].title}</strong></span>
          <ArrowRight className="h-9 w-9" strokeWidth={1} />
        </button>
        <StrandFigure topic={next} />
      </nav>
    </article>
  );
};
