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
      ja: 'Soraです。ゲームプランナーを目指し、日本でゲーム制作を学びながら、Unityでのチーム制作や検証用ツールの個人開発に取り組んでいます。',
      zh: '我是 Sora。以游戏策划为目标，目前在日本学习游戏制作，同时用 Unity 参与团队开发，并独立制作辅助设计的验证工具。',
      en: 'I am Sora. Aiming to become a game designer, I study game development in Japan while working on a Unity team project and building custom design tools.',
    },
  },
  {
    heading: { ja: '制作を始めたきっかけ', zh: '开始做游戏的契机', en: 'Why I make games' },
    body: {
      ja: 'コロナ禍という先の見えない時期に、いくつものゲームに支えられ、作品が人に与える計り知れない力を実感しました。受け取ったその感動や前へ進む力を、今度は自分の手で形にして誰かへ届けたい——それがゲーム制作を志した原点です。',
      zh: '疫情那段充满不确定性的时期，是游戏给了我无与伦比的力量与慰藉。亲身感受到作品能为玩家带来怎样的支撑后，我萌生了“自己亲手做游戏，把这份力量传递给更多人”的想法——这也是我走上游戏开发之路的起点。',
      en: 'During the uncertainty of the pandemic, games gave me an extraordinary sense of strength and comfort. Experiencing firsthand how deeply a game can support someone made me want to create games myself and pass that same power on to others.',
    },
  },
  {
    heading: { ja: '制作の進め方', zh: '制作方式', en: 'How I work' },
    body: {
      ja: '言葉や文章だけで説明するよりも、まず動くプロトタイプを作って実際の画面や手触りを見せるほうが、意図はずっと正確に伝わると考えています。企画の核を早めに形にして確かめ合いながら磨いていき、検証に必要な道具が足りなければツールから自作します。',
      zh: '比起单纯靠语言和文字去说明想法，直接做出一个可动的原型来展示实际效果，往往更直观、也更能准确传递设计意图。我习惯先尽快把核心做成原型摆到眼前，再结合真实体验讨论与打磨；如果过程中缺少趁手的工具，也会自己动手做出来。',
      en: 'Rather than explaining an idea purely through words and documents, building a working prototype to show how it actually plays is far clearer and more convincing. I bring the core concept to life early so it can be judged firsthand, and build custom tools myself whenever testing needs them.',
    },
  },
  {
    heading: { ja: '取り組んでいる領域', zh: '专注方向', en: 'Focus' },
    body: {
      ja: 'バトルデザインでは、戦闘中に「いつ何をするか」という判断と駆け引きを設計すること。レベルデザインでは、グレーボックスでジャンプ軌道・視界・動線を検証しながら空間の気持ちよさを作ることに取り組んでいます。',
      zh: '战斗设计方面，专注于塑造交战中“何时出手、如何取舍”的判断与博弈；关卡设计方面，习惯用白盒反复校验跳跃轨迹、视野引导与动线结构，让空间本身会说话。',
      en: 'In combat design, I focus on moment-to-moment decisions—what to commit to and when. In level design, I use greyboxes to test jump arcs, sight lines, and routes so the space guides the player naturally.',
    },
  },
];

/*
 * 自己紹介ページの「趣味」「好きなゲーム」「長所・短所」
 */
export type InterestIconId =
  | 'game'
  | 'anime'
  | 'novel'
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
  { id: 'novel', group: 'media', label: { ja: '小説', zh: '小说', en: 'Novels' } },
  { id: 'movie', group: 'media', label: { ja: '映画', zh: '电影', en: 'Film' } },
  { id: 'photo', group: 'outdoor', label: { ja: '写真', zh: '摄影', en: 'Photography' } },
  { id: 'mountain', group: 'outdoor', label: { ja: '登山', zh: '登山', en: 'Hiking' } },
  { id: 'travel', group: 'outdoor', label: { ja: '旅行', zh: '旅游', en: 'Travel' } },
];

/** トップページのカードに 2×2 で表示する代表的な趣味（4件） */
export const FEATURED_INTEREST_IDS: InterestIconId[] = ['game', 'anime', 'photo', 'mountain'];

export const INTEREST_NOTE: Text = {
  ja: 'これらの趣味は、どれも自分のゲーム制作に生きています。ゲームやアニメ、小説、映画からは演出のテンポや感情の動かし方を学び、写真・登山・旅行では構図や光、実際の起伏や視界の抜け方を体で覚えることで、レベルデザインや体験設計の引き出しを増やしています。',
  zh: '这些兴趣最终都会回到我的游戏制作里。游戏、动画、小说和电影帮我积累对节奏、情绪铺垫与镜头演出的判断；而摄影、登山和旅游让我习惯观察构图、光影与真实地形的高低起伏，这些切身的空间感受都会直接带进我的关卡与体验设计中。',
  en: 'All of these interests feed back into how I design games. Games, anime, novels, and film sharpen my sense of pacing, framing, and emotional buildup; photography, hiking, and travel train my eye for composition, lighting, elevation, and sight lines—experiences I bring directly into my level and combat design.',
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
      ja: '心を動かされた体験をそのままにせず、「なぜ面白かったのか」「どこで引っかかったのか」を言葉にして掘り下げる癖があります。作品だけでなく、旅先や日常の風景からも構成やリズムのヒントを拾います。',
      zh: '面对打动自己的体验不会止步于“好看”或“好玩”，总习惯追问背后的原因，把情绪和直觉拆解成清晰的逻辑。无论看作品还是在旅途中，都喜欢留意细节与结构。',
      en: 'When something moves or frustrates me, I rarely stop at a gut impression—I look for why it worked or missed. That habit extends beyond games to books, film, and places I walk through.',
    },
  },
  {
    title: { ja: '没頭力と粘り強さ', zh: '专注度与韧性', en: 'Deep focus & persistence' },
    body: {
      ja: '一度向き合うと決めたことには腰を据えて取り組み、納得いくまで試行錯誤を続けられます。すぐに答えが出ない課題や長い道のりでも、手応えを探しながら粘り強く前に進めるのが自分の軸です。',
      zh: '一旦认定方向就愿意沉下心长期投入，面对没有现成答案的问题也能耐住性子反复摸索。就算推进缓慢或遇到瓶颈，也倾向于稳住节奏把事情走完，不轻易半途而废。',
      en: 'Once I commit to something, I can stay locked in for the long haul. Even when answers are slow to appear, I prefer keeping steady momentum and working through friction rather than giving up early.',
    },
  },
  {
    title: { ja: '自走する行動力', zh: '行动力与自驱力', en: 'Proactive self-drive' },
    body: {
      ja: '疑問や壁にぶつかったとき、誰かの指示を待つより先に自分で仮説を立てて動いてみます。環境に足りないものがあっても、受け身で諦めるのではなく、まず自分の手で突破口を探す姿勢を大切にしています。',
      zh: '遇到未知或卡点时，不习惯停在原地等待答案或指令，而是倾向于先立假设、先迈出第一步去试错。哪怕条件不完备，也会主动寻找能够推进下去的切口。',
      en: 'When I hit an obstacle or an open question, I prefer forming a hypothesis and taking the first step myself rather than waiting passively. Even with limited conditions, I look for a way to move things forward.',
    },
  },
  {
    title: { ja: '体験に対する感受性', zh: '细腻的感受力', en: 'Sensitivity to experience' },
    body: {
      ja: '物語の余韻や場の空気、ふとした景色から感情が動きやすく、その感覚を自分の内側に残しておけます。誰かの心を支える体験を作りたいという思いも、受け手として強く揺さぶられてきた経験から来ています。',
      zh: '对情绪起伏、空间氛围和细微的节奏变化比较敏感，容易与作品和现实风景产生共鸣。之所以想做出能带给别人力量的作品，也正是源于自己作为体验者被深深打动过。',
      en: 'I am attuned to mood, pacing, and quiet details in both stories and real-world spaces. My drive to create meaningful experiences comes directly from how deeply I have been moved as a player and observer.',
    },
  },
];

/** 短所と、その向き合い方（長所と表裏一体の個人的な傾向） */
export const WEAKNESSES: Trait[] = [
  {
    title: { ja: '興味が広がりすぎることがある', zh: '好奇心强，想法容易发散', en: 'Letting ideas branch too wide' },
    body: {
      ja: '面白そうな切り口を見つけると連想が広がりやすく、優先順位がぼやけることがあります。意識的に「いま一番伝えたい核は何か」を一文で固定し、それ以外はメモに逃がして後回しにするようにしています。',
      zh: '遇到感兴趣的方向容易不断联想延伸，不知不觉把想做的范围铺得太宽。现在的习惯是动身前先用一句话锚定核心目标，把临时冒出的支线念头记进备忘录，刻意区分先后。',
      en: 'When an intriguing angle shows up, my thoughts easily branch out and dilute priorities. To counter this, I write down a single-sentence core goal up front and park side ideas in a separate backlog.',
    },
  },
  {
    title: { ja: '細部にこだわりすぎて時間をかけがち', zh: '容易过度钻研细节', en: 'Over-polishing details' },
    body: {
      ja: '気になった違和感を放置できず、細かな調整に没頭して全体のペースを落としてしまうことがあります。あらかじめ区切りとなる時間と合格ラインを決め、まずは全体を一通り形にしてから細部を詰めるよう心がけています。',
      zh: '对在意的地方很难将就，投入后容易在局部反复琢磨，反而拖慢整体推进节奏。现在会提前划定阶段截止时间和及格线，逼自己先把整体跑通，再回头做精细打磨。',
      en: 'Once I notice something feels slightly off, I can lose too much time tuning a single detail at the expense of overall pace. I now set timeboxes and finish a complete rough pass before polishing.',
    },
  },
  {
    title: { ja: 'まず自分で抱え込んでしまいやすい', zh: '习惯先自己扛', en: 'Shouldering problems alone too long' },
    body: {
      ja: '自力で解決しようとするあまり、詰まったときに周囲への相談や共有が遅れる傾向があります。「一定時間考えて進まなければ早めに相談する」と自分でルールを決め、途中の状態でも共有する意識を持っています。',
      zh: '遇到难题时下意识想靠自己查清、自己扛过去，有时会拖晚求助和同步的时机。现在给自己立了规矩：独自卡壳超过一定时间就主动开口，也尽量在半成品阶段就和他人对齐。',
      en: 'My instinct to solve problems independently can delay asking for help or syncing with others. I counter this with a personal rule: if I stay stuck past a set window, I speak up early and share work in progress.',
    },
  },
  {
    title: { ja: '慎重すぎて発言まで時間がかかる', zh: '表达前偏慎重、慢热', en: 'Overthinking before speaking up' },
    body: {
      ja: '頭の中で整理しきってから話そうとする癖があり、議論の場で最初の一言が遅れがちです。完璧な結論を待たず、「今の段階の仮説ですが」と前置きして早めに考えを出し、対話の中で磨くようにしています。',
      zh: '开口前习惯在心里把逻辑推演完整，在多人讨论时容易慢半拍、错过第一时间抛出观点的窗口。现在会提醒自己不必等到“想出完美答案”，先抛出阶段性想法，在交流中一起完善。',
      en: 'I tend to rehearse my logic thoroughly in my head before speaking, which can make me slow to chime in during discussions. I practice sharing early drafts of my thoughts openly and refining them through dialogue.',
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
      ja: 'バトルでは明確なリスクとリターンの判断、そして操作に気持ちよく応える手触り。レベルでは説明に頼らず空間自体が視線とテンポを導きつつ、プレイヤーなりの解法を選べる余白があることだと考えています。',
      zh: '战斗上，离不开清晰的风险与回报取舍，以及干脆扎实的操作反馈；关卡上，则是不用堆砌教程、空间本身就会引导视线与节奏起伏，同时留出让玩家按自己思路破局的自由度。',
      en: 'For combat: clear risk-reward decisions backed by crisp, responsive feedback. For levels: spaces that guide sight lines and pacing naturally without tutorial walls, while still leaving room for players to find their own solutions.',
    },
  },
  {
    q: {
      ja: '初期検証ではアイデアと手触り、どちらを先に見る？',
      zh: '早期验证阶段，先保核心创意还是先磨基础手感？',
      en: 'Early on: prove the core idea first, or polish the feel?',
    },
    a: {
      ja: 'まずはコアとなるアイデアの検証を先に置きます。最小限のプロトタイプで「この遊び自体が本当に面白いか」を確かめ、核が成立したことが見えてから手触りの作り込みに時間を注ぐようにしています。',
      zh: '早期会先保核心创意。先用极简原型尽快验证“这个点子本身到底好不好玩”，确认玩法骨架真的成立之后，再集中精力把基础手感与反馈打磨到位。',
      en: 'Core idea first. With a bare-bones prototype, I want to verify whether the concept itself is genuinely fun before investing heavy time into polishing feel.',
    },
  },
  {
    q: {
      ja: 'チームで意見が割れたとき、どう折り合いをつける？',
      zh: '团队意见出现分歧时，怎么推进共识？',
      en: 'When the team disagrees on a direction, how to resolve it?',
    },
    a: {
      ja: 'まず「プレイヤーに何を感じてほしいか」という体験のゴールへ立ち戻ります。そのうえで言葉だけで押し切らず、小さく動かせるプロトタイプや比較案を用意し、実際の画面と手触りを見ながら判断を揃えます。',
      zh: '先拉回到“希望玩家在这里感受到什么”这个体验目标上对齐；然后不只靠嘴说服，而是尽快做出可玩的原型或小对比方案，大家看着实机效果一起做判断。',
      en: 'First realign on what the player should feel, then stop debating in the abstract—build a quick playable prototype or side-by-side comparison and decide from real results.',
    },
  },
  {
    q: {
      ja: 'チームの中で担いたい役割と、理想の進め方は？',
      zh: '在团队中，想扮演什么角色、期待怎样的协作？',
      en: 'What role I want on a team, and what culture fits best?',
    },
    a: {
      ja: '企画の意図を伝えながら試作やツールで実装との橋渡しをしつつ、バトルやレベルといった核となる遊びを深く掘り下げる立ち位置が自分に合っています。メンバーの意見を拾って一つの体験に束ね、率直なフィードバックで素早く試せる環境が理想です。',
      zh: '既愿意当串联策划与实现的桥梁（讲清体验意图，也能自己搭原型、做工具加速迭代），也喜欢专注攻坚战斗、关卡这类核心系统，同时倾听并把队友的亮点整合进同一个体验目标里。最期待彼此坦诚给反馈、敢快速试错的团队氛围。',
      en: 'I fit best bridging design and implementation—clarifying intent while prototyping and building tools—digging deep into core combat or level systems, and weaving teammates’ ideas into one shared goal. I work best where feedback is candid and iteration is fast.',
    },
  },
  {
    q: {
      ja: '3〜5年後、どんなゲームプランナーを目指している？',
      zh: '未来 3～5 年，想成长为怎样的游戏策划？',
      en: 'Where do I aim to grow over the next 3 to 5 years?',
    },
    a: {
      ja: 'バトルやレベルといったコアの遊びを自分の責任で設計でき、技術面の落とし込みまで見渡せるプランナーになることが目標です。さらに開発全体の視座を磨き、将来的には中核となる体験パートや作品全体の方向性を牽引できる存在を目指しています。',
      zh: '希望能成长为能够独当一面负责战斗、关卡等核心玩法，同时懂技术落地与迭代的策划；并持续打磨全链路视角，未来能够主导一个核心体验模块，乃至完整作品的设计方向。',
      en: 'I aim to grow into a designer who can independently own core gameplay pillars like combat and level design while understanding technical execution—and steadily broaden my end-to-end perspective to lead a major experience pillar or full game direction.',
    },
  },
  {
    q: {
      ja: '行き詰まったときや試作が噛み合わないときの突破口は？',
      zh: '策划卡壳或原型玩着不对劲时，如何破局？',
      en: 'How to break through a creative block or an off-feeling prototype?',
    },
    a: {
      ja: '自分だけで煮詰まらないよう、3つの切り替えを使います。第三者に遊んでもらって生の引っかかりを観察すること、近しい名作やあえて失敗例を分解し直すこと、そして一度画面から離れて散歩や登山・写真で頭をリセットすることです。',
      zh: '不会一个人硬钻死胡同，通常会用三种方式切换视角：拉别人来试玩，直接观察第三方的卡点和吐槽；找同类型的优秀作品重新拆解，或者反向看失败案例找灵感；实在卡住就暂时离开屏幕，去散步、登山或拍照让脑子重启。',
      en: 'Three ways I break tunnel vision: put the build in front of someone else and watch where they stumble, dissect both standout references and failed attempts in the genre, or step away for a walk, hike, or photo session to reset.',
    },
  },
  {
    q: {
      ja: '新しいゲームを触るとき、最初に見る点と冷める点は？',
      zh: '上手一款新游戏，最先看什么、最容易被什么劝退？',
      en: 'What catches my eye first in a new game—and what pulls me out?',
    },
    a: {
      ja: 'まず移動や攻撃の応答性など基礎の手触りに目がいきます。一方で、裏側の数値補正が露骨すぎたり世界観と遊びがちぐはぐだったりする違和感や、新しい変化がないまま同じ作業を繰り返させるテンポの悪さにはすぐ冷めてしまいます。',
      zh: '最先留意的是移动、攻击、受击等基础操作手感和响应干不干脆。最容易出戏的则是机制与体验割裂（比如数值暗箱太露骨、玩法和叙事各演各的），以及缺乏新变量、单纯靠重复劳动拉长时长的节奏问题。',
      en: 'My eyes go straight to basic control feel and responsiveness. What pulls me out fastest is a disconnect between systems and experience—obvious hidden tuning or gameplay clashing with the narrative—or padded repetition without new variables.',
    },
  },
  {
    q: {
      ja: 'ゲームで一番心を動かされる瞬間は？',
      zh: '什么样的游戏瞬间最能打动我？',
      en: 'What moments in games hit me hardest?',
    },
    a: {
      ja: '自分の観察で仕組みや道を見抜いたときの「なるほど」という発見、張り詰めた戦闘で敵を読み切って逆転した手応え、遊びと音楽・演出が一気に噛み合う高揚感、そして長い旅路を抜けて視界が開ける余韻。プレイそのものから感情が立ち上がる瞬間に一番心を動かされます。',
      zh: '靠自己观察悟出机制或路线时的“原来如此”，高压战斗里读懂招式极限反杀的畅快，机制、音乐与演出在关键节点同时爆发的高潮，以及跨越漫长孤独旅程后豁然开朗的余韵。只要情绪是由游玩本身挣出来的，都会让我久久难忘。',
      en: 'Moments where emotion is earned through play itself: an “aha!” realization from pure observation, reading a tough boss for a clutch turnaround, gameplay colliding with music and staging at a climax, or the quiet release after a long, solitary trek.',
    },
  },
  {
    q: {
      ja: '登山・旅行・写真の体験からゲームへ持ち込みたい感覚は？',
      zh: '登山、旅游与摄影里，哪些真实体验想带进游戏？',
      en: 'What real-world feelings from hiking, travel, and photography belong in a game?',
    },
    a: {
      ja: '尾根や森を抜けた瞬間に視界が一気に開ける高低差の快感、地図なしでも曲がり角の先を覗きたくなる見知らぬ街の探索感、写真で意識する光と霧や前中遠景の奥行き、そして長い道行きの静かな孤独。環境そのものが語る空気感をゲームで再現したいと思っています。',
      zh: '登山翻过山脊或穿过密林后视野骤然打开的“豁然开朗”与高低差，陌生街道拐角后藏着未知风景、不用看地图也想往前走的探索欲，摄影里的光线、雾气与前中远景层次，以及长途跋涉时的静谧孤独——很想让环境本身承担情绪叙事。',
      en: 'The sudden vista after cresting a ridge or clearing dense woods, the urge to peek around an unfamiliar street corner without a map, shifting light, mist, and layered depth from photography, and the quiet solitude of a long trek where the environment carries the mood.',
    },
  },
  {
    q: {
      ja: 'アニメ・小説・映画の中で、制作に影響している表現は？',
      zh: '动画、小说与电影中，哪些表达方式最影响我的创作？',
      en: 'Outside games, what qualities in anime, novels, and film shape my taste?',
    },
    a: {
      ja: '語りすぎず受け手に解釈と余韻を委ねる抑制された物語、過酷な旅路の中で絆と前へ進む力が生まれる成長譚、予想を覆す世界観と構造の仕掛け、そして緊張感のあるカメラワークや光・音の緩急に強く影響を受けています。',
      zh: '偏爱克制留白、不把话说满、把情绪和余韵交还给观众的叙事，以及角色在绝境或漫长旅途中彼此羁绊、获得前行力量的成长故事；同时也特别着迷脑洞大开的世界观反转结构，以及富有张力的镜头调度、光影构图和视听节奏。',
      en: 'Restrained storytelling that leaves room for interpretation and afterglow, journeys where characters forge bonds and strength through adversity, bold worldbuilding with layered structural twists, and tense camera blocking, lighting, and audiovisual rhythm.',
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
