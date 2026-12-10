import type { GameAnalysis } from './types';

export const DEATH_STRANDING: GameAnalysis = {
  id: 'death-stranding',
  title: {
    zh: '在游戏里苦哈哈修路送快递，居然成了最上头的事',
    ja: 'ただ荷物を運んで道を直すだけなのに、なぜ何百時間も沼るのか',
    en: 'How Hauling Cargo and Paving Roads Ate Hundreds of Hours',
  },
  game: {
    zh: '死亡搁浅 / 导演剪辑版',
    ja: 'DEATH STRANDING / DIRECTOR’S CUT',
    en: 'Death Stranding / Director’s Cut',
  },
  category: {
    zh: '移动体验与异步联机',
    ja: '移動体験・非同期マルチ',
    en: 'Traversal & Strand Design',
  },
  cover: 'analysis/hero-ds.webp',
  summary: {
    zh: '别的大作生怕玩家三秒没正反馈就关游戏，小岛秀夫偏偏把走路、负重和孤独摆在正中央。可只要熬过开荒那几小时，你会发现前期吃过的苦全成了后期修路和架滑索的利息。',
    ja: '移動の手間を削って快楽を急ぐ時代に、あえて「歩く苦しさ」と「孤独」を主役に据えた異端作。序盤の不自由さが、後半の国道開通と非同期のつながりへどう反転するのか。',
    en: 'While every blockbuster rushes to erase travel friction, Kojima put weight, terrain, and solitude dead center—turning early misery into one of gaming’s strongest payoffs.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '没上手《死亡搁浅》之前，看实机演示我也跟大多数人一样，觉得这就是个画面很精致的送快递模拟器。结果真玩进去，一代加导演剪辑版打了三百多个小时，续作又泡了快一百小时。每次跟朋友解释这游戏到底哪儿好玩都特别费劲，因为你越老实描述自己在干嘛——背箱子、踩石头、搬陶瓷、修高架——听起来越像下班之后继续打第二份工。',
        ja: '触る前は、正直「景色のきれいな配達シミュレーター」くらいに思っていた。ところが実際に遊んでみると、初代とディレクターズカットで300時間以上、続編にも100時間近く吸われてしまった。しかも厄介なことに、「荷物を背負って岩場を歩き、セラミックを集めて国道を直す」と正直に話すほど、ただの重労働にしか聞こえない。',
        en: 'Before playing Death Stranding, I assumed from the trailers it was just a lavishly rendered parcel-delivery simulator. Four hundred hours later across the original, Director’s Cut, and the sequel, it is still awkward to pitch—because describing what you actually do sounds suspiciously like taking a second shift hauling freight.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '它把所有大作拼命删掉的“走路”，推到了舞台正中央',
        ja: '他の大作が真っ先に削る「歩く手間」を主役にする',
        en: 'Putting the Part Every Open World Erases Center Stage',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '现代开放世界普遍患有一种“怕玩家无聊焦虑症”，生怕两场战斗之间多走三十秒就会流失用户，于是早早发马、发钩索、发满图传送点，恨不得把移动过程彻底抹掉。《死亡搁浅》反其道而行之，干脆把地形本身推到台前当对手：背多高的货、重心往哪偏、下湿滑碎石坡会不会惯性抢步扑街撒一地货、过河水深到膝盖还是腰部、鞋底磨穿了脚会不会出血，全都老老实实写进了反馈里。',
        ja: '近年のオープンワールドは「移動中に退屈させてはいけない」という強迫観念から、馬やファストトラベルで移動そのものを消し去りがちだ。本作はその真逆を行き、地形そのものを正面の敵に据えた。荷物の高さ、重心の傾き、濡れた砂利の下り坂、川の水深、靴底の摩耗まで、すべてがそのまま手応えとして返ってくる。',
        en: 'Modern open worlds are terrified of letting thirty seconds pass without combat or spectacle, rushing to hand out mounts, grapples, and dense fast travel to erase traversal altogether. Death Stranding flips the camera straight onto the ground beneath your boots. Stack height, center of gravity, wet scree slopes, river currents, even boot wear—every physical detail pushes back.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-walk.webp',
      caption: {
        zh: '背负重货踩过碎石坡：双手按紧 L2/R2 控平衡的专注度，其实跟动作游戏里盯 Boss 出招没什么两样。',
        ja: '重い荷物を背負って岩場を歩く。L2・R2で重心を支えながら進む集中力は、アクションゲームで敵の攻撃を見切る感覚に近い。',
        en: 'Holding L2 and R2 to steady heavy cargo on rocky slopes demands the same present-tense focus as an action duel.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '双手死死捏紧 L2 和 R2 稳住背带、一边拿奥卓德克扫水深一边慢慢蹭下陡坡那股紧张劲，根本不是“跑图发呆”，你每一秒都在读地形、算耐力、做取舍。',
        ja: 'L2とR2で肩ベルトを握り締め、オドラデクで川底をスキャンしながら急斜面を降りていく間、退屈する暇などない。毎秒地形を読み、スタミナを計り、次の一歩を選んでいるからだ。',
        en: 'Scanning river depths with the Odradek while bracing your straps down a cliff leaves zero room to zone out. You are reading terrain and making micro-decisions every few paces.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '前期吃过的苦，全成了后期修路和架滑索的利息',
        ja: '序盤の不便さがあるからこそ、国道と滑空網が異常に気持ちいい',
        en: 'Why the Early Slog Makes Highways and Ziplines Intoxicating',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '前几小时劝退很多人不奇怪，又慢又容易摔。但把流程跑完回头看，你会发现前期那股笨拙感恰恰是整套体验的支点。正因为开荒时真切在泥地和急流里摔打过，后面解锁力量外骨骼、骑上倒三轮、满世界搬陶瓷和金属把贯穿中部的黑色高架一段段接通，再往雪山顶连起一整张滑索网的时候，效率一下子拉开的爽感才那么离谱。同一趟跨山送货，第一趟徒步绕米尔人、憋气躲 BT 走了快一刻钟，后期踩着自己和陌生人拼出来的滑索网，不到一分钟贴地飞过去。它敢在前十小时把弹簧死死压到底，松手那一下才弹得比谁都高。',
        ja: '序盤の数時間で離脱する人が多いのは無理もない。だが最後まで遊ぶと、あの不自由さこそがすべての土台だったと思い知る。泥と急流で本当に苦労したからこそ、外骨格を得て、資材を運んで国道をつなぎ、雪山にジップライン網を張り巡らせた時の解放感が凄まじい。最初15分かかった山越えを1分足らずで飛び越える快感は、最初にしっかりバネを縮めたゲームにしか作れない。',
        en: 'It is completely understandable why the first few hours bounce people off. Yet finish the game and you realize that early clumsiness is the counterweight behind everything that follows. Because you genuinely wrestled through mud, slopes, and BT zones on foot, unlocking an exoskeleton, hauling ceramics to link an elevated highway, and chaining ziplines across the snowy peaks feels euphoric. Compressing a brutal fifteen-minute climb into a fifty-second glide hits ten times harder because you earned the contrast.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-road.webp',
      caption: {
        zh: '修通贯穿中部的黑色高架，骑着三轮摩托贴着曾经一步一摔的碎石谷飞驰过去。',
        ja: 'かつて何度も転んだ岩場の上を、自分で直した国道で一気に駆け抜ける瞬間の解放感。',
        en: 'Flying down a highway you helped build straight over the rocky basin that humbled you hours earlier.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '把联机里的噪音全砍掉，只留一根绳子和毫无功利的“赞”',
        ja: 'マルチプレイの騒音を削ぎ落とし、善意だけを残す',
        en: 'Cutting Multiplayer Down to One Rope and a Weightless Like',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '把多人联机塞进单机探索往往很容易变味，不是吵闹就是抢资源。小岛在这里做了一次极其克制的减法：地图上永远见不到活生生的其他玩家，没有语音、没有公屏聊天、没有差评，也没法拆别人设施。更狠的一手是每个新区域在连上开罗尔网络前，都先逼着你孤身一人趟一遍苦路；等你连上网，断崖边突然多出一根陌生人钉好的攀爬柱，时间雨把货箱淋得快烂时，雾里亮起一座蓝色避雨亭，走进去雨停了、箱子自动修好，旁边还放着轻音乐。',
        ja: 'シングルプレイにマルチ要素を混ぜると、たいてい騒がしくなるか資源の奪い合いになる。小島監督はここで徹底的な引き算をした。他のプレイヤーの姿は見えず、ボイスチャットも悪評も破壊もない。しかもカイラル通信をつなぐまでは必ず一人で苦労させるから、接続後に崖際へ現れる誰かのロープや、時雨の中で光るシェルターが本物の救いに見えてくる。',
        en: 'Bolting online play onto solitary exploration usually brings noise, griefing, or competition. Kojima stripped all of it away: no visible avatars, no voice chat, no downvotes, no vandalism. Better still, every region makes you suffer across it solo before joining the Chiral Network. Only once you know how harsh the crossing is do strangers’ ropes, ladders, and glowing Timefall Shelters appear—turning utility into genuine warmth.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-strand.webp',
      caption: {
        zh: '风雪和荒野里亮起的陌生人设施：先让你独自吃苦，再让你借别人的光，情绪一下就立住了。',
        ja: '吹雪の荒野に光る誰かの施設。一度孤立させてから他者の痕跡を見せる順番が、そのまま感情の演出になっている。',
        en: 'A stranger’s shelter glowing in the snow works emotionally because the game made you feel the isolation first.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '那个可以狂按的“赞”换不来神装，也没任何数值加成，可滑过别人架在刁钻山尖上的滑索时，人还是会下意识多按几十下；花两小时搬满几车材料修完一段最费陶瓷的公路，隔天上线看到左下角刷出一串“有玩家使用了你建造的道路”，心里确实会暖一下。再加上这游戏特别敢留安静的时间：从窒息的 BT 区憋着气逃出来，精疲力竭翻过最后一道山脊，镜头慢慢拉远，港口结市出现在山谷底下，Low Roar 的人声轻轻响起来。那几十秒什么按键都不用抢，只剩下推着摇杆往山下走。如今愿意在高压之后留这么长一段空白、只为让你把情绪自己消化完的大作，实在太少了。',
        ja: '連打できる「いいね」に装備も補正もない。それでも絶妙な尾根のジップラインを渡るたびについ連打してしまうし、苦労して直した国道を誰かが使った通知が後日流れれば素直に嬉しい。そしてBT地帯を息を潜めて抜けたあと、最後の尾根を越えた瞬間にカメラが引き、谷底のポート・ノットシティとLow Roarの歌声が静かに重なる数十秒。高い緊張のあとに何も操作を急かさず、余韻のためだけに静かな下り坂を用意できる大作は、そうそう現れない。',
        en: 'The Likes you hammer buy no weapons and add no stats, yet you still mash the button for a well-placed mountain zipline and smile when a notification tells you another porter used your road. Then there is the courage to leave silence: slipping out of a suffocating BT field, cresting the ridge, watching the camera pull back over Port Knot City as Low Roar drifts in with zero combat and nothing left to press. Very few AAA games trust quietness enough to hand you a whole hillside just to breathe.',
      },
    },
  ],
};
