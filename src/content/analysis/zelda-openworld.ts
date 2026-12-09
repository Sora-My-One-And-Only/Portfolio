import type { GameAnalysis } from './types';

export const ZELDA_OPENWORLD: GameAnalysis = {
  id: 'zelda-openworld',
  title: {
    zh: '把地图上的问号全擦掉，它怎么反倒让人走遍了海拉鲁？',
    ja: 'マップの「？」を全部消したのに、なぜハイラルの隅まで歩いてしまうのか',
    en: 'It Erased Every Map Icon—So Why Did We Explore Every Inch of Hyrule?',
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
  summary: {
    zh: '走出复苏神庙的那一刻，地图几乎空无一物，没有问号清单也没有满屏箭头。聊聊《旷野之息》怎么靠地形视线、全图通用的化学物理规则，以及让人又爱又骂的体力与耐久限制，彻底改写了开放世界的探索手感。',
    ja: '回生の祠を出た瞬間、マップはほとんど白紙のまま。アイコンの羅列を捨て、地形の視線誘導、例外のない化学エンジン、そしてスタミナや武器耐久という絶妙な制約で「寄り道そのもの」を主役にした設計を読み解く。',
    en: 'Stepping out of the Shrine of Resurrection onto a nearly blank map changed open-world design overnight—relying on layered sightlines, zero-exception chemistry rules, and the very friction players love to complain about.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '玩市面上大多数开放世界时，眼睛总有一半时间黏在左上角的小地图上：点开地图标一个问号、骑马直奔过去清完据点、再点下一个问号，玩着玩着就像在核销上班待办清单。《塞尔达传说：旷野之息》最让人震撼的瞬间，恰恰发生在刚走出复苏神庙、镜头推向整片海拉鲁大地的那几秒——它把问号清单全擦掉了，却让无数玩家顺着自己的眼睛心甘情愿逛了几百个小时，连主线救公主都能抛在脑后。',
        ja: '多くのオープンワールドでは、左上のミニマップを見ながらアイコンを消していく作業になりがちだ。『ゼルダの伝説 ブレス オブ ザ ワイルド』が衝撃的だったのは、回生の祠を出てハイラルの大地を見渡したあの瞬間から、チェックリストを丸ごと消し去ってしまったことにある。行き先を命じられないのに、気づけば自分の目で次の寄り道を探して何百時間も歩き回ってしまう。',
        en: 'Most open-world games glue half your attention to the minimap: tag a question mark, gallop straight there, clear the camp, repeat until the checklist is empty. Breath of the Wild’s defining miracle happens seconds after leaving the Shrine of Resurrection: it hands you an almost blank map, yet pulls you into hundreds of hours of self-directed detours while Ganon waits patiently at the castle.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '把海拉鲁挡住一半，比满地图插问号管用得多',
        ja: 'アイコンを並べる代わりに、地形で視界を半分隠す',
        en: 'Hiding Half of Hyrule Beats Covering the Map in Pins',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '不给问号还能让人不迷路，靠的是大大小小排布极有心机的“三角形”地形。站在山脚时，面前的斜坡刚好把山后的风景遮住一半，只露出远处冒烟的死亡火山尖、海拉鲁城堡的尖顶或者半截希卡塔。人天然对“遮了一半的东西”犯痒，就会顺脚爬上去看一眼，或者绕到坡边探个头。等你气喘吁吁翻上坡顶，视野突然炸开，山谷里的橘色神庙、驿站炊烟和怪物营地一下子全撞进眼底，顺手滑翔下去，接下来一小时的路线全是你自己挑出来的。',
        ja: 'アイコンなしで迷わせない秘密は、大小の「三角形」で組まれた地形にある。麓に立つと手前の稜線が奥を半分隠し、遠くの火山や塔の先だけを覗かせる。隠されているから登りたくなり、頂上へ出た瞬間に窪地の祠や馬宿の煙が一気に視界へ飛び込んでくる。システムに指示された目的地ではなく「自分で見つけた場所」へ飛んでいくからこそ、寄り道そのものが本編になる。',
        en: 'Navigating without map clutter works because Hyrule is sculpted out of layered triangular ridges. From the base of a hill, the slope conceals what lies behind while letting Death Mountain, Hyrule Castle, or half a Sheikah Tower peek over the crest. Curiosity pulls you upward; reach the top, and an orange shrine, stable smoke, and monster camp spill into view below. Because your own eyes picked the destination, every detour feels like your personal adventure.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-climb.webp',
      caption: {
        zh: '爬到半坡时，近处遗迹、中景高塔、远景火山自然排开，视线自己就在帮你排路线。',
        ja: '崖の途中で顔を上げるだけで、手前の遺跡、中景の塔、遠景の火山が層になって現れる。視線そのものが導線になっている。',
        en: 'Mid-climb, nearby ruins, a mid-ground tower, and Death Mountain layer themselves into an organic itinerary.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '开局的初始台地本身就是一座浓缩的微型海拉鲁。四周是下不去的绝壁，却把攀爬、采集生火、抗寒做菜、看塔标点和希卡之石的四大基础能力全藏在短短几小时的自由摸索里，几乎不弹长篇教学弹窗。等你从老国王手里接过滑翔伞、纵身跳下台地的那一刻，玩家已经天然学会了用眼睛和腿去读懂整个世界。',
        ja: '序盤の「始まりの台地」自体が見事な縮図だ。周囲を絶壁で囲みながら、崖登り、防寒料理、塔からのマーキング、シーカーストーンの基本機能までを、長文チュートリアル抜きで数時間の寄り道に溶け込ませている。パラセールを受け取って台地から飛び降りる頃には、もうこの世界の歩き方が体に染みついている。',
        en: 'The Great Plateau doubles as a masterclass onboarding enclosure. Ringed by sheer cliffs, it lets you learn climbing, cooking for cold weather, scouting from towers, and all four Sheikah Slate runes through natural curiosity with almost zero text-wall tutorials. By the moment you leap off the plateau with the Paraglider, you already know how to read the entire world.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '规矩可以少，但绝不能对玩家双标',
        ja: 'ルールは少なくていい、ただし例外は絶対に作らない',
        en: 'Keep the Rules Few, Never Break Them Behind the Player’s Back',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '很多传统游戏里，“火能烧断绳子”只是策划单独给某一关写的脚本，换个房间你举着火把贴着木箱烤半天也毫无反应。玩家碰壁两次，就会乖乖放弃试探，退回“猜设计师想让我按哪个键”的老套路。《旷野之息》反过来先立了一套全海拉鲁认账的物理与化学规则：火遇到干草就顺风蔓延，火场上方自然生出上升热气流托起滑翔伞；金属导电，水洼会把雷电放大成球形电区；冰柱能在任何水面顶起立足点；静止器给巨石攒动能就能当投石机砸飞自己或砸平营地。',
        ja: '従来のゲームでは「火でロープを燃やせる」のは特定の部屋だけのスクリプトで、別の部屋の木箱に松明を当てても何も起きない。そういう裏切りに何度か遭うと、プレイヤーはすぐ「正解のフラグ探し」へ戻ってしまう。『ブレワイ』はその逆に、世界全体で例外なく効く物理と化学の法則を先に敷いた。火は乾いた草を風下へ広げ、上昇気流でパラセールを押し上げ、金属は雷を呼び、水たまりは感電範囲を広げる。',
        en: 'In scripted games, fire burns the one rope a designer tagged and ignores an identical wooden crate ten feet away. Hit that arbitrary wall twice and you stop experimenting. Breath of the Wild inverted that by enforcing universal physics and chemistry across every inch of Hyrule: fire spreads downwind and spawns paraglider updrafts, metal conducts lightning, puddles widen electric shockwaves, Cryonis raises pillars from any water, and Stasis banks kinetic energy on boulders.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-ride.webp',
      caption: {
        zh: '规则全图通用之后，草原、风向、马匹和随手捡到的武器都能临时拼出意想不到的野路子。',
        ja: '世界共通のルールがあるからこそ、草原や風向き、馬や拾った武器がその場の閃きで戦術へ化ける。',
        en: 'When world rules never make arbitrary exceptions, grass, wind, horses, and scavenged gear constantly spark improvised tactics.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '拆开看每条规则都很朴素，可怕的是全图几乎没有例外。只要你试过一次原地烧草起飞进林克时间、或者雷雨天往怪物营地里扔一把生锈铁剑借天雷清场，确认了“生活直觉在这个世界里真的算数”，整趟冒险的爽感立刻就会翻倍——哪怕是在神庙解谜里，拿金属武器摆一排直接把断掉的电路接通逃课，任天堂也笑着放你过关，绝不用空气墙去破坏好不容易建立起来的规则信任。',
        ja: '一つ一つは素朴な法則でも、例外がないことが決定的だ。草を燃やして上昇気流から弓を構えたり、雷雨の夜に鉄の剣を敵陣へ放り込んで落雷を誘ったりして「生活感覚が本当に通じる」と確信した瞬間、遊びの幅が一気に跳ね上がる。祠の回路パズルを金属武器を並べて強引にショートさせても通してくれる懐の深さが、世界の信頼感を支えている。',
        en: 'Each rule looks modest alone, yet zero exceptions change everything. Once you burn dry grass to launch into slow-motion archery, drop a rusty sword into a camp during a thunderstorm, or bridge a broken shrine circuit by lining up metal weapons on the floor, you realize real-world intuition actually counts—and Nintendo never ruins that trust with invisible walls.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '体力条、雨天打滑和武器耐久：让人又爱又骂的阻力设计',
        ja: 'スタミナ、雨の崖滑り、武器耐久――賛否ある「不便さ」こそ旅の手触りだった',
        en: 'Stamina, Rain, and Weapon Durability: The Friction That Keeps Hyrule Alive',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '聊《旷野之息》绕不开大家吐槽最多的三个点：体力条不够爬高崖、下雨爬墙打滑、武器砍几下就碎。初上手时确实很容易血压升高，但玩深了回头看，恰恰是这些克制的阻力把“探索”和“走过场”区分了开来。体力条让每一面悬崖都变成一道微型路线题，逼着你观察哪里有歇脚平台、能不能绕山脊或者煮一份精力料理；天气变化打断了“一路直线硬爬”的惯性，逼着你停下来找遮雨点生火度过、或者换条山路；武器会碎则彻底断了“一把毕业神剑砍通八十小时”的念想，推着你顺手捡怪物掉的武器、把快碎的刀扔出去打双倍暴击、或者干脆不动刀改用滚石和炸药桶偷营地。',
        ja: '『ブレワイ』で最も賛否が分かれるのは、スタミナ制限、雨で滑る崖、そして壊れる武器だ。確かに煩わしい瞬間はあるが、長く遊ぶほど、この絶妙な制約こそが旅の手触りを守っていると気づく。スタミナがあるから崖登りは足場を読むパズルになり、雨が降るから一直線に登る以外のルートや焚き火での待機が生まれ、武器が壊れるからこそ一本の最強装備に頼らず、敵の武器を奪ったり岩や爆弾樽で奇襲したりする工夫がずっと途切れない。',
        en: 'Three mechanics draw endless complaints in Breath of the Wild: limited stamina, slipping in rain, and breaking weapons. Annoying in the moment, yes—yet those exact constraints are what turn traversal and combat into live decisions instead of autopilot. Stamina turns every cliff into a route-reading puzzle of ledges and meals; sudden rain interrupts straight-line climbing and pushes detours or campfires; and fragile weapons stop you from swinging one optimal sword for eighty hours, nudging you to throw cracked blades for double damage or clear camps with boulders and barrels instead.',
      },
    },
    {
      type: 'image',
      src: 'analysis/botw-glide.webp',
      caption: {
        zh: '掐着体力条滑翔掠过雪山峡谷与远古巨像：正因为每一步移动都要算余量，翻越山谷后的落脚才格外有实感。',
        ja: 'スタミナ残量を見ながら峡谷と巨像の間を滑空する。移動に制約があるからこそ、辿り着いた時の実感が濃い。',
        en: 'Gliding across snowy canyons with one eye on the stamina wheel—earned arrival hits harder when traversal has real stakes.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '当然，它也并非毫无代价。为了把体量和精力全押注在开放大世界与 120 座微型神庙上，传统塞尔达那种层层嵌套的大型主题迷宫被压缩成了体量偏短的四神兽，中后期的敌人种类重复度也肉眼可见偏高，爬到半山腰突然下大雨也依然足够让人叹气。但即便带着这些遗憾，《旷野之息》依然重新划定了开放世界的天花板——它证明了一张伟大的地图不需要拿几百个问号填满你的日程，只要把视线、规则和恰到好处的阻力搭稳，玩家自己就会长出走遍天涯的冲动。',
        ja: 'もちろん代償もある。広大な大地と120の祠へ力を注いだぶん、旧来のゼルダらしい重厚な大型ダンジョンはやや小ぶりな四神獣へ縮み、後半の敵バリエーションも少し単調になる。崖の途中で雨が降れば今でもため息は出る。それでも『ブレス オブ ザ ワイルド』はオープンワールドの基準を塗り替えた。大量のアイコンで予定を埋める代わりに、視線と一貫した法則、そして程よい不便さを用意するだけで、プレイヤーは自分の足でどこまでも歩いていけるのだと証明してみせたのである。',
        en: 'Of course, that reinvention carried real trade-offs. Pouring so much energy into the open landscape and 120 bite-sized shrines shrank classic sprawling Zelda dungeons down to four brisk Divine Beasts, late-game enemy variety thins out, and sudden rain halfway up a sheer cliff still earns a groan. Even so, Breath of the Wild permanently reset the bar for open worlds: you do not need hundreds of map icons to keep players moving—just honest sightlines, consistent rules, and enough friction to make every summit feel earned.',
      },
    },
  ],
};
