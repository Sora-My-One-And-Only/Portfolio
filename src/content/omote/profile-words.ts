import type { Locale, LocalizedText as Text } from '../interface-copy';
import type { PersonalRow } from '../personal-rows';
import type { ProfileTopic } from '../profile';

/**
 * 表版の明かりが割れたあとの、自己紹介の項目名とカードの題名（明かりがある間は里版と同じ。hooks/useSurfaceWords.ts）。いなくなった人を捜している側の言い方にそろえる。
 * 応募先の人にも何の項目か分かるように、値（氏名・学校など）とカードの番号札（ABOUT・SKILLS など）は里版と同じものを出す。
 */

/** 個人情報の項目名（キーは content/personal-rows.ts と同じ） */
export const ROW_LABELS: Record<string, Text> = {
  name: { ja: '呼ばれていた名前', zh: '大家叫过的名字', en: 'The name we called' },
  school: { ja: '最後に通っていた場所', zh: '最后去上课的地方', en: 'Where classes were last attended' },
  faculty: { ja: 'そこで習っていたこと', zh: '在那里学的东西', en: 'What was being studied there' },
  year: { ja: '止まったままの学年', zh: '停在了几年级', en: 'The year it stopped at' },
  graduation: { ja: '卒業するはずの日', zh: '本该毕业的日子', en: 'When graduation should be' },
  email: { ja: 'まだ手紙が届く場所', zh: '信还能寄到的地方', en: 'Where letters still arrive' },
  role: { ja: 'なりたがっていたもの', zh: '一直想成为的人', en: 'What this person wanted to be' },
  'fact-0': { ja: 'なりたがっていたもの', zh: '一直想成为的人', en: 'What this person wanted to be' },
  'fact-1': { ja: '置いていった道具', zh: '没有带走的工具', en: 'Tools left behind' },
  'fact-2': { ja: '何度も話していたこと', zh: '反复说起的事', en: 'What came up again and again' },
};

export const missingRows = (rows: PersonalRow[], locale: Locale) =>
  rows.map(row => ({ ...row, label: ROW_LABELS[row.key]?.[locale] ?? row.label }));

export const PROFILE_WORDS: Record<Locale, {
  /** プレイ履歴のカードは説明の代わりにモザイクを出すので、lead は空にしておく */
  cards: Record<ProfileTopic, { title: string; lead: string }>;
  open: string;
  interests: string;
  favoriteGames: string;
  designSkills: string;
  toolSkills: string;
}> = {
  ja: {
    cards: {
      intro: { title: 'いなくなった人', lead: 'ゲームプランナーになりたいと話していました。思いつくと、まず小さく作って遊んでいました。……あの日までは。' },
      qa: { title: 'ひとりきりの問答', lead: '問いも答えも、同じ人の字です。' },
      playlog: { title: 'セーブが残るゲーム', lead: '' },
      skills: { title: 'この人にできること', lead: '得意な設計と、いつも使っていた道具。いまも夜になると、だれかが使った跡があります。' },
    },
    open: '開いてみる',
    interests: 'よくしていたこと',
    favoriteGames: '手放せなかったゲーム',
    designSkills: 'この人が得意だったこと',
    toolSkills: '夜のうちに使われている道具',
  },
  zh: {
    cards: {
      intro: { title: '不见了的人', lead: '说过想做游戏策划。一有点子，就先做个小东西出来玩。……直到那一天。' },
      qa: { title: '一个人的问答', lead: '问题和回答，都是同一个人的字迹。' },
      playlog: { title: '还留着存档的游戏', lead: '' },
      skills: { title: '这个人会做什么', lead: '擅长的设计，常用的工具。人不见了，可是工具每天晚上都有人用过。' },
    },
    open: '打开看看',
    interests: '以前常做的事',
    favoriteGames: '放不下的游戏',
    designSkills: '这个人擅长的设计',
    toolSkills: '晚上还有人在用的工具',
  },
  en: {
    cards: {
      intro: { title: 'The One Who Is Gone', lead: 'Wanted to be a game designer. With every idea, made something small and played it. ...Until that day.' },
      qa: { title: 'Talking to No One', lead: 'Questions and answers, all in the same handwriting.' },
      playlog: { title: 'Saves Still Here', lead: '' },
      skills: { title: 'What This Person Can Do', lead: 'Design strengths and everyday tools. The person is gone, but every night someone has been using them.' },
    },
    open: 'Open it',
    interests: 'What this person used to do',
    favoriteGames: 'Games never let go',
    designSkills: 'What this person was good at',
    toolSkills: 'Tools someone still uses at night',
  },
};
