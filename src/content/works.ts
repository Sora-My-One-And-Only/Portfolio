import type { Locale } from './interface-copy';

export interface ProjectSpec {
  id: string;
  code: string;
  span: 'wide' | 'normal';
  image: string;
  roleTag: Record<Locale, string>;
  /** 担当：このプロジェクトで自分が担ったこと */
  role: Record<Locale, string>;
  engineTag: string;
  year: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  designIntent: Record<Locale, string>;
  keyMechanics: Record<Locale, string[]>;
  metrics: {
    label: Record<Locale, string>;
    value: Record<Locale, string>;
  }[];
  spellCommands: {
    name: Record<Locale, string>;
    input: string;
    element: string;
  }[];
  repoName: string;
  playUrl?: string;
  proposalPdf?: {
    url: string;
    title: string;
    fileName: string;
  };
}

const WORK_ILLUSTRATIONS = {
  arcaneChronicle: new URL(
    '../assets/illustrations/arcane-chronicle.jpg',
    import.meta.url
  ).href,
  sunderplate: new URL(
    '../assets/illustrations/sunderplate.jpg',
    import.meta.url
  ).href,
  destinyBreaker: new URL(
    '../assets/illustrations/destiny-breaker.jpg',
    import.meta.url
  ).href,
  levelTopography: new URL(
    '../assets/illustrations/level-design.jpg',
    import.meta.url
  ).href,
  particleStudio: new URL(
    '../assets/illustrations/boss-behavior.jpg',
    import.meta.url
  ).href,
};

export const LEVEL_BUILDER_URL = 'https://sora-my-one-and-only.github.io/Level-Builder/';
export const LEVEL_BUILDER_REPOSITORY = 'https://github.com/Sora-My-One-And-Only/Level-Builder';

export const PROJECTS_DATA: ProjectSpec[] = [
  {
    id: 'arcane-chronicle',
    code: 'ARCANE CHRONICLE',
    span: 'wide',
    image: WORK_ILLUSTRATIONS.arcaneChronicle,
    roleTag: {
      ja: 'ゲーム企画書・チーム制作',
      zh: '游戏企划书 · 团队制作',
      en: 'Game Proposal · Team Project',
    },
    role: {
      ja: 'ゲーム企画書作成・コア戦闘仕様設計（詠唱コマンド文法・精密詠唱・四属性連携）を担当。',
      zh: '负责游戏企划书撰写与核心战斗系统设计（符文咏唱指令、精准咏唱、四属性异常与联动）。',
      en: 'Authored the game design proposal and core combat specifications (spell-command grammar, precision casting, and four-element synergies).',
    },
    engineTag: 'Unity / C#',
    year: '2026',
    title: {
      ja: 'ARCANE CHRONICLE｜ルミアの冒険譚',
      zh: 'ARCANE CHRONICLE｜露米娅的冒险',
      en: 'ARCANE CHRONICLE: Lumia’s Adventure',
    },
    summary: {
      ja: '呪文を唱えるようにコマンドをつなぎ、魔法を放つ三人称3Dアクション。剣撃で魔力を回収し、敵の隙を見てコマンド入力・精密詠唱・四属性連携で戦況を切り開く。',
      zh: '像吟唱咒文一样衔接指令释放魔法的第三人称 3D 动作游戏。近战用剑吸取魔力，趁敌露破绽输入符文装填施法，并用精准咏唱与四属性联动撕开防线。',
      en: 'A third-person 3D action adventure where spells are assembled like spoken incantations—recharging mana with sword strikes, chaining rune inputs with precision timing, and triggering four-element reactions.',
    },
    designIntent: {
      ja: '魔法を単なるワンボタンの飛び道具にせず、「戦況を見て自分で呪文を組み立てる手触り」を目指した企画。近接攻撃で魔力と隙を作り、LB長押しからの符文入力とタイミング判定（精密詠唱）でリスクとリターンを直結させています。',
      zh: '不把魔法做成单键发射的普通远程技，而是让玩家真正在交战中体验“看局势现场构筑术式”的张力。用近战回魔逼出风险站位，再以按住 LB 输入符文、精准时机叠加强化与属性异常联动，把操作精度和战术选择绑在同一套循环里。',
      en: 'Designed so magic never feels like a one-button projectile: melee swordplay earns both mana and openings, while holding LB to chain rune inputs—with per-step precision timing and elemental combos—ties execution skill directly to tactical payoff.',
    },
    keyMechanics: {
      ja: [
        '近接で魔力回収 → LB長押しで符文コマンドを入力して装填 → RBで任意の好機に発射。',
        '精密詠唱：収縮するリングに合わせて各入力を成功させるほど威力・範囲が段階的に強化され、全成功で専用演出が発動。',
        '四属性異常と連携：燃焼→水で「急冷（ブレイク蓄積）」、湿潤→雷で「導電」、感電→風で「封呪」、乱流→火で「煽燃」を引き起こす。',
      ],
      zh: [
        '近战回魔 → 按住 LB 输入方向符文构筑并装填魔法 → 看准破绽按 RB 释放，短指令抓小空档、长指令打大爆发。',
        '精准咏唱：除首键外逐格卡提示环时机，每成功一格叠加威力与范围，全精准触发专属强化特效（错失时机但指令正确仍可正常施法）。',
        '四属性异常与联动：燃烧→水触发「急冷」大量累积 Break，湿润→雷触发「导电」连锁，感电→风触发「封咒」断咏唱，乱流→火触发「煽燃」扩散燃烧。',
      ],
      en: [
        'Melee restores mana → hold LB to weave rune sequences and chamber spells → press RB on the right opening.',
        'Precision Casting: hitting shrinking timing rings on each rune stacks power and radius step by step, unlocking a full-precision burst while keeping normal input forgiving.',
        'Four-element reactions: Burn + Water (Quench for heavy Break), Wet + Lightning (Conduct chain), Shock + Wind (Spellseal interrupt), and Turbulence + Fire (Flare spread).',
      ],
    },
    metrics: [
      {
        label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
        value: {
          ja: '3D魔法剣士アクション',
          zh: '3D 动作冒险',
          en: '3D Action Adventure',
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
        name: { ja: '火精の猟牙（追尾火弾）', zh: '火精的猎牙（追踪火弹）', en: 'Firefang Seeker' },
        input: 'LB + Y → B',
        element: 'Fire',
      },
      {
        name: { ja: '煉獄星墜（6段精密・大範囲）', zh: '炼狱星坠（6 格精准爆发）', en: 'Inferno Starfall' },
        input: 'LB + Y → B → A → X → Y → Y → B',
        element: 'Fire',
      },
      {
        name: { ja: '蒼牙噴泉（打上げ＋湿潤）', zh: '苍牙喷泉（击飞 + 湿润）', en: 'Azure Geyser' },
        input: 'Water Rune Combo',
        element: 'Water',
      },
      {
        name: { ja: '雷導魔障（魔法吸収＋ブレイク）', zh: '雷导魔障（吸收魔法 + Break）', en: 'Voltaic Aegis' },
        input: 'Lightning Rune Combo',
        element: 'Lightning',
      },
    ],
    repoName: '',
    proposalPdf: {
      url: './proposals/ARCANE_CHRONICLE_企画書.pdf',
      title: 'ARCANE CHRONICLE 企画書',
      fileName: 'ARCANE CHRONICLE 企画書.pdf',
    },
  },
  {
    id: 'sunderplate',
    code: 'SUNDERPLATE',
    span: 'normal',
    image: WORK_ILLUSTRATIONS.sunderplate,
    roleTag: {
      ja: 'ゲーム企画書・個人企画',
      zh: '游戏企划书 · 个人企划',
      en: 'Game Proposal · Solo',
    },
    role: {
      ja: '個人企画。コンセプト立案、六方向攻防・二段階部位破壊・フェイント仕様と試作検証計画まで一貫して作成。',
      zh: '个人独立企划，完整设计核心概念、六方向攻防、两阶段破甲部位受损、取消变招博弈与最小原型验证方案。',
      en: 'Solo game design proposal covering core concept, 6-directional combat, two-stage armor/limb destruction, feint counterplay, and prototype validation.',
    },
    engineTag: 'PC / Console',
    year: '2026',
    title: {
      ja: 'SUNDERPLATE｜サンダープレート',
      zh: 'SUNDERPLATE',
      en: 'SUNDERPLATE',
    },
    summary: {
      ja: '部位を壊し、相手の戦い方そのものを崩す一人称1v1冷兵器アクション。装甲を剥がしてから露出部位を損傷させ、四肢を弱らせるか頭・胴で決着を急ぐかを読み合う。',
      zh: '劈碎铁甲、废掉对手武器的第一人称 1v1 冷兵器决斗企划。先剥离板甲再重创露出部位，在“废四肢降威胁”与“直取头胸抢决胜”之间展开六方向心理博弈。',
      en: 'A first-person 1v1 armored melee duel where stripping plate armor and crippling exposed limbs rewrites how your opponent fights—forcing real choices between disabling limbs or rushing lethal torso/head blows.',
    },
    designIntent: {
      ja: 'HPを削り合うだけの1v1にせず、「どこを壊したか」がそのまま次の攻防と相手のAI行動を変える設計を目指しました。装甲破壊と部位損傷を二段階に分け、フェイント取消にスタミナと隙の代償を置くことで、一撃ごとの読み合いに重みを持たせています。',
      zh: '不想做成单纯互相磨血条的拼刀，而是让“先拆哪块甲、废哪条肢体”持续留在战局里并改变对手接下来的打法。通过“破甲→露出→受损”两阶段机制，以及有耐力与硬直代价的取消变招，把每一回合攻防都做成高密度心理博弈。',
      en: 'Built so 1v1 duels never collapse into trading flat HP bars: every broken plate and injured limb permanently alters the opponent’s speed, guard, and AI adaptation, while stamina-costly feints turn every exchange into deliberate mind games.',
    },
    keyMechanics: {
      ja: [
        '六方向攻防（上＝頭／左右＝両腕／左下右下＝両脚／中央＝胴）：右スティックで狙い・防御方向を保持し、L2で振り始め前のフェイント取消が可能。',
        '二段階の部位破壊：まず装甲耐久を削って部位を露出させ、追撃で部位損傷を成立。剣腕は攻速・威力低下、盾腕はガード縮小、両脚は機動力低下、頭・胴は全身HPへ大ダメージ。',
        '戦前ロードアウトと心理戦：部位ごとの軽・中・重装甲配分で弱点と移動効率が変化。敵も損傷後は残った盾で弱点をかばうため、守りを誘って別部位へ切り替える駆け引きが生まれる。',
      ],
      zh: [
        '六方向攻防（上=头 / 左右=双臂 / 左下右下=双腿 / 中央=躯干）：右摇杆选向并保持，L1 重点防御对应方向，L2 可在挥出前取消变招虚晃（消耗耐力且无法二次取消）。',
        '两阶段破甲与部位受损：先打碎板甲让部位露出，再追击触发受损——废剑臂降低攻速与威力、废盾臂缩小格挡范围、废双腿削弱移速与闪避，攻击头/胸则直接造成高额全身 HP 伤害。',
        '战前分部位配装与动态博弈：各部位自由配置轻/中/重甲以权衡防护与机动；对手部位受损后会改用残余盾牌护住伤处，逼着玩家虚晃引开防御再切换目标。',
      ],
      en: [
        'Six-directional combat (Head, Left/Right Arms, Left/Right Legs, Center Torso) with sticky right-stick targeting, focused directional guard (L1), and costly pre-swing feint cancels (L2).',
        'Two-stage armor & limb damage: shatter plate armor first to expose a limb, then follow up to cripple it—slowing sword swings, shrinking shield coverage, hobbling movement, or dealing heavy HP damage to head/torso.',
        'Pre-duel armor loadouts and adaptive counterplay: mixing light/medium/heavy plates per zone shifts both mobility and weak spots, while injured enemies adjust their guard to protect exposed limbs.',
      ],
    },
    metrics: [
      {
        label: { ja: 'ジャンル', zh: '类型', en: 'Genre' },
        value: {
          ja: '一人称 1v1 冷兵器決闘',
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
  },
  {
    id: 'destiny-breaker',
    code: 'DESTINY BREAKER',
    span: 'normal',
    image: WORK_ILLUSTRATIONS.destinyBreaker,
    roleTag: {
      ja: 'ゲーム企画書・個人企画',
      zh: '游戏企划书 · 个人企划',
      en: 'Game Proposal · Solo',
    },
    role: {
      ja: '個人企画。西部ガンマン×タロットの世界観設定、弾幕回避・0.25倍速カード選択・出目操作ダイスと運命神ボス仕様を設計。',
      zh: '个人独立企划，完整设计西部赌徒×塔罗世界观、擦弹充能、0.25 倍慢放选牌、出千改命骰子与命运神 Boss 规则破局系统。',
      en: 'Solo game design proposal covering the Western gunslinger × Tarot world, graze-dodge charging, 0.25x bullet-time card picks, loaded-dice odds manipulation, and rule-breaking Fate God bosses.',
    },
    engineTag: 'PC / PS5',
    year: '2026',
    title: {
      ja: 'DESTINY BREAKER',
      zh: 'DESTINY BREAKER',
      en: 'DESTINY BREAKER',
    },
    summary: {
      ja: '弾幕を擦ってダイスとイカサマチップを稼ぎ、0.25倍速のスロー中にタロットと出目操作で運命神を撃ち砕く3D弾幕ローグライトシューター。',
      zh: '在被塔罗神明统治的西部荒野，靠极限擦弹闪避攒骰子与「出千币 +2」，在 0.25 倍子弹时间里选牌押注、把胜率从 50% 拉到 83%，轰碎命运神规则的 3D 弹幕肉鸽射击企划。',
      en: 'A 3D bullet-hell roguelite shooter set in a Tarot-ruled Wild West: graze-dodge bullets to earn dice and +2 loaded chips, pick Tarot cards in 0.25x slow motion, push odds from 50% to 83%, and shatter Fate Gods’ rules.',
    },
    designIntent: {
      ja: 'ローグライトの「運が悪いだけで理不尽に負ける」不満を、アクションの上手さでねじ伏せる快感へ反転させた企画。素のダイス勝率50%を、弾幕回避で稼いだ「+2補正」で83%まで引き上げ、失敗時にも最低保証を残すことで、攻めのギャンブルが気持ちよく成立します。',
      zh: '针对肉鸽游戏常被诟病的“纯因脸黑暴毙”，用动作操作把运气握回玩家自己手里：裸掷骰子胜率 50% 且带保底效果，只要敢迎着弹幕擦弹闪避攒出「出千币 +2」，就能亲手把胜率拉高到 83%，让每一次绝境豪赌都既有心跳感又讲道理。',
      en: 'Built to solve roguelite RNG frustration with action skill: raw dice rolls sit at 50% with a guaranteed floor effect, while brave graze-dodging earns +2 loaded chips that push success to 83%—turning high-stakes gambling into an earned skill payoff.',
    },
    keyMechanics: {
      ja: [
        '擦弾回避 → 0.25倍速カード選択 → ダイス押注の三拍子：弾幕ギリギリを避けるほどダイスと「+2チップ」が溜まり、反撃の切り札が増える。',
        '3層のタロット手札構築：常時使える小アルカナ（《ソードのナイト》で360°弾幕消去）、大アルカナ正位（《XVII・星》）、残血限定の逆位大逆転札（《XVI・塔（逆）》）を使い分ける。',
        '神のルールごと撃ち砕くボス戦：《XIX・太陽》や《XX・審判》など運命神はプレイヤーの手札を封印する禁令を発動。あえて封印札へダイスを賭けて成功させれば、禁令ごと吹き飛ばしボスを大硬直へ追い込める。',
      ],
      zh: [
        '擦弹充能 → 0.25x 慢放选牌 → 押注翻盘三步决斗：越敢迎着弹幕极限闪避，手里的骰子与「出千币 +2」筹码就越多，胜率可从 50% 直接抬升至 83%。',
        '三层塔罗手牌构筑：随时防身的小阿尔卡纳常规牌（如《宝剑骑士》360° 震碎全屏弹幕）、闪避触发的大阿尔卡纳正位王牌（《XVII·星星》），以及残血限定一击回血翻盘的逆位牌（《XVI·高塔（逆）》）。',
        '当面轰碎命运神禁令：小阿尔卡纳四大使徒构成压迫敌群，《XIX·太阳》《XX·审判》等命运神 Boss 会强行改写规则封印手牌；故意对封印牌押注骰子并成功，即可连封印带 Boss 一起击碎打出大瘫痪。',
      ],
      en: [
        'Three-beat duel loop: graze-dodge dense bullet patterns to stock dice and +2 loaded chips → pick Tarot cards in 0.25x slow-mo → wager dice to push odds from 50% to 83% and shatter the screen.',
        'Three-tier Tarot hand: Minor Arcana utility (Knight of Swords 360° bullet clear), Upright Major Arcana bursts (XVII: The Star), and low-HP Reversed comeback cards (XVI: The Tower Reversed).',
        'Shattering Fate Gods’ decrees: bosses like XIX: The Sun and XX: Judgement rewrite rules by sealing your hand—deliberately wagering dice on a sealed card breaks the decree and staggers the god wide open.',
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
  },
  {
    id: 'level-builder',
    code: 'LEVEL BUILDER',
    span: 'normal',
    image: WORK_ILLUSTRATIONS.levelTopography,
    roleTag: {
      ja: 'レベル設計ツール',
      zh: '关卡设计工具',
      en: 'Level design tool',
    },
    role: {
      ja: '個人制作。企画・設計・実装をすべて担当しました。',
      zh: '个人制作，负责企划、设计与实现全部内容。',
      en: 'Solo project — planning, design and implementation.',
    },
    engineTag: 'Three.js / Web',
    year: '2026',
    title: {
      ja: 'Level Builder',
      zh: 'Level Builder',
      en: 'Level Builder',
    },
    summary: {
      ja: 'ブラウザでグレーボックスを組み、視界やジャンプ軌道を確認しながらステージの動線を試せるツールです。',
      zh: '在浏览器搭建白盒关卡，通过角色视野和跳跃轨迹验证关卡动线。',
      en: 'A browser-based greybox editor for checking sight lines, jump trajectories and level routes.',
    },
    designIntent: {
      ja: '次の足場が見えるか、そこまで跳べるか。ステージを組む途中で、視点を切り替えたり実際に動いたりしながら確認できるようにしました。',
      zh: '在搭建关卡的过程中，就能检查下一处平台是否看得见、跳得到，并实际操作角色走一遍路线。',
      en: 'The editor lets you check whether a player can see or reach the next platform while the level is still being laid out.',
    },
    keyMechanics: {
      ja: [
        '3つのビューを連動させ、配置を確認する。',
        'プレイヤーの視界とジャンプ軌道を表示する。',
        'ブラウザ内で動線を試し、Unity C#、glTF、OBJに書き出す。',
      ],
      zh: [
        '通过联动的三个视口检查布局。',
        '显示角色视野与跳跃轨迹。',
        '在浏览器中试玩动线，支持导出 Unity C#、glTF、OBJ。',
      ],
      en: [
        'Inspect placement across three linked views.',
        'Visualize player sight lines and jump trajectories.',
        'Playtest routes in the browser and export to Unity C#, glTF or OBJ.',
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
    playUrl: LEVEL_BUILDER_URL,
  },
  {
    id: 'gs-particle-studio',
    code: 'GS PARTICLE STUDIO',
    span: 'normal',
    image: WORK_ILLUSTRATIONS.particleStudio,
    roleTag: {
      ja: 'エフェクト制作ツール',
      zh: '特效制作工具',
      en: 'Effects authoring tool',
    },
    role: {
      ja: '個人制作。エディタとランタイムの企画・実装を担当しました。',
      zh: '个人制作，负责编辑器与运行时的企划和实现。',
      en: 'Solo project — planning and building both the editor and the runtime.',
    },
    engineTag: 'VFX / Tool',
    year: '2026',
    title: {
      ja: 'GSParticleStudio',
      zh: 'GSParticleStudio',
      en: 'GSParticleStudio',
    },
    summary: {
      ja: '魔法エフェクトを制作するためのパーティクルエディタです。複数のレイヤーを重ねて演出を組み立てます。',
      zh: '用于制作魔法特效的粒子编辑器。通过叠加多个图层组合演出。',
      en: 'A particle editor for spell effects. It layers multiple elements to build an effect.',
    },
    designIntent: {
      ja: '魔法の発動から消えるまでの変化を、複数のレイヤーに分けて調整できるようにしました。',
      zh: '把魔法从发动到消散的演出拆成多个图层，便于分别调整。',
      en: 'Separate a spell’s buildup, burst and fade into layers that can be adjusted independently.',
    },
    keyMechanics: {
      ja: [
        '魔法の演出をレイヤーに分ける。',
        '複数のレイヤーを重ねて一つのエフェクトにする。',
        '専用ランタイムで再生する。',
      ],
      zh: [
        '把魔法演出拆分成图层。',
        '叠加多个图层组合成一个特效。',
        '通过专用运行时播放。',
      ],
      en: [
        'Separate a spell effect into layers.',
        'Combine those layers into one effect.',
        'Play it through a dedicated runtime.',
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
  },
];

type WorkDesignNote = {
  challenge: Record<Locale, string>;
  solution: Record<Locale, string>;
  result: Record<Locale, string>;
};

export const WORK_DESIGN_NOTES: Record<string, WorkDesignNote> = {
  'arcane-chronicle': {
    challenge: {
      ja: '魔法を単なる遠距離ボタンにせず、戦闘中に呪文を組み立てる緊張感を作る。',
      zh: '不把魔法做成单键远程技，让玩家在实战中体验现场咏唱与构筑术式的张力。',
      en: 'Make spellcasting feel like live incantation assembly rather than a one-button ranged attack.',
    },
    solution: {
      ja: '近接で魔力と隙を作り、LB長押し符文入力・精密詠唱・四属性連携を一つの流れに接続。',
      zh: '近战剑击回魔并创造空档，把按住 LB 符文装填、逐格精准咏唱与四属性联动串进同一套战斗循环。',
      en: 'Pair mana-restoring swordplay with LB rune chambering, per-step precision timing, and four-element synergies.',
    },
    result: {
      ja: '短コマンドで隙を突き、精密詠唱と急冷ブレイクで大魔法へ繋ぐ攻防が成立。',
      zh: '短指令抓小破绽、精准咏唱与急冷破防接大魔法，操作精度与战术选择形成清晰回报。',
      en: 'Short commands punish brief openings while precision casts and Quench Breaks set up high-impact finishers.',
    },
  },
  sunderplate: {
    challenge: {
      ja: '1v1近接戦を単調なHPの削り合いにせず、狙う部位ごとに戦況が変わる体験にする。',
      zh: '打破 1v1 拼刀只是互磨血条的单调感，让“打哪里”真正改写对手接下来的战斗方式。',
      en: 'Keep 1v1 melee duels from becoming flat HP trades by making target choice reshape enemy behavior.',
    },
    solution: {
      ja: '六方向攻防＋「装甲破壊→露出部位損傷」の二段階設計と、スタミナ消費型のフェイント取消を導入。',
      zh: '设计六方向攻防、“破甲→露出→部位受损”两阶段机制，以及有耐力与硬直代价的取消变招虚晃。',
      en: 'Combine 6-direction stances, two-stage armor/limb crippling, and stamina-costly pre-swing feint cancels.',
    },
    result: {
      ja: '剣腕を弱らせて安全を取るか、露出胴で決着を急ぐか、毎合の読み合いが成立。',
      zh: '每一回合都需在“废四肢降反击”与“直取头胸抢决胜”之间权衡，受损结果持续影响残局。',
      en: 'Every exchange becomes a crisp trade-off between crippling limbs for control or rushing exposed vital zones.',
    },
  },
  'destiny-breaker': {
    challenge: {
      ja: 'ローグライトの運要素で理不尽に負けるストレスを抑えつつ、一発逆転の賭けを残す。',
      zh: '既保留塔罗与骰子一击翻盘的赌徒爽感，又避免“纯因运气差暴毙”的挫败感。',
      en: 'Preserve high-stakes Tarot & dice comebacks without punishing players for bad luck alone.',
    },
    solution: {
      ja: '弾幕の擦弾回避で「+2チップ」を稼ぎ、0.25倍速で手札を選んで勝率を50%から83%へ引き上げる。',
      zh: '用擦弹极限闪避赚取「出千币 +2」，在 0.25 倍子弹时间里选牌押注，亲手把胜率拉高至 83% 且失败带保底。',
      en: 'Reward graze-dodging with +2 loaded chips to lift 0.25x bullet-time Tarot wagers from 50% to 83% with a floor effect.',
    },
    result: {
      ja: '回避の上手さがそのまま運をねじ伏せる武器になり、神の封印ルールごと砕く爽快感を実現。',
      zh: '闪避越敢贴脸、改命筹码越足，甚至能故意押注被命运神封印的手牌当面破局打瘫 Boss。',
      en: 'Daring dodging becomes the fuel that bends fate—even letting you wager on sealed cards to shatter Boss decrees.',
    },
  },
  'level-builder': {
    challenge: {
      ja: '配置を考えながら、視界や移動可能な範囲を確認する。',
      zh: '在搭建布局的同时确认玩家视野和可到达范围。',
      en: 'Check sight and reach while the layout is still taking shape.',
    },
    solution: {
      ja: '足場の配置をグレーボックスで組み、どこが見えるか、どこまで移動できるかを確認します。',
      zh: '先搭建白盒，确认玩家站在这里能看到哪里、能移动到哪里。',
      en: 'Use greyboxes to test where a player can see and move from a given point.',
    },
    result: {
      ja: '3ビューとブラウザ試遊で配置と動線を確認できます。',
      zh: '三个联动视口与浏览器试玩可用于验证布局和动线。',
      en: 'Three linked views and browser playtesting support layout checks.',
    },
  },
  'gs-particle-studio': {
    challenge: {
      ja: '発動から消失までの演出を個別に調整する。',
      zh: '分别调整魔法从发动到消失的各段演出。',
      en: 'Adjust the buildup, burst and fade as individual elements.',
    },
    solution: {
      ja: '演出を複数のレイヤーに分けて構成する。',
      zh: '将演出分成多个可单独调整的图层。',
      en: 'Build the effect from individually editable layers.',
    },
    result: {
      ja: '重ねたレイヤーを専用ランタイムで再生できます。',
      zh: '组合后的特效可在专用运行时播放。',
      en: 'Layered effects play back in a dedicated runtime.',
    },
  },
};
