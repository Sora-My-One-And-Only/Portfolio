import type { GameAnalysis } from './types';

export const TLOU_PART2: GameAnalysis = {
  id: 'tlou-part2',
  title: {
    zh: '明明握着世代顶级的关卡设计，为什么剧情却把玩家撕成了两半？',
    ja: '世代最高峰のレベルデザインを持ちながら、なぜ物語はプレイヤーを真っ二つに裂いたのか',
    en: 'Generation-Best Level Design, and a Story That Split Players in Two',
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
  summary: {
    zh: 'PS4 与 PS5 重制版双白金打了上百小时，越玩越觉得它是 3A 游戏史上最撕裂的矛盾体：先拆透剧情争议背后的结构失误与本可更好的叙事解法，再好好聊聊它那套至今罕逢敌手的潜行动作关卡设计。',
    ja: 'PS4版とPS5版でダブルプラチナを取り100時間以上遊んで確信したのは、本作がAAA史上最も極端な二面性を持つということだ。物語構造のつまずきと別の書き方の可能性を検証しつつ、圧倒的なレベルデザインの凄みを解体する。',
    en: 'Double-Platinuming Part II across 100+ hours leaves one conclusion: it is AAA gaming’s sharpest paradox. Unpacking where its narrative structure misfires, how it could have worked better, and why its level design remains unmatched.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '《最后生还者 第二部》在玩家圈子里争了这么多年，早就被贴满了非黑即白的标签：一边骂它毁了前作人设、强行教玩家做人，另一边又把它捧成曲高和寡的艺术杰作。我自己在 PS4 和 PS5 重制版拿了双白金、玩了一百多小时，冷静下来回头看，它其实远没那么极端，却也矛盾得惊人——它一边在叙事结构和玩家心理博弈上犯了极其固执的错误，另一边又交出了整个世代最顶级的线性潜行动作关卡设计。把这两件事混为一谈既不公平，也看不清它到底好在哪、栽在哪。',
        ja: '『The Last of Us Part II』は発売以来、「前作を台無しにした問題作」か「理解されない傑作」かの両極端で語られがちだ。PS4版とPS5版でダブルプラチナを取り100時間以上向き合った今、はっきり言えることがある。本作は物語の構成面でプレイヤー心理と真っ向から衝突する危うい選択をした一方で、ステルスアクションのレベルデザインにおいては間違いなく世代最高峰に立っている。その両方をごちゃ混ぜにせず切り分けて見るべき作品だ。',
        en: 'Years of internet wars have flattened The Last of Us Part II into two loud camps: either an unforgivable betrayal or an untouchable work of art. After double-Platinuming it across PS4 and PS5 over 100+ hours, the truth looks far more interesting—and far more lopsided. Its narrative structure makes stubborn, self-sabotaging choices against its own audience’s psychology, while its stealth-action level design sits at the absolute summit of linear games. Treating both halves as one verdict misses the whole lesson.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '惹怒玩家的从来不只是乔尔之死，是结构硬生生逆着情绪来',
        ja: '反発の核はジョエルの死そのものではなく、感情の勢いを断ち切る構造にある',
        en: 'The Backlash Was Never Just Joel’s Death—It Was a Structure Fighting Its Audience',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '很多人把争议简单归结为“玩家接受不了乔尔死得太惨”，这其实看浅了。前作结尾乔尔为了救艾莉杀穿圣玛丽医院，他早晚会为那一天的选择付出代价，这在逻辑上完全成立。真正把大批玩家逼到对立面的，是角色冲突的铺设方式和整体剧情推进的节奏。开局不到两小时，乔尔在雪夜里略显草率地救下陌生人并报出真名，紧接着当着艾莉的面被艾比用高尔夫球杆虐杀，编剧在最短时间内把玩家的愤怒和复仇欲点到了顶峰。随后整整十二个小时，游戏放任你操控艾莉在西雅图一路血洗、追杀凶手，情绪一直绷紧到第三天剧院对峙、艾比举枪抵住头颅的最高潮——就在枪响那一秒，画面突然黑屏切回三天前，强制把操作权交给刚刚杀掉乔尔和杰西的艾比，让你重新打一遍十小时的西雅图。',
        ja: '議論の焦点を「ジョエルが死んだから怒っている」と片付けるのは浅い。前作の病院で彼が下した選択を考えれば、報いが訪れる展開自体は十分にあり得た。問題はその進め方だ。序盤2時間足らずでジョエルが無惨に殺され、プレイヤーの怒りと復讐心を最大まで煽った後、エリー編として12時間かけてシアトルを突き進み、劇場での対峙という絶頂で物語を急停止させる。そこから一気に3日前へ巻き戻し、直前まで憎んでいたアビーを10時間操作させる構成は、ドラマの推進力を真っ二つに折ってしまった。',
        en: 'Reducing the controversy to “fans couldn’t handle Joel dying” misses the real design flaw. Given what Joel did in St. Mary’s Hospital, consequences catching up to him was always fair game. What alienated half the audience was how the plot engineered and then collided with player psychology. Within two hours, a shockingly brutal murder ignites pure, white-hot vengeance. For the next twelve hours, the game fuels that fury across Seattle all the way to the Theater standoff—and right at the climax, it slams on the brakes, rewinds three full days, and forces you to spend ten hours playing as Abby.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-theater.webp',
      caption: {
        zh: '西雅图第三天的剧院对峙：情绪一路蓄满到最高潮，紧接着却硬切回三天前重跑十小时艾比线，成了全作最具争议的结构断点。',
        ja: 'シアトル3日目の劇場での対峙。緊張が頂点に達した瞬間に3日前へ巻き戻す構成が、物語全体のテンポと感情移入を大きく揺さぶった。',
        en: 'The Theater climax on Day 3: cutting straight from maximum tension into a ten-hour rewind is where the structure snaps.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '更致命的是双线对照里那种藏不住的“编剧之手”。艾莉线里玩家被迫捅死警犬爱丽丝、误杀怀孕的梅尔，越打越阴郁沉重；切到艾比线后，游戏立刻安排你给同一条爱丽丝扔球摸头，再把全作最英勇的高空天桥、救赎雅拉与列夫姐弟、夜闯燃烧的疤脸帮岛屿和医院底层的鼠王 Boss 战全塞给艾比。玩家并不排斥“仇恨没有赢家”这种复杂主题，真正让人反感的，是清晰感觉到编剧在天平两头刻意加砝码、按着头逼你共情。等到剧院死斗打完、艾莉好不容易在农场过上片刻安宁，剧情又强行开启第三幕，把她一路拉到圣巴巴拉，手起刀落再屠光几十号响尾蛇帮派，偏偏在把艾比按进海水快要淹死的最后一秒，闪回一帧乔尔弹吉他的画面便突然松手。前面刚杀完一整座基地的小兵、最后对着仇人放下屠刀，玩法里的杀戮和剧情里的释怀拧成了一股挥之不去的割裂感。',
        ja: 'さらに厄介なのが、対比の意図が透けすぎて見える点だ。エリー編では犬のアリスや妊婦のメルを殺させ続け、アビー編へ移った途端にそのアリスとボール遊びをさせ、高空の橋やヤラとレブの救出、燃える島からの脱出といった最も華やかで英雄的な見せ場をアビーへ集中させる。プレイヤーは多角的な視点を拒んでいるのではなく、「こう感じろ」と天秤を露骨に傾けられることに反発したのだ。さらに農場の仮エンディングを経てサンタバーバラへ向かい、道中で何十人ものラトラーズを殺しておきながら、アビーを沈める直前にだけ思い留まる終幕は、プレイ行為と物語テーマの乖離を極限まで広げてしまった。',
        en: 'Worse still is how visible the writer’s thumb becomes on the empathy scale. As Ellie, you are made to stab Alice the dog and kill a pregnant Mel in relentless gloom; switch to Abby, and you immediately play fetch with Alice, rescue sympathetic runaway kids Yara and Lev, and receive the campaign’s most heroic setpieces—the Skybridge, burning Haven, and the hospital Rat King. Players do not hate moral nuance; they bristle when manipulation feels obvious. Then, after a false ending at the farmhouse, dragging Ellie to Santa Barbara to slaughter dozens of Rattlers only to spare Abby mid-drowning over a porch flashback creates jarring ludonarrative whiplash—even if the final image of Ellie unable to play Joel’s guitar with two missing fingers genuinely stings.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '如果重写结构，这套复仇悲剧本可以有更顺的解法',
        ja: '構成を組み替えていれば、この復讐劇はもっと自然に胸へ刺さったはずだ',
        en: 'How a Different Narrative Structure Could Have Earned That Tragedy',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '批评归批评，其实只要把顽皮狗写回忆杀（比如博物馆太空舱庆生那一段）的功力看在眼里，就能明白他们绝不缺写人情味的能力，缺的是把结构顺着玩家情绪来排布的克制。如果回到剧本架构阶段，至少有三条更顺畅的解法。第一，把艾比的人物建立提前到高尔夫球杆之前：开局先让玩家以艾比视角在盐湖城和西雅图生活几章，真正认同她的创伤、友情和执念，先不揭晓她追杀的目标是谁；直到杰克逊雪夜真相揭开、她挥杆落下，玩家感受到的会是“两边我都舍不得，却眼睁睁看着悲剧发生”的宿命撕裂，而不是带着十五小时的纯恨再回头补课。第二，把两段冗长的十小时连续切换改为“西雅图三天交叉推进”（艾莉第一天接艾比第一天），让两条时间线的线索、枪声和尸体互为回响，戏剧张力一路爬坡到剧院汇合，而不是在半山腰硬生生归零。第三，删繁就简收束终幕：既然主题是走出创伤而非再演一遍屠杀，完全可以把农场与圣巴巴拉大幅压缩，去掉最后那场毫无必要的数十人营地清剿，让艾莉的放下真正落在直面乔尔遗愿的瞬间，而不是踩在刚倒下的几十具尸体上面。',
        ja: '博物館の宇宙船でジョエルがエリーの誕生日を祝う回想を見れば、ノーティードッグに人の心を動かす筆力があることは疑いようがない。だからこそ、構成の組み方には明確な改善の余地があった。第一に、アビーの背景をジョエル殺害の「後」ではなく「前」に置くこと。彼女の喪失と仲間への想いを先に体験させ、標的がジョエルだと後から明かせば、プレイヤーは憎悪ではなく「どちらも止められない悲劇」として受け止められたはずだ。第二に、10時間丸ごとの巻き戻しをやめ、シアトルの1日目・2日目・3日目を交互に描いて緊張感を落とさず劇場へ収束させること。第三に、サンタバーバラ終盤の大量殺戮を削ぎ落とし、許しや手放しの決断が直前の大量殺人と矛盾しない形で静かに着地させることだ。',
        en: 'You only need to play the museum birthday flashback inside the Apollo capsule to see Naughty Dog has lost none of its gift for human drama. The fix was never abandoning the theme—it was restructuring how it unfolds. First, establish Abby *before* the murder: let players spend the opening chapters living inside her grief and friendships before revealing that the man she is hunting is Joel, turning Jackson into genuine Greek tragedy instead of blind rage you have to undo fifteen hours later. Second, interleave Seattle Day 1, Day 2, and Day 3 across both leads rather than stalling the entire story at the Theater cliffhanger, letting distant gunfire and overlapping aftermath tighten the vise naturally. Third, cut the bloated Santa Barbara Rattler slaughterhouse so Ellie’s choice to let go lands on emotional truth rather than on top of fifty fresh corpses.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-museum.webp',
      caption: {
        zh: '博物馆太空舱的生日回忆：只要不硬塞说教结构，顽皮狗写细腻情感的功力依然是业界独一档。',
        ja: '博物館の宇宙船で過ごす誕生日の回想。押しつけがましい構造さえなければ、人物の機微を描く手腕は今なお別格だ。',
        en: 'The museum space-capsule flashback: proof that whenever the script stops lecturing, Naughty Dog’s character writing remains untouchable.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '抛开剧本争议，它的潜行动作关卡设计就是线性游戏天花板',
        ja: '物語の賛否を脇に置けば、ステルスアクションの空間設計は文句なしの頂点だ',
        en: 'Set the Plot Aside: Its Stealth-Action Level Design Is Unmatched',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '把情绪从剧情里抽出来、纯以关卡设计师的眼光审视，你几乎很难不对《最后生还者 第二部》心服口服。西雅图第一天的市中心先打了个极漂亮的样：一块不大不小的半开放废墟，没有满屏问号，只给艾莉一张用手划掉地点的纸质地图，顺着路牌和破楼钻进银行金库、犹太教堂和唱片行，探索感自然得像在自己翻箱倒柜。而真正封神的，是中段“山丘区”（Hillcrest）这类多层立体潜行游击战箱庭。一栋栋被藤蔓吞噬的郊区民宅之间，草丛、车底匍匐、破碎玻璃窗、地下室侧门和屋顶落差全被打通成环形动线；敌人会互相呼喊名字报点包抄，还配上了靠气味追踪的搜寻犬，彻底断了你缩在角落守株待兔的念头。再加上随时能扑倒爬行、在草丛里边挪动边拉弓、被发现也不必读档而是立刻砸瓶子翻窗脱离视线重新隐匿，整套“潜行—暴露—反杀—转点—再潜行”的猫鼠游击流，丝滑得在整个第三人称动作游戏史上都找不到第二个对手。',
        ja: 'だがレベルデザインの視点で見直すと、本作は文句なしに世代最高峰の教科書になる。シアトル1日目のダウンタウンでは、アイコンだらけのUIを捨て、エリーが手書きでチェックを入れる紙の地図だけで銀行や楽器屋へ自然と寄り道させる。そして極めつけが「ヒルクレスト」に代表される立体的なステルス戦闘アリーナだ。民家の窓、車の下の伏せ移動、背の高い草むら、裏路地がすべて循環する動線で繋がっており、敵は互いの名を呼び合って挟み撃ちを仕掛け、匂いを追う軍用犬が一点籠もりを許さない。見つかっても即やり直しにならず、窓を割って視線を切り、草むらへ潜り込んで再び背後を取る「ゲリラ戦の循環」は圧倒的な完成度だった。',
        en: 'Judge Part II purely as a level designer, however, and it is a generational masterclass. Seattle Day 1 Downtown opens with a compact semi-open sandbox guided only by a paper map Ellie marks by hand—inviting organic detours into the bank vault, synagogue, and music store without a single Ubisoft icon. Then areas like Hillcrest set the gold standard for stealth-action arenas. Overgrown suburban houses link together through crawlspaces, tall grass, smashable windows, flanking alleys, and vertical drops into seamless loops. Enemies call each other by name while scent-tracking dogs flush you out of any camping corner. Getting spotted never feels like a fail state; you dive through a window, break sightline, drop prone into fern cover, and flank right back into stealth. No other third-person action game flows between stealth and panicked guerrilla combat this cleanly.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-stealth.webp',
      caption: {
        zh: '植被掩体、破窗穿屋与高低差交织出的游击战空间：哪怕被敌人贴脸发现，也能顺着地形一秒切回反绕和潜伏。',
        ja: '草むら、割れ窓、建物の裏導線が切れ目なく噛み合う戦闘空間。発見されてもそのまま地形を使って反撃へ転じられる。',
        en: 'Foliage, broken windows, and layered interior loops turn every busted stealth attempt into a fluid guerrilla scramble.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '从高空天桥到零号病区，空间本身就在替恐惧做导演',
        ja: '高空の橋から病院地下へ、空間の落差そのものが恐怖を演出する',
        en: 'From the Skybridge to Ground Zero: Architecture as a Horror Director',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '除了战斗动线，它用建筑空间控制玩家心率的手腕也堪称大师级。西雅图雾气弥漫的公园里，疤脸帮靠口哨声在密林里传递指令，光听声音就让人寒毛直竖；到了艾比线第二天，更直接献上了一气呵成的三段式空间下坠——先是几百米高空摇摇欲坠的锈蚀起重机天桥，靠艾比的恐高症把每一步踩铁梁的眩晕感拉满；接着从坍塌的摩天大楼顶层一层层跳进长满真菌孢子、随时从墙体里扑出潜行者的黑暗楼道；最后一路坠落到西雅图最早爆发疫情、封死了二十多年的医院地下零号病区，在逼仄闪烁的急救通道里撞上由数具感染者融合成的巨兽“鼠王”。从高空开阔到狭窄幽闭，恐惧和压迫感顺着海拔一路往下压，节奏严丝合缝。这也是为什么即便很多人至今对结局耿耿于怀，重制版的肉鸽模式“赴死之旅”光凭这套战斗与地图骨架照样能让人刷上几十个小时。',
        ja: '建築空間そのもので心拍数を操る手腕も凄まじい。霧の公園に響くセラファイトの口笛から始まり、アビー2日目には圧巻の三段構成が待っている。まず数百メートル上空の錆びたクレーンを渡る極限の高所恐怖。そこから崩壊した高層ビルの内部を胞子まみれの暗闇へ降り続け、最後に20年以上封鎖されていた病院地下「グラウンド・ゼロ」の狭い通路で、複数の感染者が融合した怪物「ラットキング」と正面衝突する。高度が下がるほど閉塞感と恐怖が増幅していく空間演出はまさに芸術的で、リマスター版のローグライクモード『No Return』が戦闘とマップだけで何十時間も遊べてしまうのも納得しかない。',
        en: 'Beyond combat geometry, Part II directs player heart rate through pure architecture. Whistling Seraphites stalking misty parks give way on Abby’s Day 2 to an unforgettable three-act vertical plunge: first the dizzying rust of the Skybridge hundreds of feet above flooded streets, then descending floor by floor through a collapsed skyscraper packed with wall-hugging Stalkers, and finally hitting rock bottom inside Ground Zero—the sealed hospital basement where the outbreak began—trapped in flickering medical hallways with the grotesque Rat King. As altitude drops, claustrophobia tightens inch by inch. It is why even players furious at the ending keep replaying encounters—and why Remastered’s No Return roguelike mode stands effortlessly on combat and map craft alone.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou2-ratking.webp',
      caption: {
        zh: '医院地下零号病区的鼠王登场：从百米高空天桥一路下坠到封死二十年的黑暗地下室，空间压迫感层层叠到顶点。',
        ja: '病院地下グラウンド・ゼロに現れるラットキング。高所の橋から一気に閉鎖空間の底へ落とす空間演出の到達点だ。',
        en: 'The Rat King tearing out of Ground Zero: the terrifying payoff of a multi-hour vertical descent from open sky to sealed basement.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '所以回看《最后生还者 第二部》，它留给行业最值钱的教训其实藏在两面镜子里：一面证明了线性叙事动作游戏在关卡动线、AI 协作、环境氛围和视听细节上究竟能打磨到多高的极限；另一面也用惨痛的舆论分裂提醒所有创作者——游戏叙事不同于单向播片的电影，当你把剧本结构摆在玩家情绪的对立面、硬要按着头证明“你们都错了”的时候，哪怕主题立意再深刻、工业水准再登峰造极，也难免会在玩家心里留下一道久久愈合不了的裂口。',
        ja: '結局のところ、『The Last of Us Part II』が残した最大の教訓は表裏一体だ。一方で、リニアなアクションゲームのレベル設計とAI、空間演出がどこまで到達できるかを証明してみせた。もう一方で、どれほど深いテーマと最高級の工業力があっても、プレイヤーの感情の流れに逆らって構造でねじ伏せようとすれば深い亀裂が残るという現実を突きつけた。称賛も批判も、どちらも切り捨てられない稀有な怪作である。',
        en: 'In the end, The Last of Us Part II leaves two lessons sitting side by side. On one hand, it proves just how far linear level design, AI choreography, and spatial horror can be pushed. On the other, it is a stark reminder that games are not passive films: when a story’s structure fights its own player’s emotional momentum to prove a point, even the highest production craft in the industry cannot fully close the rift it opens.',
      },
    },
  ],
};
