import type { ProjectSpec } from './types';

export const GS_PARTICLE_STUDIO: ProjectSpec = {
  id: 'gs-particle-studio',
  code: 'GS PARTICLE STUDIO',
  span: 'normal',
  image: new URL('../../assets/illustrations/boss-behavior.jpg', import.meta.url).href,
  focus: '50% 50%',
  roleTag: {
    ja: 'エフェクト制作ツール',
    zh: '特效制作工具',
    en: 'Effects authoring tool',
  },
  role: {
    ja: '個人開発。エフェクトの編集ツールと、ゲーム内で再生するプログラムの両方を作りました。',
    zh: '独立开发，包括特效编辑器和游戏内的播放程序。',
    en: 'Solo project. I built both the effect editor and the in-game player.',
  },
  engineTag: 'VFX / Tool',
  year: '2026',
  title: {
    ja: 'GSParticleStudio',
    zh: 'GSParticleStudio',
    en: 'GSParticleStudio',
  },
  summary: {
    ja: 'レイヤーを組み合わせて、魔法のエフェクトを作るツール。',
    zh: '用图层组合来制作魔法特效的工具。',
    en: 'A tool for building spell effects out of layers.',
  },
  designIntent: {
    ja: '魔法のエフェクトは、発生から消えるまで形が変わり続けるため、全体をまとめて調整するのは困難です。そこでレイヤーに分け、一つずつ調整できるようにしました。',
    zh: '魔法特效从出现到消散一直在变化，整体调整很难控制。所以我把它拆成图层，每一层都能单独调整。',
    en: 'A spell effect keeps changing from start to finish, which makes it hard to adjust as a whole. So I split it into layers that can each be tuned on their own.',
  },
  keyMechanics: {
    ja: [
      '一つのエフェクトを、複数のレイヤーに分けて作る。',
      'レイヤーを重ね合わせて、完成形にする。',
      '完成したエフェクトは、専用のプログラムで再生する。',
    ],
    zh: [
      '把一个特效拆成多个图层分别制作。',
      '叠加各个图层，合成完整的特效。',
      '完成后用配套的程序播放。',
    ],
    en: [
      'Build one effect as several separate layers.',
      'Stack the layers into the finished effect.',
      'Play it back with the dedicated player.',
    ],
  },
  metrics: [
    {
      label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
      value: {
        ja: 'エフェクト制作ツール',
        zh: '魔法粒子特效编辑器',
        en: 'VFX Particle Editor',
      },
    },
    {
      label: { ja: '対応機種', zh: '对应平台', en: 'Platform' },
      value: {
        ja: 'Windows PC',
        zh: 'Windows PC',
        en: 'Windows PC',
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
        ja: '個人制作ツール',
        zh: '个人开发工具',
        en: 'Solo Tool Build',
      },
    },
  ],
  spellCommands: [],
  repoName: '',
};
