import type { DailyIdea } from '../idea-book';

/*
 * 学校のアイデア bot（Slack）に毎日投稿したゲームのアイデア。
 * 元データは Google スプレッドシート「アイデアbot回答まとめ」の自分のシート。
 * 公開するのは日付と本文だけ（Slack の ID などは載せない）。
 * 日本語は投稿の原文（誤字だけ直した）、中国語・英語は訳。
 * 企画書として別に提出したもの（DESTINY BREAKER など）は含めない。
 */

const ideas: DailyIdea[] = [];
const seen = new Map<string, number>();

/** 1 本追加する。同じ日に 2 本あれば id に -2 を付ける */
const add = (date: string, ja: string, zh: string, en: string) => {
  const n = (seen.get(date) ?? 0) + 1;
  seen.set(date, n);
  ideas.push({ id: n === 1 ? date : `${date}-${n}`, date, text: { ja, zh, en } });
};

add('2026-04-23',
  '超能力を持つ動物たちの格闘ゲーム',
  '拥有超能力的动物们的格斗游戏',
  'A fighting game starring animals with psychic powers.');
add('2026-04-25',
  '昼は人間、夜はエイリアンをターゲットに、時間帯で施設の役割とゲームプレイが劇的に変化する昼夜逆転ビーチ経営シミュレーション',
  '白天招待人类、夜晚招待外星人，设施功能与玩法随时段剧变的昼夜颠倒海滩经营模拟',
  'A beach-resort management sim serving humans by day and aliens by night, with facilities and gameplay transforming between the two.');
add('2026-04-26',
  '現代の知識を持って中世にタイムスリップし、ゼロから文明を築いて最終的に王国を統一するゲーム',
  '带着现代知识穿越到中世纪，从零建立文明并最终统一王国的游戏',
  'Slip back to the Middle Ages with modern knowledge, build a civilization from scratch and unite the kingdom.');
add('2026-04-27',
  '素材選びから加工まで自由にDIYを楽しみ、自分だけの工房を彩っていくシミュレーションゲーム',
  '从选材到加工自由享受 DIY，装点只属于自己的工坊的模拟游戏',
  'A crafting sim where you pick materials, work them freely and decorate a workshop of your own.');
add('2026-04-27',
  '光を操作して影の足場を作り、影の主人公をジャンプさせてゴールへ導くプラットフォームアクションゲーム',
  '操控光线制造影子平台，引导影子主角跳向终点的平台动作游戏',
  'A platformer where you move light to cast shadow platforms and guide a shadow hero to the goal.');
add('2026-04-29',
  '写真の中しか移動できない猫になり、現実世界のフォトフレームを並べ替えたり傾けたりして道を作り、家を目指すプラットフォームパズルゲーム',
  '化身只能在照片里移动的猫，重新排列、倾斜现实中的相框来开路回家的平台解谜游戏',
  'You are a cat that can only move inside photos—rearrange and tilt real picture frames to build a path home.');
add('2026-04-30',
  '記憶を失った主人公が荒れ果てた城を探索し、記憶の回復によって世界を再構築しながら、事件の真相を解き明かすゲーム',
  '失忆的主角探索荒废的城堡，随着记忆恢复重构世界、揭开事件真相的游戏',
  'An amnesiac explores a ruined castle; each recovered memory rebuilds the world and brings the truth closer.');
add('2026-05-01',
  '廃墟の洋館でランダムな道具に変身して鬼の目から逃れ、ミッションをクリアして脱出を目指す多人数マルチプレイゲーム',
  '在废弃洋馆中随机变身成道具躲避鬼的视线，完成任务后逃出的多人联机游戏',
  'A multiplayer prop hunt in an abandoned mansion: turn into random objects, dodge the demon and escape.');
add('2026-05-02',
  '意志を持つゲーム字幕になり、セリフの文字を物理的に動かしたり書き換えたりして世界に干渉し、主人公の運命を塗り替えるメタ謎解きゲーム',
  '化身拥有意志的游戏字幕，移动、改写台词文字来干涉世界、改写主角命运的元解谜游戏',
  'A meta puzzle game where you are a sentient subtitle, moving and rewriting dialogue to change the hero’s fate.');
add('2026-05-03',
  '粘着性のあるシリコン人形になり、巨大なおもちゃ部屋で伸びたりくっついたりしながら協力して進む3Dプラットフォームアクションゲーム',
  '化身黏糊糊的硅胶人偶，在巨大的玩具房里伸展、黏附、合作前进的 3D 平台动作游戏',
  'Sticky silicone dolls stretch and cling their way through a giant toy room in a co-op 3D platformer.');
add('2026-05-04',
  'チェスにデッキ構築を融合させ、カード同士の応酬や環境バフで盤面を操作しながら戦う対戦ゲーム',
  '把国际象棋与卡组构筑融合，用卡牌互动与环境增益操控棋盘的对战游戏',
  'Chess meets deckbuilding: trade card plays and field buffs to bend the board in head-to-head matches.');
add('2026-05-06',
  '過去5秒間の自分の行動をリプレイして敵を誘き寄せ、自分自身との連携で厳重な警戒網を突破するパズルアクションゲーム',
  '回放自己过去 5 秒的行动来引诱敌人，与自己配合突破严密警戒网的解谜动作游戏',
  'Replay your last five seconds to lure guards, then team up with yourself to slip through tight security.');
add('2026-05-07',
  'ルービックキューブのようにステージを回転結合させて道を作り、キャラクターを3D迷路から脱出させるパズルゲーム',
  '像魔方一样旋转、拼接关卡开辟道路，让角色逃出 3D 迷宫的解谜游戏',
  'Rotate and join stage blocks like a Rubik’s Cube to lead a character out of a 3D maze.');
add('2026-05-08',
  '重なり合う夢の階層を謎解きで突破し、異変を見逃すと最初に戻されるループの中で現実を目指す脱出ゲーム',
  '用解谜突破层层重叠的梦境，漏看异变就会回到起点，在循环中奔向现实的逃脱游戏',
  'Solve your way through layered dreams—miss an anomaly and you loop back to the start—to reach reality.');
add('2026-05-10',
  '敵の部位を奪って自らに移植し、能力を組み替えながら戦うフランケンシュタイン怪物のボディアクションゲーム',
  '夺取敌人的部位移植到自己身上，不断重组能力战斗的科学怪人肉体动作游戏',
  'As Frankenstein’s monster, tear off enemy parts, graft them on and remix your abilities mid-fight.');
add('2026-05-11',
  '真っ暗な洞窟で、微かな反響音とUIの波紋アシストだけを頼りに、映像のない世界で出口を探し出す聴覚探索ゲーム',
  '在漆黑洞穴中只靠微弱回声和 UI 波纹提示，在没有画面的世界里寻找出口的听觉探索游戏',
  'Find the exit of a pitch-black cave using only faint echoes and ripple cues—exploration without visuals.');
add('2026-05-12',
  '多国籍戦争の戦力均衡を操る邪悪な第三勢力となり、戦火で稼いだ資金で自国を築き、最終的に人間と魔族の全てを滅ぼし世界を統一するゲーム',
  '化身操纵多国战争平衡的邪恶第三势力，用战火赚来的资金建设本国，最终消灭人类与魔族、统一世界的游戏',
  'As a sinister third power, keep a world war balanced, fund your nation with the profits and finally conquer humans and demons alike.');
add('2026-05-13',
  '4つのボタンで手足を独立操作し、高まる高度と減り続けるスタミナによる制御不能の恐怖に立ち向かいながら、空中の障害物を回避しアイテムを獲得して、最小の水しぶきで完璧な入水を決めるハードコア物理アクションゲーム',
  '用 4 个按键分别操控手脚，在越来越高的高度与不断减少的体力带来的失控恐惧中躲避空中障碍、收集道具，以最小水花完美入水的硬核物理动作游戏',
  'Hardcore physics diving: four buttons for four limbs, rising height, draining stamina and mid-air obstacles—nail the entry with the smallest splash.');
add('2026-05-14',
  'ランダム生成のダンジョンで素材を集めて拠点の工場を自動化拡大し、生産した装備で自らを強化して、さらなる深層を目指すTPSローグライク経営ゲーム',
  '在随机生成的地牢收集素材，让据点工厂自动化扩张，用产出的装备强化自己挑战更深层的 TPS 肉鸽经营游戏',
  'A TPS roguelike with management: gather materials in random dungeons, automate your factory and gear up to dive deeper.');
add('2026-05-15',
  '危険な未知の惑星に不時着した主人公が、過酷な環境を生き抜くためにモジュール式の移動基地を構築、宇宙船修復のための異星テクノロジーを求めて探索を続けるサバイバルクラフトゲーム',
  '迫降在危险未知星球的主角搭建模块化移动基地求生，探索寻找修复飞船的外星科技的生存建造游戏',
  'Crash-landed on a hostile planet, build a modular mobile base and hunt alien tech to repair your ship.');
add('2026-05-16',
  '限られた積載コスト内で、武器やパーツの特性を組み合わせて性能と火力の最適解を導き出し、自作の戦車で他プレイヤーと競い合う車両カスタマイズ対戦ゲーム',
  '在有限的载重内组合武器与零件特性，求出性能与火力的最优解，用自制战车与其他玩家较量的载具改装对战游戏',
  'Build a tank within a weight budget, find the best mix of parts and firepower, then battle other players.');
add('2026-05-17',
  '厳重に警戒された博物館に潜入し、幾重にも張り巡らされた防犯システムや看守の目を掻い潜りながら、伝説の至宝を盗み出して脱出を目指すステルス潜入アクションゲーム',
  '潜入戒备森严的博物馆，躲过层层安防系统与看守的目光，盗出传说至宝后逃离的潜行动作游戏',
  'Infiltrate a heavily guarded museum, slip past layered security and guards, and escape with a legendary treasure.');
add('2026-05-18',
  '1人称視線の死角判定とQTEによるイカサマ、アイテムによる状態干渉、および相互告発システムをコアとした非対称情報型マルチプレイ対戦ゲーム',
  '以第一人称视线死角判定、QTE 出千、道具干扰与互相揭发系统为核心的非对称信息多人对战游戏',
  'An asymmetric-information multiplayer game built on first-person blind spots, QTE cheating, item interference and mutual accusation.');
add('2026-05-19',
  '限られた資源の採集クラフトによる装備強化と、特定エリアのタスク報酬システムを軸に、最後の1人となるまで生き残るマルチプレイ孤島サバイバル対戦ゲーム',
  '以稀缺资源的采集建造强化装备、特定区域任务奖励为核心，生存到最后一人的多人孤岛生存对战游戏',
  'A last-one-standing island survival battle built on scarce-resource crafting and area task rewards.');
add('2026-05-20',
  '針と毛糸をコアメカニクスとし、編み物システムによる足場の構築や、針と糸のコンボによる戦闘を組み合わせた2Dアクションパズルゲーム',
  '以针和毛线为核心机制，结合编织搭建平台与针线连招战斗的 2D 动作解谜游戏',
  'A 2D action puzzle built on needle and yarn: knit your own platforms and fight with needle-and-thread combos.');
add('2026-05-21',
  'カメラの視点変更で遠近の地形やギミックを重ね合わせて物理コリジョンを接続し、道を切り拓く3Dアクションパズルゲーム',
  '切换镜头视角，让远近的地形与机关重叠、连接物理碰撞来开辟道路的 3D 动作解谜游戏',
  'Shift the camera so near and far terrain line up and their collisions connect, forging new paths in 3D.');
add('2026-05-23',
  '猫は液体であるという説や、身体の伸縮、必ず足から着地する重力補正、9つのライフシステムといった猫の特異な性質をそのままステージ攻略のギミックとして落とし込んだ2Dアクションパズルゲーム',
  '把“猫是液体”说、身体伸缩、必定四脚着地、九条命等猫的特殊性质直接做成关卡机关的 2D 动作解谜游戏',
  'A 2D action puzzle turning cat lore—cats are liquid, stretchy bodies, always landing on their feet, nine lives—into stage gimmicks.');
add('2026-05-24',
  '固有能力を持つ様々な動物たちに移動・誘導・攻撃のコマンドを発令し、個体間の連携スキルを繋ぎ合わせることで、敵の監視網を突破し無力化していく戦術ステルスシミュレーションゲーム',
  '向拥有固有能力的各种动物下达移动、引诱、攻击指令，串联它们的配合技能，突破并瓦解敌人监视网的战术潜行模拟游戏',
  'Command animals with unique abilities to move, lure and attack, chaining their combos to break the enemy’s watch—a tactical stealth sim.');
add('2026-05-25',
  '一撃死の極限状態下で、ごく短いバレットタイムを連続発動して敵の弾幕を回避し、限られた残弾とステージ内のオブジェクトを利用して全エネミーを排除するタクティカルTPSゲーム',
  '一击即死的极限状态下，连续发动极短的子弹时间躲避弹幕，利用有限弹药和场景物体清除所有敌人的战术 TPS 游戏',
  'One hit kills. Chain split-second bullet time to dodge fire, and use scarce ammo and the environment to clear every enemy.');
add('2026-05-27',
  '完全に隔離された別々の部屋に監禁された2人のプレイヤーが、固定防犯カメラの映像切り替えと音声チャットのみを情報共有の手段とし、互いの空間のギミックを連動させて脱出を目指す非対称型パズルゲーム',
  '被关在完全隔离房间里的两名玩家，只靠切换固定监控画面和语音聊天共享信息，联动彼此空间的机关来逃脱的非对称解谜游戏',
  'Two players locked in separate rooms share only CCTV feeds and voice chat, linking each other’s mechanisms to escape.');
add('2026-05-28',
  '圧倒的な数のゾンビ群を車両の機動力と火線で制圧しながら、物資調達、武装強化や生存者救出を行い、特異な行動パターンを持つ高等変異体に立ち向かうカーTPSアクションシューティングゲーム',
  '用载具机动与火力压制成群的丧尸，同时收集物资、强化武装、营救幸存者，迎战行动模式特殊的高等变异体的车载 TPS 射击游戏',
  'Mow through zombie hordes with vehicle speed and firepower, scavenge, upgrade, rescue survivors and face elite mutants.');
add('2026-05-29',
  'カメラでプレイヤーのダンスモーションやポーズの正確性をリアルタイムに検出し、キャラクターのエネルギー充填や攻撃バフへと変換して、対面のエネミーと交戦する体感型タクティカル対戦ゲーム',
  '用摄像头实时检测玩家舞蹈动作与姿势的准确度，转化为角色的能量与攻击增益，与对面敌人交战的体感战术对战游戏',
  'A camera tracks your dance moves and poses in real time, turning accuracy into energy and attack buffs against your opponent.');
add('2026-05-30',
  'ボールが跳ね返るたびにダメージが上がるが、跳ね返ることでステージのギミックも変化するため、最小の球数と最大の跳ね返り回数で敵を倒すルートを考える戦略パズルゲーム',
  '球每反弹一次伤害就提高，但反弹也会改变关卡机关，思考用最少球数、最多反弹次数击倒敌人路线的策略解谜游戏',
  'Every bounce raises your ball’s damage but also changes the stage—plan routes that win with the fewest balls and the most bounces.');
add('2026-05-31',
  '片手でマシンを操作しながら、もう片方の手でコマンドを入力し、入力するコマンドが複雑なほど、よりレアなアイテムを獲得できるレースゲーム',
  '一只手操控赛车，另一只手输入指令，指令越复杂获得的道具越稀有的赛车游戏',
  'A racing game where one hand drives and the other enters commands—the harder the command, the rarer the item.');
add('2026-06-01',
  '一輪車のバランスを保ちながら長槍で相手を突き合い、攻撃を受けるとバランスを大きく崩されるため、どちらが最後まで倒れずに生き残れるかを競うマルチプレイのパーティ対戦ゲーム',
  '一边保持独轮车平衡一边用长枪互刺，被击中就会严重失衡，比拼谁能坚持到最后不倒的多人派对对战游戏',
  'Keep your unicycle upright while jousting with a long lance; every hit throws you off balance—last rider standing wins.');
add('2026-06-02',
  '敵を倒してレベルアップし、経験値でテクノロジーを解放していくゲーム。最も古いレトロなシューティングゲームから始まり、武器や画面が徐々に現代、そして未来のSF戦争シューティングゲームへと進化していく',
  '击败敌人升级、用经验解锁科技的游戏。从最古老的复古射击开始，武器与画面逐渐进化到现代，乃至未来的科幻战争射击',
  'Level up and unlock tech as the game evolves from the earliest retro shooter through modern warfare to sci-fi battles of the future.');
add('2026-06-03',
  'ナノマシンハッキングロボを操作し、制限時間内にギミックの回転や配線の移動でハッキングルートを一本に繋げ、敵の防衛システムや敵のナノマシンの妨害を避けてクリアを目指すパズルゲーム',
  '操控纳米黑客机器人，在限时内旋转机关、移动线路，把黑客路径连成一条，并躲开敌方防御系统和纳米机器干扰的解谜游戏',
  'Pilot a nano hacking bot, rotating parts and rerouting wires to complete one hacking path in time while dodging enemy defenses.');
add('2026-06-04',
  '3D空間を移動し、ジャンプもできるヘビを操作し、エサを食べて体を伸ばしながら、障害物や自分の体を飛び越えて進む3Dアクションゲーム',
  '操控能在 3D 空间移动、还会跳跃的蛇，吃食物伸长身体，越过障碍和自己的身体前进的 3D 动作游戏',
  'A 3D snake that can jump: eat to grow, then leap over obstacles and your own body.');
add('2026-06-05',
  '古い洋館を舞台に、過去の異なる時間軸へとタイムトラベルして手がかりを探し、ギミックを解いて脱出を目指すホラーパズルゲーム',
  '以古老洋馆为舞台，穿越到过去不同的时间线寻找线索、破解机关逃脱的恐怖解谜游戏',
  'Travel between past timelines of an old mansion to find clues, solve its mechanisms and escape.');
add('2026-06-06',
  '幽霊の痕跡から移動ルートを予測して罠を設置し、追い詰めて捕獲する3D一人称視点アクションゲーム',
  '根据幽灵的痕迹预测移动路线、设置陷阱，把它逼入绝境捕获的 3D 第一人称动作游戏',
  'Read a ghost’s traces, predict its route, set traps and corner it in a first-person 3D hunt.');
add('2026-06-07',
  '高速で滑走しながらバランスを保ち、障害物を避けつつ、他のプレイヤーからの体当たりやアイテムによる妨害を切り抜けてゴールを目指すスキーレース対戦ゲーム',
  '高速滑行中保持平衡、避开障碍，突破其他玩家的冲撞和道具干扰冲向终点的滑雪竞速对战游戏',
  'A ski race: hold your balance at speed, dodge obstacles and survive rivals’ body checks and items.');
add('2026-06-08',
  'キャラクターの死体を足場にしたり、罠を防ぐ盾にしたり、敵を誘い出すデコイとして利用しながら進む2Dパズルアクションゲーム',
  '把角色的尸体当作平台、挡陷阱的盾牌或引诱敌人的诱饵来前进的 2D 解谜动作游戏',
  'A 2D puzzle platformer where your own corpses become platforms, shields against traps and decoys for enemies.');
add('2026-06-09',
  '格闘ゲームのようなコマンド入力で相手選手を攻撃してなぎ倒し、自分や味方のドリブル突破のチャンスを作りながら、ゲージを溜めて強力な必殺技を放つ、トップダウン視点のアクションサッカーゲーム',
  '用格斗游戏式的指令攻击、撞倒对手，为自己和队友创造带球突破机会，攒满能量槽释放必杀技的俯视角动作足球游戏',
  'Top-down action soccer with fighting-game inputs: knock opponents down, open lanes for dribbles and fill a meter for super moves.');
add('2026-06-10',
  '1人のプレイヤーが強力なモンスター、他の4人がハンターとなり、入り組んだマップでハンター側はモンスターを追い詰め、モンスター側は逃げ回りながら人間を分断して各個撃破していく1vs4の非対称型対戦ゲーム',
  '一名玩家扮演强大怪物、四人扮演猎人，在复杂地图中猎人围剿怪物，怪物边逃边分割人类、逐个击破的 1 对 4 非对称对战游戏',
  'A 1v4 asymmetric battle: four hunters corner one monster in a tangled map while the monster splits them up and picks them off.');
add('2026-06-11',
  '4人協力プレイで、制限時間内に危険な洞窟探索を行い、隠された宝を見つけ出すアクションアドベンチャーゲーム',
  '4 人合作，在限定时间内探索危险洞穴、找出隐藏宝藏的动作冒险游戏',
  'Four players race the clock through a dangerous cave to find hidden treasure.');
add('2026-06-12',
  'ブロックの人形を操作し、落ちているパーツを自由に組み立てて作ったオブジェクトの機能や物理演算を利用してゴールを目指す3Dパズルゲーム',
  '操控积木人偶，把散落的零件自由组装，利用造出物体的功能和物理效果抵达终点的 3D 解谜游戏',
  'Play a block figure that builds contraptions from loose parts, using their functions and physics to reach the goal.');
add('2026-06-13',
  '合成機能付きの掃除機で吸い込んだアイテムを組み合わせ、新たなオブジェクトとして発射して敵を倒しギミックを解く、横スクロールアクションゲーム',
  '用带合成功能的吸尘器把吸进的物品组合成新物体发射出去，打倒敌人、解开机关的横版动作游戏',
  'A side-scroller where a fusion vacuum combines what it sucks up and fires the results to beat enemies and solve gimmicks.');
add('2026-06-14',
  'キューブを回転させながら、同時にその表面を移動するヘビを操作してエサを食べる3Dアクションパズルゲーム',
  '一边旋转立方体，一边操控在其表面移动的蛇吃食物的 3D 动作解谜游戏',
  'Rotate a cube while steering a snake across its faces to eat food.');
add('2026-06-16',
  '限られた数の罠を使い、敵の進行ルートを封鎖したり倒したりしながら攻略する2Dパズルゲーム',
  '利用有限数量的陷阱封锁敌人的行进路线或将其击倒的 2D 解谜游戏',
  'A 2D puzzle game where a handful of traps must block or defeat advancing enemies.');
add('2026-06-17',
  'くり抜かれた穴のある複数のプレートを切り替えてステージに重ね、キャラクターの進路を作りながら、アイテムを回収したりギミックを解除したりしてゴールを目指すパズルゲーム',
  '切换多张带镂空的板子叠在关卡上为角色开路，同时回收道具、解除机关前往终点的解谜游戏',
  'Swap and stack cut-out plates over the stage to open paths, collect items and disable gimmicks.');
add('2026-06-18',
  'それぞれ異なる役割を持つ4人のプレイヤーが、限られた弾薬と補給品をやりくりしながら1台の戦車を共同で操縦し、敵の包囲網を突破する見下ろし型シューティングゲーム',
  '四名职责各异的玩家精打细算有限的弹药与补给，共同驾驶一辆坦克突破敌方包围的俯视射击游戏',
  'Four players with distinct roles share one tank, rationing ammo and supplies to break through an encirclement.');
add('2026-06-19',
  '逆立ちしたキャラクターの両手を個別に操作してバランスを取りながら、ゴールに向かって這って進む物理アクションゲーム',
  '分别操控倒立角色的双手保持平衡，朝终点爬行前进的物理动作游戏',
  'Control each hand of a character doing a handstand, balancing as you crawl toward the goal.');
add('2026-06-20',
  '4人のプレイヤーが爆弾処理班となり、それぞれのアイテムを使って手がかりを分析し、情報を共有し合いながら制限時間内に爆弾を解除する協力型パズルゲーム',
  '四名玩家组成拆弹小组，用各自的道具分析线索、共享信息，在限时内拆除炸弹的合作解谜游戏',
  'A four-player bomb squad analyzes clues with their own tools and shares intel to defuse the bomb in time.');
add('2026-06-21',
  '魚屋を経営しながら、釣りをして稼いだお金で店舗の拡大や釣り具のアップグレードを行っていく経営シミュレーションゲーム',
  '一边经营鱼店一边钓鱼，用赚来的钱扩建店铺、升级钓具的经营模拟游戏',
  'Run a fish shop, go fishing, and spend the profits expanding the store and upgrading your gear.');
add('2026-06-22',
  'オブジェクト全体を回転させ、視覚の錯視を利用して離れた部屋同士を繋げることでルートを作り、仕掛けを解いて部屋のロックを解除していく空間パズルゲーム',
  '旋转整个物体，利用视觉错觉连接相隔的房间开辟路线，解开机关、解锁房间的空间解谜游戏',
  'Rotate the whole structure and use optical illusions to connect distant rooms, solving mechanisms to unlock them.');
add('2026-06-25',
  'リズムに合わせて左右から次々と迫り来る敵に対し、プレイヤーがタイミングよくパンチやキックを繰り出して倒していく体感型リズムアクションゲーム',
  '随着节奏，对左右不断袭来的敌人适时出拳踢腿将其打倒的体感节奏动作游戏',
  'Punch and kick on the beat as enemies rush in from both sides.');
add('2026-06-26',
  '獲得した情報を分析して混雑する群衆の中からターゲットを見つけ出し、一般市民を巻き込むことなく暗殺するステルス・パズルシューティングゲーム',
  '分析获得的情报，从拥挤人群中找出目标，在不波及平民的情况下完成暗杀的潜行解谜射击游戏',
  'Analyze intel to spot your target in a crowd and take them out without harming civilians.');
add('2026-06-27',
  '怪奇ホテルのルールに縛られながら7日間の生存を目指し、日々変化する宿泊規則を環境の異変から見極めて守りつつ、脱出方法を探るために館内を探索し、規則違反時に迫る怪異から隠れて逃げる、ルール探索型ホラーゲーム',
  '被怪奇旅馆的规则束缚、以存活 7 天为目标：从环境异变中看清每天变化的住宿规则并遵守，探索馆内寻找逃脱方法，违规时躲避逼近的怪异的规则探索型恐怖游戏',
  'Survive seven days in a hotel of strange rules: read the daily-changing rules from anomalies, explore for a way out, and hide when you break one.');
add('2026-06-28',
  '複数のボタンでタコの複数の足を個別に操作し、壁や足場を掴みながら3Dステージをよじ登っていくプラットフォーマーゲーム',
  '用多个按键分别操控章鱼的多条腿，抓住墙壁和平台攀爬 3D 关卡的平台游戏',
  'Control an octopus’s legs with separate buttons to grab walls and ledges and climb 3D stages.');
add('2026-06-29',
  '危険で流れの速い激流の中、パドルを操作してカヤックをコントロールし、障害物を避けながらゴールを目指すアクションゲーム',
  '在危险湍急的激流中操控船桨驾驶皮划艇，躲避障碍冲向终点的动作游戏',
  'Paddle a kayak through dangerous rapids, dodging obstacles to the finish.');
add('2026-06-30',
  '殺処分寸前の鶏を操作し、危険なトラップだらけの自動化された屠殺場からの脱出を目指す2.5D横スクロールプラットフォーマーゲーム',
  '操控即将被宰杀的鸡，从布满陷阱的自动化屠宰场逃出的 2.5D 横版平台游戏',
  'A chicken on its last day escapes a trap-filled automated slaughterhouse in a 2.5D side-scrolling platformer.');
add('2026-07-01',
  '渋滞する街の中を左右に縫うように走り抜け、交通事故を避けながら最速で目的地を目指して救急車を走らせる、ドライビングアクションゲーム',
  '在拥堵的城市中左右穿梭、避开交通事故，以最快速度把救护车开到目的地的驾驶动作游戏',
  'Weave an ambulance through gridlocked streets, avoiding crashes to reach the hospital as fast as possible.');
add('2026-07-02',
  '複雑に入り組んだ水中洞窟で、残圧、減圧症、装備の管理を徹底しながら、窒素酔いや迷子などの危機にチームで連携して立ち向かうリアルダイビングシミュレーションゲーム',
  '在错综复杂的水下洞穴中严格管理余压、减压病与装备，团队协作应对氮醉和迷路等危机的写实潜水模拟游戏',
  'A realistic cave-diving sim: manage air, decompression and gear, and face narcosis and getting lost as a team.');
add('2026-07-03',
  'ターゲットやNPCがリアルタイムに動き続けるステージで、プレイヤーは死亡時に5分前へとタイムループし、前世の記憶と経験から暗殺ルートを導き出してターゲットを仕留める、タイムループ暗殺アクションゲーム',
  '目标和 NPC 实时行动的关卡中，玩家死亡就会回到 5 分钟前，凭借前世的记忆与经验推导暗杀路线的时间循环暗杀动作游戏',
  'Targets and NPCs move in real time; die and you loop back five minutes, using past lives to work out the assassination route.');
add('2026-07-04',
  '大砲からキャラを発射し、飛行中に体の角度を傾けて空気抵抗や着地時の跳ね返り角をコントロールしながら、ステージ上のギミックに衝突してさらに距離を伸ばしていく2D物理アクションゲーム',
  '从大炮里发射角色，飞行中调整身体角度来控制空气阻力和落地反弹角，撞击关卡机关继续拉长距离的 2D 物理动作游戏',
  'Fire a character from a cannon, tilt mid-flight to control drag and bounce angles, and hit gimmicks to fly further.');
add('2026-07-05',
  'プラスとマイナスの異なる磁極を持つ2人のキャラクターを操作し、磁石の引力と斥力を利用したアクションでステージのギミックを乗り越えていく、2人協力型プラットフォーマーゲーム',
  '操控正负两种磁极的两名角色，利用磁力的吸引与排斥越过关卡机关的双人合作平台游戏',
  'Two characters with opposite magnetic poles use attraction and repulsion to get past stage gimmicks together.');
add('2026-07-06',
  '孤島を舞台にした人狼系サバイバルゲーム。生存者は物資を集めて脱出し、裏切り者は正体を隠して全滅か妨害を狙う、マルチプレイ人狼ゲーム',
  '以孤岛为舞台的狼人杀式生存游戏：幸存者收集物资逃脱，叛徒隐藏身份伺机全灭或妨碍',
  'An island survival take on Werewolf: survivors gather supplies to escape while traitors hide and sabotage.');
add('2026-07-08',
  '見下ろし型視点で特殊部隊を指揮し、複数の隊員の連携ルートを設定して、最小限の犠牲でテロリストを制圧し人質を救出するリアルタイム／ターン制ストラテジーゲーム',
  '以俯视视角指挥特种部队，设定多名队员的配合路线，以最小牺牲制压恐怖分子、解救人质的即时／回合制策略游戏',
  'Command a special-ops team from above, plan coordinated routes and rescue hostages with minimal losses.');
add('2026-07-11',
  '超高層ビルの窓拭き職人となり、強風や豪雨に耐えながら、両手の吸盤ロープを交互に操作して外壁をよじ登り、飛来する障害物や猛禽類を避けつつ窓を清掃していく物理アクションゲーム',
  '化身超高层大楼的擦窗工，顶着强风暴雨交替操控双手的吸盘绳索攀爬外墙，躲避飞来的障碍和猛禽清洁窗户的物理动作游戏',
  'A skyscraper window cleaner climbs with two suction-cup ropes through wind and rain, dodging debris and birds of prey.');
add('2026-07-12',
  '全盲の主人公となり、音の反響だけで周囲の地形を視覚化し、音を頼りに襲ってくる怪異から逃げるホラーゲーム',
  '化身全盲的主角，仅靠声音的回响把周围地形可视化，逃离循声袭来的怪异的恐怖游戏',
  'As a blind protagonist, see the world through echoes and flee monsters that hunt by sound.');
add('2026-07-13',
  '操作するロボットのバッテリーがHPを兼ねており、行動で消費するため、敵を倒し充電スタンドを占領して生き延びる。部位破壊だけでは倒せず、頭部かバッテリーの破壊が必須となるマルチプレイFPSゲーム',
  '机器人的电池同时也是血量，行动会消耗电量，必须击败敌人、占领充电站才能存活；只破坏部位无法击倒，必须摧毁头部或电池的多人 FPS',
  'A multiplayer FPS where your robot’s battery is its HP—actions drain it, charging stations must be held, and only head or battery hits kill.');
add('2026-07-14',
  '2人1組でボートの左右のパドルを分担して操作し、ギミック満載のウォーターパークのコースでドタバタなチームワークを競い合う、マルチプレイのパーティレースゲーム',
  '两人一组分别操控船左右的桨，在机关满满的水上乐园赛道上比拼手忙脚乱的团队合作的多人派对竞速游戏',
  'Pairs split the left and right paddles of a boat and race through a gimmick-packed water park.');
add('2026-07-17',
  '音波高圧ガンを装備した宇宙の清掃員となり、音波を放った反動だけで無重力の廃宇宙ステーションを飛び回り、ゴミを粉砕して回収していく第三人称3Dアクションゲーム',
  '化身装备声波高压枪的宇宙清洁工，只靠发射声波的反冲力在失重的废弃空间站里飞行，粉碎并回收垃圾的第三人称 3D 动作游戏',
  'A space janitor with a sonic blaster flies through a derelict zero-g station on recoil alone, shattering and collecting junk.');
add('2026-07-18',
  'テキサスホールデムの対局中、ベットやディールに合わせて特殊なルール変更カード（手札やコミュニティカードの数字の変化、プレイヤーへの制限やバフなど）がめくられ、常に変化する戦況に対応していく、ローグライク要素を取り入れた変則トランプゲーム',
  '德州扑克对局中，随着下注与发牌翻开特殊的规则变更卡（改变手牌或公共牌的点数、限制或增益玩家等），应对不断变化局势的肉鸽式变则扑克',
  'Texas Hold’em where rule-changing cards flip with each bet and deal—altering card values, restricting or buffing players—with a roguelike twist.');
add('2026-07-19',
  '探検隊の指揮官となり、限られた資金で物資をやりくりし、専門家を集めてチームを結成して南極大陸横断に挑む。ランダムに発生する極限状態の天候やアクシデントに対処しながら進むストラテジーアドベンチャーゲーム',
  '作为探险队指挥官，用有限的资金调配物资、召集专家组队挑战横穿南极大陆，应对随机发生的极端天气与意外的策略冒险游戏',
  'Lead an expedition across Antarctica on a tight budget—recruit specialists and survive random extreme weather and accidents.');
add('2026-07-20',
  '特定のビートに合わせて演奏することで音響魔法を放って敵を攻撃し、同時に敵が刻む攻撃リズムを記憶して反転音波を奏でることで防御する、聴覚と記憶力が試されるリズムアクションゲーム',
  '随着特定节拍演奏释放音响魔法攻击敌人，同时记住敌人敲出的攻击节奏、奏出反转声波来防御，考验听觉与记忆力的节奏动作游戏',
  'Play on the beat to cast sound magic, and memorize enemy rhythms to answer with inverted waves—a test of ear and memory.');
add('2026-07-21',
  '限られた日数の中で、水やり、施肥、日照の厳密な調整に加え、交配や遺伝子組み換えといった科学技術を駆使して理想の野菜や果物を育成し、品評会でのグランプリ獲得を目指すシミュレーションゲーム',
  '在有限的天数里严格调节浇水、施肥和日照，并运用杂交与基因改造培育理想的蔬果，目标是在品评会上夺得大奖的模拟游戏',
  'Grow the perfect produce in limited days—water, fertilize, tune sunlight, crossbreed and gene-edit—to win the grand prize at the fair.');
add('2026-07-22',
  '遺失物取扱所の管理担当となり、持ち主たちの曖昧な特徴描写だけをヒントに、山積みされた物の中から目当ての品を探し出していくゲーム',
  '化身失物招领处的管理员，只凭失主们模糊的描述，从堆积如山的物品中找出对应失物的游戏',
  'Run a lost-and-found counter, digging through mountains of items to match owners’ vague descriptions.');
add('2026-07-23',
  '左右の2つのスティックを指揮者の両手に見立て、リズムに合わせたスライドでテンポとダイナミクスをコントロールし、ボタン操作で各パートへサインを出してオーケストラを指揮する音ゲー',
  '把左右两个摇杆当作指挥家的双手，随节奏滑动控制速度与力度，用按键向各声部发出提示来指挥管弦乐团的音乐游戏',
  'Two sticks become a conductor’s hands: shape tempo and dynamics on the beat and cue each section to lead an orchestra.');
add('2026-07-24',
  'お互いの画面が見えない離れた部屋にいる2人のプレイヤーが、音声通話だけを頼りに手元の情報や仕掛けの状況を伝え合い、情報を繋ぎ合わせて謎を解き明かしていく、コミュニケーション必須の2人協力型パズルゲーム',
  '身处不同房间、看不到彼此画面的两名玩家，只靠语音通话交换手边的信息与机关状况，拼凑线索解开谜题的双人合作解谜游戏',
  'Two players in separate rooms, unable to see each other’s screens, solve puzzles by describing what they see over voice chat.');
add('2026-07-25',
  '足元にスプリングがついたおもちゃを操作し、押し込む力と角度を調節してジャンプ移動。自分のターンで敵に跳びかかってぶつかれば撃破、相手のターンで攻撃を受けると敗北となる、物理アクションと心理戦が融合したターン制対戦アクションゲーム',
  '操控脚下装着弹簧的玩具，调节按压力度与角度跳跃移动。自己的回合撞到敌人即击破，对方回合被撞到则落败，融合物理动作与心理战的回合制对战游戏',
  'Spring-loaded toys hop by power and angle—hit the enemy on your turn to win, get hit on theirs to lose. Turn-based physics meets mind games.');
add('2026-07-26',
  '箱庭のような立方体ステージをくるくると回転させ、視点や面を切り替えながら錯視や空間の繋がりを利用して仕掛けを解き、脱出ルートを探していくパズルゲーム',
  '不断旋转箱庭般的立方体关卡，切换视角与面，利用错觉与空间连接解开机关、寻找逃脱路线的解谜游戏',
  'Spin a diorama-like cube, switching views and faces to exploit illusions and hidden connections to find the way out.');
add('2026-07-27',
  'コントローラーのトリガーでロケットの姿勢と推進力を微調整し、故障による傾きや宇宙ゴミを回避しながら、突発的なシステムエラーをボタン入力で修復し、予定軌道への投入やドッキング成功を目指すゲーム',
  '用手柄扳机微调火箭的姿态与推力，躲开故障造成的倾斜和太空垃圾，用按键修复突发的系统错误，力求进入预定轨道并成功对接的游戏',
  'Trim a rocket’s attitude and thrust with the triggers, dodge debris, fix sudden system errors with button inputs, and nail orbit and docking.');
add('2026-07-28',
  '白い画用紙の世界で、鉛筆で描かれた棒人間を導き、線を描いて道を作り、色でギミックを起動しながら、“しろ”の侵食から逃れる2Dパズルアクションゲーム',
  '在白色画纸的世界里引导铅笔画的火柴人，画线开路、用颜色启动机关，逃离“白”的侵蚀的 2D 解谜动作游戏',
  'Guide a pencil stick figure across a blank sheet—draw lines for paths and use color to trigger gimmicks while fleeing the spreading white.');
add('2026-08-06',
  '最大2回まで復活可能。死亡するたびに最大HPが減少する代わりに、攻撃力が上昇し攻撃モーションが変化する、リスクとリターンが交錯する対戦格闘ゲーム',
  '最多可复活 2 次，每次死亡最大 HP 会减少，但攻击力提升、攻击动作改变，风险与回报交错的对战格斗游戏',
  'A fighting game where you can revive twice—each death lowers max HP but raises attack and changes your moves.');
add('2026-08-14',
  '弾道の計算と力加減、限られたスキルを駆使し、最小のショット数で全てのボールを穴に入れていくスマホパズルゲーム',
  '运用弹道计算、力度控制和有限的技能，以最少击球数把所有球打进洞的手机解谜游戏',
  'A mobile puzzle game: use trajectory, power and a few skills to sink every ball in the fewest shots.');
add('2026-09-02',
  '相手側のブロックを破壊して自分の陣地を押し広げつつ、先に相手の底面へボールを撃ち込んだ方が勝利となる、陣取り要素を融合した対戦型ブロック崩しゲーム',
  '破坏对方的砖块扩大自己的阵地，先把球打进对方底线者获胜，融合抢地盘要素的对战型打砖块游戏',
  'Versus Breakout with territory control: smash the rival’s blocks to push your side forward, and be first to hit their back wall.');
add('2026-09-02',
  'ビートに合わせて攻撃を入力して武器にエネルギーをチャージし、溜めたパワーでド派手な必殺技を叩き込むリズムアクションゲーム',
  '随节拍输入攻击为武器充能，用积攒的力量打出华丽必杀技的节奏动作游戏',
  'Attack on the beat to charge your weapon, then unleash a flashy finisher.');
add('2026-09-04',
  '音ゲーのようにリズムに合わせてコマンドを入力し、タイミング判定の正確さで魔法の威力が跳ね上がる、2DリズムコマンドRPG',
  '像音游一样随节奏输入指令，判定越精准魔法威力越高的 2D 节奏指令 RPG',
  'A 2D rhythm-command RPG: enter commands on the beat, and the tighter your timing, the stronger the magic.');
add('2026-09-05',
  '人間は同じ場所に隠れ続けると位置がバレてしまい、視界の悪いオニは足音や物音だけを頼りに獲物を追い詰める、ステルスと聴覚の駆け引きが熱い非対称対戦型かくれんぼホラーゲーム',
  '人类在同一处躲太久就会暴露位置，视野差的鬼只能凭脚步声和动静追捕猎物，潜行与听觉博弈的非对称捉迷藏恐怖游戏',
  'Asymmetric hide-and-seek horror: hiders are exposed if they stay put too long, and the half-blind demon hunts by sound.');
add('2026-09-07',
  '刑事となり、持ち込んだ様々な鑑識ツールを駆使して現場検証を行い、残された痕跡から犯行の一部始終をリアルに再現・推理していく、本格派犯罪現場鑑識シミュレーションゲーム',
  '化身刑警，运用各种鉴识工具勘查现场，从留下的痕迹真实还原并推理犯罪全过程的硬核犯罪现场鉴识模拟游戏',
  'As a detective, use forensic tools on a crime scene and reconstruct exactly what happened from the traces left behind.');
add('2026-09-08',
  '光源を動かして壁に映る自身の影の長さや形を操り、2次元の影となって障害物を飛び越え潜入を行うパズルアクションゲーム',
  '移动光源操纵墙上自己影子的长短与形状，化身二维影子越过障碍进行潜入的解谜动作游戏',
  'Move a light to stretch and shape your shadow on the wall, then become that 2D shadow to sneak past obstacles.');
add('2026-09-13',
  '近接ボイスチャットで密かに連携し、看守の陽動、道具の盗難、地下トンネルの掘削などの役割を分担しながら突発的な危機を切り抜ける、没入感抜群の4人協力型ファーストパーソン脱獄シミュレーションゲーム',
  '用近距离语音秘密配合，分工引开看守、偷取道具、挖掘地道，化解突发危机的沉浸式 4 人合作第一人称越狱模拟游戏',
  'Four prisoners coordinate over proximity voice—distract guards, steal tools, dig tunnels—in an immersive first-person co-op jailbreak.');
add('2026-09-26',
  '手持ちのラジオの周波数をチューニングし、受信した電波シグナルを足場や橋として実体化させながら廃墟を踏破していくプラットフォームアクションゲーム',
  '调节手持收音机的频率，把接收到的电波信号实体化为平台和桥梁，穿越废墟的平台动作游戏',
  'Tune a handheld radio to turn the signals you catch into platforms and bridges as you cross the ruins.');
add('2026-10-19',
  '画面上部の十字コントローラーを傾けて糸を引き、人形の騎士を振り回して戦いつつ、四肢を操る糸が敵の刃で切られないよう立ち回るアクションゲーム',
  '倾斜画面上方的十字控制杆拉动丝线，挥舞人偶骑士战斗，同时小心别让操控四肢的丝线被敌人的刀刃切断的动作游戏',
  'Tilt the cross-shaped control bar to swing a marionette knight into battle—without letting enemy blades cut its strings.');
add('2026-12-02',
  '未来の世界にタイムスリップした忍者が、手裏剣や多彩な忍術を駆使してターゲットを暗殺するTPS潜入暗殺ゲーム',
  '穿越到未来世界的忍者运用手里剑与各种忍术暗杀目标的 TPS 潜入暗杀游戏',
  'A ninja thrown into the future uses shuriken and ninjutsu to assassinate targets in a TPS stealth game.');

export const DAILY_IDEAS: DailyIdea[] = ideas;
