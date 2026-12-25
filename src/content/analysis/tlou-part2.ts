import type { GameAnalysis } from './types';

export const TLOU_PART2: GameAnalysis = {
  id: 'tlou-part2',
  title: {
    zh: '关卡好得没话说，剧情吵到现在',
    ja: 'レベルは文句なし、物語はいまも賛否が割れる',
    en: 'Superb Levels, and a Story People Still Argue About',
  },
  game: {
    zh: '最后生还者 第二部',
    ja: 'The Last of Us Part II',
    en: 'The Last of Us Part II',
  },
  category: {
    zh: '叙事争议与关卡设计',
    ja: '物語構造・レベル設計',
    en: 'Narrative Critique & Level Design',
  },
  cover: 'analysis/hero-tlou2.webp',
  focus: '52%',
  credit: '© Sony Interactive Entertainment LLC. Created and developed by Naughty Dog LLC.',
  summary: {
    zh: '两个版本都拿了白金，我还是觉得故事的顺序没排好。如果能先认识艾比，感受会很不一样。潜行就没什么可挑的，被发现以后反而更好玩。',
    ja: '二つの版でプラチナを取っても、話の順番には納得していない。アビーを先に知っていれば、受け止め方は違ったはずだ。一方ステルスは、見つかってからのほうが面白い。',
    en: 'I earned the Platinum on both versions and still think the story is told in the wrong order. Meeting Abby first would have changed a lot. The stealth is another matter: it gets better once you have been spotted.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '关于这部作品的讨论往往走向两端，要么说它毁了前作，要么说它是不被理解的杰作。玩完两个版本之后，我觉得有必要把故事和关卡分开评价。前者的编排顺序和玩家的情绪发生了冲突，后者在线性潜行动作游戏里很难找到对手。',
        ja: 'この作品の議論は両極端になりがちだ。前作を台無しにしたと言う人もいれば、理解されない傑作だと言う人もいる。二つの版を遊び終えて、物語とレベルは分けて評価すべきだと感じた。前者は語る順番がプレイヤーの感情とぶつかり、後者はリニアなステルスアクションの中で並ぶものが少ない。',
        en: 'Discussion of this game tends toward extremes: it ruined the original, or it is a misunderstood masterpiece. After finishing both versions, I think the story and the levels need separate verdicts. The first is told in an order that clashes with how players feel. The second has few rivals among linear stealth-action games.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '争议的核心是叙事顺序',
        ja: '論争の核心は、語る順番にある',
        en: 'The Core of the Dispute Is Narrative Order',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '不少人把争议归结为“玩家接受不了乔尔的死”。但乔尔在前作的医院里做了那样的选择，后来为此付出代价，逻辑上说得通。更大的问题是顺序。开场不到两小时，乔尔就在艾莉面前被艾比杀死，愤怒立刻到了最高点。接下来的十二个小时，玩家操作艾莉在西雅图追查凶手，情绪一直往上走，直到第三天的剧院，艾比举枪出现。这时画面黑掉，时间倒回三天前，玩家开始操作艾比，再经历大约十小时的西雅图。故事需要玩家在最恨她的时候重新认识她，却没有提前给出任何愿意这样做的理由。',
        ja: '論争を「ジョエルの死を受け入れられないだけ」と片づける人は多い。だが前作の病院で彼があの選択をした以上、後に代償を払う展開は筋が通っている。より大きな問題は順番だ。開始から2時間もしないうちに、ジョエルはエリーの目の前でアビーに殺され、怒りはいきなり頂点に達する。その後の12時間、プレイヤーはエリーとしてシアトルで犯人を追い、感情は高まり続ける。そして3日目の劇場で、アビーが銃を構えて現れる。そこで画面は暗転し、時間は3日前に戻り、今度はアビーを操作して約10時間のシアトルを過ごす。最も憎んでいるときに彼女を知り直すよう求めながら、そうしたいと思える理由を事前に用意していない。',
        en: 'Many reduce the dispute to players being unable to accept Joel’s death. But after his choice in the hospital, paying for it later makes sense. The bigger problem is order. Within two hours, Abby kills Joel in front of Ellie, and anger is immediately at its peak. For the next twelve hours you hunt the killers through Seattle as Ellie, and the feeling keeps building until the theater on Day 3, where Abby appears with a gun. Then the screen goes black, time rewinds three days, and you play as Abby through roughly ten more hours of Seattle. The story needs you to get to know her at the moment you hate her most, and has given you no reason beforehand to want to.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-theater.webp',
      caption: {
        zh: '第三天的剧院。故事在这里中断，回到三天前。',
        ja: '3日目の劇場。物語はここで中断し、3日前に戻る。',
        en: 'The theater on Day 3. The story breaks off here and goes back three days.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '双线对照也做得太明显。艾莉线里，玩家不得不杀死警犬爱丽丝，还杀了怀孕的梅尔；换到艾比线，游戏马上安排你陪同一条狗玩球，又把高空天桥、救助雅拉和列夫、逃出燃烧的岛屿、对抗鼠王这些最精彩的段落都放在她这边。玩家能感觉到作者在引导自己站队，反而会抗拒。结尾也有类似的矛盾。艾莉离开农场去圣巴巴拉，一路杀了几十个响尾蛇帮成员，最后却在淹死艾比之前想起乔尔，松开了手。放下仇恨的主题成立，只是和一路杀过来的玩法对不上。',
        ja: '二つの視点の対比も、意図が見えすぎる。エリー編では軍用犬のアリスを殺さざるを得ず、妊娠中のメルも殺してしまう。アビー編に移ると、すぐ同じ犬とボールで遊ぶ場面があり、高所の橋、ヤーラとレブの救出、燃える島からの脱出、ラットキングとの戦いといった見せ場も彼女の側に集められている。どちらに肩入れさせたいかが伝わると、プレイヤーはかえって抵抗する。結末にも似た矛盾がある。エリーは農場を離れてサンタバーバラへ向かい、ラトラーズを何十人も殺した末に、アビーを沈める寸前でジョエルを思い出して手を離す。憎しみを手放すという主題はわかる。ただ、直前まで続いた殺し合いとかみ合わない。',
        en: 'The contrast between the two sides is also too visible. As Ellie, you have to kill Alice the dog, and you kill Mel, who is pregnant. Switch to Abby, and the game soon has you playing fetch with the same dog, and gives her the best sequences: the sky bridge, rescuing Yara and Lev, escaping the burning island, fighting the Rat King. Players can sense which way they are being steered, and resist. The ending has a similar conflict. Ellie leaves the farm for Santa Barbara, kills dozens of Rattlers, then remembers Joel just before drowning Abby and lets go. Letting go of hatred is a valid theme, but it does not match the killing that leads up to it.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '如果调整结构',
        ja: '構成を変えるなら',
        en: 'If the Structure Changed',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '博物馆的回忆段落证明，顽皮狗很会写人物之间的感情，所以我更关心结构能怎么改。第一，把艾比的部分提前。让玩家先认识她的父亲、朋友和执念，但不说明她在找谁，等到杰克逊才揭晓目标是乔尔。这样玩家会同时站在两边，看着事情无法挽回。第二，把西雅图的三天交错讲述，艾莉的第一天接艾比的第一天，一边听到的枪声，在另一边得到解释，紧张感就能一直延续到剧院。第三，缩短圣巴巴拉，去掉大规模的清剿，让艾莉停手的决定紧跟在她对乔尔的回忆之后，不必和几十具尸体放在一起。这三处都不需要改变主题，改的是玩家得知信息的先后。',
        ja: '博物館の回想を見れば、ノーティドッグが人の感情を描くのに長けていることはわかる。だから気になるのは、構成をどう変えられるかだ。第一に、アビーの話を前に置く。父親や友人、彼女の執念を先に見せ、誰を探しているかは伏せておく。ジャクソンで初めて、相手がジョエルだとわかる。そうすればプレイヤーは両方の側に立ったまま、取り返しのつかない出来事を見ることになる。第二に、シアトルの3日間を交互に語る。エリーの1日目のあとにアビーの1日目を置き、一方で聞こえた銃声の理由がもう一方でわかる。緊張は劇場まで途切れない。第三に、サンタバーバラを短くし、大規模な戦闘を外す。エリーが手を止める決断はジョエルの記憶のすぐあとに置き、何十もの死体と並べない。三つとも主題は変わらない。変わるのは、プレイヤーが情報を知る順番だ。',
        en: 'The museum flashback shows how well Naughty Dog writes feelings between people, so what interests me is how the structure could change. First, move Abby’s part earlier. Let players meet her father, her friends and her obsession without saying who she is looking for, and reveal only in Jackson that it is Joel. Players would then stand on both sides and watch something they cannot stop. Second, interleave the three days in Seattle, Ellie’s first day followed by Abby’s, so that gunfire heard on one side is explained on the other and the tension lasts until the theater. Third, shorten Santa Barbara and cut the large-scale fighting, so that Ellie’s decision to stop comes right after her memory of Joel and not on top of dozens of bodies. None of this changes the theme. It changes the order in which players learn things.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-museum.webp',
      caption: {
        zh: '博物馆的生日回忆。没有说教，只有两个人相处的细节。',
        ja: '博物館での誕生日の回想。説教はなく、二人の過ごし方だけが描かれる。',
        en: 'The museum birthday flashback. No lecture, only the details of two people spending time together.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '被发现之后，潜行才真正开始',
        ja: '見つかってからが、ステルスの本番',
        en: 'Stealth Begins After You Are Seen',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '只看关卡，这是我玩过最好的线性潜行动作游戏。西雅图第一天的市中心是一块不大的开放区域，没有满屏的图标，只有一张艾莉会随手做记号的纸质地图，玩家顺着路牌和建筑去找银行、犹太教堂和乐器店。更能体现水平的是山丘区。房屋、草丛、车底、破窗、地下室和屋顶连成多条回路，几乎没有死角。敌人会叫同伴的名字、互相报告位置，搜寻犬能追踪气味，躲在一个地方不动是行不通的。被发现也不等于失败，玩家可以翻窗、断开视线、趴进草丛，再从另一侧绕回来。很多潜行游戏一暴露就想读档，这里的地形让暴露之后的应对同样有趣。',
        ja: 'レベルだけで見れば、私が遊んだ中で最高のリニアなステルスアクションだ。シアトル1日目のダウンタウンは小さめのオープンエリアで、画面を埋めるアイコンはなく、エリーが印を付けていく紙の地図があるだけ。看板や建物を頼りに、銀行やシナゴーグ、楽器店を見つけていく。水準の高さがもっとよくわかるのがヒルクレストだ。民家、草むら、車の下、割れた窓、地下室、屋根がいくつもの輪でつながり、行き止まりがほとんどない。敵は仲間の名前を呼んで位置を伝え合い、犬は匂いを追ってくるので、一か所に隠れ続けることはできない。見つかっても失敗ではない。窓を越えて視線を切り、草むらに伏せ、別の側から回り込める。見つかった瞬間にやり直したくなるステルスゲームは多いが、ここでは地形のおかげで、見つかったあとの対応も同じくらい面白い。',
        en: 'On levels alone, this is the best linear stealth-action game I have played. Downtown Seattle on Day 1 is a small open area with no screen full of icons, only a paper map that Ellie marks as she goes. You follow signs and buildings to a bank, a synagogue and a music store. Hillcrest shows the skill even better. Houses, grass, the space under cars, broken windows, basements and roofs connect into multiple loops with hardly a dead end. Enemies call each other by name and report positions, and dogs track your scent, so staying in one place does not work. Being seen is not failure either. You can climb through a window, break line of sight, drop into the grass and come around from another side. Many stealth games make you want to reload the moment you are spotted. Here the terrain makes what comes after just as interesting.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-stealth.webp',
      caption: {
        zh: '草丛、破窗和室内通道连在一起，暴露后有多条路可以脱身。',
        ja: '草むら、割れた窓、屋内の通路がつながり、見つかっても逃げ道がいくつもある。',
        en: 'Grass, broken windows and interior routes connect, giving you several ways out once you are seen.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '从高空到地下的恐惧',
        ja: '高所から地下へ、恐怖をつなぐ',
        en: 'Fear, from the Sky to the Basement',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '它也很会用空间控制情绪。疤脸帮在雾里用口哨交流，看不到人，只能听声音判断数量和方向。艾比的第二天安排了一次连续的下降：先走过高空的起重机，画面和呼吸声都在强调她的恐高；再从半塌的高楼一层层往下，孢子和潜行者让视野越来越差；最后落到医院最底层，也就是西雅图最早爆发感染的地方，在狭窄的走廊里遇上鼠王。场景从开阔到封闭，能逃的方向越来越少，压力自然逐层上升。重制版的“赴死之旅”去掉剧情，只留下战斗和地图，依然很耐玩，这也说明关卡本身足够扎实。',
        ja: '空間で感情を操る技術も高い。霧の中のセラファイトは口笛で合図を送り合い、姿が見えないため、音だけで人数と方向を判断することになる。アビーの2日目には、連続した下降が用意されている。まず高所のクレーンを渡り、映像と息づかいで高所恐怖症を伝える。次に崩れかけた高層ビルを一階ずつ降り、胞子とストーカーで視界が悪くなっていく。最後に着くのは病院の最下層、シアトルで最初に感染が広がった場所だ。狭い通路でラットキングと出会う。場所が開けた空から閉じた地下へ移るほど逃げられる方向が減り、圧力も段階的に上がる。リマスター版の「No Return」は物語を外し、戦闘とマップだけを残しているが、それでも長く遊べる。レベルそのものが確かな証拠だ。',
        en: 'It is also skilled at using space to control emotion. The Seraphites signal each other by whistling in the fog, and with no one in sight you have to judge numbers and direction by ear. Abby’s second day is one continuous descent. She crosses cranes high above the city while the camera and her breathing stress her fear of heights. She works down through a half-collapsed tower, floor by floor, as spores and Stalkers cut visibility. She ends at the bottom of the hospital, where Seattle’s outbreak began, and meets the Rat King in a narrow corridor. As the setting goes from open to closed, there are fewer ways to run, and the pressure rises step by step. The remaster’s No Return mode drops the story and keeps only combat and maps, and it holds up for a long time, which shows how solid the levels are.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-ratking.webp',
      caption: {
        zh: '医院底层的鼠王。通道狭窄，能周旋的空间很少。',
        ja: '病院の最下層にいるラットキング。通路が狭く、立ち回れる余地は少ない。',
        en: 'The Rat King at the bottom of the hospital. The corridors are narrow and leave little room to maneuver.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这部作品给我两点启发。关卡方面，好的潜行空间要为“被发现之后”准备足够的路线，紧张感才不会在失误的瞬间中断。叙事方面，游戏让玩家亲手执行角色的行为，情绪投入比看电影更深，要让他们改变立场，就得先给出愿意改变的理由。制作水平再高，也代替不了这一步。',
        ja: 'この作品から学んだことは二つある。レベルについては、よいステルス空間には「見つかったあと」の道が十分に必要だということ。そうすれば、失敗した瞬間に緊張が途切れない。物語については、ゲームではプレイヤーが登場人物の行為を自分の手で行うため、映画よりも感情が深く入るということ。立場を変えてほしいなら、変えてもいいと思える理由を先に渡さなければならない。制作の水準がどれだけ高くても、その一歩の代わりにはならない。',
        en: 'I took two lessons from this game. For levels, a good stealth space needs enough routes for after you are seen, so that the tension does not end with your first mistake. For story, players carry out the characters’ actions with their own hands and invest more than they would in a film, so if you want them to change sides, you first have to give them a reason. No level of production quality can replace that step.',
      },
    },
  ],
};
