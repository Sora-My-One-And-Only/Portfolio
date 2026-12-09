import type { GameAnalysis } from './types';

export const ONIMUSHA_COMBAT: GameAnalysis = {
  id: 'onimusha-combat',
  title: {
    zh: '不靠无脑翻滚和单键弹反，它怎么把刀剑攻防拆出层次？',
    ja: '回避連打にも単調な弾きにも逃げない、剣戟アクションの攻防設計',
    en: 'No Roll-Spam, No One-Button Parries: How It Layers Swordplay Defense',
  },
  game: {
    zh: '鬼武者：剑之道',
    ja: '鬼武者 Way of the Sword',
    en: 'Onimusha: Way of the Sword',
  },
  category: {
    zh: '战斗与 Boss 设计',
    ja: 'バトル・ボス設計',
    en: 'Combat & Boss Design',
  },
  cover: 'analysis/hero-oni.webp',
  summary: {
    zh: '在不少近战动作游戏越做越往万能翻滚或单键弹反收束的时候，《鬼武者：剑之道》把防守按回报拆出化劲、弹开、看破回避三条线，配合双层一闪与鬼之武具，再借源义经三阶段交出一场完整的剑戟攻防总考。',
    ja: '回避連打や単調な弾き作業に流れがちな現代アクションの中で、受け流し・弾き・見切り回避にそれぞれ異なる見返りを刻み、二層の一閃と源義経の三段階戦で剣戟の奥行きをまとめ上げた戦闘設計を紐解く。',
    en: 'Instead of collapsing defense into roll-spamming or single-button parrying, Way of the Sword splits parrying, deflecting, and dodge-counters by reward—pairing two-tier Issen and Oni weapons with a three-phase final exam against Yoshitsune.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '《鬼武者：剑之道》一上手最直观的信号，就是它不想让你退着打。近身对峙时总想着拉距离反而不好找破绽，真正打得顺手，是在你站定脚步、盯着对面刀口正面去接每一招的时候。这些年不少近战动作游戏要么往“满地翻滚躲连段”滑，要么往“一个键按死弹反”滑，卡普空这次偏偏把防守拆得很细，逼着你每一刀都得看招选解法。',
        ja: '『鬼武者 Way of the Sword』を触って最初に伝わるのは、下がって様子を見るより正面で斬り合ったほうがずっと噛み合う設計だということだ。近年のアクションが回避連打か単調なパリィ作業へ寄りやすい中で、本作はあえて「守る」行為を細かく分解し、一撃ごとに判断を求めてくる。',
        en: 'The clearest signal Onimusha: Way of the Sword sends early on is that it does not want you fighting in retreat. Backing off to fish for safe pokes feels sluggish; the swordplay comes alive once you plant your feet and answer every swing head-on. While plenty of modern melee games drift toward roll-spamming or single-button parry loops, Capcom splits defense into distinct choices with distinct payouts.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '同样是接住一刀，换回来的东西完全不同',
        ja: '同じ「受ける」でも、選んだ手段で見返りが変わる',
        en: 'Three Defensive Answers, Three Different Payouts',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '进攻端分成轻快的单手斩和前摇大、专砸防线的双手重斩；更有看头的是防守端的分工。化劲卡的是命中前顺势卸力，把怪拨得踉跄，顺带推方向还能把对面撞上墙、撞进火盆引燃或撞到同伴身上，连续成功攒满还会进入气焰状态，拉高伤害并爆出蓝魂。弹开则主打狠削敌人的力动值（架势条），也是把弓箭手箭雨和 Boss 远程招式原样拍回去的关键。碰到手部泛蓝光的不可防抓取，防御和化劲都会失效，必须立刻侧闪看破再反手追打。互砍时还会切入角力和白刃相交拼刀。不同防法换来的是位移控场、架势削减还是规避吸魂惩罚，立回的厚度一下就拉开了。',
        ja: '攻撃が軽快な片手斬りと崩し狙いの両手斬りに分かれる一方、真価は防御側の住み分けにある。受け流しは敵の勢いを逸らして体勢を崩し、壁や火鉢へ叩きつけたり連続成功で気焔状態へ持ち込んで火力と蒼魂を伸ばせる。弾きは敵の力動値（スタミナ）を大きく削り、矢や飛び道具をそのまま撃ち返す要になる。青く光る掴み技はガード不可のため見切り回避から追撃するしかない。守る手段ごとに得られる成果が違うから、立ち回りが単調にならない。',
        en: 'Offense divides cleanly into brisk one-handed cuts and guard-cracking two-handed heavies, but the real depth sits in defense. Parrying redirects momentum to slam foes into walls, braziers, or each other—and chains into the Blazing State for higher damage and blue souls. Deflecting shreds enemy stamina gauges and bats incoming arrows straight back. Blue-flashing grabs ignore guard entirely, demanding a clean dodge-counter. Because each defensive verb buys a different advantage—positioning, posture damage, or escaping a punishing grab—neutral play never turns into mindless button repetition.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-deflect.webp',
      caption: {
        zh: '正面接招并弹返远程攻势：把站定立回做成最高回报的打法，是本作剑戟感的核心。',
        ja: '正面から斬撃や飛び道具を弾き返す。足を止めて向き合うほど見返りが大きくなるのが本作の剣戟らしさだ。',
        en: 'Deflecting incoming strikes and projectiles head-on makes holding your ground the highest-reward stance.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '按不出极限一闪，照样能打出满屏高光',
        ja: '極小フレームの一閃ができなくても、見せ場はちゃんと作れる',
        en: 'You Don’t Need Frame-Perfect Issen to Feel Unstoppable',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '极限一闪的触发窗口向来苛刻，很多新人打到通关都按不出几次。《剑之道》直接把一闪拆成了两层：极窄时机出手的传统一闪照旧留着恐怖的爆发上限；同时加入崩之一闪（破防一闪），哪怕不赌极限帧，只要老老实实靠化劲、弹开和双手重斩把敌人的力动值磨空，照样能打出极有魄力的处决，而且处决时可以按需要倾向攒气焰还是吸紫魂。再配上鬼之笼手吸魂驱动的鬼之武具（像专砸架势和厚甲的大锤、对群爆发的火鸟，出招自带无敌帧），它们不只是换一套攻击模组，而是捏在手里的破局对策牌。',
        ja: '極小フレームを狙う一閃は受付が厳しく、慣れないうちは狙いにくい。本作ではその紙一重の爆発力を残しつつ、受け流しと弾きで力動値を削り切れば誰でも決められる「崩し一閃」を並べ、処刑時に気焔と紫魂のどちらを優先するか選べるようにしている。魂で放つ大槌などの鬼ノ武具も無敵時間付きの明確な切り札として機能し、攻防にメリハリを生む。',
        en: 'Split-second Issen windows can feel punishingly narrow for newcomers. Way of the Sword keeps traditional Issen intact as a razor-thin skill ceiling while adding Break Issen for players who methodically empty an enemy’s stamina bar—even letting you steer the execute toward Blaze or purple souls. Paired with invulnerable Oni weapons like the heavy hammer for shattering armor and posture, every tool carries a clear tactical role.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-issen.webp',
      caption: {
        zh: '传统一闪保住刀尖跳舞的上限，崩之一闪把稳健的立回和弹反也接进了高光处决里。',
        ja: '紙一重の従来の一閃で上限を保ちつつ、堅実な弾きからの崩し一閃で誰でも見せ場を作れる。',
        en: 'Traditional Issen preserves the razor-edge ceiling while Break Issen ties disciplined defense directly into dramatic finishers.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '跟源义经打满三阶段，才算把整套刀剑攻防真正考透',
        ja: '源義経との三段階勝負が、剣戟システムのすべてを試し切る',
        en: 'Three Phases Against Minamoto no Yoshitsune Put the Entire Combat Kit on Trial',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '整套战斗系统最完整的检验场，落在遮那王城天守的最终 Boss 源义经身上。很多动作游戏的终盘 Boss 容易滑向“二阶段加快攻速、三阶段堆满屏光污染”的偷懒升阶，源义经三阶段的高明之处，在于每个阶段都实打实改写了一条核心交互规则，而且前一阶段处决怎么攒资源，会直接决定下一阶段好不好打。',
        ja: '遮那王城天守で戦うラスボス・源義経は、全システムの総決算にふさわしい構成をしている。段階が上がるたびにただ手数やエフェクトを増やすのではなく、三つの形態それぞれが別の戦術課題を突きつけ、前の段階で稼いだ魂やゲージが次の段階へそのまま響いてくる。',
        en: 'The entire combat system comes to a head atop Shanaoh Castle against Minamoto no Yoshitsune. Instead of lazily speeding up combos and flooding the screen with particles across health bars, each of his three phases changes the core tactical problem—and the resources you bank in one phase directly shape your odds in the next.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-soul.webp',
      caption: {
        zh: '每一场硬仗里，立回防守、鬼之笼手攒资源和鬼之武具反击咬成一条完整节奏，到了源义经战更被推到极致。',
        ja: '立ち回りの防御、鬼の篭手による資源回収、鬼ノ武具の切り返しが噛み合うリズムが、源義経戦で一気に結実する。',
        en: 'The loop tying disciplined defense, Oni Gauntlet resources, and Oni weapon counters reaches its sharpest form against Yoshitsune.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '一阶段是纯人形剑士，考最扎实的剑戟立回和延迟刀读招。肩触突刺前摇辨识度很高，刀尖一碰肩膀就会高速突进，是最稳的化劲窗口；三连白光拔刀斩前两刀稳防或拉开，第三刀正好抓一闪；双足飞踢用看破闪避或迎头一闪击倒能追一套；手部泛蓝光的抓取一旦贪防被抓，不仅掉大血，还会被他抽走魂强化武器。这一阶段不适合盲目赌极限一闪，稳靠弹反打空架势，处决时多攒气焰和鬼力，把恢复药省给后面。',
        ja: '第一形態は純粋な人型剣士との剣戟勝負。肩に刃を当ててから飛び込む突進は受け流しの好機で、白光の三連抜刀は三段目に一閃を合わせやすい。飛び蹴りは見切りや一閃で追撃でき、青く光る掴みだけは絶対にガードせず避ける必要がある。食らえば大ダメージのうえ魂まで吸われて武器を強化されてしまうからだ。ここは堅実に体幹を削り、回復を温存しながら気焔と鬼力を整える段階になる。',
        en: 'Phase 1 is a pure sword duel built on delayed timings and fundamentals. His shoulder-tap lunge offers a crisp parry window; his triple white-flash slashes invite blocking the first two and answering the third with an Issen; flying kicks reward a clean counter; and his blue-flashing grab punishes greedy guarding by draining souls to empower his weapon. Play steady, break posture, bank Blaze and Oni energy, and save heals.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '二阶段他穿上重铠，平砍突然大幅减伤，普通攻击也很难削动力动值，考题立刻切到了“破甲对策”。开场必须先侧向冲刺躲开高空下砸加地裂，空中箭雨直接弹开反制，重点是抓他跳劈落地后的硬直，换重型鬼之武具（比如大锤）或破甲技猛轰护甲，连续轰破三次、打断他头盔上的角才算真正破甲。收尾前的处决要刻意多吸紫魂，尽量把鬼武者觉醒槽攒满再进三阶段。',
        ja: '第二形態で重鎧を纏うと通常斬りが大きく軽減され、力動値も削りにくくなる。開幕の落下衝撃波を横ダッシュで避け、空中の矢の雨を弾き返しつつ、着地の隙へ大槌などの重打撃や破甲技を叩き込む。兜の角をへし折って装甲を砕いてからが本番だ。終盤の処刑では意識的に紫魂を回収し、鬼武者覚醒ゲージを溜めて次へ備えたい。',
        en: 'Phase 2 wraps him in heavy armor with steep damage mitigation and stubborn stamina, shifting the exam to armor-breaking tools. Dash sideways out of his opening ground slam, deflect the aerial arrow volley, and punish landing recoveries with heavy hammer strikes or armor-cracking skills until his helmet horns snap and the armor breaks. Near the end of Phase 2, favor purple souls on your finisher to enter Phase 3 primed.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '三阶段源义经鬼化，攻防节奏再翻一次：常态下平砍和重攻击对他几乎打不出有效血量伤害，只能削架势，必须开启鬼武者觉醒（完全觉醒）才能倾泻真伤。初见时如果还没摸清锁血机制，确实会因为常态刮痧短暂困惑；但一旦看懂，整场对决会立刻收束成极有张力的两拍呼吸——常态下你必须沉住气正面接住他狂风暴雨般的鬼化连段，靠化劲、弹开与一闪步步逼近觉醒槽，碰到他原地蓄力吸魂时更得果断压进身位用重击或大锤硬打断；等到觉醒一满立刻变身反客为主，靠觉醒下的崩之一闪和奥义打出一整波凶猛爆发，两三轮攻守互换就能漂亮收尾。把一阶段的剑戟立回、二阶段的破甲对策和三阶段的蓄势爆发串成三套完全不同的对话方式，这种靠互动规则逐层加码的 Boss 设计，比单纯把攻速拉快十倍高明太多了。',
        ja: '第三形態で鬼化すると、戦いの呼吸がもう一度切り替わる。通常攻撃ではほとんどHPが削れず、鬼武者覚醒（完全覚醒）の時間に真ダメージを叩き込む二拍子の攻防になるのだ。初見は通常斬りの通らなさに少し戸惑うが、仕組みを掴めば緊張感は一気に跳ね上がる。通常時は鬼化した苛烈な連撃を正面から受け流しと弾きで捌き切り、相手が吸魂の構えを見せれば大槌や重打撃で踏み込んで割り込む。そうして溜め切った覚醒を一気に解放し、崩し一閃と奥義で攻守をひっくり返す瞬間がたまらない。第一形態の純粋な剣戟、第二形態の破甲、第三形態の守勢から爆発への反転まで、段階ごとにボスとの対話そのものを変えてみせた見事な最終戦だった。',
        en: 'Phase 3’s Oni transformation shifts the duel’s breathing one last time: regular strikes barely dent his HP, folding the fight into a razor-sharp two-beat cadence. On defense, you have to keep your nerve against ferocious Oni strings—parrying, deflecting, landing Issen counters, and stepping in with a heavy strike or hammer whenever he pauses to channel soul drain—until your gauge fills. The instant Oni Awakening pops, roles flip completely, letting you unload devastating Break Issen and secret arts across two or three decisive exchanges. Moving from pure swordsmanship in Phase 1, to armor-cracking punishes in Phase 2, to turning disciplined defense into an all-out burst in Phase 3 makes every phase feel like a new conversation with the boss—far smarter than simply speeding up the same combo list.',
      },
    },
  ],
};
