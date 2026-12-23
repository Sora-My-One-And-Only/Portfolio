import type { ProjectSpec } from './types';

export const DESTINY_BREAKER: ProjectSpec = {
  id: 'destiny-breaker',
  code: 'DESTINY BREAKER',
  span: 'normal',
  image: new URL('../../assets/illustrations/destiny-breaker.jpg', import.meta.url).href,
  roleTag: {
    ja: 'ゲーム企画書・個人企画',
    zh: '游戏企划书 · 个人企划',
    en: 'Game Proposal · Solo',
  },
  role: {
    ja: '個人企画。西部劇とタロットを合わせた世界観、弾をかすめて資源を溜めるサイクル、0.25倍速でのカード選択、確率に介入できるダイス、運命神とのボス戦を設計しました。',
    zh: '独立企划。设计了西部与塔罗结合的世界观、擦弹积攒资源的循环、0.25 倍速下的选牌、可以干预概率的骰子，以及命运神 Boss 战。',
    en: 'Solo proposal. I designed a world that mixes the Wild West with Tarot, a loop of grazing bullets for resources, card picks at 0.25x speed, dice whose odds you can influence, and the Fate God boss fights.',
  },
  engineTag: 'PC / PS5',
  year: '2026',
  title: {
    ja: 'DESTINY BREAKER',
    zh: 'DESTINY BREAKER',
    en: 'DESTINY BREAKER',
  },
  summary: {
    ja: 'タロットの神々に挑む3D弾幕ローグライト。弾をかすめてダイスを溜め、スローの一瞬に賭けて戦況をひっくり返す。',
    zh: '挑战塔罗神明的 3D 弹幕肉鸽射击。闪避弹幕积攒骰子，在慢动作的瞬间下注，扭转战局。',
    en: 'A 3D bullet-hell roguelite against the gods of Tarot. Graze bullets to earn dice, then bet them in a moment of slow motion to turn the fight.',
  },
  designIntent: {
    ja: 'ローグライトには、運が悪いだけで負ける場面があります。その運を、プレイヤーの腕で補えるようにしました。ダイスの成功率は基本50%ですが、弾をかすめて得た「+2チップ」を使えば83%まで上がります。外れても最低限の効果は残るので、思いきって賭けられます。',
    zh: '肉鸽游戏里，总有单纯因为运气差而输掉的局面，我想让操作可以弥补运气。骰子的基础成功率是 50%，用上擦弹得来的“出千币 +2”，就能提高到 83%。没掷中也有保底效果，玩家才敢放手下注。',
    en: 'Roguelites always have runs you lose to bad luck alone. I wanted skill to make up for it. Dice succeed 50% of the time by default, and a +2 chip earned by grazing bullets raises that to 83%. A failed roll still gives a minimum effect, so players can afford to bet.',
  },
  keyMechanics: {
    ja: [
      '「弾をかすめる → 0.25倍速でカードを選ぶ → ダイスを賭ける」が基本のサイクル。ぎりぎりで避けるほど、ダイスと「+2チップ」が多く手に入る。',
      'カードは三種類。小アルカナはいつでも使える（《ソードのナイト》は周囲の弾を消す）。大アルカナの正位置は、より強力（《XVII・星》）。逆位置は体力が少ないときだけ使える、逆転のための札（《XVI・塔（逆）》）。',
      '《XIX・太陽》《XX・審判》などの運命神は、手札を封印してくる。封印された札にあえて賭けて成功すると、封印が砕け、ボスに大きな隙ができる。',
    ],
    zh: [
      '核心循环是擦弹、在 0.25 倍速中选牌、用骰子下注。躲得越极限，拿到的骰子和“出千币 +2”越多。',
      '牌分三类。小阿尔卡纳随时可用，例如《宝剑骑士》会清除周围的子弹；大阿尔卡纳正位效果更强，闪避成功后才能使用，例如《XVII·星星》；逆位牌只有残血时能用，专门用来翻盘，例如《XVI·高塔（逆）》。',
      '《XIX·太阳》《XX·审判》等命运神会封印手牌。对被封印的牌下注并且成功，封印就会碎裂，Boss 也会倒地露出破绽。',
    ],
    en: [
      'The core loop: graze bullets, pick a card at 0.25x speed, bet your dice. The closer the dodge, the more dice and +2 chips you earn.',
      'Cards come in three kinds. Minor Arcana can be used any time (Knight of Swords clears nearby bullets). Upright Major Arcana are stronger (XVII: The Star). Reversed cards only work at low HP and exist to turn a fight around (XVI: The Tower Reversed).',
      'Fate Gods such as XIX: The Sun and XX: Judgement seal your hand. Bet on a sealed card and win, and the seal shatters, leaving the boss wide open.',
    ],
  },
  metrics: [
    {
      label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
      value: {
        ja: '3D弾幕ローグライト',
        zh: '3D 弹幕肉鸽射击',
        en: '3D Bullet-Hell Roguelite',
      },
    },
    {
      label: { ja: '対応機種', zh: '对应平台', en: 'Platform' },
      value: {
        ja: 'PC / PS5',
        zh: 'PC / PS5',
        en: 'PC / PS5',
      },
    },
    {
      label: { ja: 'プレイ人数', zh: '游玩人数', en: 'Players' },
      value: {
        ja: '1人',
        zh: '1 人',
        en: '1 Player',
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
    url: './proposals/DESTINY_BREAKER_企画書.pdf',
    title: 'DESTINY BREAKER 企画書',
    fileName: 'DESTINY BREAKER 企画書.pdf',
  },
};
