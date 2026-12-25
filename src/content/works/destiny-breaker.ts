import type { ProjectSpec } from './types';

export const DESTINY_BREAKER: ProjectSpec = {
  id: 'destiny-breaker',
  code: 'DESTINY BREAKER',
  span: 'normal',
  image: new URL('../../assets/illustrations/destiny-breaker.jpg', import.meta.url).href,
  focus: '94% 40%',
  roleTag: {
    ja: 'ゲーム企画書・個人企画',
    zh: '游戏企划书 · 个人企划',
    en: 'Game Proposal · Solo',
  },
  role: {
    ja: '一人で書いた企画書です。西部劇とタロットを混ぜた世界、弾をぎりぎりでよけてダイスを集める流れ、スローの中でカードを選ぶ場面、成功率を自分で上げられるダイス、運命の神とのボス戦を考えました。',
    zh: '独自完成的企划书。我设计了西部片加塔罗牌的世界，贴着子弹躲来攒骰子的玩法，在慢动作里选牌的环节，可以自己提高成功率的骰子，还有和命运神的 Boss 战。',
    en: 'A proposal I wrote on my own. I came up with a world that mixes westerns and Tarot, dodging bullets up close to collect dice, picking cards in slow motion, dice whose odds you can raise yourself, and boss fights against the gods of fate.',
  },
  engineTag: 'PC / PS5',
  year: '2026',
  title: {
    ja: 'DESTINY BREAKER',
    zh: 'DESTINY BREAKER',
    en: 'DESTINY BREAKER',
  },
  summary: {
    ja: 'タロットの神々と戦う、弾幕が飛び交う3Dローグライト。弾をぎりぎりでよけてダイスを集め、スローになった一瞬にカードを選んで賭ける。',
    zh: '和塔罗牌里的神战斗的 3D 弹幕肉鸽。贴着子弹躲过去攒骰子，在慢动作的一瞬间选一张牌，赌它能成功。',
    en: 'A 3D bullet-hell roguelite where you fight the gods of Tarot. Dodge bullets up close to collect dice, then pick a card in a moment of slow motion and bet on it.',
  },
  designIntent: {
    ja: 'ローグライトを遊んでいると、運が悪かっただけで負けることがあります。それを、自分の腕で少し取り返せるようにしたいと思いました。ダイスの成功率は、ふつうなら50%です。弾をぎりぎりでよけて手に入る「+2チップ」を使うと、83%まで上がります。外れても少しは効果が出るので、怖がらずに賭けられます。',
    zh: '玩肉鸽游戏，有时候输掉只是因为运气不好。我想让玩家能靠操作把运气补回来一些。骰子平时有 50% 的机会成功，用上贴着子弹躲得来的“出千币 +2”，就能提高到 83%。就算没成功，也会有一点效果，所以可以放心去赌。',
    en: 'In roguelites, you sometimes lose just because you were unlucky. I wanted players to be able to win some of that luck back with skill. Dice normally succeed 50% of the time. Use a +2 chip, which you get by dodging bullets up close, and that goes up to 83%. Even a failed roll does a little something, so you can bet without being afraid.',
  },
  keyMechanics: {
    ja: [
      '弾をぎりぎりでよける、0.25倍速の中でカードを選ぶ、ダイスを振って賭ける。この三つを繰り返して戦う。よけ方がぎりぎりなほど、ダイスと「+2チップ」がたくさん手に入る。',
      'カードは三種類ある。小アルカナはいつでも使える。たとえば《ソードのナイト》は、周りの弾を消してくれる。大アルカナの正位置はもっと強いが、回避に成功したあとでないと使えない（《XVII・星》など）。逆位置は、体力が残り少ないときだけ使える逆転用のカード（《XVI・塔（逆）》など）。',
      '《XIX・太陽》や《XX・審判》といった運命の神は、手札を封印してくる。封印されたカードにも賭けることはできて、成功すると封印が壊れ、ボスが倒れて攻撃のチャンスになる。',
    ],
    zh: [
      '战斗就是三件事来回做：贴着子弹躲开，在 0.25 倍速里选牌，掷骰子赌一把。躲得越险，拿到的骰子和“出千币 +2”就越多。',
      '牌有三种。小阿尔卡纳随时能用，比如《宝剑骑士》可以清掉身边的子弹。大阿尔卡纳的正位更强，但要先成功躲开一次攻击才能用，比如《XVII·星星》。逆位牌只有快没血的时候能用，是留着翻盘的，比如《XVI·高塔（逆）》。',
      '《XIX·太阳》《XX·审判》这些命运神，会把你的手牌封住。被封住的牌也可以拿来赌，赌赢了封印就会碎掉，Boss 也会倒在地上，正好趁机攻击。',
    ],
    en: [
      'A fight is three things over and over: dodge bullets up close, pick a card at 0.25x speed, and roll dice to bet on it. The closer the dodge, the more dice and +2 chips you get.',
      'There are three kinds of cards. Minor Arcana can be used any time. Knight of Swords, for example, clears the bullets around you. Upright Major Arcana such as XVII: The Star are stronger, but only work after a successful dodge. Reversed cards such as XVI: The Tower are for comebacks, and only work when you are nearly out of health.',
      'Gods of fate such as XIX: The Sun and XX: Judgement seal the cards in your hand. You can still bet on a sealed card. Win, and the seal breaks and the boss goes down, giving you a chance to attack.',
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
