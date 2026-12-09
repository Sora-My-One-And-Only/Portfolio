import type { GameAnalysis } from './types';

export const ELDEN_RING_DUNGEONS: GameAnalysis = {
  id: 'elden-ring-dungeons',
  title: {
    zh: '别被大地图骗了，收起灵马之后才是它真正的王牌',
    ja: '広大なフィールドに惑わされるな、馬を降りた先こそが本命だ',
    en: 'Forget the Open Map—It Only Peaks Once You Dismount',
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
  summary: {
    zh: '开放世界替《艾尔登法环》圈来了最多的新玩家，但真正把整部作品的脊梁撑住的，还是下马步行走进史东薇尔城、王城和幽影城之后那股密度惊人的老味道。',
    ja: 'オープンワールドが間口を広げた一方で、作品の背骨を支え切ったのは馬を降りた先の大型箱庭だった。ストームヴィル城、王都ローデイル、そして影の城までを振り返る。',
    en: 'The open world brought millions to the door, but Elden Ring’s spine still lives on foot—inside Stormveil Castle, Leyndell, and the Shadow Keep.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '评价《艾尔登法环》的开放世界总容易两极分化，毕竟野外复制粘贴的小墓地和后半程略显奔放的数值确实经不起细抠。但只要一脚迈进史东薇尔城、王城罗德尔或者 DLC 里的幽影城，灵马收起来的那一秒，所有杂念基本都会烟消云散：通道收窄、赐福拉远、拐角藏着阴人的伏兵，FromSoftware 最拿手的高密度立体箱庭立刻接管了全场。',
        ja: '『エルデンリング』のオープンワールド部分には、使い回しの小ダンジョンや後半の極端な火力などツッコミどころも少なくない。だがストームヴィル城や王都ローデイル、DLCの影の城へ踏み込んで霊馬を降りた瞬間、そうした不満は一気に吹き飛ぶ。通路が狭まり、祝福が遠ざかり、角の向こうに悪意ある配置が戻ってくるからだ。',
        en: 'Elden Ring’s open fields invite fair criticism—repeating catacombs and late-game balance spikes show the seams of its scale. Yet the instant Torrent vanishes at the gates of Stormveil Castle, Leyndell, or Shadow Keep, those complaints fade: corridors tighten, Sites of Grace stretch apart, and FromSoftware’s signature spatial craft takes command again.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '一个跳跃键，把史东薇尔城从平面掰成了三层',
        ja: 'ジャンプ一つで、ストームヴィル城は三層の迷宮になった',
        en: 'One Jump Button Folded Stormveil Castle into Three Layers',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '拿法环的箱庭跟《黑暗之魂》比，最彻底的变量其实是多了主动跳跃。以前魂游的箱庭强在用单向门、电梯和梯子把走廊折成回环，但脚底下主要还是地面和楼梯；有了跳跃之后，史东薇尔城直接把屋顶、飞檐和断墙全改成了合法路线。',
        ja: '『ダークソウル』時代の箱庭と比べて一番の変化は、能動的なジャンプが加わったことだ。かつては一方通行の扉とエレベーター、梯子で廊下を折り返す構造が中心だったが、ジャンプを得たことでストームヴィル城は屋根瓦や壁の縁まで丸ごと攻略ルートに組み込んでいる。',
        en: 'Compared to Dark Souls, the decisive architectural shift is a dedicated jump button. Classic Souls dungeons wove corridors together with one-way doors, elevators, and ladders; adding real vertical leaps let Stormveil turn rooftops, ledges, and broken walls into full-fledged routes.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-stormveil.webp',
      caption: {
        zh: '门外抬头望见的层层屋顶、城垛和断墙，进城之后几乎全是可以踩上去绕路的立体动线。',
        ja: '門の外から見上げた屋根や崩れた城壁のほとんどが、中へ入ると実際に飛び移って裏を取れる立体ルートになっている。',
        en: 'The stacked roofs and broken ramparts looming above the gate are not decorative silhouettes—you can climb across nearly all of them.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '进城第一步就先抛一道二选一：听门卫的话钻城墙破洞绕小路，或者硬叫人拉起正门顶着一排重型弩炮冲。进了中段庭院更显手艺，同一块地皮被上下切成了三层：中层是老老实实走城墙和室内，围着城墙塔和升降机旁两个赐福层层开单向门；上层从城墙塔外沿大胆往对面屋顶跳，踩着瓦片绕开地面大群守卫和老鹰，不仅能摸高处装备，还能直接抄到正门弩炮队屁股后面清场；要是在城墙缺口多低头看一眼，顺着窄石沿还能一路跳进城底藏着腐败树灵的深坑，打完坐电梯又接回升降机旁赐福。主线根本没逼你跳屋顶和钻地底，但只要养成抬头低头观察的习惯，整座城堡能踩的面积几乎翻倍。',
        ja: '入口から正門突破か壁の穴からの迂回かを選ばせ、城内の中庭周辺は上・中・下の三層に分かれる。中層は城壁塔と昇降機脇の祝福を軸にショートカットをつなぐ王道、上層は屋根伝いに伏兵を飛び越えて正門側の裏を取る跳躍ルート、さらに足元の縁を覗き込めば城底の爛れた樹霊の巣へ降りて昇降機で戻る隠し層まである。必須ではないのに、上下へ視線を振るほど探索空間が倍に広がる構造が見事だ。',
        en: 'Right at the gate you choose between charging the ballista-lined avenue or slipping through a broken side wall. Deeper inside, the courtyard stacks three layers on one footprint: a classic rampart loop anchored by Rampart Tower and Liftside Chamber; a rooftop bypass leaping over guards and hawks to flank the main-gate artillery from behind; and a hidden drop down cliffside ledges to an underground Ulcerated Tree Spirit pit that rides an elevator right back up. None of the detours are forced, yet looking up and down nearly doubles the castle.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '大世界松手、箱庭收紧，两头互相续命',
        ja: 'フィールドで息を抜き、箱庭で再び緊張を締める',
        en: 'Open Fields to Exhale, Legacy Dungeons to Tighten the Grip',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '纯线性魂游一直紧绷着弦，卡关时容易把人磨出火气；普通开放世界又容易因为空间太散、密度太低逛着逛着发困。法环把两者拼在一起，刚好互相救了对方一命：箱庭里撞墙了，随时能传回野外骑马搜地洞换打法；野外跑松散了，一头扎进城堡又能找回攥紧血瓶、绕完一大圈终于踢下梯子的踏实感。',
        ja: '一本道のソウル系は詰まると息苦しく、普通のオープンワールドは密度が薄まってダレやすい。『エルデンリング』は両者を並べたことで、詰まればフィールドへ逃げて育成でき、広さに飽きてきたら箱庭へ潜って聖杯瓶を握り締める緊張感を取り戻せる。',
        en: 'Strictly linear Souls campaigns can turn suffocating at a difficulty wall, while vast open worlds easily drift into low-stakes wandering. Pairing the two lets each rescue the other: when a dungeon grinds you down, the open fields offer an escape valve; when open riding grows loose, a Legacy Dungeon pulls your focus straight back to flask counts and shortcuts.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-liurnia.webp',
      caption: {
        zh: '打完葛瑞克推开后门，利耶尼亚的云海和湖中央的魔法学院骤然铺开，先抑后扬的视野反差非常舒服。',
        ja: 'ゴドリックを倒して裏門を抜けた瞬間、リエーニエの湖と魔術学院レアルカリアが一気に広がる。閉じた迷宮のあとに開ける解放感が心地よい。',
        en: 'Emerging behind Stormveil to see all of Liurnia and Raya Lucaria spread beneath the mist delivers a textbook release of spatial tension.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '从王城到幽影城，巨型迷宫是怎么让人迷路却不懵的',
        ja: '王都から影の城へ、巨大な迷宮なのに現在地を見失わない理由',
        en: 'How Leyndell and Shadow Keep Stay Legible at Impossible Scale',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '往后看几座大城，FromSoftware 把这套立体手艺推得更狠。王城罗德尔把一整座首都叠成了三层：主干道、错综屋顶，再加上同一片坐标正下方极其绕人的恶兆下水道。最绝的一笔是横跨全城的巨龙尸体压根不是摆设，你是真能踩着翅膀和龙背一路往上爬进上城的，既当醒目路标又当实际路面，配上头顶遮天蔽日的黄金树，巷子里绕晕了抬头就能校准方向。',
        ja: '中盤以降の箱庭はさらに構造が凝る。王都ローデイルは表の大通り、屋根区画、そして真下に広がる忌み捨ての地下迷宮の三層構造だ。街を跨ぐ古竜の死骸そのものを上層へ登るスロープ兼目印にした手つきは見事で、頭上の黄金樹と合わせて複雑な路地でも方位を失いにくい。',
        en: 'Later dungeons push the scale even further. Leyndell layers an entire capital over avenues, rooftops, and the sprawling Subterranean Shunning-Grounds directly underneath. Best of all, the colossal petrified dragon draped across the city doubles as both landmark and bridge—you literally climb its wing to reach the upper ramparts, orienting yourself by the dragon and the Erdtree overhead.',
      },
    },
    {
      type: 'image',
      src: 'analysis/er-shadow.webp',
      caption: {
        zh: 'DLC 里的幽影城已经不只是单向终点，而是串起半张幽影之地的立体交通枢纽。',
        ja: 'DLCの「影の城」は単なる終点ではなく、影の地の東西北をつなぐ立体的な交通ハブになっている。',
        en: 'Shadow Keep in the DLC acts less like a dead-end fortress and more like a vertical interchange connecting three major regions.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '到了 DLC《黄金树幽影》的幽影城，哪怕外面大世界的数值和部分 Boss 招式争议不小，这座城本身的水准依然硬得没话说。它干脆充当了连通东、西、北三大区域的立交桥：物种保藏库围着大厅中央悬空的巨型骨架标本一圈圈往上盘，爬到哪一层都能一眼看清自己离顶层有多远；教区拉下开关排干积水后，原本只能踩屋顶跳的淹没区直接露出整套底层街道，还能从后门反向杀回保藏库高层。做多层复杂室内最怕玩家转两圈就丢了上下左右，王城和幽影城在正中间立起一座全区都能望见的高大参照物，再把单向门和梯子提前隔着栏杆露给你看。等绕完半小时从背面推开那扇门，脑子里的空间地图瞬间拼严实的那一下，正是箱庭关卡至今最难被替代的乐趣。',
        ja: 'DLC『SHADOW OF THE ERDTREE』には数値やボス調整への賛否もあるが、影の城のレベルデザインだけは文句なしに一級品だ。東・西・北の広大なエリアを結ぶハブとして機能しつつ、種の保管庫は中央に吊られた巨大な標本を軸に螺旋状に登るため高さを見失わない。教区では水門を開いて水を抜くことで、屋根しか歩けなかった水没街の底が一気に現れ、裏口から保管庫の上層へ戻ってくる。複雑な立体空間の中央に誰もが視認できる目印を据え、鉄格子の向こうにショートカットを先に見せておく。半時間かけて裏へ回り込み扉を開けた瞬間、頭の中の立体地図が一つにつながる快感こそ、箱庭探索の核にある。',
        en: 'Even if Shadow of the Erdtree sparked fair debate over scaling and aggressive bosses, Shadow Keep itself is a masterclass. Functioning as a regional interchange linking the eastern, western, and northern map sectors, its Specimen Storehouse spirals around a suspended giant so you always read your height at a glance, while draining the flooded Church District unveils a whole sunken street level underneath rooftops you just crossed, looping you back into the upper storehouse from behind. Placing an unmistakable central landmark in a labyrinth and teasing locked shortcuts through iron bars early—that quiet moment when the mental map finally snaps together from the far side is why these dungeons remain unmatched.',
      },
    },
  ],
};
