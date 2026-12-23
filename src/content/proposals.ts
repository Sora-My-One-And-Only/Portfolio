import type { Locale } from './interface-copy';
import pageManifest from './generated/proposal-pages.json';

type Text = Record<Locale, string>;

export interface ProposalPageItem {
  page: number;
  src: string;
  title: Text;
}

export interface ProposalDeck {
  width: number;
  height: number;
  pages: ProposalPageItem[];
}

type RawManifest = Record<string, { width: number; height: number; pages: string[] }>;

const MANIFEST = pageManifest as RawManifest;

/** 各企画書のページごとの目次（日本語・中国語・英語） */
const PROPOSAL_PAGE_TITLES: Record<string, Text[]> = {
  'arcane-chronicle': [
    { ja: '表紙｜ARCANE CHRONICLE', zh: '封面｜ARCANE CHRONICLE', en: 'Cover — ARCANE CHRONICLE' },
    { ja: 'ゲームコンセプト', zh: '游戏概念', en: 'Game Concept' },
    { ja: 'ゲーム概要', zh: '游戏概要', en: 'Game Overview' },
    { ja: '戦闘画面', zh: '战斗画面', en: 'Combat Screen' },
    { ja: '基本操作と詠唱方法', zh: '基础操作与咏唱方法', en: 'Controls & Casting' },
    { ja: '詠唱の流れと3段階', zh: '咏唱流程与三个阶段', en: 'Casting Flow & Three Stages' },
    { ja: '詠唱中の回避と発射', zh: '咏唱中的闪避与发射', en: 'Dodging & Firing Mid-Chant' },
    { ja: '剣でMPを稼ぎ、魔法を放つ', zh: '用剑攒 MP，再放魔法', en: 'Sword for MP, Then Magic' },
    { ja: '敵に応じた魔法の使い分け', zh: '针对不同敌人的魔法', en: 'Spells for Each Enemy' },
    { ja: '属性を活かした戦術', zh: '利用属性的战术', en: 'Elemental Tactics' },
    { ja: '防御魔法と移動魔法', zh: '防御魔法与移动魔法', en: 'Defense & Movement Spells' },
    { ja: '通常詠唱と精密詠唱', zh: '普通咏唱与精准咏唱', en: 'Normal vs. Precision Casting' },
    { ja: '専用演出「FULL PERFECT」', zh: '专用演出“FULL PERFECT”', en: 'The FULL PERFECT Finish' },
    { ja: 'まとめ', zh: '总结', en: 'Summary' },
  ],
  sunderplate: [
    { ja: '表紙｜SUNDERPLATE', zh: '封面｜SUNDERPLATE', en: 'Cover — SUNDERPLATE' },
    { ja: 'コンセプト', zh: '核心概念', en: 'Core Concept' },
    { ja: 'ゲーム概要', zh: '游戏概要', en: 'Game Overview' },
    { ja: '世界観と闘技場', zh: '世界观与斗技场', en: 'World & Arena' },
    { ja: '画面イメージ', zh: '实机画面示意', en: 'In-Game Mockup' },
    { ja: 'ゲームの流れ', zh: '游戏流程', en: 'Gameplay Loop' },
    { ja: '六方向攻防と操作', zh: '六方向攻防与操作', en: '6-Direction Combat & Controls' },
    { ja: '破甲と部位損傷', zh: '破甲与部位受损', en: 'Armor Break & Limb Damage' },
    { ja: '実戦シナリオ', zh: '实战博弈场景', en: 'Combat Scenario' },
    { ja: '戦術選択と装備構築', zh: '战术选择与分部位配装', en: 'Tactics & Armor Loadouts' },
    { ja: 'まとめ', zh: '总结', en: 'Summary' },
    { ja: '巻末', zh: '致谢', en: 'Closing' },
  ],
  'destiny-breaker': [
    { ja: '表紙｜DESTINY BREAKER', zh: '封面｜DESTINY BREAKER', en: 'Cover — DESTINY BREAKER' },
    { ja: 'コンセプト', zh: '核心概念', en: 'Core Concept' },
    { ja: 'ゲーム概要', zh: '游戏概要', en: 'Game Overview' },
    { ja: '世界観・主人公', zh: '世界观与主角', en: 'World & Protagonist' },
    { ja: '画面イメージ', zh: '实机画面示意', en: 'In-Game Mockup' },
    { ja: 'ゲームの流れ', zh: '游戏流程', en: 'Gameplay Flow' },
    { ja: 'タロット手札', zh: '塔罗手牌构筑', en: 'Tarot Hand System' },
    { ja: 'ダイス賭け', zh: '骰子押注与改命', en: 'Dice Wagers & Loaded Odds' },
    { ja: 'プレイ体験', zh: '实机游玩体验', en: 'Play Experience' },
    { ja: '敵とボス', zh: '敌人与命运神 Boss', en: 'Enemies & Fate God Bosses' },
    { ja: 'まとめ', zh: '总结', en: 'Summary' },
    { ja: '巻末', zh: '致谢', en: 'Closing' },
  ],
};

export function getProposalDeck(projectId: string): ProposalDeck | null {
  const entry = MANIFEST[projectId];
  if (!entry || entry.pages.length === 0) return null;

  const titles = PROPOSAL_PAGE_TITLES[projectId] ?? [];
  return {
    width: entry.width,
    height: entry.height,
    pages: entry.pages.map((src, i) => ({
      page: i + 1,
      src,
      title: titles[i] ?? {
        ja: `ページ ${i + 1}`,
        zh: `第 ${i + 1} 页`,
        en: `Page ${i + 1}`,
      },
    })),
  };
}
