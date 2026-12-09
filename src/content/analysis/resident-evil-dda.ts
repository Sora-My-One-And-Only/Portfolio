import type { GameAnalysis } from './types';

export const RESIDENT_EVIL_DDA: GameAnalysis = {
  id: 'resident-evil-dda',
  title: {
    zh: '为什么玩生化总是刚好剩两发子弹？这才是顶级的体验调控',
    ja: 'なぜいつも弾残り2発でギリギリ生還できるのか？カプコンが磨いた動的難易度の妙',
    en: 'Why Do You Always Survive on Two Bullets Left? Capcom’s Masterclass in Adaptive Pacing',
  },
  game: {
    zh: '生化危机 7 / 重制三部曲 / 村庄 / 安魂曲',
    ja: 'バイオハザード 7・RE2・RE3・8・RE4・レクイエム',
    en: 'Resident Evil 7 / RE2R / RE3R / Village / RE4R / Requiem',
  },
  category: {
    zh: '系统设计',
    ja: 'システム設計',
    en: 'Systems Design',
  },
  cover: 'analysis/hero-re.webp',
  summary: {
    zh: '生存恐怖最难调的，是在同一个难度下同时照顾新手与高手。从 RE7 到 RE4R 再到《安魂曲》，拆解卡普空怎么靠后台动态难度，把水平天差地别的玩家都稳稳托进“差一点就弹尽粮绝”的黄金体验带。',
    ja: 'サバイバルホラーで最も難しいのは、同じ難易度の中で初心者と熟練者の双方に「ギリギリの緊張感」を届けることだ。RE7からRE:4、『レクイエム』まで、カプコンが20年磨き続けた動的難易度の巧みさを辿る。',
    en: 'Survival horror lives on a razor-thin sweet spot. Tracing how Capcom’s adaptive difficulty keeps players of wildly different skill levels right on the edge of running dry—and how it evolved from RE7 to RE4R and Requiem.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '玩《生化危机》最上头的瞬间，往往高度相似：血条见红、背包见底、弹匣里只剩最后两三发子弹，结果恰恰好放倒扑到脸前的怪物，长舒一口气觉得自己差点就没命了。更神奇的是，不管是刚上手的动作新人，还是打过好几代的老玩家，在同一个“标准难度”下几乎都会反复撞见这种卡在生死边缘的戏剧时刻。这绝非巧合，而是卡普空从 2005 年原版《生化危机4》沿用至今、最精妙也最被低估的一套体验调控系统——动态难度（DA / Game Rank）。',
        ja: '『バイオハザード』で一番手に汗握る瞬間は不思議と似ている。体力は真っ赤、弾は残り2〜3発という土壇場で敵を倒し、「危なかった」と息を吐くあの感覚だ。驚くべきことに、アクションに不慣れな初心者も歴戦のファンも、同じ「スタンダード」難易度で何度もこのギリギリの生還を味わう。偶然ではない。2005年のオリジナル『バイオ4』から受け継がれてきた、カプコン屈指の体験設計「動的難易度（DA／ゲームランク）」の働きによるものだ。',
        en: 'The best moments in Resident Evil feel uncannily alike: flashing red health, two bullets left in the magazine, dropping a lunging enemy at the last possible heartbeat. Even more remarkably, both hesitant newcomers and seasoned veterans hit that exact razor’s edge over and over inside the same “Standard” difficulty. That is no accident—it is the quiet brilliance of Capcom’s adaptive difficulty system (DA / Game Rank), refined continuously since the 2005 Resident Evil 4.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '做生存恐怖游戏有一个极其棘手的难题：恐惧感全靠资源紧绷撑着。如果只靠一套写死的固定数值，同一档标准难度必然顾此失彼——枪法准、走位稳的高手很快会囤出满箱子霰弹和草药，恐怖游戏直接退化成无双突突突；而瞄准慢、容易慌的新手连吃几口就弹尽粮绝、反复卡关劝退。卡普空在 RE Engine 时代用《生化危机7》重新搭起 0 到 9999 分、对应 Rank 0 到 9 的后台评分底子，一路延续到 RE2R、RE3R、RE8、RE4R 乃至今年的《安魂曲》：主菜单选的难度定下区间，后台则根据命中率、承伤、续关和物资存量悄悄微调压力。它真正厉害的地方，在于让水平天差地别的玩家，在同一个难度里都能享受到制作人最想给你的那股紧绷感。',
        ja: 'サバイバルホラーには根本的な難題がある。恐怖はリソースのギリギリさで成り立つため、固定バランス一つでは必ず破綻するのだ。上手い人は弾も回復も余らせて恐怖が薄れ、苦手な人は序盤で詰んで心が折れる。REエンジン世代では『7』で0〜9999点（Rank 0〜9）の骨格を整備し、RE:2・RE:3・ヴィレッジ・RE:4・『レクイエム』へと磨き続けてきた。腕前に応じて裏で圧力を柔らかく調整するからこそ、プレイヤーの技量差を吸収し、誰もが制作者の狙った緊張感の真ん中を歩けるのである。',
        en: 'Survival horror faces a brutal balancing dilemma: dread depends on scarcity, yet player skill varies enormously inside one difficulty tier. Fixed numbers either let sharp players hoard mountains of ammo until fear evaporates, or trap less experienced players in frustrating death loops. Starting with Resident Evil 7’s 0–9,999 scale (Ranks 0–9) and carrying through RE2R, RE3R, Village, RE4R, and Requiem, Capcom solved that gap by clamping each menu tier to a dynamic band that subtly responds to accuracy, hits, continues, and supplies. Its real achievement is letting vastly different players share the exact knife-edge tension the designers intended.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '普通流程里的隐形导演，和速通玩家眼里的唯一烦恼',
        ja: '初見プレイを支える名演出と、周回・RTA勢だけが感じる揺らぎ',
        en: 'An Invisible Director for First Runs—and the One Edge Case for Speedrunners',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '在 RE7 和 RE2R 里，这套后台调控主要直接作用在伤害倍率与承伤倍率上：RE7 普通难度在 R3–6 之间浮动，低段通用伤害倍率最高给到 2.4x 帮卡关玩家过坎，高段则收紧到 0.7x；RE2R 同样在表现极稳时会把枪械输出压到 0.7x、承伤拉高到 3.0x。对绝大多数正常推进的一周目玩家来说，这套设计其实非常称职——新手死了两次后不知不觉就能顺利突围，不会觉得被游戏羞辱；打得顺的高手也不会因为资源过剩而丧失压迫感。',
        ja: 'RE7やRE:2では、この調整が主に与ダメージと被ダメージの倍率へ割り振られていた。RE7のノーマルでは低ランク時に最大2.4倍まで火力を底上げして詰まりを防ぎ、高ランク時は0.7倍へ引き締める。RE:2も同様に、安定して立ち回るほど与ダメージを0.7倍、被ダメージを最大3.0倍まで締めていく。大多数の一周目プレイヤーにとっては、詰み防止と緊張感維持を同時にこなす実に頼もしい仕組みだった。',
        en: 'In RE7 and RE2R, that tuning leaned primarily on outgoing and incoming damage multipliers: RE7 Normal boosted damage up to 2.4x at lower ranks to prevent soft-locks while tightening to 0.7x at higher ranks, and RE2R similarly scaled handgun output down toward 0.7x while raising bite damage up to 3.0x. For the vast majority of first-time players, it works wonderfully—quietly catching struggling runs before frustration sets in, while keeping skilled players from breezing past the dread.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re2r-aim.webp',
      caption: {
        zh: '警察局室内交火：动态倍率替大多数一周目玩家稳住了紧绷感，但在慢节奏对枪里也最容易被反复刷图的老手察觉。',
        ja: '警察署の室内戦。初見の緊張感を保つには有効だが、弾数を数えて周回する層には倍率の揺らぎが見えやすい場面でもある。',
        en: 'RPD hallways: invisible multipliers preserve first-run dread, though repeat players counting exact headshots can feel the shift.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这套早期实现真正会产生体验摩擦的群体，其实很明确——主要是背板、算精确枪数、追求流程完全可控的速通玩家和多周目硬核老手。因为直接缩放枪械伤害倍率，同一只普通丧尸在低 Rank 和高 Rank 下所需的爆头枪数会明显浮动，在警察局这种慢节奏走廊里，老手很容易算到“怎么今天多吃两枪还不倒”，甚至反过来在速通路线里刻意避战、控分压 Rank。换句话说，动态难度本身的目标完全正确，早期真正需要进化的，是如何把调难度的手段藏得更自然，同时给追求确定性的高难与速通玩家留出稳定规则。',
        ja: 'この初期実装で違和感が出やすかったのは、主に弾数やルートを秒単位で最適化するRTA勢や高難度周回プレイヤーだった。与ダメージ倍率を直接動かすと、同じゾンビでもランクによって必要なヘッドショット数が変わるため、正確なパターン化を好む層ほどランク調整を意識せざるを得なくなる。つまり動的難易度という発想自体が素晴らしいからこそ、次に求められたのは「手触りを損なわない調整レバー」と「固定ルールを求める上級者向けの棲み分け」だった。',
        en: 'Where early tuning actually rubbed players the wrong way was a very specific crowd: speedrunners and repeat challenge players who route around exact shot counts. Because raw damage multipliers change how many bullets the same zombie takes to drop, players seeking deterministic mastery started deliberately managing Rank instead of just fighting zombies. The core idea of adaptive pacing was never the flaw—the next design step was finding subtler levers and giving speedrunners a consistent lane of their own.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: 'RE3R、RE8 到 RE4R：一边保住调控巧思，一边把高难度交还给确定性',
        ja: 'RE:3・ヴィレッジからRE:4へ：動的調整の旨味と固定ルールの両立',
        en: 'RE3R, Village, and RE4R: Sharper Levers Plus Deterministic Top Tiers',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '从 RE3R 和 RE8《村庄》开始，卡普空首先把分层划得极其利落：标准难度继续发挥动态难度照顾不同水平玩家的强项，而留给老手和速通冲极限的最高难度干脆锁死上限——RE3R 噩梦定在 R10、地狱拉到 R11–19，RE8 诡影村庄直接锁死 R9、死再多次也不降级。普通玩家有弹性托底，硬核与速通玩家有完全一致的背板规则，两拨人各得其所，不再互相打架。',
        ja: 'RE:3と『ヴィレッジ』ではまず、この棲み分けを明確にした。スタンダードでは動的難易度の強みをそのまま活かしつつ、極限を挑む最高難易度（RE:3のナイトメア／インフェルノや『ヴィレッジ』のヴィレッジ・オブ・シャドウズ）ではランク下限を固定して救済を切る。初見層には快適な伸縮性を、周回・RTA勢には揺るがない規則性を渡す明快な設計だ。',
        en: 'Starting with RE3R and Village, Capcom drew a clean line between audiences. Standard kept the full adaptive elasticity that welcomes different skill levels, while peak tiers like Nightmare, Inferno, and Village of Shadows hard-locked their rank floors with zero death pity. Casual and first-time runs kept their safety net; hardcore runners got rock-solid consistency.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re4r-village.webp',
      caption: {
        zh: 'RE4R 村庄混战：动态难度不再靠硬拉血条，而是调节敌人受击硬直与压迫节奏，让不同水平的玩家都能打出流畅的动作博弈。',
        ja: 'RE:4の村戦。体力ではなく怯みやすさと攻めの激しさを調整することで、腕前を問わず熱い立ち回りを引き出す。',
        en: 'RE4R’s village brawls: tuning enemy stagger and aggression rather than static HP keeps combat electric across every skill tier.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '而把动态难度打磨到艺术水准的，是《生化危机4 重制版》。它先细化了后台评估维度：同时追踪战斗表现（Action Score）和物资库存（Item Score），并特意把金币与宝藏排除在库存评估之外——玩家搜刮地图、嵌宝石赚钱升级武器永远只赚不赔，只有弹药和草药严重溢出时，系统才会轻轻把压力往上提一格。',
        ja: 'そして動的難易度の完成度を一段引き上げたのが『バイオハザード RE:4』だ。戦闘評価（Action Score）と所持物評価（Item Score）を分け、お金とトレジャーを後者から明確に除外した。探索して稼ぎ、武器を鍛える喜びには一切ブレーキをかけず、弾薬と回復が余り始めた時だけ程よく圧力を上げてくれる。',
        en: 'Resident Evil 4 Remake elevated the craft even further. Splitting Action Score from Item Score—and deliberately excluding Pesetas and treasures—meant looting and upgrading weapons always felt rewarding; pressure only crept up when actual ammo and healing supplies overflowed.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '更漂亮的是它把跨度最大的调节旋钮从“伤害倍率”挪到了“受击微硬直”（Wince，从 R1 的 2.0x 到 R11 的 0.5x，跨度四倍）以及破防、击退倍率上。这一改动妙在完全贴合玩家直觉：对新手来说，低 Rank 下手枪一枪更容易打出硬直、轻松接体术踢翻一群人，爽快又好上手；对高手来说，高 Rank 下村民顶着枪火扑上来，逼着你灵巧切换霰弹截停、扔闪光或贴身小刀弹反。你感受到的完全是战斗节奏变凶、更有挑战，而不是“手里的枪变钝了”。至于专家模式，则顺理成章把区间收束在 R10–11，替速通和高玩守住精准的硬直节奏。',
        ja: 'さらに見事なのが、最も振れ幅の大きい調整を与ダメージではなく「怯みやすさ（Wince：Rank 1の2.0倍〜Rank 11の0.5倍）」へ移した点だ。不慣れなプレイヤーはハンドガン1発で気持ちよく体術へ繋げられ、熟練者には怯みにくい敵へショットガン・閃光・パリィを使い分ける濃い駆け引きが生まれる。「銃が弱くなった」のではなく「敵が本気で攻めてくる」手触りへ昇華させたうえで、プロフェッショナルはRank 10〜11へ絞ってRTA勢の再現性も確保している。',
        en: 'Even smarter was moving the steepest dial from bullet damage to enemy stagger—scaling Wince rate fourfold from 2.0x at Rank 1 to 0.5x at Rank 11 alongside Break and Stopping rates. For newer players, pistols reliably stun foes into crowd-clearing kicks; for veterans, relentless villagers force quick switches to shotguns, flashbangs, and knife parries. It reads as smarter, fiercer combat rather than weaker weapons—and Professional clamps the band to Ranks 10–11 so speedrunners retain crisp predictability.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '到了《安魂曲》，把“弹性托底”和“古典硬核”做成明牌双轨',
        ja: '『レクイエム』の到達点：寄り添う調整と揺るがない基準の選択',
        en: 'Requiem’s Refinement: Pairing Elastic Pacing With a Classic Floor',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '到了今年的《生化危机：安魂曲》，双主角一边是 Grace 偏重资源抠搜、色带存档的古典生存恐怖，一边是 Leon 延续 RE4R 的快节奏动作爽感，不同口味的玩家需求进一步拉开。卡普空并没有因为争议抛弃动态难度，而是保留了成熟的 Rank 0–9 底层（Rank 4 为 1.0x 基准），把标准难度清晰分成 Modern（R3–7）和 Classic（R4–8）两条线，再配一个锁死 Rank 9 的 Insanity。',
        ja: '新作『バイオハザード レクイエム』では、古典的な資源管理を味わうグレース編と高速アクションのレオン編が同居する。カプコンはここで動的難易度を捨てるのではなく、Rank 0〜9（Rank 4＝1.0倍基準）の優秀な土台を保ったまま、スタンダードを「Modern（3〜7）」と「Classic（4〜8）」の二本立てにし、最上位のInsanityをRank 9固定とした。',
        en: 'In Resident Evil Requiem, pairing Grace’s austere, ink-ribbon horror with Leon’s kinetic action widened player expectations even more. Rather than abandoning adaptive pacing, Capcom kept its proven Rank 0–9 backbone (anchored at Rank 4 = 1.0x) and cleanly split Standard into Modern (3–7) and Classic (4–8), topped by a locked Rank 9 Insanity mode.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re9-grace.webp',
      caption: {
        zh: '《安魂曲》用 Modern 和 Classic 两条标准线，让喜欢弹性托底的新手与钟爱古典冷酷规则的老玩家各得其所。',
        ja: '『レクイエム』はModernとClassicの二系統を用意し、柔軟な救済と古典的な緊張感をきれいに両立させた。',
        en: 'Requiem’s Modern and Classic tracks let adaptive pacing support broad audiences while keeping classic tension intact for purists.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: 'Modern 继续发挥动态难度最拿手的本事，卡关时允许降到基准线下托你一把，保证绝大多数人都能顺畅享受完整流程；Classic 则把下限钉在 1.0x 基准并给 Grace 线加上色带存档，满足老生化粉丝对严苛底线的执念；Insanity 硬锁 R9，则彻底交给想背板和冲速通的极限玩家。',
        ja: 'Modernは詰まった時に基準を1段割って支え、幅広い層が最後まで気持ちよく駆け抜けられるように寄り添う。一方Classicは1.0倍未満への緩和を切り、グレース編にインクリボンを課すことで古典派の望む手応えを守り、InsanityのRank 9固定でRTAややり込み勢の要求にも応えた。',
        en: 'Modern lets the system dip a step below baseline to keep broad audiences moving smoothly through the campaign; Classic welds the floor at 1.0x and restores ink ribbons for Grace to honor traditional survival horror; and Insanity locks Rank 9 for pure mastery and speedrunning.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '回头看这二十年的演进，动态难度之所以堪称《生化危机》最聪明的底层设计之一，正是因为它敢在后台默默替玩家做导演：不必把所有人切成十几个碎片化的难度选项，就能在同一个标准模式里，让新手感到惊险却不绝望、让高手始终保持肾上腺素在线。唯一受它牵制的速通与极致背板群体，也随着 RE4R 的硬直化改造和《安魂曲》的分轨锁定得到了妥善安放。真正优秀的游戏系统设计往往如此——最好的调控，恰恰是让你全程沉浸在“我靠自己惊险活下来了”的成就感里。',
        ja: '二十年の歩みを振り返ると、動的難易度が『バイオハザード』屈指の名設計である理由ははっきりしている。細分化された難易度設定に頼らず、一つのスタンダードの中で初心者には突破の喜びを、熟練者には途切れない緊張感を届けられるからだ。唯一噛み合いにくかったRTAや固定パターン勢の課題も、RE:4の怯み調整と『レクイエム』の明確な棲み分けで見事に解決へ近づいた。プレイヤーに「自分の腕でギリギリ生き延びた」と感じさせ続けることこそ、システム設計の醍醐味だと思う。',
        en: 'Looking back across twenty years, adaptive difficulty stands as one of Resident Evil’s smartest pieces of invisible engineering. Without splintering players across a dozen sliders, it lets one Standard mode keep newcomers excited rather than stuck and veterans tense rather than bored—while RE4R’s stagger levers and Requiem’s split floors finally give speedrunners and purists the fixed ground they need. Great systems design does not call attention to itself; it simply leaves you catching your breath, convinced you pulled off a miracle on your last two bullets.',
      },
    },
  ],
};
