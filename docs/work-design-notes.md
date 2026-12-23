# 作品ごとの設計メモ

公開画面では使用していない原稿です。

## arcane-chronicle

### challenge

- **ja** 魔法を単なる遠距離ボタンにせず、戦闘中に呪文を組み立てる緊張感を作る。
- **zh** 不把魔法做成单键远程技，让玩家在实战中体验现场咏唱与构筑术式的张力。
- **en** Make spellcasting feel like live incantation assembly rather than a one-button ranged attack.

### solution

- **ja** 近接で魔力と隙を作り、LB長押し符文入力・精密詠唱・四属性連携を一つの流れに接続。
- **zh** 近战剑击回魔并创造空档，把按住 LB 符文装填、逐格精准咏唱与四属性联动串进同一套战斗循环。
- **en** Pair mana-restoring swordplay with LB rune chambering, per-step precision timing, and four-element synergies.

### result

- **ja** 短コマンドで隙を突き、精密詠唱と急冷ブレイクで大魔法へ繋ぐ攻防が成立。
- **zh** 短指令抓小破绽、精准咏唱与急冷破防接大魔法，操作精度与战术选择形成清晰回报。
- **en** Short commands punish brief openings while precision casts and Quench Breaks set up high-impact finishers.

## sunderplate

### challenge

- **ja** 1v1近接戦を単調なHPの削り合いにせず、狙う部位ごとに戦況が変わる体験にする。
- **zh** 打破 1v1 拼刀只是互磨血条的单调感，让“打哪里”真正改写对手接下来的战斗方式。
- **en** Keep 1v1 melee duels from becoming flat HP trades by making target choice reshape enemy behavior.

### solution

- **ja** 六方向攻防＋「装甲破壊→露出部位損傷」の二段階設計と、スタミナ消費型のフェイント取消を導入。
- **zh** 设计六方向攻防、“破甲→露出→部位受损”两阶段机制，以及有耐力与硬直代价的取消变招虚晃。
- **en** Combine 6-direction stances, two-stage armor/limb crippling, and stamina-costly pre-swing feint cancels.

### result

- **ja** 剣腕を弱らせて安全を取るか、露出胴で決着を急ぐか、毎合の読み合いが成立。
- **zh** 每一回合都需在“废四肢降反击”与“直取头胸抢决胜”之间权衡，受损结果持续影响残局。
- **en** Every exchange becomes a crisp trade-off between crippling limbs for control or rushing exposed vital zones.

## destiny-breaker

### challenge

- **ja** ローグライトの運要素で理不尽に負けるストレスを抑えつつ、一発逆転の賭けを残す。
- **zh** 既保留塔罗与骰子一击翻盘的赌徒爽感，又避免“纯因运气差暴毙”的挫败感。
- **en** Preserve high-stakes Tarot & dice comebacks without punishing players for bad luck alone.

### solution

- **ja** 弾幕の擦弾回避で「+2チップ」を稼ぎ、0.25倍速で手札を選んで勝率を50%から83%へ引き上げる。
- **zh** 用擦弹极限闪避赚取「出千币 +2」，在 0.25 倍子弹时间里选牌押注，亲手把胜率拉高至 83% 且失败带保底。
- **en** Reward graze-dodging with +2 loaded chips to lift 0.25x bullet-time Tarot wagers from 50% to 83% with a floor effect.

### result

- **ja** 回避の上手さがそのまま運をねじ伏せる武器になり、神の封印ルールごと砕く爽快感を実現。
- **zh** 闪避越敢贴脸、改命筹码越足，甚至能故意押注被命运神封印的手牌当面破局打瘫 Boss。
- **en** Daring dodging becomes the fuel that bends fate—even letting you wager on sealed cards to shatter Boss decrees.

## level-builder

### challenge

- **ja** 配置を考えながら、視界や移動可能な範囲を確認する。
- **zh** 在搭建布局的同时确认玩家视野和可到达范围。
- **en** Check sight and reach while the layout is still taking shape.

### solution

- **ja** 足場の配置をグレーボックスで組み、どこが見えるか、どこまで移動できるかを確認します。
- **zh** 先搭建白盒，确认玩家站在这里能看到哪里、能移动到哪里。
- **en** Use greyboxes to test where a player can see and move from a given point.

### result

- **ja** 3ビューとブラウザ試遊で配置と動線を確認できます。
- **zh** 三个联动视口与浏览器试玩可用于验证布局和动线。
- **en** Three linked views and browser playtesting support layout checks.

## gs-particle-studio

### challenge

- **ja** 発動から消失までの演出を個別に調整する。
- **zh** 分别调整魔法从发动到消失的各段演出。
- **en** Adjust the buildup, burst and fade as individual elements.

### solution

- **ja** 演出を複数のレイヤーに分けて構成する。
- **zh** 将演出分成多个可单独调整的图层。
- **en** Build the effect from individually editable layers.

### result

- **ja** 重ねたレイヤーを専用ランタイムで再生できます。
- **zh** 组合后的特效可在专用运行时播放。
- **en** Layered effects play back in a dedicated runtime.
