import type { Locale } from '../interface-copy';

type Text = Record<Locale, string>;

/** 作品の見開きで、どの作品にも使う言葉 */
export const SPREAD_COPY: Record<Locale, { page: (n: number) => string; openPage: (n: number) => string }> = {
  ja: { page: (n) => `企画書 ${n}ページ`, openPage: (n) => `企画書の${n}ページを開く` },
  zh: { page: (n) => `企划书第 ${n} 页`, openPage: (n) => `打开企划书第 ${n} 页` },
  en: { page: (n) => `Proposal, p. ${n}`, openPage: (n) => `Open page ${n} of the proposal` },
};

/** 図版の説明。書いてあるのは、どれも企画書にある内容だけ */
export const ARCANE_NOTES = {
  subtitle: { ja: 'ルミアの冒険譚', zh: '露米娅的冒险', en: 'Lumia’s Adventure' } as Text,
  stages: {
    title: { ja: 'どこで指を離すかで、出る魔法が決まる', zh: '念到第几个键松手，决定放出什么魔法', en: 'Where you let go decides the spell' } as Text,
    /** 作品データの spellCommands と同じ並び */
    items: [
      { plate: 'arc-small', name: { ja: '追尾弾', zh: '追踪弹', en: 'Homing shot' }, note: { ja: '飛んでいる敵を、すぐに追いかける', zh: '马上放出去，追着天上的敌人打', en: 'Fire it early to chase flying enemies' } },
      { plate: 'arc-mid', name: { ja: '炎の輪', zh: '火环', en: 'Ring of fire' }, note: { ja: '囲まれたら、もう少し粘って、まわりをまとめて焼く', zh: '被围住时多念两个键，把周围一圈都烧到', en: 'Surrounded? Hold on a little longer and burn everything around you' } },
      { plate: 'arc-large', name: { ja: '隕石', zh: '陨石', en: 'Meteor' }, note: { ja: '攻撃をよけながら唱えきると、隕石が落ちる', zh: '一边躲一边念完七个键，才会砸下陨石', en: 'Keep dodging until all seven are in, and a meteor comes down' } },
    ] as const,
  },
  elements: {
    title: { ja: '四つの属性は、得意な相手が違う', zh: '四种属性，各有拿手的对象', en: 'Each element is good against a different enemy' } as Text,
    items: [
      { plate: 'arc-fire', key: '△', name: { ja: '火', zh: '火', en: 'Fire' }, note: { ja: '飛び回る敵を追いかける', zh: '追着飞来飞去的敌人打', en: 'chases enemies that fly' } },
      { plate: 'arc-water', key: '×', name: { ja: '水', zh: '水', en: 'Water' }, note: { ja: '突っ込んでくる敵を打ち上げる', zh: '把冲过来的敌人掀飞', en: 'throws back the ones that charge' } },
      { plate: 'arc-thunder', key: '○', name: { ja: '雷', zh: '雷', en: 'Lightning' }, note: { ja: '大振りの攻撃を止める', zh: '打断大动作的攻击', en: 'stops big swings' } },
      { plate: 'arc-wind', key: '□', name: { ja: '風', zh: '风', en: 'Wind' }, note: { ja: '敵の魔法使いの詠唱を止める', zh: '让敌方法师念不下去', en: 'cuts off enemy casters' } },
    ] as const,
  },
  screen: {
    ja: '戦闘画面。次に唱える言葉とボタンが、左に出る',
    zh: '战斗画面：左边会显示接下来要念的词和按键',
    en: 'Combat screen. The words and buttons to chant next appear on the left',
  } as Text,
};

/** 騎士の体に付ける引き線。at は絵の中の場所（横・縦とも %）、bar は言葉の下に引く線の両端と高さ（絵の端に近いほうが先） */
export const SUNDERPLATE_NOTES = {
  parts: [
    { at: [71.6, 22.5], bar: [41, 57.5, 16.5], name: { ja: '頭・胴', zh: '头、躯干', en: 'Head and torso' }, note: { ja: '大きなダメージになる', zh: '打中就掉很多血', en: 'take heavy damage' } },
    { at: [70.6, 35.5], bar: [41, 57.5, 33], name: { ja: '鎧', zh: '铠甲', en: 'Armor' }, note: { ja: 'まず壊す。体に傷がつくのは、そのあと', zh: '要先打碎，才伤得到里面的人', en: 'has to break before the body can be hurt' } },
    { at: [65.2, 52.5], bar: [41, 57.5, 49.5], name: { ja: '剣を持つ腕', zh: '拿剑的手', en: 'Sword arm' }, note: { ja: '傷つくと、攻撃が遅く、弱くなる', zh: '受伤后，出招变慢、变轻', en: 'once wounded, attacks get slower and lighter' } },
    { at: [81.6, 80], bar: [98, 88.4, 56], name: { ja: '脚', zh: '腿', en: 'Legs' }, note: { ja: '移動も回避も遅くなる', zh: '走路和闪避都变慢', en: 'walking and dodging slow down' } },
  ] as const,
  steps: {
    title: { ja: '読んで、壊して、だます', zh: '看准、打碎、再骗他一下', en: 'Read it, break it, then fool him' } as Text,
    items: [
      { plate: 'sun-parry', note: { ja: '斬ってくる方向を読んで、弾き返す', zh: '看准他从哪边砍，挡回去', en: 'Read which way the blade is coming and parry it' } },
      { plate: 'sun-bare', note: { ja: '鎧を壊して、むき出しの腕を傷つける', zh: '打碎铠甲，再打伤露出来的手臂', en: 'Break the armor, then wound the bare arm' } },
      { plate: 'sun-pierce', note: { ja: '傷をかばう盾を誘い出し、空いた胴を突く', zh: '他会用盾护住伤口。假装打那里，再刺空出来的躯干', en: 'He covers the wound with his shield. Fake a strike there, then stab the open torso' } },
    ] as const,
  },
  screen: {
    ja: '画面イメージ。体力とスタミナを端に寄せて、真ん中で敵の剣と盾を見られるようにした',
    zh: '画面示意：血量和耐力放在边上，中间留给对手的剑和盾',
    en: 'Screen mock-up. Health and stamina sit at the edges, so the enemy’s sword and shield stay in view',
  } as Text,
  arena: { ja: '戦う場所は、観客に囲まれた闘技場', zh: '决斗的地方：四周坐满观众的斗技场', en: 'The arena, with the crowd on every side' } as Text,
};

export const DESTINY_NOTES = {
  world: { ja: 'タロットの神々に支配された、西部の荒野', zh: '被塔罗牌众神统治的西部荒野', en: 'A western wasteland ruled by the gods of Tarot' } as Text,
  cards: {
    title: { ja: '手札は三種類。使える場面が違う', zh: '三种牌，能用的时机不一样', en: 'Three kinds of cards, each for a different moment' } as Text,
    items: [
      { plate: 'des-knight', name: { ja: 'ソードのナイト', zh: '宝剑骑士', en: 'Knight of Swords' }, note: { ja: 'いつでも使える。まわりの弾を消す', zh: '随时能用，清掉身边的子弹', en: 'Any time. Clears the bullets around you' } },
      { plate: 'des-star', name: { ja: 'XVII・星', zh: 'XVII · 星星', en: 'XVII The Star' }, note: { ja: '回避に成功したあとだけ使える', zh: '成功躲开一次之后才能用', en: 'Only after a successful dodge' } },
      { plate: 'des-tower', name: { ja: 'XVI・塔（逆）', zh: 'XVI · 高塔（逆）', en: 'XVI The Tower, reversed' }, note: { ja: '体力が残り少ないときの切り札', zh: '快没血时才能用，留着翻盘', en: 'A comeback card for when you are nearly dead' } },
    ] as const,
  },
  odds: {
    title: { ja: 'よけた分だけ、賭けに勝ちやすくなる', zh: '躲得越险，赌赢的机会越大', en: 'The closer you dodge, the better your odds' } as Text,
    items: [
      { rate: 50, label: { ja: 'ダイスをそのまま振る', zh: '直接掷骰子', en: 'Plain roll' } },
      { rate: 83, label: { ja: 'ぎりぎりでよけて得た「+2チップ」を使う', zh: '用上贴着子弹躲得来的“出千币 +2”', en: 'With a +2 chip earned by a close dodge' } },
    ] as const,
  },
  boss: { ja: '運命の神《XX・審判》。手札を封印してくる', zh: '命运神《XX·审判》，会把你的手牌封住', en: 'XX Judgement, a god of fate who seals the cards in your hand' } as Text,
  foes: { ja: '道中の敵。剣は突進し、杖は光線を撃ち、杯は回復し、貨は盾を構える', zh: '路上的敌人：剑会冲锋，杖会放射线，杯会回血，币举着盾', en: 'Enemies on the way: swords charge, wands fire beams, cups heal and pentacles hold up shields' } as Text,
};
