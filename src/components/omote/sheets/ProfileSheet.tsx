import { useContext, useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { MISSING_COPY } from '../../../content/omote/missing';
import { profileOtherWords } from '../../../content/omote/otherside';
import { VISITOR_TALK } from '../../../content/omote/visitor';
import { getProfileRows } from '../../../content/personal-rows';
import { PROFILE_COPY, type ProfileTopic } from '../../../content/profile';
import { useWhisperIn, type Whisper } from '../../../hooks/useWhisperIn';
import { LampContext } from '../../../lib/lamp';
import { hideName } from '../../../lib/omote';
import { readVisitor } from '../../../lib/omote-visitor';
import { redact } from '../../../lib/redact';
import { SubPageFrame } from '../../common/SubPageFrame';
import { IntroPanel, ownContent } from '../../profile/panels/IntroPanel';
import { QAPanel } from '../../profile/panels/QAPanel';
import { SkillsPanel } from '../../profile/panels/SkillsPanel';
import { ProfileTabs } from '../../profile/ProfileTabs';
import { DriftingLetters } from './DriftingLetters';
import { NoticePhoto } from './NoticePhoto';
import { TwoSides, type Stays } from './TwoSides';

/** 趣味から制作への影響を聞く問い。設計の考えを答えるほかの問いとは違い、ところどころ塗る */
const HOBBY_QUESTIONS = 8;

/** 自己紹介と、「尋ね人」を見せておく長さ（秒）。明かりがある間は、見間違いかと思うくらいの短さで、まれにのぞかせる */
const INTRO: Stays = {
  lit: { first: [7, 11], own: [40, 70], other: [1.8, 2.6] },
  uneasy: { first: [4, 6], own: [7, 11], other: [3, 5] },
  out: { own: [12, 20], other: [10, 15] },
};
/** ほかのタブ。割れるまでは、いつもの文章だけにする */
const TABS: Stays = { lit: null, uneasy: null, out: INTRO.out };

/** これだけ開いていたら、読んだとみなす */
const READ_MS = 5000;
/** この紙を、前に一度読んでいるか。ページを読み込み直すまで覚えておく */
let noticeRead = false;

/** 今日の日付。探されているのが、読んでいる本人になる */
const today = (locale: Locale) => new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date());

/**
 * 里版の自己紹介と同じ画面。文章と写真は、ときどき「尋ね人」に入れ替わる（content/omote/otherside/）。
 * 「尋ね人」を読んだ人がもう一度開くと、塗られていた日付と場所に、読んでいる人のことが書いてある。
 */
const MissingPanel: FC<{ locale: Locale }> = ({ locale }) => {
  const t = MISSING_COPY;
  const own = ownContent(locale);
  const visitor = readVisitor();
  const { witness } = VISITOR_TALK[locale];
  // 開いている途中では変えない。
  const [again] = useState(noticeRead);
  useEffect(() => {
    const timer = window.setTimeout(() => { noticeRead = true; }, READ_MS);
    return () => window.clearTimeout(timer);
  }, []);
  /** 「尋ね人」のときだけ見える行 */
  const lost = (key: string, label: string, value: string) => ({ key, label, value, missing: false, className: 'omote-only-other' });
  return (
    <IntroPanel locale={locale} content={{
      ...own,
      photo: <NoticePhoto alt={t.photo[locale]} />,
      rows: [...getProfileRows(locale),
        lost('since', t.since[locale], again ? today(locale) : '█'.repeat(8)),
        lost('last-seen', t.lastSeen[locale], again ? t.here[locale] : '█'.repeat(10)),
        // うさぎに名乗った人は、この紙にも名前が残っている。
        ...(visitor.name ? [lost('witness', witness.label, witness.value(visitor))] : [])],
      sections: own.sections.map(({ heading, body }) => ({ heading, body: { ...body, [locale]: hideName(body[locale]) } })),
      mask: (text, seed) => redact(text, 0.5, seed),
    }} />
  );
};

/** 表版の自己紹介ページ。タブも里版と同じ。設計の考えとスキルはそのまま、プレイ履歴は鍵がかかっている */
export const ProfileSheet: FC<{
  initialTopic: ProfileTopic; locale: Locale; backLabel: string; onBack: () => void;
  /** タブを切り替えた */
  onTopic?: (topic: ProfileTopic) => void;
  /** 「尋ね人」が見えた */
  onNotice?: () => void;
  whisper?: Whisper;
}> = ({ initialTopic, locale, backLabel, onBack, onTopic, onNotice, whisper }) => {
  const [topic, setTopic] = useState(initialTopic);
  const [noticed, setNoticed] = useState(false);
  const intro = topic === 'intro';
  const dark = useContext(LampContext) === 'out';
  // うさぎが「尋ね人」の話をするのは、それが見えてからにする。
  useWhisperIn(intro && noticed ? 'poster' : null, whisper);

  return (
    <>
      <DriftingLetters />
      {/* 割れた瞬間、暗闇が明けると「尋ね人」になっている */}
      <TwoSides words={profileOtherWords(locale)} page={topic} startOther={intro && dark} stays={intro ? INTRO : TABS}
        onOther={() => { if (intro) { setNoticed(true); onNotice?.(); } }}>
        <SubPageFrame backLabel={backLabel} onBack={onBack} tag="CHAPTER 01 // PROFILE" title={PROFILE_COPY[locale].detailHeading}>
          <ProfileTabs locale={locale} topic={topic} shut="playlog" onSelect={(next) => { setTopic(next); onTopic?.(next); }}>
            {intro && <MissingPanel locale={locale} />}
            {topic === 'qa' && <QAPanel locale={locale} mask={(answer, idx) => (idx < HOBBY_QUESTIONS ? answer : redact(answer, 0.45, idx))} />}
            {topic === 'skills' && <SkillsPanel locale={locale} />}
          </ProfileTabs>
        </SubPageFrame>
      </TwoSides>
    </>
  );
};
