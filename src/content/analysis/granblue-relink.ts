import type { GameAnalysis } from './types';

export const GRANBLUE_RELINK: GameAnalysis = {
  id: 'granblue-relink',
  title: {
    zh: '以为十几个小时就能放下，结果玩了一千七百小时',
    ja: '十数時間でやめるつもりが、1700時間',
    en: 'I Planned on a Dozen Hours and Played 1,700',
  },
  game: {
    zh: '碧蓝幻想：Relink',
    ja: 'GRANBLUE FANTASY: Relink',
    en: 'Granblue Fantasy: Relink',
  },
  category: {
    zh: '动作系统与入坑体验',
    ja: 'アクション設計・IP体験',
    en: 'Action Systems & IP Entry',
  },
  cover: 'analysis/hero-gbfr.webp',
  focus: '85%',
  credit: '© Cygames, Inc.',
  summary: {
    zh: '原作一次都没玩过，买来只是想试试动作。每换一个角色，要学的东西就全变了，一局又只要五到十分钟。等拿完白金，我还在继续打。',
    ja: '原作は遊んだことがなく、アクションを試すつもりで買った。キャラクターを替えるたびに覚えることが変わり、一戦は5分から10分。気づけばプラチナを取り、それでもまだ続けていた。',
    en: 'I had never played the original and only bought this to try the combat. Every new character means learning something different, and a fight takes five to ten minutes. I got the Platinum and just kept going.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '买之前，我以为它是一部面向粉丝的衍生作，用十几个小时打完主线就会放下。结果 PS5 的记录停在一千七百多小时。让一个没接触过原作的人玩这么久，靠的是两件事：世界看一眼就喜欢，战斗玩很久也不腻。',
        ja: '買う前は、ファン向けの派生作品だろうと思っていた。十数時間でストーリーを終えたら、それで満足するはずだった。だがPS5の記録は1700時間を超えている。原作を知らない人間がここまで続けた理由は二つ。ひと目で好きになれる世界と、長く遊んでも飽きない戦闘だ。',
        en: 'Before buying it, I assumed it was a spin-off for fans that I would drop after fifteen hours or so of story. My PS5 now shows more than 1,700. Two things kept someone with no history with the series playing that long: a world you like at first sight, and combat that stays fresh.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '不需要补课的入口',
        ja: '予習のいらない入り口',
        en: 'An Entry Point That Needs No Homework',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第一次站在格兰赛法号的甲板上，脚下是一片云海，这个画面就足以说明这是个什么样的故事。皆叶英夫的水彩笔触和铅笔线条在 3D 模型上保留得很好，头发、盔甲和建筑都没有塑料感，再加上成田勤的管弦乐，传统 JRPG 那种和伙伴坐船去冒险的感觉很鲜明。剧情的处理也照顾新玩家。故事放在独立的泽加格兰迪空域，不要求了解十年来的设定；想知道某个同伴的过去，再去看命运篇章。先让人喜欢上角色，再提供深入了解的途径，顺序是对的。',
        ja: 'グランサイファーの甲板に初めて立ち、足元に雲海が広がる。その景色だけで、どんな物語かが伝わる。皆葉英夫の水彩の筆致と鉛筆の線は3Dモデルにもよく残っていて、髪も鎧も建物もプラスチックのように見えない。成田勤のオーケストラが重なると、仲間と船で冒険に出るJRPGらしい気分がはっきり立ち上がる。物語の作りも新規に優しい。舞台は独立したゼーガ・グランデ空域で、10年分の設定を知らなくてもいい。仲間の過去が気になったら、フェイトエピソードを読めばいい。まず好きになってもらい、それから深く知る道を用意する。順番が正しい。',
        en: 'Stand on the deck of the Grandcypher for the first time, a sea of clouds below, and that view alone tells you what kind of story this is. Hideo Minaba’s watercolor brushwork and pencil lines carry over well to 3D, so hair, armor and buildings never look like plastic. With Tsutomu Narita’s orchestral score, the classic JRPG feeling of setting off by ship with friends comes through clearly. The story also looks after newcomers. It takes place in the separate Zegagrande Skydom and does not require ten years of lore, and if you are curious about a companion’s past, there are Fate Episodes. Make people like the characters first, then offer a way to learn more. That is the right order.',
      },
    },
    {
      type: 'image',
      src: 'analysis/gbfr-sky.webp',
      caption: {
        zh: '格兰赛法号穿过云海。画面保留了原画的水彩质感。',
        ja: '雲海を進むグランサイファー。原画の水彩の質感が残っている。',
        en: 'The Grandcypher crossing the clouds, with the watercolor texture of the original art intact.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '每个角色都有自己的玩法',
        ja: 'キャラクターごとに遊び方が違う',
        en: 'Every Character Plays Differently',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '留住我的是战斗。基础操作很干脆，精准闪避和精准防御有清楚的节奏，按住防御时也能闪避，失误的代价不会太大。真正拉开差距的是角色设计。娜露梅在源氏和神乐两种架势之间切换，积攒蝴蝶来缩短蓄力；齐格飞的连段要踩准时机，每一刀都像音游；泽塔可以在空中连续踩跳；兰斯洛特靠高频滑步贴着敌人；巴萨拉卡用霸体硬扛攻击，再蓄力重击。换一个角色，要学的东西和关注的信息都会变，所以二十多个角色能带来很长的游玩时间。这比单纯增加关卡数量更有效率。',
        ja: '引き留めたのは戦闘だ。基本操作はきびきびしていて、ジャスト回避とジャストガードには明確なリズムがある。ガードを押したままでも回避でき、失敗の代償は重すぎない。差を生んでいるのはキャラクターの設計だ。ナルメアは源氏と神楽の二つの構えを切り替え、胡蝶をためて溜め攻撃を短くする。ジークフリートは連撃のタイミングを合わせる必要があり、一振りごとに音楽ゲームのようだ。ゼタは空中で跳び続け、ランスロットは細かいステップで敵に張り付き、バザラガは攻撃を受けながら力をため、重い一撃を返す。キャラクターを替えれば、覚えることも注意する情報も変わる。だから20人以上いることが、そのまま長い遊びにつながる。ステージの数を増やすより効率がいい。',
        en: 'What kept me was the combat. The basics are crisp. Perfect Dodge and Perfect Guard have a clear rhythm, you can dodge while holding guard, and mistakes do not cost too much. Character design is what sets it apart. Narmaya switches between two stances and stores butterflies to shorten her charge. Siegfried has to time each swing, almost like a rhythm game. Zeta can keep bouncing in the air. Lancelot sticks to enemies with quick sidesteps. Vaseraga takes hits head-on while charging a heavy blow. Change characters, and what you learn and watch for changes too, so a roster of twenty-plus gives you a very long game. It is more efficient than simply adding levels.',
      },
    },
    {
      type: 'image',
      src: 'analysis/gbfr-narmaya.webp',
      caption: {
        zh: '娜露梅。架势切换和蝴蝶数量决定什么时候该出拔刀。',
        ja: 'ナルメア。構えの切り替えと胡蝶の数で、居合を出すタイミングが決まる。',
        en: 'Narmaya. Her stance and the number of butterflies tell you when to draw.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '十分钟里的四人协作',
        ja: '10分に収まる四人の共闘',
        en: 'Four-Player Teamwork in Ten Minutes',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '单人连招再好，刷久了也会疲劳。Relink 用协作机制把每一局的节奏做得很紧。昏厥值打满后，全队可以一起发动连锁攻击；连锁等级到 100% 会进入连锁时间，Boss 变慢，队伍的技能冷却加快。四个人的奥义可以连在一起，高难度里还会出现分成两人一组轮流放奥义的打法，用来压制 Boss 的狂暴。巴哈姆特和路西法这类终局战斗，又加入了网游团队副本式的机制，要拆属性球、进指定区域、躲激光，同时还得继续输出。一局五到十分钟，紧张和回报都很集中，打完很容易想再来一次。',
        ja: '一人の連撃がどれだけ良くても、長く続ければ疲れる。『リリンク』は協力の仕組みで、一戦ごとのテンポを引き締めている。スタンがたまると全員でリンクアタックを出せて、リンクレベルが100%になるとリンクタイムに入り、敵は遅く、味方のアビリティの回転は速くなる。四人の奥義はつなげられ、高難度では二人ずつに分けて順に撃ち、オーバードライブを抑える戦い方も生まれる。プロトバハムートやルシファーのような終盤の相手では、オンラインゲームのレイドに近い仕掛けも加わる。属性の球を壊し、指定の場所に入り、レーザーを避けながら攻撃も続ける。一戦は5〜10分。緊張も見返りもその中に詰まっていて、終わるとすぐもう一度やりたくなる。',
        en: 'However good solo combos are, they wear you out over time. Relink uses teamwork to keep each fight tight. When the stun gauge fills, the party launches a Link Attack together. At 100% Link Level you enter Link Time, which slows the boss and speeds up your cooldowns. Four Skybound Arts can be chained, and on higher difficulties players split into pairs and take turns, holding back the boss’s Overdrive. Endgame fights such as Proto Bahamut and Lucilius add mechanics close to an MMO raid: break the elemental orbs, step into marked zones, dodge lasers, and keep attacking throughout. A fight lasts five to ten minutes. Tension and reward are packed into that time, and it is easy to want another round.',
      },
    },
    {
      type: 'image',
      src: 'analysis/gbfr-boss.webp',
      caption: {
        zh: '终局战斗的画面。看清地上的魔法阵和 Boss 的动作，比输出更优先。',
        ja: '終盤の戦い。足元の魔法陣とボスの動きを見ることが、攻撃より優先になる。',
        en: 'An endgame fight. Reading the circles on the ground and the boss’s moves comes before dealing damage.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '《无尽黄昏》：在原有基础上继续扩充',
        ja: '『エンドレスラグナロク』：土台の上に積み増す',
        en: 'Endless Ragnarok: Building on the Same Base',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '2026 年的大型资料片《无尽黄昏》延续了这套基础。它有新的后续剧情，加入召唤石、大师特性，以及单人也能反复挑战的“极沌空所”，还有新的可操作角色和更高难度的讨伐战。对已经打透本体的人来说，召唤石和大师特性提供了重新配装的理由，新角色则带来新的操作要学。弱点也还在：主线偏短，终局很依赖刷因子和词条，不喜欢重复刷取的人很难被说服。',
        ja: '2026年の大型拡張『エンドレスラグナロク』は、この土台を引き継いだ。新しい物語に加え、召喚石、マスター特性、一人でも繰り返し挑める「極沌空所」、新たに操作できるキャラクター、さらに高難度の討伐戦が入った。本編を遊び尽くした人には、召喚石とマスター特性が構成を見直す理由になり、新キャラクターが新しい操作を覚える楽しみになる。弱点も残っている。ストーリーは短めで、終盤はジーン集めと厳選に大きく頼る。繰り返しが苦手な人を納得させるのは難しいだろう。',
        en: 'The 2026 expansion Endless Ragnarok builds on the same base. It continues the story and adds summon stones, Master Traits, the repeatable and solo-friendly Conflux, new playable characters and harder hunts. For those who had finished everything in the base game, summon stones and Master Traits give a reason to rethink builds, and new characters bring new controls to learn. The weaknesses remain. The story is short, and the endgame leans heavily on farming sigils and traits, which will not win over anyone who dislikes repetition.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '对同类改编作品来说，Relink 的做法很值得参考。它没有默认玩家熟悉原作，先用画面和角色建立好感，再用角色之间的差异和短而紧凑的共斗留住人。我作为没玩过原作的玩家，从头到尾都没有觉得自己是外人。这一点比任何彩蛋都更能吸引新人。',
        ja: 'IPを題材にした作品として、『リリンク』のやり方は参考になる。原作を知っている前提に立たず、まず絵と人物で好感を作り、キャラクターごとの違いと短く締まった共闘で引き留める。原作に触れたことのない私でも、最初から最後まで部外者だと感じることはなかった。これは、どんなファン向けの小ネタよりも新しい人を呼び込む力になる。',
        en: 'For other games based on an existing series, Relink’s approach is worth studying. It does not assume you know the original. It builds goodwill through its art and characters, then keeps you with a varied roster and short, tight co-op. As someone who never played the original, I did not feel like an outsider at any point. That does more to bring in new players than any reference for fans.',
      },
    },
  ],
};
