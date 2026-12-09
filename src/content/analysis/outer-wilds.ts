import type { GameAnalysis } from './types';

export const OUTER_WILDS: GameAnalysis = {
  id: 'outer-wilds',
  title: {
    zh: '太阳每 22 分钟炸一次，而这片宇宙压根懒得等你',
    ja: '太陽は22分で爆発するし、この宇宙はあなたを待ってくれない',
    en: 'The Sun Explodes Every 22 Minutes, and the Universe Won’t Wait',
  },
  game: {
    zh: '星际拓荒',
    ja: 'Outer Wilds',
    en: 'Outer Wilds',
  },
  category: {
    zh: '关卡与低引导',
    ja: 'レベル設計・弱誘導',
    en: 'Level Design & Low Guidance',
  },
  cover: 'analysis/hero-ow.webp',
  summary: {
    zh: '没有任务栏，没有装备升级，连太阳系都不肯围着主角转。把电子游戏最习惯给玩家的拐杖全抽掉之后，《星际拓荒》反倒做出了一生只能体验一次的探索冲动。',
    ja: 'クエスト欄も装備強化もなく、太陽系すらプレイヤーを待ってはくれない。あらゆる補助輪を外した先に生まれた、一度しか味わえない純度の高い探索体験。',
    en: 'No quest log, no gear upgrades, and a solar system that refuses to pause for the hero. Stripping away every familiar crutch leaves a once-in-a-lifetime mystery.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '如果把市面上大多数探索游戏的骨架拆开，支撑玩家往前走的无非三根拐杖：任务清单、装备升级，以及“你不到场剧情就不动”的主角特权。《星际拓荒》狠就狠在把这三根拐杖一把全抽走了。开局拿了发射码就能直接开着木头飞船往太阳系里随便撞，可一旦在余烬双星的地下洞穴挑路稍微慢上几分钟，流沙会毫不客气地从头顶灌满通道把人活活挤死——下一轮在篝火边醒来你才会明白，这颗宇宙根本不围着你转。',
        ja: '一般的な探索ゲームを支える杖はだいたい三本ある。クエスト欄、装備やスキルの成長、そして「プレイヤーが到着するまで世界が待ってくれる」という都合の良さだ。『Outer Wilds』はその三本をまとめて折り捨てた。燃え盛る双子星の洞窟で少し道に迷えば、容赦なく砂に埋め尽くされて終わる。焚き火の前で目を覚ましたとき、この宇宙は自分のために待ってはくれないのだと思い知らされる。',
        en: 'Most exploration games lean on three familiar crutches: a quest log, gear upgrades, and the quiet promise that the world will freeze until you arrive. Outer Wilds snaps all three in half. Linger a few minutes too long inside the caves of Ember Twin and rising sand seals the ceiling over your head without ceremony. Waking back up by the campfire makes the premise unmistakable: this universe does not revolve around you.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '22 分钟不只是倒计时，它一直在拆改整张地图',
        ja: '22分はタイムリミットじゃなく、地図を組み替える仕掛けだ',
        en: 'Those 22 Minutes Are Actively Rebuilding the Map',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '很多开放世界标榜“动态世界”，落到实处往往只是换个昼夜天空盒和随机下雨。《星际拓荒》把整座太阳系做成了一只 22 分钟一轮的发条钟：沙漏双星之间持续倒沙，开局前几分钟余烬双星的洞穴空着适合往深处钻，到了后半段洞穴被埋死，另一边的灰烬双星反倒因为沙子流空露出了原本埋在底下的高塔；碎空星头顶的火山月亮不停砸熔岩，地表一块块塌进中心黑洞，前期楼梯全断、怎么都爬不上去的量子知识之塔，末段会整座掉进黑洞并从星系边缘的白洞吐到失重太空里，轻轻喷口气就能漂进去；深巨星的龙卷风随时能把整座海岛掀到外太空再摔回海面。最后太阳胀成红巨星，那段熟悉的终曲响起来，超新星炸开，一切清零重来。',
        ja: '多くのゲームで語られる「動的な世界」は昼夜や天候変化に留まるが、本作は太陽系丸ごとを22分周期の時計仕掛けにした。双子星では砂が移動し続け、序盤しか入れない洞窟と終盤しか露出しない塔が入れ替わる。脆い空洞は地殻が次々と中心のブラックホールへ落ち、登れなかった塔が終盤にホワイトホール側の無重力空間へ吐き出されて入れるようになる。巨人の大海では竜巻が島ごと軌道へ放り投げる。時間がそのままレベル構造を書き換えているのだ。',
        en: 'Where most “dynamic worlds” stop at day-night lighting and weather, Outer Wilds builds an entire solar system as a 22-minute mechanical clock. Sand drains steadily from Ash Twin to Ember Twin—opening underground caves early and uncovering buried towers late. Brittle Hollow breaks apart into its central black hole until an unclimbable tower drops out near the White Hole in zero gravity, letting you float straight in. Giant’s Deep’s cyclones hurl islands into orbit before slamming them back down. Then the sun swells red, the melody cues the final minute, and a supernova resets the stage.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-ship.webp',
      caption: {
        zh: '木头拼出来的飞船驾驶舱外，整座太阳系始终按真实物理轨道运转，早来十分钟和晚来十分钟是两套关卡。',
        ja: '木製のコックピットの外では太陽系全体が常に動き続けている。10分早く来るか遅く来るかで、同じ星が別のダンジョンに変わる。',
        en: 'Outside the wooden cockpit, every planet evolves on its own clock—arriving ten minutes earlier or later gives you a different level.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '没有任务箭头，凭什么玩家不会在太空里迷路',
        ja: '矢印もないのに、なぜ宇宙で迷子にならないのか',
        en: 'No Waypoints—So Why Don’t You Get Lost in Space?',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '吹低引导很容易落进一个误区，以为低引导就是把提示全关掉让玩家瞎转。真玩过《星际拓荒》就会发现，它暗地里铺了三层极克制的隐形扶手：起飞后掏出信号镜，就能在太空里听见各颗星球飘来的班卓琴、口哨和手风琴声，顺着乐声飞准能撞见先遣队员；墙上的挪麦文字严控篇幅，绝不写成让人犯困的长篇设定集，短短三四行里必然甩出一个指向隔壁星球的疑问；飞船里的船长日志切到传闻模式，会自动把碎片连成关系网，哪块地方漏了关键线索，右上角还贴心地亮一颗小橙星提示“这里还有更多等待探索”。它拿走了推着你走的烦人箭头，却悄悄托住了你不至于迷失的底线。',
        ja: '弱誘導とは放置することではない。本作は強制する矢印を消した代わりに、三つの控えめな手すりを丁寧に敷いている。シグナルスコープを向ければ各惑星から仲間の楽器の音が届き、壁のノマイの記録は長文にならず数行で次の惑星への疑問を差し出す。そして宇宙船の航行記録（噂モード）が断片を相関図に整理し、取りこぼしがある場所には小さな印を残してくれる。迷子にさせず、しかも自分で選んだ感覚だけを綺麗に残す手つきだ。',
        en: 'Low guidance is often mistaken for leaving players stranded. Outer Wilds removes nagging waypoint arrows while quietly laying three subtle handrails: the Signalscope lets you track fellow travelers by the sound of banjo, whistle, and harmonica across space; Nomai wall text stays ruthlessly brief, ending every exchange with a question pointing to another world; and the Ship Log’s Rumor Mode maps every lead automatically, tagging incomplete locations with a small orange asterisk. You never feel bossed around, yet you rarely hit a dead end.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-text.webp',
      caption: {
        zh: '墙上短短两句前人的追问，比屏幕角落弹出来的“前往目标点调查”让人上头得多。',
        ja: '壁に残されたたった数行の問いかけが、どんなクエストマーカーよりも強く次の惑星へ背中を押す。',
        en: 'Two lines of ancient curiosity on a ruin wall pull you toward the next planet harder than any glowing quest marker.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '几分钟就能绕一圈的小星球，和一把只能用一次的钥匙',
        ja: '数分で一周できる惑星と、一度しか使えない「知識の鍵」',
        en: 'Tiny Planets and a Key That Only Works Once in Your Life',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '按真实比例算，这里每颗星球都小得离谱，走路一两分钟就能绕一圈。但也正因为把尺子缩到游乐场大小，它才躲开了太空题材最致命的大片空白赶路——飞船刚落稳，抬头是醒目地标，低头就是地下遗迹的入口，每一寸空间都实打实塞着立体结构和伏笔。',
        ja: '実際の縮尺で言えば、どの惑星も歩いて1〜2分で一周できるほど極端に小さい。だがこのサイズに縮めたからこそ、宇宙ゲームにありがちな虚無の移動時間が消え、着陸した一歩目から地表のランドマークと地下遺跡が濃密に絡み合う。',
        en: 'By realistic scale, every planet is comically tiny—a two-minute jog around the equator. Shrinking the solar system to playground scale eliminates the hollow commute that sinks most space games: step off the ship and every meter packs landmarks above and ruins below.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-village.webp',
      caption: {
        zh: '木炉星开场村子一眼就能望到底，却顺手把零重力维修、小侦察兵、信号镜和量子碎石全埋在了出门路上。',
        ja: '木の炉辺の村は一望できるほど小さいのに、無重力作業、偵察機、シグナルスコープ、量子の欠片の伏線がすべて自然な動線上に置かれている。',
        en: 'Timber Hearth’s crater village fits in a single glance while organically introducing zero-G movement, the Scout, and quantum shards.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '最彻底的一步，是拿“知识”替掉了所有钥匙和能力成长。从开局到终局，你身上背的永远只有宇航服、信号镜、翻译器和小侦察兵。黑棘星迷雾里一开引擎就会被鮟鱇鱼一口吞掉，换别的游戏多半让你刷材料造隐身涂层；这里你只要在余烬双星化石洞知道它天生失明、只追声音，进雾前加好速松手靠惯性静默飘过它嘴边就行。深巨星怎么穿洋流和电网、量子月亮怎么拿小侦察兵拍照锁在原地，全靠在别的星球读懂一条规律。进度锁不在存档里，全锁在玩家自己脑子里。当然代价也很残酷：因为所有门都是靠一次性顿悟推开的，一旦看懂了这座太阳系，你就永远失去了重玩初见的资格。这份注定无法复现的遗憾，反倒成了它最迷人的余味。',
        ja: 'そして極めつけが、装備や鍵をすべて「知識」へ置き換えたことだ。闇のイバラのアンコウは音にしか反応しないと知ればエンジンを切って慣性で横を抜けられ、量子の月は写真に撮って見続ければ逃げないと知った瞬間に降り立てる。成長はセーブデータではなくプレイヤーの頭の中にだけ積もる。だからこそ一度すべてを理解してしまうと二度と初見には戻れない。その取り返しのつかなさごと、忘れがたい余韻として残る作品だ。',
        en: 'Most daring of all, knowledge replaces every key and upgrade. Your equipment on minute one is identical to your equipment at the finale. Learning that Dark Bramble’s Anglerfish are blind turns an instant-death fog into a breathless zero-thrust drift; learning to pin the Quantum Moon with a Scout snapshot opens a destination that was physically reachable from the first second. Progress lives strictly in your head—and the cruel price is that once you understand this solar system, you can never truly play it for the first time again.',
      },
    },
  ],
};
