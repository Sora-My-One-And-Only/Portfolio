import type { GameAnalysis, LocalizedText } from './types';

// 画像の出どころに書く題名
const RE2: LocalizedText = { zh: '生化危机 2 重制版', ja: 'バイオハザード RE:2', en: 'Resident Evil 2' };
const RE4: LocalizedText = { zh: '生化危机 4 重制版', ja: 'バイオハザード RE:4', en: 'Resident Evil 4' };
const REQUIEM: LocalizedText = { zh: '生化危机：安魂曲', ja: 'バイオハザード レクイエム', en: 'Resident Evil Requiem' };

export const RESIDENT_EVIL_DDA: GameAnalysis = {
  id: 'resident-evil-dda',
  title: {
    zh: '为什么玩《生化危机》，总是刚好剩两发子弹',
    ja: '『バイオハザード』は、なぜいつも弾が2発だけ残るのか',
    en: 'Why Resident Evil Always Leaves You with Two Bullets',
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
  focus: '4%',
  coverGame: RE4,
  credit: '© CAPCOM',
  summary: {
    zh: '选标准难度，新手和老手都会觉得子弹不够用。后台一直在打分，再按玩家的表现调数值。RE7 主要调伤害，到了 RE4R，变化最大的是敌人的硬直。',
    ja: '標準難易度で遊ぶと、初めての人も慣れた人も、なぜか弾が足りない。後ろで評点が動いていて、腕前に合わせて数値を変えているからだ。RE7では主にダメージ、RE:4では敵のひるみやすさが変わる。',
    en: 'On Standard, newcomers and veterans both end up short on bullets. A hidden score runs in the background and adjusts the numbers to how you play: mostly damage in RE7, mostly enemy stagger by RE4R.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '玩《生化危机》时，经常会碰到同一种局面：血条见红，弹匣里剩两三发子弹，最后一枪刚好放倒扑过来的敌人。有意思的是，第一次玩的新手和打过好几代的老玩家，在标准难度下都会反复遇到它。这背后是一套从 2005 年原版《生化危机4》沿用至今的系统：动态难度（DA / Game Rank）。',
        ja: '『バイオハザード』では、よく同じ場面に出くわす。体力は赤く、弾は残り2〜3発、最後の一発で飛びかかってきた敵が倒れる。面白いのは、初めて遊ぶ人もシリーズ経験者も、スタンダードで何度もこれを味わうことだ。その裏には、2005年の『バイオハザード4』から続く動的難易度（DA／ゲームランク）がある。',
        en: 'Resident Evil keeps producing the same scene: health in the red, two or three bullets in the magazine, and the last shot drops the enemy lunging at you. First-timers and series veterans both run into it repeatedly on Standard. Behind it is a system that dates back to the 2005 Resident Evil 4: adaptive difficulty (DA / Game Rank).',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '生存恐怖的紧张感来自资源不足，但“不足”对每个人的标准不同。数值写死的话，枪法好的人很快囤满弹药，恐怖感就没了；不熟练的人几次失误就弹尽粮绝，卡在原地。RE7 建立了 0 到 9999 分、对应 Rank 0 到 9 的后台评分，之后的 RE2R、RE3R、RE8、RE4R 和《安魂曲》都延续了这个思路：玩家选的难度决定 Rank 的浮动区间，命中率、承伤、续关次数和物资存量决定当前落在区间的哪个位置。',
        ja: 'サバイバルホラーの緊張感は物資の不足から生まれるが、どこからが「不足」かは人によって違う。数値を固定すると、上手い人は弾が余って怖くなくなり、苦手な人は数回のミスで弾が尽きて進めなくなる。RE7は0〜9999点をRank 0〜9に対応させる内部評価を整え、RE:2、RE:3、ヴィレッジ、RE:4、『レクイエム』もこの考え方を引き継いだ。選んだ難易度がRankの範囲を決め、命中率、被ダメージ、コンティニュー回数、所持品がその中での位置を決める。',
        en: 'Survival horror gets its tension from scarcity, but scarcity means something different to each player. With fixed numbers, good shots stockpile ammo until the fear is gone, while less experienced players run dry after a few mistakes and get stuck. RE7 set up a hidden score from 0 to 9,999 mapped to Ranks 0–9, and RE2R, RE3R, Village, RE4R and Requiem all kept the idea. The chosen difficulty sets the range; accuracy, damage taken, continues and supplies decide where you sit within it.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '早期做法：直接调整伤害',
        ja: '初期の手法：ダメージ倍率を動かす',
        en: 'The Early Approach: Scaling Damage',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: 'RE7 和 RE2R 主要调整伤害和承伤倍率。RE7 的普通难度在 R3 到 R6 之间浮动，低段的伤害倍率最高到 2.4x，帮玩家渡过卡关的地方，高段则压到 0.7x。RE2R 类似，表现稳定时枪械伤害会降到 0.7x，承伤最高升到 3.0x。对一周目玩家来说，这套方案够用：死过两次之后压力会悄悄降低，打得顺时资源也不至于过剩，而玩家通常察觉不到调整。',
        ja: 'RE7とRE:2は、主に与ダメージと被ダメージの倍率を動かしていた。RE7のノーマルはR3〜6の間で変動し、低い側では与ダメージを最大2.4倍に上げて詰まりを防ぎ、高い側では0.7倍に下げる。RE:2も似ていて、安定して進むと銃の威力は0.7倍に下がり、被ダメージは最大3.0倍になる。一周目なら、これで十分に機能する。二度ほど死ぬと圧力がそっと下がり、順調なときも物資は余りすぎない。しかも、調整にはほとんど気づかない。',
        en: 'RE7 and RE2R mainly scale damage dealt and damage taken. RE7’s Normal floats between R3 and R6: the low end raises damage up to 2.4x to get stuck players through, and the high end cuts it to 0.7x. RE2R is similar, dropping gun damage to 0.7x and raising damage taken to as much as 3.0x when you play consistently well. For a first run this works. Pressure eases after a couple of deaths, supplies never pile up too far, and most players do not notice.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re2r-aim.webp',
      game: RE2,
      caption: {
        zh: 'RE2R 警察局的室内战。节奏慢、敌人少，反复游玩的人很容易数出同一只丧尸这次多吃了几枪。',
        ja: 'RE:2の警察署。テンポが遅く敵も少ないため、周回していると同じゾンビに必要な弾数の違いに気づきやすい。',
        en: 'The RPD in RE2R. With a slow pace and few enemies, repeat players easily notice when the same zombie takes extra shots.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '问题出在速通和多周目玩家身上。伤害倍率一变，同一只丧尸需要的爆头次数也跟着变，提前规划好的弹药和路线就不可靠了。有人为了压低 Rank 刻意避战、控制分数，原本隐藏的系统反而成了要应付的对象。由此引出两个改进方向：换一种不容易察觉的调整手段，以及给追求稳定规则的玩家一个固定难度。',
        ja: '困ったのはRTAや周回のプレイヤーだ。倍率が変わると、同じゾンビでも必要なヘッドショットの数が変わり、計画した弾数やルートが当てにならない。Rankを下げるためにわざと戦闘を避けたり、点数を管理したりする人も出てきて、隠れているはずの仕組みが攻略の対象になってしまった。ここから改良の方向が二つ見えてくる。気づかれにくい調整方法に変えることと、固定ルールで遊びたい人のための難易度を用意することだ。',
        en: 'The trouble was with speedrunners and repeat players. When the multiplier shifts, the same zombie needs a different number of headshots, so planned ammo and routes stop being reliable. Some players avoided fights just to keep their Rank down, which turned a hidden system into something to be managed. That pointed to two improvements: adjust something less noticeable, and offer a fixed difficulty to players who want stable rules.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '从 RE3R 到 RE4R：固定上限，改调硬直',
        ja: 'RE:3からRE:4へ：最高難易度は固定、調整は怯みへ',
        en: 'RE3R to RE4R: Fixed Top Tiers, Stagger Instead of Damage',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: 'RE3R 和 RE8 先解决了第二个问题。标准难度照常浮动，最高难度直接锁定：RE3R 的噩梦固定在 R10，地狱为 R11 到 R19，RE8 的诡影村庄锁在 R9，死多少次都不会降低。想要弹性的人和想要稳定规则的人，各有合适的选项。',
        ja: 'RE:3とヴィレッジは、先に二つ目の課題を解決した。スタンダードは従来どおり変動し、最高難易度は固定する。RE:3のナイトメアはR10、インフェルノはR11〜19、ヴィレッジの「ヴィレッジ・オブ・シャドウズ」はR9で、何度死んでも下がらない。柔軟さが欲しい人にも、一定のルールが欲しい人にも選択肢ができた。',
        en: 'RE3R and Village dealt with the second problem first. Standard kept floating, while the top difficulties were locked: Nightmare at R10 and Inferno at R11–19 in RE3R, and Village of Shadows at R9 in Village, with no drop however often you die. Players who want flexibility and players who want fixed rules each got their own option.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re4r-village.webp',
      game: RE4,
      caption: {
        zh: 'RE4R 的村庄战。Rank 主要影响敌人是否容易出现硬直，以及进攻的激烈程度。',
        ja: 'RE:4の村の戦い。Rankは主に、敵の怯みやすさと攻めの激しさに影響する。',
        en: 'The village fight in RE4R. Rank mainly affects how easily enemies stagger and how hard they press.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: 'RE4R 继续改进评分方式。它把战斗表现（Action Score）和物资存量（Item Score）分开计算，并且不把金币和宝藏算进物资。这个排除很关键：如果存钱也会提高难度，搜刮地图就成了惩罚。现在只有弹药和草药明显过剩时，压力才会上升。',
        ja: 'RE:4は評価方法も見直した。戦闘の評価（Action Score）と所持品の評価（Item Score）を分け、お金と財宝は所持品に含めない。この除外は重要だ。お金を貯めるだけで難しくなるなら、探索が罰になってしまう。弾薬と回復が明らかに余ったときだけ、圧力が上がる。',
        en: 'RE4R also refined the scoring. It separates combat performance (Action Score) from supplies (Item Score) and leaves money and treasure out of the latter. That exclusion matters: if saving money raised the difficulty, exploring would be punished. Pressure only rises when ammo and healing items clearly pile up.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第二个变化是调整的对象。RE4R 里浮动最大的参数是敌人的受击硬直（Wince），R1 为 2.0x，R11 为 0.5x，相差四倍；破防和击退倍率也会一起变化。低 Rank 时手枪更容易打出硬直，接上体术就能清开一群人；高 Rank 时村民会顶着子弹往前冲，玩家得换霰弹枪截停、扔闪光弹，或者用小刀弹反。伤害倍率的变化让人觉得“枪变弱了”，硬直的变化则让人觉得“敌人更凶了”。后者更像战斗本身的一部分，也会促使玩家换打法。专业难度把区间收窄到 R10 至 R11，保留了速通需要的稳定性。',
        ja: 'もう一つの変化は、調整する対象だ。RE:4で最も大きく変動するのは敵の怯みやすさ（Wince）で、R1の2.0倍からR11の0.5倍まで4倍の差がある。ブレイクやノックバックの倍率も同時に変わる。Rankが低ければハンドガンで怯ませやすく、体術で集団を崩せる。高いと村人は撃たれても前に出てくるので、ショットガンで止める、閃光手榴弾を投げる、ナイフでパリィするといった対応が要る。ダメージ倍率の変化は「銃が弱くなった」と感じさせるが、怯みの変化は「敵が激しくなった」と感じさせる。後者のほうが戦闘に馴染み、戦い方を変えるきっかけにもなる。プロフェッショナルは範囲をR10〜11に絞り、RTAに必要な安定性も残した。',
        en: 'The other change is what gets adjusted. The widest dial in RE4R is enemy stagger (Wince), from 2.0x at R1 to 0.5x at R11, a fourfold spread, with break and stopping rates moving alongside it. At low Rank, a pistol staggers enemies easily and a follow-up kick clears a crowd. At high Rank, villagers push through gunfire, so you switch to a shotgun, throw a flashbang or parry with the knife. Changing damage makes the gun feel weaker; changing stagger makes the enemy feel fiercer. The second reads as part of the fight and gives players a reason to change tactics. Professional narrows the range to R10–11, which keeps it stable enough for speedruns.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '《安魂曲》：把两种需求做成选项',
        ja: '『レクイエム』：二つの要望を選択肢にする',
        en: 'Requiem: Turning Two Needs into Options',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '《安魂曲》有两位风格不同的主角：Grace 的部分资源紧张，用色带存档，更接近早期的生存恐怖；Leon 的部分延续 RE4R 的快节奏动作。玩家的期待差得更远，单一的标准难度很难兼顾。它保留 Rank 0 到 9 的底层，以 R4 为 1.0x 基准，把标准难度分成 Modern（R3 到 R7）和 Classic（R4 到 R8），再加上固定在 R9 的 Insanity。',
        ja: '『レクイエム』の主人公は二人で、作風も違う。グレース編は物資が厳しく、インクリボンでセーブする初期のサバイバルホラーに近い形。レオン編はRE:4の速いアクションを引き継ぐ。プレイヤーの期待は大きく分かれ、一つのスタンダードでは応えにくい。そこでRank 0〜9の土台とR4＝1.0倍の基準を残したまま、スタンダードをModern（R3〜7）とClassic（R4〜8）に分け、R9固定のInsanityを加えた。',
        en: 'Requiem has two leads with different styles. Grace’s sections have tight supplies and ink-ribbon saves, closer to early survival horror, while Leon’s continue RE4R’s fast action. Expectations split further, and a single Standard could hardly serve both. Requiem keeps Ranks 0–9 with R4 as the 1.0x baseline, splits Standard into Modern (R3–7) and Classic (R4–8), and adds Insanity, locked at R9.',
      },
    },
    {
      type: 'image',
      src: 'analysis/re9-grace.webp',
      game: REQUIEM,
      caption: {
        zh: '《安魂曲》的 Grace 线。选 Classic 时，存档需要消耗色带。',
        ja: '『レクイエム』のグレース編。Classicではセーブにインクリボンを使う。',
        en: 'Grace’s campaign in Requiem. On Classic, saving uses ink ribbons.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '两条标准线只差一级，体验却明显不同。Modern 可以降到基准以下，卡关时系统会帮一把；Classic 最低就是 1.0x，不会变得比基准更容易，再加上色带存档，每次失误的代价都更高。Insanity 则完全不浮动，留给想背熟流程的玩家。',
        ja: '二つの差は1段階だけだが、手触りははっきり違う。Modernは基準を下回れるので、詰まったときに助けが入る。Classicは1.0倍が下限で、基準より易しくはならず、インクリボンもあるため、一つひとつのミスが重い。Insanityは一切変動せず、手順を覚えて挑む人に向いている。',
        en: 'The two Standard tracks differ by a single step, yet they play differently. Modern can drop below the baseline and helps when you are stuck. Classic never goes under 1.0x, and with ink ribbons on top, each mistake costs more. Insanity does not move at all and suits players who want to memorize the game.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '回头看，卡普空这些年主要改进了三件事：评分时排除不该惩罚的行为，把调整从伤害转到更自然的硬直，再给需要固定规则的玩家单独的难度。动态难度最难的地方，是既要起作用，又不能让玩家觉得胜负是系统安排的。RE4R 之所以更成熟，就在于调整的结果会体现为敌人的行为，玩家要用自己的操作去应对，最后剩两发子弹活下来，仍然觉得是自己打赢的。',
        ja: '振り返ると、カプコンが改良してきたのは主に三点だ。評価から罰すべきでない行動を外したこと、調整をダメージからより自然な怯みへ移したこと、固定ルールを求める人に専用の難易度を用意したこと。動的難易度の難しさは、効果を出しながら「勝敗を操作されている」と思わせない点にある。RE:4の完成度が高いのは、調整が敵の振る舞いとして現れ、プレイヤーが自分の操作で応じるからだ。だから残り2発で生き延びても、自分の力で勝ったと感じられる。',
        en: 'Looking back, Capcom improved three things: it stopped scoring behavior that should not be punished, moved the adjustment from damage to the more natural stagger, and gave players who want fixed rules their own difficulty. The hard part of adaptive difficulty is having an effect without making players feel the outcome was arranged. RE4R handles it best because the adjustment shows up as enemy behavior that you answer with your own play. When you survive on two bullets, it still feels like your win.',
      },
    },
  ],
};
