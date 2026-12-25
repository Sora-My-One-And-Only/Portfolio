import type { GameAnalysis } from './types';

export const ANIMAL_WELL: GameAnalysis = {
  id: 'animal-well',
  title: {
    zh: '只有 33MB 的游戏，通关以后才刚开始',
    ja: 'たった33MBのゲームは、クリアしてからが本番',
    en: 'A 33MB Game That Really Starts After the Credits',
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
  focus: '88%',
  credit: '© 2024 Shared Memory LLC',
  summary: {
    zh: '一个人做了七年，连引擎都是自己写的。没有武器，背包里全是泡泡棒、悠悠球这类玩具。看完制作人员名单，还有 64 颗彩蛋，和一幅要五十个人才能拼起来的壁画在等着。',
    ja: '一人で7年、エンジンまで自作。武器はなく、持ち物は泡の棒やヨーヨーのような玩具ばかりだ。スタッフロールのあとには、64個の卵と、大勢で力を合わせないと解けない壁画が残っている。',
    en: 'One person, seven years, and a homemade engine. There are no weapons, only toys like a bubble wand and a yo-yo. After the credits there are still 64 eggs to find, and a mural that takes fifty players to piece together.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '现在的大作动辄一百多 GB，《动物井》只有 33MB。它由 Billy Basso 独立完成，引擎也是他自己用 C++ 写的，前后花了七年。下载几乎是一瞬间的事，但进入游戏、从一朵花里钻出来几分钟之后，我就不再在意它的大小了。',
        ja: '大作が100GBを超えるのも珍しくない今、『ANIMAL WELL』は33MBしかない。Billy Bassoがほぼ一人で、エンジンもC++で自作し、7年かけて完成させた。ダウンロードは一瞬で終わる。だが花の中から外へ出て数分もすると、容量のことは気にならなくなった。',
        en: 'Big games now routinely pass 100GB. Animal Well is 33MB. Billy Basso made it on his own over seven years, including the engine, written in C++. The download is over in a moment, and a few minutes after climbing out of the flower I had stopped thinking about its size.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '光影和声音营造出的不安',
        ja: '光と音が作る不安',
        en: 'Unease from Light and Sound',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '画面是像素风，光影却是实时计算的。人物走过时草会被拨开，烟雾会流动，水面有晃动的倒影，烟花会照亮周围的石柱。声音用得很少，几乎没有持续的配乐，多数时候只有水滴、机器的低鸣和动物的脚步声。安静的时间长了，任何变化都会让人警觉。最典型的是幽灵狗：从狗雕像那里拿走飞盘后，石像的眼睛亮起来，一只裹着烟雾的狗穿过墙壁，连追好几个房间。前面的安静，就是在为这一刻铺垫。',
        ja: '見た目はドット絵だが、光はリアルタイムで計算されている。歩けば草が分かれ、煙が流れ、水面の映り込みが揺れ、花火が周囲の石柱を照らす。音は控えめで、流れ続けるBGMはほとんどない。聞こえるのは水滴、機械の低い音、動物の足音くらいだ。静かな時間が続くと、小さな変化にも身構えるようになる。代表的なのが幽霊犬だ。犬の像からフリスビーを取ると石像の目が光り、煙をまとった犬が壁を抜けて、いくつもの部屋を追ってくる。それまでの静けさは、この瞬間のためにある。',
        en: 'The look is pixel art, but the lighting is calculated in real time. Grass parts as you pass, smoke drifts, reflections ripple on the water, and fireworks light up the pillars around you. Sound is sparse, with almost no continuous music: mostly dripping water, the hum of machines and animal footsteps. After enough quiet, any change puts you on alert. The Ghost Dog is the clearest example. Take the Disc from the dog statue, its eyes light up, and a dog wrapped in smoke comes through the wall and chases you across several rooms. The silence before it was the setup.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-dog.webp',
      caption: {
        zh: '拿走飞盘后出现的幽灵狗。烟雾、光照和水面倒影都是实时的。',
        ja: 'フリスビーを取ると現れる幽霊犬。煙も光も水面の映り込みも、リアルタイムで描かれる。',
        en: 'The Ghost Dog that appears after you take the Disc. Smoke, light and reflections are all real-time.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '没有武器，只有玩具',
        ja: '武器はなく、あるのはおもちゃ',
        en: 'No Weapons, Only Toys',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '《动物井》属于类银河恶魔城，却没有剑、攻击键和技能树。背包里是泡泡棒、飞盘、悠悠球、弹簧圈、笛子、陀螺和紫外线灯。每件都有明显的用途，也有游戏不会告诉你的用途。泡泡可以当临时踏板，时机掌握好了，能连续踩着往上升。飞盘用来撞开关、引开狗，后来会发现还能跳上去，乘着它飞过深渊。悠悠球能沿着墙角滚进够不到的地方触发机关，弹簧圈会自己走下楼梯，帮你压住远处的踏板。一般的类银河恶魔城靠拿到新能力打开旧区域，这里还多了一种情况：道具早就在手里，想到新用法之后，走过的房间又有了新的路。',
        ja: 'メトロイドヴァニアだが、剣も攻撃ボタンもスキルツリーもない。持ち物はシャボン玉、フリスビー、ヨーヨー、スリンキー、笛、コマ、UVライト。どれにもわかりやすい使い道と、ゲームが教えてくれない使い道がある。シャボン玉は一時的な足場だが、タイミングをつかめば続けて踏んで上へ登れる。フリスビーはスイッチを押し、犬の気を引く道具だが、やがて飛び乗って谷を渡れると気づく。ヨーヨーは壁の角を伝って届かない仕掛けを動かし、スリンキーは自分で階段を下りて遠くの踏み板を押してくれる。普通のメトロイドヴァニアは、新しい能力で古い場所を開く。ここではそれに加えて、ずっと持っていた道具の新しい使い方を思いつき、通り過ぎた部屋に道が生まれることがある。',
        en: 'Animal Well is a Metroidvania without a sword, an attack button or a skill tree. You carry a bubble wand, a disc, a yoyo, a slinky, a flute, a top and a UV light. Each has an obvious use and others the game never mentions. A bubble is a temporary platform, but with the right timing you can keep bouncing upward. The disc hits switches and distracts dogs, until you find you can jump on and ride it across a chasm. The yoyo rolls around corners to reach switches you cannot, and the slinky walks down stairs on its own to hold a distant pressure plate. Most Metroidvanias open old areas with a new ability. Here there is another case: you have had the tool all along, think of a new use, and a room you already passed has a new way through.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-yoyo.webp',
      caption: {
        zh: '悠悠球沿着岩壁滚下去触发机关，发出的光也照亮了周围。',
        ja: '岩壁を伝って転がり、仕掛けを動かすヨーヨー。その光が周囲も照らす。',
        en: 'The yoyo rolls down the rock to trip a switch, lighting its surroundings as it goes.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '通关只是第一层',
        ja: 'クリアしても、まだ第一層',
        en: 'The Credits Are Only the First Layer',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '它的秘密大致分四层。第一层是主线：集齐四团火焰，躲开蝎狮，看到制作人员名单，大约六到十小时，单看这部分已经是一款完整的游戏。第二层是 64 颗彩蛋。走进孔雀所在的房间，看到成排的空架子，玩家就知道还有多少没找到。第三层是 16 只兔子，会用到紫外线图案和笛子的旋律，其中一幅壁画的碎片分散在不同玩家的存档里，需要五十人拼在一起。第四层留给愿意挑战速通和更深谜题的人。每一层都能让人满意地停下来，同时又露出一点下一层的痕迹。',
        ja: '秘密は大きく四つの層に分かれる。第一層は本編で、四つの炎を集め、マンティコアから逃げてスタッフロールを見るまで6〜10時間ほど。ここだけでも一本のゲームとして完成している。第二層は64個の卵。孔雀のいる部屋に並ぶ空の棚を見れば、あとどれだけ残っているかがわかる。第三層は16羽のウサギで、UVライトの模様や笛の旋律を使う。中には、壁画の欠片が別々のプレイヤーのセーブデータに分かれていて、50人分を持ち寄らないと解けないものもある。第四層は、RTAやさらに深い謎に挑む人のためのものだ。どの層でも満足して終えられ、しかも次の層の気配が少しだけ見えている。',
        en: 'Its secrets fall into roughly four layers. The first is the main game: collect four flames, escape the Manticore and reach the credits in about six to ten hours. That alone is a complete game. The second is 64 eggs. Walk into the Peacock’s room, see the rows of empty stands, and you know how many you are missing. The third is 16 bunnies, involving UV patterns and flute melodies, including a mural whose pieces are split across different players’ saves and need fifty people to put together. The fourth is for those willing to take on speedruns and deeper puzzles. You can stop satisfied at any layer, and each shows a trace of the next.',
      },
    },
    {
      type: 'image',
      src: 'analysis/aw-eggs.webp',
      caption: {
        zh: '摆放彩蛋的房间。空着的位置告诉玩家，还有东西没找到。',
        ja: '卵を並べる部屋。空いた場所が、まだ見つけていないものがあると教えてくれる。',
        en: 'The egg room. The empty spots tell you there is more to find.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '它并不适合所有人。没有明确的剧情，也没有战斗的爽快感，第三、第四层的部分谜题默认玩家会在网上合作，一个人很难解开。不过这些取舍很统一：没有武器，注意力就会放在环境和道具上；说明很少，发现才算是自己的。在内容量常被拿来当卖点的今天，《动物井》说明了另一件事：让一个世界显得很大，靠的可以是同一件道具、同一个房间被反复重新理解的次数。',
        ja: '万人向けではない。はっきりした物語も戦闘の爽快感もなく、第三層以降の一部の謎はネット上の協力を前提としていて、一人で解くのは難しい。ただ、取捨選択は一貫している。武器がないから環境と道具に目が向き、説明が少ないから発見が自分のものになる。物量が売りになりやすい今、『ANIMAL WELL』は別のやり方を示している。同じ道具や同じ部屋を何度も捉え直せるなら、世界は十分に広く感じられる。',
        en: 'It is not for everyone. There is no clear story and no thrill of combat, and some third- and fourth-layer puzzles assume online cooperation and are very hard alone. The choices are consistent, though. Without weapons, your attention goes to the environment and the tools; with little explained, discoveries are your own. When sheer content is often the selling point, Animal Well shows another way: a world can feel large because the same tool and the same room keep being understood anew.',
      },
    },
  ],
};
