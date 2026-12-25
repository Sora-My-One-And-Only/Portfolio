import type { GameAnalysis } from './types';

export const FF15_REVIEW: GameAnalysis = {
  id: 'ff15-review',
  title: {
    zh: '我最忘不掉的，是没做完的那部《最终幻想》',
    ja: 'いちばん忘れられないのは、未完成の『FF』だった',
    en: 'The Final Fantasy I Can’t Forget Is the Unfinished One',
  },
  game: {
    zh: '最终幻想 15',
    ja: 'FINAL FANTASY XV',
    en: 'Final Fantasy XV',
  },
  category: {
    zh: '玩后感与叙事反思',
    ja: 'プレイ感想・構造レビュー',
    en: 'Play Reflections & Critique',
  },
  cover: 'analysis/hero-ff15.webp',
  focus: '44%',
  credit: '© 2016-2019 SQUARE ENIX CO., LTD. All Rights Reserved. MAIN CHARACTER DESIGN: TETSUYA NOMURA',
  summary: {
    zh: '从首发版玩到皇家版，将近两百小时。开车兜风、扎营、挑照片的前半段，我到现在都喜欢。离开水都以后，世界一下子变窄，两年的更新补了不少，还是留下了缺口。',
    ja: '初期版からロイヤルエディションまで、200時間近く。海沿いを走り、キャンプをして、写真を選ぶ前半は今も好きだ。水都を出てからは急に狭くなり、2年間の更新でも埋まらなかった穴がある。',
    en: 'Close to 200 hours, from the launch version to the Royal Edition. I still love the first half: driving the coast, camping, picking photos. After Altissia the world narrows all at once, and two years of updates could not fill every gap.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '按完成度评分，《最终幻想 15》拿不到高分。剧情拆到了电影、动画和付费 DLC 里，战斗深度不够，后半段明显赶工。我从 2016 年的 PS4 首发版打到白金，后来又玩了皇家版和 PC 版，对这些问题很熟悉。可通关之后，留在我心里最久的也是它。原因在于，它做好的部分足以让人看出，这款游戏原本可以是什么样子。',
        ja: '完成度で採点すれば、『ファイナルファンタジーXV』の点は高くならない。物語は映画やアニメ、有料DLCに分かれ、戦闘は深さが足りず、後半は明らかに急いで作られている。2016年のPS4初期版でプラチナを取り、ロイヤルエディションとPC版も遊んだので、こうした問題はよく知っている。それでも、クリア後に最も長く心に残ったのはこの作品だった。うまくできている部分を見れば、本来どんなゲームになるはずだったのかがわかるからだ。',
        en: 'Scored on completeness, Final Fantasy XV would not do well. Its story is spread across a film, an anime and paid DLC, combat lacks depth, and the second half is clearly rushed. I earned the Platinum on the 2016 PS4 version and later played the Royal Edition and the PC version, so I know these problems well. Yet it is also the one that stayed with me longest. The parts it gets right are good enough to show what the game could have been.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '四个人的公路旅行',
        ja: '四人の車の旅',
        en: 'A Road Trip for Four',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '最打动人的是前半段的日常。四个人开着雷加利亚沿海岸公路兜风，车里放着历代《最终幻想》的音乐，晚上扎营，伊格尼斯做饭，格拉迪奥拉斯和普朗托斗嘴，没事还可以钓一下午鱼。这些事对主线几乎没有推动，却让玩家习惯了身边有这几个人。普朗托的拍照系统把这份习惯保存了下来：他会自动拍下路上的风景和合影，每晚可以翻看、挑选。临近结局，诺克提斯要从中选一张带走，片尾又伴着《Stand By Me》把照片放出来。因为都是自己旅途中留下的，每个玩家看到的内容不同，情感也就成了自己的。',
        ja: '一番心に残るのは、前半の日常だ。四人でレガリアに乗って海沿いを走り、車内では歴代『FF』の曲を流す。夜はキャンプでイグニスが料理を作り、グラディオラスとプロンプトが言い合い、暇なら半日釣りをしてもいい。本筋はほとんど進まないが、この四人でいることに慣れていく。その時間を残してくれるのが、プロンプトの写真だ。旅先の風景や集合写真が自動で撮られ、毎晩見返して選べる。終盤、ノクティスはその中から一枚を選んで持っていき、エンディングでは『Stand By Me』とともに写真が流れる。どれも自分の旅で撮られたものだから、人によって見えるものが違い、思い入れも自分だけのものになる。',
        en: 'The most moving part is the everyday life of the first half. Four friends drive the Regalia along the coast with music from past Final Fantasy games on the radio. At night they camp, Ignis cooks, Gladiolus and Prompto bicker, and you can spend an afternoon fishing. It barely advances the plot, but you get used to having them around. Prompto’s photos preserve that habit. He takes pictures of scenery and the group automatically, and each night you look through them and choose. Near the end, Noctis picks one to carry with him, and the credits play the photos over Stand By Me. They all come from your own trip, so everyone sees something different, and the feeling becomes personal.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff15-roadtrip.webp',
      caption: {
        zh: '沿海岸公路行驶的四人。这段闲逛的时间，后来成了结局的分量。',
        ja: '海沿いを走る四人。この気ままな時間が、のちに結末の重みになる。',
        en: 'The four on the coastal road. This idle time is what later gives the ending its weight.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '水都之后，世界突然变窄',
        ja: '水都のあと、世界は急に狭くなる',
        en: 'After Altissia, the World Suddenly Narrows',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '前半段在路西斯大陆自由探索，玩家自然会期待帝国和特涅布莱也是这样。但打完水都的利维坦，从第九章往后，流程变成了坐火车一路向前。燃烧的特涅布莱只能在站台上看，帝国的崩溃靠散落的文件交代，露娜弗蕾亚还没和诺克提斯好好相处就已经退场。第十三章把人困在狭长的金属走廊里，走出来之后直接跳到十年后。问题不只是线性，线性章节同样可以做得很好。问题在于前半段建立的期待没有兑现，重要的事件又都发生在玩家看不到的地方。',
        ja: '前半のルシスは自由に探索できたので、帝国やテネブラエも同じだと期待する。だが水都でリヴァイアサンと戦ったあと、第9章から先は列車で一直線に進む。燃えるテネブラエは駅のホームから眺めるだけ、帝国の崩壊は散らばった文書で語られ、ルナフレーナはノクティスとろくに過ごさないまま退場する。第13章では細長い金属の通路に閉じ込められ、抜けると一気に10年後だ。一本道なのが悪いわけではない。一本道でもよくできた章は作れる。問題は、前半で作った期待に応えず、重要な出来事がプレイヤーの見えない場所で起きてしまうことだ。',
        en: 'After exploring Lucis freely, you naturally expect Niflheim and Tenebrae to work the same way. But after the Leviathan battle in Altissia, from Chapter 9 on, the game becomes a train ride forward. You see Tenebrae burning only from a platform, learn of the Empire’s collapse from scattered documents, and lose Lunafreya before she and Noctis have spent any real time together. Chapter 13 traps you in long metal corridors, and once you are out, ten years have passed. Being linear is not the problem in itself, since linear chapters can be excellent. The problem is that the expectations set up earlier are not met, and the important events happen where you cannot see them.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff15-leviathan.webp',
      caption: {
        zh: '水都的利维坦战。场面很大，也是流程由宽转窄的分界点。',
        ja: '水都のリヴァイアサン戦。規模は大きく、ここを境にゲームの幅が狭くなる。',
        en: 'The Leviathan battle in Altissia, a huge scene and the point where the game narrows.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '皇家版补上了什么',
        ja: 'ロイヤルエディションで補われたもの',
        en: 'What the Royal Edition Fixed',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '首发版和 2018 年的皇家版差别很大。首发版只能操作诺克提斯，第十三章没有另一条路线，路西斯戒指也很弱；终章的王都只有几条直路，走完就去打伊弗利特和艾汀。格拉迪奥拉斯为什么离队、伊格尼斯怎么失明、普朗托的身世，正篇都没有讲清楚。皇家版加入了四人切换、真·幻影剑、可以越野的雷加利亚和能驾驶的船，补上了第十三章的另一条路线和三位队友的篇章。变化最大的是王都，扩建成可以探索的废墟，增加了王之剑的据点、地狱三头犬和历代诸王的连战，终章总算有了大战前的分量。',
        ja: '初期版と2018年のロイヤルエディションは、大きく違う。初期版で操作できるのはノクティスだけで、第13章に別ルートはなく、光耀の指輪も弱い。終章の王都は数本の直線を抜ければ、すぐイフリートとアーデンだった。グラディオラスがなぜ離れたのか、イグニスがどう視力を失ったのか、プロンプトの出自は何か。本編では十分に語られない。ロイヤルエディションでは、四人の切り替え、真・ファントムソード、悪路を走れるレガリア、操縦できる船が加わり、第13章の別ルートと仲間三人のエピソードも入った。最も変わったのは王都だ。探索できる廃墟に広がり、王の剣の拠点、ケルベロス、歴代王との連戦が加わって、終章にようやく決戦前の重みが出た。',
        en: 'The launch version and the 2018 Royal Edition are very different. At launch you could only control Noctis, Chapter 13 had no alternate route, and the Ring of the Lucii was weak. Insomnia in the final chapter was a few straight streets leading to Ifrit and Ardyn. Why Gladiolus left, how Ignis lost his sight and where Prompto came from were not properly explained in the main game. The Royal Edition added switching between all four, Armiger Unleashed, an off-road Regalia and a boat you can steer, plus Chapter 13’s other route and an episode for each friend. Insomnia changed the most. It grew into ruins you can explore, with a Kingsglaive outpost, Cerberus and a series of battles against past kings, and the finale at last had the weight of a coming battle.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '不过基础问题还在。战斗仍然可以靠不断喝药撑过去，帝国那部分大陆也没有补回来。两年的更新让人觉得它有机会慢慢变完整，之后剩下的三部《未来黎明》DLC 却取消了，露娜弗蕾亚、艾拉妮亚的故事和另一个结局，最后写进了一本小说。对一路跟过来的玩家来说，停在这里比一开始就放弃更难受。',
        ja: 'ただ、根本の問題は残った。戦闘は今も回復薬を使い続ければ押し切れるし、帝国側の大陸は戻ってこない。2年間の更新を見ていると、少しずつ完成に近づくのではと思えた。ところが残る三本の『未来への夜明け』DLCは中止になり、ルナフレーナやアラネアの物語ともう一つの結末は小説に収められた。追いかけてきた側としては、最初から諦められるより、ここで止まるほうがつらかった。',
        en: 'The basic problems remained, though. You can still get through fights by drinking potions, and the imperial half of the world never came back. Two years of updates made it seem the game might slowly become complete. Then the remaining three Dawn of the Future DLCs were canceled, and the stories of Lunafreya and Aranea, along with the other ending, went into a novel. For those who had followed it all the way, stopping there was harder than if it had been abandoned at the start.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ff15-insomnia.webp',
      caption: {
        zh: '十年后的王都殷索姆尼亚。皇家版让终章完整了许多，中间缺掉的部分仍然缺着。',
        ja: '10年後の王都インソムニア。ロイヤルエディションで終章は充実したが、途中の空白は残ったままだ。',
        en: 'Insomnia ten years later. The Royal Edition filled out the finale, but the missing middle is still missing.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '从 2006 年公布《Versus XIII》到 2016 年发售，这个项目换过总监和引擎，也重组过团队，结果都写在成品里。即便如此，下村阳子的音乐、“基于现实的幻想”的气质、艾汀这个反派，还有最后篝火前诺克提斯那句“果然还是受不了啊”，都是只有它才给得了的东西。它也让我记住了一件事：玩家会原谅很多粗糙的地方，前提是愿意和这些角色待在一起。我仍然很想玩到那个讲完整个故事的版本。',
        ja: '2006年に『ヴェルサスXIII』として発表されてから2016年の発売まで、ディレクターもエンジンも替わり、体制も組み直された。その跡は製品にそのまま残っている。それでも、下村陽子の音楽、「現実に基づくファンタジー」の空気、アーデンという敵役、最後の焚き火でノクティスが漏らす「やっぱつれえわ」は、この作品にしかないものだ。登場人物と一緒にいたいと思えれば、プレイヤーは多くの粗さを許せる。そのことも、この作品から学んだ。物語を最後まで語り切った版を、今でも遊んでみたいと思う。',
        en: 'From its announcement as Versus XIII in 2006 to release in 2016, the project changed directors and engines and rebuilt its team, and it shows in the final game. Even so, Yoko Shimomura’s music, the “fantasy based on reality” mood, Ardyn as a villain, and Noctis finally admitting by the last campfire how hard this is are things only this game has. It also taught me that players forgive a lot of rough edges when they want to spend time with the characters. I would still love to play the version that tells the whole story.',
      },
    },
  ],
};
