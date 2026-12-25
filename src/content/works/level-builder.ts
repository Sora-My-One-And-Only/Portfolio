import type { ProjectSpec } from './types';

export const LEVEL_BUILDER: ProjectSpec = {
  id: 'level-builder',
  code: 'LEVEL BUILDER',
  span: 'normal',
  image: new URL('../../assets/illustrations/level-design.jpg', import.meta.url).href,
  focus: '50% 50%',
  roleTag: {
    ja: 'レベル設計ツール',
    zh: '关卡设计工具',
    en: 'Level design tool',
  },
  role: {
    ja: '個人開発。企画から実装まで、すべて担当しました。',
    zh: '独立开发，从策划到编程都由自己完成。',
    en: 'Solo project, from planning to code.',
  },
  engineTag: 'Three.js / Web',
  year: '2026',
  title: {
    ja: 'Level Builder',
    zh: 'Level Builder',
    en: 'Level Builder',
  },
  summary: {
    ja: 'ブラウザ上でステージを仮組みし、視界とジャンプの届く距離をその場で検証できるツール。',
    zh: '在浏览器中搭建关卡白盒，当场验证视野和跳跃距离的工具。',
    en: 'A browser tool for blocking out levels and checking sightlines and jump distances on the spot.',
  },
  designIntent: {
    ja: '仮組みの段階で何度も確かめるのは、「次の足場が見えるか」と「そこまで跳べるか」です。作る作業と試す作業を同じ画面にまとめ、問題が見つかったらすぐ直せるようにしました。',
    zh: '搭白盒时，最需要反复确认两件事：玩家能不能看到下一个落脚点，能不能跳过去。这个工具把搭建和试玩放在一起，发现问题马上就能改。',
    en: 'When blocking out a level, two things need constant checking: can the player see the next foothold, and can they reach it? This tool keeps building and testing in one place, so problems can be fixed right away.',
  },
  keyMechanics: {
    ja: [
      '三つの画面に同じステージを表示し、別々の角度から確認できる。',
      'プレイヤーの視界とジャンプの軌道を可視化する。',
      'ブラウザ上でそのまま歩いて検証し、Unity C#、glTF、OBJに書き出せる。',
    ],
    zh: [
      '三个视图同步显示同一个关卡，方便从不同角度检查。',
      '把玩家的视野范围和跳跃轨迹直接画出来。',
      '可以在浏览器里直接试玩，完成后导出为 Unity C#、glTF 或 OBJ。',
    ],
    en: [
      'Three synced views show the same level from different angles.',
      'Player sightlines and jump arcs are drawn in the scene.',
      'Walk through the level in the browser, then export to Unity C#, glTF or OBJ.',
    ],
  },
  metrics: [
    {
      label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
      value: {
        ja: 'レベル設計ツール',
        zh: '关卡白盒设计工具',
        en: 'Level Design Tool',
      },
    },
    {
      label: { ja: '対応機種', zh: '对应平台', en: 'Platform' },
      value: {
        ja: 'Web ブラウザ',
        zh: 'Web 浏览器',
        en: 'Web Browser',
      },
    },
    {
      label: { ja: 'プレイ人数', zh: '游玩人数', en: 'Players' },
      value: {
        ja: '単体ツール',
        zh: '单人工具',
        en: 'Solo Tool',
      },
    },
    {
      label: { ja: '制作形態', zh: '制作形式', en: 'Format' },
      value: {
        ja: '個人制作（公開中）',
        zh: '个人开发（在线可用）',
        en: 'Solo Build (Live)',
      },
    },
  ],
  spellCommands: [],
  repoName: 'Level-Builder',
  playUrl: 'https://sora-my-one-and-only.github.io/Level-Builder/',
};
