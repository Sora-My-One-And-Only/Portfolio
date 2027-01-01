import { compactGraphics } from '../lib/graphics';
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

const articles: GameAnalysis[] = [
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

// 一覧のサムネイルは scripts/compact-cards.mjs で絵の比率を保ったまま作る。
export const GAME_ANALYSES: GameAnalysis[] = compactGraphics()
  ? articles.map(one => one.cover.startsWith('analysis/hero-')
    ? { ...one, fullCover: one.cover, cover: one.cover.replace('analysis/', 'analysis/thumbs/') }
    : one)
  : articles;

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
    prevPost: string;
    nextPost: string;
    closeZoom: string;
    /** 画像の出どころ。うしろに権利者の表示が続く */
    imageSource: (game: string) => string;
  }
> = {
  ja: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: 'ゲーム分析・研究',
    lead: '遊んだゲームを、システム、レベル、物語の面から分析しています。',
    readAll: '記事をすべて読む',
    moreNote: (rest) => `ほかの ${rest} 本は、記事一覧にあります`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: 'ゲーム分析・研究',
    pageLead: '遊び込んだゲームを取り上げ、面白さの理由と惜しい点を設計の面から考えています。',
    prevPost: '前の記事',
    nextPost: '次の記事',
    closeZoom: '閉じる',
    imageSource: (game) => `画像の出典：『${game}』`,
  },
  zh: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: '游戏分析研究',
    lead: '从系统、关卡和叙事的角度，分析我玩过的游戏。',
    readAll: '看全部文章',
    moreNote: (rest) => `还有 ${rest} 篇，在全部文章里`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: '游戏分析研究',
    pageLead: '挑一些玩得比较深入的游戏，从设计的角度分析它们为什么好玩，又有哪些遗憾。',
    prevPost: '上一篇',
    nextPost: '下一篇',
    closeZoom: '关闭',
    imageSource: (game) => `图片出处：《${game}》`,
  },
  en: {
    chapter: 'CHAPTER 03 // ANALYSIS',
    title: 'Game Analysis',
    lead: 'Games I’ve played, analyzed through their systems, levels and storytelling.',
    readAll: 'Read all articles',
    moreNote: (rest) => `${rest} more ${rest === 1 ? 'article' : 'articles'} in the full list`,
    pageTag: 'ANALYSIS BLOG',
    pageTitle: 'Game Analysis',
    pageLead: 'Games I’ve spent real time with: why they work, and where they fall short, from a design point of view.',
    prevPost: 'Previous',
    nextPost: 'Next',
    closeZoom: 'Close',
    imageSource: (game) => `Image: ${game}.`,
  },
};
