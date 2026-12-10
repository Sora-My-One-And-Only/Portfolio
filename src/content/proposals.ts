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
    { ja: 'ゲームコンセプト', zh: '游戏核心概念', en: 'Game Concept' },
    { ja: 'ゲーム概要', zh: '游戏概要', en: 'Game Overview' },
    { ja: 'ゲームの流れ', zh: '游戏流程', en: 'Gameplay Flow' },
    { ja: 'バトル概要', zh: '战斗系统概要', en: 'Combat Overview' },
    { ja: '基本操作', zh: '基础操作', en: 'Core Controls' },
    { ja: '詠唱から発動まで', zh: '从咏唱到施法', en: 'From Incantation to Cast' },
    { ja: '精密詠唱とは？', zh: '什么是精准咏唱？', en: 'What Is Precision Casting?' },
    { ja: '精密詠唱の実例', zh: '精准咏唱实例：炼狱星坠', en: 'Precision Cast Example' },
    { ja: '魔法の使い分け', zh: '魔法定位与分工', en: 'Spell Roles & Usage' },
    { ja: '属性ごとの状態異常', zh: '四属性异常状态', en: 'Elemental Status Effects' },
    { ja: '属性の連携', zh: '属性连锁反应', en: 'Elemental Synergies' },
    { ja: '全24魔法 コマンド一覧', zh: '全 24 种魔法指令一览', en: 'All 24 Spell Commands' },
    { ja: 'バトル画面イメージ', zh: '战斗实机画面示意', en: 'Combat Screen Mockup' },
    { ja: '世界観', zh: '世界观设定', en: 'World & Story' },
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
