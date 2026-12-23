import type { Locale } from '../interface-copy';

export const PLAY_COPY = {
  ja: {
    play: 'ブラウザで遊ぶ',
    newTab: '新しいタブで開く',
    soon: 'ブラウザ版は準備中です',
    role: '担当したこと',
    pdfSection: '企画書 PDF',
    openPdf: '新しいタブで開く',
    downloadPdf: 'PDFをダウンロード',
    readProposal: (pages: number) => `企画書を読む（${pages}P）`,
  },
  zh: {
    play: '在浏览器里玩',
    newTab: '在新标签页打开',
    soon: '网页版制作中',
    role: '我负责的部分',
    pdfSection: '企划书 PDF',
    openPdf: '新标签页打开',
    downloadPdf: '下载 PDF',
    readProposal: (pages: number) => `看企划书（${pages} 页）`,
  },
  en: {
    play: 'Play in browser',
    newTab: 'Open in new tab',
    soon: 'Browser build coming soon',
    role: 'What I did',
    pdfSection: 'Proposal PDF',
    openPdf: 'Open in new tab',
    downloadPdf: 'Download PDF',
    readProposal: (pages: number) => `Read proposal (${pages}P)`,
  },
};

export const ALL_WORKS_COPY: Record<
  Locale,
  {
    tag: string;
    title: string;
    lead: string;
    back: string;
    openSpec: string;
    playNow: string;
    proposal: string;
    count: (n: number) => string;
  }
> = {
  ja: {
    tag: 'WORKS ARCHIVE',
    title: '作品一覧',
    lead: '企画書、チーム制作、自作ツールの一覧です。',
    back: 'トップへ戻る',
    openSpec: '作品詳細を見る',
    playNow: 'ブラウザで遊ぶ',
    proposal: '企画書 PDF',
    count: (n) => `全 ${n} 作品`,
  },
  zh: {
    tag: 'WORKS ARCHIVE',
    title: '全部作品',
    lead: '企划书、团队作品，以及自己开发的工具。',
    back: '返回首页',
    openSpec: '查看作品详情',
    playNow: '在浏览器里玩',
    proposal: '企划书 PDF',
    count: (n) => `共 ${n} 件作品`,
  },
  en: {
    tag: 'WORKS ARCHIVE',
    title: 'All Works',
    lead: 'Proposals, team projects and tools I built.',
    back: 'Back to portfolio',
    openSpec: 'View work details',
    playNow: 'Play in browser',
    proposal: 'Proposal PDF',
    count: (n) => `${n} works total`,
  },
};

export const DESIGN_COPY = {
  ja: {
    overview: '設計意図と仕組み',
    commands: '魔法コマンド',
    intent: '設計意図',
    mechanics: '仕組み',
    spell: '魔法',
    command: 'コマンド',
    element: '属性',
  },
  zh: {
    overview: '设计意图与机制',
    commands: '魔法指令',
    intent: '设计意图',
    mechanics: '核心机制',
    spell: '魔法',
    command: '指令',
    element: '属性',
  },
  en: {
    overview: 'Design Intent & Mechanics',
    commands: 'Spell Commands',
    intent: 'DESIGN INTENT',
    mechanics: 'MECHANICS',
    spell: 'Spell',
    command: 'Command',
    element: 'Element',
  },
};
