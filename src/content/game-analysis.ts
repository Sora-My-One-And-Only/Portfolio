import type { Locale } from './interface-copy';
import type { GameAnalysis } from './analysis/types';
import { RESIDENT_EVIL_DDA } from './analysis/resident-evil-dda';
import { ZELDA_OPENWORLD } from './analysis/zelda-openworld';
import { DEATH_STRANDING } from './analysis/death-stranding';
import { OUTER_WILDS } from './analysis/outer-wilds';
import { ELDEN_RING_DUNGEONS } from './analysis/elden-ring-dungeons';
import { ONIMUSHA_COMBAT } from './analysis/onimusha-combat';
import { FF16_REVIEW } from './analysis/ff16-review';
import { FF15_REVIEW } from './analysis/ff15-review';
import { GRANBLUE_RELINK } from './analysis/granblue-relink';
import { TLOU_PART1 } from './analysis/tlou-part1';
import { TLOU_PART2 } from './analysis/tlou-part2';
import { ANIMAL_WELL } from './analysis/animal-well';

export type { AnalysisBlock, GameAnalysis, LocalizedText } from './analysis/types';

export const GAME_ANALYSES: GameAnalysis[] = [
  RESIDENT_EVIL_DDA,
  ZELDA_OPENWORLD,
  DEATH_STRANDING,
  OUTER_WILDS,
  ELDEN_RING_DUNGEONS,
  ONIMUSHA_COMBAT,
  FF16_REVIEW,
  FF15_REVIEW,
  GRANBLUE_RELINK,
  TLOU_PART1,
  TLOU_PART2,
  ANIMAL_WELL,
];

export const ANALYSIS_COPY: Record<
  Locale,
  {
    chapter: string;
    title: string;
    lead: string;
    readAll: string;
    /** トップページに載せきれなかった記事の数の案内 */
    moreNote: (rest: number) => string;
    pageTag: string;
    pageTitle: string;
    pageLead: string;
    allPosts: string;
    prevPost: string;
    nextPost: string;
    closeZoom: string;
    back: string;
  }
> = {
  ja: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: 'ゲーム分析・研究',
    lead: '遊んだゲームの感想と、システムやレベルデザインの分析メモです。',
    readAll: '記事をすべて読む',
    moreNote: (rest) => `ほか ${rest} 本の記事は記事一覧で読めます`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: 'ゲーム分析・研究',
    pageLead: '遊んで心に残ったゲームについて、感想と設計メモを気ままに書いています。',
    allPosts: '記事一覧',
    prevPost: '前の記事',
    nextPost: '次の記事',
    closeZoom: '閉じる',
    back: 'トップへ戻る',
  },
  zh: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: '游戏分析研究',
    lead: '平时打完游戏写下来的玩后感，以及顺手拆开的机制和关卡笔记。',
    readAll: '阅读全部文章',
    moreNote: (rest) => `另有 ${rest} 篇文章，可在全部文章中阅读`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: '游戏分析研究',
    pageLead: '打完游戏后写下的杂谈与拆解，聊聊那些让人念念不忘的设计。',
    allPosts: '全部文章',
    prevPost: '上一篇',
    nextPost: '下一篇',
    closeZoom: '关闭',
    back: '返回首页',
  },
  en: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: 'Game Analysis',
    lead: 'Play impressions and design breakdowns written after finishing games I care about.',
    readAll: 'Read all articles',
    moreNote: (rest) => `${rest} more ${rest === 1 ? 'article' : 'articles'} in the full list`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: 'Game Analysis',
    pageLead: 'Play impressions and design notes on the games that stuck with me.',
    allPosts: 'All articles',
    prevPost: 'Previous',
    nextPost: 'Next',
    closeZoom: 'Close',
    back: 'Back to portfolio',
  },
};
