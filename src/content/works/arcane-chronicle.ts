import type { ProjectSpec } from './types';

export const ARCANE_CHRONICLE: ProjectSpec = {
  id: 'arcane-chronicle',
  code: 'ARCANE CHRONICLE',
  span: 'wide',
  image: new URL('../../assets/illustrations/arcane-chronicle.jpg', import.meta.url).href,
  roleTag: {
    ja: 'ゲーム企画書・チーム制作',
    zh: '游戏企划书 · 团队制作',
    en: 'Game Proposal · Team Project',
  },
  role: {
    ja: '企画書の執筆とバトルデザインを担当。3段階の詠唱、声とボタンによる入力、タイミングで強化される「精密詠唱」、4属性の使い分けを設計しました。',
    zh: '负责企划书和战斗设计，包括三段式咏唱、语音与按键两种输入、按节拍强化的“精准咏唱”，以及四种属性的分工。',
    en: 'I wrote the proposal and designed the combat: three-stage casting, voice and button input, “precision casting” that rewards timing, and distinct roles for the four elements.',
  },
  engineTag: 'Unity / C#',
  year: '2026',
  title: {
    ja: 'ARCANE CHRONICLE｜ルミアの冒険譚',
    zh: 'ARCANE CHRONICLE｜露米娅的冒险',
    en: 'ARCANE CHRONICLE: Lumia’s Adventure',
  },
  summary: {
    ja: '剣で魔力を奪い、コマンド詠唱で魔法を放つ3DアクションRPG。長く唱えるほど強くなる魔法を、どこで撃つかが勝負を分ける。',
    zh: '用剑夺取魔力、以指令咏唱魔法的 3D 动作 RPG。咏唱越长，魔法越强，何时出手由玩家判断。',
    en: 'A 3D action RPG where you steal mana with your sword and cast spells through command chants. The longer the chant, the stronger the spell. When to let go is up to you.',
  },
  designIntent: {
    ja: 'ボタンひとつで出る魔法には、撃つまでの判断がほとんどありません。そこで、詠唱をどこで止めるかを駆け引きの中心に置きました。長く唱えれば威力は上がりますが、その間は敵の攻撃をしのぎ続ける必要があります。「今撃つか、もう一節唱えるか」を、敵の動きを見て決めるゲームです。',
    zh: '一键释放的魔法，出手前几乎不需要判断。所以我把“咏唱到哪里为止”作为战斗的核心：念得越长威力越大，但这段时间里必须一直应付敌人的攻击。是现在出手，还是再念一节，要看着敌人的动作来决定。',
    en: 'A spell fired with one button asks for almost no decision. So I built the combat around where to stop the chant. A longer chant hits harder, but you have to survive the enemy’s attacks while you cast. Fire now, or chant one more line? You decide by reading the enemy.',
  },
  keyMechanics: {
    ja: [
      '詠唱は3段階。L1を押しながらコマンドをつなぎ、1手目で属性、2手目で役割を決める。火の攻撃魔法なら、3手目で離せば追尾弾、5手目で炎の輪、7手目まで唱えきれば隕石になる。',
      '詠唱中もR1で回避でき、唱えた分は途切れない。コマンドはボタンのほか、コントローラーのマイクに呪文を唱えても入力でき、途中で切り替えてもよい。',
      'MPは剣を当てて回復する。MPが切れたら懐へ飛び込み、溜まったら距離を取って唱える。この往復が戦闘の基本になる。',
      '拍に合わせて入力すると「精密詠唱」になり、威力と範囲が上がる。拍を外しても、順番が正しければ魔法は発動する。隕石の全拍を合わせると、専用演出「FULL PERFECT」が出る。',
      '属性ごとに得意な相手が違う。火は飛ぶ敵を追い、水は突進を打ち上げ、雷は大振りの攻撃を止め、風は術師の詠唱を止める。水で濡らした敵に雷を落とせば、周囲の濡れた敵にも広がる。',
    ],
    zh: [
      '咏唱分三段。按住 L1 依次输入指令，第一键决定属性，第二键决定用途。以火属性攻击为例，第 3 键松手是追踪弹，第 5 键是火环，念满 7 键则召来陨石。',
      '咏唱中可以按 R1 闪避，已经念出的部分不会中断。除了按键，也能对着手柄的麦克风念咒语，途中可以随时切换。',
      'MP 靠剑击回复。MP 用完就贴身进攻，攒够了再拉开距离咏唱，战斗在这两种节奏之间循环。',
      '踩准节拍输入就是“精准咏唱”，威力和范围都会提高。没踩准也没关系，只要顺序正确，魔法照样发动。陨石的节拍全部踩准时，会触发专用演出“FULL PERFECT”。',
      '四种属性各有擅长对付的敌人：火追踪飞行的敌人，水击飞突进的敌人，雷打断大幅度的攻击，风中断术师的咏唱。用水淋湿敌人后再用雷，电流会传到周围同样淋湿的敌人。',
    ],
    en: [
      'Casting has three stages. Hold L1 and chain commands: the first sets the element, the second the role. With a fire attack, release on the 3rd input for a homing shot, on the 5th for a ring of fire, or finish all 7 for a meteor.',
      'You can dodge with R1 mid-chant without losing progress. Commands can be entered with buttons or by speaking the incantation into the controller’s mic, and you can switch between them at any time.',
      'Sword hits restore MP. Run out and you have to close in; fill up and you back off to cast. Combat moves between the two.',
      'Input on the beat for “precision casting,” which adds power and range. Miss the beat and the spell still works, as long as the order is right. Hit every beat of the meteor to trigger the FULL PERFECT finish.',
      'Each element suits a different enemy. Fire chases flyers, water launches chargers, lightning stops heavy swings, and wind breaks a caster’s chant. Soak enemies with water first and lightning spreads to every wet target nearby.',
    ],
  },
  metrics: [
    {
      label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
      value: {
        ja: '3DアクションRPG',
        zh: '3D 动作 RPG',
        en: '3D Action RPG',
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
        ja: '1人',
        zh: '1 人',
        en: '1 Player',
      },
    },
    {
      label: { ja: '制作形態', zh: '制作形式', en: 'Format' },
      value: {
        ja: '企画書・チーム制作',
        zh: '企划书 · 团队制作',
        en: 'Proposal & Team Build',
      },
    },
  ],
  spellCommands: [
    {
      name: { ja: '追尾弾（小魔法・3手）', zh: '追踪弹（小魔法，3 键）', en: 'Homing shot (small, 3 inputs)' },
      input: 'L1 + △ → □ → ○',
      element: 'Fire',
    },
    {
      name: { ja: '炎の輪（中魔法・5手）', zh: '火环（中魔法，5 键）', en: 'Ring of fire (medium, 5 inputs)' },
      input: 'L1 + △ → □ → △ → ○ → ○',
      element: 'Fire',
    },
    {
      name: { ja: '隕石（大魔法・7手）', zh: '陨石（大魔法，7 键）', en: 'Meteor (large, 7 inputs)' },
      input: 'L1 + △ → □ → △ → ○ → × → □ → △',
      element: 'Fire',
    },
  ],
  repoName: '',
  proposalPdf: {
    url: './proposals/ARCANE_CHRONICLE_企画書.pdf',
    title: 'ARCANE CHRONICLE 企画書',
    fileName: 'ARCANE CHRONICLE 企画書.pdf',
  },
};
