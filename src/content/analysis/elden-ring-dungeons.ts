import type { GameAnalysis } from './types';

export const ELDEN_RING_DUNGEONS: GameAnalysis = {
  id: 'elden-ring-dungeons',
  title: {
    zh: '《艾尔登法环》最好逛的地方，偏偏不能骑马',
    ja: '『エルデンリング』でいちばん歩きたい場所は、馬に乗れない',
    en: 'The Best Places in Elden Ring Won’t Let You Ride',
  },
  game: {
    zh: '艾尔登法环 / 黄金树幽影',
    ja: 'ELDEN RING / SHADOW OF THE ERDTREE',
    en: 'Elden Ring / Shadow of the Erdtree',
  },
  category: {
    zh: '箱庭关卡设计',
    ja: '箱庭レベルデザイン',
    en: 'Legacy Dungeon Design',
  },
  cover: 'analysis/hero-er.webp',
  focus: '48%',
  credit: '© Bandai Namco Entertainment Inc. / © 2022, 2024 FromSoftware, Inc.',
  summary: {
    zh: '史东薇尔城的屋顶可以走，王城里巨龙的尸体既是地标也是路，在幽影城抬头看一眼标本，就知道自己大概在几楼。比起野外，我更愿意在这三座城里绕。',
    ja: 'ストームヴィル城は屋根の上を歩ける。王都では、巨竜の亡骸が目印にも道にもなる。影の城では、吊るされた標本を見れば今いる階が分かる。フィールドよりも、この三つの城を歩き回るほうが楽しい。',
    en: 'Stormveil lets you walk its rooftops, a dragon’s corpse is both landmark and path in Leyndell, and a hanging specimen tells you your floor in the Shadow Keep. I would take these three over the open field.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '《艾尔登法环》的野外有不少可以批评的地方：小型地牢重复，后半程数值失衡。但一进入史东薇尔城、王城罗德尔或 DLC 的幽影城，灵马无法使用，通道变窄，赐福之间的距离拉长，转角后面又开始有埋伏。FromSoftware 最擅长的立体关卡，在这几个地方发挥得最充分。',
        ja: '『エルデンリング』のフィールドには、批判できる点も少なくない。小さなダンジョンは使い回しが目立ち、後半は数値のバランスも崩れる。だがストームヴィル城、王都ローデイル、DLCの影の城に入ると、霊馬は使えず、通路は狭まり、祝福の間隔が開き、角の先に待ち伏せが戻ってくる。フロム・ソフトウェアが得意とする立体的なレベルが、最もよく活きる場所だ。',
        en: 'Elden Ring’s open field has its problems: small dungeons repeat and late-game numbers lose balance. But step into Stormveil Castle, Leyndell or the DLC’s Shadow Keep and you can no longer ride, passages narrow, Sites of Grace grow further apart, and ambushes wait around corners again. These are the places where FromSoftware’s three-dimensional level design works best.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '跳跃让史东薇尔城多了两层',
        ja: 'ジャンプで増えた、ストームヴィル城の二つの層',
        en: 'Jumping Adds Two Layers to Stormveil',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '和《黑暗之魂》相比，迷宫最大的变化是可以主动跳跃。以前的关卡主要靠单向门、电梯和梯子把走廊连成回路，玩家活动的范围大多是地面和楼梯。有了跳跃，史东薇尔城的屋顶、飞檐和断墙都能成为路线。',
        ja: '『ダークソウル』と比べて最も大きな変化は、自分の意思でジャンプできることだ。以前は一方通行の扉、エレベーター、梯子で通路を輪につなぎ、歩けるのは主に床と階段だった。ジャンプが加わり、ストームヴィル城では屋根や軒、崩れた壁も道になる。',
        en: 'Compared with Dark Souls, the biggest change is that you can jump freely. Earlier levels looped corridors together with one-way doors, elevators and ladders, and you mostly moved on floors and stairs. With jumping, Stormveil’s roofs, eaves and broken walls become routes.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-stormveil.webp',
      caption: {
        zh: '从城门外能看到的屋顶和断墙，进城之后大多可以走上去。',
        ja: '城門の外から見える屋根や崩れた城壁は、中に入るとその多くを歩ける。',
        en: 'Most of the roofs and broken walls you see from outside the gate can be walked on once you are in.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '进城时先有一次选择：从城墙的破洞绕进去，或者开正门，顶着弩炮往前冲。到了中庭一带，同一块区域分成三层。中层是常规路线，走城墙和室内，以城墙塔和升降机旁两处赐福为中心打开捷径。上层从塔外跳到对面屋顶，可以绕过地面的守卫，拿到高处的道具，还能从背后清掉正门的弩炮。下层藏得最深，要在城墙边缘低头看才会发现，顺着石沿跳下去，是腐败树灵所在的地底，打完坐电梯就能回到赐福。上下两层都不是必经之路，但习惯多看一眼的玩家，能探索的空间几乎翻倍。奖励观察、不惩罚错过，是这座城设计得好的地方。',
        ja: '城に入るとき、まず選択がある。城壁の穴から回り込むか、正門を開けてバリスタの正面を突破するか。中庭周辺では、同じ場所が三つの層に分かれる。中層は通常ルートで、城壁の塔と昇降機脇の二つの祝福を中心に近道を開けていく。上層は塔の外から向かいの屋根へ飛び移るルート。地上の兵士を避け、高所のアイテムを取り、正門のバリスタを背後から片づけられる。下層は最も見つけにくい。城壁の縁から下を覗いて初めて気づき、石の縁を伝って降りると、爛れた樹霊のいる地下に着く。倒せば昇降機で祝福に戻れる。上も下も必須ではないが、よく見る人ほど探索できる空間がほぼ倍になる。観察には報酬を与え、見逃しても罰しない。この城の優れた点だ。',
        en: 'You start with a choice: slip in through a hole in the wall, or open the main gate and charge the ballistas. Around the courtyard, one area splits into three layers. The middle is the standard route through ramparts and interiors, opening shortcuts around the Rampart Tower and Liftside Chamber graces. The upper route jumps from the tower to the opposite roof, avoiding the guards below, reaching items up high and letting you clear the gate ballistas from behind. The lowest is the best hidden. You only spot it by looking down from the edge of the wall, and following the ledges leads to the Ulcerated Tree Spirit underground, with an elevator back to the grace. Neither extra layer is required, but players who look around get nearly twice the space. Stormveil rewards observation without punishing those who miss things, and that is its strength.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '大世界和迷宫互相调节',
        ja: 'フィールドとダンジョンが互いを支える',
        en: 'Field and Dungeon Balance Each Other',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '线性的魂类游戏全程紧绷，卡在一个 Boss 上容易烦躁；开放世界空间大、密度低，逛久了会松懈。《艾尔登法环》把两者放在一起，正好互相补充。在迷宫里打不过，可以传送出去探索野外、换一套打法；在野外觉得散漫了，进城又能找回数着血瓶找捷径的紧张感。',
        ja: '一本道のソウル系はずっと緊張が続き、ボスで詰まると苛立ちやすい。オープンワールドは広くて密度が低く、長く歩くと気が緩む。『エルデンリング』は二つを並べることで、互いの弱点を補っている。ダンジョンで勝てなければ、外へ出て探索し、戦い方を変えればいい。フィールドで気が緩んだら、城に入れば、聖杯瓶の残りを数えながら近道を探す緊張感が戻る。',
        en: 'Linear Souls games stay tense throughout, and getting stuck on a boss wears you down. Open worlds are wide and sparse, and attention drifts. Elden Ring puts the two side by side, and each covers the other’s weakness. If you cannot win in the dungeon, go out, explore and change your build. If the field starts to feel aimless, a castle brings back the tension of counting flasks and looking for a shortcut.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-liurnia.webp',
      caption: {
        zh: '打败葛瑞克、走出城后，利耶尼亚的湖面和魔法学院一起出现在眼前。封闭空间之后的开阔视野，本身就是一种奖励。',
        ja: 'ゴドリックを倒して城の裏へ出ると、リエーニエの湖と魔術学院が一度に見える。閉じた空間のあとの開けた眺めが、そのまま報酬になる。',
        en: 'Beat Godrick, step out the back, and the lakes of Liurnia and the academy appear together. After a closed space, the open view is a reward in itself.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '迷宫这么大，为什么不容易迷路',
        ja: 'これだけ大きくて、なぜ迷いにくいのか',
        en: 'Why Such Large Dungeons Are Hard to Get Lost In',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '王城罗德尔也有三层：主干道、屋顶，以及正下方的下水道。规模变大之后，玩家更容易失去方向，它的办法是把地标做得又大又实用。横在城中的巨龙尸体远远就能看到，同时也是一条路，可以踩着翅膀走上高处。再加上头顶的黄金树，在小巷里绕晕了，抬头就能重新判断方位。',
        ja: '王都ローデイルも、大通り、屋根、真下の地下水道の三層でできている。規模が大きいほど方向を見失いやすいが、ここでは目印を大きく、しかも使えるものにした。街に横たわる巨大な竜の亡骸は遠くからでも見え、翼を伝って上へ登る道にもなる。頭上の黄金樹もあるので、路地で迷っても見上げれば方角がわかる。',
        en: 'Leyndell also has three layers: avenues, rooftops, and the sewers directly below. The larger the space, the easier it is to lose your bearings, so its landmarks are both huge and useful. The dead dragon lying across the city is visible from afar and is also a path, since you can walk up its wing to higher ground. With the Erdtree overhead as well, getting turned around in an alley only takes a glance up to fix.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-shadow.webp',
      caption: {
        zh: '幽影城连接着幽影之地的多个区域，玩家会从不同方向反复经过这里。',
        ja: '影の城は影の地の複数のエリアをつなぎ、プレイヤーは違う方向から何度も通ることになる。',
        en: 'The Shadow Keep links several regions of the Land of Shadow, and players pass through it repeatedly from different directions.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: 'DLC 的数值和 Boss 争议不少，但幽影城的关卡质量很高。它同时是一座枢纽，通往东、西、北三个方向。物种保藏库围绕中央悬吊的巨大标本向上盘旋，随时看一眼标本，就知道自己大概在几楼。教区一开始只能在屋顶之间跳跃，放掉积水之后，下面的整层街道才露出来，还能从后门绕回保藏库的上层。几座城的共同做法可以归纳成两条：在复杂空间的中央放一个到处都能看见的参照物；让玩家先隔着栏杆看到捷径，之后再从另一侧打开。绕了半小时推开那扇门，发现回到了熟悉的地方，脑中的地图就在这一刻接上了。',
        ja: 'DLCは数値やボスに賛否があるが、影の城のレベルの質は高い。東、西、北へ通じるハブでもある。種の保管庫は、中央に吊られた巨大な標本を囲んで上へ続くため、標本を見れば自分がどのあたりの高さにいるかわかる。教区では、最初は屋根から屋根へ跳ぶしかないが、水を抜くと下の街並みが現れ、裏口から保管庫の上層へ戻れる。これらの城に共通する手法は二つある。複雑な空間の中心に、どこからでも見える目印を置くこと。そして近道を先に柵越しに見せておき、あとで反対側から開けさせること。30分かけて回り込み、扉を開けて見覚えのある場所に出た瞬間、頭の中の地図がつながる。',
        en: 'The DLC’s scaling and bosses drew criticism, but the Shadow Keep is excellent level design. It is also a hub leading east, west and north. The Specimen Storehouse winds up around a giant specimen hanging in the center, so one look tells you roughly how high you are. In the Church District you can only jump between roofs at first; drain the water and a whole street level appears below, with a back door into the upper storehouse. Two techniques run through all these castles. Put a reference point that is visible from everywhere at the center of a complex space. And let players see a shortcut through the bars first, then open it from the other side later. When you push open that door after half an hour and find yourself somewhere familiar, the map in your head joins up.',
      },
    },
  ],
};
