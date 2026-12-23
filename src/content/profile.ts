import type { Locale } from './interface-copy';

export type ProfileTopic = 'intro' | 'qa' | 'playlog' | 'skills';

export const PROFILE_COPY: Record<
  Locale,
  {
    cards: Record<ProfileTopic, { code: string; title: string; lead: string }>;
    openCard: string;
    detailHeading: string;
    back: string;
    totalHours: string;
    playedGames: string;
    completed: string;
    syncedFrom: string;
    shownNote: (top: number, total: number) => string;
    sortLabel: string;
    sortHours: string;
    sortTrophies: string;
    hoursUnit: string;
    gamesCount: string;
    designSkills: string;
    toolSkills: string;
    interests: string;
    favoriteGames: string;
    strengths: string;
    weaknesses: string;
  }
> = {
  ja: {
    cards: {
      intro: { code: 'ABOUT', title: '自己紹介', lead: 'きっかけ・趣味・長所と短所' },
      qa: { code: 'Q&A', title: '自問自答', lead: 'ゲーム作りや自分のことについての、自分への質問です。' },
      playlog: { code: 'PLAY LOG', title: 'プレイ履歴', lead: 'これまで遊んだゲームと、取った実績。' },
      skills: { code: 'SKILLS', title: 'スキル', lead: 'できることと、ふだん使っているツール。' },
    },
    openCard: '詳しく見る',
    detailHeading: 'プロフィール',
    back: 'トップへ戻る',
    totalHours: '合計プレイ時間',
    playedGames: '遊んだ作品',
    completed: 'コンプリート',
    syncedFrom: '自動取得',
    shownNote: (top, total) => `上位 ${top} タイトルを表示（合計は全 ${total} タイトル）`,
    sortLabel: '並び替え',
    sortHours: 'プレイ時間',
    sortTrophies: 'トロフィー',
    hoursUnit: '時間',
    gamesCount: 'タイトル',
    designSkills: 'できること',
    toolSkills: 'ふだん使っているツール',
    interests: '趣味',
    favoriteGames: '好きなゲーム BEST 10',
    strengths: '長所',
    weaknesses: '短所と、気をつけていること',
  },
  zh: {
    cards: {
      intro: { code: 'ABOUT', title: '个人介绍', lead: '为什么做游戏、平时喜欢什么、长处和短处' },
      qa: { code: 'Q&A', title: '自问自答', lead: '问自己的一些问题，关于做游戏，也关于自己。' },
      playlog: { code: 'PLAY LOG', title: '游玩履历', lead: '玩过的游戏，还有拿到的成就。' },
      skills: { code: 'SKILLS', title: '技能', lead: '会做什么，平时用什么工具。' },
    },
    openCard: '查看详情',
    detailHeading: '个人档案',
    back: '返回首页',
    totalHours: '总游玩时间',
    playedGames: '玩过的作品',
    completed: '全成就',
    syncedFrom: '自动同步',
    shownNote: (top, total) => `这里列了前 ${top} 款，合计是全部 ${total} 款加起来的`,
    sortLabel: '排序',
    sortHours: '游玩时长',
    sortTrophies: '奖杯',
    hoursUnit: '小时',
    gamesCount: '部作品',
    designSkills: '会做的事',
    toolSkills: '平时用的工具',
    interests: '兴趣爱好',
    favoriteGames: '喜欢的游戏 BEST 10',
    strengths: '长处',
    weaknesses: '短处，还有我怎么改',
  },
  en: {
    cards: {
      intro: { code: 'ABOUT', title: 'About Me', lead: 'Why I make games, what I like, and what I’m good and bad at' },
      qa: { code: 'Q&A', title: 'Self Q&A', lead: 'Questions to myself, about making games and about me.' },
      playlog: { code: 'PLAY LOG', title: 'Play History', lead: 'Games I’ve played and achievements I’ve earned.' },
      skills: { code: 'SKILLS', title: 'Skills', lead: 'What I can do and the tools I use.' },
    },
    openCard: 'View details',
    detailHeading: 'Profile',
    back: 'Back to portfolio',
    totalHours: 'Total play time',
    playedGames: 'Games played',
    completed: 'Completed',
    syncedFrom: 'Synced',
    shownNote: (top, total) => `These are the top ${top}. The totals count all ${total}.`,
    sortLabel: 'Sort by',
    sortHours: 'Play time',
    sortTrophies: 'Trophies',
    hoursUnit: 'h',
    gamesCount: 'games',
    designSkills: 'What I can do',
    toolSkills: 'Tools I use',
    interests: 'Interests',
    favoriteGames: 'Favorite games — Best 10',
    strengths: 'Strengths',
    weaknesses: 'Weaknesses, and what I do about them',
  },
};

export const PROFILE_TOPICS: ProfileTopic[] = ['intro', 'qa', 'playlog', 'skills'];
