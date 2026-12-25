import type { GameAnalysis } from './types';

export const ONIMUSHA_COMBAT: GameAnalysis = {
  id: 'onimusha-combat',
  title: {
    zh: '光会弹反，打不过源义经',
    ja: '弾くだけでは、源義経に勝てない',
    en: 'You Can’t Beat Yoshitsune by Deflecting Alone',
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
  focus: '70%',
  credit: '© CAPCOM',
  summary: {
    zh: '化劲控制位置，弹开削架势，看破对付抓取，三种防守的用途互不重叠。最终 Boss 源义经每个阶段换一条规则，正好把学过的东西挨个考一遍。',
    ja: '受け流しは相手の位置を動かし、弾きは体勢を崩し、見切りはつかみ技に使う。用途が重ならないから、選ぶ意味がある。最後の源義経は、形態ごとにルールを変えてそれを試してくる。',
    en: 'Parrying moves the enemy, deflecting breaks posture, and dodge-counters answer grabs. None of them overlap, so the choice matters. Yoshitsune, the final boss, then changes the rules in each phase and tests them all.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '《鬼武者：剑之道》鼓励正面交锋。总想着拉开距离，反而很难找到进攻机会；站住脚步、看清对方的刀再应对，战斗才会顺畅。近年不少近战动作游戏的防守集中在一种操作上，要么翻滚，要么弹反。这部作品把防守拆成了几种，每次被攻击都要选择用哪一种。',
        ja: '『鬼武者 Way of the Sword』は、正面からの斬り合いを促すゲームだ。距離を取ってばかりでは攻める機会がつかめず、足を止めて相手の刀を見極めたほうが戦いやすい。近年の近接アクションは、守りが回避かパリィのどちらか一つに偏ることも多い。本作は守りをいくつかに分け、攻撃されるたびにどれを使うか選ばせる。',
        en: 'Onimusha: Way of the Sword encourages you to fight head-on. Keep backing away and openings are hard to find; stand your ground, read the blade, and combat flows. Many recent melee games concentrate defense in a single action, either a roll or a parry. This one splits it into several, so every attack asks which you want to use.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '防守方式不同，收益也不同',
        ja: '守り方が違えば、得られるものも違う',
        en: 'Different Defenses, Different Payoffs',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '进攻分成快速的单手斩，和前摇较长、用来破防的双手斩。防守的分工更细。化劲在攻击命中前卸掉力道，让敌人失去平衡，还能控制方向，把对方推到墙上、火盆里或同伴身上，连续成功会进入气焰状态，提高伤害并获得蓝魂。弹开主要削减敌人的力动值，也能把箭和远程攻击打回去。手部泛蓝光的抓取无法防御，只能侧闪看破再反击。化劲用来控制位置，弹开用来削架势，看破用来应对抓取。用途不重叠，选择才有意义。',
        ja: '攻撃は、速い片手斬りと、予備動作が長くガードを崩す両手斬りに分かれる。守りの分担はさらに細かい。受け流しは攻撃が当たる直前に力を逸らし、敵の体勢を崩す。方向も操作でき、壁や火鉢、別の敵にぶつけられる。連続で成功すると気焔状態になり、与えるダメージが上がって蒼魂も得られる。弾きは主に敵の力動値を削り、矢や飛び道具を撃ち返せる。手が青く光る掴みは防御できず、見切り回避から反撃するしかない。位置を操る受け流し、体勢を削る弾き、掴みに対処する見切り。用途が重ならないから、選ぶことに意味がある。',
        en: 'Offense divides into quick one-handed cuts and slower two-handed blows that break guards. Defense is divided more finely. Parrying redirects an attack just before it lands and puts the enemy off balance. You can steer it, sending them into a wall, a brazier or another enemy, and repeated success triggers the Blazing State, which raises damage and yields blue souls. Deflecting mainly wears down enemy stamina and sends arrows and projectiles back. Grabs, marked by a blue glow on the hand, cannot be guarded and call for a dodge-counter. One controls position, one drains stamina, one answers grabs. Their uses do not overlap, so the choice means something.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-deflect.webp',
      caption: {
        zh: '弹开敌人的攻击。留在原地应对，比退开的收益更高。',
        ja: '敵の攻撃を弾く。下がるより、その場で応じるほうが得られるものは多い。',
        en: 'Deflecting an attack. Holding your position pays more than backing off.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '给普通玩家的一闪',
        ja: '誰にでも狙える、もう一つの一閃',
        en: 'An Issen for Everyone',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '一闪是系列的招牌，但判定时间很短，很多新人到通关也没用出几次。这一作保留了传统的一闪作为高难度技巧，另外加入崩之一闪：用化劲、弹开和双手斩耗尽敌人的力动值，就能触发处决，还可以选择优先获得气焰或紫魂。前者考验反应，后者考验稳定的攻防。由魂驱动的鬼之武具则负责应对特定局面，比如用大锤破坏架势和厚甲，出招时还有无敌时间。',
        ja: '一閃はシリーズの象徴だが、受付時間が短く、クリアまでほとんど出せない新規プレイヤーも多い。本作は従来の一閃を高難度の技として残し、新たに崩し一閃を加えた。受け流し、弾き、両手斬りで力動値を削り切れば発動でき、気焔と紫魂のどちらを優先して得るかも選べる。前者は反応、後者は安定した攻防を試す。魂で使う鬼ノ武具は特定の状況に対応する手段で、大槌なら体勢や厚い鎧を崩せるうえ、技の最中は無敵になる。',
        en: 'Issen is the series’ signature, but its window is so short that many newcomers finish the game having landed only a few. This entry keeps the traditional Issen as a high-skill technique and adds Break Issen: empty the enemy’s stamina with parries, deflects and heavy blows, then trigger a finisher, choosing whether to favor Blaze or purple souls. One tests reactions, the other steady play. Oni weapons, powered by souls, answer specific situations. The hammer, for instance, breaks stances and heavy armor, with invulnerability during the move.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-issen.webp',
      caption: {
        zh: '传统一闪看时机，崩之一闪看之前的积累。',
        ja: '従来の一閃は瞬間の見極め、崩し一閃はそれまでの積み重ねで決まる。',
        en: 'Traditional Issen depends on the moment; Break Issen depends on what you built up before it.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '源义经：三个阶段，三道不同的题',
        ja: '源義経：三つの形態、三つの課題',
        en: 'Yoshitsune: Three Phases, Three Different Problems',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '最终 Boss 源义经在遮那王城的天守登场。常见的终盘 Boss 会在后续阶段加快速度、增加特效，源义经的每个阶段则换一条规则，而且上一阶段积累的资源会影响下一阶段。',
        ja: 'ラスボスの源義経とは、遮那王城の天守で戦う。終盤のボスは形態が進むと速くなり、エフェクトが増えるだけのことも多い。義経は形態ごとにルールそのものが変わり、前の形態で得た資源が次に響く。',
        en: 'The final boss, Yoshitsune, waits at the top of Shanaoh Castle. Late-game bosses often just get faster and flashier in later phases. Yoshitsune changes a rule each time, and what you saved in one phase affects the next.',
      },
    },
    {
      type: 'image',
      src: 'analysis/oni-soul.webp',
      caption: {
        zh: '用鬼之笼手吸收魂。攒下的资源会在后面的阶段用到。',
        ja: '鬼の篭手で魂を吸収する。ためた資源は後の形態で使う。',
        en: 'Absorbing souls with the Oni Gauntlet. What you store is used in later phases.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第一阶段是普通的剑士对决，考的是看招。刀尖搭肩之后的突刺最适合化劲；三连拔刀斩防住前两刀，第三刀用一闪；飞踢可以看破，也可以用一闪击落；蓝光抓取必须躲开，被抓到不仅掉大量体力，还会被吸走魂来强化他的武器。这一阶段适合稳扎稳打，处决时积累气焰和鬼力，把恢复道具留到后面。',
        ja: '第一形態は剣士同士の一騎打ちで、技の見極めが問われる。刀を肩に当ててからの突進は受け流しの好機。三連の抜刀は二つ目までを防ぎ、三つ目に一閃を合わせる。飛び蹴りは見切っても、一閃で落としてもいい。青く光る掴みは必ず避ける。捕まると体力を大きく失い、奪われた魂で武器まで強化される。ここは堅実に進め、処刑で気焔と鬼力をため、回復は後に残したい。',
        en: 'Phase one is a straightforward sword duel about reading moves. The lunge after he rests the blade on his shoulder is ideal for a parry. Block the first two of his three quick draws and answer the third with Issen. The flying kick can be dodged or met with Issen. The blue-glowing grab has to be avoided: getting caught costs a lot of health and lets him take your souls to strengthen his weapon. Play steadily, build Blaze and Oni power from finishers, and save your healing.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第二阶段他穿上重铠，普通攻击伤害大减，力动值也很难削，重点变成破甲。开场侧向冲刺躲开高空下砸，把空中射来的箭弹回去，抓住落地后的硬直，用大锤或破甲技攻击。破坏护甲、打断头盔上的角之后，局面才会打开。快结束时，处决优先吸收紫魂，把鬼武者觉醒槽带进下一阶段。',
        ja: '第二形態では重い鎧をまとい、通常攻撃のダメージが大きく減って力動値も削りにくい。課題は鎧を壊すことに変わる。最初の落下攻撃は横へのダッシュで避け、空中からの矢は弾き返し、着地の隙に大槌や鎧を砕く技を当てる。鎧を壊し、兜の角を折って、ようやく戦況が開ける。終盤の処刑では紫魂を優先し、鬼武者覚醒のゲージを次へ持ち越したい。',
        en: 'In phase two he puts on heavy armor. Normal attacks do much less and his stamina is hard to drain, so the problem becomes breaking the armor. Dash sideways from the opening slam, deflect the arrows he fires from the air, and hit the landing recovery with the hammer or an armor-breaking skill. The fight opens up once the armor breaks and the horns on his helmet snap. Near the end, favor purple souls on finishers and carry the Oni Awakening gauge into the next phase.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第三阶段他鬼化，平时的攻击几乎打不掉血，只能削架势，鬼武者觉醒期间才能造成有效伤害。第一次打时，如果没看懂这条规则，会以为自己伤害不够。弄清楚之后，战斗分成两个节拍：平时正面应对他的连段，用化劲、弹开和一闪积累觉醒槽，看到他原地吸魂就上前用重击打断；槽满后变身，用崩之一闪和奥义集中输出，来回两三轮就能结束。剑术、破甲、蓄势爆发，三个阶段分别考了系统的一个侧面，难度来自规则的变化，不靠单纯加快速度。',
        ja: '第三形態で鬼と化すと、普段の攻撃では体力がほとんど減らず、削れるのは体勢だけになる。まともにダメージが通るのは鬼武者覚醒の間だけだ。初見でこのルールに気づかないと、火力不足だと思ってしまう。仕組みがわかれば、戦いは二拍子になる。普段は正面から連撃に応じ、受け流し、弾き、一閃で覚醒のゲージをためる。その場で魂を吸い始めたら、踏み込んで重い一撃で止める。たまったら覚醒し、崩し一閃と奥義で一気に攻める。二、三度繰り返せば決着がつく。剣術、鎧の破壊、ためてからの反撃。三つの形態がそれぞれシステムの一面を試し、速さではなくルールの変化で難しさを作っている。',
        en: 'In phase three he turns into an Oni. Normally your attacks barely touch his health and only wear down his stance; real damage comes during Oni Awakening. Miss that rule on your first try and you will think you are simply too weak. Once you see it, the fight settles into two beats. Normally you meet his combos head-on, fill the gauge with parries, deflects and Issen, and step in with a heavy hit when he stops to absorb souls. When the gauge is full, you awaken and pour on Break Issen and secret arts. Two or three rounds finish it. Swordplay, armor-breaking, then saving up for a burst: each phase tests one side of the system, and the difficulty comes from changing rules, not just more speed.',
      },
    },
  ],
};
