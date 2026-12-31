import type { ProjectSpec } from './types';

export const ARCANE_CHRONICLE: ProjectSpec = {
  id: 'arcane-chronicle',
  code: 'ARCANE CHRONICLE',
  span: 'wide',
  image: new URL('../../assets/illustrations/arcane-chronicle.jpg', import.meta.url).href,
  focus: '50% 30%',
  roleTag: {
    ja: 'ゲーム企画書・チーム制作',
    zh: '游戏企划书 · 团队制作',
    en: 'Game Proposal · Team Project',
  },
  role: {
    ja: '企画書を書き、戦闘を設計しました。呪文は3段階に分かれていて、ボタンでも声でも唱えられます。入力ごとの判定タイミングに合わせると魔法に追加効果が付く仕組みと、4つの属性の使い分けも考えました。',
    zh: '企划书是我写的，战斗也由我设计。咒语分三段，可以按键念，也可以出声念；在每个指令的判定时机内输入，可以为魔法附加效果；四种属性也各有各的用处。',
    en: 'I wrote the proposal and designed the combat. Spells are chanted in three stages, with buttons or your own voice. Timing each command within its input window adds effects to the spell, and each of the four elements has its own job.',
  },
  engineTag: 'Unity / C#',
  year: '2026',
  title: {
    ja: 'ARCANE CHRONICLE｜ルミアの冒険譚',
    zh: 'ARCANE CHRONICLE｜露米娅的冒险',
    en: 'ARCANE CHRONICLE: Lumia’s Adventure',
  },
  summary: {
    ja: '剣で敵を斬って魔力をため、呪文を唱えて魔法を撃つ3DアクションRPG。長く唱えるほど強くなるが、そのぶん狙われる時間も長くなる。',
    zh: '用剑砍敌人攒魔力，再念咒语放魔法的 3D 动作 RPG。念得越久魔法越强，挨打的风险也越大。',
    en: 'A 3D action RPG where you hit enemies with your sword to build up mana, then chant spells to spend it. The longer you chant, the stronger the spell, and the longer you are exposed.',
  },
  designIntent: {
    ja: '魔法をボタンひとつで撃てるゲームはたくさんあります。私は「いつ撃つか」を考えるところを面白くしたくて、呪文を少しずつ唱える形にしました。長く唱えれば強くなりますが、その間も敵は待ってくれません。ここで撃つか、もう少し粘るか。敵の動きを見ながら、毎回プレイヤーが決めます。',
    zh: '很多游戏里，放魔法就是按一下键。我想让“什么时候放”也变得有意思，就把魔法做成了要一段一段念的咒语。念得越久威力越大，但敌人不会停下来等你。是现在就放，还是再撑一段，每次都要玩家看着敌人自己决定。',
    en: 'In plenty of games, casting a spell means pressing one button. I wanted the question of when to cast to be fun too, so I turned spells into chants you build up bit by bit. A longer chant hits harder, but enemies won’t wait for you. Every time, you watch them and decide whether to fire now or hold on a little longer.',
  },
  keyMechanics: {
    ja: [
      'L1を押したまま、ボタンを順番に押すと呪文になる。1つ目で属性、2つ目で使い道が決まり、どこで指を離すかで出る魔法が変わる。火の攻撃なら、3つで敵を追いかける弾、5つで炎の輪、7つ全部押すと隕石が落ちてくる。',
      '唱えている途中でも、R1で攻撃をよけられる。よけても、そこまで唱えた分は消えない。ボタンの代わりに、コントローラーのマイクに向かって声で唱えてもいい。途中で切り替えることもできる。',
      '魔力（MP）は、剣を当てると回復する。なくなったら近づいて斬り、たまったら離れて唱える。戦闘はこの繰り返しで進む。',
      '決められた判定タイミングで入力すると「精密詠唱」になる。成功した入力に応じて、威力の上昇、範囲の拡大、効果時間の延長などの追加効果が重なる。タイミングを逃しても、入力順が合っていれば魔法は出る。すべて成功すると「FULL PERFECT」となり、すべての追加効果が付く。',
      '属性ごとに、得意な相手がいる。火は飛んでいる敵を追いかけ、水は突っ込んでくる敵を打ち上げる。雷は大振りの攻撃を止め、風は敵の魔法使いの詠唱を止める。水で濡らしてから雷を撃つと、近くの濡れた敵にもまとめて効く。',
    ],
    zh: [
      '按住 L1，再依次按键，就是在念咒语。第一个键选属性，第二个键选用途，按到第几个键松手，放出来的魔法也不一样。比如火系攻击：3 个键是会追人的火弹，5 个键是一圈火，按满 7 个键会砸下陨石。',
      '念到一半也能按 R1 躲攻击，前面念的不会白费。不想按键，也可以对着手柄的麦克风直接念，中途随时能换。',
      '魔力（MP）要靠砍中敌人来回复。没了就冲上去砍，攒够了就退开念咒语，战斗就是这样一进一退。',
      '在每个指令的判定时机内输入，就是“精准咏唱”。每次成功都会获得对应的额外效果，例如威力增强、范围扩大或效果时间延长，且可以叠加。错过精准判定，只要输入顺序正确，魔法依然可以释放。全部精准时触发“FULL PERFECT”，获得全部额外效果。',
      '四种属性各有拿手的对象：火会追着天上飞的敌人，水能把冲过来的敌人掀飞，雷能打断大动作的攻击，风能让敌方法师念不下去。先用水把敌人淋湿再放雷，旁边淋湿的敌人也会一起触电。',
    ],
    en: [
      'Hold L1 and press buttons in order to chant. The first picks the element, the second picks what the spell is for, and where you let go decides what comes out. For a fire attack, three buttons give you a shot that chases enemies, five a ring of fire, and all seven bring down a meteor.',
      'You can dodge with R1 in the middle of a chant and keep everything you have chanted so far. If you would rather not use buttons, say the spell into the controller’s mic. You can switch at any point.',
      'You get mana (MP) back by landing sword hits. When it runs out, go in and swing. When it is full, back off and chant. Fights move back and forth like this.',
      'Entering each command within its timing window is called “precision casting.” Each successful input adds a corresponding effect, such as increased power, wider range, or longer duration. These effects stack. Missing a timing window still lets you cast the spell if the input order is correct. Perfect timing on every input triggers FULL PERFECT and grants all the bonus effects.',
      'Each element is good against a certain kind of enemy. Fire chases the ones that fly, water throws back the ones that charge, lightning stops big swings, and wind cuts off enemy casters. Soak enemies with water before using lightning, and it hits every wet enemy nearby.',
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
