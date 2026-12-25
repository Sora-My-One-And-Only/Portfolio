import type { ProjectSpec } from './types';

export const SUNDERPLATE: ProjectSpec = {
  id: 'sunderplate',
  code: 'SUNDERPLATE',
  span: 'normal',
  image: new URL('../../assets/illustrations/sunderplate.jpg', import.meta.url).href,
  focus: '100% 45%',
  roleTag: {
    ja: 'ゲーム企画書・個人企画',
    zh: '游戏企划书 · 个人企划',
    en: 'Game Proposal · Solo',
  },
  role: {
    ja: '一人で書いた企画書です。六方向の攻防、鎧を壊してから体を傷つける二段階のダメージ、フェイントを考えました。試作するときに、何から確かめるべきかも書いてあります。',
    zh: '独自完成的企划书。内容包括六个方向的攻防、先破甲再伤人的两段伤害，以及用来骗对手的虚招，也写了做原型时应该先试哪些部分。',
    en: 'A proposal I wrote on my own. It covers attacking and guarding in six directions, damage that breaks the armor first and the body second, and feints to fool the enemy. It also lists what a prototype should test first.',
  },
  engineTag: 'PC / Console',
  year: '2026',
  title: {
    ja: 'SUNDERPLATE｜サンダープレート',
    zh: 'SUNDERPLATE',
    en: 'SUNDERPLATE',
  },
  summary: {
    ja: '一人称視点で、剣と盾を持った相手と一対一で戦うゲーム。鎧を壊し、腕を傷つけ、思うように戦えなくしてから仕留める。',
    zh: '第一人称视角，和一个拿剑盾的对手单挑。先打碎铠甲，再打伤手臂，等他没法好好打了，再下最后一击。',
    en: 'A first-person duel against one opponent with a sword and shield. Break the armor, wound the arms, and finish them once they can no longer fight the way they want to.',
  },
  designIntent: {
    ja: '一対一の戦いは、お互いのHPを減らすだけになりがちです。そこで、一回当てるたびに何かが変わるようにしました。どこを傷つけたかで、相手の動きも、次に狙う場所も変わります。フェイントはスタミナを使いますし、失敗すると隙ができます。使えば得とは限らないので、出すかどうかで迷います。',
    zh: '一对一的战斗，很容易变成两个人互相扣血。我想让每打中一下，都能看到变化：打伤的部位不同，对手的动作会变，你接下来该打哪里也会变。虚招能骗人，但要花耐力，还会露出破绽，所以用之前得先想一想。',
    en: 'One-on-one fights often come down to two people draining each other’s HP. I wanted every hit to change something. Which part you wound changes how the enemy moves and where you should strike next. A feint can fool them, but it costs stamina and leaves you open, so you have to think before using one.',
  },
  keyMechanics: {
    ja: [
      '攻撃は、頭・両腕・両脚・胴の六方向。右スティックで狙い、L1を押している間は一つの方向をしっかり守れる。剣を振る前にL2を押すと、途中で止めてフェイントになる。スタミナを使ううえ、続けては出せない。',
      '相手の体を傷つけるには、まず鎧を壊し、出てきたところをもう一度攻撃する。剣を持つ腕なら、攻撃が遅く弱くなる。盾を持つ腕なら、守れる範囲が狭くなる。脚なら、移動も回避も遅くなる。頭と胴は、大きなダメージになる。',
      '戦う前に、体の部位ごとに軽い鎧・中くらいの鎧・重い鎧を選ぶ。重いほど丈夫で、そのぶん動きは遅い。敵は傷ついたところを盾でかばうので、そこを狙うふりをして、空いたところを攻撃できる。',
    ],
    zh: [
      '攻击分六个方向：头、两只手臂、两条腿和躯干，用右摇杆瞄准。按住 L1，可以专心防住一个方向。挥剑之前按 L2 会收住，变成虚招，不过要花耐力，也不能连着用。',
      '想打伤对手，要先打碎那里的铠甲，再打一次露出来的地方。打伤拿剑的手，他出招会变慢变轻；打伤拿盾的手，他能挡住的范围会变小；打伤腿，他走路和闪避都会变慢。头和躯干则是直接掉很多血。',
      '开打之前，可以给每个部位选轻甲、中甲或重甲。越重越扛打，动作也越慢。敌人会用盾护住受伤的地方，你可以假装要打那里，等盾移过去，再打别的地方。',
    ],
    en: [
      'Attacks go in six directions: head, both arms, both legs and torso. Aim with the right stick, and hold L1 to guard one direction properly. Press L2 before the swing to stop it and turn it into a feint. It costs stamina, and you can’t do it twice in a row.',
      'To wound a body part, break the armor on it first, then hit what is underneath. Wound the sword arm and attacks get slower and lighter. Wound the shield arm and it covers less. Wound a leg and both walking and dodging slow down. The head and torso simply take a lot of damage.',
      'Before the fight, choose light, medium or heavy armor for each part. Heavier armor takes more hits but slows you down. Enemies cover their wounds with the shield, so you can pretend to go for the wound, wait for the shield to move, and hit somewhere else.',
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
