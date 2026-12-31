import type { Locale } from '../interface-copy';

type Text = Record<Locale, string>;

/** 表紙の帯。数は、実物の数から組み立てる（作品や記事を足しても、書き直さない） */
export const OBI_COUNTS: Record<Locale, (plans: number, tools: number, articles: number) => string> = {
  ja: (plans, tools, articles) => `企画書${plans}本、自作ツール${tools}本、ゲーム分析${articles}本`,
  zh: (plans, tools, articles) => `${plans} 份游戏企划，${tools} 个自制工具，${articles} 篇游戏分析`,
  en: (plans, tools, articles) => `${plans} game proposals, ${tools} tools, ${articles} game analyses`,
};
export const CONTENTS: Text = { ja: '目次', zh: '目录', en: 'Contents' };

/** 最後のページの奥付。書くのは、事実だけ */
export const COLOPHON: { title: Text; rows: { label: Text; value: Text }[] } = {
  title: { ja: '奥付', zh: '版权页', en: 'Colophon' },
  rows: [
    {
      label: { ja: 'サイト', zh: '网页', en: 'Site' },
      value: { ja: 'React、TypeScript、Vite', zh: 'React、TypeScript、Vite', en: 'React, TypeScript, Vite' },
    },
    {
      label: { ja: '3D', zh: '三维', en: '3D' },
      value: { ja: 'Blender、Three.js', zh: 'Blender、Three.js', en: 'Blender, Three.js' },
    },
    {
      label: { ja: '書体', zh: '字体', en: 'Typefaces' },
      value: { ja: 'Cormorant Garamond、Plus Jakarta Sans、Noto Serif JP、Noto Sans JP', zh: 'Cormorant Garamond、Plus Jakarta Sans、思源宋体、思源黑体', en: 'Cormorant Garamond, Plus Jakarta Sans' },
    },
    {
      // ARCANE CHRONICLE の企画書の表紙にある断り書き（本作のイラストはAI生成です）を、ここにも載せる
      label: { ja: '図版', zh: '图版', en: 'Artwork' },
      value: { ja: '3本の企画書から。『ARCANE CHRONICLE』のイラストはAI生成です', zh: '取自三份企划书。《ARCANE CHRONICLE》的插图由 AI 生成', en: 'From the three proposals. The ARCANE CHRONICLE illustrations are AI-generated' },
    },
  ],
};
