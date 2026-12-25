import type { GameAnalysis } from './types';

export const ZELDA_OPENWORLD: GameAnalysis = {
  id: 'zelda-openworld',
  title: {
    zh: '地图上一个问号都没有，反而更想到处跑',
    ja: '地図に「？」がないから、寄り道が止まらない',
    en: 'No Question Marks on the Map, So I Went Everywhere',
  },
  game: {
    zh: '塞尔达传说：旷野之息',
    ja: 'ゼルダの伝説 ブレス オブ ザ ワイルド',
    en: 'The Legend of Zelda: Breath of the Wild',
  },
  category: {
    zh: '开放世界与涌现交互',
    ja: 'オープンワールド・創発的遊び',
    en: 'Open World & Emergence',
  },
  cover: 'analysis/hero-zelda.webp',
  focus: '31%',
  credit: '© Nintendo',
  summary: {
    zh: '站在坡脚，后面的风景只露出一半，于是就想爬上去。火在哪里都能点着干草，金属在哪里都会导电。常被抱怨的下雨和武器耐久，其实也各有用处。',
    ja: '坂の下に立つと、向こうの景色は半分しか見えない。火はどこでも草を燃やし、金属はどこでも電気を通す。嫌われがちな雨や武器の耐久にも、ちゃんと役目がある。',
    en: 'From the foot of a hill you only see half of what lies behind it, so you climb. Fire burns dry grass anywhere, metal conducts anywhere, and even the unpopular rain and breakable weapons have a job to do.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '很多开放世界会在地图上铺满图标。玩家盯着小地图赶路，清完一个点再去下一个，探索慢慢变成了核对清单。《旷野之息》走出复苏神庙之后，展开的是一张几乎空白的地图。系统只告诉你主线在哪，接下来往哪走，要靠玩家自己看、自己选。',
        ja: '多くのオープンワールドは、地図をアイコンで埋める。プレイヤーはミニマップを見ながら一つずつ片づけ、探索はチェックリストの確認に近づいていく。『ブレス オブ ザ ワイルド』で回生の祠を出ると、広がるのはほとんど空白の地図だ。システムが示すのはメインの目的だけで、次にどこへ行くかは自分の目で見て決める。',
        en: 'Many open-world games cover the map in icons. Players follow the minimap, clear one point, move to the next, and exploration turns into checking off a list. When you walk out of the Shrine of Resurrection, Breath of the Wild gives you a nearly blank map. The game points to the main quest; where to go next is something you look for and decide yourself.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '用地形遮挡制造好奇心',
        ja: '地形で隠し、好奇心を引き出す',
        en: 'Using Terrain to Hide and Reveal',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '它的引导藏在地形里。海拉鲁有大量大小不一的三角形山坡，站在坡脚时，后面的景色被挡住一半，只露出死亡火山的山顶、城堡的尖塔或者半截希卡塔。看不全，就会想爬上去看，或者绕到旁边确认一下。到了坡顶，神庙、驿站和怪物营地一次性进入视野，玩家随手挑一个滑翔过去，途中又会被别的东西吸引。目的地是自己发现的，绕路也就不会觉得是浪费时间。',
        ja: '導線は地形の中にある。ハイラルには大小さまざまな三角形の丘があり、麓に立つと奥の景色が半分隠れて、デスマウンテンの山頂や城の尖塔、シーカータワーの上半分だけが見える。全部は見えないから、登るか回り込むかして確かめたくなる。頂上に着くと、祠や馬宿、魔物の拠点が一度に視界に入る。一つ選んで滑空すれば、途中でまた別のものが気になる。目的地を自分で見つけたから、寄り道が無駄に感じられない。',
        en: 'The guidance is in the terrain. Hyrule is full of triangular slopes of different sizes. From the foot of one, half of what lies behind is hidden, and only the peak of Death Mountain, a castle spire or the top of a Sheikah Tower shows. You cannot see everything, so you climb or go around to check. At the top, shrines, stables and monster camps come into view at once. You pick one, glide toward it, and something else catches your eye on the way. Because you found the destination yourself, the detour never feels like wasted time.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-climb.webp',
      caption: {
        zh: '爬到半坡回头看：近处的遗迹、中间的高塔、远处的火山分成三层，下一步去哪一眼就能选。',
        ja: '崖の途中からの眺め。手前の遺跡、中景の塔、遠景の火山が層になり、次の行き先を選びやすい。',
        en: 'The view from mid-climb: ruins up close, a tower in the middle, a volcano far off. Three layers, and an easy choice of where to go next.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '初始台地是这套思路的缩小版。四周是下不去的悬崖，玩家在里面自由走动，几个小时内就会接触到攀爬、生火、做菜御寒、登塔标点和希卡之石的四种能力，几乎没有长篇教学。等拿到滑翔伞离开台地，看地形、定路线的习惯已经养成了。',
        ja: '始まりの台地は、この考え方の縮小版だ。周囲は降りられない崖で、その中を自由に歩くうちに、崖登り、焚き火、防寒の料理、塔からの目印付け、シーカーストーンの四つの能力を数時間で一通り体験する。長い説明はほとんど出てこない。パラセールを手に入れて台地を離れる頃には、地形を見て道を決める習慣が身についている。',
        en: 'The Great Plateau is a small version of the same idea. Cliffs keep you in, but inside you walk freely and within a few hours meet climbing, fire, cooking for the cold, marking from towers and all four Sheikah Slate runes, with almost no long tutorials. By the time you get the paraglider and leave, you are already used to reading terrain and planning a route.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '规则不多，但在哪里都有效',
        ja: 'ルールは少なく、どこでも通じる',
        en: 'Few Rules, Valid Everywhere',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '在不少游戏里，“火能烧断绳子”只在设计好的那个房间成立，换一处就没有反应。玩家试过几次落空，就不再尝试，转而去猜设计者想要的答案。《旷野之息》先定下一套全世界通用的物理和化学规则：火会顺着风向烧过干草，热气会托起滑翔伞；金属导电，积水会扩大触电范围；冰柱可以在任何水面升起；静止器能给巨石积蓄动能。',
        ja: '多くのゲームでは「火でロープが燃える」のは用意された部屋だけで、別の場所では反応しない。何度か空振りすると、人は試すのをやめ、作り手が用意した答えを当てにいく。『ブレス オブ ザ ワイルド』は、世界全体で通じる物理と化学のルールを先に決めた。火は風に乗って枯れ草を燃え広がり、上昇気流がパラセールを持ち上げる。金属は電気を通し、水たまりは感電の範囲を広げる。氷柱はどの水面からも立てられ、ビタロックは岩に運動エネルギーをためられる。',
        en: 'In many games, fire burns a rope only in the room built for it and does nothing elsewhere. After a few failed tries, players stop experimenting and start guessing the intended answer. Breath of the Wild sets physics and chemistry rules that hold across the whole world. Fire spreads through dry grass with the wind, and the updraft lifts your paraglider. Metal conducts electricity and puddles widen the shock. Cryonis raises pillars from any water, and Stasis stores kinetic energy in a boulder.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-ride.webp',
      caption: {
        zh: '草原、风向、马匹和捡来的武器都受同一套规则影响，可以临时组合成战术。',
        ja: '草原、風向き、馬、拾った武器。同じルールで動くから、その場で組み合わせて戦術にできる。',
        en: 'Grassland, wind, horses and scavenged weapons all follow the same rules, so they can be combined on the spot.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '单看每条规则都很普通，关键在于几乎没有例外。点燃草地，借上升气流进入慢动作射箭；雷雨天把铁剑扔进营地引雷；神庙里电路断了，就把几件金属武器排在地上接通。最后这种解法不在“标准答案”里，游戏照样承认。玩家一旦确认常识在这里有用，就会不断尝试新办法。对设计者来说，这意味着每增加一条规则，都要保证它在所有地方成立，成本很高，换来的是玩家对整个世界的信任。',
        ja: '一つひとつは普通のルールだが、例外がほとんどないことが効いている。草に火をつけ、上昇気流からスローで弓を射る。雷雨の日に鉄の剣を拠点へ投げ込んで落雷を誘う。祠の回路が切れていれば、金属の武器を床に並べてつなぐ。最後の方法は「正解」として用意されたものではないが、ゲームはきちんと認めてくれる。常識が通じるとわかれば、プレイヤーは次々に試し始める。作り手にとっては、ルールを一つ増やすたびに全世界で成立させる必要があり、手間は大きい。その代わりに、世界への信頼が手に入る。',
        en: 'Each rule is ordinary on its own; what matters is that there are almost no exceptions. Light the grass and shoot in slow motion from the updraft. Throw an iron sword into a camp during a thunderstorm to draw lightning. If a shrine circuit is broken, line up metal weapons on the floor to close it. That last one is not the intended solution, and the game accepts it anyway. Once players know common sense works, they keep trying things. For the designers, every added rule has to hold everywhere, which is expensive. What they get in return is trust in the whole world.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '体力、下雨和武器耐久为什么要保留',
        ja: 'スタミナ、雨、武器の耐久を残した理由',
        en: 'Why Keep Stamina, Rain and Breakable Weapons',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '体力不够、下雨打滑、武器易碎，是这款游戏最常被批评的三点。它们确实会打断节奏，但也各自解决了一个问题。体力让爬山需要规划：先找能歇脚的平台，或者准备恢复体力的料理。下雨让直线攀爬失效，玩家得换条路，或者生火等雨停。武器会坏，就没有一把能用到最后的最强武器，捡敌人的装备、把快坏的武器扔出去打双倍伤害、用滚石和炸药桶，这些打法才有理由出现。',
        ja: 'スタミナ不足、雨で滑る崖、壊れる武器は、このゲームで最も批判されやすい三点だ。たしかにテンポは途切れるが、それぞれに役割がある。スタミナがあるから、登る前に休める足場を探したり、回復の料理を用意したりと計画が要る。雨が降ると一直線には登れず、別の道を探すか、火を起こして止むのを待つ。武器が壊れるから、最後まで使える最強の一本は存在しない。敵の武器を拾う、壊れかけを投げて倍のダメージを狙う、岩や爆弾樽を使うといった戦い方に意味が生まれる。',
        en: 'Limited stamina, slipping in the rain and breakable weapons are the game’s three most common complaints. They do interrupt the pace, but each solves a problem. Stamina makes climbing something you plan: find a ledge to rest on, or cook a meal that restores it. Rain rules out the straight line, so you find another path or light a fire and wait. Because weapons break, no single best weapon lasts to the end, which gives you a reason to pick up enemy gear, throw a nearly broken blade for double damage, or use boulders and explosive barrels.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-glide.webp',
      caption: {
        zh: '滑翔经过雪山峡谷。体力只够飞到某个范围，落点需要提前判断。',
        ja: '雪山の峡谷を滑空する。届く範囲はスタミナで決まるため、着地点を先に考えておく。',
        en: 'Gliding across a snowy canyon. Stamina limits how far you can go, so you pick a landing spot in advance.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '取舍也很明显。制作重心放在大世界和 120 座神庙上，传统的大型迷宫被压缩成四座神兽，规模偏小；中后期敌人种类不够，爬到一半突然下雨也还是会烦躁。不过它给开放世界提供了一个可以参考的思路：与其告诉玩家该去哪里，不如让他们看得见有意思的东西，用一致的规则支持各种尝试，再用适当的限制让路线值得思考。',
        ja: '代償もはっきりしている。制作の重心を広い世界と120の祠に置いたぶん、従来の大型ダンジョンは四体の神獣に縮み、規模は小さい。中盤以降は敵の種類も足りず、崖の途中で雨が降ればやはり苛立つ。それでも、オープンワールドの作り方として参考になる。行き先を指示する代わりに、気になるものを見える場所に置く。一貫したルールで試行錯誤を支え、適度な制約で道筋を考えさせる。',
        en: 'The trade-offs are clear. With the focus on the open world and 120 shrines, traditional large dungeons shrank to four fairly small Divine Beasts. Enemy variety runs thin later on, and sudden rain halfway up a cliff is still annoying. Even so, it offers open-world design a useful approach: rather than telling players where to go, put interesting things in view, support experiments with consistent rules, and add enough limits that the route is worth thinking about.',
      },
    },
  ],
};
