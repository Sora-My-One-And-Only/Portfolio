import type { ProjectSpec } from './types';

export const SUNDERPLATE: ProjectSpec = {
  id: 'sunderplate',
  code: 'SUNDERPLATE',
  span: 'normal',
  image: new URL('../../assets/illustrations/sunderplate.jpg', import.meta.url).href,
  roleTag: {
    ja: 'ゲーム企画書・個人企画',
    zh: '游戏企划书 · 个人企划',
    en: 'Game Proposal · Solo',
  },
  role: {
    ja: '個人企画。六方向の攻防、二段階の部位破壊、フェイントを設計し、試作で先に検証すべき項目までまとめました。',
    zh: '独立企划。设计了六方向攻防、两段式部位破坏和虚招，并整理出原型阶段需要优先验证的内容。',
    en: 'Solo proposal. I designed six-direction combat, two-step limb damage and feints, and listed what a prototype should test first.',
  },
  engineTag: 'PC / Console',
  year: '2026',
  title: {
    ja: 'SUNDERPLATE｜サンダープレート',
    zh: 'SUNDERPLATE',
    en: 'SUNDERPLATE',
  },
  summary: {
    ja: '一人称視点の1対1剣盾アクション。鎧を砕き、腕を傷つけ、相手の戦い方を崩してから急所を狙う。',
    zh: '第一人称 1 对 1 剑盾对决。击碎铠甲、打伤手臂，瓦解对手的打法，再攻击要害。',
    en: 'A first-person, one-on-one sword-and-shield duel. Shatter armor, wound the arms, take apart how the enemy fights, then go for the kill.',
  },
  designIntent: {
    ja: '1対1の対戦は、HPの削り合いになりがちです。そこで、一撃ごとに戦況が変わるようにしました。どの部位を傷つけたかで、相手の動きも自分の攻め筋も変わります。フェイントはスタミナを使い、隙も生まれるため、使うかどうかの判断そのものが駆け引きになります。',
    zh: '一对一的战斗很容易变成互相消耗血量。我希望每次命中都能改变局面：伤到不同的部位，对手的动作和自己的进攻路线都会跟着变。虚招要消耗耐力，还会露出破绽，用不用它本身就是一次博弈。',
    en: 'One-on-one fights easily turn into trading HP. I wanted every hit to change the situation: which part you wound affects both how the enemy moves and how you attack next. Feints cost stamina and leave an opening, so deciding whether to use one is part of the duel.',
  },
  keyMechanics: {
    ja: [
      '攻撃は頭・両腕・両脚・胴の六方向。右スティックで狙い、守りも方向で合わせる。振り出す前にL2を押すと攻撃を止め、フェイントにできる。',
      '部位破壊は二段階。まず鎧を砕き、露出した部位をもう一度攻める。剣の腕を傷つければ攻撃が遅く弱くなり、盾の腕なら守れる範囲が狭まり、脚なら動きが鈍る。頭と胴は大ダメージになる。',
      '戦闘前に、部位ごとに軽・中・重の鎧を選ぶ。重いほど硬いが、動きは遅くなる。敵は傷を盾でかばうため、そこへ意識を引きつけて別の部位を狙える。',
    ],
    zh: [
      '攻击分六个方向，对应头、双臂、双腿和躯干，用右摇杆选择，按住 L1 可以重点防守一个方向。出手前按 L2 能收招，变成虚招，但会消耗耐力，也不能连续使用。',
      '部位破坏分两段：先击碎铠甲，再攻击露出的部位。持剑的手受伤，攻击会变慢变弱；持盾的手受伤，防守范围会缩小；腿部受伤，移动和闪避都会变慢。头和躯干则会受到大量伤害。',
      '战前可以为每个部位选择轻、中、重甲，越重越耐打，行动也越慢。敌人会用盾护住伤处，可以先用虚招引开盾牌，再攻击其他部位。',
    ],
    en: [
      'Attacks go in six directions: head, both arms, both legs and torso. Aim with the right stick, and hold L1 to focus your guard on one direction. Press L2 before the swing to cancel it into a feint, which costs stamina and can’t be used twice in a row.',
      'Limb damage takes two steps: shatter the armor, then hit the exposed part. A wounded sword arm attacks slower and weaker, a wounded shield arm covers less, and wounded legs slow movement and dodges. Head and torso hits deal heavy damage.',
      'Before the fight, pick light, medium or heavy armor for each part. Heavier armor protects more but slows you down. Enemies shield their wounds, so you can bait the shield with a feint and strike elsewhere.',
    ],
  },
  metrics: [
    {
      label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
      value: {
        ja: '一人称・1対1 剣盾アクション',
        zh: '第一人称 1v1 冷兵器决斗',
        en: 'FP 1v1 Melee Duel',
      },
    },
    {
      label: { ja: '対応機種', zh: '对应平台', en: 'Platform' },
      value: {
        ja: 'PC / コンソール',
        zh: 'PC / 主机',
        en: 'PC / Console',
      },
    },
    {
      label: { ja: 'プレイ人数', zh: '游玩人数', en: 'Players' },
      value: {
        ja: '1人（対AI）',
        zh: '1 人（对战 AI）',
        en: '1 Player (vs AI)',
      },
    },
    {
      label: { ja: '制作形態', zh: '制作形式', en: 'Format' },
      value: {
        ja: '個人企画書',
        zh: '个人游戏企划书',
        en: 'Solo Game Proposal',
      },
    },
  ],
  spellCommands: [],
  repoName: '',
  proposalPdf: {
    url: './proposals/SUNDERPLATE_企画書.pdf',
    title: 'SUNDERPLATE 企画書',
    fileName: 'SUNDERPLATE 企画書.pdf',
  },
};
