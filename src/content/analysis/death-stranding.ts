import type { GameAnalysis } from './types';

export const DEATH_STRANDING: GameAnalysis = {
  id: 'death-stranding',
  title: {
    zh: '在游戏里送快递、修公路，居然会上瘾',
    ja: '荷物を運んで道路をつくるゲームが、やめられない',
    en: 'Delivering Packages and Paving Roads Is Weirdly Addictive',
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
  focus: '50%',
  credit: '© 2022 Sony Interactive Entertainment Inc. / KOJIMA PRODUCTIONS Co., Ltd. / HIDEO KOJIMA',
  summary: {
    zh: '背箱子、过河、修公路，说出来像在上班，我却玩了三百多个小时。每走几步都要做个小判断，前期吃过的苦，等公路修通的那天会一起还给你。',
    ja: '荷物を背負い、川を渡り、道路を直す。説明すると仕事のようだが、300時間以上遊んだ。一歩ごとに小さな判断があり、序盤の苦労は道がつながったときに返ってくる。',
    en: 'Carry boxes, ford rivers, repair roads. It sounds like a job, and I played it for over 300 hours. Every few steps ask for a small decision, and the early misery pays off the day the road goes through.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '玩之前，我也以为《死亡搁浅》只是一个画面精致的送货模拟器。结果初代加导演剪辑版玩了三百多个小时，续作又玩了将近一百小时。它很难推荐给朋友，因为如实描述玩法，背箱子、过河、搬材料、修公路，听起来就像在上班。',
        ja: '遊ぶ前は、私も「映像のきれいな配達シミュレーター」だと思っていた。結局、初代とディレクターズカットで300時間以上、続編も100時間近く遊んだ。友人に勧めるのは難しい。荷物を背負い、川を渡り、資材を運び、国道を直す。正直に説明すると、仕事にしか聞こえないからだ。',
        en: 'Before playing, I also assumed Death Stranding was a good-looking delivery simulator. I ended up spending over 300 hours on the original and Director’s Cut, and nearly 100 more on the sequel. It is hard to recommend, because an honest description of what you do (carry boxes, cross rivers, haul materials, repair roads) sounds like a job.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '地形就是对手',
        ja: '地形が相手になる',
        en: 'The Terrain Is the Opponent',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '很多开放世界担心玩家在路上无聊，所以很早就提供坐骑、钩索和传送。《死亡搁浅》选择把赶路本身做得有内容。货物堆得多高、重心偏向哪边、湿滑的下坡会不会冲过头、河水没到膝盖还是腰、鞋子磨损到什么程度，都会影响每一步。',
        ja: '多くのオープンワールドは、移動中に飽きられるのを恐れて、早い段階で乗り物やフック、ファストトラベルを渡す。『DEATH STRANDING』は、移動そのものに中身を持たせた。荷物の高さ、重心の偏り、濡れた下り坂での勢い、川の深さが膝までか腰までか、靴の摩耗具合。すべてが一歩ごとに影響する。',
        en: 'Many open worlds worry that players will get bored on the way, so they hand out mounts, grapples and fast travel early. Death Stranding gives the travel itself some substance. How high the cargo is stacked, which way your weight leans, whether you overrun on a wet slope, whether the river reaches your knees or your waist, how worn your boots are: all of it affects each step.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-walk.webp',
      caption: {
        zh: '负重走过碎石坡时，要按住 L2 和 R2 保持平衡。',
        ja: '重い荷物で岩場を歩くときは、L2とR2を押さえてバランスを取る。',
        en: 'Crossing rocky ground with a heavy load means holding L2 and R2 to keep your balance.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '玩家一边按住 L2 和 R2 稳住背带，一边用奥卓德克扫描水深，同时估算体力够不够走完下一段。每隔几秒就要做一次小判断，所以赶路时注意力很集中，和动作游戏里观察敌人出招有些相似。区别在于，这里的压力来自地形，节奏由玩家自己控制。',
        ja: 'プレイヤーはL2とR2で肩紐を支えながらオドラデクで水深を測り、次の区間までスタミナがもつかを見積もる。数秒ごとに小さな判断があるため、移動中も集中が続く。アクションゲームで敵の動きを読む感覚に少し似ている。違うのは、圧力の源が地形で、ペースを自分で決められることだ。',
        en: 'You steady the straps with L2 and R2, scan the water with the Odradek, and estimate whether your stamina will last the next stretch. There is a small decision every few seconds, so travel holds your attention, a little like reading an enemy in an action game. The difference is that the pressure comes from the terrain and you set the pace.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '前期的辛苦是后期的铺垫',
        ja: '序盤の苦労が、後半の土台になる',
        en: 'Early Hardship Sets Up the Payoff',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '开头几个小时走得慢、容易摔，不少人在这里放弃，这可以理解。不过这段经历有明确的作用。因为亲自在泥地和急流里吃过亏，之后拿到外骨骼、开上卡车、把公路一段段修通、在雪山上连起滑索时，才会清楚感觉到效率提高了多少。同一条翻山路线，第一次步行要绕开米尔人、屏息躲开 BT，走了将近十五分钟；架好滑索后不到一分钟就能到。成长没有写成属性数字，玩家从同一段路花掉的时间里就能直接感受到。',
        ja: '最初の数時間は遅くて転びやすく、ここでやめる人がいるのも理解できる。ただ、この時間には役割がある。泥や急流で苦労しているからこそ、外骨格を手に入れ、トラックに乗り、国道をつなぎ、雪山にジップラインを張ったときに、どれだけ楽になったかがはっきりわかる。同じ山越えでも、最初はミュールを避け、息を止めてBTをやり過ごし、15分近く歩いた。ジップラインを張れば1分もかからない。成長は数値として示されるのではなく、同じ道にかかる時間として体感できる。',
        en: 'The first few hours are slow and full of falls, and it makes sense that some people quit there. But they serve a purpose. Because you struggled through mud and rapids yourself, you can feel exactly how much changes when you get an exoskeleton, drive a truck, connect the highway and string ziplines across the mountains. One mountain route took me close to fifteen minutes on foot, avoiding MULEs and holding my breath around BTs. With ziplines it takes less than one. Growth is not a stat on a screen; you feel it in how long the same road takes.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-road.webp',
      caption: {
        zh: '修好的公路从碎石谷上方经过，之前在下面走一步滑一步。',
        ja: '直した国道が岩場の上を通る。以前はこの下を、転びながら歩いていた。',
        en: 'The repaired highway runs above the rocky valley that used to trip you at every step.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '只能帮忙的联机',
        ja: '助けることしかできないオンライン',
        en: 'Online Play Where You Can Only Help',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '单机探索加上联机，常见的问题是吵闹和资源争夺。《死亡搁浅》把这些可能性都去掉了：看不到其他玩家，没有语音和聊天，不能给差评，也不能破坏别人的设施。更重要的是顺序。每到一片新区域，接入开罗尔网络之前都得独自走完一遍；接通之后，陌生人留下的梯子、绳索和避雨亭才会出现。先知道路有多难走，才会明白那根绳子放在这里有多大用处。',
        ja: '一人用の探索にオンライン要素を足すと、騒がしくなったり、資源の奪い合いになったりしがちだ。『DEATH STRANDING』はその可能性を取り除いた。他のプレイヤーの姿は見えず、ボイスやチャットもなく、低評価も、他人の設備を壊すこともできない。さらに重要なのは順番だ。新しい地域では、カイラル通信をつなぐまで必ず一人で歩く。つないで初めて、誰かの梯子やロープ、時雨シェルターが現れる。道の険しさを先に知っているから、そのロープのありがたみがわかる。',
        en: 'Adding online features to solo exploration often brings noise or competition for resources. Death Stranding removes the possibility: you never see other players, there is no voice or chat, no downvotes, and you cannot destroy their structures. The order matters even more. In each new region you have to cross it alone before joining the Chiral Network. Only then do other people’s ladders, ropes and timefall shelters appear. You already know how hard the road is, so you understand what that rope is worth.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ds-strand.webp',
      caption: {
        zh: '风雪中的避雨亭，由其他玩家建造。',
        ja: '吹雪の中のシェルター。他のプレイヤーが建てたものだ。',
        en: 'A shelter in the snow, built by another player.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '“赞”换不到装备，也不加属性，但经过一条位置刚好的滑索时，我还是会多按几下。自己搬了几车材料修好的公路，隔天收到“有人使用”的通知，也会觉得值得。游戏也懂得留出安静的时间：逃出 BT 区、翻过最后一道山脊，镜头拉远，港口结市出现在山下，Low Roar 的歌声响起。这几十秒没有任务提示，也没有敌人，只要往山下走。前面积累的紧张，在这里才有机会放下来。',
        ja: '「いいね」では装備も能力も手に入らない。それでも、絶妙な場所にあるジップラインを通ると、つい多めに押してしまう。何度も資材を運んで直した国道を、誰かが使ったという通知が翌日に届けば、やってよかったと思える。静かな時間の取り方もうまい。BTの一帯を抜けて最後の尾根を越えると、カメラが引き、眼下にポート・ノットシティが現れ、Low Roarの歌が流れる。この数十秒は指示も敵もなく、ただ坂を下るだけだ。積み重なった緊張を、ここでようやく下ろせる。',
        en: 'Likes buy no gear and raise no stats, yet I still press the button a few extra times for a well-placed zipline. When a road I hauled materials for sends a notice that someone used it, the work feels worthwhile. The game also knows when to be quiet. You escape a BT area and cross the last ridge, the camera pulls back, Port Knot City appears below, and a Low Roar song begins. For those few dozen seconds there is no prompt and no enemy, only the walk downhill. It is where the built-up tension finally gets to settle.',
      },
    },
  ],
};
