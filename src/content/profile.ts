import type { Locale } from './interface-copy';
import syncedPlayHistory from './generated/play-history.json';
import playExclusions from './play-exclusions.json';

type Text = Record<Locale, string>;

export type ProfileTopic = 'intro' | 'qa' | 'playlog' | 'skills';

/* ------------------------------------------------------------------
 * 詳しい自己紹介（段落ごとに見出しと本文）
 * ------------------------------------------------------------------ */

export interface IntroSection {
  heading: Text;
  body: Text;
}

/** トップページの自己紹介カードに表示する短い要約 */
export const INTRO_CARD_SUMMARY: Text = {
  ja: 'ゲームプランナー志望。日本で制作を学び、プロトタイプで確かめながら設計しています。',
  zh: '目标游戏策划，目前在日本学习游戏制作，习惯先做可玩原型再打磨设计。',
  en: 'Aspiring game designer studying in Japan, prototyping early to test and refine ideas.',
};

export const INTRO_SECTIONS: IntroSection[] = [
  {
    heading: { ja: 'はじめまして', zh: '你好', en: 'Hello' },
    body: {
      ja: 'Soraです。ゲームプランナーを目指し、日本で制作を学びながら、Unityでのチーム開発や検証ツールの個人制作に取り組んでいます。',
      zh: '我是 Sora。目标成为游戏策划，目前在日本学习游戏制作，用 Unity 参与团队开发，也独立制作辅助验证的工具。',
      en: 'I am Sora. Aiming to become a game designer, I study in Japan while working on a Unity team project and building custom testing tools.',
    },
  },
  {
    heading: { ja: '制作を始めたきっかけ', zh: '开始做游戏的契机', en: 'Why I make games' },
    body: {
      ja: 'コロナ禍の先の見えない時期に、いくつものゲームに支えられ、作品が人に与える力を実感しました。受け取った感動や前へ進む力を、今度は自分の手で誰かへ届けたいのが原点です。',
      zh: '疫情那段充满不确定性的时期，是游戏给了我莫大的力量与慰藉。亲身感受到作品对人的支撑后，我也想亲手做游戏，把这份前行的力量传递给更多人。',
      en: 'During the uncertainty of the pandemic, games gave me real strength and comfort. Feeling how deeply a game can support someone made me want to build games and pass that power on.',
    },
  },
  {
    heading: { ja: '制作の進め方', zh: '制作方式', en: 'How I work' },
    body: {
      ja: '言葉だけで説明するより、動くプロトタイプで実際の画面や手触りを見せるほうが意図は正確に伝わります。企画の核を早めに形にして確かめ合い、足りない検証ツールは自作しています。',
      zh: '比起只靠文字说明，直接做出可动的原型来展示实际效果，更能准确传递设计意图。我习惯先尽早把核心做成原型一起试玩打磨，缺趁手的验证工具时也会自己动手做。',
      en: 'Showing a working prototype communicates design intent far better than words alone. I bring the core idea into a playable build early to test and refine it, building custom tools whenever needed.',
    },
  },
  {
    heading: { ja: '取り組んでいる領域', zh: '专注方向', en: 'Focus' },
    body: {
      ja: 'バトルでは戦闘中に「いつ何をするか」の判断と駆け引きを設計。レベルではグレーボックスでジャンプ軌道・視界・動線を検証し、心地よい空間を作っています。',
      zh: '战斗设计上，专注塑造“何时出手、如何取舍”的判断与博弈；关卡设计上，用白盒反复校验跳跃轨迹、视野引导与动线，让空间自然说话。',
      en: 'In combat design, I focus on moment-to-moment choices—what to commit to and when. In level design, I greybox jump arcs, sight lines, and routes so spaces guide players naturally.',
    },
  },
];

/** 自己紹介ページの基本情報の横に置く本人の写真の説明（画像は assets/photos/profile-fuji.webp） */
export const PROFILE_PHOTO_CAPTION: Text = {
  ja: '富士山で迎えたご来光',
  zh: '在富士山上迎来的日出',
  en: 'Sunrise on Mt. Fuji',
};

/*
 * 自己紹介ページの「趣味」「好きなゲーム」「長所・短所」
 */
export type InterestIconId =
  | 'game'
  | 'anime'
  | 'movie'
  | 'photo'
  | 'mountain'
  | 'travel';

export type InterestGroupId = 'media' | 'outdoor';

export interface InterestItem {
  id: InterestIconId;
  group: InterestGroupId;
  label: Text;
}

export const INTEREST_GROUPS: { id: InterestGroupId; label: Text }[] = [
  { id: 'media', label: { ja: '物語・映像', zh: '视听与叙事', en: 'Stories & Media' } },
  { id: 'outdoor', label: { ja: 'フィールド・記録', zh: '远行与观察', en: 'Outdoors & Field' } },
];

export const INTERESTS: InterestItem[] = [
  { id: 'game', group: 'media', label: { ja: 'ゲーム', zh: '游戏', en: 'Games' } },
  { id: 'anime', group: 'media', label: { ja: 'アニメ', zh: '动画', en: 'Anime' } },
  { id: 'movie', group: 'media', label: { ja: '映画', zh: '电影', en: 'Film' } },
  { id: 'photo', group: 'outdoor', label: { ja: '写真', zh: '摄影', en: 'Photos' } },
  { id: 'mountain', group: 'outdoor', label: { ja: '登山', zh: '登山', en: 'Hiking' } },
  { id: 'travel', group: 'outdoor', label: { ja: '旅行', zh: '旅游', en: 'Travel' } },
];

/** トップページのカードに 2×2 で表示する代表的な趣味（4件） */
export const FEATURED_INTEREST_IDS: InterestIconId[] = ['game', 'anime', 'photo', 'mountain'];

export const INTEREST_NOTE: Text = {
  ja: 'これらの趣味はすべて制作に生きています。物語や映像からは演出のテンポや感情の動かし方を学び、写真・登山・旅行で体得した光や構図、起伏の感覚をレベルや体験設計へ落とし込んでいます。',
  zh: '这些兴趣最终都会反哺到制作里。视听与故事作品帮我打磨节奏、情绪与演出判断；摄影、登山和旅行则锻炼我对光影、构图与地形起伏的观察，直接带进关卡与体验设计中。',
  en: 'All of these interests feed back into my design work. Stories and film sharpen my sense of pacing and framing, while photography, hiking, and travel train my eye for light, composition, and elevation.',
};

/** 好きなゲーム BEST 10（上から 1 位〜10 位） */
export const FAVORITE_GAMES: Text[] = [
  { ja: 'デス・ストランディング', zh: '死亡搁浅', en: 'Death Stranding' },
  { ja: 'Outer Wilds', zh: '星际拓荒', en: 'Outer Wilds' },
  { ja: 'Portal 2', zh: '传送门 2', en: 'Portal 2' },
  { ja: 'ANIMAL WELL', zh: '动物井', en: 'ANIMAL WELL' },
  { ja: 'ELDEN RING', zh: '艾尔登法环', en: 'ELDEN RING' },
  { ja: 'God of War', zh: '战神', en: 'God of War' },
  { ja: 'It Takes Two', zh: '双人成行', en: 'It Takes Two' },
  { ja: 'バイオハザード RE:4', zh: '生化危机 4 重制版', en: 'Resident Evil 4' },
  { ja: 'The Last of Us', zh: '最后生还者', en: 'The Last of Us' },
  { ja: 'League of Legends', zh: '英雄联盟', en: 'League of Legends' },
];

export interface Trait {
  title: Text;
  body: Text;
}

/** 長所（性格・思考の傾向） */
export const STRENGTHS: Trait[] = [
  {
    title: { ja: '探究心と観察力', zh: '探究心与观察力', en: 'Curiosity & observation' },
    body: {
      ja: '心を動かされた体験を「なぜ面白いか」「どこで引っかかったか」まで言葉にして掘り下げます。作品だけでなく、旅先や日常の風景からも構成のヒントを拾います。',
      zh: '面对打动或卡壳的体验，习惯追问背后原因、把直觉拆成清晰逻辑；无论看作品还是在旅途中，都会留心细节与结构。',
      en: 'When an experience moves or frustrates me, I dig into why it worked or missed—picking up structural cues from games, film, and everyday places.',
    },
  },
  {
    title: { ja: '没頭力と粘り強さ', zh: '专注度与韧性', en: 'Deep focus & persistence' },
    body: {
      ja: '一度向き合うと決めたことには腰を据え、納得いくまで試行錯誤を続けられます。すぐ答えが出ない課題でも、手応えを探りながら粘り強く最後までやり切ります。',
      zh: '一旦认定方向就愿意沉下心长期投入，面对没有现成答案的问题也能耐住性子反复摸索，遇到瓶颈也会稳住节奏把事情走完。',
      en: 'Once I commit to a task, I stay locked in for the long haul—keeping steady momentum and iterating through friction even when answers come slowly.',
    },
  },
  {
    title: { ja: '自走する行動力', zh: '行动力与自驱力', en: 'Proactive self-drive' },
    body: {
      ja: '疑問や壁に当たったとき、指示を待つ前に自分で仮説を立てて動いてみます。条件が足りなくても受け身で諦めず、自分の手で突破口を探す姿勢を大切にしています。',
      zh: '遇到未知或卡点时不习惯原地等指令，而是先立假设、先迈出第一步试错；哪怕条件不完备，也会主动寻找推进下去的切口。',
      en: 'When I hit an obstacle or open question, I form a hypothesis and take the first step myself rather than waiting passively for ideal conditions.',
    },
  },
  {
    title: { ja: '体験に対する感受性', zh: '细腻的感受力', en: 'Sensitivity to experience' },
    body: {
      ja: '物語の余韻や場の空気、ふとした景色に心が動きやすく、その実感を内側に留めておけます。誰かを支える体験を作りたい思いも、受け手としての感動が原点です。',
      zh: '对情绪起伏、空间氛围和细微节奏比较敏感，容易与作品和风景共鸣；想做能带给别人力量的作品，也源于这份体验者视角。',
      en: 'I stay attuned to mood, pacing, and quiet details in stories and spaces—and my drive to create moving games comes directly from those moments.',
    },
  },
];

/** 短所と、その向き合い方（長所と表裏一体の個人的な傾向） */
export const WEAKNESSES: Trait[] = [
  {
    title: { ja: '興味が広がりすぎることがある', zh: '好奇心强，想法容易发散', en: 'Letting ideas branch too wide' },
    body: {
      ja: '面白そうな切り口を見つけると連想が広がり、優先度がぼやけることがあります。先に「いま伝えたい核」を一文で固定し、支線の案はメモへ逃がして整理しています。',
      zh: '遇到有趣的方向容易不断联想延伸，把范围铺得太宽。现在的习惯是动身前先用一句话锚定核心目标，支线念头记进备忘录。',
      en: 'Intriguing angles easily branch my thoughts and dilute priorities, so I lock a one-sentence core goal up front and park side ideas in a separate backlog.',
    },
  },
  {
    title: { ja: '細部にこだわりすぎて時間をかけがち', zh: '容易过度钻研细节', en: 'Over-polishing details' },
    body: {
      ja: '小さな違和感が気になり調整に没頭して、全体の歩みを落としてしまうことがあります。あらかじめ期限と合格ラインを決め、全体を通してから細部を詰めるようにしています。',
      zh: '对在意的地方很难将就，容易在局部反复琢磨拖慢整体节奏。现在会提前划定时间节点与及格线，先把整体跑通再精修细节。',
      en: 'Noticing a small flaw can pull me into over-tuning at the expense of pace, so I set timeboxes and finish a complete rough pass before polishing.',
    },
  },
  {
    title: { ja: 'まず自分で抱え込んでしまいやすい', zh: '习惯先自己扛', en: 'Shouldering problems alone too long' },
    body: {
      ja: '自力で解こうとするあまり、詰まったときの相談や共有が遅れがちです。「一定時間進まなければ相談する」とルールを決め、途中の状態でも早めに共有しています。',
      zh: '遇到难题下意识想靠自己查清扛过去，有时会拖晚求助时机。现在给自己立了规矩：卡壳超过一定时间就开口，半成品也主动对齐。',
      en: 'My instinct to solve problems alone can delay asking for help, so I set a time limit when stuck and make a habit of sharing work in progress early.',
    },
  },
  {
    title: { ja: '慎重すぎて発言まで時間がかかる', zh: '表达前偏慎重、慢热', en: 'Overthinking before speaking up' },
    body: {
      ja: '頭の中で整理しきってから話す癖があり、議論で最初の一言が遅れがちです。完璧な結論を待たず、「今の仮説ですが」と早めに考えを出し、対話で磨くよう意識しています。',
      zh: '开口前习惯把逻辑推演完整，多人讨论时容易慢半拍。现在会提醒自己不必等完美答案，先抛出阶段性假设，在交流中一起完善。',
      en: 'I tend to rehearse my logic fully before speaking, which slows me down in discussions—so I practice sharing early hypotheses openly and refining them together.',
    },
  },
];

/* ------------------------------------------------------------------
 * 自問自答の補足プロフィール（10問）
 * 対談ではなく自分への問いかけとして、設計観・検証・チーム開発・日常の視点を掘り下げる
 * ------------------------------------------------------------------ */

export interface ProfileQA {
  q: Text;
  a: Text;
}

export const PROFILE_QA: ProfileQA[] = [
  {
    q: {
      ja: '良いバトル・良いレベルに欠かせない核は？',
      zh: '好战斗与好关卡，最不能缺的核心是什么？',
      en: 'What makes a combat encounter or level truly work?',
    },
    a: {
      ja: 'バトルでは明確なリスクとリターンの判断、そして操作に応える気持ちよい手触り。レベルでは説明に頼らず空間自体が視線とテンポを導き、解法の余白があることだと考えています。',
      zh: '战斗上，离不开清晰的风险回报取舍与干脆扎实的操作反馈；关卡上，则是不用堆砌教程、空间本身就能引导视线与节奏，同时留出玩家自行破局的余地。',
      en: 'For combat: clear risk-reward decisions backed by crisp feedback. For levels: spaces that guide sight lines and pacing naturally without tutorials while leaving room for player-driven solutions.',
    },
  },
  {
    q: {
      ja: '初期検証ではアイデアと手触り、どちらを先に見る？',
      zh: '早期验证阶段，先保核心创意还是先磨基础手感？',
      en: 'Early on: prove the core idea first, or polish the feel?',
    },
    a: {
      ja: 'まずはアイデアの検証を先に置きます。最小限のプロトタイプで「遊び自体が本当に面白いか」を確かめ、核が成立してから手触りの作り込みに時間を注ぎます。',
      zh: '早期会先保核心创意。先用极简原型尽快验证“点子本身到底好不好玩”，确认玩法骨架成立后，再集中精力把基础手感打磨到位。',
      en: 'Core idea first. With a bare-bones prototype, I verify whether the concept itself is genuinely fun before investing heavy time into polishing feel.',
    },
  },
  {
    q: {
      ja: 'チームで意見が割れたとき、どう折り合いをつける？',
      zh: '团队意见出现分歧时，怎么推进共识？',
      en: 'When the team disagrees on a direction, how to resolve it?',
    },
    a: {
      ja: 'まず「プレイヤーに何を感じてほしいか」という体験のゴールへ立ち戻ります。そのうえで言葉だけで押し切らず、小さな試作や比較案を作り、実機の手触りで判断を揃えます。',
      zh: '先拉回到“希望玩家感受到什么”的体验目标对齐；然后不只靠口头争论，而是尽快做出可玩原型或小对比案，看着实机效果一起决定。',
      en: 'First realign on what the player should feel, then stop debating in the abstract—build a quick prototype or comparison and decide from real play.',
    },
  },
  {
    q: {
      ja: 'チームの中で担いたい役割と、理想の進め方は？',
      zh: '在团队中，想扮演什么角色、期待怎样的协作？',
      en: 'What role I want on a team, and what culture fits best?',
    },
    a: {
      ja: '試作やツールで企画と実装の橋渡しをしつつ、バトルやレベルの核を深く掘り下げる役割が合っています。メンバーの意見を束ねて、率直なフィードバックで素早く試せる環境が理想です。',
      zh: '适合当串联策划与实现的桥梁——讲清意图、搭原型做工具加速迭代，同时专注攻坚战斗和关卡核心，把队友的亮点整合进同一目标。最期待坦诚反馈、敢快速试错的团队氛围。',
      en: 'I fit best bridging design and implementation through prototypes and tools while digging deep into combat or level systems and uniting teammates’ ideas—ideally in a candid, fast-iterating team.',
    },
  },
  {
    q: {
      ja: '3〜5年後、どんなゲームプランナーを目指している？',
      zh: '未来 3～5 年，想成长为怎样的游戏策划？',
      en: 'Where do I aim to grow over the next 3 to 5 years?',
    },
    a: {
      ja: 'バトルやレベルの核を自分の責任で設計でき、技術面の落とし込みまで見渡せるプランナーが目標です。開発全体の視座も磨き、将来は中核パートや作品の方向性を牽引したいと考えています。',
      zh: '希望成长为能独当一面负责战斗、关卡等核心玩法、同时懂技术落地的策划；并持续打磨全链路视角，未来能主导核心体验模块乃至整部作品的方向。',
      en: 'I aim to become a designer who can independently own core combat or level pillars while understanding technical execution—gradually broadening my view to lead a major pillar or full game direction.',
    },
  },
  {
    q: {
      ja: '行き詰まったときや試作が噛み合わないときの突破口は？',
      zh: '策划卡壳或原型玩着不对劲时，如何破局？',
      en: 'How to break through a creative block or an off-feeling prototype?',
    },
    a: {
      ja: '一人で煮詰まらないよう3つの切り替えを使います。第三者に遊んでもらい生の引っかかりを観察すること、名作やあえて失敗例を分解し直すこと、そして画面を離れて散歩や登山・写真で頭をリセットすることです。',
      zh: '不会一个人硬钻死胡同，常用三种方式切视角：拉别人试玩，直接观察第三方的卡点和吐槽；重拆同类型名作或反向看失败案例找灵感；或者暂离屏幕去散步、登山、拍照重启脑子。',
      en: 'Three ways I break tunnel vision: watch someone else playtest and stumble, dissect both standout hits and failures in the genre, or step away for a walk, hike, or photo session to reset.',
    },
  },
  {
    q: {
      ja: '新しいゲームを触るとき、最初に見る点と冷める点は？',
      zh: '上手一款新游戏，最先看什么、最容易被什么劝退？',
      en: 'What catches my eye first in a new game—and what pulls me out?',
    },
    a: {
      ja: 'まず移動や攻撃の応答性など基礎の手触りを見ます。一方で、露骨な数値補正や世界観と遊びのちぐはぐさ、新しい変化がないまま同じ作業を繰り返させるテンポの悪さにはすぐ冷めてしまいます。',
      zh: '最先留意移动、攻击、受击等基础手感和响应干不干脆；最容易出戏的是机制与体验割裂（数值暗箱太露骨、玩法与叙事各演各的），以及缺乏新变量的重复作业。',
      en: 'I check basic control feel and responsiveness first. What pulls me out fastest is a disconnect between systems and narrative, obvious hidden tuning, or padded repetition without new variables.',
    },
  },
  {
    q: {
      ja: 'ゲームで一番心を動かされる瞬間は？',
      zh: '什么样的游戏瞬间最能打动我？',
      en: 'What moments in games hit me hardest?',
    },
    a: {
      ja: '自分の観察で仕組みを見抜いた「なるほど」の発見、張り詰めた戦闘で敵を読み切って逆転した手応え、遊びと音楽・演出が一気に噛み合う高揚感、長い旅の末に視界が開ける余韻——プレイから感情が立ち上がる瞬間に一番心を動かされます。',
      zh: '靠自己观察悟出机制的“原来如此”，高压战斗读懂招式极限反杀的畅快，机制、音乐与演出同时爆发的高潮，以及跨越漫长旅途后豁然开朗的余韵——只要情绪是靠游玩本身挣出来的，就最难忘。',
      en: 'Moments where emotion is earned through play: an “aha!” from observation, reading a tough boss for a clutch turnaround, gameplay colliding with music at a climax, and the quiet release after a long trek.',
    },
  },
  {
    q: {
      ja: '登山・旅行・写真の体験からゲームへ持ち込みたい感覚は？',
      zh: '登山、旅游与摄影里，哪些真实体验想带进游戏？',
      en: 'What real-world feelings from hiking, travel, and photography belong in a game?',
    },
    a: {
      ja: '尾根や森を抜けた瞬間に視界が開ける高低差の快感、地図なしでも曲がり角の先を覗きたくなる街歩きの探索感、写真で意識する光と霧の奥行き、そして長い道行きの静かな孤独。環境そのものが語る空気感をゲームで再現したいです。',
      zh: '翻过山脊或密林后视野骤然打开的高低差，陌生街角藏着未知风景、不用地图也想往前走的探索欲，摄影里的光雾与前中远景层次，以及长途跋涉时的静谧孤独——想让环境本身承担情绪叙事。',
      en: 'The sudden vista after cresting a ridge, the urge to peek around unfamiliar street corners without a map, layered light and mist from photography, and the quiet solitude of a long trek where the environment carries the mood.',
    },
  },
  {
    q: {
      ja: 'アニメ・小説・映画の中で、制作に影響している表現は？',
      zh: '动画、小说与电影中，哪些表达方式最影响我的创作？',
      en: 'Outside games, what qualities in anime, novels, and film shape my taste?',
    },
    a: {
      ja: '語りすぎず受け手に余韻を委ねる抑制された物語、過酷な旅路で絆と前へ進む力が生まれる成長譚、予想を覆す世界観の構造、そして緊張感のあるカメラワークや光・音の緩急に強く影響を受けています。',
      zh: '偏爱克制留白、把情绪和余韵交还观众的叙事，以及绝境旅途中彼此羁绊、获得前行力量的成长故事；也特别着迷反转的世界观结构，和富有张力的镜头调度、光影与视听节奏。',
      en: 'Restrained storytelling that leaves room for afterglow, journeys where bonds and strength grow through adversity, bold worldbuilding with structural twists, and tense camera blocking, lighting, and audiovisual rhythm.',
    },
  },
];

/* ------------------------------------------------------------------
 * プレイ履歴（プラットフォーム別）
 * 成就・トロフィー・実績は、それぞれのゲームの下に表示します。
 * TODO: 実際に遊んだタイトルに置き換えてください。
 *   hours        … プレイ時間（不明なら省略）
 *   achievements … 解除数 / 総数（Steam 実績・PS トロフィー共通）
 *   trophies     … PlayStation のみ。グレード別の獲得数
 * ------------------------------------------------------------------ */

export type PlatformId = 'steam' | 'playstation' | 'xbox';

export interface PlatformInfo {
  id: PlatformId;
  label: string;
  /** 実績の呼び方 */
  achievementLabel: Text;
  color: string;
  /** true にするとサイトに表示しない（データは残る） */
  hidden?: boolean;
}

export const PLATFORMS: PlatformInfo[] = [
  {
    id: 'steam',
    label: 'Steam',
    achievementLabel: { ja: '実績', zh: '成就', en: 'Achievements' },
    color: '#1B2838',
  },
  {
    id: 'playstation',
    label: 'PlayStation',
    achievementLabel: { ja: 'トロフィー', zh: '奖杯', en: 'Trophies' },
    color: '#0070D1',
  },
  {
    id: 'xbox',
    label: 'Xbox',
    achievementLabel: { ja: '実績', zh: '成就', en: 'Achievements' },
    color: '#107C10',
    // 記録が少ないため非表示（表示するときはこの行を消す）
    hidden: true,
  },
];

export type TrophyRank = 'platinum' | 'gold' | 'silver' | 'bronze';

export const TROPHY_RANK_LABEL: Record<TrophyRank, Text> = {
  platinum: { ja: 'プラチナ', zh: '白金', en: 'Platinum' },
  gold: { ja: 'ゴールド', zh: '金', en: 'Gold' },
  silver: { ja: 'シルバー', zh: '银', en: 'Silver' },
  bronze: { ja: 'ブロンズ', zh: '铜', en: 'Bronze' },
};

export interface PlayRecord {
  id: string;
  title: string;
  platform: PlatformId;
  /** PS5 / PS4 など機種を書きたいとき */
  device?: string;
  /** カバー画像の URL */
  image?: string;
  hours?: number;
  /** ゲーム以外（Steam のソフトウェアなど）。合計には入れるが一覧には載せない */
  excluded?: boolean;
  achievements?: { unlocked: number; total: number };
  trophies?: Record<TrophyRank, number>;
  /** PlayStation のみ。グレード別のトロフィー総数 */
  trophyTotals?: Record<TrophyRank, number>;
  /** Steam のみ。解除した実績のアイコン（取得率の低い順） */
  achievementIcons?: { name: string; rate: number; icon: string }[];
  note?: Text;
}

/** 自動取得のデータがまだないときに表示する見本 */
const SAMPLE_PLAY_RECORDS: PlayRecord[] = [
  {
    id: 'steam-1',
    title: 'Game Title 1',
    platform: 'steam',
    hours: 0,
    achievements: { unlocked: 0, total: 0 },
    note: {
      ja: 'TODO: 印象に残った点を一行で',
      zh: 'TODO：用一句话写印象最深的地方',
      en: 'TODO: one line on what stood out',
    },
  },
  {
    id: 'ps-1',
    title: 'Game Title 2',
    platform: 'playstation',
    device: 'PS5',
    hours: 0,
    achievements: { unlocked: 0, total: 0 },
    trophies: { platinum: 0, gold: 0, silver: 0, bronze: 0 },
    note: {
      ja: 'TODO: 印象に残った点を一行で',
      zh: 'TODO：用一句话写印象最深的地方',
      en: 'TODO: one line on what stood out',
    },
  },
];

/* ------------------------------------------------------------------
 * 自動取得したプレイ履歴（npm run sync:play で更新）
 *   generated/play-history.json はスクリプトが書き出すファイルです。直接編集しないでください。
 *   ゲームごとの一言コメントは PLAY_NOTES に、自動取得できない作品は MANUAL_PLAY_RECORDS に書きます。
 * ------------------------------------------------------------------ */

type SyncedPlatform = { syncedAt: string; records: PlayRecord[] };
const SYNCED = (syncedPlayHistory as { platforms: Partial<Record<PlatformId, SyncedPlatform>> })
  .platforms;

/** 同期した日付（プラットフォームごと） */
export const PLATFORM_SYNCED_AT: Partial<Record<PlatformId, string>> = Object.fromEntries(
  Object.entries(SYNCED).map(([id, p]) => [id, p?.syncedAt ?? ''])
);

/** 自動取得したゲームに付ける一言コメント。キーはゲームのタイトル（例: "Ghost of Tsushima"） */
export const PLAY_NOTES: Record<string, Text> = {};

/** 自動取得できない作品を手で追加するとき */
export const MANUAL_PLAY_RECORDS: PlayRecord[] = [];

const syncedRecords: PlayRecord[] = Object.values(SYNCED).flatMap((p) => p?.records ?? []);

/* ------------------------------------------------------------------
 * 外すゲーム（play-exclusions.json）
 *   挂機・実績稼ぎ・ゲーム以外 … 一覧にも合計にも入れない
 *   minListHours 未満          … 一覧には出さないが、合計には入れる
 * ------------------------------------------------------------------ */

const normalizeTitle = (name: string) =>
  name.normalize('NFKC').toLowerCase().replace(/[™®©]/g, '').replace(/s+/g, ' ').trim();

const EXCLUDED_PATTERNS = [
  ...playExclusions.idle,
  ...playExclusions.achievementFarming,
  ...playExclusions.notGames,
];

/** 外すゲームか（末尾 * は前方一致） */
export const isExcludedGame = (title: string) => {
  const t = normalizeTitle(title);
  return EXCLUDED_PATTERNS.some((p) =>
    p.endsWith('*') ? t.startsWith(normalizeTitle(p.slice(0, -1))) : t === normalizeTitle(p)
  );
};

/**
 * 一覧に載せてよいか。外したゲームも合計（タイトル数・時間・実績）には入れ、一覧からだけ外す。
 */
export const isListableGame = (r: PlayRecord) =>
  !r.excluded &&
  !isExcludedGame(r.title) &&
  (!playExclusions.excludeNoAchievements || (r.achievements?.total ?? 0) > 0);

/** 一覧に載せる最低プレイ時間 */
export const MIN_LIST_HOURS = playExclusions.minListHours;

export const PLAY_RECORDS: PlayRecord[] = (
  syncedRecords.length > 0 ? [...syncedRecords, ...MANUAL_PLAY_RECORDS] : SAMPLE_PLAY_RECORDS
)
  // 非表示のプラットフォームは合計にも入れない
  .filter((r) => !PLATFORMS.find((p) => p.id === r.platform)?.hidden)
  .map((r) => ({ ...r, note: r.note ?? PLAY_NOTES[r.id] ?? PLAY_NOTES[r.title] }));

/* ------------------------------------------------------------------
 * スキル
 * ------------------------------------------------------------------ */

export interface DesignSkill {
  code: string;
  name: Text;
  desc: Text;
}

export const DESIGN_SKILLS: DesignSkill[] = [
  {
    code: 'BATTLE',
    name: { ja: 'バトルデザイン', zh: '战斗设计', en: 'Combat design' },
    desc: {
      ja: 'リスクとリターンの判断を軸に、攻撃やリソースの駆け引きを設計します。',
      zh: '围绕风险与回报取舍，设计连贯的攻防与资源循环。',
      en: 'Design risk-reward combat loops with clear tactical choices.',
    },
  },
  {
    code: 'LEVEL',
    name: { ja: 'レベルデザイン', zh: '关卡设计', en: 'Level design' },
    desc: {
      ja: 'グレーボックスで視界・軌道・高低差を検証し、自然な動線を組みます。',
      zh: '用白盒验证视野、跳跃轨迹与高低差，构建自然动线。',
      en: 'Greybox sight lines, jump arcs, and elevation into readable routes.',
    },
  },
  {
    code: 'PROTOTYPE',
    name: { ja: 'プロトタイプ・ツール制作', zh: '快速原型与工具制作', en: 'Prototyping & tools' },
    desc: {
      ja: '動く試作でアイデアを早期に検証し、必要な検証ツールも自作します。',
      zh: '用可动原型尽早验证创意，缺验证工具时直接自研。',
      en: 'Validate ideas early with working prototypes and custom tools.',
    },
  },
  {
    code: 'GAME FEEL',
    name: { ja: 'カメラ・手触り・演出', zh: '镜头、手感与演出反馈', en: 'Camera, feel & feedback' },
    desc: {
      ja: '操作の応答性やカメラ、エフェクト演出で気持ちよい手触りを作ります。',
      zh: '通过操作响应、镜头与分层特效，打磨干脆利落的手感。',
      en: 'Shape crisp game feel through responsiveness, camera, and VFX.',
    },
  },
  {
    code: 'BALANCE',
    name: { ja: 'パラメーター・難易度調整', zh: '数值与难度平衡', en: 'Balancing & pacing' },
    desc: {
      ja: 'リソース消費や敵の周期を数値で整理し、緩急ある難度に整えます。',
      zh: '用参数表梳理资源消耗与敌人周期，调整张弛有度的难度。',
      en: 'Balance resource curves, enemy timing, and difficulty pacing.',
    },
  },
  {
    code: 'UI / UX',
    name: { ja: 'UI 動線・プレイヤー誘導', zh: 'UI 动线与玩家引导', en: 'UI flow & player guidance' },
    desc: {
      ja: '視線と情報の優先度を整理し、迷わせない自然な誘導を設計します。',
      zh: '梳理信息层级与视觉焦点，减少冗余弹窗、做好自然引导。',
      en: 'Structure visual hierarchy and subtle cues for intuitive flow.',
    },
  },
  {
    code: 'SPEC',
    name: { ja: '仕様整理・チーム連携', zh: '规格整理与团队对齐', en: 'Design specs & alignment' },
    desc: {
      ja: '体験の狙いを図や試作と合わせて共有し、チームの認識を揃えます。',
      zh: '用体验目标搭配图示与原型，高效对齐程序与美术共识。',
      en: 'Align engineers and artists using concise specs, diagrams, and prototypes.',
    },
  },
  {
    code: 'ANALYSIS',
    name: { ja: 'ゲーム分析・体験研究', zh: '游戏拆解与体验分析', en: 'Game analysis & critique' },
    desc: {
      ja: '面白さや違和感の要因を仕組みから逆算し、12本の分析記事に言語化。',
      zh: '从上头瞬间与违和感逆向拆解机制，沉淀为 12 篇分析研究。',
      en: 'Reverse-engineer design highs and friction across 12 written studies.',
    },
  },
];

/*
 * 普段使っているツール・開発環境
 */
export interface ToolItem {
  name: string;
  note?: Text;
}

export interface ToolGroup {
  code: string;
  name: Text;
  items: ToolItem[];
}

export const TOOL_GROUPS: ToolGroup[] = [
  {
    code: 'ENGINE',
    name: { ja: 'ゲームエンジン', zh: '游戏引擎', en: 'Game engines' },
    items: [
      {
        name: 'Unity',
        note: {
          ja: 'チーム制作・プロトタイプ',
          zh: '团队制作与原型',
          en: 'Team project and prototypes',
        },
      },
      {
        name: 'Unreal Engine',
        note: {
          ja: 'Blueprint / C++ による検証・学習',
          zh: 'Blueprint / C++ 原型验证与学习',
          en: 'Blueprint & C++ prototyping',
        },
      },
      {
        name: 'Godot',
        note: {
          ja: '小規模プロトタイプ・仕組み検証',
          zh: '轻量原型与机制实验',
          en: 'Lightweight prototypes and tests',
        },
      },
    ],
  },
  {
    code: 'LANGUAGE',
    name: { ja: 'プログラミング言語', zh: '编程语言', en: 'Languages' },
    items: [
      { name: 'C#', note: { ja: 'Unity のゲーム制作', zh: 'Unity 游戏开发', en: 'Unity gameplay' } },
      { name: 'C++', note: { ja: 'Unreal・基礎実装', zh: 'Unreal 与底层实践', en: 'Unreal and core programming' } },
    ],
  },
  {
    code: '3D / MEDIA',
    name: { ja: '3D・映像・画像', zh: '3D 与视听图像', en: '3D, visual & video' },
    items: [
      { name: 'Three.js', note: { ja: 'ブラウザの 3D 表示', zh: '浏览器 3D 显示', en: 'Browser 3D' } },
      { name: 'Blender', note: { ja: 'モデル・グレーボックス', zh: '模型与白盒', en: 'Models and greyboxes' } },
      {
        name: 'DaVinci Resolve / Premiere Pro',
        note: { ja: 'プレイ動画編集・紹介映像制作', zh: '实机演示剪辑与视频制作', en: 'Gameplay capture and demo reels' },
      },
      {
        name: 'Photoshop / Lightroom',
        note: { ja: 'UI 素材調整・画像編集・写真現像', zh: 'UI 素材处理、图像编辑与摄影后期', en: 'UI assets, image editing & photo grading' },
      },
    ],
  },
  {
    code: 'DEV & AI',
    name: { ja: '開発環境・AI 活用', zh: '开发环境与 AI 工作流', en: 'Dev environment & AI' },
    items: [
      { name: 'Git / GitHub', note: { ja: 'バージョン管理・公開', zh: '版本管理与发布', en: 'Version control and publishing' } },
      {
        name: 'Visual Studio / VS Code',
        note: { ja: 'Unity・Web ツール開発', zh: 'Unity 与网页工具开发', en: 'Unity and web tool development' },
      },
      {
        name: 'JetBrains Rider',
        note: { ja: 'C#・Unity 開発', zh: 'C# 与 Unity 开发', en: 'C# and Unity development' },
      },
      {
        name: 'Cursor / Claude Code / Gemini',
        note: { ja: 'MCP 連携を含む AI 支援プロトタイプ・ツール制作', zh: '结合 MCP 的 AI 辅助原型与工具链开发', en: 'AI-assisted prototyping & tooling with MCP' },
      },
    ],
  },
  {
    code: 'PLANNING',
    name: { ja: '企画・資料作成', zh: '策划与文档', en: 'Planning & documents' },
    items: [
      {
        name: 'Excel / Google Sheets',
        note: { ja: 'パラメーター設計・データ管理', zh: '数值表与策划表', en: 'Balancing tables and design data' },
      },
      {
        name: 'PowerPoint / Google Slides',
        note: { ja: '企画提案・プレゼン資料', zh: '提案与演示资料', en: 'Pitches and presentations' },
      },
      {
        name: 'Word / Google Docs',
        note: { ja: '仕様書・ドキュメント作成', zh: '规格书与文档撰写', en: 'Design specs and documentation' },
      },
      {
        name: 'Figma',
        note: { ja: 'UI ワイヤーフレーム・動線整理', zh: 'UI 线框与动线整理', en: 'UI wireframes and flows' },
      },
    ],
  },
  {
    code: 'COLLAB',
    name: { ja: 'チーム管理・連絡', zh: '团队协作与管理', en: 'Team & workflow' },
    items: [
      {
        name: 'Backlog',
        note: { ja: 'GitHub Projects を含むタスク・進行管理', zh: '含 GitHub Projects 的任务与进度管理', en: 'Task & sprint tracking (incl. GitHub Projects)' },
      },
      {
        name: 'Discord / Slack',
        note: { ja: 'チーム連絡・レビュー共有', zh: '团队沟通与评审同步', en: 'Team communication and reviews' },
      },
    ],
  },
];

/** トップページのスキルカードに表示する代表的な6タグ */
export const TOOL_SKILLS: string[] = [
  'Unity',
  'Unreal Engine',
  'C# / C++',
  'Blender',
  'Figma',
  'AI / MCP',
];

/* ------------------------------------------------------------------
 * 画面の文言
 * ------------------------------------------------------------------ */

export const PROFILE_COPY: Record<
  Locale,
  {
    cards: Record<ProfileTopic, { code: string; title: string; lead: string }>;
    openCard: string;
    detailHeading: string;
    back: string;
    totalHours: string;
    playedGames: string;
    completed: string;
    syncedFrom: string;
    shownNote: (top: number, total: number) => string;
    sortLabel: string;
    sortHours: string;
    sortTrophies: string;
    hoursUnit: string;
    gamesCount: string;
    designSkills: string;
    toolSkills: string;
    interests: string;
    favoriteGames: string;
    strengths: string;
    weaknesses: string;
  }
> = {
  ja: {
    cards: {
      intro: { code: 'ABOUT', title: '自己紹介', lead: 'きっかけ・趣味・長所と短所' },
      qa: { code: 'Q&A', title: '自問自答', lead: '設計観や視点を10の問いで。' },
      playlog: { code: 'PLAY LOG', title: 'プレイ履歴', lead: 'プラットフォーム別の作品と実績。' },
      skills: { code: 'SKILLS', title: 'スキル', lead: '設計の得意分野と、普段使うツール・環境。' },
    },
    openCard: '詳しく見る',
    detailHeading: 'プロフィール',
    back: 'トップへ戻る',
    totalHours: '合計プレイ時間',
    playedGames: '遊んだ作品',
    completed: 'コンプリート',
    syncedFrom: '自動取得',
    shownNote: (top, total) => `上位 ${top} タイトルを表示（合計は全 ${total} タイトル）`,
    sortLabel: '並び替え',
    sortHours: 'プレイ時間',
    sortTrophies: 'トロフィー',
    hoursUnit: '時間',
    gamesCount: 'タイトル',
    designSkills: '設計スキル',
    toolSkills: '普段使っているツール・開発環境',
    interests: '趣味',
    favoriteGames: '好きなゲーム BEST 10',
    strengths: '長所',
    weaknesses: '短所と向き合い方',
  },
  zh: {
    cards: {
      intro: { code: 'ABOUT', title: '个人介绍', lead: '契机、兴趣与个人特质' },
      qa: { code: 'Q&A', title: '自问自答', lead: '用 10 个自问补充设计观与思考。' },
      playlog: { code: 'PLAY LOG', title: '游玩履历', lead: '按平台展示的作品与成就。' },
      skills: { code: 'SKILLS', title: '技能', lead: '擅长的设计方向，以及常用工具与环境。' },
    },
    openCard: '查看详情',
    detailHeading: '个人档案',
    back: '返回首页',
    totalHours: '总游玩时间',
    playedGames: '玩过的作品',
    completed: '全成就',
    syncedFrom: '自动同步',
    shownNote: (top, total) => `显示前 ${top} 款（合计包含全部 ${total} 款）`,
    sortLabel: '排序',
    sortHours: '游玩时长',
    sortTrophies: '奖杯',
    hoursUnit: '小时',
    gamesCount: '部作品',
    designSkills: '设计能力',
    toolSkills: '常用工具与开发环境',
    interests: '兴趣爱好',
    favoriteGames: '喜欢的游戏 BEST 10',
    strengths: '长处',
    weaknesses: '短处与应对',
  },
  en: {
    cards: {
      intro: { code: 'ABOUT', title: 'About Me', lead: 'Background, interests & traits' },
      qa: { code: 'Q&A', title: 'Self Q&A', lead: '10 self-posed questions on design.' },
      playlog: { code: 'PLAY LOG', title: 'Play History', lead: 'Games and achievements by platform.' },
      skills: { code: 'SKILLS', title: 'Skills', lead: 'Design strengths, everyday tools and environment.' },
    },
    openCard: 'View details',
    detailHeading: 'Profile',
    back: 'Back to portfolio',
    totalHours: 'Total play time',
    playedGames: 'Games played',
    completed: 'Completed',
    syncedFrom: 'Synced',
    shownNote: (top, total) => `Showing the top ${top} (totals include all ${total})`,
    sortLabel: 'Sort by',
    sortHours: 'Play time',
    sortTrophies: 'Trophies',
    hoursUnit: 'h',
    gamesCount: 'games',
    designSkills: 'Design skills',
    toolSkills: 'Everyday tools & environment',
    interests: 'Interests',
    favoriteGames: 'Favorite games — Best 10',
    strengths: 'Strengths',
    weaknesses: 'Weaknesses & how I handle them',
  },
};

export const PROFILE_TOPICS: ProfileTopic[] = ['intro', 'qa', 'playlog', 'skills'];

/** 合計プレイ時間（0.1 時間単位の値を足してから整数に丸める） */
export const totalPlayHours = (records: PlayRecord[] = PLAY_RECORDS) =>
  Math.round(records.reduce((sum, r) => sum + (r.hours ?? 0), 0));

/** 1 本ぶんのプレイ時間の表示（10 時間以上は整数、未満は小数 1 桁） */
export const formatHours = (hours: number) =>
  hours >= 10 ? String(Math.round(hours)) : String(Math.round(hours * 10) / 10);

/** PlayStation のトロフィーをグレード別に合計する */
export const trophyGradeTotals = (records: PlayRecord[] = PLAY_RECORDS) =>
  records.reduce(
    (acc, r) => {
      for (const k of ['platinum', 'gold', 'silver', 'bronze'] as TrophyRank[]) acc[k] += r.trophies?.[k] ?? 0;
      return acc;
    },
    { platinum: 0, gold: 0, silver: 0, bronze: 0 } as Record<TrophyRank, number>
  );

export const totalAchievements = (records: PlayRecord[] = PLAY_RECORDS) =>
  records.reduce((sum, r) => sum + (r.achievements?.unlocked ?? 0), 0);

/** 1 本以上あるプラットフォームだけを、PLATFORMS の順に返す */
/** 一覧の並び順 */
export type PlaylogSort = 'hours' | 'trophies';

/**
 * 「トロフィー／実績」で並べるときの点数。
 *   PlayStation … PSN と同じ重みのトロフィーポイント（プラチナ 300・ゴールド 90・シルバー 30・ブロンズ 15）
 *   Steam       … 実績の達成率（実績を大量に付けたゲームが上位を占めないように、数ではなく割合で比べる）
 * ※ scripts/sync-play-history.mjs の coverScore と同じ計算にしておく
 */
const TROPHY_POINTS: Record<TrophyRank, number> = { platinum: 300, gold: 90, silver: 30, bronze: 15 };
export const trophyScore = (r: PlayRecord) =>
  r.trophies
    ? (Object.keys(TROPHY_POINTS) as TrophyRank[]).reduce((sum, k) => sum + r.trophies![k] * TROPHY_POINTS[k], 0)
    : r.achievements && r.achievements.total > 0
      ? r.achievements.unlocked / r.achievements.total
      : 0;

/** 並び替え（同点はプレイ時間の長い順） */
export const sortPlayRecords = (records: PlayRecord[], sort: PlaylogSort) =>
  [...records].sort((a, b) =>
    sort === 'trophies'
      ? trophyScore(b) - trophyScore(a) || (b.hours ?? 0) - (a.hours ?? 0)
      : (b.hours ?? 0) - (a.hours ?? 0)
  );

/**
 * プラットフォームごとに、プレイ時間の長い順で返す。
 *   records … 合計の計算用（外したゲーム以外すべて）
 *   listed  … 一覧に載せる候補（MIN_LIST_HOURS 時間以上）
 */
export const recordsByPlatform = () =>
  PLATFORMS.filter((p) => !p.hidden).map((p) => {
    const records = PLAY_RECORDS.filter((r) => r.platform === p.id).sort(
      (x, y) => (y.hours ?? 0) - (x.hours ?? 0)
    );
    return {
      platform: p,
      records,
      listed: records.filter((r) => isListableGame(r) && (r.hours ?? 0) >= MIN_LIST_HOURS),
    };
  }).filter((g) => g.records.length > 0);
