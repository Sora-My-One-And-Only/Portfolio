import type { GameAnalysis } from './types';

export const FF16_REVIEW: GameAnalysis = {
  id: 'ff16-review',
  title: {
    zh: '又要上太空打巴哈姆特，又要回基地给人端汤',
    ja: '宇宙でバハムートと戦い、拠点ではスープを運ぶ',
    en: 'Fighting Bahamut in Space, Serving Soup Back at Base',
  },
  game: {
    zh: '最终幻想 16',
    ja: 'FINAL FANTASY XVI',
    en: 'Final Fantasy XVI',
  },
  category: {
    zh: '动作与整体评测',
    ja: 'アクション・総合レビュー',
    en: 'Action & Full Review',
  },
  cover: 'analysis/hero-ff16.webp',
  focus: '88%',
  credit: '© SQUARE ENIX',
  summary: {
    zh: '白金、二周目、DLC，加起来一百七十多个小时。召唤兽战里，演出、操作和音乐配合得严丝合缝。两场大战之间的跑腿和探索，就差了一大截。',
    ja: 'プラチナ、二周目、DLCまで170時間以上。召喚獣戦では、演出と操作と音楽がぴたりとかみ合う。けれど、大きな戦いのあいだのおつかいと探索は、そこまで届いていない。',
    en: 'Platinum, a second run and the DLC: over 170 hours. In the Eikon battles, spectacle, controls and music lock together perfectly. The errands and exploration between those fights fall well short of that.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '《最终幻想 16》很难用一个分数概括。拿到白金、打完最终幻想模式和 DLC 之后，我的评价仍然分成两半。召唤兽战进行的时候，会觉得预算都花在了该花的地方；战斗结束回到藏身处，又要听站着不动的 NPC 说话，替米德去找零件。优点和缺点都很突出，而且常常只隔二十分钟。',
        ja: '『ファイナルファンタジーXVI』は、一つの点数ではまとめにくい。プラチナを取り、ファイナルファンタジーモードとDLCまで終えても、評価は二つに割れたままだ。召喚獣戦の最中は、予算が使うべきところに使われていると感じる。ところが戦いが終わって隠れ家に戻ると、立ったまま話すNPCの相手をし、ミドのために部品を探しに行く。長所も短所もはっきりしていて、その間が20分しかないことも多い。',
        en: 'Final Fantasy XVI is hard to sum up in one score. After the Platinum, Final Fantasy Mode and the DLC, my view is still split. During an Eikon battle, the budget seems to have gone exactly where it should. Then the fight ends, and you are back at the Hideaway listening to NPCs who barely move and looking for parts for Mid. Strengths and weaknesses are both obvious, often twenty minutes apart.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '召唤兽战：操作、演出和音乐合在一起',
        ja: '召喚獣戦：操作と演出と音楽が一つになる',
        en: 'Eikon Battles: Control, Staging and Music Together',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '系列的召唤兽以前大多是一段技能动画，这一作让玩家直接操作它们战斗。从伊弗利特对迦楼罗，到打穿山体的泰坦，再到太空中的巴哈姆特，规模一场比一场大。效果好的原因有两个：过场和操作衔接得很自然，几乎感觉不到切换；祖坚正庆的音乐跟着战斗阶段推进，《Find the Flame》响起的时机，往往正好是局势反转的时候。演出中的按键判定很宽，更像是让玩家跟着节奏参与进来。另外值得一提的是“动态时间知识库”：看剧情时随时暂停，就能查到当前相关的人物、地点和势力。对设定复杂的长篇 RPG，这是非常实用的设计。',
        ja: 'これまでの召喚獣は技の演出であることが多かったが、本作ではプレイヤーが直接操作して戦う。イフリート対ガルーダ、山を砕くタイタン、宇宙でのバハムートと、戦いのたびに規模が大きくなる。うまくいった理由は二つある。ムービーと操作のつなぎが自然で、切り替わりをほとんど意識しないこと。そして祖堅正慶の音楽が戦いの段階に合わせて進むこと。『Find the Flame』が流れ出すのは、たいてい流れが変わる場面だ。演出中のボタン入力は判定が緩く、リズムに乗って参加させるための仕掛けに近い。もう一つ挙げたいのがアクティブタイムロアだ。場面の途中でもいつでも止めて、関係する人物、場所、勢力を確認できる。設定の複雑な長編RPGにとって、とても実用的な機能だと思う。',
        en: 'Summons in the series used to be mostly attack animations. Here you control them in battle. From Ifrit against Garuda, to Titan tearing through a mountain, to Bahamut in space, each fight is larger than the last. Two things make them work. Cutscenes and control join so naturally that you hardly notice the switch, and Masayoshi Soken’s music moves with the phases of the fight, so Find the Flame tends to start just as the tide turns. The button prompts during cinematics are lenient; they are there to let you join in on the beat. Active Time Lore also deserves a mention. You can pause any scene and look up the people, places and factions involved, which is very practical in a long RPG with complicated lore.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff16-eikon.webp',
      caption: {
        zh: '伊弗利特对迦楼罗。镜头、火焰和音乐都在强调双方的体量。',
        ja: 'イフリート対ガルーダ。カメラ、炎、音楽のすべてが、両者の大きさを際立たせる。',
        en: 'Ifrit against Garuda. Camera, fire and music all stress how large they are.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '手感很好，打法容易固定',
        ja: '手触りはいいが、戦い方は固定されやすい',
        en: 'Great Feel, but Combat Settles into a Pattern',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '战斗由铃木良太负责，基础手感很扎实。平砍之间可以接魔法爆发，精准闪避后能立刻反击，三套召唤兽能力之间切换也很快。迦楼罗能把半倒地的敌人拉倒，泰坦能精准格挡，希瓦能冻住周围的敌人，用途区分得清楚。不擅长动作游戏的玩家还可以装备辅助戒指，入门门槛很低。',
        ja: '戦闘を手がけたのは鈴木良太で、基本の手触りはしっかりしている。通常攻撃の合間にマジックバーストを挟み、プレシジョンドッジからすぐ反撃でき、三つの召喚獣の切り替えも速い。ガルーダは体勢の崩れた敵を引き倒し、タイタンは直前ガード、シヴァは周囲の敵を凍らせる。役割がはっきり分かれている。アクションが苦手でも補助用のアクセサリを使えるので、始めやすい。',
        en: 'Ryota Suzuki led the combat, and the basics feel solid. You can weave Magic Bursts between sword swings, counter straight out of a precision dodge, and switch quickly among three Eikon loadouts. Garuda pulls half-staggered enemies down, Titan blocks with precise timing, Shiva freezes everything nearby, and each has a clear role. Timely Accessories help players who are not used to action games, so it is easy to start.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff16-combat.webp',
      caption: {
        zh: '奥丁的斩铁剑需要先积累等级，适合放在敌人倒地时使用。',
        ja: 'オーディンの斬鉄剣はレベルをためて使う技で、敵が倒れている間に向いている。',
        en: 'Odin’s Zantetsuken has to be charged in levels and works best while an enemy is staggered.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '打到中后期，问题就出来了。这一作没有属性克制和异常状态，用火攻击火系敌人也是正常伤害，装备基本只增加数值，所以很少有理由改变配置。一周目的敌人又不够积极，玩家不需要认真研究防守。多数 Boss 战最后都会变成同一个流程：削掉毅力槽让对方倒地，趁伤害倍率升到 1.5 倍放出所有大招，再等冷却。更难的模式和 DLC 的凯洛斯之门证明这套系统有深度，可惜多数人只玩一遍，不会走到那里。',
        ja: '中盤以降になると問題が見えてくる。本作には属性の相性も状態異常もなく、炎の敵に火を当てても普通にダメージが通る。装備も基本的に数値が上がるだけなので、構成を変える理由があまりない。しかも一周目の敵は積極的でなく、守りを研究する必要も少ない。多くのボス戦は同じ流れに落ち着く。ウィルゲージを削って倒し、倍率が1.5倍に上がっている間に大技をすべて出し、クールタイムを待つ。高難度モードやDLCのカイロスゲートを遊べば、システムに深さがあることはわかる。ただ、一周で終える大半の人はそこまでたどり着かない。',
        en: 'The problems appear in the middle and later stages. There are no elemental weaknesses or status effects, so fire does normal damage to a fire enemy, and gear mostly adds numbers, which gives you little reason to change a build. First-run enemies are not aggressive enough to make you think about defense. Most boss fights end up the same way: drain the Will gauge, stagger the boss, use every big ability while the multiplier climbs to 1.5x, wait for cooldowns. The harder modes and the DLC’s Kairos Gate prove the system has depth, but most people play once and never get there.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '战斗之外，节奏突然断掉',
        ja: '戦闘の外で、テンポが途切れる',
        en: 'Outside Battle, the Pacing Breaks',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '最大的问题是节奏。每次母水晶战结束，剧情正在高点，主线却常常安排一段基地跑腿：找零件、送信、端汤。角色站着对话，画面黑屏切换，和刚才的演出落差很大。这种做法很像网游任务，但在网游里，日常任务有长期养成作支撑，放进单机主线就只剩下等待。探索也有同样的问题。瓦利斯泽亚的远景很漂亮，绕进角落捡到的却常常是两个基尔，或者早就用不完的素材。试过几次之后，玩家就不会再离开主路了。',
        ja: '最大の問題はテンポだ。マザークリスタルの戦いが終わり、物語が最も盛り上がったところで、メインクエストは拠点のお使いを挟む。部品を探し、手紙を届け、スープを運ぶ。人物は立ったまま話し、画面は暗転でつながれる。直前の演出との落差が大きい。作りはオンラインゲームのクエストに近いが、あちらの日課は長期的な育成に支えられている。一人用のメインに入れると、残るのは待ち時間だけだ。探索も同じ問題を抱えている。ヴァリスゼアの遠景は美しいのに、脇道で拾えるのは2ギルか、余り切った素材であることが多い。何度か試せば、もう道を外れなくなる。',
        en: 'Pacing is the biggest problem. After each Mothercrystal battle, just as the story peaks, the main quest often sends you on errands around the base: find parts, deliver a letter, carry soup. Characters stand and talk, scenes cut to black, and the contrast with what came before is stark. It resembles an MMO quest, but there, daily tasks feed into long-term progression. In a single-player main story, only the waiting is left. Exploration has the same issue. Valisthea looks beautiful from afar, yet a detour usually yields 2 gil or materials you already have too many of. After a few tries, you stop leaving the road.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff16-world.webp',
      caption: {
        zh: '达尔梅奇亚的荒漠。远处很壮观，近处可做的事不多。',
        ja: 'ダルメキアの砂漠。遠景は壮大だが、近くでできることは多くない。',
        en: 'The Dhalmekian desert. Impressive at a distance, with little to do up close.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '故事从政治转向弑神',
        ja: '物語は政治から神殺しへ',
        en: 'From Politics to Killing a God',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '故事也是前半更好。开头十几个小时，各国争夺逐渐枯竭的母水晶，禀赋者被当作工具用到石化，显化者被当作武器送上战场，冲突来自具体的利益和制度。到了最后三分之一，阿尔蒂玛成为主要敌人，话题转向自由意志，主角团靠羁绊对抗神明，前面建立的政治矛盾没有得到充分的收尾，几位有意思的人类对手也退场得很快。后期有些支线写得很动人，但补不上主线留下的空缺。',
        ja: '物語も前半のほうが優れている。最初の十数時間では、国々が枯れていくマザークリスタルを奪い合い、ベアラーは石化するまで道具として使われ、ドミナントは兵器として戦場に送られる。対立の根には具体的な利害と制度がある。だが終盤の三分の一でアルテマが主な敵になると、話題は自由意志に移り、主人公たちは絆の力で神に立ち向かう。積み上げてきた政治の対立は十分に決着せず、魅力的な人間の敵役も早々に退場する。終盤のサブクエストには心に残るものもあるが、本筋の空白までは埋められない。',
        en: 'The story is also stronger in its first half. In the opening dozen hours, nations fight over dying Mothercrystals, Bearers are used as tools until they turn to stone, and Dominants are sent to war as weapons. The conflict comes from concrete interests and institutions. In the last third, Ultima becomes the main enemy, the subject shifts to free will, and the heroes face a god with the strength of their bonds. The political conflicts never get a proper resolution, and several interesting human opponents leave too quickly. Some late side quests are moving, but they cannot fill the gap in the main story.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '总的来说，《最终幻想 16》把单场战斗的感染力做到了很高的水平，却没有为四五十小时的流程准备足够的支撑：探索缺少奖励，养成缺少选择，主线缺少稳定的节奏。我不后悔花掉的一百七十多个小时，每次听到《Find the Flame》还是会想起那几场战斗。如果下一作能保留这种演出，再让玩家在两场大战之间有值得做的事，会是一部更完整的作品。',
        ja: 'まとめると、『ファイナルファンタジーXVI』は一つひとつの戦いの迫力を非常に高い水準まで引き上げた一方で、40〜50時間の旅を支える準備が足りなかった。探索には報酬が、育成には選択が、メインには安定したテンポが欠けている。それでも、170時間以上遊んだことに後悔はない。『Find the Flame』を聴けば、今でもあの戦いを思い出す。次の作品がこの演出を保ったまま、大きな戦いと戦いの間にもやりがいを用意できれば、もっと完成された一本になるはずだ。',
        en: 'Overall, Final Fantasy XVI brings individual battles to a very high level but does not prepare enough to support forty or fifty hours. Exploration lacks rewards, progression lacks choices, and the main story lacks a steady pace. I do not regret the 170-plus hours, and Find the Flame still brings those fights back. If the next game keeps this staging and also gives players something worth doing between the big battles, it will be a more complete work.',
      },
    },
  ],
};
