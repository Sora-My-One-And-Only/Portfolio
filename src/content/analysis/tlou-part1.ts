import type { GameAnalysis } from './types';

export const TLOU_PART1: GameAnalysis = {
  id: 'tlou-part1',
  title: {
    zh: '一句明知是谎言的“我发誓”，怎么就把电子游戏叙事拉高了一截',
    ja: '嘘だと分かっている「誓うよ」の一言が、ゲーム物語の到達点を書き換えた',
    en: 'One Lie, One Quiet “Okay,” and a Bar Few Games Have Cleared Since',
  },
  game: {
    zh: '最后生还者 第一部',
    ja: 'The Last of Us Part I',
    en: 'The Last of Us Part I',
  },
  category: {
    zh: '剧情与人物塑造',
    ja: 'ストーリー・人物造形',
    en: 'Narrative & Character Craft',
  },
  cover: 'analysis/hero-tlou1.webp',
  summary: {
    zh: '把外壳剥开，它不过是一个“沧桑大叔护送免疫少女横穿末世”的俗套公路片。可从 PS4 到 PS5 断断续续玩了近百小时后，它依然稳坐叙事标杆，秘诀全藏在操作交互攒出的父女感，和结尾那场逼你亲手扣扳机的道德困境里。',
    ja: '筋書きだけ見れば「訳ありの男が免疫少女を運ぶ」定番のロードムービーだ。それでも本作が今なお語り継がれるのは、操作の手触りで積み上げた親子の時間と、最後にプレイヤー自身の手を汚させる結末の鋭さにある。',
    en: 'On paper it is a cliché escort road trip across zombie America. What keeps Part I towering years later is how gameplay quietly builds Joel and Ellie’s bond—and an ending bold enough to let love turn selfish.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '如果只用一句话概括剧情，《最后生还者 第一部》听起来其实俗套得要命：一个失去女儿的沧桑走私客，为了几箱军火，护送一名对真菌免疫的十四岁少女横穿末日美国。同类题材在电影和游戏里早就拍烂了，可哪怕隔了这么多年、从 PS4 重制版到 PS5 第一部前前后后玩了将近一百小时，它依然是电子游戏叙事里绕不开的一座高峰。真正厉害的地方不在反转烧脑，而在顽皮狗把“两个毫无血缘的人怎么一步步变成彼此软肋”的过程，严丝合缝地揉进了每一次交互和每一处细节里。',
        ja: 'あらすじを一文で書けば、『The Last of Us Part I』は驚くほど王道だ。娘を失った密輸業者が、免疫を持つ14歳の少女を荒廃したアメリカ横断の旅へ連れ出す。映画でもゲームでも使い古された骨格なのに、PS4版からPS5版まで通算100時間近く遊んだ今でも色褪せない。どんでん返しに頼らず、「ただの荷物だった少女が、どうやって男の生きる理由そのものに変わっていくか」を、台詞以上にプレイ体験で積み上げ切ったからだ。',
        en: 'Reduced to a pitch, The Last of Us Part I sounds almost painfully familiar: a hardened smuggler escorts an immune fourteen-year-old girl across post-apocalyptic America. Yet nearly a hundred hours across its PS4 and PS5 editions only makes its craft clearer. Its greatness has nothing to do with plot twists; it comes from how Naughty Dog weaves the slow thaw between two guarded strangers into the act of playing itself.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '那股父女感，是在一次次托举和递木板里攒出来的',
        ja: '親子の情はムービーではなく、板を渡し肩を貸す反復から生まれる',
        en: 'Their Bond Is Built Through Pallets, Boosts, and Quiet Habits',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '开场二十分钟，女儿莎拉死在怀里，乔尔的时间从此永远停在了那块表盘碎裂的手表上。二十年后他冷酷、多疑，把艾莉称作“货物”，连多聊一句都嫌烦。换作普通编剧，大概率会塞两段感人肺腑的谈心过场强行升温；顽皮狗反倒把关系推进藏进了看似琐碎的玩法循环里：艾莉不会游泳，乔尔一次次潜进脏水找木板推她过河；高墙爬不上去，乔尔弯腰托她翻过围栏放梯子；探索间隙艾莉掏出冷笑话书念完一段，乔尔从最初不耐烦地催赶，慢慢变成嘴角压不住笑。匹兹堡枪战里，艾莉第一次拿到步枪替被按在水里的乔尔开枪解围，乔尔嘴上嫌她鲁莽，事后却终于把枪正式交到她手里。沿途遇见的每一个配角也在悄悄替乔尔照镜子：偏执孤僻的比尔，是他彻底封死心门后的终点；为了弟弟拼命却最终崩溃的亨利与山姆，则是他最不敢直视的噩梦。等到农场木屋里艾莉吼出“我关心过的所有人，不是死了就是离开了我，除了你”，乔尔那层硬撑了二十年的铁壳才真正裂开。',
        ja: '冒頭20分で娘サラを失った瞬間から、ジョエルの時計は割れた文字盤のまま止まっている。20年後の彼は冷徹で、エリーを「荷物」としか呼ばない。だが本作は感動的な長台詞で距離を縮めない。泳げないエリーのために毎回木板を探して運び、高い壁へ肩を貸し、探索の合間に彼女が読み上げるくだらないジョーク本に少しずつ表情を緩める。ピッツバーグで命を救われた後に初めて銃を託す瞬間や、孤独を極めたビル、弟を守り切れず崩れ落ちたヘンリーという鏡のような人々を経て、牧場の家でエリーが本音をぶつけたとき、ジョエルの20年分の鎧がようやく軋み始める。',
        en: 'Twenty minutes in, Sarah dies in Joel’s arms, freezing him inside the cracked face of his wristwatch for two decades. When he meets Ellie, she is “cargo.” Instead of rushing them into tearful monologues, the game builds trust through tiny playable rituals: ferrying Ellie across flooded basements on wooden pallets, boosting her over fences, listening to her awful pun book during quiet lulls. In Pittsburgh, after she saves him from drowning, Joel swallows his anger and finally hands her a rifle. Along the road, every companion acts as a mirror—Bill shows the bitter isolation waiting if Joel shuts everyone out, while Henry and Sam embody his worst nightmare of failing to protect a child again. By the time Ellie confronts him in the ranch house, his armor has cracked organically.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou1-journey.webp',
      caption: {
        zh: '长满荒草的废弃街道上并肩前行：大部分情感铺垫都不在煽情独白里，而藏在沿途斗嘴、搭手和互相掩护的节奏中。',
        ja: '草に覆われた廃墟の街を並んで歩く。二人の関係を支えているのは大仰な演出ではなく、道中の細かな掛け合いと協力の積み重ねだ。',
        en: 'Walking overgrown American streets side by side: their relationship grows out of everyday banter, boosts, and shared survival rather than grand speeches.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '冬天那一章把操作权交给艾莉，人物弧光才彻底立住',
        ja: '「冬」で操作をエリーへ切り替えた瞬間、二人の関係は対等になる',
        en: 'Handing Control to Ellie in Winter Completes Both Arcs',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '如果说前半段还在讲乔尔如何重新学会去爱，那么“冬天”这一章就是整部作品最狠的一次叙事调度。大学城里乔尔重伤坠落，游戏干脆直接收走你操控了十个小时的壮汉坦克，把视角彻底切到十四岁的艾莉身上。雪地猎鹿、孤身和食人团伙头目大卫周旋、在燃起大火的餐馆里握着小刀躲避追杀，玩家亲手体验到艾莉的瘦小、无助和绝境里逼出来的狠劲，也第一次真切感受到角色位置的彻底互换：她不再是需要乔尔护在身后的孩子，而是冒着命替昏迷的乔尔找药的守护者。所以当乔尔强撑伤躯拷问出她的下落、冲进火场从身后紧紧抱住浑身发抖、满手是血的艾莉，低声喊出那句二十年前只用来叫莎拉的“小乖乖”（Baby girl）时，哪怕画面里没有任何煽情配乐，情绪照样能瞬间把人击穿。',
        ja: '本作で最も見事な構成が「冬」だ。大学で重傷を負ったジョエルに代わり、プレイヤーは14歳のエリーを直接操作することになる。雪原で鹿を追い、人食い集団のリーダー・デビッドと対峙する中で、彼女のか細さと生き延びるための凄みを肌で味わう。ここで二人の立場は完全に反転し、守られる側だった少女がジョエルを救う側へ立つ。だからこそ、炎の中で震えるエリーを背後から抱き止め、ジョエルがかつてサラにだけ使っていた呼びかけを漏らした瞬間、言葉を超えた重みが胸に突き刺さる。',
        en: 'If the first half is about Joel learning to care again, the Winter chapter is the masterstroke that cements both characters. After Joel is gravely impaled at the university, the game takes away the burly brawler you leaned on for ten hours and puts you in fourteen-year-old Ellie’s boots. Hunting deer in the snow, outlasting David’s cannibal camp, and fighting for her life inside a burning diner makes you feel her fragility and grit firsthand—and flips the dynamic completely. She is no longer cargo; she is keeping Joel alive. When a wounded Joel bursts into the fire, pulls a trembling, blood-soaked Ellie off David, and whispers “Baby girl”—the pet name buried with Sarah twenty years earlier—the scene lands without needing a single swelling string.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou1-winter.webp',
      caption: {
        zh: '冬天章节改由艾莉独挑大梁：操作视角的切换让玩家亲手接过脆弱与恐惧，比任何过场动画都更有说服力。',
        ja: '「冬」でエリー自身を操作する体験が、彼女の成長と恐怖をどのムービーよりも雄弁に伝えてくる。',
        en: 'Stepping into Ellie’s shoes during Winter makes her vulnerability and resolve tangible in a way cutscenes alone never could.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '长颈鹿之后的圣玛丽医院，逼着玩家亲手扣下自私的扳机',
        ja: 'キリンの先にある聖メアリー病院で、プレイヤーは自らの手で引き金を引く',
        en: 'From the Giraffes to St. Mary’s Hospital: Making the Player Pull the Trigger',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '结局前的节奏拿捏堪称教科书级别。经历大卫的创伤后，春天的艾莉明显沉默了下来，连爬梯子都走神听不见乔尔叫她；就在气氛压抑到顶点时，一群野生挣脱动物园的长颈鹿悠闲走过长满青草的盐湖城废墟，艾莉眼睛一下子又亮回了孩子该有的模样。镜头拉远，长颈鹿背后那栋挂着红字的建筑，偏偏就是终点圣玛丽医院。一瞬间纯粹的温柔过后，残酷的选择立刻砸在眼前：火萤要取艾莉脑中的样本做疫苗，代价比天还重——她活不下来。',
        ja: '終盤の緩急はまさに圧巻だ。デビッドの傷を引きずって無口になったエリーが、廃墟を歩く野生のキリンを見つめた瞬間だけ、本来の14歳の顔を取り戻す。その穏やかな光景のすぐ背後に、目的地である聖メアリー病院がそびえている。束の間の安らぎの直後に突きつけられるのは、「ワクチンを作る代償にエリーの命を奪う」という非情な現実だ。',
        en: 'The pacing before the finale is extraordinary. Haunted by Winter, Ellie goes quiet in Spring—missing her own cues, barely speaking—until a herd of wild giraffes wanders across the overgrown Salt Lake ruins, briefly lighting up the fourteen-year-old still inside her. Pull the camera back, and right behind those giraffes stands St. Mary’s Hospital. One breath of pure grace before the trap snaps shut: the Fireflies can try to make a vaccine, only by killing Ellie on the table.',
      },
    },
    {
      type: 'image',
      src: 'analysis/tlou1-giraffe.webp',
      caption: {
        zh: '盐湖城的长颈鹿名场面：远景里清晰可见终点圣玛丽医院的招牌，把全作最温柔的喘息直接摆在最残酷的抉择之前。',
        ja: '塩湖の街に現れるキリンの群れ。その奥に聖メアリー病院の看板が見えている構図が、直後に訪れる決断の重さを際立たせる。',
        en: 'The Salt Lake City giraffes, with St. Mary’s Hospital visible right on the skyline—one moment of quiet wonder right before the storm.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '最了不起的地方在于，顽皮狗没有在最后把乔尔洗白成一个“为了大义权衡利弊的英雄”，也没有把枪战推给过场动画替玩家代劳。冲进手术室那一刻，主刀医生举着手术刀挡在床前，游戏死死把操作权留在你手里，逼着你亲手走过去扣下扳机，再抱着昏迷的艾莉一路逃出医院。乔尔救她，是因为他无论如何都无法再承受失去第二个女儿，哪怕赔上全人类的希望也在所不惜。到了俯瞰杰克逊的山坡上，艾莉说出心底深藏的幸存者愧疚，盯着乔尔让他发誓关于火萤的一切都是真的；乔尔直视着她的眼睛撒下了人生中最重的一个谎：“我发誓。”艾莉沉默了几秒，眼神里写满了怀疑、委屈与看穿，最后却只是轻轻回了一句：“好吧。”爱与自私、守护与剥夺选择权，就这样死死缠在了一起。它不替你判断乔尔是对是错，却把那份沉重完完整整留给了每一个放下手柄的人——这正是《最后生还者 第一部》至今难以被超越的原因。',
        ja: '本作が凄まじいのは、最後のジョエルを美談の英雄にせず、しかも手術室での一撃をムービーに逃げずプレイヤー自身へ委ねた点にある。メスを構える医師を自らの手で撃ち、エリーを抱えて病院を駆け抜けるジョエルに大義はない。二度と娘を失いたくないという、人間としてあまりに切実で利己的な愛だけがある。そしてジャクソンを見下ろす丘で、エリーに真実を問われたジョエルは真っ直ぐ目を見て「誓うよ」と嘘をつく。すべてを察しながら、わずかな沈黙の末にエリーが返した「分かった」の一言。愛とエゴが切り離せないまま幕を下ろすこの余韻こそが、第一部を不朽の名作にしている。',
        en: 'What elevates the ending into legend is Naughty Dog’s refusal to sanitize Joel or let the player off the hook. Inside the operating room, the game does not cut to a movie; it leaves the controller in your hands until you walk up and kill the surgeon yourself. Joel does not save Ellie out of moral philosophy—he saves her because he cannot survive losing a second daughter, even if the world burns for it. Overlooking Jackson, Ellie voices her survivor’s guilt and asks him to swear everything he said about the Fireflies is true. Joel looks straight into her eyes and lies: “I swear.” Ellie holds his gaze—seeing the crack in his face—and still chooses to answer, “Okay.” Love and selfishness, devotion and stealing away someone’s agency, bound into one quiet syllable. Few games before or since have trusted their audience with an ending that complicated.',
      },
    },
  ],
};
