import type { GameAnalysis } from './types';

export const ANIMAL_WELL: GameAnalysis = {
  id: 'animal-well',
  title: {
    zh: '连一张大作宣传图都比它大，这 33MB 凭什么把我看傻了？',
    ja: 'たった33MBしかないのに、100GB級の大作よりずっと底が見えない井戸',
    en: 'Smaller Than a Trailer, Deeper Than Most 100GB Blockbusters',
  },
  game: {
    zh: '动物井',
    ja: 'ANIMAL WELL',
    en: 'ANIMAL WELL',
  },
  category: {
    zh: '探索与秘密设计',
    ja: '探索・シークレット設計',
    en: 'Exploration & Secrets',
  },
  cover: 'analysis/hero-animalwell.webp',
  summary: {
    zh: '动辄一百多 GB 的 3A 时代里，一款只有 33MB、由单人自研引擎磨了七年的像素小游戏，却用零传统战斗的童年玩具解谜、离谱的实时光影氛围和深不见底的四层隐藏秘密，带来了久违的探索震撼。',
    ja: '100GB超えの大作が当たり前になった時代に、わずか33MB・個人開発の自作エンジンから生まれた一作。剣もスキルツリーもなく、おもちゃ道具と底なしの四層シークレットだけで圧倒的な探索の驚きを叩きつけてくる。',
    en: 'In an era of 150GB installs, a 33MB solo-built pixel Metroidvania with zero swords, playful toy mechanics, real-time lighting, and four onion-like layers of secrets hits harder than almost any blockbuster.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '现在随便一部 3A 大作，首日补丁都能轻松飙到几十个 G，完整装完动辄一百多 GB。点开《动物井》下载时，我盯着进度条愣了一下：整个游戏只有 33MB，甚至比很多大作一段十秒钟的 4K 宣传片还要小。可就是这么一个由独立开发者 Billy Basso 一个人用 C++ 从零手搓引擎、默默磨了七年的像素游戏，却在我从一朵花里钻进漆黑井底的几分钟后，带来了这几年最纯粹的一次游戏震撼。',
        ja: '今や大作のアップデート一つで数十GB、本編なら100GB超えも珍しくない。そんな時代に『ANIMAL WELL』の容量はわずか33MB、高画質なトレーラー動画一本より小さい。個人開発者Billy BassoがC++で自作エンジンから7年かけて組み上げたこのゲームは、花の中から暗い井戸へ転がり落ちた数分後には、ここ数年で最も純度の高い驚きを叩きつけてきた。',
        en: 'Modern blockbusters routinely swallow 150GB of storage before day-one patches even finish. Clicking install on Animal Well feels surreal: the entire game is roughly 33MB—smaller than a short 4K trailer. Built over seven years by solo developer Billy Basso in his own custom C++ engine, it takes less than five minutes after popping out of a flower into the dark well to deliver the purest shock of discovery I have felt in years.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '33MB 里的实时光影、水流与幽灵狗，先把感官镇住了',
        ja: '33MBの中に詰まった動的ライティングと煙、不気味な静寂の迫力',
        en: 'Real-Time Lighting, Volumetric Smoke, and an Uncanny Quiet Inside 33MB',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第一重震撼直接来自视听和物理细节。很多像素游戏只是把复古画风当省钱的遮羞布，《动物井》却在 33MB 里塞进了实时动态像素光照、流体烟雾模拟、水面折射倒影和随风摆动的草叶物理。主角走过草丛，每一根草都会被轻轻拨开；火光和烟花炸开时，暗紫色的地下石柱会在水面投下微微晃动的倒影；再加上若隐若现的 CRT 扫描线和极其克制的声场——它几乎不放连绵不断的背景音乐，平时只有水滴回声、机器低鸣和动物的脚步声，把整口井烘托得既安静又诡异。等你第一次从狗雕像嘴里偷走飞盘，身后石像骤然亮起双眼、一只嘶吼的幽灵狗裹着实时翻涌的烟雾穿墙扑上来追杀你跨越好几个房间时，那种浑身汗毛倒竖的压迫感，真的会让人忍不住切出去再确认一眼文件夹是不是真的只有 33MB。',
        ja: '最初の衝撃は五感への訴えかけだ。レトロ風の省略表現に逃げず、33MBの中にリアルタイムの動的ライティング、流体のような煙、水面の揺らぐ反射、触れるたびに揺れる草の物理演算まで詰め込んでいる。BGMをほとんど流さず、水滴の反響とCRT画面のような微かなノイズだけで包む音作りも絶妙だ。犬の石像からフリスビーを奪った瞬間、目を見開いた幽霊犬が煙を纏って壁を突き抜けて追ってくる恐怖は、容量の数字を疑いたくなるほどの迫力だった。',
        en: 'The first shock hits your senses before you even solve a puzzle. Rather than using pixel art as a shortcut, Billy Basso packed real-time dynamic pixel lighting, fluid smoke simulation, rippling water reflections, and reactive foliage into 33MB. Every blade of grass parts as you walk; sparks cast shifting neon shadows across subterranean pillars; and the soundscape skips constant music for echoing water drips, soft CRT hums, and distant footsteps. The moment you snatch the Disc from a stone dog’s mouth and a shrieking Ghost Dog erupts in billowing volumetric smoke to chase you across rooms, the sheer dread makes you double-check that the install folder really is 33MB.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-dog.webp',
      caption: {
        zh: '偷走飞盘后破像而出的幽灵狗：实时烟雾、像素光照与水面反射全塞在 33MB 里，氛围压迫感一点不输恐怖大作。',
        ja: 'フリスビーを奪った瞬間に襲い掛かる幽霊犬。リアルタイムの煙と水面反射が、小さな画面に強烈な緊張感を生む。',
        en: 'The Ghost Dog bursting from the shrine in real-time smoke and water reflection—all running inside a 33MB footprint.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '没有一把剑，全靠几件童年玩具玩出花来',
        ja: '剣も二段ジャンプもない。子供の頃のおもちゃだけで世界をひっくり返す',
        en: 'No Swords, No Skill Trees—Just Childhood Toys With Secret Depth',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '第二重震撼落在玩法设计上。作为一款类银河恶魔城，《动物井》干脆把传统动作游戏的剑、攻击键、血条 Boss 战和技能树全砍光了，塞进你背包里的全是一堆带着童年记忆的小玩具：泡泡棒、飞盘、悠悠球、弹簧圈、动物笛、陀螺、紫外线灯。更绝的是，每件玩具绝不只有一个死板用途，而是跟着你的脑洞一层层解锁隐藏用法。泡泡棒最初看起来只是垫脚踩一下的临时平台，练顺手之后却能原地无限踩泡泡直冲高空；飞盘原本用来撞开关、逗狗引开注意，直到某天你突然灵光一闪，对着飞出去的飞盘跳上去，居然能直接踩着它横渡整条深渊；悠悠球能顺着墙面和台阶滚进死角按机关、吸引小动物，还能扫碎尖刺；弹簧圈可以自己顺着楼梯一格格走下去压住远程踏板。整张地图的每一个房间都被塞得密不透风，每次拿到新玩具、或者想通旧玩具的新用法，再回到以为早已搜干净的老房间，都会有一种“原来这堵墙后面一直藏着暗门”的狂喜。',
        ja: '二つ目の衝撃は遊びの設計だ。メトロイドヴァニアでありながら、剣も攻撃ボタンもスキルツリーも一切ない。手に入るのはシャボン玉、フリスビー、ヨーヨー、スリンキー、笛、コマといった懐かしいおもちゃばかり。しかも一つの用途で終わらず、プレイヤーの閃き次第で化けていく。足場だと思っていたシャボン玉はタイミングを掴めば連続ジャンプでどこまでも登れ、スイッチ用のフリスビーは空中で飛び乗れば谷を丸ごと渡れる。階段を下りて踏板を押すスリンキーや、壁沿いに転がして死角の仕掛けを叩くヨーヨーなど、発想一つで既知の部屋が別世界に見えてくる密度が凄まじい。',
        en: 'The second shock is its gameplay philosophy. Animal Well strips out swords, attack buttons, HP-bar bosses, and upgrade trees entirely, handing you childhood toys instead: a Bubble Wand, Disc, Yoyo, Slinky, Animal Flute, Top, and UV Wand. Better still, none of them are single-purpose keys. The Bubble Wand starts as a temporary step until you realize you can chain-jump infinitely into the ceiling; the Disc hits switches and distracts hounds until you leap onto it mid-flight and surf straight across chasms; the Yoyo crawls down ledges and around corners to flip hidden switches; the Slinky walks down stairs onto pressure plates while you sprint elsewhere. Every screen is packed so tightly that learning one new trick makes rooms you thought were empty burst open with secrets.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-yoyo.webp',
      caption: {
        zh: '发着绿光的悠悠球顺着暗井岩壁滚进死角、倒映在漆黑水面里：一件简单玩具同时撑起了机关交互和探索乐趣。',
        ja: '暗闇の岩壁を伝って転がる緑色のヨーヨー。素朴なおもちゃ一つが、そのまま探索とギミックの核になっている。',
        en: 'Rolling the glowing Yoyo down cavern ledges to trip hidden switches—proof of how much design mileage one simple toy can carry.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '你以为通了关，其实才刚走到这口井的第一层',
        ja: 'エンディングを見た瞬間、まだ井戸の入り口に立っただけだと気づく',
        en: 'Rolling Credits Only Marks the First Layer of the Well',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '真正让人彻底服气的，是它像剥洋葱一样深不见底的四层秘密结构。第一层，集齐四团圣火、甩开蝎狮放出烟花看到制作人员名单，大概六到十个小时，本身就已经是一部节奏极棒、干脆利落的箱庭探索佳作。可一旦你走进那间立着大孔雀的彩蛋室，看见架子上密密麻麻空着 64 个蛋位，第二层才算正式拉开帷幕——为了找齐 64 颗彩蛋，你得带着陀螺和紫外线灯重新审视每一寸像素，直到迎来真正的结局。以为这就到头了？藏在地图各个角落的 16 只秘密兔子又把脑洞推到了第三层，里面夹杂着紫外线暗纹、笛子隐藏乐谱，甚至还有那只轰动全网、需要全球五十位不同存档的玩家把各自墙壁碎片拼在一起才能解开的壁画兔；再往下，还有留给硬核速通与无伤玩家的第四层终极彩蛋。你根本不需要把后两层全靠自己解开，光是在通关之后猛然意识到“脚下这口 33MB 的井下面竟然还藏着三层世界”，那种久违的、像小时候在操场上听同学神秘兮兮传游戏秘籍一样的战栗感，就足以值回票价。',
        ja: 'そして決定打になるのが、玉ねぎのように幾重にも隠された四層構造だ。四つの炎を集めてスタッフロールを見る第一層だけでも6〜10時間の濃密な傑作として完結している。だが孔雀のいる部屋で64個分の卵棚を目にした瞬間、第二層の探索が始まる。さらにその先には、UVライトの隠し模様や笛の旋律、果ては世界中のプレイヤー50人分のセーブデータに分散した壁画を持ち寄って解く第三層の「16羽のウサギ」、さらに奥の第四層まで待ち構えている。すべてを自力で解き明かさなくても、「この33MBの底がまだ見えない」と悟った瞬間のゾクッとする感覚は、攻略サイト以前の時代の噂話めいたロマンを呼び覚ましてくれた。',
        en: 'What truly seals its legacy is the four-layer onion of secrets hidden beneath the surface. Layer 1—gathering the four flames and escaping the Manticore to roll credits—already stands as a tight, atmospheric eight-hour Metroidvania. Then you walk into the Peacock room, spot 64 empty egg pedestals, and Layer 2 pulls you back across every pixel with the Top and UV Wand toward the true ending. Beneath that sits Layer 3: 16 hidden bunnies built on lateral leaps, secret flute melodies, and even a legendary mural puzzle that required fifty players worldwide to combine pieces from different save files—with an even deeper Layer 4 waiting for speedrunners and secret hunters. You do not even need to solve the deepest layers yourself; merely realizing how far down a 33MB well actually goes brings back that playground-rumor magic modern wiki culture nearly erased.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-eggs.webp',
      caption: {
        zh: '孔雀守望的彩蛋陈列室：通关滚动字幕只算第一层，摆满 64 颗彩蛋的架子背后还藏着兔子和更深的社群谜题。',
        ja: '孔雀が見下ろす卵の展示室。クリアは始まりに過ぎず、64個の卵の先にはウサギやコミュニティ規模の謎が待っている。',
        en: 'The Peacock’s egg chamber: rolling credits is only Layer 1, with 64 eggs, hidden bunnies, and deeper community mysteries waiting below.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '当然，如果客观挑挑毛病，《动物井》绝算不上老少咸宜：它几乎没有明确台词和剧情叙事，也没有传统动作游戏的爽快砍杀，而且第三、第四层不少高难谜题明显是冲着全网社群合力破译去的，单人硬啃很容易卡死在信息差里。但这些取舍反而让它的气质极其纯粹。它用 33MB 狠狠甩了堆料时代一记耳光：一款游戏能不能让人震撼，从来不取决于塞了多少 8K 岩石贴图，而取决于每一寸空间里藏了多少巧思、每条规则能撞出多少惊喜，以及在看似平静的墙壁后面，还留着多少等待被敲响的回声。',
        ja: 'もちろん万人向けとは言えない。明確なストーリーも爽快な戦闘もなく、第三層以降の謎は個人で完結するよりもネット全体の集合知を前提に作られている。それでも、この33MBが今のゲーム業界に突きつけた問いは重い。プレイヤーを震わせる世界は、8Kの岩テクスチャの容量ではなく、一画面に込めた発想の密度と「壁の向こうにもう一つ何かあるかもしれない」という好奇心の設計で決まるのだと、静かに証明してみせた一本だった。',
        en: 'To be fair, Animal Well is not built for everyone. There is no explicit plot, no combat rush, and its third and fourth secret layers clearly expect global community collaboration rather than solo deduction. Yet that focus is exactly why it hits so hard. In 33MB, it quietly rebukes an industry obsessed with bloat: a world feels huge not because of 8K rock textures, but because of the density of ideas packed into every room and the thrilling suspicion that tapping one more wall might echo back.',
      },
    },
  ],
};
